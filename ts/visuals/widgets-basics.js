/* TypeScript course, Chapter 1 widgets: the compiler lab, inference, the type universe (3D), structural typing (3D) */
(function () {
  'use strict';

  /* ---- 1.1 TypeScript in, JavaScript out ---- */
  reg('compile-lab-start', function (host) {
    compileLab(host, { code: [
      'interface Planet {',
      '  name: string;',
      '  moons: number;',
      '}',
      '',
      'const earth: Planet = { name: "Earth", moons: 1 };',
      '',
      'function describe(p: Planet): string {',
      '  return p.name + " has " + p.moons + " moon(s)";',
      '}',
      '',
      'console.log(describe(earth));'
    ].join('\n') });
  });

  /* ---- 1.2 sort values by type ---- */
  reg('primitive-sorter', function (host) {
    tsSorter(host, {
      help: 'What type does each value have? Drag it into the right box (or click it, then a box).',
      buckets: [
        { id: 'string', title: '<code>string</code>' },
        { id: 'number', title: '<code>number</code>' },
        { id: 'boolean', title: '<code>boolean</code>' },
        { id: 'bigint', title: '<code>bigint</code>' },
        { id: 'nothing', title: '<code>null</code> / <code>undefined</code>' }
      ],
      items: [
        { label: '"42"', bucket: 'string', why: 'The quotes make it text.' },
        { label: '`hi ${name}`', bucket: 'string', why: 'A template literal is a string.' },
        { label: '3.14', bucket: 'number' },
        { label: '-0', bucket: 'number' },
        { label: 'NaN', bucket: 'number', why: 'NaN ("not a number") is, funnily enough, a number.' },
        { label: 'false', bucket: 'boolean' },
        { label: '10 > 3', bucket: 'boolean', why: 'A comparison gives true or false.' },
        { label: '99n', bucket: 'bigint', why: 'The n at the end makes a bigint.' },
        { label: 'null', bucket: 'nothing' },
        { label: 'undefined', bucket: 'nothing' }
      ]
    });
  });

  /* ---- 1.2 what does TypeScript infer? ---- */
  reg('inference-lab', function (host) {
    typeLab(host, {
      code: 'const planet = "Mars";\nlet moon = "Phobos";\nconst moons = 2;\nlet answer = 6 * 7;\nconst ready = moons > 1;\nlet maybe: string | null = null;',
      note: 'Change const to let (or back) and watch the types change.',
      presets: [
        { label: 'const vs let', code: 'const a = "hi";\nlet b = "hi";\nconst c = 42;\nlet d = 42;\nconst e = true;\nlet f = true;' },
        { label: 'expressions', code: 'const sum = 1 + 2;\nconst text = "n=" + 5;\nconst big = 2n ** 64n;\nconst parts = "a,b".split(",");\nconst len = parts.length;' },
        { label: 'conversions', code: 'const n = Number("42");\nconst s = String(42);\nconst b = Boolean("yes");\nconst fixed = (3.14159).toFixed(2);' }
      ]
    });
  });

  /* ---- 1.3 the type universe, in 3D ---- */
  reg('type-universe-3d', function (host) {
    // every type: its parent set, where it floats, and how big it is
    var T = {
      'unknown': { parent: null, pos: [0, 0, 0], r: 6.2, color: 0x8f87ff, op: 0.08 },
      'string': { parent: 'unknown', pos: [-3.1, 1.7, 0], r: 1.9, color: 0x22a06b, op: 0.22 },
      'number': { parent: 'unknown', pos: [2.9, 1.7, 0], r: 1.9, color: 0x3178c6, op: 0.22 },
      'boolean': { parent: 'unknown', pos: [-2.7, -2.6, 0.4], r: 1.4, color: 0xd97706, op: 0.22 },
      'object': { parent: 'unknown', pos: [2.7, -2.6, 0], r: 1.6, color: 0xc026d3, op: 0.2 },
      'null': { parent: 'unknown', pos: [-0.4, -3.6, 2.6], r: 0.5, color: 0x64748b, op: 0.6 },
      'undefined': { parent: 'unknown', pos: [0, 3.7, 0.4], r: 0.5, color: 0x94a3b8, op: 0.6 },
      '"hi"': { parent: 'string', pos: [-3.7, 2.1, 0.6], r: 0.4, color: 0x16a34a, op: 0.9 },
      '"Mars"': { parent: 'string', pos: [-2.5, 1.2, 0.5], r: 0.4, color: 0x16a34a, op: 0.9 },
      '42': { parent: 'number', pos: [2.3, 2.1, 0.6], r: 0.4, color: 0x2563eb, op: 0.9 },
      '3.14': { parent: 'number', pos: [3.4, 1.2, 0.5], r: 0.4, color: 0x2563eb, op: 0.9 },
      'true': { parent: 'boolean', pos: [-3.3, -2.3, 0.9], r: 0.35, color: 0xb45309, op: 0.9 },
      'false': { parent: 'boolean', pos: [-2.1, -2.7, 0.9], r: 0.35, color: 0xb45309, op: 0.9 },
      '{ name: string }': { parent: 'object', pos: [2.9, -2.9, 0.6], r: 0.6, color: 0xa21caf, op: 0.5 },
      'never': { parent: null, pos: [0, 0.2, 0], r: 0.14, color: 0x111827, op: 1 }
    };
    var names = Object.keys(T);
    function ancestors(n) { var out = []; while (n) { out.push(n); n = T[n].parent; } return out; }
    function assignable(from, to) {
      if (from === 'never') return true;
      if (to === 'never') return false;
      return ancestors(from).indexOf(to) !== -1;
    }

    var fromSel = el('select', { class: 'w-select' }), toSel = el('select', { class: 'w-select' });
    names.forEach(function (n) {
      fromSel.appendChild(el('option', { value: n, text: n }));
      toSel.appendChild(el('option', { value: n, text: n }));
    });
    fromSel.value = '"hi"'; toSel.value = 'string';
    var btn = el('button', { class: 'btn small primary', type: 'button', text: 'Can I assign it?' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'a value of type' }), fromSel, el('span', { class: 'w-label', text: '→ a variable of type' }), toSel, btn]));
    var S = scene3d(host, { distance: 19, lookY: 0, hint: 'Drag to turn · bigger bubbles hold more values · never is the tiny black dot' });
    host.appendChild(msg);
    var code = el('pre', { class: 'w-code' });
    host.appendChild(code);
    if (!S) return;

    var meshes = {};
    names.forEach(function (n) {
      var t = T[n];
      var m = S.sphere(t.r, t.color);
      m.material.transparent = t.op < 1;
      m.material.opacity = t.op;
      m.material.depthWrite = t.op >= 0.5;
      m.position.set(t.pos[0], t.pos[1], t.pos[2]);
      m.userData.baseOp = t.op;
      meshes[n] = m;
      // big sets get a label on top; small ones (values inside a set) underneath
      var lift = n === 'unknown' ? t.r * 0.97 : t.r > 1 ? t.r * 0.8 : -(t.r + 0.32);
      if (n === 'never') lift = 0.45;
      S.label(n, [t.pos[0], t.pos[1] + lift, t.pos[2]], t.r > 1 || n === 'never' ? 'accent' : 'small');
    });

    function reset() {
      names.forEach(function (n) {
        var m = meshes[n];
        m.material.opacity = m.userData.baseOp;
        m.material.emissive && m.material.emissive.setHex(0x000000);
        m.scale.set(1, 1, 1);
      });
    }
    function check() {
      reset();
      var a = fromSel.value, b = toSel.value, ok = assignable(a, b);
      meshes[b].material.opacity = Math.max(0.35, meshes[b].userData.baseOp);
      meshes[b].material.emissive.setHex(ok ? 0x0b5d3b : 0x7f1d1d);
      var m = meshes[a];
      m.material.emissive.setHex(0x3a3f8f);
      S.tween(700, function (t) { var s = 1 + Math.sin(t * Math.PI) * 0.6; m.scale.set(s, s, s); });
      msg.className = 'w-msg ' + (ok ? 'ok' : 'bad');
      if (a === b) msg.textContent = '✓ Yes: every type fits itself.';
      else if (a === 'never') msg.textContent = '✓ Yes: never is the empty set, and the empty set is inside every set.';
      else if (b === 'never') msg.textContent = '✕ No: never is empty, so no value can ever be put in it.';
      else if (b === 'unknown') msg.textContent = '✓ Yes: unknown is the set of all values (the top type).';
      else msg.textContent = ok ? '✓ Yes: the ' + a + ' bubble is inside the ' + b + ' bubble.' : '✕ No: the ' + a + ' bubble is not inside the ' + b + ' bubble.';
      code.textContent = 'declare const value: ' + a + ';\nconst target: ' + b + ' = value;   // ' + (ok ? 'OK' : 'type error');
    }
    btn.addEventListener('click', check);
    fromSel.addEventListener('change', check);
    toSel.addEventListener('change', check);
    check();
  });

  regCards('any-unknown-cards', [
    { code: 'let a: any = 5;\na.launch();', ok: true, why: 'any switches checking off: TypeScript accepts it (and it crashes at run time).' },
    { code: 'let u: unknown = 5;\nu.toFixed();', ok: false, why: 'unknown must be narrowed before you use it.' },
    { code: 'let u: unknown = 5;\nif (typeof u === "number") u.toFixed();', ok: true, why: 'Inside the typeof check, u is a number.' },
    { code: 'let u: unknown = "hi";\nconst s: string = u;', ok: false, why: 'unknown cannot be assigned to a narrower type without checking.' },
    { code: 'let a: any = "hi";\nconst n: number = a;', ok: true, why: 'any can go anywhere. That is exactly why it is dangerous.' },
    { code: 'const x: unknown = { any: "thing" };', ok: true, why: 'Every value can be put INTO unknown.' }
  ]);

  /* ---- 1.4 array methods and their types ---- */
  reg('array-types-lab', function (host) {
    typeLab(host, {
      code: 'const words = ["tree", "sky", "river"];\nconst lengths = words.map((w) => w.length);\nconst long = words.filter((w) => w.length > 3);\nconst first = words.find((w) => w.startsWith("s"));\nconst total = lengths.reduce((a, b) => a + b, 0);\nconst pair: [string, number] = ["sky", 3];\nconst wide = ["sky", 3];',
      note: 'Look at first (it may be undefined), and compare pair (a tuple) with wide (an array).',
      presets: [
        { label: 'tuples', code: 'const point: [number, number] = [3, 4];\nconst [x, y] = point;\nconst named: [x: number, y: number, z?: number] = [1, 2];\nconst rest: [string, ...number[]] = ["a", 1, 2];\nconst frozen = [1, 2] as const;' },
        { label: 'readonly', code: 'const nums: readonly number[] = [3, 1, 2];\nconst sorted = nums.toSorted((a, b) => a - b);\nconst copy = [...nums];\nconst last = nums.at(-1);' }
      ]
    });
  });

  /* ---- 1.5 overloads and optional parameters ---- */
  regCards('fn-cards', [
    { code: 'function f(a: number, b?: number) {\n  return a + (b ?? 0);\n}\nf(1);', ok: true, why: 'b is optional, so one argument is enough.' },
    { code: 'function f(a?: number, b: number) {\n  return b;\n}', ok: false, why: 'A required parameter cannot follow an optional one.' },
    { code: 'function f(a: number, b?: number) {\n  return a + b;\n}', ok: false, why: 'b might be undefined; number + undefined is not allowed.' },
    { code: 'const add: (a: number, b: number) => number =\n  (x, y) => x + y;', ok: true, why: 'Parameter names do not have to match; x and y get their types from the context.' },
    { code: 'function sum(...nums: number[]) {\n  return nums.length;\n}\nsum();', ok: true, why: 'A rest parameter can be empty.' },
    { code: 'const cb: () => void = () => 42;', ok: true, why: 'A void callback may return something; the value is just ignored.' }
  ]);

  /* ---- 1.6 structural typing: does the object fit the shape? (3D) ---- */
  reg('shape-fit-3d', function (host) {
    var NEED = [{ name: 'name', type: 'string' }, { name: 'age', type: 'number' }];
    var OBJECTS = [
      { label: '{ name: "Ada", age: 36 }', props: [['name', 'string'], ['age', 'number']] },
      { label: '{ name: "R2", age: 40, model: "astro" }', props: [['name', 'string'], ['age', 'number'], ['model', 'string']] },
      { label: '{ name: "Bo" }', props: [['name', 'string']] },
      { label: '{ name: "Cy", age: "old" }', props: [['name', 'string'], ['age', 'string']] },
      { label: '{ title: "Dr", age: 50, id: true }', props: [['title', 'string'], ['age', 'number'], ['id', 'boolean']] }
    ];
    var row = el('div', { class: 'w-row' });
    host.appendChild(el('p', { class: 'w-note', html: 'The board is the type <code>{ name: string; age: number }</code>. Each socket needs a peg with the right name <b>and</b> the right shape (a square peg is a string, a round peg a number, a cone a boolean). Pick an object and lower it onto the board.' }));
    host.appendChild(row);
    var S = scene3d(host, { distance: 12, lookY: 0.9, rotX: 0.3, hint: 'Drag to turn · square = string, round = number, cone = boolean' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    if (!S) return;
    var THREE = S.THREE;
    var COLORS = { string: 0x22a06b, number: 0x3178c6, boolean: 0xd97706 };
    var SPOT = { name: -1.6, age: 1.6 };
    var EXTRA = [0, -3.2, 3.2];

    var board = S.box(8.4, 0.5, 3.2, 0xe6e8f5);
    board.position.set(0, 0, 0);
    var sockets = {};
    NEED.forEach(function (n) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 12, 32), S.mat(0x8a91a8).clone());
      ring.rotation.x = Math.PI / 2;
      ring.position.set(SPOT[n.name], 0.3, 0);
      S.root.add(ring);
      sockets[n.name] = ring;
      S.label(n.name + ': ' + n.type, [SPOT[n.name], -0.2, 1.9], 'small');
    });

    var block = null, run = 0;
    function peg(type) {
      var g = type === 'string' ? new THREE.BoxGeometry(0.75, 0.9, 0.75)
        : type === 'number' ? new THREE.CylinderGeometry(0.42, 0.42, 0.9, 24)
          : new THREE.ConeGeometry(0.45, 0.9, 24);
      return new THREE.Mesh(g, S.mat(COLORS[type]).clone());
    }
    function drop(obj) {
      var my = ++run;
      if (block) { S.root.remove(block.group); block.labels.forEach(function (L) { L.remove(); }); }
      Object.keys(sockets).forEach(function (k) { sockets[k].material.color.setHex(0x8a91a8); });
      var group = new THREE.Group();
      var top = new THREE.Mesh(new THREE.BoxGeometry(8, 0.3, 2.6), S.mat(0x8f87ff, 0.28).clone());
      top.material.depthWrite = false;
      group.add(top);
      var labels = [], extra = 0;
      obj.props.forEach(function (p) {
        var x = SPOT[p[0]] != null ? SPOT[p[0]] : EXTRA[extra++];
        var m = peg(p[1]);
        m.position.set(x, -0.65, 0);
        if (p[1] === 'boolean') m.rotation.z = Math.PI;
        group.add(m);
        var L = S.label(p[0], [0, 0, 0], 'small');
        L.follow = m; L.offset = new THREE.Vector3(0, 1.3, 0);
        labels.push(L);
      });
      group.position.set(0, 4.5, 0);
      S.root.add(group);
      block = { group: group, labels: labels };
      msg.className = 'w-msg';
      msg.textContent = 'Lowering ' + obj.label + ' …';
      S.moveTo(group, 0, 1.6, 0, 900).then(function () {
        if (my !== run) return;
        var problems = [];
        NEED.forEach(function (n) {
          var has = obj.props.filter(function (p) { return p[0] === n.name; })[0];
          var good = has && has[1] === n.type;
          sockets[n.name].material.color.setHex(good ? 0x16a34a : 0xdc2626);
          if (!has) problems.push('it has no ' + n.name + ' property');
          else if (!good) problems.push(n.name + ' is a ' + has[1] + ', not a ' + n.type);
        });
        var extras = obj.props.filter(function (p) { return SPOT[p[0]] == null; }).map(function (p) { return p[0]; });
        if (!problems.length) {
          msg.className = 'w-msg ok';
          msg.textContent = '✓ It fits' + (extras.length ? '. The extra ' + (extras.length > 1 ? 'properties ' : 'property ') + extras.join(', ') + ' just come' + (extras.length > 1 ? '' : 's') + ' along for the ride: extra properties are fine.' : '.');
        } else {
          msg.className = 'w-msg bad';
          msg.textContent = '✕ It does not fit: ' + problems.join(', and ') + '.';
          S.moveTo(group, 0, 3.2, 0, 500);
        }
      });
    }
    OBJECTS.forEach(function (o) {
      row.appendChild(el('button', { class: 'btn small', type: 'button', text: o.label, onclick: function () { drop(o); } }));
    });
    drop(OBJECTS[1]);
  });

  regCards('excess-cards', [
    { code: 'type Opts = { color?: string };\nconst o: Opts = { colour: "red" };', ok: false, why: 'A fresh object literal with an unknown property: probably a typo.' },
    { code: 'type Opts = { color?: string };\nconst raw = { colour: "red" };\nconst o: Opts = raw;', ok: false, why: 'A special rule: when every property of a type is optional (a "weak type"), a value must share at least one property with it. raw has none in common with Opts, so even through a variable this is an error.' },
    { code: 'type P = { x: number };\nconst p: P = { x: 1, y: 2 };', ok: false, why: 'y is not in P, and this is a fresh literal.' },
    { code: 'type P = { x: number };\nconst q = { x: 1, y: 2 };\nconst p: P = q;', ok: true, why: 'q has an x number; the extra y is fine through a variable.' }
  ]);
})();
