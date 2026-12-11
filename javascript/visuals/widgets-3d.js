/* JavaScript course: 3D widgets (Three.js, via scene3d() in ../python/visuals/kit.js). Drag to turn them. */
(function () {
  'use strict';

  var INK = 0x4f46e5, SOFT = 0xdfe3f7, OK = 0x0f7b55, OKSOFT = 0x9fd8bd, BAD = 0xc0352b, GOLD = 0xc98a00, HEAP = 0xf3c98b;

  function V(S, x, y, z) { return new S.THREE.Vector3(x, y, z); }
  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /*
   * Memory picture shared by two widgets.
   *   vars: [{ name, value }] or [{ name, ref: 'A' }]      (the stack: one slot per variable)
   *   heap: [{ id: 'A', text: '{ name: "Ada" }' }]         (objects live here)
   *   hot:  a variable name or heap id to highlight
   */
  function drawMemory(S, st) {
    S.clear();
    var n = st.vars.length;
    var floor = S.box(5.2, 0.12, 4.2, 0xe6e9f8); floor.position.set(-3.6, -0.5, 0);
    var floor2 = S.box(5.6, 0.12, 4.2, 0xfbeedb); floor2.position.set(3.4, -0.5, 0);
    S.label('Stack: the variables', [-3.6, -1.15, 1.6], 'small');
    S.label('Heap: where objects live', [3.4, -1.15, 1.6], 'small');
    var heapPos = {};
    (st.heap || []).forEach(function (o, i) {
      var y = 0.55 + i * 1.9;
      var m = S.box(3.8, 1.2, 1.6, o.id === st.hot ? GOLD : HEAP);
      m.position.set(3.4, y, 0);
      S.label(o.text, [3.4, y, 0.95], o.id === st.hot ? 'accent' : '');
      heapPos[o.id] = V(S, 1.5, y, 0);
    });
    st.vars.forEach(function (v, i) {
      var y = 0.3 + (n - 1 - i) * 1.15;
      var hot = v.name === st.hot;
      var m = S.box(3.6, 0.85, 1.4, hot ? INK : (v.ref ? 0xc7cbf3 : 0xb9e4cf));
      m.position.set(-3.6, y, 0);
      S.label(v.name + ' = ' + (v.ref ? '(arrow)' : v.value), [-3.6, y, 0.85], hot ? 'accent' : '');
      if (v.ref && heapPos[v.ref]) S.arrow(V(S, -1.75, y, 0), heapPos[v.ref], hot ? INK : 0x7d86ad);
    });
    S.setTarget(0, Math.max(n * 1.15, (st.heap || []).length * 1.9) / 2, 0);
    S.setDistance(14 + Math.max(0, n - 3) * 1.2);
  }

  /* ---- 1.2 variables: primitives sit in their box, objects live in the heap ---- */
  reg('memory-shelf-3d', function (host) {
    var S;
    var steps = [
      { line: 0, note: 'Press <b>Next step</b> to run the code one line at a time and watch memory change.', vars: [], heap: [] },
      { line: 1, note: '<code>age</code> gets a box on the stack. A number is a <b>primitive</b>, so the value <code>25</code> sits right inside the box.', vars: [{ name: 'age', value: '25' }], heap: [], hot: 'age' },
      { line: 2, note: 'A string is a primitive too. It goes straight into its own box.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }], heap: [], hot: 'city' },
      { line: 3, note: 'An <b>object</b> is different. It is built in the <b>heap</b>, and the variable only holds an <b>arrow</b> (a reference) to it.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }, { name: 'user', ref: 'A' }], heap: [{ id: 'A', text: '{ name: "Ada" }' }], hot: 'A' },
      { line: 4, note: '<code>copy = age</code> copies the <b>value</b>. Now there are two separate 25s.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }, { name: 'user', ref: 'A' }, { name: 'copy', value: '25' }], heap: [{ id: 'A', text: '{ name: "Ada" }' }], hot: 'copy' },
      { line: 5, note: 'Changing <code>copy</code> does not touch <code>age</code>. Primitives are copied, never shared.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }, { name: 'user', ref: 'A' }, { name: 'copy', value: '26' }], heap: [{ id: 'A', text: '{ name: "Ada" }' }], hot: 'copy' },
      { line: 6, note: '<code>same = user</code> copies the <b>arrow</b>, not the object. Both arrows point at the one object.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }, { name: 'user', ref: 'A' }, { name: 'copy', value: '26' }, { name: 'same', ref: 'A' }], heap: [{ id: 'A', text: '{ name: "Ada" }' }], hot: 'same' },
      { line: 7, note: 'Change the object through <code>same</code>... and <code>user.name</code> is now "Bo" too, because there is only one object.', vars: [{ name: 'age', value: '25' }, { name: 'city', value: '"Paris"' }, { name: 'user', ref: 'A' }, { name: 'copy', value: '26' }, { name: 'same', ref: 'A' }], heap: [{ id: 'A', text: '{ name: "Bo" }' }], hot: 'A' }
    ];
    stepper(host, {
      code: ['let age = 25;', 'const city = "Paris";', 'const user = { name: "Ada" };', 'let copy = age;', 'copy = 26;', 'const same = user;', 'same.name = "Bo";'],
      steps: steps,
      split: false,
      render: function (box, st) {
        if (!S) { S = scene3d(box.parentNode.parentNode.appendChild(el('div')), { distance: 14, lookY: 1, hint: 'Drag to turn · green boxes hold values, blue boxes hold arrows' }); }
        if (S) drawMemory(S, st);
      }
    });
  });

  /* ---- 2.3 objects: two names for one object, or two objects? ---- */
  reg('shared-object-3d', function (host) {
    var mode = 'share', a = 1, b = 1;
    var code = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 1, hint: 'Drag to turn · follow the arrows' });
    host.appendChild(code);
    if (!S) return;
    var lines = [];
    function draw(hot) {
      var heap = mode === 'share'
        ? [{ id: 'A', text: '{ score: ' + a + ' }' }]
        : [{ id: 'A', text: '{ score: ' + a + ' }' }, { id: 'B', text: '{ score: ' + b + ' }' }];
      drawMemory(S, { vars: [{ name: 'player', ref: 'A' }, { name: 'other', ref: mode === 'share' ? 'A' : 'B' }], heap: heap, hot: hot });
      code.textContent = lines.join('\n') + '\n\nplayer.score is ' + a + ', other.score is ' + (mode === 'share' ? a : b);
    }
    function start(m) {
      mode = m; a = 1; b = 1;
      lines = ['const player = { score: 1 };', m === 'share' ? 'const other = player;        // same object' : 'const other = { ...player };  // a copy'];
      draw('other');
    }
    row.appendChild(btn('other = player', function () { start('share'); }, true));
    row.appendChild(btn('other = { ...player }', function () { start('copy'); }));
    row.appendChild(btn('player.score++', function () { a++; lines.push('player.score++;'); draw('A'); }));
    row.appendChild(btn('other.score++', function () { if (mode === 'share') a++; else b++; lines.push('other.score++;'); draw(mode === 'share' ? 'A' : 'B'); }));
    start('share');
  });

  /* ---- 1.7 loops: nested for loops as a grid of cubes ---- */
  reg('nested-loops-3d', function (host) {
    function sl(min, max, v, name) { return el('input', { type: 'range', min: String(min), max: String(max), value: String(v), class: 'w-range', 'aria-label': name }); }
    var sr = sl(1, 5, 3, 'rows'), sc = sl(1, 6, 4, 'columns');
    var lr = el('b'), lc = el('b');
    var play = btn('▶ Play the loops', null, true);
    function row(label, l, s) { return el('div', { class: 'w-row' }, [el('span', { class: 'w-label', style: 'min-width:170px', text: label }), s, l]); }
    host.appendChild(row('outer loop: rows', lr, sr));
    host.appendChild(row('inner loop: columns', lc, sc));
    host.appendChild(el('div', { class: 'w-row' }, [play]));
    var S = scene3d(host, { distance: 13, lookY: 0.5, hint: 'Drag to turn · each cube is one run of console.log' });
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out', style: 'max-height:120px;overflow:auto' });
    host.appendChild(code);
    host.appendChild(out);
    if (!S) return;
    var cubes = [], run = 0, rows, cols;
    function build() {
      run++;
      S.clear();
      cubes = [];
      rows = +sr.value; cols = +sc.value;
      lr.textContent = rows; lc.textContent = cols;
      var gap = 1.35;
      S.setDistance(Math.max((cols * gap + 2.5) / 1.4, (rows * gap + 2) / 0.68) + 1.5);
      S.setTarget(0, (rows - 1) * gap / 2, 0);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var m = S.box(1, 1, 1, SOFT);
        m.position.set((c - (cols - 1) / 2) * gap, (rows - 1 - r) * gap, 0);
        cubes.push({ mesh: m, r: r, c: c });
      }
      for (var r2 = 0; r2 < rows; r2++) S.label('r=' + r2, [-(cols - 1) / 2 * gap - 1.4, (rows - 1 - r2) * gap, 0], 'small');
      for (var c2 = 0; c2 < cols; c2++) S.label('c=' + c2, [(c2 - (cols - 1) / 2) * gap, -1.1, 0], 'small');
      code.textContent = 'for (let r = 0; r < ' + rows + '; r++) {\n  for (let c = 0; c < ' + cols + '; c++) {\n    console.log(r, c);\n  }\n}';
      out.textContent = 'The inner loop runs completely for EACH row: ' + rows + ' × ' + cols + ' = ' + cubes.length + ' logs. Press Play.';
    }
    play.addEventListener('click', function () {
      var my = ++run, i = 0;
      cubes.forEach(function (k) { k.mesh.material.color.setHex(SOFT); });
      out.textContent = '';
      var delay = Math.max(80, Math.min(320, 4500 / cubes.length));
      (function next() {
        if (my !== run || !S.wrap.isConnected) return;
        if (i > 0) cubes[i - 1].mesh.material.color.setHex(OKSOFT);
        if (i >= cubes.length) { out.textContent += '\nDone: ' + cubes.length + ' logs.'; return; }
        var k = cubes[i++];
        k.mesh.material.color.setHex(INK);
        S.tween(delay * 0.8, function (t) { var s = 1 + Math.sin(t * Math.PI) * 0.3; k.mesh.scale.set(s, s, s); });
        out.textContent += (out.textContent ? '\n' : '') + k.r + ' ' + k.c;
        out.scrollTop = out.scrollHeight;
        setTimeout(next, delay);
      })();
    });
    [sr, sc].forEach(function (s) { s.addEventListener('input', build); });
    build();
  });

  /* ---- 2.1 functions: the call stack grows and shrinks (recursion) ---- */
  reg('call-stack-3d', function (host) {
    var n = 4;
    var steps = [{ line: 6, note: 'Press <b>Next step</b>. The program is about to call <code>factorial(' + n + ')</code>.', frames: [] }];
    var frames = [];
    (function build(k) {
      frames.push({ n: k });
      steps.push({ line: 1, note: 'Call <code>factorial(' + k + ')</code>. A new <b>frame</b> goes on top of the stack. It holds its own <code>n = ' + k + '</code>.', frames: frames.map(function (f) { return { n: f.n }; }) });
      if (k <= 1) {
        steps.push({ line: 2, note: '<code>n</code> is 1, so this is the <b>base case</b>: return 1. No more calls.', frames: frames.map(function (f) { return { n: f.n }; }), ret: 1 });
        frames.pop();
        return 1;
      }
      steps.push({ line: 3, note: 'Not done yet. It must wait for <code>factorial(' + (k - 1) + ')</code> before it can multiply.', frames: frames.map(function (f) { return { n: f.n }; }) });
      var r = build(k - 1);
      var ans = k * r;
      frames[frames.length - 1].ret = ans;
      steps.push({ line: 3, note: 'The call below came back with ' + r + '. Now ' + k + ' × ' + r + ' = <b>' + ans + '</b>. This frame returns and is removed.', frames: frames.map(function (f) { return { n: f.n }; }), ret: ans });
      frames.pop();
      return ans;
    })(n);
    steps.push({ line: 6, note: 'The stack is empty again and the answer, <b>24</b>, is printed. Every call got its own frame, and they finished in reverse order.', frames: [], done: true });
    var S, out;
    stepper(host, {
      code: ['function factorial(n) {', '  if (n <= 1) return 1;', '  return n * factorial(n - 1);', '}', '', 'console.log(factorial(' + n + '));'],
      steps: steps,
      split: false,
      render: function (box, st) {
        if (!S) {
          var holder = box.parentNode.parentNode.appendChild(el('div'));
          S = scene3d(holder, { distance: 13, lookY: 2, hint: 'Drag to turn · the newest call is always on top' });
          out = holder.appendChild(el('div', { class: 'w-out' }));
        }
        if (!S) return;
        S.clear();
        var base = S.box(4.4, 0.15, 3, 0xe6e9f8); base.position.set(0, -0.6, 0);
        S.label('the call stack', [0, -1.2, 1.4], 'small');
        st.frames.forEach(function (f, i) {
          var top = i === st.frames.length - 1;
          var m = S.box(3.6, 0.9, 2.2, top ? (st.ret != null ? OK : INK) : 0xc7cbf3);
          m.position.set(0, i * 1.05, 0);
          S.label('factorial(' + f.n + ')' + (top && st.ret != null ? '  → ' + st.ret : ''), [0, i * 1.05, 1.2], top ? 'accent' : '');
        });
        S.setTarget(0, Math.max(1, st.frames.length) * 0.5, 0);
        out.textContent = st.done ? 'Output: 24' : 'Frames on the stack: ' + st.frames.length;
      }
    });
  });

  /* ---- 3.1 scope: nested boxes, and the search for a name goes outward ---- */
  reg('scope-boxes-3d', function (host) {
    var code = el('pre', { class: 'w-code', text: 'const planet = "Earth";      // global scope\n\nfunction outer() {\n  const city = "Paris";       // outer scope\n\n  function inner() {\n    const room = "Kitchen";   // inner scope\n    console.log(???);\n  }\n  inner();\n}\nouter();' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Inside inner(), look up:' })]);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(code);
    host.appendChild(row);
    var S = scene3d(host, { distance: 17, lookY: 2.6, rotX: 0.25, rotY: -0.2, hint: 'Drag to turn · the gold ball is JavaScript searching for the name' });
    host.appendChild(msg);
    if (!S) return;
    var levels = [
      { name: 'global', size: [11, 6.6, 7], y: 3.1, color: 0x8f87ff, vars: { planet: '"Earth"' } },
      { name: 'outer()', size: [7.6, 4.6, 5], y: 2.6, color: 0x4fb38a, vars: { city: '"Paris"' } },
      { name: 'inner()', size: [4.2, 2.6, 3], y: 2.0, color: 0xe08a3c, vars: { room: '"Kitchen"' } }
    ];
    var shells = levels.map(function (L, i) {
      var m = S.box(L.size[0], L.size[1], L.size[2], L.color, 0.16);
      m.position.set(0, L.y, 0);
      S.label(L.name + ' scope', [-L.size[0] / 2 + 1.1, L.y + L.size[1] / 2 - 0.35, L.size[2] / 2], 'small');
      var vx = [-4.55, -2.9, 0][i], vy = [0.6, 1.2, 1.6][i];
      var s = S.sphere(0.32, L.color); s.position.set(vx, vy, L.size[2] / 2 - 0.5);
      var k = Object.keys(L.vars)[0];
      S.label(k + ' = ' + L.vars[k], [vx, vy - 0.6, L.size[2] / 2 - 0.5], 'small');
      return m;
    });
    var seeker = S.sphere(0.36, GOLD);
    seeker.position.set(0, 3.3, 0);
    var busy = false;
    function look(name) {
      if (busy) return;
      busy = true;
      shells.forEach(function (m, i) { m.material.opacity = 0.16; m.material.color.setHex(levels[i].color); });
      msg.className = 'w-msg';
      msg.textContent = 'Looking for "' + name + '"...';
      var order = [2, 1, 0];
      var k = 0;
      seeker.position.set(0, 3.3, 0);
      (function step() {
        if (!S.wrap.isConnected) return;
        if (k >= order.length) {
          S.moveTo(seeker, -6.6, 3.3, 0, 500).then(function () {
            msg.className = 'w-msg bad';
            msg.textContent = 'ReferenceError: ' + name + ' is not defined. The search reached the global scope and stopped. It never looks inward.';
            busy = false;
          });
          return;
        }
        var L = levels[order[k]], m = shells[order[k]];
        var x = order[k] === 2 ? 0 : order[k] === 1 ? -2.9 : -4.55;
        S.moveTo(seeker, x, 3.3, 0, 450).then(function () {
          m.material.opacity = 0.32;
          if (L.vars[name] !== undefined) {
            m.material.color.setHex(OK);
            msg.className = 'w-msg ok';
            msg.textContent = 'Found "' + name + '" in the ' + L.name + ' scope after checking ' + (k + 1) + ' scope' + (k ? 's' : '') + '. Value: ' + L.vars[name];
            busy = false;
          } else {
            msg.textContent += ' not in ' + L.name + ',';
            k++;
            setTimeout(step, 250);
          }
        });
      })();
    }
    ['room', 'city', 'planet', 'zebra'].forEach(function (nm) { row.appendChild(btn(nm, function () { look(nm); })); });
  });

  /* ---- 4.2 prototypes: a tower of objects, and the lookup climbs it ---- */
  reg('proto-tower-3d', function (host) {
    var code = el('pre', { class: 'w-code', text: 'class Animal { eat() { return "munch"; } }\nclass Dog extends Animal { bark() { return "woof"; } }\nconst rex = new Dog();\nrex.name = "Rex";' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Look up rex.' })]);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(code);
    host.appendChild(row);
    var S = scene3d(host, { distance: 15, lookY: 3.2, hint: 'Drag to turn · each floor is the [[Prototype]] of the floor below' });
    host.appendChild(msg);
    if (!S) return;
    var floors = [
      { name: 'rex', own: ['name'], color: 0xe08a3c },
      { name: 'Dog.prototype', own: ['bark', 'constructor'], color: 0x4fb38a },
      { name: 'Animal.prototype', own: ['eat', 'constructor'], color: 0x8f87ff },
      { name: 'Object.prototype', own: ['toString', 'hasOwnProperty'], color: 0x9aa3c7 }
    ];
    var slabs = floors.map(function (f, i) {
      var m = S.box(4.6, 0.7, 2.6, f.color);
      m.position.set(0, i * 1.8, 0);
      S.label(f.name, [0, i * 1.8 + 0.05, 1.4]);
      S.label(f.own.join(', '), [3.9, i * 1.8, 0], 'small');
      if (i) S.arrow(V(S, -2.6, (i - 1) * 1.8 + 0.3, 0), V(S, -2.6, i * 1.8 - 0.4, 0), 0x7d86ad);
      return m;
    });
    var nul = S.box(1.4, 0.4, 1.4, 0xd9dbe6); nul.position.set(0, 4 * 1.8, 0);
    S.label('null', [0, 4 * 1.8, 0.8], 'small');
    S.arrow(V(S, -2.6, 3 * 1.8 + 0.3, 0), V(S, -0.8, 4 * 1.8, 0), 0x7d86ad);
    var seeker = S.sphere(0.35, GOLD);
    seeker.position.set(-1.2, 0.75, 1.2);
    var busy = false;
    function look(prop) {
      if (busy) return;
      busy = true;
      slabs.forEach(function (m, i) { m.material.color.setHex(floors[i].color); });
      msg.className = 'w-msg';
      msg.textContent = 'rex.' + prop + ': ';
      var i = 0;
      (function step() {
        if (!S.wrap.isConnected) return;
        if (i >= floors.length) {
          S.moveTo(seeker, -1.2, 4 * 1.8 + 0.5, 1.2, 400).then(function () {
            msg.className = 'w-msg bad';
            msg.textContent += 'reached null, so the answer is undefined.';
            busy = false;
          });
          return;
        }
        S.moveTo(seeker, -1.2, i * 1.8 + 0.75, 1.2, 420).then(function () {
          if (floors[i].own.indexOf(prop) !== -1) {
            slabs[i].material.color.setHex(OK);
            msg.className = 'w-msg ok';
            msg.textContent += 'found on ' + floors[i].name + (i ? ' (' + i + ' step' + (i > 1 ? 's' : '') + ' up the chain).' : ' itself (an own property).');
            busy = false;
          } else {
            slabs[i].material.color.setHex(0xd9dbe6);
            msg.textContent += 'not on ' + floors[i].name + ', ';
            i++;
            setTimeout(step, 200);
          }
        });
      })();
    }
    ['name', 'bark', 'eat', 'toString', 'fly'].forEach(function (p) { row.appendChild(btn(p, function () { look(p); })); });
  });
})();
