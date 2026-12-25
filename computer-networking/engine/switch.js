/*
 * switch.js: switches. The switching part (NET.Bridge) learns addresses, keeps VLANs apart and runs Rapid Spanning Tree;
 * it is shared by plain switches, managed switches and access points.
 *
 *   port settings (port.sw): { mode: 'access'|'trunk', vlan, native, allowed: null | [..], portfast, bpduguard, rootguard, prio, cost }
 *   bridge.vlans: { 1: 'default' }     bridge.table: Map 'vlan mac' → { port, t }     bridge.stp: per VLAN, roles and states of the ports
 * A managed switch (kind 'switch') is set up through its console, see ios.js. Kind 'hub' repeats everything to everybody.
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip;
  const cost = (p) => p.sw.cost || (p.speed >= 10000 ? 2 : p.speed >= 2000 ? 3 : p.speed >= 1000 ? 4 : p.speed >= 100 ? 19 : 100);
  const less = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i]) return true; if (a[i] > b[i]) return false; } return false; };

  class Bridge {
    constructor(dev, o) { this.dev = dev; this.net = dev.net; this.vlans = { 1: 'default' }; this.table = new Map(); this.fixed = new Map(); this.age = 300000; this.stpOn = !(o && o.stp === false); this.prio = {}; this.st = {}; this.mac = NET.mac.make(((dev.no + 1) << 12)); this.moves = 0; }
    setup(p) { p.sw = Object.assign({ mode: 'access', vlan: 1, native: 1, allowed: null, portfast: false }, p.sw); return p; }
    ports() { return this.dev.ports.filter((p) => p.sw && !p.sw.routed && !p.bundle); }
    all() { return this.ports().concat(this.dev.bundles ? Object.values(this.dev.bundles).filter((b) => b.sw && !b.sw.routed) : []); }
    carries(p, v) { return this.vlans[v] !== undefined && (p.sw.mode === 'trunk' ? !p.sw.allowed || p.sw.allowed.includes(v) : p.sw.vlan === v); }
    active(v) { return this.all().filter((p) => p.up && this.carries(p, v)); }
    start() { this.table.clear(); this.st = {}; if (this.stpOn) { this.net.cancel(this.hello); this.hello = this.net.every(2000, () => this.beat(), 10 + this.dev.no * 7 % 200); } }
    stop() { this.net.cancel(this.hello); this.table.clear(); this.st = {}; }

    /* frames */
    receive(p, f) {
      const s = p.sw; let v;
      if (f.type === 'stp') { if (this.stpOn) this.bpdu(p, f); else this.flood(p, f, f.vlan || s.native); return; }
      if (s.mode === 'trunk') { v = f.vlan || s.native; if (!this.carries(p, v)) return this.net.drop(p, f, 'VLAN ' + v + ' is not allowed on this trunk'); } else { if (f.vlan && f.vlan !== s.vlan) return this.net.drop(p, f, 'a tagged frame on an access port'); v = f.vlan ? s.vlan : f.type === 'ip4' && s.voice && f.vlan === s.voice ? s.voice : s.vlan; if (this.vlans[v] === undefined) return this.net.drop(p, f, 'VLAN ' + v + ' does not exist here'); }
      if (this.stpOn && this.state(p, v) === 'BLK') return this.net.drop(p, f, 'the port is blocked by spanning tree'); if (this.dev.guard) { const w = this.dev.guard(p, f, v); if (w) return this.net.drop(p, f, w); }
      if (!NET.mac.group(f.src)) this.learn(p, v, f.src); if (this.stpOn && this.state(p, v) !== 'FWD') return this.net.drop(p, f, 'the port is still learning'); this.pass(p, f, v);
    }
    learn(p, v, mac) { const k = v + ' ' + mac, e = this.table.get(k); if (this.fixed.has(k)) return; if (!e && this.table.size >= (this.dev.opts.macs || 8192)) { this.full = (this.full || 0) + 1; return; } if (e && e.port !== p) { this.moves++; this.lastMove = { mac, v, from: e.port.name, to: p.name, t: this.net.t }; } if (!e || e.port !== p) this.net.emit('learn', { dev: this.dev, port: p, vlan: v, mac }); this.table.set(k, { port: p, t: this.net.t, mac, vlan: v }); if (this.table.size > (this.max || 8000)) this.table.delete(this.table.keys().next().value); }
    find(v, mac) { const k = v + ' ' + mac, s = this.fixed.get(k); if (s) return s; const e = this.table.get(k); if (!e) return null; if (this.net.t - e.t > this.age || !e.port.up) { this.table.delete(k); return null; } return e.port; }
    list() { for (const [k, e] of this.table) if (this.net.t - e.t > this.age || !e.port.up) this.table.delete(k); return [...this.table.values()]; }
    // p = null: the frame comes from the switch itself
    pass(p, f, v) {
      const own = this.dev.svi && this.dev.svi(v, f); if (own && !NET.mac.group(f.dst)) { own.stack.receive(own, Object.assign({}, f, { vlan: undefined })); return; }
      const out = NET.mac.group(f.dst) ? null : this.find(v, f.dst); if (out) { if (out !== p) this.out(out, f, v); } else this.flood(p, f, v); if (own && p) own.stack.receive(own, Object.assign({}, f, { vlan: undefined }));
    }
    flood(p, f, v) { this.active(v).forEach((q) => { if (q !== p) this.out(q, f, v); }); }
    out(q, f, v) { if (!q.up || !this.carries(q, v)) return; if (this.stpOn && this.state(q, v) !== 'FWD') return; if (this.dev.guardOut && this.dev.guardOut(q, f, v)) return; const tag = q.sw.mode === 'trunk' ? (v !== q.sw.native ? v : undefined) : q.sw.voice && v === q.sw.voice ? v : undefined; q.send(Object.assign({}, f, { vlan: tag })); }

    /* Rapid Spanning Tree, once for every VLAN */
    prioOf(v) { return (this.prio[v] === undefined ? 32768 : this.prio[v]) + v; }
    me(v) { return [this.prioOf(v), this.mac]; }
    tree(v) { return this.st[v] || (this.st[v] = { ports: new Map(), root: this.me(v), cost: 0, rp: null, changes: 0, since: this.net.t }); }
    pt(T, p) { let x = T.ports.get(p); if (!x) T.ports.set(p, x = { role: 'Desg', state: 'BLK', best: null, t: 0 }); return x; }
    state(p, v) { const T = this.st[v]; if (!this.vlanStp(v)) return 'FWD'; const x = T && T.ports.get(p); return x ? x.state : p.sw.portfast ? 'FWD' : 'BLK'; }
    vlanStp(v) { return !(this.noStp && this.noStp.includes(v)); }
    vids() { return Object.keys(this.vlans).map(Number); }
    portId(p) { return [(p.sw.prio === undefined ? 128 : p.sw.prio), this.dev.ports.indexOf(p) + 1 || 65 + (p.no || 0)]; }
    portUp(p) { if (!this.stpOn) return; this.vids().forEach((v) => { if (!this.carries(p, v) || !this.vlanStp(v)) return; const T = this.tree(v), x = this.pt(T, p); x.best = null; x.role = 'Desg'; x.edge = !!p.sw.portfast; this.set(T, v, p, x, x.edge ? 'FWD' : 'BLK'); if (!x.edge) this.wait(T, v, p, x); this.tell(v, p, true); }); }
    portDown(p) { for (const [k, e] of this.table) if (e.port === p) this.table.delete(k); if (!this.stpOn) return; this.vids().forEach((v) => { const T = this.st[v]; if (!T || !T.ports.has(p)) return; const x = T.ports.get(p); this.net.cancel(x.w); T.ports.delete(p); this.decide(v); }); }
    set(T, v, p, x, s) { if (x.state === s) return; const was = x.state; x.state = s; if (s === 'FWD' && !x.edge) { T.changes++; T.since = this.net.t; this.flush(v, p); this.tc = this.net.t + 4000; } this.net.emit('stp', { dev: this.dev, port: p, vlan: v, was, state: s }); }
    flush(v, but) { for (const [k, e] of this.table) if (e.vlan === v && e.port !== but && !e.port.sw.portfast) this.table.delete(k); }
    // without an agreement from the other side: 15 s of listening, 15 s of learning
    wait(T, v, p, x) { this.net.cancel(x.w); const d = this.delay || 15000; x.w = this.net.after(d, () => { if (x.role === 'Altn' || x.role === 'Back' || T.ports.get(p) !== x) return; this.set(T, v, p, x, 'LRN'); x.w = this.net.after(d, () => { if (x.role !== 'Altn' && x.role !== 'Back' && T.ports.get(p) === x) this.set(T, v, p, x, 'FWD'); }, true); }, true); }
    bpdu(p, f) {
      const b = f.p, v = b.vlan; if (p.sw.bpduguard) { this.dev.shut(p, 'bpduguard', 'SPANTREE-2-BLOCK_BPDUGUARD', 'Received BPDU on port ' + p.name + ' with BPDU Guard enabled. Disabling port.'); return; } if (p.sw.bpdufilter) return;
      if (!this.vlans[v] || !this.carries(p, v)) return; if (p.sw.mode === 'trunk' ? (f.vlan || p.sw.native) !== v : p.sw.vlan !== v) { p.incons = v; return; } p.incons = null; const T = this.tree(v), x = this.pt(T, p); x.edge = false;
      const vec = b.root.concat(b.cost, b.bridge, b.port), mine = this.vector(T, v, p), old = x.best;
      if (p.sw.rootguard && less(vec.slice(0, 2), this.st[v].root)) { if (x.role !== 'Root') { if (!x.guard) this.dev.log(2, 'SPANTREE-2-ROOTGUARD_BLOCK', 'Root guard blocking port ' + p.name + ' on VLAN' + String(v).padStart(4, '0') + '.'); x.guard = this.net.t + 6000; this.set(T, v, p, x, 'BLK'); return; } }
      if (less(vec, mine) || (old && old.slice(3, 7).join() === vec.slice(3, 7).join())) { x.best = less(vec, mine) || !old ? vec : vec; if (!less(vec, mine)) x.best = null; x.t = this.net.t; this.decide(v); }
      else if (less(mine, vec)) { this.tell(v, p, x.state !== 'FWD'); }
      if (b.agree && x.role === 'Desg' && x.state !== 'FWD') { this.net.cancel(x.w); this.set(T, v, p, x, 'FWD'); }
      if (b.propose && x.role === 'Root') { T.ports.forEach((y, q) => { if (q !== p && y.role === 'Desg' && !y.edge && y.state !== 'BLK' && !y.synced) { y.synced = true; this.set(T, v, q, y, 'BLK'); this.wait(T, v, q, y); this.tell(v, q, true); } }); this.net.cancel(x.w); this.set(T, v, p, x, 'FWD'); this.tell(v, p, false, true); } else if (b.propose && (x.role === 'Altn')) this.tell(v, p, false, true);
      if (b.tc && !(x.seenTc > this.net.t - 3000)) { x.seenTc = this.net.t; this.flush(v, p); if (x.role === 'Root' || x.role === 'Desg') this.tc = Math.max(this.tc || 0, this.net.t + 2500); }
    }
    vector(T, v, p) { return T.root.concat(T.cost, this.me(v), this.portId(p)); }
    decide(v) {
      const T = this.tree(v), me = this.me(v), old = T.root.join() + T.cost + (T.rp ? T.rp.name : ''); let best = null, rp = null;
      T.ports.forEach((x, p) => { if (!x.best || !p.up || x.guard > this.net.t) return; const c = x.best.slice(0, 2).concat(x.best[2] + cost(p), x.best.slice(3), this.portId(p)); if (!best || less(c, best)) { best = c; rp = p; } });
      if (best && less(best.slice(0, 2), me)) { T.root = best.slice(0, 2); T.cost = best[2]; T.rp = rp; } else { T.root = me; T.cost = 0; T.rp = null; }
      T.ports.forEach((x, p) => { if (!p.up) return; const mine = this.vector(T, v, p); if (x.edge) { x.role = 'Desg'; return; } if (p === T.rp) { const was = x.role; x.role = 'Root'; if (was !== 'Root') { x.synced = false; if (x.state !== 'FWD') { this.net.cancel(x.w); this.set(T, v, p, x, 'FWD'); } } } else if (x.best && less(x.best, mine)) { const twin = x.best[4] === this.mac; if (x.role !== 'Altn' && x.role !== 'Back') { x.role = twin ? 'Back' : 'Altn'; this.net.cancel(x.w); this.set(T, v, p, x, 'BLK'); } } else { if (x.best && !less(x.best, mine)) x.best = null; if (x.role !== 'Desg') { x.role = 'Desg'; x.synced = false; this.set(T, v, p, x, 'BLK'); this.wait(T, v, p, x); this.tell(v, p, true); } } });
      if (old !== T.root.join() + T.cost + (T.rp ? T.rp.name : '')) { T.ports.forEach((x, p) => { x.synced = false; if (x.role === 'Desg') this.tell(v, p, x.state !== 'FWD'); }); this.net.emit('root', { dev: this.dev, vlan: v, root: T.root }); }
    }
    tell(v, p, propose, agree) { if (!p.up || p.sw.bpdufilter || !this.vlanStp(v)) return; const T = this.tree(v), x = this.pt(T, p); if (!agree && (x.role === 'Altn' || x.role === 'Back')) return; p.send({ src: p.mac, dst: '01:80:c2:00:00:00', type: 'stp', vlan: p.sw.mode === 'trunk' && v !== p.sw.native ? v : undefined, p: { vlan: v, root: T.root, cost: T.cost, bridge: this.me(v), port: this.portId(p), propose: !!propose && !x.edge, agree: !!agree, tc: this.tc > this.net.t, role: x.role, state: x.state } }); }
    beat() { this.vids().forEach((v) => { if (!this.vlanStp(v)) return; const T = this.tree(v); this.all().forEach((p) => { if (!p.up || !this.carries(p, v)) { if (T.ports.has(p)) { this.net.cancel(T.ports.get(p).w); T.ports.delete(p); this.decide(v); } return; } const fresh = !T.ports.has(p), x = this.pt(T, p); if (fresh) { x.edge = !!p.sw.portfast; if (x.edge) this.set(T, v, p, x, 'FWD'); else this.wait(T, v, p, x); } if (x.best && this.net.t - x.t > 6000) { x.best = null; this.decide(v); } if (x.guard && x.guard < this.net.t) { x.guard = 0; this.wait(T, v, p, x); } if (x.role === 'Desg') this.tell(v, p, x.state !== 'FWD' && !x.edge); }); }); }
    settled() { return this.vids().every((v) => this.active(v).every((p) => !this.vlanStp(v) || ['Altn', 'Back'].includes(this.pt(this.tree(v), p).role) || this.state(p, v) === 'FWD')); }
  }
  NET.Bridge = Bridge; NET.stpCost = cost;

  /* the simplest box: everything that comes in goes out everywhere else, one talks at a time */
  class Hub extends NET.Dev {
    constructor(n, k, name, o) { super(n, k, name, o); for (let i = 1; i <= (o.count || 8); i++) this.addPort('port' + i, { speed: 10 }); }
    receive(p, f) { this.ports.forEach((q) => { if (q !== p && q.up) q.send(f); }); } export() { return { count: this.ports.length }; }
  }
  /* a switch out of the box, without settings */
  class Plain extends NET.Dev {
    constructor(n, k, name, o) { super(n, k, name, o); this.bridge = new Bridge(this, { stp: false }); for (let i = 1; i <= (o.count || 8); i++) this.bridge.setup(this.addPort('port' + i)); }
    start() { this.bridge.start(); } stop() { this.bridge.stop(); } receive(p, f) { this.bridge.receive(p, f); } linkChange(p) { if (!p.up) this.bridge.portDown(p); } export() { return { count: this.ports.length }; }
  }
  NET.kinds.hub = Hub; NET.kinds.plain = Plain;

  NET.l2 = NET.l2 || {};
  NET.l2.stp = { size: 39, llc: true, tree: (w, p, d) => { // Rapid PVST+, inside SNAP the real thing; here the plain 802.1w form
    w.layer('llc', 'Logical Link Control'); w.f('DSAP, SSAP, control', '', [0x42, 0x42, 3], 0x42, 'Spanning Tree'); w.layer('stp', 'Rapid Spanning Tree Protocol'); w.u16('Protocol identifier', '', 0); w.u8('Version', 'stp.version', 2, 'rapid (2)'); w.u8('BPDU type', 'stp.type', 2);
    const role = { Root: 2, Desg: 3, Altn: 1, Back: 1 }[p.role] || 0, fl = (p.tc ? 1 : 0) | (p.propose ? 2 : 0) | role << 2 | (p.state !== 'BLK' ? 16 : 0) | (p.state === 'FWD' ? 32 : 0) | (p.agree ? 64 : 0); w.u8('Flags', 'stp.flags', fl, [p.tc && 'topology change', p.propose && 'proposal', p.agree && 'agreement', { Root: 'root port', Desg: 'designated port', Altn: 'alternate port', Back: 'backup port' }[p.role], { FWD: 'forwarding', LRN: 'learning', BLK: 'discarding' }[p.state]].filter(Boolean).join(', '));
    const id = (b) => [b[0] >> 8, b[0] & 255].concat(b[1].split(':').map((x) => parseInt(x, 16))); w.f('Root bridge', 'stp.root.hw', id(p.root), p.root[1], p.root[0] + ' / ' + p.root[1], 'Whom this switch takes for the root: the smallest number wins.'); w.u32('Cost to the root', 'stp.root.cost', p.cost); w.f('This bridge', 'stp.bridge.hw', id(p.bridge), p.bridge[1], p.bridge[0] + ' / ' + p.bridge[1]); w.f('Port', 'stp.port', p.port, p.port[1], p.port[0] + '.' + p.port[1]); w.u16('Message age', '', 0); w.u16('Max age', '', 20 << 8, '20 s'); w.u16('Hello time', '', 2 << 8, '2 s'); w.u16('Forward delay', '', 15 << 8, '15 s'); w.u8('Version 1 length', '', 0);
    d.proto = 'STP'; d.dst = 'Spanning-tree'; d.info = 'VLAN ' + p.vlan + '  Root = ' + p.root[0] + ' / ' + p.root[1] + '  Cost = ' + p.cost + '  Port = ' + p.port.join('.') + (p.propose ? '  Proposal' : p.agree ? '  Agreement' : ''); } };
})();
