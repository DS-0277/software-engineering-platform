// Diorama kind "flow": records ride a conveyor through stations into bins.
// The lab config holds the real logic; this kind lays out the tabletop and turns each
// movement into a timeline step.
//   cfg.records(state) or cfg.records: [{ k, label, fields:{...}, color }]
//   cfg.stations(state) or cfg.stations: [{ k, name, desc, color }]   left to right
//   cfg.sinks(state) or cfg.sinks:       [{ k, name, desc, color }]   bins on the right
//   cfg.process(state, f): calls f.go(recKey, toKey, text, mark), f.add(stat, n), f.set(stat, v),
//     f.note(text, atKey), f.plan(text), f.bars([...]), and may read f.rec(key)
//   cfg.stats [[key,label,hint]], cfg.headline, cfg.queueName, cfg.rebuildOn
(function () {
  'use strict';
  const D = window.DIORAMA;
  const val = (x, s) => typeof x === 'function' ? x(s) : x;

  D.kinds.flow = function (cfg) {
    return {
      probeTag: cfg.probeTag || 'Now',
      rebuildOn: cfg.rebuildOn || [],
      defaults: cfg.defaults || {},
      inputs: cfg.inputs || [],
      view: { theta: 0, phi: 1.0, r: 15, target: [0, 0.8, 0.9] },
      autoFit: true,

      build(kit, s, world) {
        const recs = val(cfg.records, s), stations = val(cfg.stations, s), sinks = val(cfg.sinks, s);
        const n = stations.length, x0 = -6.6, x1 = n > 1 ? 3.6 : -6.6;
        kit.box('pad', 2.2, 0.08, 3.4, 0xd8c3a0, -8.4, 0.04, 2.2, () => '<h4>' + (cfg.queueName || 'Incoming records') + '</h4><p>' + recs.length + ' records waiting to move.</p>');
        kit.tag('pad', cfg.queueName || 'Incoming records', 'store', 0.3);
        stations.forEach((st, i) => {
          const x = n > 1 ? x0 + (x1 - x0) * i / (n - 1) : x0;
          st.x = x;
          kit.box(st.k, 1.5, 0.7, 1.5, st.color || 0x4f97a6, x, 0.35, 0.3, () => '<h4>' + D.esc(st.name) + '</h4><p>' + (st.desc || '') + '</p>');
          kit.tag(st.k, st.name, 'index', 0.55);
          if (i) kit.line([[stations[i - 1].x + 0.75, 0.25, 0.3], [x - 0.75, 0.25, 0.3]], 0x8a7a66);
        });
        const zs = sinks.length === 1 ? [0.3] : sinks.map((_, i) => -1.9 + 4.4 * i / (sinks.length - 1));
        sinks.forEach((sk, i) => {
          sk.z = zs[i];
          kit.box(sk.k, 2.1, 0.2, Math.min(1.9, 4.4 / sinks.length), sk.color || 0xc98b5e, 7.2, 0.1, sk.z, () => '<h4>' + D.esc(sk.name) + '</h4><p>' + (sk.desc || '') + '</p>');
          kit.tag(sk.k, sk.name, i === 0 ? 'leaf' : 'store', 0.35);
          const last = stations[stations.length - 1];
          if (last) kit.line([[last.x + 0.75, 0.25, 0.3], [6.15, 0.2, sk.z]], 0x8a7a66, 0.5);
        });
        recs.forEach((r, i) => {
          kit.box(r.k, 0.42, 0.3, 0.42, r.color || 0xe9c9a4, -9.05 + (i % 3) * 0.62, 0.25, 0.85 + Math.floor(i / 3) * 0.62, () => '<h4>' + D.esc(r.label) + '</h4>' +
            D.table(['field', 'value'], Object.keys(r.fields || {}).map(f => [f, r.fields[f]])) + (r.note ? '<p>' + r.note + '</p>' : ''));
        });
      },

      simulate(s) {
        const recs = val(cfg.records, s), stations = val(cfg.stations, s), sinks = val(cfg.sinks, s);
        const byKey = {}; recs.forEach(r => { byKey[r.k] = r; });
        const isSink = {}; sinks.forEach(k => { isSink[k.k] = true; });
        const stats = {}; (cfg.stats || []).forEach(([k]) => { stats[k] = 0; });
        const steps = [], fill = {}, out = { plan: '', bars: null };
        const f = {
          rec: k => byKey[k],
          add(k, nn) { stats[k] = (stats[k] || 0) + (nn == null ? 1 : nn); },
          set(k, v) { stats[k] = v; },
          go(rk, to, text, mark) {
            const c = fill[to] = (fill[to] || 0) + 1;
            const dx = isSink[to] ? -0.7 + ((c - 1) % 4) * 0.46 : ((c - 1) % 3 - 1) * 0.12;
            const dy = isSink[to] ? 0.27 + Math.floor((c - 1) / 8) * 0.32 : 0.6 + ((c - 1) % 3) * 0.04;
            const dz = isSink[to] ? (Math.floor((c - 1) / 4) % 2) * 0.46 - 0.23 : 0;
            if (!isSink[to]) fill[to] = 0;
            const marks = [[to, isSink[to] ? 'hit' : 'visit']];
            if (mark) marks.push([rk, mark]);
            steps.push({ at: rk, place: [[rk, to, dx, dy, dz]], marks, text, stats: Object.assign({}, stats), lift: 0.35 });
          },
          note(text, atKey) { steps.push({ at: atKey, text, stats: Object.assign({}, stats) }); },
          plan(t) { out.plan = t; },
          bars(b) { out.bars = b; }
        };
        cfg.process(s, f, { recs, stations, sinks });
        if (!steps.length) steps.push({ at: 'pad', text: 'Nothing moved.', stats: Object.assign({}, stats) });
        steps[steps.length - 1].stats = Object.assign({}, stats);
        const run = { steps, stats: cfg.stats || [], headline: cfg.headline, plan: out.plan, bars: out.bars || [], totals: Object.assign({}, stats) };
        return run;
      }
    };
  };
})();
