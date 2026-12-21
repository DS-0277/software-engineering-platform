// Diorama kind "files": data files on a shelf, each a stack of chunks (row blocks, column
// chunks, row groups, SSTables...). A query reads some chunks and skips others.
//   cfg.layout(state) -> { groups: [{ k, name, files: [{ k, name, info, chunks: [{ k, label, col, size, info }] }] }] }
//       col picks a colour (0-7, or -1 for neutral), size is the chunk's height in "units"
//   cfg.read(state, layout, f): f.read(key, text, mark), f.skip(key, text), f.note(text, atKey),
//       f.add/set(stat), f.plan(text), f.bars([...])
//   cfg.stats, cfg.headline, cfg.unitHeight (height of one size unit, default 0.12)
(function () {
  'use strict';
  const D = window.DIORAMA;
  const PALETTE = [0x4f97a6, 0xe7b75a, 0xc98b5e, 0x7fae6b, 0x8c7cc4, 0xd77a6a, 0x5f86c6, 0xb59b6b];

  D.kinds.files = function (cfg) {
    const uh = cfg.unitHeight || 0.12;
    return {
      probeTag: cfg.probeTag || 'Reader',
      rebuildOn: cfg.rebuildOn,
      defaults: cfg.defaults || {},
      inputs: cfg.inputs || [],
      view: { theta: 0, phi: 1.02, r: 15, target: [0, 0.8, 0.6] },
      autoFit: true,

      build(kit, s, world) {
        const L = cfg.layout(s), groups = L.groups;
        const gz = groups.length === 1 ? [0.6] : groups.map((_, i) => -2.6 + 6 * i / (groups.length - 1));
        groups.forEach((g, gi) => {
          const n = g.files.length, span = Math.min(16, n * 1.6), step = n > 1 ? span / (n - 1) : 0;
          const fw = Math.min(1.3, n > 1 ? step * 0.8 : 1.3);
          g.files.forEach((file, fi) => {
            const x = n > 1 ? -span / 2 + step * fi : 0, z = gz[gi];
            kit.box(file.k, fw + 0.12, 0.1, 1.2, 0xd8c3a0, x, 0.05, z, () => '<h4>' + D.esc(file.name) + '</h4>' + (file.info || ''));
            let y = 0.1;
            file.chunks.forEach(c => {
              const h = Math.max(0.05, c.size * uh);
              kit.box(c.k, fw, h, 0.95, c.col < 0 ? 0xe9c9a4 : PALETTE[c.col % PALETTE.length], x, y + h / 2 + 0.01, z, () => '<h4>' + D.esc(c.label) + '</h4>' + (c.info || ''));
              y += h + 0.03;
            });
            if (fi === 0 && g.name) kit.tag(file.k, g.name, 'store', y + 0.15);
          });
        });
        (L.tags || []).forEach(t => kit.tag(t[0], t[1], t[2], t[3]));
      },

      simulate(s) {
        const L = cfg.layout(s), stats = {}, steps = [], out = { plan: '', bars: [] };
        (cfg.stats || []).forEach(([k]) => { stats[k] = 0; });
        const snap = () => Object.assign({}, stats);
        const f = {
          add(k, n) { stats[k] = (stats[k] || 0) + (n == null ? 1 : n); },
          set(k, v) { stats[k] = v; },
          read(k, text, mark) { steps.push({ at: k, marks: [[k, mark || 'visit']], text, stats: snap() }); },
          skip(k, text) { steps.push({ at: k, marks: [[k, 'off']], text, stats: snap() }); },
          mark(keys, mark, text, at) { steps.push({ at: at || keys[0], marks: keys.map(k => [k, mark]), text, stats: snap() }); },
          note(text, at) { steps.push({ at, text, stats: snap() }); },
          plan(t) { out.plan = t; },
          bars(b) { out.bars = b; }
        };
        cfg.read(s, L, f);
        if (!steps.length) steps.push({ text: 'Nothing to read.', stats: snap() });
        steps[steps.length - 1].stats = snap();
        return { steps, stats: cfg.stats || [], headline: cfg.headline, plan: out.plan, bars: out.bars, totals: snap(), layout: L };
      }
    };
  };
  D.kinds.files.PALETTE = PALETTE;
})();
