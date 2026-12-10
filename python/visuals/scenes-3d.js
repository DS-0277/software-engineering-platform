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
  /* ---- 2.1 a list as a row of 3D boxes: append, insert, pop, remove, sort ---- */
  reg('list-lab-3d', function (host) {
    var items = [7, 3, 9];
    var next = 1;
    var code = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    var S = scene3d(host, { distance: 11, lookY: 0.2, rotX: 0.38, hint: 'Drag to turn · the labels under each box are its index and negative index' });
    host.appendChild(row);
    host.appendChild(code);
    if (!S) return;
    var boxes = [];   // { mesh, label, idx, nidx, value }
    var GAP = 1.5;
    function xAt(i, n) { return (i - (n - 1) / 2) * GAP; }
    function makeBox(v) {
      var m = S.box(1.2, 1.2, 1.2, 0x8f87ff);
      var L = S.label(String(v), [0, 0, 0]); L.follow = m; L.offset = new S.THREE.Vector3(0, 0, 0.7);
      var I = S.label('', [0, 0, 0], 'small'); I.follow = m; I.offset = new S.THREE.Vector3(0, -1.05, 0);
      return { mesh: m, label: L, idx: I, value: v };
    }
    function layout(ms) {
      var n = boxes.length;
      boxes.forEach(function (b, i) {
        b.idx.set('[' + i + '] [' + (i - n) + ']');
        S.moveTo(b.mesh, xAt(i, n), 0, 0, ms || 450);
      });
      S.setDistance(Math.max(8, n * 1.6 + 3));
    }
    function show(line, result) {
      code.textContent = line + (result !== undefined ? '   →  ' + result : '') + '\nnums = [' + boxes.map(function (b) { return b.value; }).join(', ') + ']';
    }
    function flash(b, color) {
      b.mesh.material.color.setHex(color);
      setTimeout(function () { if (b.mesh.material) b.mesh.material.color.setHex(0x8f87ff); }, 700);
    }
    function add(at) {
      var v = (next++ * 4) % 10 + 1;
      var b = makeBox(v);
      b.mesh.position.set(at === 0 ? xAt(-1.5, boxes.length) : xAt(boxes.length + 0.5, boxes.length + 1), 3, 0);
      if (at === 0) boxes.unshift(b); else boxes.push(b);
      flash(b, 0x0f7b55);
      layout();
      show(at === 0 ? 'nums.insert(0, ' + v + ')' : 'nums.append(' + v + ')');
    }
    function removeAt(i, line) {
      if (!boxes.length) { show(line.replace(/\)$/, ')'), 'IndexError: pop from empty list'); return; }
      var b = boxes.splice(i, 1)[0];
      b.mesh.material.color.setHex(0xc0352b);
      S.moveTo(b.mesh, b.mesh.position.x, -3.5, 1.5, 500).then(function () { S.root.remove(b.mesh); b.label.remove(); b.idx.remove(); });
      layout();
      show(line, b.value);
    }
    var buttons = [
      ['append', function () { if (boxes.length < 8) add(); }],
      ['insert(0, x)', function () { if (boxes.length < 8) add(0); }],
      ['pop()', function () { removeAt(boxes.length - 1, 'nums.pop()'); }],
      ['pop(0)', function () { removeAt(0, 'nums.pop(0)'); }],
      ['remove(max)', function () {
        if (!boxes.length) return;
        var mx = Math.max.apply(null, boxes.map(function (b) { return b.value; }));
        var i = boxes.map(function (b) { return b.value; }).indexOf(mx);
        removeAt(i, 'nums.remove(' + mx + ')');
      }],
      ['sort()', function () { boxes.sort(function (a, b) { return a.value - b.value; }); layout(700); show('nums.sort()', 'None'); }],
      ['reverse()', function () { boxes.reverse(); layout(700); show('nums.reverse()', 'None'); }],
      ['nums[-1]', function () { if (boxes.length) { var b = boxes[boxes.length - 1]; flash(b, 0xc98a00); S.tween(600, function (t) { b.mesh.position.y = Math.sin(t * Math.PI) * 0.8; }); show('nums[-1]', b.value); } }]
    ];
    buttons.forEach(function (bt) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: bt[0], onclick: bt[1] })); });
    row.appendChild(resetBtn(function () {
      boxes.forEach(function (b) { S.root.remove(b.mesh); b.label.remove(); b.idx.remove(); });
      boxes = []; next = 1;
      items.forEach(function (v) { var b = makeBox(v); boxes.push(b); });
      boxes.forEach(function (b, i) { b.mesh.position.set(xAt(i, boxes.length), 0, 0); });
      layout(10);
      show('nums = [7, 3, 9]');
    }));
    items.forEach(function (v) { boxes.push(makeBox(v)); });
    boxes.forEach(function (b, i) { b.mesh.position.set(xAt(i, boxes.length), 0, 0); });
    layout(10);
    show('nums = [7, 3, 9]');
  });

  /* ---- 2.5 a 3 x 3 x 3 nested list as a cube ---- */
  reg('matrix-3d', function (host) {
    var n = 3;
    var cube = [];
    var S = scene3d(host, { distance: 13, rotX: 0.5, rotY: -0.7, hint: 'Drag to turn · cube[i][j][k]: i picks the layer, j the row, k the column' });
    if (!S) return;
    function sl(v) { return el('input', { type: 'range', min: '0', max: '2', value: String(v), class: 'w-range', style: 'max-width:140px' }); }
    var si = sl(0), sj = sl(1), sk = sl(2);
    var mode = 'item';
    var code = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(el('div', { class: 'w-row' }, [el('b', { text: 'i' }), si, el('b', { text: 'j' }), sj, el('b', { text: 'k' }), sk]));
    host.appendChild(row);
    host.appendChild(code);
    var G = 1.45;
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        for (var k = 0; k < n; k++) {
          var m = S.box(1, 1, 1, 0xdfe3f7, 0.55);
          m.position.set((k - 1) * G, (1 - j) * G, (i - 1) * G * 1.15);
          cube.push({ m: m, i: i, j: j, k: k, v: i * 9 + j * 3 + k });
        }
      }
    }
    for (var t = 0; t < n; t++) S.label('i=' + t, [-2.6 * G, 1.6 * G, (t - 1) * G * 1.15], 'small');
    function draw() {
      var I = +si.value, J = +sj.value, K = +sk.value;
      var pick, expr, val;
      if (mode === 'item') { pick = function (c) { return c.i === I && c.j === J && c.k === K; }; expr = 'cube[' + I + '][' + J + '][' + K + ']'; }
      else if (mode === 'row') { pick = function (c) { return c.i === I && c.j === J; }; expr = 'cube[' + I + '][' + J + ']'; }
      else if (mode === 'layer') { pick = function (c) { return c.i === I; }; expr = 'cube[' + I + ']'; }
      else { pick = function (c) { return c.i === I && c.k === K; }; expr = '[row[' + K + '] for row in cube[' + I + ']]'; }
      var chosen = cube.filter(pick);
      cube.forEach(function (c) {
        var on = pick(c);
        c.m.material.color.setHex(on ? 0x4f46e5 : 0xdfe3f7);
        c.m.material.opacity = on ? 1 : 0.35;
        c.m.scale.setScalar(on ? 1.08 : 0.9);
      });
      if (mode === 'item') val = String(chosen[0].v);
      else if (mode === 'row' || mode === 'col') val = '[' + chosen.map(function (c) { return c.v; }).join(', ') + ']';
      else val = '[' + [0, 1, 2].map(function (j) { return '[' + chosen.filter(function (c) { return c.j === j; }).map(function (c) { return c.v; }).join(', ') + ']'; }).join(', ') + ']';
      code.textContent = 'cube = [[[i*9 + j*3 + k for k in range(3)] for j in range(3)] for i in range(3)]\n' + expr + '  →  ' + val;
    }
    [['one item', 'item'], ['a row: cube[i][j]', 'row'], ['a layer: cube[i]', 'layer'], ['a column (comprehension)', 'col']].forEach(function (b) {
      row.appendChild(el('button', { class: 'btn small', type: 'button', text: b[0], onclick: function () { mode = b[1]; draw(); } }));
    });
    [si, sj, sk].forEach(function (s) { s.addEventListener('input', draw); });
    draw();
  });
  /* ---- 3.5 the fib(n) call tree in 3D, with and without memoization ---- */
  reg('fib-tree-3d', function (host) {
    var sn = el('input', { type: 'range', min: '2', max: '7', value: '5', class: 'w-range', style: 'max-width:200px' });
    var ln = el('b');
    var memo = el('input', { type: 'checkbox' });
    var play = el('button', { class: 'btn small primary', type: 'button', text: '▶ Play the calls' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [el('b', { text: 'fib(' }), ln, el('b', { text: ')' }), sn, el('label', null, [memo, ' use @cache']), play]));
    var S = scene3d(host, { distance: 18, lookY: -2, rotX: 0.15, hint: 'Drag to turn · same colour = same call repeated' });
    host.appendChild(out);
    if (!S) return;
    var COLORS = [0x4f46e5, 0x0f7b55, 0xc98a00, 0xc0352b, 0x0b8bb5, 0x8a3fd1, 0x6b7280, 0xd9468f];
    var nodes = [], run = 0;
    function build() {
      run++;
      S.clear();
      nodes = [];
      var n = +sn.value, useMemo = memo.checked;
      ln.textContent = n;
      var seen = {}, order = 0;
      // lay the tree out: leaves get x positions in order, parents sit above the middle of their children
      var leafX = 0;
      function grow(k, depth, parent) {
        var node = { k: k, depth: depth, parent: parent, kids: [], order: order++, cached: useMemo && seen[k] };
        nodes.push(node);
        if (!node.cached && k >= 2) {
          seen[k] = true;
          node.kids.push(grow(k - 1, depth + 1, node));
          node.kids.push(grow(k - 2, depth + 1, node));
        } else if (!node.cached) seen[k] = true;
        if (!node.kids.length) node.x = leafX++;
        else node.x = (node.kids[0].x + node.kids[node.kids.length - 1].x) / 2;
        return node;
      }
      grow(n, 0, null);
      var maxDepth = Math.max.apply(null, nodes.map(function (q) { return q.depth; }));
      var spread = 1.9;
      nodes.forEach(function (q) {
        q.pos = new S.THREE.Vector3((q.x - (leafX - 1) / 2) * spread, -q.depth * 2.1 + maxDepth * 1.05, 0);
        q.mesh = S.sphere(0.42, q.cached ? 0xd6d9ec : COLORS[q.k % COLORS.length]);
        q.mesh.position.copy(q.pos);
        q.mesh.visible = false;
        if (q.parent) { q.line = S.line([q.parent.pos, q.pos], 0xb7bccd); q.line.visible = false; }
        q.label = S.label('fib(' + q.k + ')' + (q.cached ? ' ✓' : ''), [0, 0, 0], 'small');
        q.label.follow = q.mesh; q.label.offset = new S.THREE.Vector3(0, 0.62, 0);
      });
      S.setDistance(Math.max(9, leafX * spread * 0.86 + 4));
      S.setTarget(0, -0.45, 0);
      var calls = nodes.length;
      var cachedCount = nodes.filter(function (q) { return q.cached; }).length;
      out.textContent = 'fib(' + n + ') makes ' + calls + ' calls' + (useMemo ? ' (' + cachedCount + ' answered instantly from the cache)' : '') + '.\n' +
        (useMemo ? 'With @cache each fib(k) is worked out only once.' : 'Without a cache, the same fib(k) is worked out again and again. fib(30) would make 2,692,537 calls!');
      return nodes;
    }
    function reveal(all) {
      var my = run;
      var order = nodes.slice().sort(function (a, b) { return a.order - b.order; });
      if (all) { order.forEach(function (q) { q.mesh.visible = true; if (q.line) q.line.visible = true; }); return; }
      var i = 0;
      var delay = Math.max(60, Math.min(380, 6000 / order.length));
      (function next() {
        if (my !== run || i >= order.length || !S.wrap.isConnected) return;
        var q = order[i++];
        q.mesh.visible = true;
        if (q.line) q.line.visible = true;
        S.tween(delay, function (t) { q.mesh.scale.setScalar(0.3 + 0.7 * t); });
        setTimeout(next, delay);
      })();
    }
    sn.addEventListener('input', function () { build(); reveal(true); });
    memo.addEventListener('change', function () { build(); reveal(true); });
    play.addEventListener('click', function () { build(); reveal(false); });
    build(); reveal(true);
  });
  /* ---- 4.1 an exception travels up the call stack until something catches it ---- */
  reg('exception-bubble-3d', function (host) {
    var frames = ['main()', 'checkout()', 'charge(card)', 'validate(card)'];
    var catcher = 1;
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Put try/except in:' })]);
    var btns = [];
    frames.slice(0, 3).forEach(function (f, i) {
      var b = el('button', { class: 'btn small', type: 'button', text: f, onclick: function () { catcher = i; draw(); } });
      btns.push(b); row.appendChild(b);
    });
    var none = el('button', { class: 'btn small', type: 'button', text: 'nowhere', onclick: function () { catcher = -1; draw(); } });
    row.appendChild(none);
    var play = el('button', { class: 'btn small primary', type: 'button', text: '▶ raise ValueError' });
    row.appendChild(play);
    host.appendChild(row);
    var S = scene3d(host, { distance: 15, lookY: 0, rotX: 0.25, rotY: -0.5, hint: 'Drag to turn · newest call on top' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;
    var blocks = [], ball = null, run = 0;
    function draw() {
      run++;
      S.clear();
      blocks = [];
      btns.forEach(function (b, i) { b.className = 'btn small' + (i === catcher ? ' primary' : ''); });
      none.className = 'btn small' + (catcher === -1 ? ' primary' : '');
      frames.forEach(function (f, i) {
        var y = -2.4 + i * 1.5;
        var b = S.box(5, 1.2, 2.4, i === catcher ? 0x0f7b55 : 0x4f46e5, 0.9);
        b.position.set(0, y, 0);
        blocks.push(b);
        S.label(f + (i === catcher ? '  try / except ValueError' : ''), [0, y, 1.35]);
      });
      ball = S.sphere(0.45, 0xc0352b);
      ball.position.set(3.4, -2.4 + 3 * 1.5, 0);
      ball.visible = false;
      out.className = 'w-out';
      out.textContent = 'validate(card) is about to raise ValueError("card expired").';
    }
    play.addEventListener('click', function () {
      draw();
      var my = run;
      ball.visible = true;
      var lvl = 3;
      out.textContent = 'raise ValueError("card expired") in validate(card)';
      (function climb() {
        if (my !== run) return;
        if (lvl === catcher) {
          blocks[lvl].material.color.setHex(0x22c55e);
          S.tween(500, function (t) { ball.scale.setScalar(1 - t); });
          out.textContent += '\n✓ caught in ' + frames[lvl] + '. The program carries on from its except block.';
          return;
        }
        if (lvl === 0) {
          S.moveTo(ball, 3.4, -4.4, 0, 600);
          out.className = 'w-out err';
          out.textContent += '\n✗ nobody caught it: the program stops and prints a traceback (most recent call last).';
          return;
        }
        var b = blocks[lvl];
        S.tween(500, function (t) { b.scale.set(1, 1 - 0.85 * t, 1); b.material.opacity = 0.9 - 0.7 * t; });
        out.textContent += '\n↓ ' + frames[lvl] + ' has no handler, so it ends at once and the error moves to ' + frames[lvl - 1];
        lvl--;
        S.moveTo(ball, 3.4, -2.4 + lvl * 1.5, 0, 600);
        setTimeout(climb, 900);
      })();
    });
    draw();
  });
  /* ---- 5.1 one class, many objects ---- */
  reg('class-objects-3d', function (host) {
    var nameIn = el('input', { class: 'w-input', style: 'width:120px', value: 'Rex', 'aria-label': 'name' });
    var ageIn = el('input', { class: 'w-input', type: 'number', style: 'width:70px', value: '3', 'aria-label': 'age' });
    var make = el('button', { class: 'btn small primary', type: 'button', text: '＋ Dog(name, age)' });
    var bday = el('button', { class: 'btn small', type: 'button', text: '🎂 birthday() on the newest' });
    var reset = el('button', { class: 'btn small', type: 'button', text: 'Start again' });
    host.appendChild(el('div', { class: 'w-row' }, [el('b', { text: 'Dog(' }), nameIn, ageIn, el('b', { text: ')' }), make, bday, reset]));
    var S = scene3d(host, { distance: 18, lookY: 0.6, rotX: 0.22, rotY: -0.15, hint: 'Drag to turn · one blueprint, many objects' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;
    var dogs = [];
    function blueprint() {
      S.clear(); dogs = [];
      var bp = S.box(3.2, 2.2, 1.6, 0x4f46e5, 0.18);
      bp.position.set(0, 3.2, 0);
      var edges = new S.THREE.LineSegments(new S.THREE.EdgesGeometry(bp.geometry), new S.THREE.LineBasicMaterial({ color: 0x4f46e5 }));
      bp.add(edges);
      S.label('class Dog (blueprint)', [0, 4.6, 0]);
      S.label('__init__ · bark() · birthday()', [0, 3.2, 0.9], 'small');
      out.textContent = 'The class is only a blueprint. Create some dogs!';
    }
    var COLORS = [0xc98a00, 0x0f7b55, 0xc0352b, 0x0b8bb5, 0x8a3fd1, 0xd9468f];
    function layout() {
      var n = dogs.length;
      dogs.forEach(function (d, i) {
        var x = (i - (n - 1) / 2) * 3.4;
        S.moveTo(d.mesh, x, -0.8, 0, 500);
        if (d.line) d.line.parent && d.line.parent.remove(d.line);
        d.line = S.line([[0, 2.1, 0], [x, 0.2, 0]], 0xb7bccd);
      });
    }
    make.addEventListener('click', function () {
      if (dogs.length >= 6) { out.textContent = 'That is plenty of dogs for now. Press "Start again".'; return; }
      var name = (nameIn.value || 'Dog').slice(0, 10), age = +ageIn.value || 0;
      var m = S.box(1.9, 1.6, 1.4, COLORS[dogs.length % COLORS.length]);
      m.position.set(0, 3.2, 0);
      var d = { name: name, age: age, mesh: m };
      d.label = S.label('', [0, 0, 0]);
      d.label.follow = m; d.label.offset = new S.THREE.Vector3(0, 1.3, 0);
      d.update = function () { d.label.set(d.name + ', ' + d.age); };
      d.update();
      dogs.push(d);
      layout();
      out.textContent = dogs.map(function (x, i) { return 'dog' + (i + 1) + ' = Dog(' + JSON.stringify(x.name) + ', ' + x.age + ')   vars → {"name": ' + JSON.stringify(x.name) + ', "age": ' + x.age + '}'; }).join('\n') +
        '\nEach object has its OWN attributes, but they all share the methods in the class.';
      nameIn.value = ['Fido', 'Luna', 'Max', 'Bella', 'Coco', 'Rex'][dogs.length % 6];
    });
    bday.addEventListener('click', function () {
      var d = dogs[dogs.length - 1];
      if (!d) { out.textContent = 'Create a dog first.'; return; }
      d.age += 1; d.update();
      S.tween(500, function (t) { d.mesh.position.y = -0.8 + Math.sin(t * Math.PI) * 1.2; });
      out.textContent = d.name + '.birthday() ran Dog.birthday(self=' + d.name + '): self.age is now ' + d.age + '.\nThe other dogs did not change.';
    });
    reset.addEventListener('click', blueprint);
    blueprint();
  });
  /* ---- 6.1 a lazy pipeline: items travel one at a time ---- */
  reg('pipeline-3d', function (host) {
    var lines = ['INFO start', 'ERROR disk', 'INFO ok', 'ERROR net', 'WARN slow', 'ERROR disk'];
    var pull = el('button', { class: 'btn small primary', type: 'button', text: 'next(errors)' });
    var all = el('button', { class: 'btn small', type: 'button', text: 'list(errors)' });
    var reset = el('button', { class: 'btn small', type: 'button', text: 'Start again' });
    host.appendChild(el('div', { class: 'w-row' }, [pull, all, reset]));
    var S = scene3d(host, { distance: 19, lookY: 0, rotX: 0.35, rotY: -0.35, hint: 'Drag to turn · nothing moves until you ask for a value' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;
    var X = [-6, -1, 4, 7.5], idx, busy, got, balls, dropped;
    function setup() {
      S.clear(); idx = 0; busy = false; got = []; balls = []; dropped = 0;
      var belt = S.box(18, 0.2, 1.6, 0xd6d9ec); belt.position.set(-0.5, -0.6, 0);
      [['read(log)', X[0], 0x4f46e5], ['only_errors()', X[1], 0xc98a00], ['your code', X[2], 0x0f7b55]].forEach(function (st) {
        var b = S.box(2.4, 1.8, 2, st[2], 0.35); b.position.set(st[1], 0.4, 0);
        S.label(st[0], [st[1], 1.8, 0]);
      });
      lines.forEach(function (l, i) {
        var m = S.sphere(0.32, /^ERROR/.test(l) ? 0xc0352b : 0x8a91a8);
        m.position.set(-10 + (i % 3) * 0.75, -0.1 + Math.floor(i / 3) * 0.75, 0.4);
        balls.push(m);
      });
      S.label('log (6 lines)', [-9.3, -1.3, 0]);
      out.textContent = 'errors = only_errors(read(log)) is built, but nothing has been read yet.';
    }
    function step(done) {
      if (idx >= lines.length) { out.textContent += '\nStopIteration: no more errors.'; busy = false; if (done) done(false); return; }
      var i = idx++, m = balls[i], line = lines[i];
      busy = true;
      S.moveTo(m, X[0], 0.4, 0, 400);
      setTimeout(function () {
        out.textContent += '\n  read: ' + line;
        S.moveTo(m, X[1], 0.4, 0, 400);
        setTimeout(function () {
          if (/^ERROR/.test(line)) {
            S.moveTo(m, X[2], 0.4 + 0.0, 0, 400);
            setTimeout(function () {
              got.push(line.split(' ')[1]);
              S.moveTo(m, X[3], -0.1 + (got.length - 1) * 0.7, 0, 300);
              out.textContent += '\n→ your code got ' + JSON.stringify(got[got.length - 1]);
              busy = false; if (done) done(true);
            }, 420);
          } else {
            S.moveTo(m, X[1] - 0.8 + (dropped++) * 0.8, -2.2, 0, 400);
            out.textContent += '   (not an error: dropped, pull the next one)';
            setTimeout(function () { step(done); }, 450);
          }
        }, 420);
      }, 420);
    }
    pull.addEventListener('click', function () { if (busy) return; out.textContent += '\n>>> next(errors)'; step(); });
    all.addEventListener('click', function () {
      if (busy) return; out.textContent += '\n>>> list(errors)';
      (function loop() { step(function (more) { if (more) loop(); }); })();
    });
    reset.addEventListener('click', function () { if (!busy) setup(); });
    setup();
  });
  /* ---- 7.1 shallow vs deep copy in 3D ---- */
  reg('copy-lab-3d', function (host) {
    var change = el('button', { class: 'btn small primary', type: 'button', text: 'grid[0][0] = 99' });
    var reset = el('button', { class: 'btn small', type: 'button', text: 'Start again' });
    host.appendChild(el('pre', { class: 'w-code', text: 'grid = [[0, 0], [0, 0]]\nshallow = grid.copy()\ndeep = copy.deepcopy(grid)' }));
    host.appendChild(el('div', { class: 'w-row' }, [change, reset]));
    var S = scene3d(host, { distance: 19, lookY: 0, rotX: 0.35, rotY: -0.3, hint: 'Drag to turn · outer lists on top, inner lists below' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;
    var cells;
    function build() {
      S.clear(); cells = [];
      var outers = [['grid', -5, 0x4f46e5], ['shallow', 0, 0xc98a00], ['deep', 5, 0x0f7b55]];
      function inner(x, color, tag) {
        var rows = [];
        for (var r = 0; r < 2; r++) {
          var row = [];
          for (var c = 0; c < 2; c++) {
            var m = S.box(0.9, 0.9, 0.9, color); m.position.set(x - 0.5 + c * 1.0, -1.2 - r * 1.2, 0);
            var L = S.label('0', [x - 0.5 + c * 1.0, -1.2 - r * 1.2, 0.6], 'small');
            row.push({ m: m, L: L });
          }
          rows.push(row);
        }
        S.label(tag, [x, -3.9, 0], 'small');
        return rows;
      }
      var shared = inner(-2.5, 0x8a91a8, 'inner lists shared by grid and shallow');
      var own = inner(5, 0x6bcf9f, 'deep has its own');
      outers.forEach(function (o) {
        var b = S.box(2.6, 0.9, 1.2, o[2]); b.position.set(o[1], 2.4, 0);
        S.label(o[0], [o[1], 3.3, 0]);
        var target = o[0] === 'deep' ? 5 : -2.5;
        S.line([[o[1] - 0.6, 1.95, 0], [target - 0.5, -0.75, 0]], o[2]);
        S.line([[o[1] + 0.6, 1.95, 0], [target - 0.5, -1.95, 0]], o[2]);
      });
      cells = { shared: shared, own: own };
      out.textContent = 'shallow is a new outer list, but its items are the SAME inner lists as grid.\ndeep copied everything, inner lists included.';
    }
    change.addEventListener('click', function () {
      var c = cells.shared[0][0];
      c.L.set('99'); c.m.material.color.setHex(0xc0352b);
      S.tween(500, function (t) { c.m.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.4); });
      out.textContent = 'grid    = [[99, 0], [0, 0]]\nshallow = [[99, 0], [0, 0]]   <- changed too: same inner list!\ndeep    = [[0, 0], [0, 0]]    <- untouched';
    });
    reset.addEventListener('click', build);
    build();
  });
})();
