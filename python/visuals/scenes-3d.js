/* Python course: 3D widgets (Three.js, via scene3d() in kit.js). Drag to turn them. */
(function () {
  'use strict';

  /* ---- 1.7 nested loops: a grid of cubes that light up in loop order ---- */
  reg('loop-grid-3d', function (host) {
    var rows = 3, cols = 4, layers = 1;
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out', style: 'max-height:120px;overflow:auto' });
    function sl(min, max, v) { return el('input', { type: 'range', min: String(min), max: String(max), value: String(v), class: 'w-range' }); }
    var sr = sl(1, 5, rows), sc = sl(1, 6, cols), sz = sl(1, 3, layers);
    var lr = el('b'), lc = el('b'), lz = el('b');
    var play = el('button', { class: 'btn small primary', type: 'button', text: '▶ Play the loops' });
    function row(label, l, s) { return el('div', { class: 'w-row' }, [el('span', { class: 'w-label', style: 'min-width:150px', text: label }), s, el('b', { text: 'range(' }), l, el('b', { text: ')' })]); }
    host.appendChild(row('outer loop (rows)', lr, sr));
    host.appendChild(row('inner loop (columns)', lc, sc));
    host.appendChild(row('a third loop (layers)', lz, sz));
    host.appendChild(el('div', { class: 'w-row' }, [play]));
    var S = scene3d(host, { distance: 15, lookY: 0.5, hint: 'Drag to turn · each cube is one run of the innermost print()' });
    host.appendChild(code);
    host.appendChild(out);
    if (!S) return;
    var cubes = [], run = 0;
    var BASE = 0xdfe3f7, ON = 0x4f46e5, DONE = 0x9fd8bd;

    function build() {
      run++;
      S.clear();
      cubes = [];
      rows = +sr.value; cols = +sc.value; layers = +sz.value;
      lr.textContent = rows; lc.textContent = cols; lz.textContent = layers;
      var gap = 1.35;
      var gridW = cols * gap + 2.5, gridH = rows * gap * 0.85 + 2;
      S.setDistance(Math.max(gridW / 1.4, gridH / 0.68) + (layers - 1) * 2.2 + 1.5);
      S.setTarget(0, (rows - 1) * gap * 0.85 / 2, 0);
      for (var z = 0; z < layers; z++) {
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var m = S.box(1, 1, 1, BASE);
            m.position.set((c - (cols - 1) / 2) * gap, (rows - 1 - r) * gap * 0.85 + z * 0.0, (z - (layers - 1) / 2) * gap * 1.4);
            cubes.push({ mesh: m, r: r, c: c, z: z });
          }
        }
      }
      for (var r2 = 0; r2 < rows; r2++) S.label('r=' + r2, [-(cols - 1) / 2 * gap - 1.4, (rows - 1 - r2) * gap * 0.85, 0], 'small');
      for (var c2 = 0; c2 < cols; c2++) S.label('c=' + c2, [(c2 - (cols - 1) / 2) * gap, -1.1, 0], 'small');
      var lines = layers > 1
        ? ['for z in range(' + layers + '):', '    for r in range(' + rows + '):', '        for c in range(' + cols + '):', '            print(z, r, c)']
        : ['for r in range(' + rows + '):', '    for c in range(' + cols + '):', '        print(r, c)'];
      code.textContent = lines.join('\n');
      out.textContent = 'Total runs of print: ' + cubes.length + ' = ' + (layers > 1 ? layers + ' × ' : '') + rows + ' × ' + cols + '. Press Play.';
    }
    function playLoops() {
      var my = ++run;
      cubes.forEach(function (k) { k.mesh.material.color.setHex(BASE); k.mesh.scale.set(1, 1, 1); });
      out.textContent = '';
      var i = 0;
      var order = cubes.slice().sort(function (a, b) { return a.z - b.z || a.r - b.r || a.c - b.c; });
      var delay = Math.max(70, Math.min(320, 5000 / order.length));
      (function next() {
        if (my !== run || !S.wrap.isConnected) return;
        if (i > 0) { var p = order[i - 1]; p.mesh.material.color.setHex(DONE); p.mesh.scale.set(1, 1, 1); }
        if (i >= order.length) { out.textContent += '\nDone: ' + order.length + ' prints.'; return; }
        var k = order[i++];
        k.mesh.material.color.setHex(ON);
        S.tween(delay * 0.8, function (t) { var s = 1 + Math.sin(t * Math.PI) * 0.3; k.mesh.scale.set(s, s, s); });
        out.textContent += (out.textContent ? '\n' : '') + (layers > 1 ? k.z + ' ' : '') + k.r + ' ' + k.c;
        out.scrollTop = out.scrollHeight;
        setTimeout(next, delay);
      })();
    }
    [sr, sc, sz].forEach(function (s) { s.addEventListener('input', build); });
    play.addEventListener('click', playLoops);
    build();
  });
})();
