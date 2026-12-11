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
})();
