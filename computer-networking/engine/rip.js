/*
 * rip.js: RIP version 2, the simplest routing protocol: "I can reach these networks, so many routers away."
 *
 *   router rip     version 2     no auto-summary     network 10.0.0.0     passive-interface X     default-information originate     timers basic 30 180 180 240     offset-list 0 in 5 g0/2
 *   interface:  no ip split-horizon        (then bad news may run in circles until 16 is reached)
 *   dev.cfg.rip = { nets, passive, def, timers }      dev.rip.T: 'net/len' → { net, len, from: Map neighbour → { m, i, t } }
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, IOS = NET.IOS, cmd = IOS.cmd, sh = IOS.show, G = '224.0.0.9', pad = (s, n) => String(s).padEnd(n), INF = 16;
  const classLen = (a) => { const b = +a.split('.')[0]; return b < 128 ? 8 : b < 192 ? 16 : 24; }, mine = (c, ic) => ic.v4.length && c.nets.some((n) => ip.has(n, classLen(n), ic.v4[0].a));

  class Rip {
    constructor(d) { this.d = d; this.net = d.net; this.T = new Map(); this.said = new Map(); const every = this.timers[0] * 1000; this.beat = this.net.every(every, () => this.tell(null, true), 300 + d.no * 131 % 900); this.clock = this.net.every(1000, () => this.age()); d.stack.groups.add(G); d.stack.udp(520, (k, reply, i) => this.hear(i, k)); }
    get cfg() { return this.d.cfg.rip; } get timers() { return (this.cfg && this.cfg.timers) || [30, 180, 180, 240]; }
    stop() { [this.beat, this.clock, this.soon].forEach((e) => this.net.cancel(e)); this.dead = true; this.d.stack.udpPorts.delete(520); this.put([]); }
    ifs() { return Object.values(this.d.cfg.if).filter((ic) => ic.i && !ic.shut && mine(this.cfg, ic) && this.d.stack.live(ic.i)); }
    best(r) { let m = INF, L = []; r.from.forEach((h, via) => { if (h.m < m) { m = h.m; L = []; } if (h.m === m && m < INF) L.push({ via, i: h.i }); }); return { m, L }; }
    // what this router would tell on one interface
    news(ic) {
      const O = [], add = (net, len, m) => { if (!O.some((o) => o.net === net && o.len === len)) O.push({ net, len, m }); };
      this.ifs().forEach((o) => { if (o !== ic) o.v4.forEach((x) => add(ip.net(x.a, x.len), x.len, 1)); });
      if (this.cfg.def && this.d.stack.route('0.0.0.0')) add('0.0.0.0', 0, 1);
      this.T.forEach((r) => { const b = this.best(r), own = this.ifs().some((o) => o.v4.some((x) => ip.net(x.a, x.len) === r.net && x.len === r.len)); if (own) return; if (!ic.noSplit && (b.L.some((h) => h.i === ic.i) || (!b.L.length && r.last === ic.i))) return; add(r.net, r.len, Math.min(INF, b.m + 1)); });
      (this.gone || []).forEach((g) => add(g.net, g.len, INF)); const x = (this.cfg.off || {})['out ' + ic.name] || 0; O.forEach((o) => { o.m = Math.min(INF, o.m + x); }); return O;
    }
    tell(only, calm) { if (this.dead || !this.d.up) return; this.ifs().forEach((ic) => { if (ic.loop || (this.cfg.passive || {})[ic.name] || (only && only !== ic)) return; const L = this.news(ic); if (L.length) this.send(ic, L, calm); }); if (!only) this.gone = []; }
    send(ic, L, calm) { const i = ic.i; i.out({ src: i.mac, dst: '01:00:5e:00:00:09', type: 'ip4', bg: !!calm, p: { v: 4, src: ic.v4[0].a, dst: G, ttl: 2, tos: 192, id: 0, proto: 'udp', p: { sp: 520, dp: 520, data: '', app: { proto: 'rip', cmd: 2, L } } } }); }
    trigger() { if (this.soon) return; this.soon = this.net.after(80 + this.d.no * 53 % 160, () => { this.soon = null; this.tell(); }); }
    hear(i, k) {
      const a = k.p.app, ic = i.ic; if (!a || a.proto !== 'rip' || !ic || !this.ifs().includes(ic) || !i.v4.some((x) => ip.has(x.a, x.len, k.src)) || i.v4.some((x) => x.a === k.src)) return; if (a.cmd === 1) return this.tell(ic);
      this.heard = this.heard || new Map(); this.heard.set(k.src, this.net.t); let news = false;
      a.L.forEach((e) => { const key = e.net + '/' + e.len; let r = this.T.get(key); if (!r) { if (e.m >= INF) return; r = { net: e.net, len: e.len, from: new Map() }; this.T.set(key, r); } const was = this.best(r), h = r.from.get(k.src); if (e.m >= INF && !h) return; const em = Math.min(INF, e.m + ((this.cfg.off || {})['in ' + ic.name] || 0)); r.from.set(k.src, { m: em, i, t: this.net.t }); r.last = i; const now = this.best(r); if (was.m !== now.m) news = true; });
      this.put(); if (news) this.trigger();
    }
    age() { if (this.dead) return; let ch = false; const [, inv, , flush] = this.timers; this.T.forEach((r, key) => { r.from.forEach((h, via) => { const dt = (this.net.t - h.t) / 1000; if (dt > inv && h.m < INF) { h.m = INF; ch = true; } if (dt > flush) r.from.delete(via); }); if (!r.from.size) this.T.delete(key); }); if (ch) { this.put(); this.trigger(); } }
    // cables pulled, addresses changed
    refresh() {
      const now = new Map(); this.ifs().forEach((ic) => ic.v4.forEach((x) => now.set(ip.net(x.a, x.len) + '/' + x.len, { net: ip.net(x.a, x.len), len: x.len }))); let ch = false; const key = [...now.keys()].sort().join();
      if (key !== this.key) { this.said.forEach((v, k) => { if (!now.has(k)) (this.gone = this.gone || []).push(v); }); const fresh = this.ifs().filter((ic) => !(this.live || []).includes(ic)); this.said = now; this.key = key; ch = true; fresh.forEach((ic) => { if (!ic.loop && !(this.cfg.passive || {})[ic.name]) { const i = ic.i; i.out({ src: i.mac, dst: '01:00:5e:00:00:09', type: 'ip4', p: { v: 4, src: ic.v4[0].a, dst: G, ttl: 2, tos: 192, id: 0, proto: 'udp', p: { sp: 520, dp: 520, data: '', app: { proto: 'rip', cmd: 1, L: [] } } } }); } }); }
      this.live = this.ifs(); const on = this.live.map((ic) => ic.i); this.T.forEach((r) => r.from.forEach((h) => { if (!on.includes(h.i) && h.m < INF) { h.m = INF; ch = true; } })); this.put(); if (ch) this.trigger();
    }
    put(none) { const s = this.d.stack, old = s.dyn.filter((r) => r.src === 'R'), L = []; if (!none) this.T.forEach((r) => { const b = this.best(r); if (b.m < INF) b.L.slice(0, 4).forEach((h) => { const o = old.find((z) => z.net === r.net && z.len === r.len && z.via === h.via && z.metric === b.m); L.push({ net: r.net, len: r.len, via: h.via, iface: h.i, ad: 120, metric: b.m, src: 'R', t: o ? o.t : this.net.t }); }); }); const f = (Z) => Z.map((r) => r.net + r.len + r.via + r.metric).sort().join(); if (f(old) !== f(L)) { s.dyn = s.dyn.filter((r) => r.src !== 'R').concat(L); s.changed(); } }
  }
  const sync = (d) => { const c = d.cfg.rip; if (d.isSwitch && !d.cfg.routing) return; if (!c) { if (d.rip) { d.rip.stop(); d.rip = null; } return; } if (!d.rip || d.rip.dead || d.rip.stack !== d.stack) { d.rip = new Rip(d); d.rip.stack = d.stack; } d.rip.refresh(); };
  IOS.sync(sync); (IOS.onRoutes = IOS.onRoutes || []).push((d) => { if (d.rip && !d.rip.dead && d.cfg.rip) d.rip.refresh(); });
  const start0 = NET.Managed.prototype.start; NET.Managed.prototype.start = function (a) { this.rip = null; start0.call(this, a); }; const stop0 = NET.Managed.prototype.stop; NET.Managed.prototype.stop = function () { if (this.rip) { const R = this.rip; R.dead = true; [R.beat, R.clock, R.soon].forEach((e) => this.net.cancel(e)); } stop0.call(this); };

  IOS.mode('rip', '(config-router)#', 'conf'); IOS.sub('rip'); const R = (p, f, h) => cmd('rip', p, (x, a, no) => f(x.cfg.rip, a, no, x), h);
  cmd('conf', 'router rip', (x, a, no) => { if (no) { x.cfg.rip = null; return; } x.cfg.rip = x.cfg.rip || { nets: [], passive: {} }; x.s.mode = 'rip'; }, 'The simplest routing protocol');
  R('version 2', () => {}, 'The version with masks'); R('auto-summary', () => {}, 'Not used here'); R('network <ip>', (c, a, no) => { const n = ip.net(a[0], classLen(a[0])); c.nets = c.nets.filter((z) => z !== n); if (!no) c.nets.push(n); }, 'Interfaces that take part, as a whole class A, B or C network');
  R('passive-interface <if>', (c, a, no) => { if (no) delete c.passive[a[0]]; else c.passive[a[0]] = true; }, 'Say nothing on this interface'); R('default-information originate', (c, a, no) => { c.def = !no; }, 'Tell the others about the default route'); R('timers basic <1-4294967> <1-4294967> <0-4294967> <1-4294967>', (c, a, no, x) => { c.timers = no ? null : a.slice(0, 4); if (x.dev.rip) { x.dev.rip.stop(); } }, 'Update, invalid, hold, flush in seconds');
  R('offset-list 0 in|out <1-16> <if>', (c, a, no) => { c.off = c.off || {}; if (no) delete c.off[a[0] + ' ' + a[2]]; else c.off[a[0] + ' ' + a[2]] = a[1]; }, 'Make the routes on one interface look longer than they are');
  cmd('if subif', 'ip split-horizon', (x, a, no) => { x.ic.noSplit = no; }, 'Never tell a neighbour what you have learned from it'); IOS.ifconf((d, ic, W) => { if (ic.noSplit) W('no ip split-horizon'); });
  IOS.conf((d, W) => { const c = d.cfg.rip; if (!c) return; W('router rip'); W(' version 2'); if (c.timers) W(' timers basic ' + c.timers.join(' ')); Object.keys(c.passive).forEach((n) => W(' passive-interface ' + n)); c.nets.forEach((n) => W(' network ' + n)); Object.keys(c.off || {}).forEach((k) => { const y = k.split(' '); W(' offset-list 0 ' + y[0] + ' ' + c.off[k] + ' ' + y[1]); }); if (c.def) W(' default-information originate'); W(' no auto-summary'); }, 61);
  sh('ip route rip', (x) => IOS.routes(x, 4, (r) => r.src === 'R')); sh('ip rip database', (x) => { const r = x.dev.rip; if (!r) return ''; const O = []; r.said.forEach((n) => O.push([n.net + '/' + n.len, '    directly connected'])); r.T.forEach((e, k) => { const b = r.best(e); O.push([k, b.L.length ? b.L.map((h) => '    [' + b.m + '] via ' + h.via + ', ' + h.i.name).join('\n') : '    is possibly down']); }); return O.sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).map((o) => pad(o[0], 20) + '\n' + o[1]).join('\n') + '\n'; }, 'All that RIP knows');

  const u16 = (n) => String.fromCharCode((n >> 8) & 255, n & 255), u32 = (n) => u16(n >>> 16) + u16(n), ch = (...b) => String.fromCharCode(...b), mask = (n) => ip.mask(n).split('.').map(Number);
  NET.apps.rip = { ports: [520], name: 'RIP', build: (a) => ch(a.cmd, 2, 0, 0) + (a.cmd === 1 ? u32(0) + u32(0) + u32(0) + u32(0) + u32(INF) : a.L.map((e) => u16(2) + u16(0) + ch(...ip.bytes(e.net), ...mask(e.len)) + u32(0) + u32(e.m)).join('')),
    tree(w, a, d) { const by = (s) => NET.strB(s); w.layer('rip', 'Routing Information Protocol'); w.u8('Command', 'rip.command', a.cmd, a.cmd === 1 ? 'Request (1)' : 'Response (2)', a.cmd === 1 ? 'Tell me everything you know.' : ''); w.u8('Version', 'rip.version', 2); w.u16('Unused', '', 0); if (a.cmd === 1) w.f('Everything, please', '', by(u32(0) + u32(0) + u32(0) + u32(0) + u32(INF)), 'metric 16'); a.L.forEach((e) => { w.u16('Address family', '', 2, 'IP (2)'); w.u16('Route tag', '', 0); w.f('Network', 'rip.ip', ip.bytes(e.net), e.net + '/' + e.len); w.f('Mask', 'rip.netmask', mask(e.len), mask(e.len).join('.')); w.u32('Next hop', '', 0, 'the sender'); w.u32('Metric', 'rip.metric', e.m, e.m >= INF ? '16, unreachable' : e.m + (e.m === 1 ? ' router' : ' routers')); }); d.proto = 'RIP'; d.info = a.cmd === 1 ? 'Tell me your routes' : a.L.map((e) => e.net + '/' + e.len + (e.m >= INF ? ' gone' : ' in ' + e.m)).slice(0, 4).join(', ') + (a.L.length > 4 ? ' ...' : ''); } };
})();
