/*
 * AI Engineering course, chapter 13 widgets (Customising Models).
 */
(function () {
  'use strict';

  /* -------------------------------------------------- 13.1 break-even */
  reg('tune-breakeven', function (host) {
    var OPTS = [
      { name: 'Big model + few-shot prompt', per: 0.01125, fixed: 0, acc: 91 },
      { name: 'Big model + RAG, shorter prompt', per: 0.00765, fixed: 0, acc: 90 },
      { name: 'Tuned small model', per: 0.0006, fixed: 1400, acc: 90.5 },
      { name: 'Small model + prompt (not tuned)', per: 0.0009375, fixed: 0, acc: 82 }
    ];
    var STEPS = [5000, 10000, 25000, 50000, 100000, 150000, 250000, 500000, 1000000, 2000000, 5000000];
    var idx = 4, minAcc = 89;
    var ctl = el('div', { class: 'w-row', style: 'gap:14px;margin:6px 0;flex-wrap:wrap' }), bars = el('div', { class: 'ai-bars ai-wide' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    function cost(o, v) { return v * o.per + o.fixed; }
    function draw() {
      var v = STEPS[idx], rows = OPTS.map(function (o) { return { o: o, c: cost(o, v), ok: o.acc >= minAcc }; });
      var max = Math.max.apply(null, rows.map(function (r) { return r.c; }));
      var best = null;
      rows.forEach(function (r) { if (r.ok && (!best || r.c < best.c)) best = r; });
      bars.innerHTML = rows.map(function (r) {
        return '<div class="ai-bar ' + (!r.ok ? 'cut' : r === best ? 'pick' : '') + '"><span>' + esc(r.o.name) + ' · ' + r.o.acc + '%</span><div class="track"><div class="fill" style="width:' + Math.max(1, r.c / max * 100) + '%"></div></div><b>£' + Math.round(r.c).toLocaleString('en-GB') + '</b></div>';
      }).join('');
      var be = Math.round(OPTS[2].fixed / (OPTS[1].per - OPTS[2].per));
      SD.stats(stats, [['Requests a month', v.toLocaleString('en-GB')], ['Cheapest good-enough option', best ? best.o.name : 'none', 'ok'], ['Tuned beats RAG above', '≈ ' + be.toLocaleString('en-GB') + ' req/month']]);
      note.innerHTML = !best ? 'No option reaches this accuracy bar.'
        : best.o !== OPTS[2] && v >= be ? 'The accuracy bar is now above what the tuned model reaches, so only the big model qualifies, whatever the volume. Is that last half-point worth the price? That is a product decision.'
        : v < be
        ? 'At this volume the tuned model\'s fixed costs (hosting, upkeep and training spread over a year: £1,400 a month) outweigh its cheap requests. Keep improving the prompt and retrieval.'
        : 'At this volume the tuned small model wins: each request costs a fraction of the big model\'s, which pays back its fixed costs. The untuned small model is cheapest of all, but misses the accuracy bar (greyed out).';
    }
    SD.slider(ctl, { label: 'Monthly requests', min: 0, max: STEPS.length - 1, step: 1, value: idx, fmt: function (i) { return STEPS[i].toLocaleString('en-GB'); } }, function (i) { idx = i; draw(); });
    SD.slider(ctl, { label: 'Minimum accuracy', min: 80, max: 91, step: 0.5, value: minAcc, fmt: function (x) { return x + '%'; } }, function (x) { minAcc = x; draw(); });
    draw();
  });

  /* -------------------------------------------------- 13.2 LoRA adapter (3D) */
  reg('lora-adapter-3d', function (host) {
    var MODES = [
      { name: 'LoRA', msg: 'The big weight matrix W stays frozen (grey). Only the two thin matrices A and B train (orange). Their product A × B has the same shape as W and is added to it. Slide the rank: even at 64, the adapter is a few percent of W.' },
      { name: 'QLoRA', msg: 'The same adapters, but the frozen base is stored in 4-bit precision (the darker, thinner slab), so a model that needed 16 GB of weights fits in about 5 GB. The adapters still train in higher precision.' },
      { name: 'Full fine-tuning', msg: 'Every value in W trains (all orange). That needs gradients and optimiser state for every parameter, many times the memory of the model itself, and each task produces a full-size copy of the model.' }
    ];
    var cur = 0, rank = 16, d = 4096;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 16.5, lookY: 0, height: 420, rotY: -0.15, rotX: 0.95, sway: false, hint: 'Drag to turn · W is one 4,096 × 4,096 attention matrix' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    if (!S) return;
    var floor = S.box(22, 0.08, 15, 0xe9d3ad, 0.45); floor.position.set(0, -0.8, 0);
    var W = S.box(6, 0.4, 6, 0x9a9184); W.position.set(-5.2, 0, 1);
    var wLab = S.label('W · frozen · 16.8M values', [-5.2, 0.9, -2.6], 'ai-pt');
    S.label('+', [-1.3, 0.4, 1], 'ai-pt');
    var A = S.box(1, 0.4, 6, 0xe76f51); var B = S.box(6, 0.4, 1, 0xe76f51);
    var P = S.box(6, 0.12, 6, 0xf3c9a8, 0.8); P.position.set(4.4, -0.1, 1);
    var aLab = S.label('A', [0.4, 0.9, 4.6], 'ai-pt'), bLab = S.label('B', [4.4, 0.9, -4.6], 'ai-pt');
    var pLab = S.label('A × B · same shape as W', [4.4, 0.6, 1], 'ai-pt');
    var pulses = [];
    for (var i = 0; i < 6; i++) { var p = S.sphere(0.16, 0xe0a526); p.visible = false; pulses.push(p); }
    S.onFrame(function (t) {
      pulses.forEach(function (p, i) {
        var f = ((t * 0.35 + i / pulses.length) % 1);
        p.visible = true;
        if (cur === 2) p.position.set(-7.8 + f * 5.2, 0.5, -1.5 + i);
        else p.position.set(1.2 - f * 3.4, 0.4, -0.5 + (i % 3) * 1.5);
      });
    });
    function draw() {
      var full = d * d, lora = rank * (d + d), m = MODES[cur];
      var w = Math.max(0.12, Math.min(2.4, rank / 64 * 1.6));
      A.scale.x = w; A.position.set(1.4 - w / 2, 0, 1);
      B.scale.z = w; B.position.set(4.4, 0, -2 - w / 2);
      [A, B, P].forEach(function (m) { m.visible = cur !== 2; });
      aLab.set(cur === 2 ? '' : 'A · 4,096 × ' + rank); bLab.set(cur === 2 ? '' : 'B · ' + rank + ' × 4,096'); pLab.set(cur === 2 ? '' : 'A × B · same shape as W');
      W.material.color.setHex(cur === 2 ? 0xe76f51 : cur === 1 ? 0x6d665c : 0x9a9184);
      W.scale.y = cur === 1 ? 0.35 : 1;
      wLab.set(cur === 2 ? 'W · all 16.8M values train' : cur === 1 ? 'W · frozen · 4-bit' : 'W · frozen · 16.8M values');
      var trainable = cur === 2 ? full : lora;
      // whole 8B model: 32 layers × 4 attention matrices adapted
      var adapted = 32 * 4 * lora;
      var mem = cur === 2 ? 8e9 * 16 / 1e9 : (cur === 1 ? 8e9 * 0.55 / 1e9 : 8e9 * 2 / 1e9) + adapted * 16 / 1e9 + 2;
      SD.stats(stats, [
        ['Trainable in this matrix', trainable.toLocaleString('en-GB'), cur === 2 ? 'warn' : 'ok'],
        ['Share of W', (trainable / full * 100).toFixed(2) + '%', cur === 2 ? 'warn' : 'ok'],
        ['Adapter file, 8B model', cur === 2 ? '16 GB (full copy)' : (adapted * 2 / 1e6).toFixed(0) + ' MB', cur === 2 ? 'bad' : 'ok'],
        ['GPU memory to train, approx.', Math.round(mem) + ' GB', mem > 80 ? 'bad' : mem > 24 ? 'warn' : 'ok']
      ]);
      note.innerHTML = m.msg;
    }
    SD.slider(ctl, { label: 'LoRA rank r', min: 4, max: 128, step: 4, value: rank }, function (v) { rank = v; draw(); });
    SD.tabs(tabs, MODES.map(function (m) { return m.name; }), function (i) { cur = i; draw(); });
  });

  /* -------------------------------------------------- 13.3 training curves and evals */
  reg('tune-curves', function (host) {
    var TRAIN = [1.9, 0.92, 0.62, 0.47, 0.36, 0.27, 0.2, 0.15];
    var VAL = [1.95, 1.02, 0.74, 0.69, 0.72, 0.79, 0.88, 0.97];
    var TASK = [71, 84, 89, 90.5, 90, 88.5, 87, 85.5];
    var GEN = [97, 96, 95, 94, 91, 87, 83, 78];
    var SAFE = [99, 99, 99, 99, 98, 97, 95, 93];
    var ep = 4;
    var ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), plot = el('div', { class: 'ai-curves' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(plot); host.appendChild(stats); host.appendChild(note);
    var legend = el('div', { class: 'ai-legend' }); legend.innerHTML = '<span class="tc-t">training loss</span><span class="tc-v">validation loss</span>';
    host.insertBefore(legend, plot);
    function draw() {
      var W = 560, H = 200, px = function (i) { return 40 + i * (W - 60) / 7; }, py = function (v) { return 14 + (H - 40) * (1 - v / 2); };
      var path = function (arr) { return arr.slice(0, ep).map(function (v, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(v).toFixed(1); }).join(' '); };
      var best = 0; for (var i = 1; i < ep; i++) if (VAL[i] < VAL[best]) best = i;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Training and validation loss by epoch">';
      for (var k = 0; k < 8; k++) svg += '<text x="' + px(k) + '" y="' + (H - 6) + '" text-anchor="middle" class="ax">' + (k + 1) + '</text>';
      svg += '<text x="6" y="' + (py(2) + 4) + '" class="ax">2.0</text><text x="6" y="' + (py(0) + 4) + '" class="ax">0</text>';
      svg += '<line x1="40" x2="' + (W - 20) + '" y1="' + py(0) + '" y2="' + py(0) + '" class="base"/>';
      svg += '<path d="' + path(TRAIN) + '" class="tr"/><path d="' + path(VAL) + '" class="va"/>';
      svg += '<circle cx="' + px(best) + '" cy="' + py(VAL[best]) + '" r="6" class="best"/>';
      svg += '<text x="' + px(best) + '" y="' + (py(VAL[best]) - 12) + '" text-anchor="middle" class="bl">best checkpoint</text>';
      svg += '</svg>';
      plot.innerHTML = svg;
      var e = ep - 1;
      var over = VAL[e] > VAL[best] * 1.05;
      SD.stats(stats, [['Task accuracy', TASK[e] + '%', TASK[e] >= 90 ? 'ok' : 'warn'], ['General skills suite', GEN[e] + '%', GEN[e] >= 94 ? 'ok' : GEN[e] >= 88 ? 'warn' : 'bad'], ['Safety suite', SAFE[e] + '%', SAFE[e] >= 99 ? 'ok' : 'bad'], ['Overfitting', over ? 'yes' : 'no', over ? 'bad' : 'ok']]);
      note.innerHTML = e <= 1 ? 'Early on both losses fall fast and task accuracy is still climbing: the model is learning the pattern.'
        : !over ? 'Validation loss is at or near its lowest. This is the checkpoint to evaluate fully: task accuracy has peaked and the general skills and safety suites have barely moved.'
        : 'Training loss keeps falling but validation loss is rising: the model is memorising its examples. Task accuracy on held-out data drops, and the general skills and safety suites regress. Go back to the best checkpoint (epoch ' + (best + 1) + ').';
    }
    SD.slider(ctl, { label: 'Epochs trained', min: 1, max: 8, step: 1, value: ep }, function (v) { ep = v; draw(); });
    draw();
  });
})();
