/* Troubleshooting: mtr, cables that fail now and then, and routers that answer only when they have time.
 *
 *   mtr -r -c 20 HOST        ping and traceroute in one: losses and times for every hop
 *   a -- b flap=60/8         the cable drops out every 60 seconds, for 8 seconds; flap=60/8/20: for the first time after 20 seconds
 *   r2: { shy: 0.5 }         this router leaves half of all "time to live exceeded" messages unsent. It forwards everything as usual
 *   printer: { visit: '40/90' }  a device that is switched on every 90 seconds, for 40 seconds
 */
(function () {
  'use strict';
  const NET = window.NET, padl = (s, n) => String(s).padStart(n), pad = (s, n) => String(s).padEnd(n), f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

  /* ------------------------------------------------- mtr */
  NET.tool('mtr', 'linux mac', 'mtr -r -c 20 HOST: ping and traceroute in one, with losses for every hop', (c) => {
    const o = NET.opts(c.a, { r: 0, w: 0, n: 0, c: 1, i: 1, m: 1, 4: 0, 6: 0, u: 0, T: 0, b: 0 }), to = o._[0]; if (!to) { c.print('Usage: mtr [options] hostname\n'); return c.done(1); }
    if (!o.r && !o.w) c.print('(Without -r, mtr fills the whole window and goes on until you press q. Here you get the report of ten rounds.)\n');
    NET.lookup(c.h, to, o[6] ? 6 : o[4] ? 4 : 0, (r) => {
      const dst = r.ok ? r.addrs[0] : null; if (!c.live()) return; if (!dst) { c.print('mtr: Failed to resolve host: ' + to + ': ' + ((r && r.why) || 'Name or service not known') + '\n'); return c.done(1); }
      const N = Math.max(1, Math.min(200, +o.c || 10)), gap = Math.max(0.2, +o.i || 1) * 1000, H = [], v = NET.ip.v(dst); let len = 0, seq = 0; const id = 1 + Math.floor(c.h.net.rand() * 60000);
      const S = (t) => H[t] = H[t] || { from: null, sent: 0, ms: [] };
      const probe = (t, then) => { const h = S(t); h.sent++; c.s.ping(dst, { id, seq: ++seq, ttl: t, size: 36, wait: 1500 }, (x) => { const who = x.from || (x.ok ? dst : null); if (who) { h.from = h.from || who; h.ms.push(x.ms !== undefined ? x.ms : 0); if (x.ok || who === dst) len = len ? Math.min(len, t) : t; } if (then) then(x); }); };
      const report = () => {
        if (!c.live()) return; let last = len || Math.min(30, H.length - 1); if (!len) { while (last > 1 && !H[last].from && !H[last - 1].from) last--; }
        c.print('Start: ' + new Date(c.h.net.epoch + t0).toISOString().replace(/\.\d+Z/, '+0000') + '\n' + pad('HOST: ' + c.h.name, 34) + 'Loss%   Snt   Last   Avg  Best  Wrst StDev\n');
        for (let t = 1; t <= last; t++) { const h = S(t), M = h.ms, n = M.length, a = n ? M.reduce((x, y) => x + y, 0) / n : 0, sd = n ? Math.sqrt(M.reduce((x, y) => x + (y - a) * (y - a), 0) / n) : 0; c.print(padl(t, 3) + '.|-- ' + pad(h.from || '???', 24) + ' ' + padl(f1((h.sent - n) / Math.max(1, h.sent) * 100) + '%', 6) + ' ' + padl(h.sent, 5) + ' ' + [n ? M[n - 1] : 0, a, n ? Math.min(...M) : 0, n ? Math.max(...M) : 0, sd].map((x, i) => padl(f1(x), i === 0 ? 6 : 5)).join(' ') + '\n'); }
        c.done(0);
      };
      const t0 = c.h.net.t; let round = 0;
      // the first round finds out how long the way is, the others ask all hops at once
      const first = (t) => { if (!c.live()) return; probe(t, (x) => { if (!c.live()) return; if (x.ok || x.local || t >= 30 || (!x.from && t > 3 && !S(t - 1).from && !S(t - 2).from) || (x.from && x.why && !/live/i.test(x.why))) { round = 1; if (x.local) { c.print('mtr: Network is unreachable\n'); return c.done(1); } if (!len) len = 0; return c.wait(200, more); } first(t + 1); }); };
      const more = () => { if (!c.live()) return; if (round++ >= N) return c.wait(1600, report); const max = len || H.length - 1; for (let t = 1; t <= max; t++) c.h.net.after(t * 3, () => { if (c.live()) probe(t); }, true); c.wait(gap, more); }; first(1);
    });
  });

  /* ------------------------------------------------- now and then */
  const link = NET.Net.prototype.link;
  NET.Net.prototype.link = function (a, b, o) {
    const L = link.call(this, a, b, o), m = /^([\d.]+)\/([\d.]+)(?:\/([\d.]+))?$/.exec(L.flap || ''); if (!m) return L; const n = this, every = m[1] * 1000, off = m[2] * 1000;
    const go = () => { if (!n.links.includes(L)) return; if (!L.cut) { n.cut(L, true); L.wob = true; n.after(off, () => { if (n.links.includes(L) && L.wob) { L.wob = false; n.cut(L, false); } }, true); } n.after(every, go, true); };
    n.after(m[3] ? m[3] * 1000 : every, go, true); return L;
  };
  const add = NET.Net.prototype.add;
  NET.Net.prototype.add = function (kind, name, o) {
    const d = add.call(this, kind, name, o), m = /^([\d.]+)\/([\d.]+)(?:\/([\d.]+))?$/.exec((o && o.visit) || ''); if (o && o.shy) d.shy = +o.shy; if (!m) return d; if (d.power) this.power(name, false); const n = this, on = m[1] * 1000, every = m[2] * 1000;
    const go = () => { if (n.devs[name] !== d || d.away) return; n.power(name, true); n.after(on, () => { if (n.devs[name] !== d) return; if (!d.power) d.away = true; else n.power(name, false); }, true); n.after(every, go, true); }; n.after(m[3] ? m[3] * 1000 : every, go, true); return d;
  };

  /* ------------------------------------------------- a busy router */
  const fail = NET.Stack.prototype.fail;
  NET.Stack.prototype.fail = function (pkt, type, code, i, more) { if (this.dev.shy && type === (pkt.v === 4 ? 11 : 3) && this.net.rand() < this.dev.shy) return; return fail.call(this, pkt, type, code, i, more); };
})();
