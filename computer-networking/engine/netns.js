/*
 * netns.js: what Linux can build inside one computer: bridges (a switch), veth pairs (a cable), VLAN, VXLAN and dummy cards, and
 * network namespaces (a room with its own cards, addresses, routes and firewall). Also netem (a bad line on purpose) and the XDP filter.
 *
 *   ip link add br0 type bridge [vlan_filtering 1] | add va type veth peer name vb [netns red] | add link eth0 name eth0.10 type vlan id 10
 *   ip link add vx7 type vxlan id 7 remote 10.0.0.2 dstport 4789 | add d0 type dummy       ip link set va master br0 | nomaster | netns red | up       ip link del va
 *   ip netns add red | list | del red | exec red COMMAND | ip -n red addr       bridge link | fdb show | vlan show | vlan add dev va vid 10 pvid untagged
 *   tc qdisc add dev eth0 root netem delay 100ms loss 1% rate 2mbit | show | del       xdp-filter load eth0 | ip 203.0.113.9 -m src | port 23 -p tcp | status | unload eth0
 *   nft: "meta nftrace set 1" in a rule and nft monitor trace: every rule that a packet meets
 *
 * An interface of this kind has kind ('bridge', 'veth', 'vlan', 'vxlan', 'dummy'); master = the bridge it belongs to. A namespace is a Host of its own without a place on the map: h.spaces.red
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, H = NET.Host.prototype, T = NET.tools, tool = NET.tool, S = NET.services, pad = (s, n) => String(s).padEnd(n), use = (t) => { throw { usage: t + '\n', message: t }; };
  const top = (h) => h.home || h, all = (h) => [top(h)].concat(Object.values(top(h).spaces || {})), broad = (f) => f.dst === NET.mac.all || NET.mac.group(f.dst);
  const mac = (h) => { const t = top(h); t.macs2 = (t.macs2 || 0) + 1; return NET.mac.make((t.no + 1) * 4096 + 3200 + t.macs2); };

  /* ================================================= a switch made of software */
  class Bridge {
    constructor(i, o) { this.i = i; this.ports = []; this.fdb = new Map(); this.filter = !!o.filter; this.vlans = new Map(); this.join(i); }
    join(i) { this.vlans.set(i, new Map([[1, { pvid: true, untagged: true }]])); if (i !== this.i) { this.ports.push(i); i.master = this.i; } }
    leave(i) { this.ports = this.ports.filter((x) => x !== i); this.vlans.delete(i); i.master = null; for (const [k, e] of this.fdb) if (e.i === i) this.fdb.delete(k); }
    // a frame came in by a port, or from the computer itself
    pass(from, f) {
      const n = this.i.stack.net; let v = 0; if (this.filter) { const L = this.vlans.get(from); if (f.vlan) { if (!L.has(f.vlan)) return this.no(from, f, 'VLAN ' + f.vlan + ' is not allowed on ' + from.name); v = f.vlan; } else { for (const [k, e] of L) if (e.pvid) v = k; if (!v) return this.no(from, f, from.name + ' has no VLAN for frames without a tag'); } }
      const sec = Math.floor(n.t / 1000); if (broad(f)) { if (this.sec !== sec) { this.sec = sec; this.num = 0; } if (++this.num > 2000) { this.storm = true; return; } }
      if (!NET.mac.group(f.src)) this.fdb.set(v + ' ' + f.src, { mac: f.src, v, i: from, t: n.t }); const to = !broad(f) && (f.dst === this.i.mac ? { i: this.i, t: n.t } : this.fdb.get(v + ' ' + f.dst));
      if (to && n.t - to.t < 300000) { if (to.i !== from) this.give(to.i, f, v); return; } [this.i].concat(this.ports).forEach((p) => { if (p !== from) this.give(p, f, v); });
    }
    give(p, f, v) { let g = f; if (this.filter) { const e = this.vlans.get(p).get(v); if (!e) return; g = Object.assign({}, f, { vlan: e.untagged ? undefined : v }); } if (!p.stack.live(p)) return; if (p === this.i) return into(p, g); if (g.p && g.p.src && g.p.proto && NET.ipSize(g.p) > p.mtu) return this.no(p, g, 'too big for ' + p.name + ' (' + NET.ipSize(g.p) + ' > ' + p.mtu + ')'); p.out(g); }
    no(i, f, why) { i.stack.net.emit('lost', { dev: top(i.stack.dev), iface: i, pkt: f.p, why }); }
  }
  /* a frame reached an interface: seen by tcpdump, then a bridge, a VLAN card or the stack */
  const seen = (i, f) => i.stack.net.emit('virt', { iface: i, f });
  function into(i, f) {
    if (f.vlan) { const s = i.stack.ifs.find((x) => x.base === i && x.tag === f.vlan); if (s) { const g = Object.assign({}, f, { vlan: undefined }); seen(s, g); return arrive(s, g); } if (!i.master) return; } i.stack.receive(i, f);
  }
  function arrive(i, f) { if (!i.on) return; if (i.master) { if (f.vlan && i.stack.ifs.some((x) => x.base === i && x.tag === f.vlan)) return into(i, f); return i.master.br.pass(i, f); } into(i, f); }
  const MAKE = {
    bridge(h, i, o) { i.br = new Bridge(i, o); i.up = () => i.br.ports.some((p) => p.stack.live(p)); i.out = (f) => { seen(i, f); i.br.pass(i, f); }; },
    veth(h, i) { i.up = () => !!i.peer && i.peer.on; i.out = (f) => { seen(i, f); const p = i.peer; i.stack.net.after(0.01, () => { if (!p || p !== i.peer || !i.on || !p.on) return; seen(p, f); arrive(p, f); }, true); }; },
    vlan(h, i, o) { i.base = o.base; i.tag = o.id; i.up = () => o.base.stack.live(o.base); i.out = (f) => { seen(i, f); o.base.out(Object.assign({}, f, { vlan: i.tag })); }; },
    dummy(h, i) { i.up = () => true; i.out = (f) => seen(i, f); },
    vxlan(h, i, o) {
      i.vx = o; i.up = () => true; const s = i.stack; i.out = (f) => { seen(i, f); const k = f.p || {}, sp = 49152 + parseInt(NET.hashText([f.src, f.dst, k.src, k.dst, k.p && k.p.sp, k.p && k.p.dp].join()).slice(0, 4), 16) % 16384; o.remote.forEach((r) => s.send({ dst: r, proto: 'udp', p: { sp, dp: 4789, data: '', app: { proto: 'vxlan', vni: o.id, inner: Object.assign({}, f) } } }, { src: o.local })); };
      s.udpPorts.set(4789, (pkt) => { const a = pkt.p.app; if (!a || a.proto !== 'vxlan') return; const j = s.ifs.find((x) => x.vx && x.vx.id === a.vni && x.on); if (!j) return s.lose(null, pkt, 'nobody here knows VNI ' + a.vni); const f = Object.assign({}, a.inner); seen(j, f); arrive(j, f); });
    }
  };
  const make = (h, kind, name, o) => { const i = h.stack.addIf({ name, kind, port: null, mac: mac(h), on: false, mtu: kind === 'vxlan' ? 1450 : 1500, auto6: false, up: () => false, out() {} }); MAKE[kind](h, i, o || {}); wear(i); h.stack.changed(); return i; };
  const drop = (h, i) => { if (i.br) i.br.ports.slice().forEach((p) => i.br.leave(p)); if (i.master) i.master.br.leave(i); const s = i.stack; s.ifs = s.ifs.filter((x) => x !== i); i.on = false; s.ifs.filter((x) => x.base === i).forEach((x) => drop(h, x)); for (const [k, e] of s.arp) if (e.iface === i) s.arp.delete(k); if (i.peer) { const p = i.peer; i.peer = p.peer = null; drop(h, p); } s.changed(); };
  const move = (i, to) => { if (i.master) i.master.br.leave(i); const s = i.stack; s.ifs = s.ifs.filter((x) => x !== i); for (const [k, e] of s.arp) if (e.iface === i) s.arp.delete(k); i.v4 = []; i.v6 = []; i.v6on = false; i.on = false; i.stack = to.stack; to.stack.ifs.push(i); if (i.port) i.port.on = false; s.changed(); to.stack.changed(); if (i.port) i.port.dev.net.touch(i.port); };

  /* the card of the computer itself can belong to a bridge or to another room */
  const recv0 = H.receive, link0 = H.linkChange, start0 = H.start, stop0 = H.stop;
  H.receive = function (p, f) {
    const i = p.iface; if (i && i.xdp && xdpHit(i, f)) { this.net.emit('lost', { dev: this, iface: i, pkt: f.p, why: 'the XDP filter on ' + this.name + ' drops it at the card' }); return; }
    if (i && f.type !== 'eap' && (i.master || i.stack !== this.stack || f.vlan && i.stack.ifs.some((x) => x.base === i))) { arrive(i, f); if (this.sniff && !f.vlan && !i.master) this.sniff(p, f); return; } recv0.call(this, p, f);
  };
  H.linkChange = function (p) { const i = p.iface; if (i && i.stack && i.stack !== this.stack) { i.stack.changed(); if (p.up) i.stack.linkUp(i); else i.stack.linkDown(i); return; } if (i && i.master) { this.stack.changed(); return; } link0.call(this, p); };
  H.start = function (again) { this.spaces = {}; this.macs2 = 0; start0.call(this, again); };
  H.stop = function () { Object.values(this.spaces || {}).forEach((x) => x.stop()); stop0.call(this); };
  const room = (h, name) => { const t = top(h), x = new NET.Host(h.net, 'server', t.name, { cards: [], os: 'linux', no: t.no, user: 'root' }); x.home = t; x.space = name; x.start(); x.files = t.files; x.ports = []; const lo = x.stack.ifs[0]; lo.on = false; t.spaces[name] = x; return x; };
  NET.netns = (h, n) => (top(h).spaces || {})[n] || null;

  /* ================================================= ip link, ip netns */
  const ipTool = T.ip.find((t) => t.on.includes('linux')), ip0 = ipTool.run, quote = (w) => (/[\s"';&|<>$]/.test(w) || !w ? "'" + w + "'" : w);
  const keepIt = (h, l) => { top(h).typed.push(l); }, where = (h) => (h.space ? 'ip netns exec ' + h.space + ' ' : '');
  const LASTS = /^(ip|sysctl|nft|tc|bridge|xdp-filter|dhclient|conntrack)$/, CHANGES = /(^| )(add|insert|del|delete|replace|set|flush|load|unload|ip|port|-f|-w|-F)( |$)/;
  // a command in another room: the same shell with another computer behind it
  function inside(c, x, W) {
    if (!W.length) use('No command specified'); const line = W.map(quote).join(' '); if (W[0] === 'bash' || W[0] === 'sh') { c.sh.outer = c.sh.outer || []; c.sh.outer.push(c.sh.h); c.sh.h = x; return c.done(0); }
    if (c.bg) { const l = 'ip netns exec ' + x.space + ' ' + line + ' &'; keepIt(c.h, l); c.onstop(() => { const L = top(c.h).typed, k = L.indexOf(l); if (k >= 0) L.splice(k, 1); }); } else if (LASTS.test(W[0]) && CHANGES.test(W.slice(1).join(' ')) && !/^(show|list|get|monitor)$/.test(W[1] || '')) keepIt(c.h, 'ip netns exec ' + x.space + ' ' + line);
    const sh = NET.shell(x); sh.stdin = c.sh.stdin; x.typed = []; c.onstop(() => sh.stop()); sh.exec('sudo ' + line, c.print, (k) => c.done(k));
  }
  const SHELL = NET.shell({ os: 'linux', opts: {} }).constructor, pr = Object.getOwnPropertyDescriptor(SHELL.prototype, 'prompt').get;
  Object.defineProperty(SHELL.prototype, 'prompt', { get() { const h = this.h; return !this.ask && h && h.space ? 'root@' + h.name + ' (' + h.space + '):~# ' : pr.call(this); } });
  const ex0 = SHELL.prototype.exec; SHELL.prototype.exec = function (l, print, done) { if (!this.ask && this.outer && this.outer.length && /^\s*exit\s*$/.test(l)) { this.h = this.outer.pop(); return done(0); } if (!this.ask && this.outer && this.outer.length && this.h.space && !/^\s*(sudo\s+)?ip netns/.test(l) && l.trim()) { this.hist.push(l.trim()); const w = l.trim(), first = NET.words(w.replace(/^sudo\s+/, ''))[0]; if (LASTS.test(first) && CHANGES.test(w)) { keepIt(this.h, 'ip netns exec ' + this.h.space + ' ' + w.replace(/^sudo\s+/, '')); } this.h.typed = []; } return ex0.call(this, l, print, done); };

  ipTool.run = (c) => {
    const h = c.h, a = c.a.slice(), err = (t, k) => { c.print(t + '\n'); c.done(k || 2); }, at = (w) => { const k = a.indexOf(w); return k >= 0 ? a[k + 1] : undefined; }, find = (n) => c.s.iface(n), keep = () => { if (!h.space) h.typed.push('ip ' + a.join(' ')); };
    if (a[0] === '-n' || a[0] === '-netns') { const x = NET.netns(h, a[1]); if (!c.root && !x) return err('Cannot open network namespace "' + a[1] + '": No such file or directory', 1); if (!x) return err('Cannot open network namespace "' + a[1] + '": No such file or directory', 1); return inside(c, x, ['ip'].concat(a.slice(2))); }
    const det = a.filter((x) => /^-d(etails)?$/.test(x)).length; if (det) { a.splice(a.findIndex((x) => /^-d(etails)?$/.test(x)), 1); c.a = a.slice(); c.det = true; }
    if (a[0] && /^netns?$/.test(a[0])) {
      const t = top(h), v = a[1] || 'list'; if (/^(l|list|show|ls)$/.test(v)) { Object.keys(t.spaces).reverse().forEach((n) => c.print(n + '\n')); return c.done(0); } if (!c.root) return err(v === 'exec' ? 'setting the network namespace "' + a[2] + '" failed: Operation not permitted' : 'mount --make-shared /run/netns failed: Operation not permitted', 1);
      if (v === 'add') { if (!a[2]) return err('No netns name specified', 255); if (t.spaces[a[2]]) return err('Cannot create namespace file "/run/netns/' + a[2] + '": File exists', 1); room(h, a[2]); keep(); h.net.emit('change', t); return c.done(0); }
      const x = NET.netns(h, a[2]); if (v === 'exec') { if (!x) return err('Cannot open network namespace "' + a[2] + '": No such file or directory', 1); return inside(c, x, c.a.slice(3)); }
      if (/^(del|delete)$/.test(v)) { if (!x) return err('Cannot remove namespace file "/run/netns/' + a[2] + '": No such file or directory', 1); x.stack.ifs.slice().forEach((i) => { if (i.port) move(i, t); else if (i.name !== 'lo') drop(x, i); }); x.stop(); delete t.spaces[a[2]]; keep(); h.net.emit('change', t); return c.done(0); }
      if (v === 'identify') { c.print((h.space || '') + '\n'); return c.done(0); } return err('Command "' + v + '" is unknown, try "ip netns help".', 255);
    }
    if (/^l(ink)?$/.test(a[0] || '')) {
      const v = a[1], dup = (n, x) => (x || h).stack.iface(n), perm = () => !c.root && (err('RTNETLINK answers: Operation not permitted'), true);
      if (v === 'add') {
        if (perm()) return; const k = at('type'); let name = at('name') && (at('type') !== 'veth' || a.indexOf('name') < a.indexOf('type')) ? at('name') : a[2] === 'dev' ? a[3] : a[2]; if (!k) return err('Not enough information: "type" argument is required.', 255); if (!MAKE[k]) return err('Error: Unknown device type.'); if (name === 'link') return err('Not enough information: "dev" argument is required.', 255); if (name.length > 15) return err('Error: argument "' + name + '" is wrong: "name" not a valid ifname', 255); if (dup(name)) return err('RTNETLINK answers: File exists');
        if (k === 'bridge') make(h, k, name, { filter: at('vlan_filtering') === '1' });
        else if (k === 'veth') { const p = a.indexOf('peer'), pn = p > 0 ? (a[p + 1] === 'name' ? a[p + 2] : a[p + 1]) : 'veth' + (h.net.seq % 90), ns = p > 0 && a.indexOf('netns', p) > 0 ? a[a.indexOf('netns', p) + 1] : null, x = ns ? NET.netns(h, ns) : h; if (!x) return err('Error: argument "' + ns + '" is wrong: Invalid "netns" value', 255); if (dup(pn, x) || x === h && pn === name) return err('RTNETLINK answers: File exists'); const i = make(h, k, name), j = make(x, k, pn); i.peer = j; j.peer = i; }
        else if (k === 'vlan') { const q = a.indexOf('link', 1), bn = q > 0 ? a[q + 1] : '', b = find(bn), id = +at('id'); if (!b) return err(bn ? 'Cannot find device "' + bn + '"' : 'Not enough information: "link" argument is required.', 1); if (!(id > 0 && id < 4095)) return err('Error: argument "' + at('id') + '" is wrong: id is invalid', 255); const i = make(h, k, name, { base: b, id }); i.mac = b.mac; }
        else if (k === 'vxlan') { const id = +at('id'), r = at('remote'); if (!(id > 0)) return err('vxlan: missing virtual network identifier', 255); if (r && !ip.ok(r)) return err('Error: argument "' + r + '" is wrong: Invalid address', 255); make(h, k, name, { id, remote: r ? [r] : [], local: at('local') }); }
        else make(h, k, name); if (at('master')) { const b = find(at('master')); if (b && b.br) b.br.join(find(name)); } keep(); return c.done(0);
      }
      if (/^(del|delete)$/.test(v)) { if (perm()) return; const n = a[2] === 'dev' ? a[3] : a[2], i = find(n); if (!i) return err('Cannot find device "' + n + '"', 1); if (!i.kind) return err('RTNETLINK answers: Operation not supported'); drop(h, i); keep(); return c.done(0); }
      if (v === 'set') {
        const n = a[2] === 'dev' ? a[3] : a[2], i = find(n); if (i && perm()) return; let did = false;
        if (i && a.includes('master')) { const b = find(at('master')); if (!b) return err('Error: argument "' + at('master') + '" is wrong: Device does not exist', 255); if (!b.br) return err('RTNETLINK answers: Operation not supported'); if (i === b || i.br) return err('RTNETLINK answers: Too many levels of symbolic links'); if (i.master) i.master.br.leave(i); b.br.join(i); did = true; }
        if (i && a.includes('nomaster')) { if (i.master) i.master.br.leave(i); did = true; } if (i && i.br && at('vlan_filtering') !== undefined) { i.br.filter = at('vlan_filtering') === '1'; i.br.fdb.clear(); did = true; }
        if (i && a.includes('netns')) { const w = at('netns'), x = w === '1' ? top(h) : NET.netns(h, w); if (!x) return err('Error: argument "' + w + '" is wrong: Invalid "netns" value', 255); if (i.br || i.name === 'lo') return err('RTNETLINK answers: Invalid argument'); if (dup(i.name, x)) return err('RTNETLINK answers: File exists'); move(i, x); did = true; }
        if (i && at('name') && !a.includes('type')) { if (i.on) return err('RTNETLINK answers: Device or resource busy'); if (dup(at('name'))) return err('RTNETLINK answers: File exists'); i.name = at('name'); did = true; }
        if (did && !/(^| )(up|down|mtu|address)( |$)/.test(a.join(' '))) { keep(); c.s.changed(); return c.done(0); } if (i && i.kind && !did && !/(^| )(up|down|mtu|address)( |$)/.test(a.join(' '))) return err('Error: either "dev" is duplicate, or "' + (a[a.length - 1]) + '" is a garbage.', 255);
        const r = ip0(c); if (i && (i.kind || i.master || i.name === 'lo')) all(h).forEach((x) => x.stack.changed()); if (i && a.includes('up')) { const go = (x) => { if (x.stack.live(x)) x.stack.linkUp(x); }; go(i); if (i.peer) go(i.peer); if (i.master) go(i.master); } return r;
      }
      if (!v || /^(show|list|ls)$/.test(v)) { const m = at('master'), k = at('type'); if (m || k) { c.only = (i) => (!m || i.master && i.master.name === m) && (!k || i.kind === k); c.a = ['link']; } }
    }
    if (a[0] && /^(route|r)$/.test(a[0]) && /^(add|del|replace)$/.test(a[1] || '') && a.includes('src')) { const k = c.a.indexOf('src'); c.a.splice(k, 2); }
    return ip0(c);
  };
  // names and the last words of a line in ip addr and ip link: eth0.10@eth0, vb@if7, master br0
  NET.ifName = (i) => i.name + (i.base ? '@' + i.base.name : i.peer ? '@' + (i.peer.stack === i.stack ? i.peer.name : 'if' + (i.peer.stack.ifs.indexOf(i.peer) + 1)) : '');
  NET.ifMore = (i, det) => (i.xdp ? ' xdp' : '') + (i.master ? ' master ' + i.master.name : '') + (det && i.kind ? '' : ''); NET.ifRoom = (s, i) => { if (!i.peer || i.peer.stack === i.stack) return ''; const x = i.peer.stack.dev; return x.space ? ' link-netns ' + x.space : ' link-netnsid 0'; };
  NET.ifKind = (i) => (i.br ? 'bridge vlan_filtering ' + (i.br.filter ? 1 : 0) + ' ageing_time 30000 stp_state 0' : i.kind === 'veth' ? 'veth' : i.kind === 'vlan' ? 'vlan protocol 802.1Q id ' + i.tag : i.vx ? 'vxlan id ' + i.vx.id + (i.vx.remote.length ? ' remote ' + i.vx.remote.join(' ') : '') + (i.vx.local ? ' local ' + i.vx.local : '') + ' srcport 0 0 dstport 4789 ttl auto ageing 300' : i.kind || '');

  /* ================================================= bridge */
  tool('bridge', 'linux', 'bridge link: the ports of the bridges.  bridge fdb show: which MAC address is behind which port, bridge vlan: VLANs of each port, bridge vlan add dev PORT vid 10 pvid untagged', (c) => {
    const h = c.h, a = c.a.filter((x) => x[0] !== '-'), at = (w) => { const k = a.indexOf(w); return k >= 0 ? a[k + 1] : undefined; }, B = c.s.ifs.filter((i) => i.br), err = (t) => { c.print(t + '\n'); c.done(255); }, ob = a[0] || '';
    if (/^l(ink)?$/.test(ob)) { B.forEach((b) => b.br.ports.forEach((p) => { if (at('dev') && at('dev') !== p.name) return; c.print((c.s.ifs.indexOf(p) + 1) + ': ' + NET.ifName(p) + ': <BROADCAST,MULTICAST' + (p.on ? ',UP' : '') + (c.s.live(p) ? ',LOWER_UP' : '') + '> mtu ' + p.mtu + ' master ' + b.name + ' state ' + (c.s.live(p) ? 'forwarding' : 'disabled') + ' priority 32 cost ' + (p.kind ? 2 : 4) + '\n'); })); return c.done(0); }
    if (ob === 'fdb') { const only = at('br') || at('dev'); B.forEach((b) => { if (only && b.name !== only && !b.br.ports.some((p) => p.name === only)) return; b.br.ports.forEach((p) => { if (at('dev') && p.name !== at('dev')) return; for (const e of b.br.fdb.values()) if (e.i === p && h.net.t - e.t < 300000) c.print(e.mac + ' dev ' + p.name + (e.v ? ' vlan ' + e.v : '') + ' master ' + b.name + '\n'); c.print(p.mac + ' dev ' + p.name + ' master ' + b.name + ' permanent\n'); }); c.print(b.mac + ' dev ' + b.name + ' master ' + b.name + ' permanent\n'); }); return c.done(0); }
    if (/^v(lan)?$/.test(ob)) {
      if (!a[1] || a[1] === 'show') { c.print(pad('port', 18) + 'vlan-id\n'); B.forEach((b) => b.br.ports.concat(b).forEach((p) => { const L = [...b.br.vlans.get(p)].sort((x, y) => x[0] - y[0]); L.forEach(([v, e], k) => c.print(pad(k ? '' : p.name, 18) + v + (e.pvid ? ' PVID' : '') + (e.untagged ? ' Egress Untagged' : '') + '\n')); if (!L.length) c.print(pad(p.name, 18) + 'None\n'); })); return c.done(0); }
      if (!c.root) return err('RTNETLINK answers: Operation not permitted'); const i = c.s.iface(at('dev')); if (!i) return err('Cannot find device "' + (at('dev') || '') + '"'); const b = i.br ? i : i.master; if (!b || i.br && !a.includes('self')) return err('RTNETLINK answers: Operation not supported'); const m = /^(\d+)(?:-(\d+))?$/.exec(at('vid') || ''); if (!m) return err('Missing VLAN ID argument'); const L = b.br.vlans.get(i);
      for (let v = +m[1]; v <= +(m[2] || m[1]); v++) { if (a[1] === 'add') { if (a.includes('pvid')) for (const e of L.values()) e.pvid = false; L.set(v, { pvid: a.includes('pvid'), untagged: a.includes('untagged') }); } else L.delete(v); } b.br.fdb.clear(); if (!h.space) h.typed.push('bridge ' + a.join(' ')); return c.done(0);
    } use('Usage: bridge { link | fdb | vlan } [ COMMAND ]');
  });

  /* ================================================= tc netem: a bad line on purpose */
  const num = (x, U) => { const m = /^([\d.]+)([a-z%]*)$/i.exec(x || ''); return m && U[m[2].toLowerCase()] !== undefined ? +m[1] * U[m[2].toLowerCase()] : null; }, MS = { '': 0.001, us: 0.001, ms: 1, s: 1000 }, RATE = { kbit: 1e3, mbit: 1e6, gbit: 1e9 };
  // every interface sends through this: first the queue (netem), then the way out it had
  function wear(i) { if (i.worn) return; i.worn = true; const raw = i.out; i.out = (f) => { const q = i.netem; if (!q) return raw(f); const n = i.stack.net; q.sent++; if (q.loss && n.rand() < q.loss) { q.lost++; i.stack.net.emit('lost', { dev: top(i.stack.dev), iface: i, pkt: f.p, why: 'tc netem on ' + i.name + ' loses it on purpose' }); return; } let t = n.t; if (q.rate) { q.free = Math.max(q.free || 0, t) + NET.size(f) * 8000 / q.rate; if (q.free - t > 2000) { q.lost++; return; } t = q.free; } t += q.delay + (q.jitter ? (n.rand() * 2 - 1) * q.jitter : 0); n.at(Math.max(n.t, t), () => { if (i.on) raw(f); }, true); }; }
  const add0 = NET.Stack.prototype.addIf; NET.Stack.prototype.addIf = function (o) { const i = add0.call(this, o); if (!i.kind && this.dev instanceof NET.Host && i.name !== 'lo' && !i.wg) wear(i); return i; };
  tool('tc', 'linux', 'tc qdisc add dev eth0 root netem delay 100ms loss 1%: a slow or bad line on purpose.  tc qdisc show, tc qdisc del dev eth0 root', (c) => {
    const h = c.h, a = c.a.filter((x) => x !== '-s'), at = (w) => { const k = a.indexOf(w); return k >= 0 ? a[k + 1] : undefined; }, err = (t) => { c.print(t + '\n'); c.done(2); }; if (!/^q(disc)?$/.test(a[0] || '')) use('Usage: tc qdisc { show | add | change | del } dev DEVICE root netem [ delay TIME [JITTER] ] [ loss PERCENT ] [ rate RATE ]');
    const say = (q) => 'netem 8001: root refcnt 2 limit 1000' + (q.delay ? ' delay ' + q.delay + 'ms' + (q.jitter ? '  ' + q.jitter + 'ms' : '') : '') + (q.loss ? ' loss ' + q.loss * 100 + '%' : '') + (q.rate ? ' rate ' + q.rate / 1e6 + 'Mbit' : ''); if (!a[1] || /^(show|list|ls)$/.test(a[1])) { c.s.ifs.forEach((i) => { if (at('dev') && i.name !== at('dev')) return; c.print('qdisc ' + (i.netem ? say(i.netem) : (i.name === 'lo' || i.kind ? 'noqueue' : 'fq_codel') + ' 0: dev ' + i.name + ' root refcnt 2').replace(/8001: root/, '8001: dev ' + i.name + ' root') + '\n' + (c.a.includes('-s') && i.netem ? ' Sent ' + i.netem.sent + ' pkt (dropped ' + i.netem.lost + ')\n' : '')); }); return c.done(0); }
    if (!c.root) return err('RTNETLINK answers: Operation not permitted'); const i = c.s.iface(at('dev')); if (!i) return err('Cannot find device "' + (at('dev') || '') + '"'); const keep = () => { if (!h.space) h.typed.push('tc ' + a.join(' ')); };
    if (/^del/.test(a[1])) { if (!i.netem) return err('Error: Cannot delete qdisc with handle of zero.'); i.netem = null; keep(); return c.done(0); } if (!/^(add|change|replace)$/.test(a[1])) use('Command "' + a[1] + '" is unknown, try "tc qdisc help".'); if (!a.includes('netem')) return err('Error: this simulation knows netem only.'); if (a[1] === 'add' && i.netem) return err('Error: Exclusivity flag on, cannot modify.');
    const d = at('delay'), delay = d === undefined ? 0 : num(d, MS), jn = d === undefined ? null : num(a[a.indexOf('delay') + 2], MS), loss = at('loss') === undefined ? 0 : num(at('loss') === 'random' ? a[a.indexOf('loss') + 2] : at('loss'), { '%': 0.01 }), rate = at('rate') === undefined ? 0 : num(at('rate'), RATE); if (delay === null) return err('Illegal "latency"'); if (loss === null) return err('Illegal "loss"'); if (rate === null) return err('Illegal "rate"'); i.netem = { delay, jitter: jn && /ms|us|s/.test(a[a.indexOf('delay') + 2]) ? jn : 0, loss, rate, sent: 0, lost: 0 }; keep(); c.done(0);
  });

  /* ================================================= XDP: a small program at the card itself */
  const xdpHit = (i, f) => { const X = i.xdp, k = f.p; if (!k || !k.src) return false; const q = k.p || {}, hit = X.rules.find((r) => (r.ip ? r.m.src && k.src === r.ip || r.m.dst && k.dst === r.ip : r.port ? (!r.proto || r.proto === k.proto) && /tcp|udp/.test(k.proto) && (r.m.dst && q.dp === r.port || r.m.src && q.sp === r.port) : r.mac ? f.src === r.mac : false)); X.n[hit ? 0 : 1]++; X.b[hit ? 0 : 1] += NET.size(f); if (hit) hit.n++; return !!hit; }; NET.xdpHit = (i, f) => { const X = i.xdp, n = X.n.slice(), b = X.b.slice(), L = X.rules.map((r) => r.n), r = xdpHit(i, f); X.n = n; X.b = b; X.rules.forEach((y, k) => { y.n = L[k]; }); return r; };
  tool('xdp-filter', 'linux', 'xdp-filter load eth0: put a filter in the card driver.  xdp-filter ip ADDRESS -m src, xdp-filter port 23 -p tcp, xdp-filter status, xdp-filter unload eth0', (c) => {
    const h = c.h, t = top(h), v = c.a[0], o = NET.opts(c.a.slice(1), { m: 1, p: 1, r: 0, remove: 0, mode: 1 }), err = (x) => { c.print(x + '\n'); c.done(1); }; if (!c.root) return err('This program must be run as root.'); const R = t.xdpRules = t.xdpRules || [], keep = () => { if (!h.space) h.typed.push('xdp-filter ' + c.a.join(' ')); };
    if (v === 'load') { const i = c.s.iface(o._[0]); if (!i || !i.port) return err("Couldn't find network interface '" + (o._[0] || '') + "'."); if (i.xdp) return err('xdp-filter is already loaded on ' + i.name + '.'); i.xdp = { rules: R, n: [0, 0], b: [0, 0] }; keep(); return c.done(0); } if (v === 'unload') { const i = c.s.iface(o._[0]); if (!i || !i.xdp) return err('xdp-filter is not loaded on ' + (o._[0] || '') + '.'); i.xdp = null; if (!all(h).some((x) => x.stack.ifs.some((y) => y.xdp))) t.xdpRules = []; keep(); return c.done(0); } const on = all(h).flatMap((x) => x.stack.ifs.filter((y) => y.xdp));
    if (v === 'status') { if (!on.length) return err('No loaded xdp-filter programs found.'); const s = (k, w) => on.reduce((m, i) => m + i.xdp[w][k], 0); c.print('CURRENT XDP-FILTER STATUS:\n\nAggregate per-action statistics:\n  Action                 Options    Packets   Bytes\n  XDP_DROP               ' + pad('', 11) + pad(s(0, 'n'), 10) + s(0, 'b') + '\n  XDP_PASS               ' + pad('', 11) + pad(s(1, 'n'), 10) + s(1, 'b') + '\n\nLoaded on interfaces:\n' + on.map((i) => '  ' + i.name + '  (native mode)\n').join('') + '\nFilter rules:\n  What              Mode      Hits\n' + R.map((r) => '  ' + pad(r.ip || r.mac || (r.proto || 'tcp,udp') + ' ' + r.port, 18) + pad(Object.keys(r.m).join(','), 10) + r.n + '\n').join('')); return c.done(0); }
    if (!/^(ip|port|ether)$/.test(v || '')) use('Usage: xdp-filter COMMAND [options]\n\nCOMMAND can be one of: load, unload, port, ip, ether, status'); if (!on.length) return err("Couldn't find an XDP program loaded. Did you run xdp-filter load?"); const m = {}; String(o.m || o.mode || (v === 'ip' ? 'dst' : v === 'port' ? 'dst' : 'src')).split(',').forEach((x) => { m[x] = true; }); const r = { m, n: 0 }; if (v === 'ip') { r.ip = ip.norm(o._[0] || ''); if (!r.ip) return err('Invalid IP address: ' + (o._[0] || '')); } else if (v === 'port') { r.port = +o._[0]; r.proto = o.p; if (!(r.port > 0)) return err('Invalid port'); } else r.mac = NET.mac.norm(o._[0] || '');
    const same = (x) => x.ip === r.ip && x.port === r.port && x.mac === r.mac && x.proto === r.proto; if (o.r || o.remove) { const k = R.findIndex(same); if (k < 0) return err('No such rule.'); R.splice(k, 1); } else if (!R.some(same)) R.push(r); keep(); c.done(0);
  });

  /* ================================================= python3 -m http.server: a web server in one line */
  T.python3.forEach((t) => { const r0 = t.run; t.run = (c) => { if (c.a[0] !== '-m' || c.a[1] !== 'http.server') return r0(c); const port = +c.a.find((x, k) => k > 1 && /^\d+$/.test(x)) || 8000, L = Object.keys(c.h.files).filter((f) => f[0] !== '/'), pages = { '/': c.h.files['index.html'] || '<h1>Directory listing for /</h1>\n<ul>\n' + L.map((f) => '<li><a href="' + f + '">' + f + '</a></li>\n').join('') + '</ul>\n' }; L.forEach((f) => { pages['/' + f] = c.h.files[f]; }); if (port < 1024 && !c.root && !c.h.space) { c.print('PermissionError: [Errno 13] Permission denied\n'); return c.done(1); } const s = S.http(c.h, { port, pages }); if (s.failed) { c.print('OSError: [Errno 98] Address already in use\n'); return c.done(1); } c.print('Serving HTTP on 0.0.0.0 port ' + port + ' (http://0.0.0.0:' + port + '/) ...\n'); c.onstop(() => s.stop()); }; });

  /* ================================================= nft monitor trace */
  const nt = T.nft[0], nr = nt.run; nt.run = (c) => { if (c.a[0] !== 'monitor') return nr(c); if (!c.root) { c.print('Operation not permitted (you must be root)\n'); return c.done(1); } if (c.a[1] !== 'trace') use('Usage: nft monitor trace'); const off = c.h.net.on((w, x) => { if (w === 'nftrace' && x.h === c.h && c.live()) c.print(x.text + '\n'); }); c.onstop(off); };
})();
