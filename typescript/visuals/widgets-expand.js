/* TypeScript course: widgets for the expansion lessons */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }

  /* ---- 1.7 type inference: widening, best common type, context ---- */
  reg('inference-deep-lab', function (host) {
    typeLab(host, {
      code: 'const size = "large";\nlet size2 = "large";\nconst box = { size: "large", qty: 2 };\nconst frozen = { size: "large", qty: 2 } as const;\nconst mixed = [1, "two", true];\nconst pair = [1, "a"] as const;',
      note: 'Edit anything. Try removing as const, or changing const to let.',
      presets: [
        { label: 'widening', code: 'const a = 1;\nlet b = 1;\nconst o = { a: 1, b: "x" };\nconst arr = [1, 2];\nconst t = [1, 2] as const;' },
        { label: 'context', code: 'const prices = [9.99, 24.5];\nconst labels = prices.map((p) => "$" + p.toFixed(2));\nconst evens = prices.filter((p) => p > 10);\nconst total = prices.reduce((a, b) => a + b, 0);' },
        { label: 'returns', code: 'function parse(t: string) {\n  const n = Number(t);\n  return Number.isNaN(n) ? null : n;\n}\nconst r = parse("4");\nconst both = Math.random() > 0.5 ? "yes" : 0;' }
      ]
    });
  });

  /* ---- 1.8 structural typing: will it be assignable? ---- */
  regCards('assign-cards', [
    { code: 'interface A { x: number }\ninterface B { x: number }\nconst a: A = { x: 1 };\nconst b: B = a;', ok: true, why: 'Same shape, different names: structural typing says they are the same type.' },
    { code: 'interface P { x: number }\nconst p: P = { x: 1, y: 2 };', ok: false, why: 'A fresh object literal gets an excess property check: y is not in P.' },
    { code: 'interface P { x: number }\nconst raw = { x: 1, y: 2 };\nconst p: P = raw;', ok: true, why: 'Stored in a variable first, the object is not fresh, so only the shape matters, and it has x.' },
    { code: 'const cb: (a: string, b: number) => void = (a) => {};', ok: true, why: 'A function that ignores some arguments can stand in for one that is given more.' },
    { code: 'const cb: () => void = (a: string) => {};', ok: false, why: 'This function needs a string, but callers of () => void will not pass one.' },
    { code: 'class A { private id = 1 }\nclass B { private id = 1 }\nconst x: A = new B();', ok: false, why: 'Private members make classes nominal: only A (or a subclass) fits A.' },
    { code: 'const v: {} = "hello";', ok: true, why: '{} has no required properties, so every value except null and undefined fits.' }
  ]);

  /* ---- 2.7 advanced function types ---- */
  reg('fn-types-lab', function (host) {
    typeLab(host, {
      code: 'function pick(x: string): string;\nfunction pick(x: number): number;\nfunction pick(x: string | number) { return x; }\nconst a = pick("hi");\nconst b = pick(42);\ntype Maker = new (name: string) => { name: string };\nclass User { constructor(public name: string) {} }\nconst M: Maker = User;\nconst made = new M("Ada");',
      note: 'Hover-style types for overloads and construct signatures. Swap the overload order and see what changes.',
      presets: [
        { label: 'compose', code: 'function compose<A, B, C>(f: (a: A) => B, g: (b: B) => C) {\n  return (a: A) => g(f(a));\n}\nconst len = compose((s: string) => s.length, (n: number) => n > 3);\nconst back = compose(Number, String);' },
        { label: 'asserts', code: 'function assertNum(v: unknown): asserts v is number {\n  if (typeof v !== "number") throw new Error("no");\n}\nconst input: unknown = 5;\nconst before = input;\nassertNum(input);\nconst after = input;' },
        { label: 'callable', code: 'function tally() { tally.n++; return tally.n; }\ntally.n = 0;\nconst t = tally;\nconst count = tally.n;' }
      ]
    });
  });

  regCards('fn-advanced-cards', [
    { code: 'const f: () => void = () => 42;', ok: true, why: 'A void function type means the result is ignored, so returning 42 is allowed.' },
    { code: 'function f(): void { return 42; }', ok: false, why: 'A function declared with : void may not return a value.' },
    { code: 'function f(x: string): string;\nfunction f(x: number): number;\nfunction f(x: any) { return x; }\nf(true);', ok: false, why: 'No overload accepts a boolean; the implementation signature is not callable from outside.' },
    { code: 'abstract class Base {}\ntype Ctor = new () => Base;\nconst c: Ctor = Base;', ok: false, why: 'An abstract class cannot be constructed; it fits abstract new () => Base, not new () => Base.' },
    { code: 'class Dog { bark() {} }\nconst make: new () => Dog = Dog;\nnew make().bark();', ok: true, why: 'A class is a value with a construct signature.' },
    { code: 'type Fn = { (x: number): number; label: string };\nconst double: Fn = (x: number) => x * 2;', ok: false, why: 'The arrow function has no label property yet. Use Object.assign to add it.' }
  ]);

  /* ---- 3.5 mixins: stacking layers in 3D ---- */
  reg('mixin-stack-3d', function (host) {
    var LAYERS = [
      { name: 'Entity', adds: ['name'], color: 0x8a91a8, base: true },
      { name: 'Positioned', adds: ['x', 'y', 'moveBy()'], color: 0x3178c6 },
      { name: 'Healthy', adds: ['hp', 'hit()', 'alive()'], color: 0x22a06b },
      { name: 'Describable', adds: ['describe()'], color: 0xd97706, needs: ['name', 'x', 'y', 'hp'] }
    ];
    var on = { Entity: true, Positioned: true, Healthy: true, Describable: true };
    host.appendChild(el('p', { class: 'w-note', html: 'Each mixin is a layer: a new class that <code>extends</code> the one below. Switch layers on and off. <b>Describable</b> needs <code>name</code>, <code>x</code>, <code>y</code> and <code>hp</code> from the layers under it.' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 12, lookY: 1.4, rotX: 0.35, rotY: 0.5, hint: 'Drag to turn' });
    var code = el('pre', { class: 'w-code' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(code); host.appendChild(msg);
    var buttons = {};
    LAYERS.forEach(function (L) {
      if (L.base) return;
      buttons[L.name] = btn(L.name, function () { on[L.name] = !on[L.name]; draw(); });
      row.appendChild(buttons[L.name]);
    });
    var meshes = [], labels = [];
    function draw() {
      if (S) {
        meshes.forEach(function (m) { S.root.remove(m); });
        labels.forEach(function (l) { l.remove(); });
        meshes = []; labels = [];
      }
      var have = [], level = 0, expr = 'Entity', broken = null;
      LAYERS.forEach(function (L) {
        if (!on[L.name]) return;
        var missing = (L.needs || []).filter(function (n) { return have.indexOf(n) < 0; });
        var ok = missing.length === 0;
        if (!ok && !broken) broken = L.name + ' needs ' + missing.join(', ') + ', which the layers below do not have.';
        if (!L.base) expr = L.name + '(' + expr + ')';
        if (ok) have = have.concat(L.adds);
        if (S) {
          var slab = S.box(5 - level * 0.6, 0.7, 3 - level * 0.3, ok ? L.color : 0xd64545, ok ? 1 : 0.45);
          slab.position.set(0, 0.4 + level * 0.95, 0);
          meshes.push(slab);
          labels.push(S.label(L.name + ': ' + L.adds.join(', '), [3.4, 0.4 + level * 0.95, 0], 'small'));
        }
        level++;
      });
      Object.keys(buttons).forEach(function (k) { buttons[k].className = 'btn small' + (on[k] ? ' primary' : ''); });
      code.textContent = 'const Mixed = ' + expr + ';\n// instances have: ' + have.join(', ');
      msg.textContent = broken ? 'Type error: ' + broken : 'It type-checks. InstanceType<typeof Mixed> has ' + have.length + ' members.';
      msg.className = 'w-msg ' + (broken ? 'bad' : 'ok');
    }
    draw();
  });

  /* ---- 4.6 variance in 3D: which way does the arrow point? ---- */
  reg('variance-3d', function (host) {
    var KINDS = [
      { key: 'producer', label: 'Producer<T> = () => T', dir: 1, why: 'Covariant: it only gives out T. A producer of Dogs is a producer of Animals, so the arrow points the same way.' },
      { key: 'consumer', label: 'Consumer<T> = (v: T) => void', dir: -1, why: 'Contravariant: it only takes T in. Something that accepts any Animal can accept a Dog, so the arrow flips.' },
      { key: 'box', label: 'Box<T> = { get(): T; set(v: T) }', dir: 0, why: 'Invariant: it gives out and takes in T. Neither direction is safe, so there is no arrow.' },
      { key: 'array', label: 'T[] (TypeScript arrays)', dir: 1, unsound: true, why: 'Arrays can be pushed into, so they should be invariant, but TypeScript treats them as covariant for convenience. That is the famous hole.' }
    ];
    host.appendChild(el('p', { class: 'w-note', html: 'The left tower is the element types: <code>Dog</code> is under <code>Animal</code> because a Dog is an Animal (the arrow means "can be used as"). The right tower wraps each one. Pick a wrapper and see which way its arrow goes.' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 1.6, rotX: 0.28, rotY: 0.35, hint: 'Drag to turn' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var buttons = [];
    var dynamic = [], dynLabels = [];
    if (S) {
      var a = S.box(2.6, 0.9, 1.4, 0x8f87ff); a.position.set(-3, 3.2, 0);
      var d = S.box(2.6, 0.9, 1.4, 0x3178c6); d.position.set(-3, 0, 0);
      S.label('Animal', [-3, 4.2, 0]);
      S.label('Dog', [-3, -1, 0]);
      S.arrow([-3, 0.6, 0], [-3, 2.6, 0], 0x22a06b);
    }
    function pick(k) {
      buttons.forEach(function (b) { b.className = 'btn small' + (b._key === k.key ? ' primary' : ''); });
      msg.textContent = k.why;
      msg.className = 'w-msg ' + (k.unsound ? 'bad' : 'ok');
      if (!S) return;
      dynamic.forEach(function (m) { S.root.remove(m); });
      dynLabels.forEach(function (l) { l.remove(); });
      dynamic = []; dynLabels = [];
      var name = k.key === 'array' ? ['Animal[]', 'Dog[]'] : [k.label.split('<')[0] + '<Animal>', k.label.split('<')[0] + '<Dog>'];
      var top = S.box(3.2, 0.9, 1.4, 0xc9c5ff); top.position.set(3, 3.2, 0);
      var bot = S.box(3.2, 0.9, 1.4, 0x9cc3ef); bot.position.set(3, 0, 0);
      dynamic.push(top, bot);
      dynLabels.push(S.label(name[0], [3, 4.2, 0]), S.label(name[1], [3, -1, 0]));
      var color = k.unsound ? 0xd64545 : 0x22a06b;
      if (k.dir === 1) dynamic.push(S.arrow([3, 0.6, 0], [3, 2.6, 0], color));
      if (k.dir === -1) dynamic.push(S.arrow([3, 2.6, 0], [3, 0.6, 0], color));
      if (k.dir === 0) dynLabels.push(S.label('no arrow either way', [3, 1.6, 0], 'small'));
      if (k.unsound) dynLabels.push(S.label('allowed, but unsafe', [5.6, 1.6, 0], 'small'));
    }
    KINDS.forEach(function (k) {
      var b = btn(k.label, function () { pick(k); });
      b._key = k.key;
      buttons.push(b);
      row.appendChild(b);
    });
    pick(KINDS[0]);
  });

  /* ---- 4.7 steering inference lab ---- */
  reg('inference-steer-lab', function (host) {
    typeLab(host, {
      code: 'function first<T>(items: T[], fallback: T): T { return items[0] ?? fallback; }\nfunction safeFirst<T>(items: T[], fallback: NoInfer<T>): T { return items[0] ?? fallback; }\nconst sizes: ("s" | "m")[] = [];\nconst a = first(sizes, "m");\nconst b = safeFirst(sizes, "m");',
      note: 'Change "m" to "xl" in both calls. One widens T, the other reports an error.',
      presets: [
        { label: 'const T', code: 'function tuple<const T extends readonly unknown[]>(...xs: T) { return xs; }\nfunction plain<T extends unknown[]>(...xs: T) { return xs; }\nconst a = tuple(1, "a", true);\nconst b = plain(1, "a", true);\nconst c = [1, "a", true];' },
        { label: 'builder', code: 'class B<T extends object = {}> {\n  set<K extends string, V>(k: K, v: V): B<T & { [P in K]: V }> { return this as any; }\n  build(): T { return {} as T; }\n}\nconst step1 = new B().set("host", "x");\nconst step2 = step1.set("port", 80);\nconst done = step2.build();' },
        { label: 'defaults', code: 'function list<T = string>(x?: T): T[] { return x === undefined ? [] : [x]; }\nconst a = list();\nconst b = list(5);\nconst c = list<boolean>();' }
      ]
    });
  });

  /* ---- 5.7 variadic tuples lab ---- */
  reg('tuple-lab', function (host) {
    typeLab(host, {
      code: 'type Args = [id: number, name: string, admin: boolean];\ntype First = Args extends [infer H, ...unknown[]] ? H : never;\ntype Rest = Args extends [unknown, ...infer R] ? R : never;\ntype Joined = [...Args, ...[when: Date]];\ntype Count = Joined["length"];',
      note: 'Change Args and watch every derived type follow.',
      presets: [
        { label: 'concat', code: 'function concat<A extends unknown[], B extends unknown[]>(a: [...A], b: [...B]): [...A, ...B] {\n  return [...a, ...b];\n}\nconst x = concat([1, "a"], [true]);\nconst y = concat([], [1n]);' },
        { label: 'partial', code: 'function partial<A extends unknown[], B extends unknown[], R>(fn: (...args: [...A, ...B]) => R, ...first: A) {\n  return (...rest: B) => fn(...first, ...rest);\n}\nconst f = (a: number, b: string, c: boolean) => a + b + c;\nconst p1 = partial(f, 1);\nconst p2 = partial(f, 1, "x");' },
        { label: 'curry', code: 'type Curried<A extends unknown[], R> = A extends [infer F, ...infer Rest] ? (arg: F) => Curried<Rest, R> : R;\ndeclare function curry<A extends unknown[], R>(fn: (...a: A) => R): Curried<A, R>;\nconst c = curry((a: number, b: string) => a + b.length);\nconst step = c(1);' }
      ]
    });
  });


  /* ---- 6.6 concurrency lanes ---- */
  reg('concurrency-lanes', function (host) {
    var JOBS = [5, 3, 8, 2, 6, 4, 7, 3, 5, 2];
    var COLORS = ['#3178c6', '#22a06b', '#d97706', '#8f87ff', '#d64545'];
    host.appendChild(el('p', { class: 'w-note', html: 'Ten jobs of different lengths. <code>mapLimit</code> keeps at most <b>N</b> running: each lane is one worker that takes the next waiting job as soon as it is free. Change N and compare the total time with the peak load.' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var lanes = el('div', { style: 'display:flex;flex-direction:column;gap:6px;margin:10px 0' });
    host.appendChild(lanes);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var buttons = [];
    function draw(limit) {
      buttons.forEach(function (b) { b.className = 'btn small' + (b._n === limit ? ' primary' : ''); });
      lanes.innerHTML = '';
      var free = [];
      for (var i = 0; i < limit; i++) free.push({ t: 0, jobs: [] });
      JOBS.forEach(function (len, idx) {
        var lane = free.reduce(function (a, b) { return b.t < a.t ? b : a; });
        lane.jobs.push({ idx: idx, start: lane.t, len: len });
        lane.t += len;
      });
      var total = Math.max.apply(null, free.map(function (l) { return l.t; }));
      var scale = 100 / JOBS.reduce(function (a, b) { return a + b; }, 0);
      free.forEach(function (lane, li) {
        var bar = el('div', { style: 'position:relative;height:28px;background:var(--panel-2, #f1f2fa);border-radius:6px' });
        lane.jobs.forEach(function (j) {
          bar.appendChild(el('div', { text: '#' + (j.idx + 1), title: 'job ' + (j.idx + 1) + ': ' + j.len + ' units', style: 'position:absolute;top:2px;bottom:2px;left:' + (j.start * scale) + '%;width:calc(' + (j.len * scale) + '% - 2px);background:' + COLORS[j.idx % COLORS.length] + ';color:#fff;font-size:12px;border-radius:4px;display:flex;align-items:center;justify-content:center;overflow:hidden' }));
        });
        lanes.appendChild(el('div', { style: 'display:grid;grid-template-columns:70px 1fr;gap:8px;align-items:center' }, [el('span', { class: 'w-note', text: 'worker ' + (li + 1) }), bar]));
      });
      msg.textContent = 'N = ' + limit + ': finishes after ' + total + ' time units, with at most ' + limit + ' job' + (limit > 1 ? 's' : '') + ' running at once.' + (limit === 1 ? ' (one by one)' : limit >= 10 ? ' (same as Promise.all: everything at once)' : '');
      msg.className = 'w-msg ok';
    }
    [1, 2, 3, 5, 10].forEach(function (n) {
      var b = btn('N = ' + n, function () { draw(n); });
      b._n = n; buttons.push(b); row.appendChild(b);
    });
    draw(2);
  });

  /* ---- 5.8 declaration spaces in 3D ---- */
  reg('merge-3d', function (host) {
    var SPACES = [
      { key: 'value', label: 'Values (exist at run time)', color: 0x22a06b, y: 0 },
      { key: 'type', label: 'Types (only for the compiler)', color: 0x3178c6, y: 1.8 },
      { key: 'ns', label: 'Namespaces (containers of names)', color: 0xd97706, y: 3.6 }
    ];
    var DECLS = [
      { label: 'interface Box', has: ['type'], note: 'Only a type. Two interfaces with the same name merge.' },
      { label: 'type Box = ...', has: ['type'], note: 'Only a type, and it never merges: a second one is an error.' },
      { label: 'const box', has: ['value'], note: 'Only a value. It can share a name with a type.' },
      { label: 'function box()', has: ['value'], note: 'A value. A namespace with the same name can add properties to it.' },
      { label: 'class Box', has: ['value', 'type'], note: 'A value (the constructor) and a type (its instances).' },
      { label: 'enum Level', has: ['value', 'type'], note: 'A value (the object) and a type (the members). A namespace can add helpers.' },
      { label: 'namespace Box { code }', has: ['value', 'ns'], note: 'A namespace, and a value because it contains code.' },
      { label: 'class Color + namespace Color', has: ['value', 'type', 'ns'], note: 'Merged: one name in all three spaces. Color.red is a value, Color.Options a nested type.' }
    ];
    host.appendChild(el('p', { class: 'w-note', html: 'Every name lives in one or more of three spaces. Pick a declaration: the post shows the name, and each layer it reaches lights up.' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 1.8, rotX: 0.4, rotY: 0.6, hint: 'Drag to turn' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var planes = {}, post = null, postLabel = null;
    if (S) {
      SPACES.forEach(function (sp) {
        var p = S.box(7, 0.12, 4, sp.color, 0.18);
        p.position.set(0, sp.y, 0);
        planes[sp.key] = p;
        S.label(sp.label, [-3.6, sp.y + 0.3, 2.2], 'small');
      });
    }
    var buttons = [];
    function pick(d) {
      buttons.forEach(function (b) { b.className = 'btn small' + (b._d === d ? ' primary' : ''); });
      msg.textContent = d.note;
      msg.className = 'w-msg ok';
      if (!S) return;
      SPACES.forEach(function (sp) {
        var on = d.has.indexOf(sp.key) >= 0;
        planes[sp.key].material.opacity = on ? 0.75 : 0.12;
        planes[sp.key].material.transparent = true;
      });
      if (post) S.root.remove(post);
      if (postLabel) postLabel.remove();
      var top = Math.max.apply(null, d.has.map(function (k) { return SPACES.filter(function (s) { return s.key === k; })[0].y; }));
      post = S.box(0.35, top + 0.8, 0.35, 0x8f87ff);
      post.position.set(1.5, (top + 0.8) / 2 - 0.2, 0);
      postLabel = S.label(d.label, [1.5, top + 1.1, 0]);
    }
    DECLS.forEach(function (d) {
      var b = btn(d.label, function () { pick(d); });
      b._d = d; buttons.push(b); row.appendChild(b);
    });
    pick(DECLS[DECLS.length - 1]);
  });

  /* ---- 7.7 type tests: does this compile? ---- */
  regCards('type-test-cards', [
    { code: 'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\ntype Expect<T extends true> = T;\ntype T1 = Expect<Equal<string[], Array<string>>>;', ok: true, why: 'string[] and Array<string> are two spellings of the same type.' },
    { code: 'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\ntype Expect<T extends true> = T;\ntype T1 = Expect<Equal<{ a: 1 } & { b: 2 }, { a: 1; b: 2 }>>;', ok: false, why: 'Equal is very strict: an intersection is not identical to the flattened object type, even though they accept the same values.' },
    { code: 'function id<T>(x: T) { return x; }\n// @ts-expect-error\nid(1);', ok: false, why: 'id(1) has no error, so the @ts-expect-error itself is reported as unused. That is what makes it safe in tests.' },
    { code: 'function id<T>(x: T) { return x; }\n// @ts-ignore\nid(1);', ok: true, why: '@ts-ignore stays quiet whether or not there is an error, so a test using it can never fail.' },
    { code: 'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\ntype Expect<T extends true> = T;\nconst n = [1, 2].map(String);\ntype T1 = Expect<Equal<typeof n, string[]>>;', ok: true, why: 'map(String) returns string[].' }
  ]);

  /* ---- 7.8 the build pipeline, as a simulated terminal ---- */
  reg('build-terminal', function (host) {
    var FILES = 'src/\n  main.ts      const total: number = "12";   // a type error\n  status.ts    enum Status { On, Off }        // generates JavaScript\n  types.ts     export interface User { name: string }';
    var RUNS = [
      { cmd: 'npx tsc --noEmit', out: 'src/main.ts:1:7 - error TS2322: Type \'string\' is not assignable to type \'number\'.\n\nFound 1 error in src/main.ts:1\n(exit code 2, nothing written)', note: 'Type-checks the whole program and writes nothing. This is the command for CI.' },
      { cmd: 'npx tsc', out: 'src/main.ts:1:7 - error TS2322: Type \'string\' is not assignable to type \'number\'.\n\nFound 1 error.\nwrote dist/main.js, dist/status.js, dist/types.js\n(exit code 2: errors are reported, but JavaScript is still written unless noEmitOnError is on)', note: 'Checks and emits. Surprise: by default it still writes the JavaScript when there are errors.' },
      { cmd: 'npx esbuild src/*.ts --outdir=dist', out: '  dist/main.js    37b\n  dist/status.js  120b\n  dist/types.js   0b\n\n⚡ Done in 4ms', note: 'Transpiles each file on its own in milliseconds. The type error is not noticed at all.' },
      { cmd: 'node src/status.ts', out: 'SyntaxError [ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX]: TypeScript enum is not supported in strip-only mode', note: 'Node strips types by replacing them with spaces. An enum needs generated code, so it fails. erasableSyntaxOnly would have warned you.' },
      { cmd: 'npx tsc --noEmit --erasableSyntaxOnly', out: 'src/main.ts:1:7 - error TS2322: Type \'string\' is not assignable to type \'number\'.\nsrc/status.ts:1:6 - error TS1294: This syntax is not allowed when \'erasableSyntaxOnly\' is enabled.\n\nFound 2 errors in 2 files.', note: 'Now tsc reports both problems before anything runs.' },
      { cmd: 'npx tsc -b', out: 'Projects in this build:\n    * packages/core/tsconfig.json\n    * packages/app/tsconfig.json\nProject \'packages/core\' is up to date\nBuilding project \'packages/app\'...', note: 'With project references, tsc -b builds packages in order and skips the ones that did not change.' }
    ];
    host.appendChild(el('p', { class: 'w-note', html: 'A small project with one type error and one enum. Run different tools on it and compare what each one notices.' }));
    host.appendChild(el('pre', { class: 'w-code', text: FILES }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var term = el('pre', { class: 'w-code', style: 'min-height:110px;background:#0f1222;color:#d7dcff' });
    host.appendChild(term);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var buttons = [];
    function run(r) {
      buttons.forEach(function (b) { b.className = 'btn small' + (b._r === r ? ' primary' : ''); });
      term.textContent = '$ ' + r.cmd + '\n' + r.out;
      msg.textContent = r.note;
      msg.className = 'w-msg ok';
    }
    RUNS.forEach(function (r) {
      var b = btn(r.cmd.replace('npx ', ''), function () { run(r); });
      b._r = r; buttons.push(b); row.appendChild(b);
    });
    run(RUNS[0]);
  });

  /* ---- 8.1 domain modelling: can this value exist? ---- */
  regCards('model-cards', [
    { code: 'type Req =\n  | { state: "idle" }\n  | { state: "loading" }\n  | { state: "done"; data: string }\n  | { state: "failed"; error: string };\nconst r: Req = { state: "loading", data: "x" };', ok: false, why: 'Only the done state has data. A loading request with data cannot be built.' },
    { code: 'interface Req { loading: boolean; error?: string; data?: string }\nconst r: Req = { loading: true, error: "x", data: "y" };', ok: true, why: 'With flags and optional fields, nonsense like "loading, failed and done at once" type-checks.' },
    { code: 'interface Order { total: number; discount?: { code: string; percent: number } }\nconst o: Order = { total: 5, discount: { code: "A" } };', ok: false, why: 'The discount object needs both fields: they come together or not at all.' },
    { code: '// @tsconfig: { "exactOptionalPropertyTypes": true }\ninterface Patch { name?: string }\nconst p: Patch = { name: undefined };', ok: false, why: 'With exactOptionalPropertyTypes, ? means "may be missing", not "may be undefined".' },
    { code: 'interface Cart { readonly lines: readonly { sku: string }[] }\nconst c: Cart = { lines: [] };\nc.lines.push({ sku: "tea" });', ok: false, why: 'A readonly array has no push. Build a new cart instead.' }
  ]);

  /* ---- 8.2 i18n placeholder lab ---- */
  reg('i18n-lab', function (host) {
    typeLab(host, {
      code: 'type Params<S extends string> = S extends `${string}{${infer P}}${infer Rest}` ? P | Params<Rest> : never;\nconst en = {\n  greet: "Hello {name}",\n  inbox: "{name}, you have {count} new {kind}",\n  bye: "Goodbye"\n} as const;\ntype Greet = Params<typeof en.greet>;\ntype Inbox = Params<typeof en.inbox>;\ntype Bye = Params<typeof en.bye>;',
      note: 'Edit the messages: add or rename a {placeholder} and the types follow. Remove as const and they all become never.',
      presets: [
        { label: 'dotted keys', code: 'const en = { nav: { home: "Home", back: "Back" }, cart: { pay: { now: "Pay now" } } } as const;\ntype Paths<T, P extends string = ""> = { [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`> }[keyof T & string];\ntype Key = Paths<typeof en>;' },
        { label: 'plural forms', code: 'type Rule = Intl.LDMLPluralRule;\nconst rule = new Intl.PluralRules("en").select(1);\ntype Forms = Partial<Record<Rule, string>> & { other: string };' }
      ]
    });
  });

  /* ---- 8.3 a container resolving services, in 3D ---- */
  reg('di-graph-3d', function (host) {
    var NODES = {
      UserService: { pos: [0, 3.4, 0], deps: ['Mailer', 'Db'] },
      Mailer: { pos: [-3, 1.4, 0.6], deps: ['Config', 'Logger'] },
      Db: { pos: [3, 1.4, -0.6], deps: ['Config', 'Logger'] },
      Logger: { pos: [-1.7, -0.9, 0.9], deps: ['Config'] },
      Config: { pos: [1.7, -2.6, 0], deps: [] }
    };
    host.appendChild(el('p', { class: 'w-note', html: 'Arrows point from a service to what it needs. Resolve <b>UserService</b> and watch the container build dependencies first, depth first. Singletons are built once and then reused (they flash instead of being rebuilt).' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 0.6, rotX: 0.25, rotY: 0.3, hint: 'Drag to turn' });
    var log = el('pre', { class: 'w-code', style: 'min-height:96px' });
    host.appendChild(log);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var meshes = {}, extraArrow = null, cycle = false, run = 0;
    var GREY = 0x9aa1bd, BUILT = 0x22a06b, BUSY = 0xd97706, BAD = 0xd64545;
    if (S) {
      Object.keys(NODES).forEach(function (k) {
        var n = NODES[k];
        var m = S.box(1.9, 0.7, 0.9, GREY);
        m.position.set(n.pos[0], n.pos[1], n.pos[2]);
        meshes[k] = m;
        S.label(k, [n.pos[0], n.pos[1] + 0.75, n.pos[2]], 'small');
      });
      Object.keys(NODES).forEach(function (k) {
        NODES[k].deps.forEach(function (d) {
          var a = NODES[k].pos, b = NODES[d].pos;
          var dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          var len = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]);
          var cut = 0.55 / len;
          S.arrow([a[0] + dir[0] * cut, a[1] + dir[1] * cut, a[2] + dir[2] * cut], [b[0] - dir[0] * cut, b[1] - dir[1] * cut, b[2] - dir[2] * cut], 0x8a91a8);
        });
      });
    }
    function color(k, c) { if (S && meshes[k]) meshes[k].material.color.setHex(c); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function reset() {
      run++;
      Object.keys(NODES).forEach(function (k) { color(k, GREY); });
      log.textContent = '';
      msg.textContent = '';
    }
    async function resolve() {
      reset();
      var my = run, made = {}, building = [], lines = [];
      function say(t) { lines.push(t); log.textContent = lines.join('\n'); }
      async function get(k, depth) {
        if (my !== run) throw new Error('stopped');
        var pad = new Array(depth + 1).join('  ');
        if (building.indexOf(k) >= 0) {
          color(k, BAD);
          throw new Error('Cycle: ' + building.concat([k]).join(' -> '));
        }
        if (made[k]) { say(pad + k + ': reuse singleton'); color(k, 0x8f87ff); await wait(250); color(k, BUILT); return; }
        say(pad + 'resolve ' + k);
        building.push(k); color(k, BUSY); await wait(450);
        var deps = NODES[k].deps.slice();
        if (cycle && k === 'Config') deps.push('UserService');
        for (var i = 0; i < deps.length; i++) await get(deps[i], depth + 1);
        building.pop();
        made[k] = true; color(k, BUILT);
        say(pad + 'built ' + k);
        await wait(250);
      }
      try {
        await get('UserService', 0);
        msg.textContent = 'Done: 5 services built once each, in dependency order.';
        msg.className = 'w-msg ok';
      } catch (e) {
        if (e.message === 'stopped') return;
        msg.textContent = e.message;
        msg.className = 'w-msg bad';
      }
    }
    row.appendChild(btn('Resolve UserService', resolve, true));
    var cycBtn = btn('Add a cycle: Config needs UserService', function () {
      cycle = !cycle;
      cycBtn.textContent = cycle ? 'Remove the cycle' : 'Add a cycle: Config needs UserService';
      if (S) {
        if (cycle) extraArrow = S.arrow([1.9, -2.1, 0], [0.4, 2.95, 0], BAD);
        else if (extraArrow) { S.root.remove(extraArrow); extraArrow = null; }
      }
      reset();
    });
    row.appendChild(cycBtn);
    row.appendChild(btn('Reset', reset));
  });

  /* ---- 8.4 component props: will it type-check? ---- */
  regCards('props-cards', [
    { code: 'type P = { label: string } & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });\nconst a: P = { label: "Go", href: "/" };', ok: true, why: 'A link: href without onClick.' },
    { code: 'type P = { label: string } & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });\nconst a: P = { label: "Go", href: "/", onClick: () => {} };', ok: false, why: 'Each side of the union forbids the other side\'s prop with ?: never.' },
    { code: 'function List<T>(p: { items: T[]; render: (t: T) => string }) { return ""; }\nList({ items: [{ id: 1 }], render: (x) => x.name });', ok: false, why: 'T is inferred from items as { id: number }, so render knows there is no name.' },
    { code: 'interface Attrs { p: {}; label: { htmlFor: string } }\nfunction Text<T extends keyof Attrs>(p: { as: T; text: string } & Attrs[T]) { return ""; }\nText({ as: "p", text: "Hi" });', ok: true, why: 'A paragraph needs no extra attributes.' },
    { code: 'function Badge(p: { text: string; tone?: "good" | "bad" }) { return ""; }\ntype Props = Parameters<typeof Badge>[0];\nconst x: Props = { text: "x", tone: "ok" };', ok: false, why: 'The extracted props keep the tone union, so "ok" is rejected.' }
  ]);

  /* ---- 9.1 the compiler pipeline in 3D ---- */
  reg('compiler-pipeline-3d', function (host) {
    var PROGRAMS = {
      'let total: number = "5";': {
        scanner: 'keyword  let\nname     total\npunct    :\nkeyword  number\npunct    =\nstring   "5"\npunct    ;',
        parser: 'SourceFile\n└─ VariableStatement\n   └─ VariableDeclaration\n      ├─ name: Identifier "total"\n      ├─ type: NumberKeyword\n      └─ initializer: StringLiteral "5"',
        binder: 'file scope:\n  total → symbol (value: let) declared at line 1',
        checker: 'declared type of total: number\ntype of "5": "5" (widened to string)\nis string assignable to number?  NO\n→ error TS2322: Type \'string\' is not assignable to type \'number\'.',
        emitter: 'let total = "5";\n// (emitted anyway unless noEmitOnError is on)'
      },
      'function double(n: number) { return n * 2; }': {
        scanner: 'keyword  function\nname     double\npunct    (\nname     n\npunct    :\nkeyword  number\npunct    )\npunct    {\nkeyword  return\nname     n\npunct    *\nnumber   2\npunct    ;\npunct    }',
        parser: 'SourceFile\n└─ FunctionDeclaration "double"\n   ├─ Parameter n: NumberKeyword\n   └─ Block\n      └─ ReturnStatement\n         └─ BinaryExpression *\n            ├─ Identifier n\n            └─ NumericLiteral 2',
        binder: 'file scope:\n  double → symbol (value: function)\nfunction scope of double:\n  n → symbol (parameter)',
        checker: 'type of n: number\ntype of n * 2: number\nreturn type inferred: number\ndouble: (n: number) => number\n✓ no errors',
        emitter: 'function double(n) { return n * 2; }'
      },
      'interface P { x: number }\nconst p: P = { x: 1 };': {
        scanner: 'keyword  interface\nname     P\npunct    {\nname     x\npunct    :\nkeyword  number\npunct    }\nkeyword  const\nname     p\npunct    :\nname     P\npunct    =\npunct    {\nname     x\npunct    :\nnumber   1\npunct    }\npunct    ;',
        parser: 'SourceFile\n├─ InterfaceDeclaration "P"\n│  └─ PropertySignature x: NumberKeyword\n└─ VariableStatement\n   └─ VariableDeclaration "p"\n      ├─ type: TypeReference P\n      └─ initializer: ObjectLiteral { x: 1 }',
        binder: 'file scope:\n  P → symbol (type: interface)\n  p → symbol (value: const)',
        checker: 'P = { x: number }\ntype of { x: 1 }: { x: number }\nfresh object literal: excess property check ✓\nassignable ✓',
        emitter: 'const p = { x: 1 };\n// the interface is gone: types emit nothing'
      }
    };
    var STAGES = [
      { key: 'scanner', label: 'Scanner', color: 0x8f87ff, what: 'text → tokens' },
      { key: 'parser', label: 'Parser', color: 0x3178c6, what: 'tokens → syntax tree' },
      { key: 'binder', label: 'Binder', color: 0x22a06b, what: 'tree → symbols and scopes' },
      { key: 'checker', label: 'Checker', color: 0xd97706, what: 'types for every expression' },
      { key: 'emitter', label: 'Emitter', color: 0xd64545, what: 'JavaScript (and .d.ts)' }
    ];
    host.appendChild(el('p', { class: 'w-note', html: 'Pick a program, then send it through the compiler. Click a stage (or press <b>Next stage</b>) to see what that stage produces.' }));
    var progRow = el('div', { class: 'w-row' });
    host.appendChild(progRow);
    var S = scene3d(host, { distance: 14, lookY: 0.4, rotX: 0.35, rotY: 0.25, hint: 'Drag to turn' });
    var stageRow = el('div', { class: 'w-row' });
    host.appendChild(stageRow);
    var out = el('pre', { class: 'w-code', style: 'min-height:150px' });
    host.appendChild(out);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var current = Object.keys(PROGRAMS)[0], stageIx = -1, blocks = [], packet = null, progBtns = [], stageBtns = [];
    if (S) {
      STAGES.forEach(function (st, i) {
        var b = S.box(1.7, 1.2, 1.4, st.color, 0.35);
        b.position.set(-6 + i * 3, 0, 0);
        blocks.push(b);
        S.label(st.label, [-6 + i * 3, 1.15, 0], 'small');
        if (i < STAGES.length - 1) S.arrow([-6 + i * 3 + 0.95, 0, 0], [-6 + (i + 1) * 3 - 0.95, 0, 0], 0x8a91a8);
      });
      packet = S.sphere(0.32, 0xffffff);
      packet.position.set(-8.2, 0, 0);
    }
    function show(i) {
      stageIx = i;
      var st = STAGES[i];
      stageBtns.forEach(function (b, j) { b.className = 'btn small' + (j === i ? ' primary' : ''); });
      blocks.forEach(function (b, j) { b.material.opacity = j === i ? 0.95 : j < i ? 0.6 : 0.3; });
      out.textContent = PROGRAMS[current][st.key];
      msg.textContent = st.label + ': ' + st.what + '.';
      msg.className = 'w-msg ' + (st.key === 'checker' && /error/.test(PROGRAMS[current].checker) ? 'bad' : 'ok');
      if (S && packet) S.moveTo(packet, -6 + i * 3, 0, 0, 450);
    }
    function pickProgram(code) {
      current = code;
      progBtns.forEach(function (b) { b.className = 'btn small' + (b._code === code ? ' primary' : ''); });
      if (S && packet) packet.position.set(-8.2, 0, 0);
      blocks.forEach(function (b) { b.material.opacity = 0.35; });
      stageBtns.forEach(function (b) { b.className = 'btn small'; });
      stageIx = -1;
      out.textContent = code;
      msg.textContent = 'This is the text of the file. Press Next stage.';
      msg.className = 'w-msg';
    }
    Object.keys(PROGRAMS).forEach(function (code) {
      var b = btn(code.split('\n')[0].slice(0, 34) + (code.length > 34 ? '…' : ''), function () { pickProgram(code); });
      b._code = code; progBtns.push(b); progRow.appendChild(b);
    });
    STAGES.forEach(function (st, i) {
      var b = btn(st.label, function () { show(i); });
      stageBtns.push(b); stageRow.appendChild(b);
    });
    stageRow.appendChild(btn('Next stage', function () { show(Math.min(stageIx + 1, STAGES.length - 1)); }, true));
    pickProgram(current);
  });

  /* ---- 9.2 union sizes multiply ---- */
  reg('union-multiplier', function (host) {
    var parts = [{ name: 'Size', n: 5 }, { name: 'Color', n: 4 }, { name: 'Shade', n: 5 }];
    host.appendChild(el('p', { class: 'w-note', html: 'A template literal type like <code>`${Size}-${Color}-${Shade}`</code> has one member for every combination. Change the union sizes and watch the total, and the work the checker does when it compares two such unions.' }));
    var grid = el('div', { style: 'display:grid;grid-template-columns:90px 1fr 50px;gap:6px 10px;align-items:center;margin:8px 0' });
    host.appendChild(grid);
    var code = el('pre', { class: 'w-code' });
    host.appendChild(code);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var outs = [];
    function draw() {
      var total = parts.reduce(function (a, p) { return a * p.n; }, 1);
      outs.forEach(function (o, i) { o.textContent = parts[i].n; });
      code.textContent = parts.map(function (p) { return 'type ' + p.name + ' = /* ' + p.n + ' members */;'; }).join('\n') + '\ntype ClassName = `' + parts.map(function (p) { return '${' + p.name + '}'; }).join('-') + '`;   // ' + total.toLocaleString('en-US') + ' members';
      var pairs = total * total;
      msg.textContent = total.toLocaleString('en-US') + ' members. Comparing two such unions can take up to ' + pairs.toLocaleString('en-US') + ' checks.' + (total > 100000 ? ' TypeScript refuses: "Expression produces a union type that is too complex to represent" (the limit is 100,000).' : total > 5000 ? ' This will be noticeably slow.' : '');
      msg.className = 'w-msg ' + (total > 100000 ? 'bad' : 'ok');
    }
    parts.forEach(function (p) {
      var o = el('span', { text: String(p.n) });
      outs.push(o);
      var r = el('input', { type: 'range', min: '1', max: '60', value: String(p.n), oninput: function (e) { p.n = Number(e.target.value); draw(); } });
      grid.appendChild(el('code', { text: p.name }));
      grid.appendChild(r);
      grid.appendChild(o);
    });
    draw();
  });

  /* ---- 10.4 a live typed form ---- */
  reg('form-preview', function (host) {
    var FIELDS = [
      { name: 'email', type: 'string', input: 'text', check: function (v) { return v === '' ? 'Required' : (/@/.test(v) ? '' : 'Must contain @'); }, parse: function (r) { return r.trim(); }, initial: '' },
      { name: 'age', type: 'number', input: 'number', check: function (v) { return isNaN(v) ? 'Not a number' : v < 13 ? 'Must be at least 13' : ''; }, parse: function (r) { return r.trim() === '' ? NaN : Number(r); }, initial: 0 },
      { name: 'plan', type: '"free" | "pro"', input: 'select', options: ['free', 'pro'], check: function () { return ''; }, parse: function (r) { return r; }, initial: 'free' },
      { name: 'terms', type: 'boolean', input: 'checkbox', check: function (v) { return v ? '' : 'Must be checked'; }, parse: function (r) { return r; }, initial: false }
    ];
    var values = {}, touched = {};
    FIELDS.forEach(function (f) { values[f.name] = f.initial; touched[f.name] = false; });
    host.appendChild(el('p', { class: 'w-note', html: 'This form is described by four field definitions. Fill it in: the panel on the right shows the typed <code>values</code> object and the <code>errors()</code> of touched fields, exactly like the library you build.' }));
    var grid = el('div', { class: 'ty-split' });
    host.appendChild(grid);
    var form = el('div', { style: 'display:flex;flex-direction:column;gap:8px' });
    var right = el('div');
    grid.appendChild(form); grid.appendChild(right);
    var valuesPre = el('pre', { class: 'w-code', style: 'min-height:120px' });
    right.appendChild(el('div', { class: 'pv-label', text: 'values: Values<typeof fields>' }));
    right.appendChild(valuesPre);
    var errLines = {};
    function draw() {
      var lines = FIELDS.map(function (f) {
        var v = values[f.name];
        var shown = typeof v === 'string' ? JSON.stringify(v) : (typeof v === 'number' && isNaN(v)) ? 'NaN' : String(v);
        return '  ' + f.name + ': ' + shown + ',    // ' + f.type;
      });
      valuesPre.textContent = '{\n' + lines.join('\n') + '\n}';
      FIELDS.forEach(function (f) {
        var e = touched[f.name] ? f.check(values[f.name]) : '';
        errLines[f.name].textContent = e;
      });
    }
    FIELDS.forEach(function (f) {
      var input;
      var onChange = function () {
        var raw = f.input === 'checkbox' ? input.checked : input.value;
        values[f.name] = f.parse(raw);
        touched[f.name] = true;
        draw();
      };
      if (f.input === 'select') {
        input = el('select', { onchange: onChange }, f.options.map(function (o) { return el('option', { value: o, text: o }); }));
      } else if (f.input === 'checkbox') {
        input = el('input', { type: 'checkbox', onchange: onChange });
      } else {
        input = el('input', { type: f.input, oninput: onChange, style: 'padding:6px 8px;border-radius:6px;border:1px solid #c9ccdd' });
      }
      errLines[f.name] = el('span', { style: 'color:var(--bad);font-size:13px;min-height:16px' });
      form.appendChild(el('label', { style: 'display:flex;flex-direction:column;gap:3px' }, [el('code', { text: f.name }), input, errLines[f.name]]));
    });
    var res = el('div', { class: 'w-msg' });
    form.appendChild(btn('submit()', function () {
      FIELDS.forEach(function (f) { touched[f.name] = true; });
      draw();
      var bad = FIELDS.filter(function (f) { return f.check(values[f.name]); });
      res.textContent = bad.length ? '{ ok: false, errors: { ' + bad.map(function (f) { return f.name + ': "' + f.check(values[f.name]) + '"'; }).join(', ') + ' } }' : '{ ok: true, values }';
      res.className = 'w-msg ' + (bad.length ? 'bad' : 'ok');
    }, true));
    form.appendChild(res);
    draw();
  });

  /* ---- 10.5 a saga, step by step ---- */
  reg('saga-runner', function (host) {
    var STEPS = [
      { name: 'reserve', adds: 'reservationId', undo: 'release stock' },
      { name: 'charge', adds: 'paymentId', undo: 'refund payment' },
      { name: 'ship', adds: 'trackingId', undo: null },
      { name: 'notify', adds: 'mailId', undo: null }
    ];
    host.appendChild(el('p', { class: 'w-note', html: 'Choose which step fails (or none), then run the saga. Finished steps turn green; when a step fails, compensations run <b>backwards</b> over the finished steps that have one.' }));
    var row = el('div', { class: 'w-row' });
    host.appendChild(row);
    var lane = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0' });
    host.appendChild(lane);
    var log = el('pre', { class: 'w-code', style: 'min-height:110px' });
    host.appendChild(log);
    var boxes = STEPS.map(function (s) {
      var b = el('div', { style: 'flex:1;min-width:110px;padding:10px;border-radius:8px;background:#eef0f8;text-align:center;transition:background .2s' }, [el('b', { text: s.name }), el('div', { class: 'w-note', text: s.undo ? 'undo: ' + s.undo : 'no undo' })]);
      lane.appendChild(b);
      return b;
    });
    var fail = 'ship', run = 0, buttons = [];
    ['none'].concat(STEPS.map(function (s) { return s.name; })).forEach(function (n) {
      var b = btn(n === 'none' ? 'nothing fails' : n + ' fails', function () { fail = n; paint(); });
      b._n = n; buttons.push(b); row.appendChild(b);
    });
    function paint() { buttons.forEach(function (b) { b.className = 'btn small' + (b._n === fail ? ' primary' : ''); }); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    async function go() {
      var my = ++run, lines = [], done = [];
      boxes.forEach(function (b) { b.style.background = '#eef0f8'; });
      function say(t) { if (my === run) { lines.push(t); log.textContent = lines.join('\n'); } }
      var ctx = ['orderId'];
      for (var i = 0; i < STEPS.length; i++) {
        var s = STEPS[i];
        if (my !== run) return;
        boxes[i].style.background = '#fde7c2';
        await wait(450);
        if (s.name === fail) {
          boxes[i].style.background = '#f8c9c9';
          say('✗ ' + s.name + ' failed');
          for (var j = done.length - 1; j >= 0; j--) {
            var d = done[j];
            if (!STEPS[d].undo) { say('  skip ' + STEPS[d].name + ' (no compensation)'); continue; }
            await wait(450);
            if (my !== run) return;
            boxes[d].style.background = '#dcd9ff';
            say('  ↩ ' + STEPS[d].undo);
          }
          say('result: { ok: false, failedStep: "' + s.name + '", ... }');
          return;
        }
        ctx.push(s.adds);
        boxes[i].style.background = '#c8f0dc';
        done.push(i);
        say('✓ ' + s.name + '   context: { ' + ctx.join(', ') + ' }');
      }
      say('result: { ok: true, context }');
    }
    row.appendChild(btn('Run saga', go, true));
    paint();
  });
})();
