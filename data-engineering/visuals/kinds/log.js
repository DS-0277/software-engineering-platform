// Diorama kind "log": a partitioned log (Kafka-style). Each partition is a rail; messages sit on
// it in offset order; consumers (or windows, or tables) are blocks on the right.
//   cfg.partitions(state): [{ k, name, desc }]
//   cfg.messages(state):   [{ k, p: partitionIndex, label, fields: {...}, color, note }]
//   cfg.targets(state):    [{ k, name, desc, color }]   blocks on the right (consumers, windows, sinks)
//   cfg.run(state, f): f.go(key, text, mark), f.move(msgKey, targetKey, text, mark), f.mark(keys, mark, text, at),
//       f.note(text, at), f.add/set(stat), f.plan(text), f.bars([...])
(function () {
  'use strict';
  const D = window.DIORAMA;
  const val = (x, s) => typeof x === 'function' ? x(s) : x;
  const X0 = -7.2, STEP = 0.78;

  D.kinds.log = function (cfg) {
    return {
      probeTag: cfg.probeTag || 'Reader',
      rebuildOn: cfg.rebuildOn || [],
      defaults: cfg.defaults || {},
      inputs: cfg.inputs || [],
      view: { theta: 0, phi: 0.82, r: 15, target: [0, 0.3, 0] },
      autoFit: true,

      build(kit, s) {
        const parts = val(cfg.partitions, s), msgs = val(cfg.messages, s), targets = val(cfg.targets, s) || [];
        const pz = i => (i - (parts.length - 1) / 2) * 1.5;
        const count = parts.map(() => 0);
        msgs.forEach(m => { m.off = count[m.p]++; });
        const longest = Math.max(1, ...count);
        parts.forEach((p, i) => {
          const len = longest * STEP + 0.6;
          kit.box(p.k, len, 0.08, 0.9, 0xd8c3a0, X0 + len / 2 - 0.5, 0.04, pz(i), () => '<h4>' + D.esc(p.name) + '</h4>' + (p.desc ? '<p>' + p.desc + '</p>' : '') + '<p>' + count[i] + ' messages, offsets 0 to ' + Math.max(0, count[i] - 1) + '.</p>');
          kit.tag(p.k, p.name, 'store', 0.2);
        });
        msgs.forEach(m => {
          kit.box(m.k, 0.6, 0.36, 0.62, m.color || 0xe9c9a4, X0 + m.off * STEP, 0.27, pz(m.p), () => '<h4>' + D.esc(m.label) + '</h4>' +
            D.table(['field', 'value'], [['partition', m.p], ['offset', m.off]].concat(Object.keys(m.fields || {}).map(f => [f, m.fields[f]]))) + (m.note ? '<p>' + m.note + '</p>' : ''));
        });
        const tz = i => targets.length === 1 ? 0 : (i - (targets.length - 1) / 2) * Math.min(1.9, 6 / targets.length);
        const tx = X0 + longest * STEP + 2.6;
        targets.forEach((t, i) => {
          kit.box(t.k, 1.6, 0.5, Math.min(1.5, 5.4 / targets.length), t.color || 0x4f97a6, tx, 0.25, tz(i), () => '<h4>' + D.esc(t.name) + '</h4>' + (t.desc ? '<p>' + t.desc + '</p>' : ''));
          kit.tag(t.k, t.name, t.tag || 'index', 0.4);
        });
      },

      simulate(s) {
        const stats = {}; (cfg.stats || []).forEach(([k]) => { stats[k] = 0; });
        const steps = [], out = { plan: '', bars: [] }, fill = {};
        const snap = () => Object.assign({}, stats);
        const f = {
          add(k, n) { stats[k] = (stats[k] || 0) + (n == null ? 1 : n); },
          set(k, v) { stats[k] = v; },
          go(k, text, mark) { steps.push({ at: k, marks: mark ? [[k, mark]] : [], text, stats: snap(), lift: 0.45 }); },
          move(mk, tk, text, mark) {
            const c = fill[tk] = (fill[tk] || 0) + 1;
            const dx = -0.55 + ((c - 1) % 4) * 0.37, dz = (Math.floor((c - 1) / 4) % 2) * 0.36 - 0.18, dy = 0.42 + Math.floor((c - 1) / 8) * 0.38;
            steps.push({ at: mk, place: [[mk, tk, dx, dy, dz]], marks: [[tk, 'visit']].concat(mark ? [[mk, mark]] : []), text, stats: snap(), lift: 0.35 });
          },
          mark(keys, mark, text, at) { steps.push({ at: at || keys[0], marks: keys.map(k => [k, mark]), text, stats: snap(), lift: 0.45 }); },
          note(text, at) { steps.push({ at, text, stats: snap(), lift: 0.45 }); },
          plan(t) { out.plan = t; },
          bars(b) { out.bars = b; }
        };
        cfg.run(s, f);
        if (!steps.length) steps.push({ text: 'Nothing happened.', stats: snap() });
        steps[steps.length - 1].stats = snap();
        return { steps, stats: cfg.stats || [], headline: cfg.headline, plan: out.plan, bars: out.bars, totals: snap() };
      }
    };
  };
})();
