// Diorama kind "dag": tasks as blocks laid out by dependency depth, joined by edges.
// The lab decides what happens to each task; this kind lays out the graph and records steps.
//   cfg.tasks(state) or cfg.tasks: [{ k, name, deps: [keys], desc, mins, color }]
//       mins (optional) sets the block's length along x, so long tasks look long
//   cfg.run(state, f, tasks): f.go(key, text, mark), f.mark(keys, mark, text, at), f.note(text, at),
//       f.add/set(stat), f.plan(text), f.bars([...])
//   cfg.stats, cfg.headline, cfg.lanes (optional: [{ k, name }] drawn as trays under the graph)
(function () {
  'use strict';
  const D = window.DIORAMA;
  const val = (x, s) => typeof x === 'function' ? x(s) : x;

  function layout(tasks) {
    const depth = {}, by = {};
    tasks.forEach(t => { by[t.k] = t; });
    const d = k => depth[k] != null ? depth[k] : (depth[k] = Math.max(-1, ...(by[k].deps || []).filter(x => by[x]).map(d)) + 1);
    tasks.forEach(t => d(t.k));
    const levels = [];
    tasks.forEach(t => { (levels[depth[t.k]] = levels[depth[t.k]] || []).push(t); });
    const nL = levels.length, span = Math.min(15, Math.max(4, (nL - 1) * 3.2));
    levels.forEach((lv, i) => lv.forEach((t, j) => {
      t.x = nL > 1 ? -span / 2 + span * i / (nL - 1) : 0;
      t.z = (j - (lv.length - 1) / 2) * 2.3;
    }));
    return tasks;
  }

  D.kinds.dag = function (cfg) {
    return {
      probeTag: cfg.probeTag || 'Scheduler',
      rebuildOn: cfg.rebuildOn || [],
      defaults: cfg.defaults || {},
      inputs: cfg.inputs || [],
      view: { theta: 0, phi: 0.78, r: 15, target: [0, 0.4, 0] },
      autoFit: true,

      build(kit, s) {
        const tasks = layout(val(cfg.tasks, s).map(t => Object.assign({}, t)));
        const by = {}; tasks.forEach(t => { by[t.k] = t; });
        tasks.forEach(t => {
          const len = t.mins ? Math.min(2.4, 0.7 + t.mins * 0.06) : 1.3;
          kit.box(t.k, len, 0.55, 1.0, t.color || 0x4f97a6, t.x, 0.3, t.z, () => '<h4>' + D.esc(t.name) + '</h4>' + (t.desc ? '<p>' + t.desc + '</p>' : '') +
            ((t.deps || []).length ? '<p>Waits for: ' + t.deps.map(k => by[k] ? D.esc(by[k].name) : k).join(', ') + '</p>' : '<p>No upstream tasks.</p>') + (t.mins ? '<p>Takes about ' + t.mins + ' min.</p>' : ''));
          kit.tag(t.k, t.name, t.tag || 'index', 0.45);
          (t.deps || []).forEach(dk => { const u = by[dk]; if (u) kit.line([[u.x + 0.6, 0.3, u.z], [(u.x + t.x) / 2, 0.55, (u.z + t.z) / 2], [t.x - 0.6, 0.3, t.z]], 0x8a7a66, 0.7); });
        });
        (val(cfg.lanes, s) || []).forEach((ln, i, all) => {
          const z = 3.6, w = 14 / all.length, x = -7 + w * (i + 0.5);
          kit.box(ln.k, w - 0.4, 0.12, 1.2, ln.color || 0xd8c3a0, x, 0.06, z, () => '<h4>' + D.esc(ln.name) + '</h4>' + (ln.desc ? '<p>' + ln.desc + '</p>' : ''));
          kit.tag(ln.k, ln.name, 'store', 0.25);
        });
      },

      simulate(s) {
        const tasks = val(cfg.tasks, s);
        const stats = {}; (cfg.stats || []).forEach(([k]) => { stats[k] = 0; });
        const steps = [], out = { plan: '', bars: [] };
        const snap = () => Object.assign({}, stats);
        const f = {
          add(k, n) { stats[k] = (stats[k] || 0) + (n == null ? 1 : n); },
          set(k, v) { stats[k] = v; },
          go(k, text, mark) { steps.push({ at: k, marks: [[k, mark || 'visit']], text, stats: snap(), lift: 0.6 }); },
          mark(keys, mark, text, at) { steps.push({ at: at || keys[0], marks: keys.map(k => [k, mark]), text, stats: snap(), lift: 0.6 }); },
          note(text, at) { steps.push({ at, text, stats: snap(), lift: 0.6 }); },
          plan(t) { out.plan = t; },
          bars(b) { out.bars = b; }
        };
        cfg.run(s, f, tasks);
        if (!steps.length) steps.push({ text: 'Nothing ran.', stats: snap() });
        steps[steps.length - 1].stats = snap();
        return { steps, stats: cfg.stats || [], headline: cfg.headline, plan: out.plan, bars: out.bars, totals: snap() };
      }
    };
  };
  D.kinds.dag.layout = layout;
})();
