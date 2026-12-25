/*
 * stack.js: the internet protocols of one device: ARP and neighbour discovery, IPv4, IPv6, ICMP, UDP, and the routing table.
 * Computers, routers and the management side of switches all own one. TCP is in tcp.js.
 *
 *   iface: { name, port | vlan, tag, mac, v4: [{ a, len }], v6: [{ a, len, how }], mtu, on, up() , out(frame) }
 *   packet: { v: 4|6, src, dst, ttl, proto: icmp|icmp6|udp|tcp|ospf|gre|esp|..., p, id, df, tos }
 *   stack.send({ dst, proto, p }, { iface, src })     routes the packet and finds the next MAC address
 *   stack.udp(port, (pkt, reply, iface) => ...)       stack.ping(dst, opt, cb)
 * The device may bring hooks: hookIn(iface, pkt), hookOut(iface, pkt, from) → packet, or a text with the reason for a drop.
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip;
  const ALL6 = 'ff02::1', RTR6 = 'ff02::2';

  class Stack {
    constructor(dev, o) {
      this.dev = dev; this.net = dev.net; this.ifs = []; this.statics = []; this.dyn = []; this.arp = new Map(); this.udpPorts = new Map(); this.forward = !!(o && o.forward); this.idn = 1; this.waits = new Map(); this.groups = new Set(); this.ttl = 64; this.pseq = 0; this.frags = new Map(); this.pmtu = new Map(); this.eph = 49152 + Math.floor(this.net.rand() * 8000); this.arpAge = this.forward ? 14400000 : 300000; this.raws = {};
      if (NET.Tcp) this.tcp = new NET.Tcp(this);
    }
    /* interfaces and addresses */
    addIf(o) { const i = Object.assign({ v4: [], v6: [], mtu: 1500, on: true, v6on: false }, o); i.stack = this; this.ifs.push(i); return i; }
    iface(n) { return this.ifs.find((i) => i.name === n) || null; }
    live(i) { return i.on && (i.up ? i.up() : i.port ? i.port.up : true); }
    setV4(i, a, len, more) { if (!more) i.v4 = []; if (a) { i.v4 = i.v4.filter((x) => x.a !== a).concat({ a, len }); if (this.live(i) && a !== '0.0.0.0') this.announce(i, a); } this.changed(); }
    // a device that gets an address says so, and hears it when somebody else already has it
    announce(i, a) { this.arpOut(i, 1, a, a, NET.mac.all, true); }
    setV6(i, a, len, how, more) { this.enable6(i); if (a) { i.v6 = i.v6.filter((x) => x.a !== a).concat(Object.assign({ a, len, how: how || 'manual' }, more)); if (this.live(i)) this.dad(i, a); } this.changed(); }
    enable6(i) { if (i.v6on) return; i.v6on = true; const a = ip.eui('fe80::', i.mac); i.v6.push({ a, len: 64, how: 'link' }); if (this.live(i)) this.dad(i, a); if (!this.forward && this.live(i) && i.auto6 !== false) this.net.after(5, () => this.solicitRouter(i)); }
    disable6(i) { i.v6on = false; i.v6 = []; this.changed(); }
    ll(i) { return (i.v6.find((x) => ip.ll(x.a)) || {}).a; }
    changed() { this._t = null; this.dev.net.emit('change', this.dev); if (this.dev.onRoutes) this.dev.onRoutes(); }
    linkUp(i) { i.v4.forEach((x) => this.announce(i, x.a)); if (i.v6on) { i.v6.forEach((x) => this.dad(i, x.a)); if (!this.forward && i.auto6 !== false) this.net.after(5, () => this.solicitRouter(i)); } }
    linkDown(i) { for (const [k, e] of this.arp) if (e.iface === i && !e.fixed) this.arp.delete(k); }
    mine(a) { for (const i of this.ifs) { if (!i.on) continue; for (const x of i.v4) if (x.a === a) return i; for (const x of i.v6) if (x.a === a && !x.dup) return i; if (i.vips && i.vips.includes(a)) return i; } return ip.loop(a) ? this.ifs[0] || {} : null; }

    /* the routing table: what is connected, what was typed in, what was learned */
    table(v) {
      if (!this._t) {
        const T = []; for (const i of this.ifs) { if (!this.live(i)) continue; for (const x of i.v4) { if (x.a === '0.0.0.0') continue; if (x.len < 32 || !i.port) T.push({ net: ip.net(x.a, x.len), len: x.len, iface: i, ad: 0, metric: 0, src: 'C' }); if (this.forward && x.len < 32) T.push({ net: x.a, len: 32, iface: i, ad: 0, metric: 0, src: 'L' }); } for (const x of i.v6) { if (ip.ll(x.a) || x.dup) continue; if (x.noPrefix) continue; T.push({ net: ip.net(x.a, x.len), len: x.len, iface: i, ad: 0, metric: 0, src: 'C' }); if (this.forward && x.len < 128) T.push({ net: x.a, len: 128, iface: i, ad: 0, metric: 0, src: 'L' }); } }
        const base = T.slice(), ok = (r) => {
          if (r.iface && typeof r.iface === 'string') { const i = this.iface(r.iface); return i && this.live(i) ? Object.assign({}, r, { iface: i }) : null; }
          if (r.iface) return this.live(r.iface) ? r : null; if (r.null0) return r;
          // the next hop must itself be reachable, if need be through another route
          let via = r.via; for (let k = 0; k < 5; k++) { const h = best(T, via); if (!h) return null; if (h.iface) return h.via && k < 4 ? Object.assign({}, r, { iface: h.iface, hop: h.via }) : Object.assign({}, r, { iface: h.iface }); via = h.via; } return null;
        };
        const cand = []; for (const r of this.statics) cand.push(Object.assign({ ad: 1, metric: 0, src: 'S' }, r)); for (const r of this.dyn) cand.push(r);
        // twice, so that a route may lean on one that comes later in the list
        for (let round = 0; round < 3; round++) { T.length = 0; const W = new Map(); base.forEach((r) => put(W, r)); cand.forEach((r) => { const x = ok2(r, base, W, ok); if (x) put(W, x); }); for (const L of W.values()) T.push(...L); if (round && T.length === this._n) break; this._n = T.length; }
        this._t = T; this._c = new Map();
      }
      return v ? this._t.filter((r) => ip.v(r.net) === v) : this._t;
    }
    // `full`: a tunnel that takes everything for which only the default route is left, except its own outer packets (main)
    route(dst, key, main) { const r = this.main(dst, key); return this.full && !main && (!r || r.len === 0) && (ip.v(dst) === 6 ? this.full6 : this.full4) ? { net: ip.v(dst) === 6 ? '::' : '0.0.0.0', len: 0, iface: this.full, ad: 0, metric: 0, src: 'S' } : r; }
    main(dst, key) { this.table(); let L = this._c.get(dst); if (L === undefined) { L = bestAll(this._t, dst); this._c.set(dst, L); } return L.length ? L[L.length > 1 && key ? hash(key) % L.length : 0] : null; }

    /* sending */
    source(i, dst) { const v = ip.v(dst); if (v === 4) return ((i.v4.find((x) => ip.has(x.a, x.len, dst)) || i.v4[0]) || {}).a || null; if (ip.ll(dst) || ip.has('ff02::', 16, dst)) return this.ll(i); const c = i.v6.filter((x) => !ip.ll(x.a) && !x.dup); return ((c.find((x) => ip.has(x.a, x.len, dst)) || c.find((x) => x.how === 'temp') || c[0]) || {}).a || this.ll(i); }
    send(q, o) {
      o = o || {}; const v = ip.v(q.dst), pkt = Object.assign({ v, src: o.src || null, ttl: o.ttl || this.ttl, tos: 0, id: v === 4 ? (this.idn = (this.idn + 1) & 65535) : 0, df: false }, q);
      if (this.mine(q.dst)) { if (!pkt.src) pkt.src = q.dst; this.net.at(this.net.t, () => this.deliver(o.iface || this.ifs[0], pkt), true); return true; }
      if (o.iface) { if (!pkt.src) pkt.src = this.source(o.iface, q.dst) || (v === 4 ? '0.0.0.0' : '::'); return this.emit(o.iface, pkt, o.via || q.dst, null); }
      if (ip.multi(q.dst)) { const i = this.ifs.find((x) => this.live(x) && (v === 4 ? x.v4.length : x.v6on)); if (!i) return false; if (!pkt.src) pkt.src = this.source(i, q.dst); return this.emit(i, pkt, q.dst, null); }
      if (v === 6 && ip.ll(q.dst)) { const known = this.arp.get(q.dst), i = known && known.iface || this.ifs.find((x) => x.name !== 'lo' && this.live(x) && x.v6on); if (!i) return false; if (!pkt.src) pkt.src = this.ll(i); return this.emit(i, pkt, q.dst, null); }
      const r = this.route(q.dst, flow(pkt), o.mark); if (!r || r.null0) return false;
      if (!pkt.src) pkt.src = r.prefSrc || this.source(r.iface, v === 6 ? q.dst : r.hop || r.via || q.dst); if (!pkt.src) { const any = this.ifs.find((i) => (v === 4 ? i.v4.length : i.v6.length)); pkt.src = any ? this.source(any, q.dst) : (v === 4 ? '0.0.0.0' : '::'); }
      return this.emit(r.iface, pkt, r.hop || r.via || q.dst, null, r);
    }
    // the last stretch: filters, size, and the MAC address of the next hop
    emit(i, pkt, hop, from, r) {
      if (!this.live(i)) return false; const was = pkt; // errors speak of the packet as it was before any translation
      if (this.dev.hookOut) { const x = this.dev.hookOut(i, pkt, from); if (typeof x === 'string') { this.lose(i, pkt, x); if (/^filter/.test(x) && from) this.fail(was, was.v === 4 ? 3 : 1, was.v === 4 ? 13 : 1, from); return false; } if (x === true) return true; pkt = x || pkt; }
      const size = NET.ipSize(pkt), mtu = i.mtu;
      if (size > mtu) {
        if (pkt.v === 6 && from || pkt.df) { this.lose(i, pkt, 'too big for the next link (' + size + ' > ' + mtu + ')'); this.fail(was, pkt.v === 4 ? 3 : 2, pkt.v === 4 ? 4 : 0, from, { mtu }); return false; }
        return this.split(i, pkt, hop, mtu);
      }
      if (i.tunnel) return i.tunnel(pkt, hop);
      if (hop === '255.255.255.255' || i.v4.some((x) => x.len < 31 && ip.last(x.a, x.len) === hop)) return this.frame(i, NET.mac.all, pkt);
      if (ip.multi(hop)) return this.frame(i, NET.mac.of(hop), pkt);
      if (i.p2p) return this.frame(i, NET.mac.all, pkt);
      this.resolve(i, hop, (mac) => { if (mac) this.frame(i, mac, pkt); else { this.lose(i, pkt, 'nobody answers for ' + hop); this.fail(was, pkt.v === 4 ? 3 : 1, pkt.v === 4 ? 1 : 3, from); } });
      return true;
    }
    split(i, pkt, hop, mtu) { const body = NET.ipSize(pkt) - (pkt.v === 4 ? 20 : 40), step = Math.floor((mtu - (pkt.v === 4 ? 20 : 48)) / 8) * 8, id = pkt.v === 4 ? pkt.id : ++this.idn; for (let o = 0; o < body; o += step) { const more = o + step < body, part = Object.assign({}, pkt, { id, frag: { off: o, more, len: Math.min(step, body - o), whole: pkt } }); this.emit(i, part, hop, null); } return true; }
    frame(i, mac, pkt) { i.out({ src: i.mac, dst: mac, type: pkt.v === 4 ? 'ip4' : 'ip6', p: pkt }); return true; }
    lose(i, pkt, why) { this.net.emit('lost', { dev: this.dev, iface: i, pkt, why }); }

    /* who has this address? */
    resolve(i, a, cb) {
      const e = this.arp.get(a), now = this.net.t;
      if (e && e.mac && e.iface === i && (e.fixed || now - e.t < this.arpAge)) { if (!e.fixed && a.indexOf(':') > 0 && now - e.t > 30000 && !e.probe) { e.probe = true; this.solicit(i, a, e.mac); } return cb(e.mac); }
      if (e && !e.mac) { if (e.q.length < 40) e.q.push(cb); return; }
      const w = { mac: null, iface: i, q: [cb], t: now, n: 0 }; this.arp.set(a, w);
      const ask = () => { if (w.mac || this.arp.get(a) !== w) return; if (w.n++ >= 3) { this.arp.delete(a); (this.noArp = this.noArp || new Map()).set(a, { t: this.net.t, iface: i }); const q = w.q; w.q = []; q.forEach((f) => f(null)); return; } if (ip.v(a) === 4) this.arpOut(i, 1, this.source(i, a) || '0.0.0.0', a, NET.mac.all); else this.solicit(i, a); this.net.after(1000, ask, true); }; ask();
    }
    learn(i, a, mac, soft) { const e = this.arp.get(a); if (!e && soft) return; if (e && e.fixed) return; const old = e && e.mac; if (this.noArp) this.noArp.delete(a); this.arp.set(a, { mac, iface: i, t: this.net.t, q: [] }); if (old && old !== mac) this.net.emit('arpChange', { dev: this.dev, a, old, mac }); if (e && e.q) { const q = e.q; e.q = []; q.forEach((f) => f(mac)); } }
    arpOut(i, op, spa, tpa, dst, quiet) { i.out({ src: i.mac, dst, type: 'arp', bg: quiet, p: { op, sha: i.mac, spa, tha: op === 1 ? '00:00:00:00:00:00' : dst, tpa } }); }
    onArp(i, f) {
      const p = f.p, mine = i.v4.some((x) => x.a === p.tpa), vip = i.vips && i.vips.includes(p.tpa) || i.also && i.also.includes(p.tpa);
      if (p.spa !== '0.0.0.0' && i.v4.some((x) => x.a === p.spa) && p.sha !== i.mac) { this.clash = { a: p.spa, mac: p.sha }; this.dev.log(4, 'IP-4-DUPADDR', 'Duplicate address ' + p.spa + ' on ' + i.name + ', sourced by ' + NET.mac.dots(p.sha)); if (p.op === 1 && p.tpa === p.spa) this.arpOut(i, 2, p.spa, p.spa, p.sha); return; }
      if (this.dev.arpGuard && this.dev.arpGuard(i, f)) return;
      if (p.spa !== '0.0.0.0') this.learn(i, p.spa, p.sha, !(mine || vip) || p.op !== 1 && !this.arp.has(p.spa) && !this.trusting);
      if (p.op === 1 && mine && p.spa !== p.tpa) i.out({ src: i.mac, dst: p.sha, type: 'arp', p: { op: 2, sha: i.mac, spa: p.tpa, tha: p.sha, tpa: p.spa } });
      else if (p.op === 1 && vip && p.spa !== p.tpa) { const m = i.vmac ? i.vmac(p.tpa) : i.mac; if (m) i.out({ src: m, dst: p.sha, type: 'arp', p: { op: 2, sha: m, spa: p.tpa, tha: p.sha, tpa: p.spa } }); }
      else if (p.op === 1 && !mine && this.proxyArp && !i.v4.some((x) => ip.has(x.a, x.len, p.tpa)) && this.route(p.tpa)) i.out({ src: i.mac, dst: p.sha, type: 'arp', p: { op: 2, sha: i.mac, spa: p.tpa, tha: p.sha, tpa: p.spa } });
    }
    /* the same for IPv6: neighbour discovery */
    solicit(i, a, mac, src) { const s = src || this.source(i, a) || '::'; this.frame(i, mac || NET.mac.of(ip.solicited(a)), { v: 6, src: s, dst: mac ? a : ip.solicited(a), ttl: 255, proto: 'icmp6', tos: 0, p: { type: 135, code: 0, target: a, lla: s === '::' ? null : i.mac } }); }
    dad(i, a) { this.frame(i, NET.mac.of(ip.solicited(a)), { v: 6, src: '::', dst: ip.solicited(a), ttl: 255, proto: 'icmp6', tos: 0, bg: true, p: { type: 135, code: 0, target: a, lla: null } }); }
    solicitRouter(i, n) { if (!this.live(i) || i.ra) return; if (i.auto6 === true && (n || 0) < 5) this.net.after([4000, 8000, 16000, 8000, 30000][n || 0], () => this.solicitRouter(i, (n || 0) + 1), true); this.frame(i, NET.mac.of(RTR6), { v: 6, src: this.ll(i), dst: RTR6, ttl: 255, proto: 'icmp6', tos: 0, bg: !!n, p: { type: 133, code: 0, lla: i.mac } }); }
    advertise(i, o) { if (!i.v6on || !this.live(i)) return; const px = (o && o.prefixes) || i.v6.filter((x) => !ip.ll(x.a)).map((x) => ({ net: ip.net(x.a, x.len), len: x.len, auto: x.len === 64 && !i.noAuto })); this.frame(i, NET.mac.of(ALL6), { v: 6, src: this.ll(i), dst: ALL6, ttl: 255, proto: 'icmp6', tos: 0, bg: !(o && o.asked), p: Object.assign({ type: 134, code: 0, life: 1800, m: !!i.raM, o: !!i.raO, lla: i.mac, prefixes: px, dns: i.raDns || [] }, o && o.p) }); }
    onNd(i, pkt) {
      const p = pkt.p;
      if (p.type === 135) {
        const x = i.v6.find((y) => y.a === p.target && !y.dup); if (!x) return;
        if (pkt.src === '::') { this.frame(i, NET.mac.of(ALL6), { v: 6, src: p.target, dst: ALL6, ttl: 255, proto: 'icmp6', tos: 0, p: { type: 136, code: 0, target: p.target, sol: false, over: true, router: this.forward, lla: i.mac } }); return; }
        if (p.lla) this.learn(i, pkt.src, p.lla); this.frame(i, p.lla || NET.mac.of(pkt.src), { v: 6, src: p.target, dst: pkt.src, ttl: 255, proto: 'icmp6', tos: 0, p: { type: 136, code: 0, target: p.target, sol: true, over: true, router: this.forward, lla: i.mac } });
      } else if (p.type === 136) {
        const own = i.v6.find((y) => y.a === p.target); if (own) { if (p.lla !== i.mac) { own.dup = true; this.changed(); this.dev.log(4, 'IPV6_ND-4-DUPLICATE', 'Duplicate address ' + p.target + ' on ' + i.name); } return; }
        this.learn(i, p.target, p.lla, !this.arp.has(p.target)); const e = this.arp.get(p.target); if (e) e.router = p.router;
      } else if (p.type === 133 && this.forward && i.v6on && !i.noRa) { this.advertise(i, { asked: true }); if (p.lla) this.learn(i, pkt.src, p.lla); }
      else if (p.type === 134 && !this.forward && i.auto6 !== false) {
        if (this.dev.raSeen) this.dev.raSeen(i, pkt); if (p.lla) this.learn(i, pkt.src, p.lla); i.ra = { from: pkt.src, m: p.m, o: p.o };
        this.statics = this.statics.filter((r) => !(r.ra === pkt.src && r.net === '::')); if (p.life > 0) this.statics.push({ net: '::', len: 0, via: pkt.src, iface: i, ad: 1, metric: 1024, ra: pkt.src, src: 'RA' });
        (p.prefixes || []).forEach((x) => { if (!x.auto || i.v6.some((y) => y.how === 'slaac' && ip.has(x.net, x.len, y.a))) return; const a = this.privacy === false ? ip.eui(x.net, i.mac) : ip.text(ip.parse(x.net).n | rand64(this.net), 6); this.setV6(i, a, x.len, 'slaac'); });
        if (p.dns && p.dns.length && this.dev.setDns) this.dev.setDns(p.dns, 'ra'); if (p.m && this.dev.dhcp6) this.dev.dhcp6(i); this.changed();
      }
    }

    /* receiving */
    receive(i, f) {
      if (!i.on) return; const vm = i.vmacs && i.vmacs.includes(f.dst); if (f.dst !== i.mac && f.dst !== NET.mac.all && !NET.mac.group(f.dst) && !vm) return;
      if (f.type === 'arp') return this.onArp(i, f);
      if (f.type !== 'ip4' && f.type !== 'ip6') return; if (f.type === 'ip6' && !i.v6on) return; this.onIp(i, f.p, f);
    }
    onIp(i, pkt, f) {
      if (this.dev.hookIn) { const x = this.dev.hookIn(i, pkt, f); if (typeof x === 'string') { this.lose(i, pkt, x); if (/^filter/.test(x)) this.fail(pkt, pkt.v === 4 ? 3 : 1, pkt.v === 4 ? 13 : 1, i); return; } if (x === true) return; pkt = x || pkt; }
      const dst = pkt.dst, me = this.mine(dst), here = me || dst === '255.255.255.255' || ip.multi(dst) && (dst === '224.0.0.1' || ip.v(dst) === 6 && (dst === ALL6 || dst === RTR6 && this.forward || i.v6.some((x) => ip.solicited(x.a) === dst)) || this.groups.has(dst)) || i.v4.some((x) => x.len < 31 && ip.last(x.a, x.len) === dst);
      if (here) return this.deliver(i, pkt);
      if (ip.multi(dst)) { if (this.dev.onMulti) this.dev.onMulti(i, pkt); return; } if (!this.forward || ip.ll(dst) || pkt.v === 6 && ip.ll(pkt.src)) return;
      if (f && (f.dst === NET.mac.all || NET.mac.group(f.dst)) && !i.p2p) return;
      if (pkt.ttl <= 1) { this.lose(i, pkt, 'its time to live ran out'); return this.fail(pkt, pkt.v === 4 ? 11 : 3, 0, i); }
      const r = this.route(dst, flow(pkt)); if (!r) { this.lose(i, pkt, 'no route to ' + dst); return this.fail(pkt, pkt.v === 4 ? 3 : 1, 0, i); } if (r.null0) { this.lose(i, pkt, 'the route leads to Null0'); return; }
      this.emit(r.iface, Object.assign({}, pkt, { ttl: pkt.ttl - 1 }), r.hop || r.via || dst, i, r);
    }
    deliver(i, pkt) {
      if (pkt.frag) { const k = pkt.src + pkt.dst + pkt.id, b = this.frags.get(k) || { got: 0, need: 0 }; b.got += pkt.frag.len; if (!pkt.frag.more) b.need = pkt.frag.off + pkt.frag.len; this.frags.set(k, b); if (b.need && b.got >= b.need) { this.frags.delete(k); pkt = Object.assign({}, pkt.frag.whole, { ttl: pkt.ttl, src: pkt.src, dst: pkt.dst }); } else return; }
      const p = pkt.p;
      if (this.raws[pkt.proto]) return this.raws[pkt.proto](i, pkt);
      if (pkt.proto === 'icmp' || pkt.proto === 'icmp6') return this.onIcmp(i, pkt);
      if (pkt.proto === 'udp') { const h = this.udpPorts.get(p.dp); if (!h) { if (pkt.dst === '255.255.255.255' || ip.multi(pkt.dst) || i.v4 && i.v4.some((x) => ip.last(x.a, x.len) === pkt.dst)) return; return this.fail(pkt, pkt.v === 4 ? 3 : 1, pkt.v === 4 ? 3 : 4, i); } const src = ip.multi(pkt.dst) || pkt.dst === '255.255.255.255' ? null : pkt.dst; return h(pkt, (data, app) => this.send({ dst: pkt.src, proto: 'udp', p: { sp: p.dp, dp: p.sp, data, app } }, src ? { src } : { iface: i }), i); }
      if (pkt.proto === 'tcp' && this.tcp) return this.tcp.input(i, pkt);
      this.fail(pkt, pkt.v === 4 ? 3 : 4, pkt.v === 4 ? 2 : 1, i);
    }
    onIcmp(i, pkt) {
      const p = pkt.p;
      if (p.type >= 133 && p.type <= 136 && pkt.v === 6) return this.onNd(i, pkt);
      if (pkt.v === 4 ? p.type === 8 : p.type === 128) { if (this.noPing) return; this.send({ dst: pkt.src, proto: pkt.proto, p: { type: pkt.v === 4 ? 0 : 129, code: 0, id: p.id, seq: p.seq, len: p.len }, df: pkt.df, tos: pkt.tos }, ip.multi(pkt.dst) || ip.v(pkt.src) === 6 && ip.ll(pkt.src) ? { iface: i } : { src: this.mine(pkt.dst) && pkt.dst.length ? pkt.dst : undefined }); return; }
      if (pkt.v === 4 ? p.type === 0 : p.type === 129) { const w = this.waits.get(p.id + ':' + p.seq); if (w) { this.waits.delete(p.id + ':' + p.seq); w({ ok: true, from: pkt.src, ttl: pkt.ttl, len: p.len }); } return; }
      const o = p.orig; if (!o) return; const why = NET.icmpName(pkt.v, p);
      if ((pkt.v === 4 ? p.type === 3 && p.code === 4 : p.type === 2) && p.mtu) this.pmtu.set(o.dst, p.mtu);
      if (o.proto === 'icmp' || o.proto === 'icmp6') { const k = o.p.id + ':' + o.p.seq, w = this.waits.get(k); if (w) { this.waits.delete(k); w({ ok: false, from: pkt.src, why, type: p.type, code: p.code, mtu: p.mtu }); } }
      else if (o.proto === 'udp') { const w = this.waits.get('u' + o.p.sp); if (w) w({ ok: false, from: pkt.src, why, type: p.type, code: p.code }); } else if (o.proto === 'tcp' && this.tcp) this.tcp.icmp(o, p, pkt, why);
      if (this.onError) this.onError(pkt, why);
    }
    // tell the sender what went wrong, but never about an error, a broadcast or a multicast
    fail(pkt, type, code, i, more) {
      if (ip.multi(pkt.dst) && !(pkt.v === 6 && type === 2) || pkt.dst === '255.255.255.255' || pkt.src === '0.0.0.0' || pkt.src === '::' || pkt.frag && pkt.frag.off) return;
      if ((pkt.proto === 'icmp' && ![0, 8].includes(pkt.p.type)) || (pkt.proto === 'icmp6' && ![128, 129].includes(pkt.p.type))) return;
      const out = Object.assign({ type, code, orig: pkt }, more), proto = pkt.v === 4 ? 'icmp' : 'icmp6';
      if (this.mine(pkt.src)) { this.net.at(this.net.t, () => this.onIcmp(i || this.ifs[0], { v: pkt.v, src: pkt.src, dst: pkt.src, ttl: 64, proto, p: out }), true); return; }
      if (this.dev.quietErrors) return; const src = i && i.v4 ? (pkt.v === 4 ? (i.v4[0] || {}).a : (i.v6.find((x) => !ip.ll(x.a)) || {}).a) : null; this.send({ dst: pkt.src, proto, p: out }, src ? { src } : {});
    }

    /* little tools for programs */
    udp(port, h) { this.udpPorts.set(port, h); }
    ephemeral() { this.eph = this.eph >= 65000 ? 49152 : this.eph + 1; return this.eph; }
    // one question over UDP, one answer (or none)
    ask(dst, port, data, app, cb, o) {
      o = o || {}; const sp = o.sp || this.ephemeral(); let done = false, tries = 0; const fin = (r) => { if (done) return; done = true; this.udpPorts.delete(sp); this.waits.delete('u' + sp); cb(r); };
      this.udp(sp, (pkt) => { if (!o.keep || o.keep(pkt)) fin({ ok: true, pkt, data: pkt.p.data, app: pkt.p.app }); }); this.waits.set('u' + sp, (r) => fin(r));
      const go = () => { if (done) return; if (tries++ >= (o.tries || 2)) return fin({ ok: false, why: 'timeout' }); if (!this.send({ dst, proto: 'udp', p: { sp, dp: port, data, app } }, o.opt)) return fin({ ok: false, why: 'Network is unreachable' }); this.net.after(o.wait || 2000, go, true); }; go();
    }
    ping(dst, o, cb) {
      const id = o.id || (o.id = (Math.floor(this.net.rand() * 60000) + 1)), seq = o.seq || ++this.pseq, t0 = this.net.t, k = id + ':' + seq, v = ip.v(dst); let done = false; const fin = (r) => { if (done) return; done = true; this.waits.delete(k); r.ms = this.net.t - t0; r.seq = seq; cb(r); }; this.waits.set(k, fin);
      const sent = this.send({ dst, proto: v === 4 ? 'icmp' : 'icmp6', p: { type: v === 4 ? 8 : 128, code: 0, id, seq, len: o.size === undefined ? 56 : o.size }, df: !!o.df }, { ttl: o.ttl, src: o.src, iface: o.iface }); if (!sent && !done) { this.net.at(this.net.t, () => fin({ ok: false, why: 'Network is unreachable', local: true })); return; } this.net.after(o.wait || 2000, () => fin({ ok: false, why: 'timeout' }), true);
    }
  }
  const same = (a, b) => a.net === b.net && a.len === b.len;
  function put(W, r) { const k = r.net + '/' + r.len, L = W.get(k); if (!L) return W.set(k, [r]); const b = L[0]; if (r.src === 'L' || b.src === 'L') { if (r.src !== 'L') return; W.set(k, [r]); return; } if (r.ad < b.ad || (r.ad === b.ad && r.metric < b.metric)) W.set(k, [r]); else if (r.ad === b.ad && r.metric === b.metric && !L.some((x) => x.via === r.via && x.iface === r.iface)) L.push(r); }
  function ok2(r, base, W, ok) { const T = []; for (const L of W.values()) T.push(...L); if (r.iface || r.null0) return ok(r); let via = r.via, hop = null; for (let k = 0; k < 6; k++) { const h = best(T.filter((x) => !same(x, r) || x.src === 'C'), via); if (!h || h.null0) return null; if (h.via) { hop = h.hop || h.via; if (h.iface) return Object.assign({}, r, { iface: h.iface, hop }); via = h.via; } else return Object.assign({}, r, { iface: h.iface, hop }); } return null; }
  function bestAll(T, a) { let L = [], len = -1; for (const r of T) if (r.len >= len && ip.has(r.net, r.len, a)) { if (r.len > len) { L = [r]; len = r.len; } else L.push(r); } const u = L.filter((r) => r.src !== 'L'); return u.length ? u : L; }
  const best = (T, a) => bestAll(T, a)[0] || null;
  function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return (h ^ (h >>> 13)) >>> 0; }
  const flow = (p) => p.src + '>' + p.dst + p.proto + (p.p && p.p.sp ? p.p.sp + ':' + p.p.dp : '');
  function rand64(n) { let v = 0n; for (let i = 0; i < 4; i++) v = (v << 16n) + BigInt(Math.floor(n.rand() * 65536)); return v & ~(1n << 57n); }
  NET.Stack = Stack; NET.hash = hash; NET.flow = flow;
  NET.icmpName = function (v, p) {
    if (v === 4) { if (p.type === 3) return ['Destination Net Unreachable', 'Destination Host Unreachable', 'Destination Protocol Unreachable', 'Destination Port Unreachable', 'Frag needed and DF set (mtu = ' + p.mtu + ')'][p.code] || (p.code === 13 ? 'Packet filtered' : 'Destination unreachable'); if (p.type === 11) return 'Time to live exceeded'; return p.type === 8 ? 'Echo request' : p.type === 0 ? 'Echo reply' : 'ICMP type ' + p.type; }
    if (p.type === 1) return ['No route', 'Administratively prohibited', 'Beyond scope of source address', 'Address unreachable', 'Port unreachable'][p.code] || 'Unreachable'; if (p.type === 2) return 'Packet too big: mtu=' + p.mtu; if (p.type === 3) return 'Time exceeded: Hop limit'; return { 128: 'Echo request', 129: 'Echo reply', 133: 'Router solicitation', 134: 'Router advertisement', 135: 'Neighbor solicitation', 136: 'Neighbor advertisement' }[p.type] || 'ICMPv6 type ' + p.type;
  };
})();
