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

  regCards('fn-cards', [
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
})();
