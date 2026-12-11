/* Python course: 3D scenes for the expansion lessons (Three.js via scene3d() in kit.js) */
(function () {
  'use strict';

  var INK = 0x4f46e5, SOFT = 0x8f87ff, OK = 0x0f7b55, BAD = 0xc0352b, GOLD = 0xc98a00;
  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 2.7 deque: a tunnel open at both ends ---- */
  reg('deque-3d', function (host) {
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 18, lookY: 0, rotX: 0.3, hint: 'Drag to turn · both ends of the tunnel are open' });
    host.appendChild(out);
    if (!S) return;
    var GAP = 1.45, items = [], next = 0, maxlen = null;
    var letters = 'abcdefghijklmnopqrstuvwxyz';
    var tunnel = S.box(GAP * 8 + 1, 1.7, 1.7, 0x9aa3c7, 0.3);
    S.label('left end', [-(GAP * 4), 1.4, 0], 'small');
    S.label('right end', [GAP * 4, 1.4, 0], 'small');
    var capLabel = S.label('', [0, -1.5, 0], 'small');
    function xAt(i, n) { return (i - (n - 1) / 2) * GAP; }
    function make(v) {
      var m = S.box(1.1, 1.1, 1.1, SOFT);
      var L = S.label(v, [0, 0, 0]); L.follow = m; L.offset = new S.THREE.Vector3(0, 0, 0.65);
      return { mesh: m, label: L, v: v };
    }
    function layout() { items.forEach(function (b, i) { S.moveTo(b.mesh, xAt(i, items.length), 0, 0, 450); }); }
    function drop(b, side) {
      b.mesh.material.color.setHex(BAD);
      S.moveTo(b.mesh, side * (GAP * 4 + 2.5), -0.5, 0, 450).then(function () { S.root.remove(b.mesh); b.label.remove(); });
    }
    function show(line, result) {
      out.textContent = line + (result !== undefined ? '   →  ' + result : '') + '\nd = deque([' + items.map(function (b) { return "'" + b.v + "'"; }).join(', ') + ']' + (maxlen ? ', maxlen=' + maxlen : '') + ')' +
        (line.indexOf('popleft') === 0 || line.indexOf('appendleft') === 0 ? '\nO(1): nothing else moves in memory. With a list, insert(0, x) or pop(0) would shift every item.' : '');
    }
    function add(left) {
      if (items.length >= 8 && !maxlen) { out.textContent = 'This demo tunnel holds 8 items. Pop some first.'; return; }
      var v = letters[next++ % 26];
      var b = make(v);
      b.mesh.position.set(left ? -(GAP * 4 + 2.5) : GAP * 4 + 2.5, 0, 0);
      b.mesh.material.color.setHex(OK);
      setTimeout(function () { if (b.mesh.material) b.mesh.material.color.setHex(SOFT); }, 600);
      if (left) items.unshift(b); else items.push(b);
      var dropped = null;
      if (maxlen && items.length > maxlen) { dropped = left ? items.pop() : items.shift(); drop(dropped, left ? 1 : -1); }
      layout();
      show((left ? 'd.appendleft(' : 'd.append(') + "'" + v + "')" + (dropped ? "   # full, so '" + dropped.v + "' falls out of the " + (left ? 'right' : 'left') + ' end' : ''));
    }
    function pop(left) {
      if (!items.length) { show(left ? 'd.popleft()' : 'd.pop()', 'IndexError: pop from an empty deque'); return; }
      var b = left ? items.shift() : items.pop();
      drop(b, left ? -1 : 1);
      layout();
      show(left ? 'd.popleft()' : 'd.pop()', "'" + b.v + "'");
    }
    function reset() {
      items.forEach(function (b) { S.root.remove(b.mesh); b.label.remove(); });
      items = []; next = 0;
      ['a', 'b', 'c'].forEach(function () { var b = make(letters[next++]); items.push(b); });
      items.forEach(function (b, i) { b.mesh.position.set(xAt(i, items.length), 0, 0); });
      capLabel.set(maxlen ? 'maxlen = ' + maxlen : 'no maxlen');
      show('d = deque(["a", "b", "c"]' + (maxlen ? ', maxlen=' + maxlen : '') + ')');
    }
    var capBtn = btn('maxlen = 4: off', function () { maxlen = maxlen ? null : 4; capBtn.textContent = 'maxlen = 4: ' + (maxlen ? 'on' : 'off'); reset(); });
    [['appendleft', function () { add(true); }], ['popleft()', function () { pop(true); }], ['append', function () { add(false); }], ['pop()', function () { pop(false); }]].forEach(function (b) { row.appendChild(btn(b[0], b[1])); });
    row.appendChild(capBtn);
    row.appendChild(resetBtn(reset));
    reset();
  });

  /* ---- 4.6 a folder tree in 3D: glob, rglob and walk ---- */
  reg('folder-tree-3d', function (host) {
    var T = { name: 'project', dir: true, kids: [
      { name: 'README.md' }, { name: 'setup.py' },
      { name: 'src', dir: true, kids: [{ name: 'app.py' }, { name: 'utils.py' }, { name: 'static', dir: true, kids: [{ name: 'logo.png' }, { name: 'main.css' }] }] },
      { name: 'tests', dir: true, kids: [{ name: 'test_app.py' }, { name: 'data.json' }] }
    ] };
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 21, lookY: 0.2, rotX: 0.25, rotY: -0.12, hint: 'Drag to turn · boxes are folders, balls are files' });
    host.appendChild(out);
    if (!S) return;
    var nodes = [], walkAt = -1;
    var leaf = 0;
    function place(n, depth, parent) {
      n.depth = depth; n.parent = parent;
      n.path = parent ? (parent.path + '/' + n.name) : n.name;
      nodes.push(n);
      if (n.kids && n.kids.length) {
        n.kids.forEach(function (k) { place(k, depth + 1, n); });
        n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2;
      } else { n.x = -10 + leaf * 2.85; n.stagger = leaf % 2 ? 0.45 : 0; leaf++; }
      n.y = 3.4 - depth * 2.3; n.z = 0;
    }
    place(T, 0, null);
    function draw(hit, folder) {
      S.clear();
      nodes.forEach(function (n) {
        var on = hit && hit.indexOf(n) >= 0, cur = folder === n;
        var m = n.dir ? S.box(1.5, 0.8, 0.9, cur ? GOLD : on ? OK : INK) : S.sphere(0.32, on ? OK : cur ? GOLD : 0xc7cbf3);
        m.position.set(n.x, n.y, n.z);
        S.label(n.name + (n.dir ? '/' : ''), [n.x, n.y - (n.dir ? 0.75 : 0.6) - (n.stagger || 0), n.z], 'small');
        if (n.parent) S.line([[n.parent.x, n.parent.y - 0.4, n.parent.z], [n.x, n.y + 0.4, n.z]], 0x9aa3c7);
      });
    }
    function pick(test) { return nodes.filter(test); }
    var actions = [
      ['root.glob("*.py")', function () { var h = pick(function (n) { return n.depth === 1 && /\.py$/.test(n.name); }); draw(h); out.textContent = 'root.glob("*.py") looks only directly inside project/:\n' + h.map(function (n) { return n.path; }).join('\n'); }],
      ['root.rglob("*.py")', function () { var h = pick(function (n) { return /\.py$/.test(n.name); }); draw(h); out.textContent = 'root.rglob("*.py") searches every folder at every depth:\n' + h.map(function (n) { return n.path; }).join('\n'); }],
      ['root.iterdir()', function () { var h = T.kids; draw(h); out.textContent = 'root.iterdir() gives everything directly inside, files and folders:\n' + h.map(function (n) { return n.path + (n.dir ? '/' : ''); }).join('\n'); }],
      ['walk(): next folder ▶', function () {
        var dirs = nodes.filter(function (n) { return n.dir; });
        walkAt = (walkAt + 1) % dirs.length;
        var d = dirs[walkAt];
        var files = d.kids.filter(function (k) { return !k.dir; }), subs = d.kids.filter(function (k) { return k.dir; });
        draw(files, d);
        out.textContent = 'for folder, dirs, files in root.walk():   # visit ' + (walkAt + 1) + ' of ' + dirs.length + '\n  folder = ' + d.path + '\n  dirs   = ' + JSON.stringify(subs.map(function (k) { return k.name; })) + '\n  files  = ' + JSON.stringify(files.map(function (k) { return k.name; }));
      }]
    ];
    actions.forEach(function (a) { row.appendChild(btn(a[0], a[1])); });
    row.appendChild(resetBtn(function () { walkAt = -1; draw(); out.textContent = 'Pick a way to look inside the folder.'; }));
    draw();
    out.textContent = 'Pick a way to look inside the folder.';
  });

  /* ---- 5.7 attribute lookup: instance, then each class in the MRO ---- */
  reg('attr-lookup-3d', function (host) {
    var levels = [
      { name: 'p (instance)', attrs: { name: '"Pingu"' } },
      { name: 'Penguin', attrs: { sound: '"honk"' } },
      { name: 'Bird', attrs: { legs: '2', sound: '"tweet"' } },
      { name: 'Animal', attrs: { legs: '4', sound: '"..."', describe: '<fn>' } },
      { name: 'object', attrs: { __repr__: '<slot wrapper>' } }
    ];
    var asks = ['name', 'sound', 'legs', 'describe', '__repr__', 'wings'];
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 17.5, lookY: 0.2, rotX: 0.22, rotY: -0.1, hint: 'Drag to turn · Python searches from the top shelf down' });
    host.appendChild(out);
    if (!S) return;
    var shelves = [], ball = null, busy = false;
    function build(hit) {
      S.clear();
      shelves = levels.map(function (lv, i) {
        var y = 4.6 - i * 2.3;
        var m = S.box(13, 0.35, 2.2, i === 0 ? 0x8fd3c1 : i === levels.length - 1 ? 0xc7cbf3 : SOFT, 0.85);
        m.position.set(0, y, 0);
        S.label(lv.name + '.__dict__', [-5.2, y, 1.2], 'small');
        var keys = Object.keys(lv.attrs);
        keys.forEach(function (k, j) {
          var x = -2.6 + j * 3.9;
          var c = S.box(0.5, 0.5, 0.5, hit && hit.level === i && hit.key === k ? GOLD : 0xffffff);
          c.position.set(x, y + 0.45, 0);
          S.label(k + ' = ' + lv.attrs[k], [x, y + 1.0, 0], 'small');
        });
        return m;
      });
    }
    function ask(name) {
      if (busy) return;
      busy = true;
      build();
      ball = S.sphere(0.3, BAD);
      ball.position.set(5.8, 6, 0);
      var i = 0, steps = [];
      function step() {
        if (i >= levels.length) {
          S.moveTo(ball, 5.8, -6, 0, 500).then(function () { busy = false; });
          out.textContent = 'p.' + name + '\n' + steps.join('\n') + '\n→ AttributeError: \'Penguin\' object has no attribute \'' + name + '\'';
          return;
        }
        var y = 4.6 - i * 2.3;
        S.moveTo(ball, 5.8, y + 0.55, 0, 380).then(function () {
          var lv = levels[i];
          if (name in lv.attrs) {
            build({ level: i, key: name });
            ball = S.sphere(0.3, OK); ball.position.set(5.8, y + 0.55, 0);
            steps.push('look in ' + lv.name + ': found!');
            out.textContent = 'p.' + name + '\n' + steps.join('\n') + '\n→ ' + lv.attrs[name] + (i > 0 && name !== '__repr__' ? '   (levels below are never checked: the first match wins)' : '');
            busy = false;
            return;
          }
          steps.push('look in ' + lv.name + ': not here');
          out.textContent = 'p.' + name + '\n' + steps.join('\n');
          i++;
          setTimeout(step, 150);
        });
      }
      step();
    }
    row.appendChild(el('span', { class: 'w-label', text: 'Look up p.' }));
    asks.forEach(function (a) { row.appendChild(btn(a, function () { ask(a); })); });
    build();
    out.textContent = 'Penguin → Bird → Animal → object is the MRO. Pick an attribute to look up on p.';
  });

  /* ---- 7.7 the value stack of the CPython evaluation loop ---- */
  reg('bytecode-stack-3d', function (host) {
    var progs = {
      'a * b + 1': { env: 'a = 6, b = 7', ins: [['LOAD_FAST', 'a', 6], ['LOAD_FAST', 'b', 7], ['BINARY_OP', '*'], ['LOAD_CONST', '1', 1], ['BINARY_OP', '+'], ['RETURN_VALUE', '']] },
      '(a + b) * (a - b)': { env: 'a = 6, b = 2', ins: [['LOAD_FAST', 'a', 6], ['LOAD_FAST', 'b', 2], ['BINARY_OP', '+'], ['LOAD_FAST', 'a', 6], ['LOAD_FAST', 'b', 2], ['BINARY_OP', '-'], ['BINARY_OP', '*'], ['RETURN_VALUE', '']] }
    };
    var name = 'a * b + 1', pc = 0, stack = [], busy = false;
    var pick = el('div', { class: 'w-row' });
    var listing = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(pick);
    var split = el('div', { class: 'w-split' });
    host.appendChild(split);
    split.appendChild(listing);
    var right = el('div');
    split.appendChild(right);
    var S = scene3d(right, { distance: 11, lookY: 1.4, rotX: 0.3, rotY: -0.3, hint: 'The value stack' });
    host.appendChild(out);
    if (!S) return;
    var base = S.box(2.6, 0.2, 2.6, 0x9aa3c7);
    base.position.set(0, -0.6, 0);
    function yAt(i) { return i * 1.1; }
    function push(v, color) {
      var m = S.box(1.8, 0.9, 1.8, color || SOFT);
      var L = S.label(String(v), [0, 0, 0]); L.follow = m; L.offset = new S.THREE.Vector3(0, 0, 1);
      m.position.set(0, 6, 0);
      var item = { mesh: m, label: L, v: v };
      stack.push(item);
      return S.moveTo(m, 0, yAt(stack.length - 1), 0, 380);
    }
    function pop() {
      var it = stack.pop();
      return S.moveTo(it.mesh, 3.5, yAt(stack.length) + 1, 0, 300).then(function () { S.root.remove(it.mesh); it.label.remove(); return it.v; });
    }
    function drawListing() {
      var P = progs[name];
      listing.innerHTML = P.ins.map(function (ins, i) {
        return '<span class="line' + (i === pc - 1 ? ' on' : '') + '">' + esc((i * 2 + ' ').padStart(4) + ins[0].padEnd(13) + ins[1]) + '</span>';
      }).join('');
    }
    function reset() {
      stack.forEach(function (it) { S.root.remove(it.mesh); it.label.remove(); });
      stack = []; pc = 0; busy = false;
      pick.innerHTML = '';
      pick.appendChild(el('span', { class: 'w-label', text: 'return' }));
      Object.keys(progs).forEach(function (k) { pick.appendChild(el('span', { class: 'w-chip' + (k === name ? ' on' : ''), text: k, onclick: function () { name = k; reset(); } })); });
      pick.appendChild(btn('Next instruction ▶', step, true));
      pick.appendChild(resetBtn(reset));
      drawListing();
      out.textContent = progs[name].env + '. Press "Next instruction" to run the bytecode one step at a time.';
    }
    function step() {
      var P = progs[name];
      if (busy || pc >= P.ins.length) return;
      busy = true;
      var ins = P.ins[pc++];
      drawListing();
      var done = function (text) { out.textContent = text + '\nstack (bottom → top): [' + stack.map(function (s) { return s.v; }).join(', ') + ']'; busy = false; };
      if (ins[0] === 'LOAD_FAST' || ins[0] === 'LOAD_CONST') {
        push(ins[2]).then(function () { done(ins[0] + ' pushes ' + (ins[0] === 'LOAD_FAST' ? 'the local variable ' + ins[1] + ' (' + ins[2] + ')' : 'the constant ' + ins[1]) + ' onto the stack.'); });
      } else if (ins[0] === 'BINARY_OP') {
        var b, a;
        pop().then(function (v) { b = v; return pop(); }).then(function (v) {
          a = v;
          var r = ins[1] === '*' ? a * b : ins[1] === '+' ? a + b : a - b;
          return push(r, OK).then(function () { done('BINARY_OP ' + ins[1] + ' pops the top two values (' + a + ' and ' + b + ') and pushes ' + a + ' ' + ins[1] + ' ' + b + ' = ' + r + '.'); });
        });
      } else {
        var top = stack[stack.length - 1];
        top.mesh.material.color.setHex(GOLD);
        pop().then(function (v) { done('RETURN_VALUE pops ' + v + ' and returns it to the caller. The stack is empty again.'); });
      }
    }
    reset();
  });

  /* ---- 8.2 Monte Carlo: two dice, thousands of rolls, the shape appears ---- */
  reg('dice-3d', function (host) {
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 19, lookY: 2.2, rotX: 0.18, rotY: -0.25, hint: 'Drag to turn' });
    host.appendChild(out);
    if (!S) return;
    var counts = {}, trials = 0, showExact = true, rng = 1;
    function rand6() { rng = (rng * 1103515245 + 12345) % 2147483648; return 1 + Math.floor(rng / 2147483648 * 6); }
    var MAXH = 6, GAP = 1.25, bars = {}, ghosts = {}, pct = {};
    var exact = {};
    for (var e = 2; e <= 12; e++) exact[e] = (6 - Math.abs(7 - e)) / 36;
    for (var t = 2; t <= 12; t++) {
      var x = (t - 7) * GAP;
      var b = S.box(0.9, 1, 0.9, t === 7 ? 0xc98a00 : 0x4f46e5);
      b.position.set(x, 0.001, 0); b.scale.y = 0.001;
      bars[t] = b;
      var g = S.box(1.02, 1, 1.02, 0x0f7b55, 0.18);
      g.scale.y = exact[t] / exact[7] * MAXH; g.position.set(x, g.scale.y / 2, 0);
      ghosts[t] = g;
      S.label(String(t), [x, -0.45, 0.6], 'small');
      pct[t] = S.label('', [x, 0.3, 0], 'small');
    }
    S.box(GAP * 11 + 0.6, 0.08, 1.6, 0x9aa3c7, 0.5).position.set(0, -0.05, 0);
    S.label('total of two dice', [0, -1.3, 0.6], 'small');
    function draw(note) {
      for (var t = 2; t <= 12; t++) {
        var f = trials ? (counts[t] || 0) / trials : 0;
        var h = Math.max(0.001, f / exact[7] * MAXH);
        (function (bar, h) {
          var from = bar.scale.y;
          S.tween(350, function (k) { var v = from + (h - from) * k; bar.scale.y = v; bar.position.y = v / 2; });
        })(bars[t], h);
        pct[t].set(trials ? (f * 100).toFixed(1) + '%' : '');
        pct[t].pos = new S.THREE.Vector3((t - 7) * GAP, Math.max(h, showExact ? ghosts[t].scale.y : 0) + 0.45, 0);
        ghosts[t].visible = showExact;
      }
      var f7 = trials ? (counts[7] || 0) / trials : 0;
      out.textContent = (note ? note + '\n' : '') + 'rolls: ' + trials.toLocaleString('en-US') +
        (trials ? '   P(7) ≈ ' + f7.toFixed(3) + '   exact 6/36 = 0.167   off by ' + Math.abs(f7 - 1 / 6).toFixed(3) : '') +
        (showExact ? '\nGreen ghosts: the exact probabilities. The blue bars get closer as the rolls add up.' : '');
    }
    function roll(n) {
      var last = '';
      for (var i = 0; i < n; i++) { var a = rand6(), b = rand6(); counts[a + b] = (counts[a + b] || 0) + 1; last = a + ' + ' + b + ' = ' + (a + b); }
      trials += n;
      draw(n === 1 ? 'Rolled ' + last + '.' : 'Rolled ' + n.toLocaleString('en-US') + ' more times.');
    }
    row.appendChild(btn('Roll once', function () { roll(1); }, true));
    row.appendChild(btn('Roll 100', function () { roll(100); }));
    row.appendChild(btn('Roll 10,000', function () { roll(10000); }));
    var ex = btn('Exact: on', function () { showExact = !showExact; ex.textContent = 'Exact: ' + (showExact ? 'on' : 'off'); draw(); });
    row.appendChild(ex);
    row.appendChild(resetBtn(function () { counts = {}; trials = 0; rng = 1; draw('Start rolling. With few rolls, the bars jump around.'); }));
    draw('Start rolling. With few rolls, the bars jump around.');
  });

  /* ---- 9.2 the test pyramid: many fast unit tests, few slow end-to-end ones ---- */
  reg('test-pyramid-3d', function (host) {
    var row = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 16, lookY: 1.6, rotX: 0.3, rotY: -0.5, hint: 'Drag to turn · click a layer button' });
    host.appendChild(out);
    if (!S) return;
    var L = [
      { name: 'unit', w: 8, color: 0x0f7b55, y: 0.6, count: '~ 500 tests', speed: 'milliseconds each', text: 'One function or class, no network or files. They pin down exactly what broke, so you run all of them on every save.' },
      { name: 'integration', w: 5.4, color: 0xc98a00, y: 2.0, count: '~ 50 tests', speed: 'up to a second each', text: 'Several parts together: your code with a real (temporary) database, files on disk, or two modules talking. Slower, and a failure is harder to pin down.' },
      { name: 'end-to-end', w: 2.8, color: 0xc0352b, y: 3.4, count: '~ 5 tests', speed: 'seconds or minutes each', text: 'The whole program, the way a user drives it. They prove it all fits together, but they are slow and fragile, so keep only a few for the most important journeys.' }
    ];
    var meshes = L.map(function (l) {
      var m = S.box(l.w, 1.2, l.w, l.color, 0.85);
      m.position.set(0, l.y, 0);
      S.label(l.name, [l.w / 2 + 0.6, l.y, l.w / 2 + 0.6], 'small');
      return m;
    });
    var pulse = null, bs = [];
    function pick(i) {
      bs.forEach(function (b, k) { b.className = 'btn small' + (k === i ? ' primary' : ''); });
      meshes.forEach(function (m, k) { m.material.opacity = k === i ? 1 : 0.35; m.material.transparent = true; });
      if (pulse !== null) clearTimeout(pulse);
      var m = meshes[i], s0 = 1;
      S.tween(220, function (t) { var s = s0 + 0.08 * Math.sin(t * Math.PI); m.scale.set(s, 1, s); });
      var l = L[i];
      out.textContent = l.name.toUpperCase() + ' tests: ' + l.count + ', ' + l.speed + '.\n' + l.text;
    }
    L.forEach(function (l, i) { var b = btn(l.name, function () { pick(i); }, i === 0); bs.push(b); row.appendChild(b); });
    pick(0);
  });

  /* ---- capstone 4: walk the adventure world in 3D ---- */
  reg('rooms-3d', function (host) {
    var W = {
      hall: { pos: [0, 0, 0], exits: { north: 'library', east: 'kitchen' }, items: ['lamp'], text: 'A dusty hall.' },
      kitchen: { pos: [5.2, 0, 0], exits: { west: 'hall' }, items: ['key'], text: 'Smells of old soup.' },
      library: { pos: [0, 0, -5.2], exits: { south: 'hall', up: 'tower' }, items: ['book'], locked: { up: 'key' }, text: 'Shelves to the ceiling.' },
      tower: { pos: [0, 3.8, -5.2], exits: { down: 'library' }, items: ['crown'], text: 'Wind howls.' }
    };
    var row = el('div', { class: 'w-row' });
    var row2 = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row); host.appendChild(row2);
    var S = scene3d(host, { distance: 19, lookY: 1.2, rotX: 0.5, rotY: 0.55, hint: 'Drag to turn' });
    host.appendChild(out);
    if (!S) return;
    S.root.position.set(-1.5, 0, 2.2);
    var here, inv, unlocked, items, boxes = {}, itemLabels = {};
    Object.keys(W).forEach(function (name) {
      var r = W[name], b = S.box(2.6, 1.4, 2.6, 0x8f87ff, 0.5);
      b.position.set(r.pos[0], r.pos[1], r.pos[2]);
      boxes[name] = b;
      S.label(name, [r.pos[0], r.pos[1] + 1.15, r.pos[2]], 'small');
      itemLabels[name] = S.label('', [r.pos[0], r.pos[1] - 1.05, r.pos[2] + 1.3], 'small');
    });
    function link(a, b, color) { var A = W[a].pos, B = W[b].pos; return S.line([[A[0], A[1], A[2]], [B[0], B[1], B[2]]], color); }
    link('hall', 'kitchen', 0x9aa3c7); link('hall', 'library', 0x9aa3c7);
    var stair = link('library', 'tower', 0xc0352b);
    var player = S.sphere(0.45, 0xc98a00);
    function cmd(text) { return 'game.play("' + text + '")'; }
    function look() {
      var r = W[here], it = items[here];
      return r.text + (it.length ? ' You see: ' + it.join(', ') + '.' : '') + ' Exits: ' + Object.keys(r.exits).join(', ') + '.';
    }
    function draw(line, reply) {
      Object.keys(W).forEach(function (n) { boxes[n].material.color.setHex(n === here ? 0x4f46e5 : 0x8f87ff); itemLabels[n].set(items[n].join(', ')); itemLabels[n].node.style.visibility = items[n].length ? '' : 'hidden'; });
      if (stair.material) stair.material.color.setHex(unlocked ? 0x0f7b55 : 0xc0352b);
      row2.innerHTML = '';
      Object.keys(W[here].exits).forEach(function (d) { row2.appendChild(btn('go ' + d, function () { go(d); }, true)); });
      items[here].forEach(function (i) { row2.appendChild(btn('take ' + i, function () { take(i); })); });
      var won = here === 'hall' && inv.indexOf('crown') >= 0;
      out.textContent = '> ' + line + '\n' + reply + (won ? ' You win!' : '') + '\n\ninventory: [' + inv.map(function (i) { return "'" + i + "'"; }).join(', ') + ']   here: ' + here + '   door up: ' + (unlocked ? 'unlocked' : 'locked');
    }
    function moveTo(name) { var p = W[name].pos; S.moveTo(player, p[0], p[1] + 0.3, p[2] + 0.4, 500); }
    function go(d) {
      var r = W[here], lock = r.locked && r.locked[d];
      if (lock && !unlocked) {
        if (inv.indexOf(lock) < 0) { draw(cmd('go ' + d), 'The way ' + d + ' is locked.'); return; }
        unlocked = true;
      }
      here = r.exits[d]; moveTo(here); draw(cmd('go ' + d), look());
    }
    function take(i) { items[here].splice(items[here].indexOf(i), 1); inv.push(i); draw(cmd('take ' + i), 'Taken: ' + i + '.'); }
    function reset() {
      here = 'hall'; inv = []; unlocked = false;
      items = {}; Object.keys(W).forEach(function (n) { items[n] = W[n].items.slice(); });
      var p = W.hall.pos; player.position.set(p[0], p[1] + 0.3, p[2] + 0.4);
      draw(cmd('look'), look());
    }
    row.appendChild(el('span', { class: 'w-label', text: 'Goal: bring the crown back to the hall. The red stairs need a key.' }));
    row.appendChild(resetBtn(reset));
    reset();
  });
})();
