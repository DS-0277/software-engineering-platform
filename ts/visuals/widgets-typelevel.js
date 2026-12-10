/* TypeScript course, Chapter 5 widgets: distribution in 3D, infer lab, mapped type stepper,
   template combinations, recursion stepper, annotation vs satisfies vs as, puzzle lab */
(function () {
  'use strict';

  /* ---- 5.1 a distributive conditional type as a sorting gate ---- */
  reg('distribution-3d', function (host) {
    var MEMBERS = [
      { t: '"click"', kind: 'string' }, { t: '"scroll"', kind: 'string' }, { t: '42', kind: 'number' },
      { t: 'null', kind: 'null' }, { t: 'undefined', kind: 'undefined' }, { t: 'true', kind: 'boolean' }
    ];
    var OPS = {
      'Exclude<T, null | undefined>': { test: function (m) { return m.kind === 'null' || m.kind === 'undefined'; }, yes: function () { return 'never'; }, no: function (m) { return m.t; }, u: 'null | undefined' },
      'Extract<T, string>': { test: function (m) { return m.kind === 'string'; }, yes: function (m) { return m.t; }, no: function () { return 'never'; }, u: 'string' },
      'T extends number ? "num" : "other"': { test: function (m) { return m.kind === 'number'; }, yes: function () { return '"num"'; }, no: function () { return '"other"'; }, u: 'number' },
      'T extends any ? T[] : never': { test: function () { return true; }, yes: function (m) { return m.t + '[]'; }, no: function () { return 'never'; }, u: 'any' }
    };
    var sel = el('select', { class: 'w-select' });
    Object.keys(OPS).forEach(function (k) { sel.appendChild(el('option', { value: k, text: k })); });
    var btn = el('button', { class: 'btn small primary', type: 'button', text: 'Run it' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Type:' }), sel, btn]));
    host.appendChild(el('div', { class: 'w-note', text: 'T = "click" | "scroll" | 42 | null | undefined | true' }));
    var S = scene3d(host, { distance: 16, lookY: 0, hint: 'Drag to turn · each union member goes through the test on its own' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(out);
    if (!S) return;
    var gate = S.box(0.4, 3.2, 3.2, 0x8f87ff);
    gate.position.set(-3.5, 0, 0);
    gate.material.transparent = true; gate.material.opacity = 0.45;
    var gateLabel = S.label('', [-3.5, 2.2, 0], 'accent');
    S.label('true branch ↓', [2.5, 4.1, 0], 'small');
    S.label('false branch ↑', [2.5, -4.6, 0], 'small');
    var balls = [], labels = [], run = 0;
    function reset() {
      balls.forEach(function (b) { S.root.remove(b); });
      labels.forEach(function (l) { l.remove(); });
      balls = []; labels = [];
    }
    function go() {
      var my = ++run;
      reset();
      var op = OPS[sel.value];
      gateLabel.set('extends ' + op.u + ' ?');
      out.textContent = 'Result: …';
      var results = [];
      var laneCount = { t: 0, f: 0 };
      MEMBERS.forEach(function (m, i) {
        var b = S.sphere(0.42, 0x3178c6);
        b.position.set(-9, 2.5 - i, 0);
        var L = S.label(m.t, [0, 0, 0]);
        L.follow = b; L.offset = new S.THREE.Vector3(0, 0.75, 0);
        b.userData.i = i;
        balls.push(b); labels.push(L);
        setTimeout(function () {
          if (my !== run) return;
          S.moveTo(b, -3.7, 0, 0, 500).then(function () {
            if (my !== run) return;
            var pass = op.test(m);
            var r = pass ? op.yes(m) : op.no(m);
            b.material.color.setHex(r === 'never' ? 0xb0b6c8 : pass ? 0x22a06b : 0xf59e0b);
            L.set(r);
            var lane = pass ? 2.6 : -2.6;
            var n = pass ? laneCount.t++ : laneCount.f++;
            var x = -1.2 + n * 1.7;
            L.offset = new S.THREE.Vector3(0, n % 2 ? -0.8 : 0.75, 0);
            results.push(r);
            S.moveTo(b, x, lane, 0, 500).then(function () {
              if (my !== run) return;
              if (r === 'never') { b.scale.set(0.5, 0.5, 0.5); }
              if (results.length === MEMBERS.length) {
                var kept = [];
                results.forEach(function (x) { if (x !== 'never' && kept.indexOf(x) === -1) kept.push(x); });
                out.textContent = 'Result: ' + (kept.length ? kept.join(' | ') : 'never') + (results.indexOf('never') !== -1 ? '      (never vanishes from a union)' : '');
              }
            });
          });
        }, i * 380);
      });
    }
    btn.addEventListener('click', go);
    sel.addEventListener('change', go);
    go();
  });

  reg('infer-lab', function (host) {
    typeLab(host, {
      code: 'type ItemOf<T> = T extends (infer I)[] ? I : never;\ntype RetOf<F> = F extends (...args: any[]) => infer R ? R : never;\n\ndeclare const item: ItemOf<string[]>;\ndeclare const ret: RetOf<() => Promise<number>>;\ndeclare const none: ItemOf<number>;',
      note: 'Write your own infer patterns. declare const shows the result type of each one.',
      presets: [
        { label: 'tuples', code: 'type Head<T> = T extends [infer H, ...any[]] ? H : never;\ntype Last<T> = T extends [...any[], infer L] ? L : never;\ndeclare const h: Head<[1, 2, 3]>;\ndeclare const l: Last<["a", "b"]>;' },
        { label: 'distribution', code: 'type Box<T> = T extends any ? { v: T } : never;\ntype BoxOne<T> = [T] extends [any] ? { v: T } : never;\ndeclare const many: Box<string | number>;\ndeclare const one: BoxOne<string | number>;' }
      ]
    });
  });

  /* ---- 5.2 a mapped type, key by key ---- */
  reg('mapped-stepper', function (host) {
    var KEYS = [['id', 'number'], ['name', 'string'], ['email', 'string']];
    var steps = [{ line: 1, k: -1, note: 'The source type has three keys. <code>keyof User</code> is <code>"id" | "name" | "email"</code>.' }];
    KEYS.forEach(function (p, i) {
      steps.push({ line: 3, k: i, phase: 'in', note: 'K = <b>"' + p[0] + '"</b>. TypeScript takes the next key from <code>keyof User</code>.' });
      steps.push({ line: 4, k: i, phase: 'make', note: 'Key rename: <code>get</code> + <code>Capitalize&lt;"' + p[0] + '"&gt;</code> = <b>get' + p[0][0].toUpperCase() + p[0].slice(1) + '</b>; value: <code>() =&gt; User["' + p[0] + '"]</code> = <code>() =&gt; ' + p[1] + '</code>.' });
    });
    steps.push({ line: [3, 4, 5], k: 3, note: 'Every key is done: the result is a brand new object type.' });
    stepper(host, {
      code: [
        'type User = { id: number; name: string; email: string };',
        '',
        'type Getters<T> = { [K in keyof T',
        '  as `get${Capitalize<string & K>}`]: () => T[K]',
        '};',
        'type UserGetters = Getters<User>;'
      ],
      steps: steps,
      split: false,
      render: function (box, st) {
        var lines = [];
        KEYS.forEach(function (p, i) {
          if (i < st.k || (i === st.k && st.phase === 'make')) lines.push('  get' + p[0][0].toUpperCase() + p[0].slice(1) + ': () => ' + p[1] + ';');
        });
        box.appendChild(el('div', { class: 'w-note', text: 'UserGetters so far:' }));
        box.appendChild(el('pre', { class: 'w-code', html: window.highlightCode('{\n' + lines.join('\n') + (lines.length ? '\n' : '') + '}', 'ts') }));
        var row = el('div', { class: 'w-row', style: 'flex-wrap:wrap;gap:6px' });
        KEYS.forEach(function (p, i) {
          var state = i < st.k || (i === st.k && st.phase === 'make') ? 'done' : i === st.k ? 'now' : 'wait';
          row.appendChild(el('span', { text: '"' + p[0] + '"', style: 'padding:6px 12px;border-radius:999px;font:700 14px var(--mono);border:2px solid ' + (state === 'now' ? '#4f46e5' : state === 'done' ? '#22a06b' : '#d4d8e8') + ';background:' + (state === 'done' ? '#e7f6ee' : '#fff') }));
        });
        box.appendChild(row);
      }
    });
  });

  /* ---- 5.3 template literal combinations ---- */
  reg('template-combos', function (host) {
    var A = ['sm', 'md', 'lg'], B = ['red', 'blue', 'green'];
    var onA = { sm: true, md: true }, onB = { red: true, blue: true };
    var rowA = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Size:' })]);
    var rowB = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Color:' })]);
    var code = el('pre', { class: 'w-code' });
    var grid = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px' });
    var count = el('div', { class: 'w-note' });
    function toggle(set, k) { set[k] = !set[k]; draw(); }
    A.forEach(function (k) { var b = el('button', { class: 'btn small', type: 'button', text: '"' + k + '"', onclick: function () { toggle(onA, k); } }); b.dataset.k = k; rowA.appendChild(b); });
    B.forEach(function (k) { var b = el('button', { class: 'btn small', type: 'button', text: '"' + k + '"', onclick: function () { toggle(onB, k); } }); b.dataset.k = k; rowB.appendChild(b); });
    [rowA, rowB, code, count, grid].forEach(function (n) { host.appendChild(n); });
    function draw() {
      [[rowA, onA], [rowB, onB]].forEach(function (pair) {
        Array.prototype.forEach.call(pair[0].querySelectorAll('button'), function (b) { b.className = 'btn small' + (pair[1][b.dataset.k] ? ' primary' : ''); });
      });
      var as = A.filter(function (k) { return onA[k]; }), bs = B.filter(function (k) { return onB[k]; });
      var u = function (xs) { return xs.length ? xs.map(function (x) { return '"' + x + '"'; }).join(' | ') : 'never'; };
      code.innerHTML = window.highlightCode('type Size = ' + u(as) + ';\ntype Color = ' + u(bs) + ';\ntype ClassName = `btn-${Size}-${Color}`;', 'ts');
      grid.innerHTML = '';
      as.forEach(function (a) { bs.forEach(function (b) {
        grid.appendChild(el('span', { text: '"btn-' + a + '-' + b + '"', style: 'padding:6px 10px;border-radius:8px;background:#eef2ff;border:1px solid #c7cdfa;font:600 13px var(--mono)' }));
      }); });
      count.innerHTML = 'ClassName has <b>' + as.length + ' × ' + bs.length + ' = ' + (as.length * bs.length) + '</b> members' + (as.length * bs.length === 0 ? ' (never: an empty union multiplies to nothing)' : '') + ':';
    }
    draw();
  });

  /* ---- 5.4 a type-level loop, step by step ---- */
  reg('recursion-stepper', function (host) {
    var steps = [
      { line: 1, call: 'Reverse<[1, 2, 3]>', note: 'Start: T = <code>[1, 2, 3]</code>. It matches <code>[infer First, ...infer Rest]</code>.', stack: ['Reverse<[1, 2, 3]>'] },
      { line: 2, call: '[...Reverse<[2, 3]>, 1]', note: 'First = <b>1</b>, Rest = <b>[2, 3]</b>. The answer is "reverse the rest, then put 1 at the end".', stack: ['Reverse<[1, 2, 3]>', 'Reverse<[2, 3]>'] },
      { line: 2, call: '[...[...Reverse<[3]>, 2], 1]', note: 'Same again on <code>[2, 3]</code>: First = 2, Rest = [3].', stack: ['Reverse<[1, 2, 3]>', 'Reverse<[2, 3]>', 'Reverse<[3]>'] },
      { line: 2, call: '[...[...[...Reverse<[]>, 3], 2], 1]', note: 'And on <code>[3]</code>: First = 3, Rest = [].', stack: ['Reverse<[1, 2, 3]>', 'Reverse<[2, 3]>', 'Reverse<[3]>', 'Reverse<[]>'] },
      { line: 3, call: '[...[...[...[], 3], 2], 1]', note: '<code>[]</code> does not match the pattern: this is the <b>base case</b>, the result is <code>[]</code>. Now the calls finish, innermost first.', stack: ['Reverse<[1, 2, 3]>', 'Reverse<[2, 3]>', 'Reverse<[3]>'] },
      { line: 3, call: '[3, 2, 1]', note: 'Unwinding: <code>[3]</code>, then <code>[3, 2]</code>, then <code>[3, 2, 1]</code>. Exactly like a recursive function.', stack: [] }
    ];
    stepper(host, {
      code: [
        'type Reverse<T extends any[]> = T extends [infer First, ...infer Rest]',
        '  ? [...Reverse<Rest>, First]',
        '  : [];'
      ],
      steps: steps,
      split: false,
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-note', text: 'The type so far:' }));
        box.appendChild(el('div', { class: 'w-out', text: st.call }));
        box.appendChild(el('div', { class: 'w-note', text: st.stack.length ? 'Waiting calls (like a call stack):' : 'All calls are finished.' }));
        var col = el('div', { style: 'display:flex;flex-direction:column-reverse;gap:4px;max-width:340px' });
        st.stack.forEach(function (s, i) {
          col.appendChild(el('div', { text: s, style: 'padding:6px 10px;border-radius:8px;font:600 13px var(--mono);background:' + (i === st.stack.length - 1 ? '#4f46e5;color:#fff' : '#eef2ff') }));
        });
        box.appendChild(col);
      }
    });
  });

  /* ---- 5.5 annotation, satisfies, as ---- */
  regCards('satisfies-cards', [
    { code: 'const port: number | string = 8080;\nport.toFixed(0);', ok: true, why: 'A const with a union annotation is narrowed by its initial value, so port is a number here.' },
    { code: 'const cfg: Record<string, number | string> = { port: 8080 };\ncfg.port.toFixed(0);', ok: false, why: 'The annotation wins: cfg.port is number | string, and strings have no toFixed.' },
    { code: 'const cfg = { port: 8080 } satisfies Record<string, number | string>;\ncfg.port.toFixed(0);', ok: true, why: 'satisfies checks the object but keeps port as number.' },
    { code: 'const cfg = { port: true } satisfies Record<string, number | string>;', ok: false, why: 'satisfies still checks: true is not number | string.' },
    { code: 'const cfg = { port: true } as Record<string, number | string>;', ok: false, why: 'Even as refuses types that do not overlap at all (boolean vs number | string). It needs as unknown as to force it.' },
    { code: 'const user = {} as { name: string };\nuser.name.toUpperCase();', ok: true, why: 'It compiles, because as trusts you. At run time it crashes: name is undefined. This is why as is dangerous.' }
  ], 'Each card is checked by the real compiler.');

  /* ---- 5.6 puzzles ---- */
  reg('puzzle-lab', function (host) {
    typeLab(host, {
      code: 'type Last<T extends any[]> = T extends [...any[], infer L] ? L : never;\ntype Length<T extends any[]> = T["length"];\n\ndeclare const last: Last<[1, 2, 3]>;\ndeclare const len: Length<["a", "b"]>;',
      note: 'A scratchpad for type puzzles. Write a type, then use declare const to see what it gives.',
      presets: [
        { label: 'Add numbers', code: 'type Tuple<N extends number, A extends 0[] = []> = A["length"] extends N ? A : Tuple<N, [...A, 0]>;\ntype Add<A extends number, B extends number> = [...Tuple<A>, ...Tuple<B>]["length"];\ndeclare const sum: Add<3, 4>;' },
        { label: 'Union to intersection', code: 'type U2I<U> = (U extends any ? (x: U) => void : never) extends (x: infer I) => void ? I : never;\ndeclare const both: U2I<{ a: 1 } | { b: 2 }>;' },
        { label: 'Replace all', code: 'type ReplaceAll<S extends string, From extends string, To extends string> =\n  S extends `${infer L}${From}${infer R}` ? `${L}${To}${ReplaceAll<R, From, To>}` : S;\ndeclare const r: ReplaceAll<"a-b-c", "-", "+">;' }
      ]
    });
  });
})();
