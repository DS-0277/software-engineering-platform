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

  /* ---- 5.1 event loop: call stack, Web APIs and the two queues, in 3D ---- */
  reg('event-loop-3d', function (host) {
    var code = ['console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'Promise.resolve().then(() => console.log("C"));', 'console.log("D");'];
    var steps = [
      { line: 0, note: 'Press <b>Next step</b>. Guess the order of the four letters before you start!', stack: [], web: [], micro: [], task: [], out: [] },
      { line: 1, note: 'The script itself runs on the call stack. <code>console.log("A")</code> runs right away.', stack: ['main script', 'log("A")'], web: [], micro: [], task: [], out: ['A'] },
      { line: 2, note: '<code>setTimeout</code> hands the timer to the browser (Web APIs) and returns at once. The script does NOT wait.', stack: ['main script', 'setTimeout'], web: ['timer 0 ms → B'], micro: [], task: [], out: ['A'] },
      { line: 2, note: 'The timer is done (0 ms), so its callback moves to the <b>task queue</b>. It still has to wait for the stack to be empty.', stack: ['main script'], web: [], micro: [], task: ['() => log("B")'], out: ['A'] },
      { line: 3, note: 'The promise is already resolved, so its <code>.then</code> callback goes to the <b>microtask queue</b>.', stack: ['main script', 'then'], web: [], micro: ['() => log("C")'], task: ['() => log("B")'], out: ['A'] },
      { line: 4, note: '<code>console.log("D")</code> runs. Notice: D comes before B and C, because callbacks only run once the script has finished.', stack: ['main script', 'log("D")'], web: [], micro: ['() => log("C")'], task: ['() => log("B")'], out: ['A', 'D'] },
      { line: 0, note: 'The script is finished and the stack is empty. The event loop now empties the <b>whole microtask queue first</b>.', stack: [], web: [], micro: ['() => log("C")'], task: ['() => log("B")'], out: ['A', 'D'] },
      { line: 3, note: 'The microtask runs: C is printed.', stack: ['() => log("C")'], web: [], micro: [], task: ['() => log("B")'], out: ['A', 'D', 'C'] },
      { line: 2, note: 'Only now does the loop take ONE task from the task queue: B is printed. Final order: <b>A, D, C, B</b>.', stack: ['() => log("B")'], web: [], micro: [], task: [], out: ['A', 'D', 'C', 'B'] }
    ];
    var S, out;
    stepper(host, {
      code: code, steps: steps, split: false,
      render: function (box, st) {
        if (!S) {
          var holder = box.parentNode.parentNode.appendChild(el('div'));
          S = scene3d(holder, { distance: 17, lookY: 1.6, rotY: -0.25, hint: 'Drag to turn · stack on the left, browser at the back, queues on the right' });
          out = holder.appendChild(el('div', { class: 'w-out' }));
        }
        if (!S) return;
        S.clear();
        var floor = S.box(14, 0.12, 7, 0xe9ecfa); floor.position.set(0, -0.6, 0);
        // call stack
        S.label('Call stack', [-5, -1.2, 1.8], 'small');
        st.stack.forEach(function (f, i) {
          var top = i === st.stack.length - 1;
          var m = S.box(3, 0.8, 1.6, top ? INK : 0xc7cbf3); m.position.set(-5, i * 0.9, 0);
          S.label(f, [-5, i * 0.9, 0.9], top ? 'accent' : 'small');
        });
        // web apis
        var wb = S.box(3.6, 2.2, 1.4, 0xf3c98b, 0.35); wb.position.set(-1.6, 1.4, -2.4);
        S.label('Web APIs (browser)', [-1.6, 2.9, -2.4], 'small');
        st.web.forEach(function (w, i) { var m = S.sphere(0.35, GOLD); m.position.set(-2.4, 1.2 + i, -1.8); S.label(w, [-0.8, 1.2 + i, -1.8], 'small'); });
        // queues
        function queue(name, items, y, color) {
          var belt = S.box(6.2, 0.2, 1.4, 0xd9dbe6); belt.position.set(3.6, y, 0.6);
          S.label(name, [4.4, y + 1.2, 0.6], 'small');
          items.forEach(function (it, i) { var m = S.box(2.6, 0.7, 1, color); m.position.set(1.9 + i * 2.8, y + 0.45, 0.6); S.label(it, [1.9 + i * 2.8, y + 0.45, 1.2], 'small'); });
        }
        queue('Microtask queue (promises) · goes first', st.micro, 2.6, 0x4fb38a);
        queue('Task queue (timers, events)', st.task, 0, 0xe08a3c);
        out.textContent = 'Console: ' + (st.out.length ? st.out.join(', ') : '(nothing yet)');
      }
    });
  });

  /* ---- 7.1 DOM: the page is a tree, and selectors pick nodes from it ---- */
  reg('dom-tree-3d', function (host) {
    var nodes = [
      { id: 0, tag: 'html', p: -1 }, { id: 1, tag: 'head', p: 0 }, { id: 2, tag: 'body', p: 0 },
      { id: 3, tag: 'title', p: 1 }, { id: 4, tag: 'header', p: 2 }, { id: 5, tag: 'main#app', p: 2 }, { id: 6, tag: 'footer', p: 2 },
      { id: 7, tag: 'h1', p: 4 }, { id: 8, tag: 'ul.list', p: 5 }, { id: 9, tag: 'button', p: 5 }, { id: 10, tag: 'p', p: 6 },
      { id: 11, tag: 'li', p: 8 }, { id: 12, tag: 'li.done', p: 8 }, { id: 13, tag: 'li', p: 8 }
    ];
    var queries = [
      { q: 'document.querySelector("h1")', hit: [7] },
      { q: 'document.querySelectorAll("li")', hit: [11, 12, 13] },
      { q: 'document.querySelector("li")', hit: [11] },
      { q: 'document.querySelector(".done")', hit: [12] },
      { q: 'document.getElementById("app")', hit: [5] },
      { q: 'document.querySelectorAll("#app > *")', hit: [8, 9] },
      { q: 'li.parentElement', hit: [8] },
      { q: 'document.body.children', hit: [4, 5, 6] }
    ];
    var row = el('div', { class: 'w-row' });
    var msg = el('div', { class: 'w-out' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 17, lookY: 3, rotX: 0.2, hint: 'Drag to turn · each level down is one level deeper in the HTML' });
    host.appendChild(msg);
    if (!S) return;
    var depth = {}, kids = {};
    nodes.forEach(function (n) { depth[n.id] = n.p < 0 ? 0 : depth[n.p] + 1; (kids[n.p] = kids[n.p] || []).push(n.id); });
    // lay out: leaves spread along x, parents centred over children; alternate z by depth for a 3D feel
    var x = 0, pos = {};
    (function place(id) {
      var ch = kids[id] || [];
      if (!ch.length) { pos[id] = x; x += 1.9; return; }
      ch.forEach(place);
      pos[id] = (pos[ch[0]] + pos[ch[ch.length - 1]]) / 2;
    })(0);
    var mid = (x - 1.9) / 2;
    var mesh = {};
    nodes.forEach(function (n) {
      var y = (4 - depth[n.id]) * 1.7, z = (depth[n.id] % 2) * -0.8;
      var m = S.box(1.5, 0.7, 0.9, 0xc7cbf3); m.position.set(pos[n.id] - mid, y, z);
      mesh[n.id] = m;
      S.label(n.tag, [pos[n.id] - mid, y, z + 0.55], 'small');
      if (n.p >= 0) S.line([[pos[n.p] - mid, y + 1.7 - 0.35, (depth[n.p] % 2) * -0.8], [pos[n.id] - mid, y + 0.35, z]], 0x9aa3c7);
    });
    function pick(q) {
      nodes.forEach(function (n) { mesh[n.id].material.color.setHex(0xc7cbf3); mesh[n.id].scale.set(1, 1, 1); });
      q.hit.forEach(function (id) {
        var p = nodes[id].p;
        while (p >= 0) { mesh[p].material.color.setHex(0xf3c98b); p = nodes[p].p; }
      });
      q.hit.forEach(function (id) { mesh[id].material.color.setHex(INK); mesh[id].scale.set(1.15, 1.3, 1.15); });
      msg.textContent = q.q + '\n→ ' + (q.hit.length === 1 && !/All|children/.test(q.q) ? 'one element: <' + nodes[q.hit[0]].tag.split(/[#.]/)[0] + '>' : 'a list of ' + q.hit.length + ' elements') + '\n(blue = matched, orange = its ancestors up to <html>)';
    }
    queries.forEach(function (q) { row.appendChild(btn(q.q.replace('document.', ''), function () { pick(q); })); });
    pick(queries[0]);
  });

  /* ---- 7.2 events: capture down, target, bubble up ---- */
  reg('event-phases-3d', function (host) {
    var floors = ['window', 'document', 'body', 'ul#list', 'li', 'button'];
    var stop = el('input', { type: 'checkbox', 'aria-label': 'stop propagation on ul' });
    var go = btn('▶ Click the button', null, true);
    var log = el('div', { class: 'w-out', style: 'max-height:170px;overflow:auto' });
    host.appendChild(el('div', { class: 'w-row' }, [go, el('label', { class: 'w-note' }, [stop, ' the listener on ul#list calls event.stopPropagation()'])]));
    var S = scene3d(host, { distance: 15, lookY: 3.3, hint: 'Drag to turn · the event travels down, then back up' });
    host.appendChild(log);
    if (!S) return;
    var slabs = floors.map(function (f, i) {
      var w = 6 - i * 0.8;
      var m = S.box(w, 0.35, 3 - i * 0.3, 0xc7cbf3, 0.85);
      m.position.set(0, (floors.length - 1 - i) * 1.3, 0);
      S.label(f, [-w / 2 - 0.7, (floors.length - 1 - i) * 1.3, 0], 'small');
      return m;
    });
    var ball = S.sphere(0.35, GOLD); ball.position.set(0.8, (floors.length - 1) * 1.3 + 1.2, 0);
    var run = 0;
    go.addEventListener('click', function () {
      var my = ++run;
      slabs.forEach(function (m) { m.material.color.setHex(0xc7cbf3); });
      log.textContent = '';
      var path = [];
      floors.forEach(function (f, i) { if (i < floors.length - 1) path.push({ i: i, phase: 'capture' }); });
      path.push({ i: floors.length - 1, phase: 'target' });
      for (var k = floors.length - 2; k >= 0; k--) path.push({ i: k, phase: 'bubble' });
      var j = 0;
      (function step() {
        if (my !== run || !S.wrap.isConnected || j >= path.length) return;
        var p = path[j++];
        S.moveTo(ball, 0.8, (floors.length - 1 - p.i) * 1.3 + 0.45, 0, 380).then(function () {
          if (my !== run) return;
          slabs[p.i].material.color.setHex(p.phase === 'capture' ? 0xf3c98b : p.phase === 'target' ? INK : OK);
          log.textContent += (log.textContent ? '\n' : '') + p.phase.padEnd(8) + ' ' + floors[p.i] + (p.phase === 'capture' ? '   (capture listeners)' : p.phase === 'bubble' ? '   (normal listeners)' : '');
          log.scrollTop = log.scrollHeight;
          if (stop.checked && p.phase === 'bubble' && floors[p.i] === 'ul#list') {
            log.textContent += '\nstopPropagation(): the event stops here. body, document and window never hear about it.';
            return;
          }
          setTimeout(step, 120);
        });
      })();
    });
  });

  /* ---- 6.7 Big-O: how the work grows, as 3D bars ---- */
  reg('big-o-3d', function (host) {
    var curves = [
      { name: 'O(1)', f: function () { return 1; }, color: 0x0f7b55 },
      { name: 'O(log n)', f: function (n) { return Math.log2(n) || 1; }, color: 0x4fb38a },
      { name: 'O(n)', f: function (n) { return n; }, color: 0x8f87ff },
      { name: 'O(n log n)', f: function (n) { return n * (Math.log2(n) || 1); }, color: 0xe08a3c },
      { name: 'O(n²)', f: function (n) { return n * n; }, color: 0xc0352b }
    ];
    var slider = el('input', { type: 'range', class: 'w-range', min: '1', max: '64', value: '8', 'aria-label': 'n' });
    var nv = el('b');
    var out = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Items (n):' }), slider, nv]));
    var S = scene3d(host, { distance: 16, lookY: 2.5, rotY: -0.6, hint: 'Drag to turn · bar height = steps of work (log scale above 8)' });
    host.appendChild(out);
    if (!S) return;
    var bars = curves.map(function (c, i) {
      var m = S.box(1.2, 1, 1.2, c.color); m.position.set((i - 2) * 2, 0, 0);
      var L = S.label(c.name, [(i - 2) * 2, -0.8, 0.8], 'small');
      return { m: m, c: c };
    });
    var vals = bars.map(function (b) { return S.label('', [0, 0, 0], ''); });
    function h(v) { return v <= 8 ? v * 0.5 : 4 + Math.log2(v / 8) * 1.1; }
    function draw() {
      var n = +slider.value;
      nv.textContent = n;
      bars.forEach(function (b, i) {
        var v = b.c.f(n), H = Math.max(0.1, h(v));
        b.m.scale.y = H; b.m.position.y = H / 2;
        vals[i].pos.set((i - 2) * 2, H + 0.45, 0); vals[i].set(Math.round(v).toLocaleString());
      });
      out.textContent = 'With ' + n + ' items:\n' + curves.map(function (c) { return c.name.padEnd(11) + Math.round(c.f(n)).toLocaleString() + ' steps'; }).join('\n') + '\nDouble n and watch O(n²) jump four times higher.';
    }
    slider.addEventListener('input', draw);
    draw();
  });

  /* ---- 6.5 modules: a dependency graph, evaluated dependencies first ---- */
  reg('module-graph-3d', function (host) {
    var mods = {
      'main.js': { deps: ['app.js', 'utils.js'], p: [0, 4.6, 0] },
      'app.js': { deps: ['api.js', 'ui.js'], p: [-2.6, 2.4, 1] },
      'utils.js': { deps: [], p: [2.8, 0.2, 0] },
      'api.js': { deps: ['utils.js'], p: [-4, 0.2, -0.6] },
      'ui.js': { deps: ['utils.js'], p: [-0.6, 0.2, 1.6] }
    };
    var go = btn('▶ Run main.js', null, true);
    var log = el('div', { class: 'w-out', style: 'max-height:170px;overflow:auto' });
    host.appendChild(el('div', { class: 'w-row' }, [go]));
    var S = scene3d(host, { distance: 15, lookY: 2.3, hint: 'Drag to turn · arrows point from a file to what it imports' });
    host.appendChild(log);
    if (!S) return;
    var mesh = {};
    Object.keys(mods).forEach(function (k) {
      var m = mods[k];
      mesh[k] = S.sphere(0.6, 0xc7cbf3); mesh[k].position.set(m.p[0], m.p[1], m.p[2]);
      S.label(k, [m.p[0], m.p[1] - 0.95, m.p[2]]);
    });
    Object.keys(mods).forEach(function (k) {
      mods[k].deps.forEach(function (d) {
        var a = V(S, mods[k].p[0], mods[k].p[1], mods[k].p[2]), b = V(S, mods[d].p[0], mods[d].p[1], mods[d].p[2]);
        var dir = b.clone().sub(a).normalize();
        S.arrow(a.clone().add(dir.clone().multiplyScalar(0.65)), b.clone().sub(dir.clone().multiplyScalar(0.65)), 0x7d86ad);
      });
    });
    var run = 0;
    go.addEventListener('click', function () {
      var my = ++run;
      Object.keys(mesh).forEach(function (k) { mesh[k].material.color.setHex(0xc7cbf3); });
      log.textContent = '';
      var order = [], seen = {}, events = [];
      (function visit(k) {
        if (seen[k]) { events.push({ k: k, t: 'cached' }); return; }
        seen[k] = true;
        events.push({ k: k, t: 'load' });
        mods[k].deps.forEach(visit);
        events.push({ k: k, t: 'run' });
        order.push(k);
      })('main.js');
      var i = 0;
      (function step() {
        if (my !== run || i >= events.length) { if (my === run) log.textContent += '\n\nEach file ran exactly ONCE, and always after the files it imports.'; return; }
        var e = events[i++];
        mesh[e.k].material.color.setHex(e.t === 'run' ? OK : e.t === 'load' ? 0xf3c98b : GOLD);
        log.textContent += (log.textContent ? '\n' : '') + (e.t === 'load' ? 'read   ' + e.k + ' and its imports' : e.t === 'run' ? 'run    ' + e.k : 'skip   ' + e.k + ' (already loaded, the same module is shared)');
        log.scrollTop = log.scrollHeight;
        setTimeout(step, 520);
      })();
    });
  });

  /* ---- 2.3 recursion: the tree of calls that fib(n) makes ---- */
  reg('recursion-tree-3d', function (host) {
    var slider = el('input', { type: 'range', class: 'w-range', min: '2', max: '6', value: '5', 'aria-label': 'n' });
    var nv = el('b');
    var play = btn('▶ Play the calls', null, true);
    var out = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'fib(n), n =' }), slider, nv, play]));
    host.appendChild(codeBox('function fib(n) {\n  if (n < 2) return n;                 // base case\n  return fib(n - 1) + fib(n - 2);      // two smaller calls\n}'));
    var S = scene3d(host, { distance: 18, lookY: 2.5, rotX: 0.15, hint: 'Drag to turn · gold = calls that repeat work already done' });
    host.appendChild(out);
    if (!S) return;
    var nodes = [], run = 0;
    function build() {
      run++;
      S.clear();
      nodes = [];
      var n = +slider.value;
      nv.textContent = n;
      var leafX = 0;
      var seen = {};
      (function make(k, depth, parent) {
        var node = { n: k, depth: depth, kids: [], parent: parent, dup: !!seen[k] };
        seen[k] = true;
        nodes.push(node);
        if (k >= 2) { node.kids.push(make(k - 1, depth + 1, node)); node.kids.push(make(k - 2, depth + 1, node)); node.x = (node.kids[0].x + node.kids[1].x) / 2; }
        else { node.x = leafX; leafX += 1.1; }
        return node;
      })(n, 0, null);
      var mid = (leafX - 1.1) / 2;
      var maxDepth = Math.max.apply(null, nodes.map(function (d) { return d.depth; }));
      nodes.forEach(function (d) {
        d.pos = [d.x - mid, (maxDepth - d.depth) * 1.5, (d.depth % 2) * -0.6];
        d.mesh = S.sphere(0.36, 0xc7cbf3);
        d.mesh.position.set(d.pos[0], d.pos[1], d.pos[2]);
        S.label(String(d.n), [d.pos[0], d.pos[1], d.pos[2] + 0.5], 'small');
        if (d.parent) S.line([d.parent.pos, d.pos], 0x9aa3c7);
      });
      S.setDistance(Math.max(12, leafX * 0.95 + 4));
      S.setTarget(0, maxDepth * 0.75, 0);
      out.textContent = 'fib(' + n + ') makes ' + nodes.length + ' calls. Press Play to see them in the order they run.';
    }
    play.addEventListener('click', function () {
      var my = ++run, i = 0;
      nodes.forEach(function (d) { d.mesh.material.color.setHex(0xc7cbf3); d.mesh.scale.set(1, 1, 1); });
      var dups = nodes.filter(function (d) { return d.dup; }).length;
      (function step() {
        if (my !== run || !S.wrap.isConnected) return;
        if (i >= nodes.length) { out.textContent = nodes.length + ' calls in total, and ' + dups + ' of them (gold) work out a value that was already worked out before. Memoization (later in the course) remembers answers to skip them.'; return; }
        var d = nodes[i++];
        d.mesh.material.color.setHex(d.dup ? GOLD : d.n < 2 ? OK : INK);
        S.tween(260, function (t) { var k = 1 + Math.sin(t * Math.PI) * 0.4; d.mesh.scale.set(k, k, k); });
        out.textContent = 'call ' + i + ': fib(' + d.n + ')' + (d.n < 2 ? '  → base case, returns ' + d.n : '') + (d.dup ? '   (repeated work!)' : '');
        setTimeout(step, Math.max(90, 2400 / nodes.length));
      })();
    });
    slider.addEventListener('input', build);
    build();
  });

  /* ---- 2.5 execution contexts: the call stack vs the scope chain ---- */
  reg('context-chains-3d', function (host) {
    var mode = 'stack';
    var code = codeBox('const who = "global";\n\nfunction show() {\n  console.log(who);   // which who?\n}\n\nfunction caller() {\n  const who = "caller";\n  show();\n}\n\ncaller();');
    var b1 = btn('Show the call stack', function () { mode = 'stack'; draw(); }, true);
    var b2 = btn('Show the scope chain of show()', function () { mode = 'scope'; draw(); });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-row' }, [b1, b2]));
    var S = scene3d(host, { distance: 15, lookY: 1.8, rotY: -0.35, hint: 'Drag to turn · each slab is one execution context' });
    host.appendChild(msg);
    if (!S) return;
    function draw() {
      b1.className = 'btn small' + (mode === 'stack' ? ' primary' : '');
      b2.className = 'btn small' + (mode === 'scope' ? ' primary' : '');
      S.clear();
      var ctx = [
        { name: 'global context', vars: 'who = "global", show, caller', y: 0, color: 0x8f87ff },
        { name: 'caller() context', vars: 'who = "caller"', y: 1.4, color: 0x4fb38a },
        { name: 'show() context', vars: '(no local who)', y: 2.8, color: 0xe08a3c }
      ];
      ctx.forEach(function (c, i) {
        var hot = mode === 'scope' ? (i !== 1) : true;
        var m = S.box(4.8, 0.8, 2.4, hot ? c.color : 0xd9dbe6);
        m.position.set(0, c.y, 0);
        S.label(c.name, [0, c.y, 1.3], hot ? '' : 'small');
        S.label(c.vars, [4.4, c.y, 0], 'small');
      });
      if (mode === 'stack') {
        S.arrow(V(S, -2.9, 0.3, 0), V(S, -2.9, 1.1, 0), INK);
        S.arrow(V(S, -2.9, 1.7, 0), V(S, -2.9, 2.5, 0), INK);
        S.label('called', [-3.7, 0.7, 0], 'small');
        S.label('called', [-3.7, 2.1, 0], 'small');
        msg.className = 'w-msg';
        msg.innerHTML = 'The <b>call stack</b>: global called caller(), which called show(). This chain is about <i>who called whom</i>.';
      } else {
        var curve = [[-2.6, 2.8, 0.4], [-4.2, 1.4, 1.6], [-2.6, 0, 0.4]];
        S.line(curve, GOLD);
        S.arrow(V(S, -3.6, 0.8, 1.2), V(S, -2.7, 0.15, 0.45), GOLD);
        S.label('outer link', [-4.6, 1.4, 1.6], 'accent');
        msg.className = 'w-msg ok';
        msg.innerHTML = 'The <b>scope chain</b>: show() was <i>written</i> at the top level, so its outer link skips caller() and goes straight to global. That is why it prints "global".';
      }
    }
    draw();
  });

  /* a small helper: draw a tree of nodes { id, label, kids: [...] } at x offset; returns map id -> mesh */
  function drawTree(S, root, ox, colorOf, labelCls, spacing) {
    spacing = spacing || 1.7;
    var meshes = {}, leafX = 0, pos = {};
    (function place(n, depth) {
      if (!n.kids || !n.kids.length) { pos[n.id] = { x: leafX, d: depth }; leafX += spacing; return; }
      n.kids.forEach(function (k) { place(k, depth + 1); });
      pos[n.id] = { x: (pos[n.kids[0].id].x + pos[n.kids[n.kids.length - 1].id].x) / 2, d: depth };
    })(root, 0);
    var mid = (leafX - spacing) / 2;
    (function drawN(n, parent) {
      var p = pos[n.id], x = ox + p.x - mid, y = 3.4 - p.d * 1.6;
      var m = S.box(1.4, 0.7, 0.9, colorOf(n));
      m.position.set(x, y, 0);
      meshes[n.id] = m;
      S.label(n.label, [x, y, 0.55], labelCls ? labelCls(n) : 'small');
      if (parent) S.line([[parent.x, parent.y - 0.35, 0], [x, y + 0.35, 0]], 0x9aa3c7);
      (n.kids || []).forEach(function (k) { drawN(k, { x: x, y: y }); });
    })(root, null);
    return meshes;
  }

  /* ---- 3.6 copying: shallow copies share nested objects, deep copies do not ---- */
  reg('deep-copy-3d', function (host) {
    var mode = 'shallow';
    var b1 = btn('const copy = { ...user }', function () { mode = 'shallow'; draw(); }, true);
    var b2 = btn('const copy = structuredClone(user)', function () { mode = 'deep'; draw(); });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(codeBox('const user = { name: "Ada", tags: ["admin"], address: { city: "London" } };'));
    host.appendChild(el('div', { class: 'w-row' }, [b1, b2]));
    var S = scene3d(host, { distance: 15, lookY: 1.6, rotX: 0.25, hint: 'Drag to turn · gold boxes are SHARED by both objects' });
    host.appendChild(msg);
    if (!S) return;
    function draw() {
      b1.className = 'btn small' + (mode === 'shallow' ? ' primary' : '');
      b2.className = 'btn small' + (mode === 'deep' ? ' primary' : '');
      S.clear();
      var orig = S.box(2.4, 0.9, 1.2, 0x8f87ff); orig.position.set(-3.2, 3.2, 0); S.label('user', [-3.2, 3.2, 0.7]);
      var cp = S.box(2.4, 0.9, 1.2, 0x4fb38a); cp.position.set(3.2, 3.2, 0); S.label('copy', [3.2, 3.2, 0.7]);
      S.label('name: "Ada" (a primitive, copied)', [0, 4.3, 0], 'small');
      if (mode === 'shallow') {
        var tags = S.box(2.2, 0.8, 1, GOLD); tags.position.set(0, 1.2, 0); S.label('["admin"]', [0, 1.2, 0.6]);
        var addr = S.box(2.6, 0.8, 1, GOLD); addr.position.set(0, -0.6, 0); S.label('{ city: "London" }', [0, -0.6, 0.6]);
        [[-3.2, 2.75], [3.2, 2.75]].forEach(function (p) { S.arrow(V(S, p[0], p[1], 0), V(S, p[0] < 0 ? -1.1 : 1.1, 1.3, 0), 0x7d86ad); S.arrow(V(S, p[0], p[1], 0), V(S, p[0] < 0 ? -1.3 : 1.3, -0.5, 0), 0x7d86ad); });
        msg.className = 'w-msg bad';
        msg.innerHTML = 'Shallow copy: a new outer object, but <code>tags</code> and <code>address</code> are the SAME objects. <code>copy.tags.push("x")</code> also changes <code>user.tags</code>.';
      } else {
        [-3.2, 3.2].forEach(function (x) {
          var c = x < 0 ? 0x8f87ff : 0x4fb38a;
          var t = S.box(2, 0.7, 0.9, c); t.position.set(x, 1.4, 0); S.label('["admin"]', [x, 1.4, 0.55], 'small');
          var a = S.box(2.4, 0.7, 0.9, c); a.position.set(x, -0.3, 0); S.label('{ city: "London" }', [x, -0.3, 0.55], 'small');
          S.arrow(V(S, x, 2.75, 0), V(S, x, 1.8, 0), 0x7d86ad);
          S.line([[x - 1.3, 2.75, 0], [x - 1.6, 0.6, 0], [x - 1.2, -0.3, 0]], 0x7d86ad);
        });
        msg.className = 'w-msg ok';
        msg.innerHTML = 'Deep copy: every level is copied. Nothing is shared, so changing anything in <code>copy</code> never touches <code>user</code>.';
      }
    }
    draw();
  });

  /* ---- 4.6 memory: mark and sweep over an object graph ---- */
  reg('mark-sweep-3d', function (host) {
    var nodes, edges, run = 0;
    var msg = el('div', { class: 'w-msg' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 16, lookY: 1.4, rotX: 0.35, hint: 'Drag to turn · roots are the dark boxes on the left' });
    host.appendChild(msg);
    if (!S) return;
    function reset() {
      nodes = {
        globals: { p: [-5, 2.5, 0], root: true, label: 'globals' },
        stack: { p: [-5, 0, 0], root: true, label: 'call stack' },
        user: { p: [-1.5, 3, 0.5], label: 'user' },
        cart: { p: [-1.5, 0.6, -0.8], label: 'cart' },
        items: { p: [2, 0.4, -0.5], label: 'items[]' },
        cache: { p: [2, 4.4, 0.3], label: 'cache' },
        a: { p: [5, 2.2, -0.4], label: 'old A' },
        b: { p: [5, -0.2, 0.6], label: 'old B' }
      };
      edges = [['globals', 'user'], ['globals', 'cache'], ['stack', 'cart'], ['cart', 'items'], ['user', 'cart'], ['a', 'b'], ['b', 'a']];
      draw();
      msg.className = 'w-msg';
      msg.textContent = 'old A and old B point at each other, but nothing else points at them. Press "Run the GC".';
    }
    function draw(marked, swept) {
      S.clear();
      Object.keys(nodes).forEach(function (k) {
        var n = nodes[k];
        if (swept && !marked[k]) return;
        var m = n.root ? S.box(1.6, 1, 1, 0x3a3f8f) : S.sphere(0.5, marked ? (marked[k] ? OK : BAD) : 0xc7cbf3);
        m.position.set(n.p[0], n.p[1], n.p[2]);
        n.mesh = m;
        S.label(n.label, [n.p[0], n.p[1] - (n.root ? 0.8 : 0.85), n.p[2]], 'small');
      });
      edges.forEach(function (e) {
        if (swept && (!marked[e[0]] || !marked[e[1]])) return;
        var a = V(S, nodes[e[0]].p[0], nodes[e[0]].p[1], nodes[e[0]].p[2]), b = V(S, nodes[e[1]].p[0], nodes[e[1]].p[1], nodes[e[1]].p[2]);
        var dir = b.clone().sub(a).normalize();
        S.arrow(a.clone().add(dir.clone().multiplyScalar(0.6)), b.clone().sub(dir.clone().multiplyScalar(0.55)), 0x7d86ad);
      });
    }
    function gc() {
      var my = ++run, marked = {}, order = [];
      var queue = Object.keys(nodes).filter(function (k) { return nodes[k].root; });
      queue.forEach(function (k) { marked[k] = true; });
      while (queue.length) {
        var k = queue.shift();
        order.push(k);
        edges.forEach(function (e) { if (e[0] === k && nodes[e[1]] && !marked[e[1]]) { marked[e[1]] = true; queue.push(e[1]); } });
      }
      var shown = {}, i = 0;
      msg.className = 'w-msg'; msg.textContent = 'MARK: start at the roots and follow every arrow...';
      (function step() {
        if (my !== run) return;
        if (i < order.length) { shown[order[i++]] = true; draw(Object.assign({}, shown, Object.keys(nodes).reduce(function (o, k) { if (!(k in shown)) o[k] = undefined; return o; }, {}))); colorPending(shown); setTimeout(step, 450); return; }
        draw(marked);
        msg.textContent = 'Everything reachable is green. Red objects were never reached, even though they point at each other.';
        setTimeout(function () {
          if (my !== run) return;
          Object.keys(nodes).forEach(function (k) { if (!marked[k]) delete nodes[k]; });
          edges = edges.filter(function (e) { return nodes[e[0]] && nodes[e[1]]; });
          draw(marked, true);
          msg.className = 'w-msg ok';
          msg.textContent = 'SWEEP: the unreachable objects are freed. Their memory can be used again.';
        }, 1300);
      })();
    }
    function colorPending(shown) {
      Object.keys(nodes).forEach(function (k) { if (!nodes[k].root && nodes[k].mesh) nodes[k].mesh.material.color.setHex(shown[k] ? OK : 0xc7cbf3); });
    }
    row.appendChild(btn('▶ Run the GC', gc, true));
    row.appendChild(btn('cut: globals → cache', function () { run++; edges = edges.filter(function (e) { return !(e[0] === 'globals' && e[1] === 'cache'); }); draw(); msg.className = 'w-msg'; msg.textContent = 'cache = null. Now nothing points at the cache object.'; }));
    row.appendChild(btn('function returned (stack → cart)', function () { run++; edges = edges.filter(function (e) { return e[0] !== 'stack'; }); draw(); msg.className = 'w-msg'; msg.textContent = 'The function returned, so its local variable no longer points at cart. Is cart still reachable another way?'; }));
    row.appendChild(resetBtn(function () { run++; reset(); }));
    reset();
  });

  /* ---- 4.7 engine: source → parser → bytecode → JIT ---- */
  reg('engine-pipeline-3d', function (host) {
    var calls = 0, hot = false;
    var msg = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 19, lookY: 0.6, rotX: 0.3, hint: 'Drag to turn · the ball is a call to add(a, b)' });
    host.appendChild(msg);
    if (!S) return;
    var stations = [
      { name: 'source text', x: -8, color: 0xb9bdd6 },
      { name: 'parser → AST', x: -4, color: 0x8f87ff },
      { name: 'interpreter', x: 0, color: 0xe08a3c },
      { name: 'JIT compiler', x: 4, color: 0x4fb38a },
      { name: 'machine code', x: 8, color: 0x0f7b55 }
    ];
    var meshes = stations.map(function (s, i) {
      var m = S.box(2.4, 1.2, 1.6, s.color); m.position.set(s.x, 0, 0);
      S.label(s.name, [s.x, -1.1, 0.9], 'small');
      if (i) S.arrow(V(S, stations[i - 1].x + 1.25, 0, 0), V(S, s.x - 1.25, 0, 0), 0x7d86ad);
      return m;
    });
    var deopt = S.line([[8, 0.8, 0], [4, 2.4, 0], [0, 0.8, 0]], BAD);
    deopt.visible = false;
    var ball = S.sphere(0.35, GOLD); ball.position.set(-8, 1.2, 0);
    var busy = false;
    function travel(path, done) {
      var i = 0;
      (function step() {
        if (i >= path.length) { busy = false; if (done) done(); return; }
        S.moveTo(ball, path[i], 1.2, 0, 260).then(function () { i++; step(); });
      })();
    }
    function call(kind) {
      if (busy) return;
      busy = true;
      calls++;
      deopt.visible = false;
      if (kind === 'string' && hot) {
        hot = false;
        deopt.visible = true;
        meshes[3].material.color.setHex(BAD);
        travel([8, 4, 0], function () { meshes[3].material.color.setHex(stations[3].color); });
        msg.textContent = 'add("x", 1)!  The machine code assumed numbers. The guess is wrong, so the engine DEOPTIMIZES and falls back to bytecode.';
        return;
      }
      if (hot) { travel([8]); msg.textContent = 'call #' + calls + ': runs straight from fast machine code.'; return; }
      var path = calls === 1 ? [-8, -4, 0] : [0];
      if (calls >= 4) { hot = true; path = [0, 4, 8]; msg.textContent = 'call #' + calls + ': add() is HOT and has only seen numbers. The JIT compiles a fast numbers-only version.'; }
      else msg.textContent = calls === 1 ? 'call #1: the code is parsed into an AST and turned into bytecode, then interpreted.' : 'call #' + calls + ': interpreted again. The engine counts calls and notes the types it sees (numbers).';
      travel(path);
    }
    row.appendChild(btn('add(2, 3)', function () { call('number'); }, true));
    row.appendChild(btn('add("x", 1)', function () { call('string'); }));
    row.appendChild(resetBtn(function () { calls = 0; hot = false; deopt.visible = false; ball.position.set(-8, 1.2, 0); msg.textContent = 'Press add(2, 3) a few times.'; }));
    msg.textContent = 'Press add(2, 3) a few times.';
  });

  /* ---- 6.7 workers: main thread vs worker thread ---- */
  reg('worker-lanes-3d', function (host) {
    var msg = el('div', { class: 'w-msg' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 16, lookY: 0.4, rotX: 0.45, rotY: 0, hint: 'Drag to turn · the spinning cube is the page\'s animation' });
    host.appendChild(msg);
    if (!S) return;
    var main = S.box(11, 0.2, 1.6, 0x9aa3d9); main.position.set(0, 0, 1.4); S.label('main thread', [3.6, 0.4, 2.4], 'small');
    var wk = S.box(11, 0.2, 1.6, 0x7fcfa9); wk.position.set(0, 0, -1.6); S.label('worker thread', [3.6, 0.4, -0.6], 'small');
    var spinner = S.box(0.9, 0.9, 0.9, INK); spinner.position.set(-4.5, 1, 1.4);
    var job = S.box(1.4, 0.8, 1, GOLD); job.visible = false;
    var frozenUntil = 0;
    S.onFrame(function (now) { if (now > frozenUntil) { spinner.rotation.y += 0.05; spinner.rotation.x += 0.02; } });
    var busy = false;
    function heavyOn(where) {
      if (busy) return;
      busy = true;
      job.visible = true;
      var z = where === 'main' ? 1.4 : -1.6;
      job.position.set(-1, 0.6, z);
      if (where === 'main') {
        frozenUntil = performance.now() + 2200;
        msg.className = 'w-msg bad';
        msg.textContent = 'Heavy work on the main thread: the animation freezes and clicks are ignored until it finishes.';
      } else {
        msg.className = 'w-msg ok';
        msg.textContent = 'postMessage → the worker does the heavy work in parallel. The page keeps animating.';
      }
      S.moveTo(job, 4.5, 0.6, z, 2200).then(function () {
        if (where === 'worker') {
          S.moveTo(job, 4.5, 0.6, 1.4, 500).then(function () { job.visible = false; busy = false; msg.textContent = 'onmessage: the result arrives back on the main thread, which updates the page.'; });
        } else { job.visible = false; busy = false; msg.textContent = 'Done. For 2 seconds the page was completely frozen.'; }
      });
    }
    row.appendChild(btn('Heavy work on the main thread', function () { heavyOn('main'); }));
    row.appendChild(btn('Heavy work in a worker', function () { heavyOn('worker'); }, true));
  });

  /* ---- 7.8 immutable data: structural sharing between versions ---- */
  reg('structural-sharing-3d', function (host) {
    var msg = el('div', { class: 'w-msg' });
    var pick = el('select', { class: 'w-input', 'aria-label': 'change' }, [
      el('option', { value: 'theme', text: 'set user.settings.theme = "dark"' }),
      el('option', { value: 'todo', text: 'toggle todos[1].done' }),
      el('option', { value: 'none', text: 'no change (return the same state)' })
    ]);
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Update:' }), pick]));
    var S = scene3d(host, { distance: 23, lookY: 1.2, rotX: 0.15, hint: 'Drag to turn · gold = reused from the old version, green = newly copied' });
    host.appendChild(msg);
    if (!S) return;
    function tree() {
      return { id: 'state', label: 'state', kids: [
        { id: 'user', label: 'user', kids: [{ id: 'name', label: 'name' }, { id: 'settings', label: 'settings', kids: [{ id: 'theme', label: 'theme' }] }] },
        { id: 'todos', label: 'todos', kids: [{ id: 't0', label: 'todo 0' }, { id: 't1', label: 'todo 1' }] }
      ] };
    }
    function draw() {
      S.clear();
      var change = pick.value;
      var path = change === 'theme' ? ['state', 'user', 'settings', 'theme'] : change === 'todo' ? ['state', 'todos', 't1'] : [];
      drawTree(S, tree(), -5.5, function () { return 0x9aa3d9; }, null, 2.4);
      S.label('old version', [-5.5, 4.6, 0], 'small');
      drawTree(S, tree(), 5.5, function (n) { return path.indexOf(n.id) !== -1 ? OK : GOLD; }, null, 2.4);
      S.label('new version', [5.5, 4.6, 0], 'small');
      var copied = path.length, total = 8;
      msg.className = 'w-msg ok';
      msg.textContent = change === 'none'
        ? 'Nothing changed, so the reducer returns the very same object: old === new, and nothing is copied.'
        : 'Only the ' + copied + ' nodes on the path to the change are new objects. The other ' + (total - copied) + ' are shared with the old version (gold), so the update is cheap, and the old version is still intact.';
    }
    pick.addEventListener('change', draw);
    draw();
  });

  /* ---- 9.2 decorators wrap a function like layers of an onion ---- */
  reg('decorator-onion-3d', function (host) {
    var layers = [
      { name: 'withLogging', color: 0x8f87ff, on: true, note: 'logs the call' },
      { name: 'withCache', color: 0x4fb38a, on: true, note: 'returns a saved answer if it has one' },
      { name: 'withTiming', color: 0xe08a3c, on: false, note: 'measures how long it took' }
    ];
    var cache = {}, busy = false;
    var out = el('div', { class: 'w-out' });
    var toggles = el('div', { class: 'w-row' });
    var arg = el('select', { class: 'w-input', style: 'min-width:0;flex:0 0 auto', 'aria-label': 'argument' }, [5, 8, 12].map(function (n) { return el('option', { value: String(n), text: 'slowSquare(' + n + ')' }); }));
    host.appendChild(toggles);
    host.appendChild(el('div', { class: 'w-row' }, [arg, btn('▶ Call it', call, true), btn('clear cache', function () { cache = {}; out.textContent = 'Cache cleared.'; })]));
    var S = scene3d(host, { distance: 13, lookY: 0, rotX: 0.25, hint: 'Drag to turn · the core is the original function, untouched' });
    host.appendChild(out);
    if (!S) return;
    var ball;
    function active() { return layers.filter(function (l) { return l.on; }); }
    function draw() {
      toggles.innerHTML = '';
      toggles.appendChild(el('span', { class: 'w-label', text: 'Wrappers:' }));
      layers.forEach(function (l) { toggles.appendChild(btn((l.on ? '✓ ' : '+ ') + l.name, function () { l.on = !l.on; draw(); }, l.on)); });
      S.clear();
      var core = S.sphere(0.9, INK); core.position.set(0, 0, 0);
      S.label('slowSquare', [0, -1.2, 0], 'small');
      active().forEach(function (l, i) {
        var r = 1.6 + i * 0.75;
        var shell = new S.THREE.Mesh(new S.THREE.SphereGeometry(r, 32, 20, 0, Math.PI * 1.5), new S.THREE.MeshStandardMaterial({ color: l.color, transparent: true, opacity: 0.28, side: S.THREE.DoubleSide }));
        shell.rotation.y = Math.PI * 0.75;
        S.root.add(shell);
        S.label(l.name, [-r * 0.72, r * 0.72, 0], 'small');
      });
      ball = S.sphere(0.25, GOLD); ball.position.set(-6, 0, 0);
    }
    function call() {
      if (busy) return;
      busy = true;
      var n = +arg.value, act = active(), lines = [], cached = false;
      var outer = act.length ? 1.6 + (act.length - 1) * 0.75 : 0.9;
      ball.position.set(-6, 0, 0);
      var stops = act.map(function (l, i) { return 1.6 + (act.length - 1 - i) * 0.75; });
      var i = 0;
      (function inward() {
        if (i < act.length) {
          var l = act[i];
          S.moveTo(ball, -stops[i], 0, 0, 350).then(function () {
            lines.push('→ ' + l.name + ': ' + l.note);
            if (l.name === 'withCache' && cache[n] !== undefined) { cached = true; lines.push('   cache hit! returns ' + cache[n] + ' without going deeper'); out.textContent = lines.join('\n'); return back(i); }
            out.textContent = lines.join('\n');
            i++; inward();
          });
          return;
        }
        S.moveTo(ball, -0.9, 0, 0, 350).then(function () {
          lines.push('→ slowSquare(' + n + ') computes ' + n * n + ' (the slow part)');
          cache[n] = n * n;
          out.textContent = lines.join('\n');
          back(act.length);
        });
      })();
      function back(from) {
        S.moveTo(ball, 6, 0, 0, 700).then(function () {
          lines.push('← result ' + n * n + ' travels back out through ' + (from === act.length ? 'every wrapper' : 'the outer wrappers'));
          if (!cached && act.some(function (l) { return l.name === 'withCache'; })) lines.push('   (withCache saved it: call again to see a cache hit)');
          out.textContent = lines.join('\n');
          busy = false;
        });
      }
    }
    draw();
    out.textContent = 'Each wrapper is a decorator: a function that takes a function and returns a new one. Call it twice.';
  });

  /* ---- 9.3 middleware: a request passes through gates ---- */
  reg('middleware-3d', function (host) {
    var loggedIn = true, busy = false;
    var out = el('div', { class: 'w-out' });
    var who = btn('user: logged in', function () { loggedIn = !loggedIn; who.textContent = loggedIn ? 'user: logged in' : 'user: guest'; }, true);
    host.appendChild(el('div', { class: 'w-row' }, [who, btn('▶ Send GET /profile', send, true)]));
    var S = scene3d(host, { distance: 15, lookY: 0.6, rotX: 0.3, hint: 'Drag to turn · each gate is one middleware function' });
    host.appendChild(out);
    if (!S) return;
    var gates = [
      { name: 'logger', x: -4, color: 0x8f87ff },
      { name: 'auth', x: -1, color: 0xe08a3c },
      { name: 'parseBody', x: 2, color: 0x5aa9e6 },
      { name: 'handler', x: 5, color: 0x0f7b55 }
    ];
    var floor = S.box(14, 0.1, 2.2, SOFT); floor.position.set(0.5, -0.9, 0);
    var meshes = gates.map(function (g) {
      var l = S.box(0.3, 1.8, 0.3, g.color); l.position.set(g.x, 0, -0.9);
      var r = S.box(0.3, 1.8, 0.3, g.color); r.position.set(g.x, 0, 0.9);
      var top = S.box(0.3, 0.3, 2.1, g.color); top.position.set(g.x, 1, 0);
      S.label(g.name, [g.x, 1.6, 0], 'small');
      return top;
    });
    var ball = S.sphere(0.35, GOLD); ball.position.set(-6.5, -0.4, 0);
    function send() {
      if (busy) return;
      busy = true;
      ball.position.set(-6.5, -0.4, 0);
      ball.material.color.setHex(GOLD);
      var lines = [], i = 0;
      (function next() {
        if (i >= gates.length) { busy = false; return; }
        var g = gates[i];
        S.moveTo(ball, g.x, -0.4, 0, 450).then(function () {
          var gm = meshes[i];
          gm.material.color.setHex(GOLD);
          setTimeout(function () { gm.material.color.setHex(g.color); }, 400);
          if (g.name === 'logger') lines.push('logger: GET /profile at ' + new Date().toLocaleTimeString() + ' → next()');
          if (g.name === 'auth') {
            if (!loggedIn) {
              lines.push('auth: no user! res.status = 401, and next() is NOT called. The chain stops here.');
              ball.material.color.setHex(BAD);
              out.textContent = lines.join('\n');
              S.moveTo(ball, g.x - 2.5, 1.5, 0, 500).then(function () { busy = false; });
              return;
            }
            lines.push('auth: user is ada → next()');
          }
          if (g.name === 'parseBody') lines.push('parseBody: nothing to parse for GET → next()');
          if (g.name === 'handler') { lines.push('handler: res.body = { name: "ada" }  (200 OK)'); ball.material.color.setHex(OK); }
          out.textContent = lines.join('\n');
          i++; next();
        });
      })();
    }
    out.textContent = 'Send a request, then switch to a guest and send again.';
  });

  /* ---- 9.4 the rendering pipeline: what each kind of change costs ---- */
  reg('render-pipeline-3d', function (host) {
    var stages = [
      { name: 'JavaScript', color: 0xc9b03c },
      { name: 'Style', color: 0x8f87ff },
      { name: 'Layout', color: 0xe08a3c },
      { name: 'Paint', color: 0xd96aa7 },
      { name: 'Composite', color: 0x4fb38a }
    ];
    var changes = {
      width: { label: 'el.style.width = "300px"', hits: [0, 1, 2, 3, 4], note: 'Geometry changed, so every stage runs: layout for the whole affected area, then paint and composite. The most expensive kind of change.' },
      color: { label: 'el.style.color = "red"', hits: [0, 1, 3, 4], note: 'No size or position changed, so layout is skipped. Paint still has to redraw the pixels.' },
      transform: { label: 'el.style.transform = "translateX(40px)"', hits: [0, 1, 4], note: 'Only the compositor moves an already-painted layer, often on the GPU. Layout and paint are skipped. Animate this!' }
    };
    var pick = el('div', { class: 'w-row' });
    var out = el('div', { class: 'w-msg' });
    host.appendChild(pick);
    var S = scene3d(host, { distance: 15, lookY: 0.4, rotX: 0.3, hint: 'Drag to turn · lit stations are the work the browser must redo' });
    host.appendChild(out);
    if (!S) return;
    var meshes = stages.map(function (st, i) {
      var x = -6 + i * 3;
      var m = S.box(2, 1.2, 1.6, 0xd9dbe6); m.position.set(x, 0, 0);
      S.label(st.name, [x, -1.1, 0.9], 'small');
      if (i) S.arrow(V(S, x - 1.95, 0, 0), V(S, x - 1.05, 0, 0), 0x7d86ad);
      return m;
    });
    var run = 0;
    function show(key) {
      var my = ++run, c = changes[key];
      pick.querySelectorAll('button').forEach(function (b) { b.className = 'btn small' + (b.dataset.k === key ? ' primary' : ''); });
      meshes.forEach(function (m) { m.material.color.setHex(0xd9dbe6); m.scale.y = 1; });
      out.className = 'w-msg';
      out.textContent = c.label;
      var i = 0;
      (function step() {
        if (my !== run) return;
        if (i >= stages.length) { out.className = 'w-msg ' + (c.hits.length === 5 ? 'bad' : c.hits.length === 3 ? 'ok' : ''); out.textContent = c.label + ': ' + c.note; return; }
        var hit = c.hits.indexOf(i) !== -1;
        if (hit) { meshes[i].material.color.setHex(stages[i].color); meshes[i].scale.y = 1.5; }
        i++;
        setTimeout(step, 280);
      })();
    }
    Object.keys(changes).forEach(function (k) { var b = btn(changes[k].label, function () { show(k); }); b.dataset.k = k; pick.appendChild(b); });
    show('width');
  });

  /* ---- 10.6 the critical rendering path, from bytes to pixels ---- */
  reg('critical-path-3d', function (host) {
    var steps = [
      { t: 'The browser receives HTML and CSS text.', show: ['html', 'css'] },
      { t: 'The HTML is parsed into the DOM tree, the CSS into the CSSOM.', show: ['html', 'css', 'dom', 'cssom'] },
      { t: 'They combine into the render tree: only visible nodes, with their styles. (display:none and <head> are left out.)', show: ['dom', 'cssom', 'render'] },
      { t: 'Layout works out the size and position of every box.', show: ['render', 'layout'] },
      { t: 'Paint fills in pixels; composite stacks the layers on screen. The page appears!', show: ['layout', 'paint'] }
    ];
    var at = 0;
    var out = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [btn('◀ Back', function () { if (at > 0) { at--; draw(); } }), btn('Next ▶', function () { if (at < steps.length - 1) { at++; draw(); } }, true), resetBtn(function () { at = 0; draw(); })]));
    var S = scene3d(host, { distance: 20, lookY: 0.8, rotX: 0.25, hint: 'Drag to turn' });
    host.appendChild(out);
    if (!S) return;
    function tree(ox, oy, color, labels, dim) {
      var pts = [[0, 1.5], [-1.4, 0.3], [1.4, 0.3], [-2, -0.9], [-0.8, -0.9], [1.4, -0.9]];
      var parent = [-1, 0, 0, 1, 1, 2];
      pts.forEach(function (p, i) {
        if (dim && dim.indexOf(i) !== -1) return;
        var m = S.box(0.8, 0.4, 0.4, color); m.position.set(ox + p[0], oy + p[1], 0);
        if (labels[i]) S.label(labels[i], [ox + p[0], oy + p[1], 0.3], 'small');
        if (parent[i] >= 0 && !(dim && dim.indexOf(parent[i]) !== -1)) S.line([[ox + pts[parent[i]][0], oy + pts[parent[i]][1] - 0.2, 0], [ox + p[0], oy + p[1] + 0.2, 0]], 0x9aa3c7);
      });
    }
    function draw() {
      var st = steps[at], on = function (k) { return st.show.indexOf(k) !== -1; };
      S.clear();
      if (on('html')) { var h = S.box(2.2, 2.6, 0.15, 0xffffff); h.position.set(-7, 2, 0); S.label('index.html', [-7, 3.6, 0], 'small'); S.label('<h1>Hi</h1>', [-7, 2, 0.2], 'small'); }
      if (on('css')) { var c = S.box(2.2, 2.6, 0.15, 0xffffff); c.position.set(-7, -1.6, 0); S.label('style.css', [-7, 0, 0], 'small'); S.label('h1 {color: …}', [-7, -1.6, 0.2], 'small'); }
      if (on('dom')) { tree(-2.5, 2.4, 0x8f87ff, ['html', 'head', 'body', 'title', '', 'h1']); S.label('DOM', [-4.6, 3.9, 0], 'small'); }
      if (on('cssom')) { tree(-2.5, -2.2, 0xe08a3c, ['rules', 'body', 'h1', '', '', 'p']); S.label('CSSOM', [-4.6, -0.7, 0], 'small'); }
      if (on('render')) { tree(3, 0.2, 0x4fb38a, ['body', '', 'h1', '', '', 'text'], [1, 3, 4]); S.label('render tree', [3, 2.3, 0], 'small'); }
      if (on('layout')) {
        var frame = S.box(3.4, 3, 0.1, 0xf1f2f7); frame.position.set(7.2, 0.4, -0.1);
        [[7.2, 1.4, 3, 0.6], [7.2, 0.3, 3, 1.2], [6.5, -0.7, 1.6, 0.5]].forEach(function (r) { var m = S.box(r[2], r[3], 0.12, on('paint') ? 0x4f46e5 : 0xffffff); m.position.set(r[0], r[1], 0); if (!on('paint')) { m.material.transparent = true; m.material.opacity = 0.6; } });
        S.label(on('paint') ? 'painted pixels' : 'layout boxes', [7.2, 2.3, 0], 'small');
      }
      if (on('html') && on('dom')) S.arrow(V(S, -5.7, 0.2, 0), V(S, -4.8, 0.2, 0), 0x7d86ad);
      if (on('dom') && on('render')) S.arrow(V(S, -0.3, 0.2, 0), V(S, 1.3, 0.2, 0), 0x7d86ad);
      if (on('render') && on('layout')) S.arrow(V(S, 4.6, 0.2, 0), V(S, 5.4, 0.2, 0), 0x7d86ad);
      out.textContent = 'Step ' + (at + 1) + '/' + steps.length + ': ' + st.t;
    }
    draw();
  });

  /* ---- 10.8 security: origins, cookies and a forged request ---- */
  reg('same-origin-3d', function (host) {
    var sameSite = 'None', busy = false;
    var out = el('div', { class: 'w-out' });
    var pick = el('select', { class: 'w-input', style: 'min-width:0;flex:0 0 auto', 'aria-label': 'SameSite' }, ['None', 'Lax', 'Strict'].map(function (v) { return el('option', { value: v, text: 'session cookie: SameSite=' + v }); }));
    pick.addEventListener('change', function () { sameSite = pick.value; });
    host.appendChild(el('div', { class: 'w-row' }, [
      pick,
      btn('Visit bank.com yourself', function () { go('self'); }),
      btn('evil.com sends POST /transfer', function () { go('csrf'); }, true),
      btn('evil.com tries to READ your account', function () { go('read'); })
    ]));
    var S = scene3d(host, { distance: 16, lookY: 1, rotX: 0.3, hint: 'Drag to turn' });
    host.appendChild(out);
    if (!S) return;
    function house(x, color, name) {
      var b = S.box(2.6, 1.8, 2, color); b.position.set(x, 0, 0);
      var r = new S.THREE.Mesh(new S.THREE.ConeGeometry(2, 1.1, 4), new S.THREE.MeshStandardMaterial({ color: 0x3a3f8f })); r.position.set(x, 1.45, 0); r.rotation.y = Math.PI / 4; S.root.add(r);
      S.label(name, [x, -1.3, 1.1], 'small');
    }
    house(-5, 0xc7cbf3, 'bank.com (server)');
    house(5, 0xf3b7b0, 'evil.com page');
    var you = S.box(1.6, 1.1, 1, 0xd9dbe6); you.position.set(0, 3.2, 0); S.label('your browser', [0, 4.1, 0], 'small');
    var cookie = S.sphere(0.25, GOLD); cookie.position.set(0.9, 3.2, 0.6); S.label('cookie', [1.4, 3.6, 0.6], 'small');
    var packet = S.box(0.7, 0.45, 0.45, 0x5aa9e6); packet.visible = false;
    function go(kind) {
      if (busy) return;
      busy = true;
      var from = kind === 'self' ? [0, 3.2] : [5, 1.6];
      packet.visible = true; packet.material.color.setHex(0x5aa9e6);
      packet.position.set(from[0], from[1], 0);
      var withCookie = kind === 'self' || (kind === 'csrf' && sameSite === 'None') || (kind === 'read' && sameSite === 'None');
      cookie.visible = true;
      S.moveTo(packet, 0, 2.6, 0, 500).then(function () {
        if (withCookie) cookie.position.set(0, 2.9, 0.4);
        return S.moveTo(packet, -5, 0.6, 0, 700);
      }).then(function () {
        if (kind === 'self') { out.textContent = 'You are on bank.com, so the browser sends the cookie with every SameSite setting. The bank sees a logged-in request. ✓'; }
        else if (kind === 'csrf') {
          if (withCookie) { packet.material.color.setHex(BAD); out.textContent = 'SameSite=None: the browser attaches bank.com\'s cookie even though evil.com started the request. The bank thinks YOU asked for the transfer. This is CSRF.'; }
          else { packet.material.color.setHex(OK); out.textContent = 'SameSite=' + sameSite + ': a cross-site POST goes WITHOUT the cookie, so the bank sees an anonymous request and refuses it. CSRF blocked. (Lax still sends cookies when you click a normal link to the bank.)'; }
        } else {
          return S.moveTo(packet, 5, 1.6, 0, 700).then(function () {
            packet.material.color.setHex(OK);
            out.textContent = 'The request may reach the bank, but the SAME-ORIGIN POLICY stops evil.com\'s script from reading the response, unless bank.com sends CORS headers allowing evil.com. CORS relaxes this rule; it does not add protection.';
          });
        }
      }).then(function () {
        setTimeout(function () { packet.visible = false; cookie.position.set(0.9, 3.2, 0.6); busy = false; }, 900);
      });
    }
    out.textContent = 'You are logged in to bank.com, so your browser holds its session cookie. Now you visit evil.com in another tab...';
  });

  /* ---- 11.1 the testing pyramid ---- */
  reg('test-pyramid-3d', function (host) {
    var layers = [
      { name: 'unit tests', n: 'hundreds', speed: 'milliseconds each', what: 'one function at a time, no network or browser', color: 0x4fb38a, w: 6, y: 0 },
      { name: 'integration tests', n: 'dozens', speed: 'seconds', what: 'several parts together: a route plus its database, a component plus its store', color: 0x5aa9e6, w: 4.2, y: 1.3 },
      { name: 'end-to-end tests', n: 'a handful', speed: 'seconds to minutes', what: 'a real browser clicking through the whole app like a user', color: 0xe08a3c, w: 2.4, y: 2.6 }
    ];
    var out = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 1.4, rotX: 0.35, hint: 'Drag to turn · wider layer = more tests' });
    host.appendChild(out);
    if (!S) return;
    var meshes = layers.map(function (l) {
      var m = S.box(l.w, 1.1, l.w * 0.8, l.color); m.position.set(0, l.y, 0);
      S.label(l.name, [l.w / 2 + 1.4, l.y, 0], 'small');
      return m;
    });
    function pick(i) {
      meshes.forEach(function (m, j) { m.material.color.setHex(j === i ? INK : layers[j].color); m.scale.set(1, j === i ? 1.25 : 1, 1); });
      var l = layers[i];
      out.textContent = l.name.toUpperCase() + ': ' + l.n + ', ' + l.speed + '.\nThey test ' + l.what + '.\n' + (i === 0 ? 'Fast and precise: when one fails you know exactly where the bug is.' : i === 1 ? 'Catch bugs in how parts fit together that unit tests miss.' : 'Most realistic, but slowest and most fragile, so keep them for the critical paths (sign up, checkout).');
    }
    layers.forEach(function (l, i) { row.appendChild(btn(l.name, function () { pick(i); }, i === 0)); });
    pick(0);
  });

  /* ---- 11.3 node_modules: a dependency tree with shared packages ---- */
  reg('dep-tree-3d', function (host) {
    var out = el('div', { class: 'w-out' });
    var S = scene3d(host, { distance: 17, lookY: 0.6, rotX: 0.3, hint: 'Drag to turn · gold = installed once and shared' });
    host.appendChild(out);
    if (!S) return;
    var nodes = {
      'my-app': [0, 3.4, 0, 0x3a3f8f], express: [-4, 1.6, 0, 0x8f87ff], vitest: [4, 1.6, 0, 0x8f87ff],
      'body-parser': [-5.5, -0.4, 0.6, 0xc7cbf3], debug: [-2.5, -0.4, -0.6, GOLD], vite: [4, -0.4, 0.4, 0xc7cbf3], 'chai': [6.2, -0.4, -0.5, 0xc7cbf3],
      ms: [-2.5, -2.3, 0, GOLD], esbuild: [3, -2.3, 0.6, 0xc7cbf3], rollup: [5.2, -2.3, -0.4, 0xc7cbf3]
    };
    var edges = [['my-app', 'express'], ['my-app', 'vitest'], ['express', 'body-parser'], ['express', 'debug'], ['body-parser', 'debug'], ['vitest', 'vite'], ['vitest', 'chai'], ['vitest', 'debug'], ['debug', 'ms'], ['vite', 'esbuild'], ['vite', 'rollup']];
    Object.keys(nodes).forEach(function (k) {
      var n = nodes[k];
      var m = k === 'my-app' ? S.box(2, 0.8, 1, n[3]) : S.sphere(0.42, n[3]);
      m.position.set(n[0], n[1], n[2]);
      S.label(k, [n[0], n[1] - 0.75, n[2]], 'small');
    });
    edges.forEach(function (e) { var a = nodes[e[0]], b = nodes[e[1]]; S.line([[a[0], a[1] - 0.4, a[2]], [b[0], b[1] + 0.4, b[2]]], 0x9aa3c7); });
    out.textContent = 'package.json lists just 2 packages (express and vitest), but each has its own dependencies. npm installs the whole tree into node_modules.\n"debug" is needed by three packages, yet npm installs it once and shares it, as long as their version ranges agree. package-lock.json records the exact version of every one of these.';
  });

  /* ---- 11.4 a bundler: module graph → tree shaking → one bundle ---- */
  reg('bundler-3d', function (host) {
    var mods = [
      { name: 'main.js', pos: [-5, 2, 0], deps: [1, 2], exports: [] },
      { name: 'cart.js', pos: [-1.5, 3.2, 0.8], deps: [3], exports: [['addItem', true], ['clearCart', false]] },
      { name: 'ui.js', pos: [-1.5, 0.5, -0.8], deps: [3], exports: [['render', true], ['modal', false]] },
      { name: 'utils.js', pos: [2, 2, 0], deps: [], exports: [['formatPrice', true], ['debounce', true], ['deepClone', false]] }
    ];
    var stage = 0, busy = false;
    var out = el('div', { class: 'w-out' });
    var nextBtn = btn('Next step ▶', step, true);
    host.appendChild(el('div', { class: 'w-row' }, [nextBtn, resetBtn(function () { stage = 0; draw(); })]));
    var S = scene3d(host, { distance: 17, lookY: 1, rotX: 0.3, hint: 'Drag to turn · small balls are exports' });
    host.appendChild(out);
    if (!S) return;
    var texts = [
      'Your source: four modules. main.js imports cart.js and ui.js, which both import utils.js.',
      'Step 1, the module graph: starting at the entry (main.js), follow every import. Exports that no module imports are marked red.',
      'Step 2, tree shaking: the unused exports (clearCart, modal, deepClone) are dropped from the output.',
      'Step 3, bundle: modules are written into one file, dependencies first (utils → cart → ui → main), then minified. One request instead of four.'
    ];
    function draw() {
      S.clear();
      var meshes = [];
      mods.forEach(function (m, i) {
        var cube = S.box(1.8, 1.2, 1.2, i === 0 ? 0x3a3f8f : 0x8f87ff);
        cube.position.set(m.pos[0], m.pos[1], m.pos[2]);
        meshes.push(cube);
        S.label(m.name, [m.pos[0], m.pos[1] + 1, m.pos[2]], 'small');
        m.exports.forEach(function (e, j) {
          if (stage >= 2 && !e[1]) return;
          var ball = S.sphere(0.2, stage >= 2 ? OK : stage === 1 && !e[1] ? BAD : stage === 1 ? OK : 0xc7cbf3);
          ball.position.set(m.pos[0] - 0.6 + j * 0.6, m.pos[1] - 0.85, m.pos[2] + 0.5);
          if (stage === 1 && !e[1]) S.label(e[0] + ' (unused)', [m.pos[0] - 0.6 + j * 0.6, m.pos[1] - 1.35, m.pos[2] + 0.5], 'small');
        });
        if (stage >= 1) m.deps.forEach(function (d) {
          var a = V(S, m.pos[0], m.pos[1], m.pos[2]), b = V(S, mods[d].pos[0], mods[d].pos[1], mods[d].pos[2]);
          var dir = b.clone().sub(a).normalize();
          S.arrow(a.clone().add(dir.clone().multiplyScalar(1.1)), b.clone().sub(dir.clone().multiplyScalar(1.1)), 0x7d86ad);
        });
      });
      if (stage >= 3) {
        var bundle = S.box(1.8, 5.2, 1.6, 0xd9dbe6, 0.35); bundle.position.set(6, 1.2, 0);
        S.label('bundle.3f9a1c.js', [6, 4.3, 0], 'small');
        var order = [3, 1, 2, 0];
        busy = true;
        order.forEach(function (idx, k) {
          setTimeout(function () {
            S.moveTo(meshes[idx], 6, -0.8 + k * 1.3, 0, 600).then(function () { meshes[idx].scale.set(0.8, 0.9, 0.8); if (k === order.length - 1) busy = false; });
          }, k * 450);
        });
      }
      out.textContent = texts[stage];
      nextBtn.disabled = stage >= texts.length - 1;
    }
    function step() { if (busy || stage >= texts.length - 1) return; stage++; draw(); }
    draw();
  });
})();
