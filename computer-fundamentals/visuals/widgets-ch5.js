/*
 * Computer Fundamentals course, chapter 5 widgets (Other Processing Units).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function bar(label, frac, col, text) {
    return '<div class="cf-bar"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + Math.max(0, Math.min(100, frac * 100)).toFixed(1) + '%;background:' + col + '"></div></div><b>' + text + '</b></div>';
  }

  /* -------------------------------------------------- 5.1 CPU versus GPU painting race */
  reg('cpu-gpu-race', function (host) {
    var W = 96, H = 54, N = W * H, cells = 0;
    var mk = function (title, col) {
      var cv = el('canvas', { width: W * 4, height: H * 4, style: 'width:100%;display:block;border-radius:10px;border:1.5px solid #dfc39a;background:#efe0c6;image-rendering:pixelated' });
      var lab = el('div', { class: 'w-note', style: 'margin:4px 0 0' });
      return { box: el('div', { class: 'cf-card', style: '--cfc:' + col }, [el('b', { text: title }), cv, lab]), cv: cv, ctx: cv.getContext('2d'), lab: lab, done: 0, ticks: 0, col: col };
    };
    var cpu = mk('CPU: 8 big cores, 8 pixels per step', '#d9703c'), gpu = mk('GPU: 2,048 small cores, after a short start-up', '#3f9a8f');
    host.appendChild(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px' }, [cpu.box, gpu.box]));
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' }), out = el('div', { class: 'ww-panel' });
    row.appendChild(btn('▶ Start the race', start, true)); host.appendChild(row); host.appendChild(out);
    var timer = null;
    function colour(i) { var x = i % W, y = Math.floor(i / W), r = Math.hypot(x - W / 2, y - H / 2) / (W / 2); return 'hsl(' + Math.round(20 + 180 * r) + ',55%,' + Math.round(62 - 18 * r) + '%)'; }
    function paint(p, upto) { for (var i = p.done; i < upto; i++) { p.ctx.fillStyle = colour(i); p.ctx.fillRect((i % W) * 4, Math.floor(i / W) * 4, 4, 4); } p.done = upto; }
    function reset() { [cpu, gpu].forEach(function (p) { p.ctx.clearRect(0, 0, W * 4, H * 4); p.done = 0; p.ticks = 0; p.lab.textContent = '0 of ' + N.toLocaleString('en-US') + ' pixels'; }); }
    function start() {
      clearInterval(timer); reset();
      timer = setInterval(function () {
        if (!host.isConnected) return clearInterval(timer);
        [cpu, gpu].forEach(function (p) {
          if (p.done >= N) return;
          p.ticks++;
          var next = p === cpu ? p.done + 8 * 6 : (p.ticks <= 6 ? 0 : p.done + 2048);
          paint(p, Math.min(N, next));
          p.lab.textContent = p.done.toLocaleString('en-US') + ' of ' + N.toLocaleString('en-US') + ' pixels' + (p === gpu && p.ticks <= 6 ? ' (copying data, launching…)' : '') + (p.done >= N ? ' ✓ in ' + p.ticks + ' steps' : '');
        });
        if (cpu.done >= N && gpu.done >= N) clearInterval(timer);
        if (gpu.done >= N && cpu.done < N) out.innerHTML = 'The GPU finished the whole image while the CPU had done ' + Math.round(cpu.done / N * 100) + '%. (The CPU is shown 6× faster than reality so the race does not take all day.)';
      }, 60);
      out.innerHTML = 'Each pixel\'s colour is worked out independently. Watch who finishes first.';
    }
    reset(); out.innerHTML = 'Both processors must colour ' + N.toLocaleString('en-US') + ' pixels. Press start.';
  });

  /* -------------------------------------------------- 5.1 the graphics pipeline */
  reg('graphics-pipeline', function (host) {
    var tabs = el('div'), pic = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(pic); host.appendChild(note);
    var G = 16, C = 22, V = [[2.2, 13.5], [13.6, 10.8], [6.2, 2.0]], CV = ['#d9703c', '#3f9a8f', '#8a5a9a'];
    function inside(px, py) {
      function s(a, b) { return (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); }
      var d1 = s(V[0], V[1]), d2 = s(V[1], V[2]), d3 = s(V[2], V[0]);
      return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
    }
    function shadeAt(px, py) {
      var w = V.map(function (v) { return 1 / (0.3 + Math.hypot(v[0] - px, v[1] - py)); }), t = w[0] + w[1] + w[2];
      var rgb = [[217, 112, 60], [63, 154, 143], [138, 90, 154]], c = [0, 1, 2].map(function (k) { return Math.round((rgb[0][k] * w[0] + rgb[1][k] * w[1] + rgb[2][k] * w[2]) / t); });
      return 'rgb(' + c.join(',') + ')';
    }
    var STEPS = [
      ['1. Vertices', 'The scene arrives as triangles. Each corner (vertex) has a position and a colour. The <b>vertex shader</b> moves every vertex to where the camera sees it, all vertices at once.'],
      ['2. Rasterise', 'The GPU works out which pixels on the screen grid the triangle covers: the pixel centres inside all three edges. Covered pixels are highlighted.'],
      ['3. Shade pixels', 'The <b>fragment shader</b> runs once for every covered pixel, in parallel, blending the corner colours (in a game: textures and lighting).'],
      ['4. Frame buffer', 'Finished pixels are written into the frame buffer in VRAM. When the frame is complete, it is sent to the screen, and the whole thing starts again for the next frame, 60 or more times a second.']
    ];
    SD.tabs(tabs, STEPS.map(function (s) { return s[0]; }), function (k) {
      var s = '<svg viewBox="0 0 ' + (G * C + 20) + ' ' + (G * C + 20) + '" style="width:100%;max-width:400px;display:block;margin:6px auto;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Rasterising a triangle"><g transform="translate(10 10)">';
      for (var y = 0; y < G; y++) for (var x = 0; x < G; x++) {
        var inn = inside(x + 0.5, y + 0.5), fill = '#fbf3e4';
        if (k >= 1 && inn) fill = k === 1 ? '#f1d3a8' : shadeAt(x + 0.5, y + 0.5);
        if (k === 3 && !inn) fill = '#2d251e';
        s += '<rect x="' + x * C + '" y="' + y * C + '" width="' + (C - 1) + '" height="' + (C - 1) + '" fill="' + fill + '" stroke="' + (k === 3 ? 'none' : '#e6d2b0') + '"/>';
      }
      if (k < 3) {
        s += '<polygon points="' + V.map(function (v) { return v[0] * C + ',' + v[1] * C; }).join(' ') + '" fill="none" stroke="#6b4a33" stroke-width="2.5"/>';
        V.forEach(function (v, i) { s += '<circle cx="' + v[0] * C + '" cy="' + v[1] * C + '" r="8" fill="' + CV[i] + '" stroke="#3b2a1a" stroke-width="1.5"/>'; });
      }
      pic.innerHTML = s + '</g></svg>';
      var n = 0; for (var yy = 0; yy < G; yy++) for (var xx = 0; xx < G; xx++) if (inside(xx + 0.5, yy + 0.5)) n++;
      note.innerHTML = STEPS[k][1] + (k >= 1 ? ' <small>(' + n + ' pixels covered in this tiny 16 × 16 screen; a 4K screen has 8.3 million.)</small>' : '');
    });
  });

  /* -------------------------------------------------- 5.2 VRAM budget */
  reg('vram-budget', function (host) {
    var RES = [['1080p', 1920, 1080], ['1440p', 2560, 1440], ['4K', 3840, 2160]], CARDS = [4, 8, 12, 16, 24];
    var res = 0, card = 1, tex = 4, model = 0;
    var t1 = el('div'), t2 = el('div'), sl = el('div'), out = el('div');
    host.appendChild(t1); host.appendChild(t2); host.appendChild(sl); host.appendChild(out);
    SD.slider(sl, { label: 'Texture quality', min: 1, max: 14, value: tex, fmt: function (v) { return v + ' GB (' + (v < 3 ? 'low' : v < 6 ? 'medium' : v < 9 ? 'high' : 'ultra') + ')'; } }, function (v) { tex = v; paint(); });
    SD.slider(sl, { label: 'Local AI model (INT8)', min: 0, max: 14, value: 0, fmt: function (v) { return v ? v + ' billion parameters' : 'none'; } }, function (v) { model = v; paint(); });
    function paint() {
      var r = RES[res], fb = r[1] * r[2] * 4 * 5 / 1e9, parts = [['Frame and effect buffers', fb, '#d9a53b'], ['Textures', tex, '#d9703c'], ['Geometry', 0.8, '#3f9a8f'], ['AI model', model * 1, '#8a5a9a'], ['Driver and system', 0.5, '#8b8378']];
      var used = parts.reduce(function (s, p) { return s + p[1]; }, 0), cap = CARDS[card], fits = used <= cap, scale = Math.max(cap, used);
      var stack = '<div style="display:flex;height:34px;border-radius:9px;overflow:hidden;border:2px solid ' + (fits ? '#6f8f3e' : '#a3442f') + ';background:#efe0c6;position:relative">' + parts.map(function (p) { return p[1] > 0 ? '<div title="' + p[0] + '" style="width:' + (p[1] / scale * 100) + '%;background:' + p[2] + '"></div>' : ''; }).join('') + '</div>';
      var capMark = '<div style="position:relative;height:16px"><div style="position:absolute;left:calc(' + (cap / scale * 100) + '% - 1px);top:0;width:2px;height:14px;background:#3b2a1a"></div><small style="position:absolute;left:calc(' + Math.min(88, cap / scale * 100) + '% - 40px);top:0;font:700 11px var(--mono)">' + cap + ' GB VRAM</small></div>';
      out.innerHTML = stack + capMark + '<div class="cf-legend">' + parts.map(function (p) { return '<span><i style="background:' + p[2] + '"></i>' + p[0] + ' ' + p[1].toFixed(p[1] < 1 ? 2 : 1) + ' GB</span>'; }).join('') + '</div>' +
        '<div class="ww-panel" style="border-left:5px solid ' + (fits ? '#6f8f3e' : '#a3442f') + '"><b>' + used.toFixed(1) + ' GB of ' + cap + ' GB.</b> ' + (fits ? 'Everything fits: smooth.' : 'Over by ' + (used - cap).toFixed(1) + ' GB. The extra spills to system RAM over PCIe, which is ten or more times slower: expect stutter, or a model that runs at a crawl. Lower the textures or pick a bigger card.') + '</div>';
    }
    SD.tabs(t1, RES.map(function (r) { return r[0]; }), function (k) { res = k; paint(); });
    SD.tabs(t2, CARDS.map(function (c) { return c + ' GB card'; }), function (k) { card = k; paint(); }, 1);
  });

  /* -------------------------------------------------- 5.2 a graphics card in 3D */
  reg('gpu-card-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 15, lookY: 0.5, height: 340, rotX: 0.55, rotY: -0.5, hint: 'Drag to turn. Click a part.' });
    var sl = el('div'), info = el('div');
    host.appendChild(sl); host.appendChild(info);
    var PARTS = {
      pcb: ['Circuit board', C.board, 'Holds and wires everything together. The gold fingers along the bottom edge plug into the motherboard\'s PCIe x16 slot.'],
      gpu: ['GPU chip', C.persimmon, 'Thousands of shader cores, plus ray-tracing, tensor and video units.'],
      vram: ['VRAM chips (GDDR)', C.lake, 'Usually 8 to 24 GB, arranged around the GPU on a wide bus for very high bandwidth.'],
      vrm: ['Voltage regulators', C.mustard, 'Turn the 12 V supply into about 1 V for the GPU, at up to hundreds of amps.'],
      power: ['Power connector', C.rose, 'Extra power straight from the power supply; the PCIe slot alone gives at most 75 W.'],
      cooler: ['Heatsink and fans', C.slate, 'Copper heat pipes and aluminium fins carry 100 to 450 W of heat away. Usually the largest part of the card.'],
      ports: ['Display outputs', C.plum, 'HDMI and DisplayPort. Plug the monitor in here, not into the motherboard.']
    };
    var objs = {}, base = {}, picks = [];
    if (S) {
      function add(id, w, h, d, x, y, z, col) { var m = S.box(w, h, d, col); m.position.set(x, y, z); objs[id] = objs[id] || []; objs[id].push(m); base[m.id] = [x, y, z]; picks.push({ obj: m, id: id }); return m; }
      add('pcb', 10, 0.2, 4, 0, 0, 0, C.board);
      add('pcb', 6, 0.08, 0.5, -0.5, -0.12, 2.15, C.brass);
      add('gpu', 1.6, 0.25, 1.6, -0.6, 0.22, 0, C.persimmon);
      [[-2.2, -1.2], [-2.2, 0], [-2.2, 1.2], [1, -1.2], [1, 0], [1, 1.2], [-0.6, -1.5], [-0.6, 1.5]].forEach(function (p) { add('vram', 0.7, 0.18, 0.55, p[0], 0.2, p[1], C.lake); });
      for (var i = 0; i < 5; i++) add('vrm', 0.35, 0.35, 0.35, 2.6 + (i % 3) * 0.5, 0.28, -1.2 + Math.floor(i / 3) * 0.6, C.mustard);
      add('power', 0.9, 0.5, 0.6, 4.2, 0.35, -1.5, C.rose);
      add('ports', 0.3, 1.4, 3.6, -5.15, 0.6, 0, C.plum);
      var cool = add('cooler', 9.4, 1.3, 3.8, 0, 1.15, 0, C.slate);
      CFV.fade(cool, 0.55);
      [-2.8, 0, 2.8].forEach(function (x) { var f = CFV.cyl(S, 1.15, 0.12, C.walnut); f.position.set(x, 1.85, 0); objs.cooler.push(f); base[f.id] = [x, 1.85, 0]; picks.push({ obj: f, id: 'cooler' }); });
      CFV.picker(S, picks, show);
    }
    SD.slider(sl, { label: 'Take it apart', min: 0, max: 100, value: 0, fmt: function (v) { return v + '%'; } }, function (v) {
      if (!S) return;
      var t = v / 100, lift = { cooler: 3.2, gpu: 0.9, vram: 0.6, vrm: 0.6, power: 1.2, ports: 0.4, pcb: 0 };
      Object.keys(objs).forEach(function (id) { objs[id].forEach(function (m) { var b = base[m.id]; m.position.set(b[0] + (id === 'ports' ? -1.5 * t : 0), b[1] + lift[id] * t, b[2]); }); });
    });
    function show(id) { var p = PARTS[id]; CFV.card(info, { title: p[0], color: CFV.hex(p[1]), html: '<small>' + p[2] + '</small>' }); }
    info.innerHTML = '<div class="w-note">Slide to lift the cooler off, then click the parts underneath.</div>';
  });

  /* -------------------------------------------------- 5.3 matrix multiply: one cell at a time or all at once */
  reg('matmul-grid', function (host) {
    var n = 12, mode = 0, step = 0, timer = null;
    var tabs = el('div'), sl = el('div'), box = el('div', { style: 'display:flex;justify-content:center' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(sl); host.appendChild(stats); host.appendChild(box); host.appendChild(note);
    var row = el('div', { class: 'w-row', style: 'gap:6px;margin:6px 0' }); row.appendChild(btn('▶ Multiply', run, true)); host.appendChild(row);
    SD.slider(sl, { label: 'Matrix size', min: 4, max: 24, value: n, fmt: function (v) { return v + ' × ' + v; } }, function (v) { n = v; stop(); });
    var MODES = [['CPU core: one cell at a time', 1], ['8 CPU cores: 8 cells at a time', 8], ['GPU: every cell at once', 1e9]];
    function stop() { clearInterval(timer); step = 0; paint(); }
    function run() { stop(); timer = setInterval(function () { if (!host.isConnected) return clearInterval(timer); step++; paint(); if (step * MODES[mode][1] >= n * n) clearInterval(timer); }, 90); }
    function paint() {
      var done = Math.min(n * n, step * MODES[mode][1]), sz = Math.max(10, Math.floor(300 / n));
      var g = '<div style="display:grid;grid-template-columns:repeat(' + n + ',' + sz + 'px);gap:2px;padding:6px;background:#f3e4ca;border:1.5px solid #dfc39a;border-radius:10px">';
      for (var i = 0; i < n * n; i++) { var on = i < done, cur = on && i >= done - Math.min(MODES[mode][1], n * n) && done < n * n; g += '<span style="height:' + sz + 'px;border-radius:3px;background:' + (cur ? '#d9703c' : on ? '#3f9a8f' : '#efe0c6') + '"></span>'; }
      box.innerHTML = g + '</div>';
      SD.stats(stats, [['Output cells', (n * n).toLocaleString('en-US')], ['Multiply-adds per cell', n], ['Steps taken', step, 'amber'], ['Cells done', done + ' / ' + n * n, done >= n * n ? 'good' : null]]);
      note.innerHTML = 'Each output cell is one row × one column: ' + n + ' multiply-adds, independent of every other cell. ' + (mode === 2 ? 'The GPU gives each cell its own thread, so the whole matrix takes about as long as one cell.' : 'A real AI layer is 4096 × 4096 or larger: 16.8 million cells, each with 4096 multiply-adds.');
    }
    SD.tabs(tabs, MODES.map(function (m) { return m[0]; }), function (k) { mode = k; stop(); });
  });

  /* -------------------------------------------------- 5.3 when the GPU is worth it */
  reg('gpu-offload', function (host) {
    var copy = 2, chart = el('div'), sl = el('div'), out = el('div', { class: 'ww-panel' }), tabs = el('div'), uni = false;
    host.appendChild(tabs); host.appendChild(sl); host.appendChild(chart); host.appendChild(out);
    SD.slider(sl, { label: 'Copy and launch cost', min: 1, max: 40, value: copy * 2, fmt: function (v) { return (v / 2) + ' ms'; } }, function (v) { copy = v / 2; paint(); });
    function cpuMs(items) { return items * 4 / 1e6; }
    function gpuMs(items) { return (uni ? 0.05 : copy) + items * 0.05 / 1e6; }
    function paint() {
      var xs = [], c = [], g = [], cross = null;
      for (var e = 3; e <= 8.01; e += 0.1) { var it = Math.pow(10, e); xs.push(e); c.push([e, cpuMs(it)]); g.push([e, gpuMs(it)]); if (cross === null && gpuMs(it) < cpuMs(it)) cross = it; }
      chart.innerHTML = SD.chart({ w: 640, h: 250, xmin: 3, xmax: 8, ymax: 60, xticks: [3, 4, 5, 6, 7, 8], yticks: [0, 15, 30, 45, 60], xfmt: function (v) { return '10^' + v; }, yfmt: function (v) { return v + ' ms'; }, xlabel: 'items in the job (log scale)', ylabel: 'time', label: 'CPU versus GPU time',
        series: [{ pts: c, color: '#d9703c', label: 'CPU' }, { pts: g, color: '#3f9a8f', label: 'GPU incl. copying' }], marks: cross ? [{ x: Math.log10(cross), color: '#6b4a33', label: 'GPU wins from here' }] : [] });
      out.innerHTML = 'Below about <b>' + (cross ? SD.fmt(Math.round(cross)) : '?') + ' items</b> the CPU finishes before the GPU has even received its data. Above it, the GPU wins by a wider and wider margin. ' + (uni ? 'With unified memory there is nothing to copy, so the GPU pays off for much smaller jobs.' : 'Try the unified-memory tab.');
    }
    SD.tabs(tabs, ['Graphics card (data copied over PCIe)', 'Unified memory (no copy)'], function (k) { uni = k === 1; paint(); });
  });

  /* -------------------------------------------------- 5.4 quantisation lab */
  reg('quantize-lab', function (host) {
    var W = [0.82, -1.37, 0.05, 2.4, -0.66, 1.12, -0.21, 0.47, -2.05, 1.73], FMT = [['FP32', 32], ['FP16', 16], ['INT8', 8], ['INT4', 4], ['INT2', 2]];
    var tabs = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(stats); host.appendChild(pic); host.appendChild(note);
    SD.tabs(tabs, FMT.map(function (f) { return f[0]; }), function (k) {
      var bits = FMT[k][1], q;
      if (bits >= 16) q = W.map(function (w) { return bits === 16 ? Math.round(w * 1024) / 1024 : w; });
      else { var mx = Math.pow(2, bits - 1) - 1, sc = 2.4 / mx; q = W.map(function (w) { return Math.round(w / sc) * sc; }); }
      var err = Math.max.apply(null, W.map(function (w, i) { return Math.abs(w - q[i]); }));
      var s = '<svg viewBox="0 0 640 204" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="Original and quantised weights"><line x1="20" x2="620" y1="100" y2="100" stroke="#b9a48a"/>';
      W.forEach(function (w, i) { var x = 40 + i * 60; s += '<rect x="' + (x - 14) + '" y="' + (w > 0 ? 100 - w * 38 : 100) + '" width="12" height="' + Math.abs(w * 38) + '" rx="2" fill="#b9a48a"/><rect x="' + (x + 2) + '" y="' + (q[i] > 0 ? 100 - q[i] * 38 : 100) + '" width="12" height="' + Math.abs(q[i] * 38) + '" rx="2" fill="#d9703c"/>'; });
      pic.innerHTML = s + '<text x="24" y="194" style="font:600 12px var(--sans);fill:#6b4423">grey: original weights · orange: after ' + FMT[k][0] + '</text></svg>';
      var gb = 7e9 * bits / 8 / 1e9;
      SD.stats(stats, [['Bits per weight', bits], ['7B model size', gb.toFixed(1) + ' GB', gb <= 8 ? 'good' : gb <= 16 ? 'amber' : 'bad'], ['Largest error', err < 1e-9 ? '0' : err.toFixed(3), err > 0.3 ? 'bad' : err > 0.05 ? 'amber' : 'good'], ['Distinct values', bits >= 16 ? 'thousands+' : Math.pow(2, bits) - 1]]);
      note.innerHTML = { 32: 'Full precision: 4 bytes a weight. A 7-billion-parameter model needs 28 GB, too much for most laptops.', 16: 'Half the size, and the difference is invisible: modern models train and run like this.', 8: 'A quarter of the size. Each weight is snapped to one of 255 levels. Tiny errors, which networks tolerate well. NPUs love this format.', 4: 'An eighth of the size: a 7B model fits in 3.5 GB of a phone or laptop. Errors are visible, but clever methods keep quality surprisingly good.', 2: 'Only 3 levels left. The weights are badly distorted: quality collapses for most models.' }[bits];
    });
  });

  /* -------------------------------------------------- 5.5 a system on a chip in 3D */
  reg('soc-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 14, lookY: 0, height: 350, rotX: 0.85, rotY: -0.25, hint: 'Drag to turn. Click a block.' });
    var tabs = el('div'), info = el('div'), stats = el('div');
    host.insertBefore(tabs, host.firstChild); host.appendChild(stats); host.appendChild(info);
    var B = {
      pcpu: ['Performance CPU cores', C.persimmon, 'Fast cores for the app in front of you.', -2.6, -1.6, 2.2, 1.6, 6],
      ecpu: ['Efficiency CPU cores', C.mustard, 'Low-power cores for background work.', -0.4, -1.6, 1.4, 1.6, 1],
      gpu: ['GPU', C.teal, 'Graphics and parallel compute.', 2.0, -1.2, 2.6, 2.4, 5],
      npu: ['NPU', C.rose, 'AI: face unlock, photo search, captions.', -2.9, 0.9, 1.6, 1.4, 1.5],
      isp: ['ISP (image signal processor)', C.lake, 'Turns camera sensor data into photos in real time.', -1.0, 0.9, 1.6, 1.4, 1.5],
      media: ['Media engine', C.plum, 'Hardware video encode and decode.', 0.6, 0.9, 1.2, 1.4, 0.8],
      dsp: ['DSP', C.moss, 'Audio and always-on wake-word listening at tiny power.', 2.0, 0.6, 1.0, 0.8, 0.1],
      sec: ['Secure enclave', C.walnut, 'Keeps keys, fingerprints and face data isolated.', 3.0, 0.6, 0.8, 0.8, 0.1],
      mem: ['Memory controller + cache', C.sky, 'Shared by every block (unified memory).', 0.0, 2.3, 6.8, 0.7, 1],
      modem: ['Modem and radios', C.oak, 'Mobile data, Wi-Fi and Bluetooth.', 2.6, 1.6, 1.8, 0.9, 1.2]
    };
    var TASKS = [
      ['Phone asleep', ['dsp', 'modem'], 'Almost everything is powered off. The DSP listens for the wake word; the modem checks for messages now and then.'],
      ['Taking a photo', ['isp', 'npu', 'pcpu', 'mem'], 'The ISP processes the sensor data, the NPU recognises the scene and faces, a P-core runs the camera app.'],
      ['Watching a video', ['media', 'ecpu', 'gpu', 'mem', 'modem'], 'The media engine decodes the stream; efficiency cores and a lightly used GPU do the rest. Hours of battery.'],
      ['Playing a 3D game', ['gpu', 'pcpu', 'mem'], 'The GPU and performance cores run flat out. The chip warms up and the battery drains fastest.'],
      ['Unlocking with your face', ['isp', 'npu', 'sec'], 'The ISP and NPU read your face; the secure enclave compares it with the stored template, which never leaves the enclave.']
    ];
    var meshes = {}, picks = [];
    if (S) {
      var pkg = S.box(8.6, 0.3, 6.6, C.board); pkg.position.y = -0.25;
      Object.keys(B).forEach(function (k) { var b = B[k], m = S.box(b[5], 0.35, b[6], b[1]); m.position.set(b[3], 0.1, b[4]); meshes[k] = m; picks.push({ obj: m, id: k }); });
      S.label('CPU', [-1.9, 0.8, -1.6], 'cf-lab'); S.label('GPU', [2.0, 0.8, -1.2], 'cf-lab'); S.label('NPU', [-2.9, 0.8, 0.9], 'cf-lab'); S.label('ISP', [-1.0, 0.8, 0.9], 'cf-lab'); S.label('Memory', [0, 0.8, 2.3], 'cf-lab');
      CFV.picker(S, picks, function (k) { var b = B[k]; CFV.card(info, { title: b[0], color: CFV.hex(b[1]), html: '<small>' + b[2] + '</small>' }); });
    }
    SD.tabs(tabs, TASKS.map(function (t) { return t[0]; }), function (k) {
      var on = TASKS[k][1], watts = 0.05;
      Object.keys(B).forEach(function (id) { var act = on.indexOf(id) >= 0; if (act) watts += B[id][7] * [0.04, 0.35, 0.35, 1, 0.35][k]; if (meshes[id]) { CFV.fade(meshes[id], act ? 1 : 0.28); meshes[id].position.y = act ? 0.3 : 0.1; } });
      SD.stats(stats, [['Blocks awake', on.length + ' of ' + Object.keys(B).length], ['Rough power', watts < 1 ? Math.round(watts * 1000) + ' mW' : watts.toFixed(1) + ' W', watts < 1 ? 'good' : watts < 4 ? 'amber' : 'bad']]);
      info.innerHTML = '<div class="ww-panel">' + TASKS[k][2] + ' <small>Click any block for details.</small></div>';
    });
  });
})();
