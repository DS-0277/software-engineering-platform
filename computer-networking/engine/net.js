/*
 * net.js: the heart of the network lab: time, devices, ports, cables and frames on the way.
 *
 *   const n = new NET.Net({ seed: 1 });
 *   n.add('pc', 'anna', { x: 100, y: 80, ip: '192.168.1.10/24', gw: '192.168.1.1' });   n.link('anna', 'sw1:Gi0/1', { ms: 0.1 });
 *   n.run(500)              lets 500 ms pass       n.until(() => done, 5000)       n.step() handles the next event
 *   n.save() / NET.load(o)  the wiring and every device's settings, without what they have learned
 *   n.on(fn)                fn(kind, data): tx (a frame leaves), rx, drop, log, change
 *
 * A frame is an object, { src, dst, vlan, type, p }, and p is the packet inside. wire.js turns it into real bytes.
 * Times are milliseconds. Everything that needs chance uses n.rand(), so the same lab always does the same.
 */
(function () {
  'use strict';
  const NET = window.NET;
  let macs = 0;

  class Port {
    constructor(dev, name, o) { Object.assign(this, { dev, name, mac: NET.mac.make(((dev.no + 1) << 12) + dev.ports.length + 1), link: null, on: true, speed: 1000, duplex: 'full', err: null, rx: 0, tx: 0, crc: 0, coll: 0, late: 0, drops: 0 }, o); }
    get id() { return this.dev.name + ':' + this.name; }
    get peer() { return this.link ? (this.link.a === this ? this.link.b : this.link.a) : null; }
    get up() { const p = this.peer; return this.on && !this.err && !!this.link && !this.link.cut && this.dev.power && p.on && !p.err && p.dev.power && !this.mismatch; }
    // two sides that insist on different speeds never get a link
    get mismatch() { const p = this.peer; return !!p && !!this.fixed && !!p.fixed && this.fixed !== p.fixed; }
    send(f) { this.dev.net.tx(this, f); }
  }

  class Dev {
    constructor(net, kind, name, o) {
      this.net = net; this.kind = kind; this.name = name; this.no = o.no === undefined ? net.count++ : o.no; this.ports = []; this.power = o.power !== false; this.x = o.x || 0; this.y = o.y || 0; this.label = o.label || ''; this.opts = o; this.logs = [];
    }
    port(n) { return this.ports.find((p) => p.name === n) || null; }
    addPort(name, o) { const p = new Port(this, name, o); this.ports.push(p); return p; }
    free() { return this.ports.find((p) => !p.link && !p.radio) || null; }
    receive() {} linkChange() {} start() {} export() { return {}; }
    log(sev, tag, text) { const l = { t: this.net.t, sev, tag, text }; this.logs.push(l); if (this.logs.length > 300) this.logs.shift(); this.net.emit('log', { dev: this, l }); }
  }

  class Net {
    constructor(o) { o = o || {}; this.opts = o; this.t = 0; this.seq = 0; this.q = []; this.devs = {}; this.links = []; this.subs = []; this.count = 0; this.fid = 0; this.seed = o.seed || 7; this.air = []; this.cap = []; this.capMax = o.capMax || 3000; this.epoch = o.epoch || Date.UTC(2027, 0, 11, 8, 0, 0); }
    rand() { let a = this.seed = (this.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    on(f) { this.subs.push(f); return () => { this.subs = this.subs.filter((x) => x !== f); }; }
    emit(k, d) { for (const f of this.subs) f(k, d); }

    /* time: a heap of events, the earliest first */
    at(t, fn, quiet) { const e = { t: Math.max(t, this.t), n: this.seq++, fn, quiet: !!quiet, dead: false }, q = this.q; let i = q.length; q.push(e); while (i) { const p = (i - 1) >> 1; if (less(q[p], e)) break; q[i] = q[p]; i = p; } q[i] = e; return e; }
    after(ms, fn, quiet) { return this.at(this.t + ms, fn, quiet); }
    every(ms, fn, first) { const me = { dead: false }; const go = () => { if (me.dead) return; fn(); me.e = this.after(ms, go, true); }; me.e = this.after(first === undefined ? ms : first, go, true); return me; }
    cancel(e) { if (e) { e.dead = true; if (e.e) e.e.dead = true; } }
    peek() { while (this.q.length && this.q[0].dead) this.pop(); return this.q[0] || null; }
    pop() { const q = this.q, top = q[0], e = q.pop(); if (q.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= q.length) break; if (c + 1 < q.length && less(q[c + 1], q[c])) c++; if (less(e, q[c])) break; q[i] = q[c]; i = c; } q[i] = e; } return top; }
    step() { const e = this.peek(); if (!e) return false; this.pop(); this.t = e.t; e.fn(); return true; }
    run(ms) { const end = this.t + ms; let e; while ((e = this.peek()) && e.t <= end) this.step(); this.t = end; return this; }
    until(f, ms) { const end = this.t + (ms || 60000); let e; while (!f()) { e = this.peek(); if (!e || e.t > end) { this.t = Math.max(this.t, end); return !!f(); } this.step(); } return true; }

    /* things */
    add(kind, name, o) { if (this.devs[name]) throw Error('two devices called ' + name); const K = NET.kinds[kind]; if (!K) throw Error('no device ' + kind); const d = new K(this, kind, name, o || {}); this.devs[name] = d; d.start(); this.emit('change', d); return d; }
    dev(n) { return this.devs[n] || null; }
    remove(name) { const d = this.devs[name]; d.ports.slice().forEach((p) => p.link && this.unlink(p.link)); if (d.stop) d.stop(); d.power = false; delete this.devs[name]; this.emit('change'); }
    end(s) { if (typeof s !== 'string') return s; const [d, p] = s.split(':'), v = this.devs[d]; if (!v) throw Error('no device ' + d); const port = p ? v.port(p) || v.port(NET.longName ? NET.longName(p) : p) : v.free(); if (!port) throw Error('no port ' + s); return port; }
    link(a, b, o) { a = this.end(a); b = this.end(b); if (a.link || b.link) throw Error('port in use: ' + (a.link ? a.id : b.id)); if (a.dev === b.dev && a === b) throw Error('a cable needs two ends'); const L = Object.assign({ ms: 0.05, loss: 0, cut: false, kind: 'copper' }, o, { a, b, id: this.seq++ }); a.link = b.link = L; this.links.push(L); this.flip(L); return L; }
    unlink(L) { const { a, b } = L; a.link = b.link = null; this.links = this.links.filter((x) => x !== L); this.air = this.air.filter((x) => x.link !== L); a.dev.linkChange(a); b.dev.linkChange(b); this.emit('change'); }
    cut(L, yes) { L.cut = yes !== false; this.flip(L); }
    flip(L) { L.a.dev.linkChange(L.a); L.b.dev.linkChange(L.b); this.emit('change'); }
    // a port was switched on or off: both ends notice
    touch(port) { port.dev.linkChange(port); if (port.peer) port.peer.dev.linkChange(port.peer); this.emit('change'); }
    power(name, on) { const d = this.devs[name]; d.power = on; if (on) d.boots = (d.boots || 0) + 1; else if (d.stop) d.stop(); d.ports.forEach((p) => { if (p.link) this.flip(p.link); }); if (on) d.start(true); this.emit('change'); }

    /* a frame on a cable */
    tx(port, f) {
      if (!port.up) { this.drop(port, f, 'the link is down'); return; }
      const L = port.link, to = port.peer, size = NET.size ? NET.size(f) : 100, sp = Math.min(port.speed, to.speed), rate = !L.rate ? sp : sp < 1000 ? Math.min(sp, L.rate) : L.rate, wireMs = (size + 20) * 8 / (rate * 1000);
      f = Object.assign({}, f, { id: ++this.fid }); port.tx++; port.txb = (port.txb || 0) + size;
      // frames leave one after the other: a port that is busy lets them wait, and its queue has an end (counted in full-size frames)
      const k = L.a === port ? 'freeA' : 'freeB', start = Math.max(this.t, L[k] || 0), room = port.queue !== undefined ? port.queue : L.queue === undefined ? 200 : L.queue;
      if (start > this.t && (start - this.t) * rate / 12.304 > room) { port.drops++; this.drop(port, f, 'the queue is full'); return; }
      L[k] = start + wireMs;
      const t0 = start, t1 = start + wireMs + L.ms + (L.jitter ? this.rand() * L.jitter : 0), half = port.duplex !== to.duplex;
      const lost = (L.loss && this.rand() < L.loss) || (half && this.rand() < 0.12) || this.pick(L, port, f), fly = { f, link: L, from: port, to, t0, t1, lost, quiet: chatter(f) };
      this.note(port, f, t0); this.air.push(fly); this.emit('tx', fly);
      this.at(t1, () => {
        this.air = this.air.filter((x) => x !== fly);
        if (L.a.link !== L || !to.up) return this.drop(to, f, 'the link went down', fly);
        if (lost) { to.crc++; if (half) (port.duplex === 'half' ? port : to).late++; return this.drop(to, f, 'damaged on the way', fly); }
        to.rx++; to.rxb = (to.rxb || 0) + size; this.emit('rx', fly); to.dev.receive(to, f);
      }, fly.quiet);
    }
    // drop=srv:3,5 on a cable loses the third and the fifth packet with contents that leave srv; lose() takes the next one
    pick(L, port, f) { if (!L.drop && !L.next) return false; const p = f.p && f.p.p; if (!p || !(p.data || p.app)) return false; if (L.next) { L.next--; return true; } const m = /^([^:]+):(.+)$/.exec(L.drop); if (!m || m[1] !== port.dev.name) return false; L.seen = (L.seen || 0) + 1; return m[2].split(',').some((x) => +x === L.seen); }
    lose(L) { L.next = (L.next || 0) + 1; }
    note(port, f, t) { const c = { no: ++this.capNo || (this.capNo = 1), t, port: port.id, to: port.peer && port.peer.id, f, link: port.link && port.link.id, quiet: chatter(f) }; this.cap.push(c); if (this.cap.length > this.capMax) this.cap.splice(0, this.capMax / 5); this.emit('cap', c); }
    drop(port, f, why, fly) { this.emit('drop', { port, f, why, fly }); }

    save() {
      return { seed: this.opts.seed, devs: Object.values(this.devs).map((d) => Object.assign({ kind: d.kind, name: d.name, no: d.no, x: d.x, y: d.y, label: d.label, power: d.power }, d.export())), links: this.links.filter((L) => L.kind !== 'radio').map((L) => { const o = { a: L.a.id, b: L.b.id }; ['ms', 'loss', 'cut', 'kind', 'rate', 'queue', 'jitter', 'drop'].forEach((k) => { if (L[k] !== undefined) o[k] = L[k]; }); return o; }) };
    }
  }
  const less = (a, b) => a.t < b.t || (a.t === b.t && a.n < b.n);
  // the small talk of the devices among themselves: hidden on the map unless asked for
  const chatter = (f) => f.type === 'stp' || f.type === 'lldp' || f.type === 'cdp' || f.type === 'lacp' || f.type === 'beacon' || !!f.bg || !!(f.p && (f.p.bg || (f.p.proto === 'ospf' && f.p.p.type === 'hello') || f.p.proto === 'vrrp' || (f.p.p && f.p.p.dp === 1985)));
  NET.load = function (o) {
    const n = new Net({ seed: o.seed }); (o.devs || []).forEach((d) => { n.add(d.kind, d.name, d); n.count = Math.max(n.count, (d.no || 0) + 1); });
    (o.links || []).forEach((l) => n.link(l.a, l.b, l)); return n;
  };
  NET.kinds = {}; NET.Net = Net; NET.Dev = Dev; NET.Port = Port; NET.chatter = chatter;
})();
