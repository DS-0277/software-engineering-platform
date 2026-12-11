/* TypeScript course, Chapter 4 widgets: the generic machine, keyof labs, constraints, utility types in 3D */
(function () {
  'use strict';

  /* ---- 4.1 the generic machine: T is filled in at each call ---- */
  reg('generic-machine', function (host) {
    var INPUTS = [
      { code: '42', type: '42', base: 'number', out: 'result.toFixed(1)' },
      { code: '"hello"', type: '"hello"', base: 'string', out: 'result.toUpperCase()' },
      { code: 'true', type: 'true', base: 'boolean', out: '!result' },
      { code: '[1, 2, 3]', type: 'number[]', out: 'result.map(n => n * 2)' },
      { code: '{ name: "Ada" }', type: '{ name: string }', out: 'result.name' }
    ];
    var mode = 'generic';
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Call with:' })]);
    var modeRow = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Version:' })]);
    var sig = el('pre', { class: 'w-code' });
    var flow = el('div', { class: 'w-row', style: 'gap:10px;align-items:stretch;flex-wrap:wrap;margin:8px 0' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(modeRow);
    host.appendChild(row);
    host.appendChild(sig);
    host.appendChild(flow);
    host.appendChild(msg);
    var current = INPUTS[0];
    var modeBtns = {};
    [['generic', 'function first<T>(value: T): T'], ['any', 'function first(value: any): any'], ['unknown', 'function first(value: unknown): unknown']].forEach(function (m) {
      var b = el('button', { class: 'btn small', type: 'button', text: m[0] === 'generic' ? '<T> generic' : m[0], onclick: function () { mode = m[0]; show(current); } });
      modeBtns[m[0]] = b;
      modeRow.appendChild(b);
    });
    INPUTS.forEach(function (inp) {
      row.appendChild(el('button', { class: 'btn small', type: 'button', text: inp.code, onclick: function () { current = inp; show(inp); } }));
    });
    function pill(title, text, color) {
      return el('div', { style: 'flex:1;min-width:150px;padding:10px 12px;border-radius:12px;border:2px solid ' + color + ';background:#fff' }, [
        el('div', { class: 'w-note', text: title, style: 'margin:0 0 4px' }),
        el('div', { text: text, style: 'font:700 15px var(--mono);color:#1d2233' })
      ]);
    }
    function show(inp) {
      Object.keys(modeBtns).forEach(function (k) { modeBtns[k].className = 'btn small' + (k === mode ? ' primary' : ''); });
      var T = mode === 'generic' ? inp.type : mode;
      var extra = mode === 'generic' && inp.base ? ' A single literal keeps its literal type (<code>' + inp.type + '</code> is a kind of <b>' + inp.base + '</b>), so every ' + inp.base + ' method still works.' : '';
      sig.innerHTML = window.highlightCode(
        (mode === 'generic' ? 'function first<T>(value: T): T' : 'function first(value: ' + mode + '): ' + mode) +
        '\n\nconst result = first(' + inp.code + ');\n' + inp.out + ';', 'ts');
      flow.innerHTML = '';
      flow.appendChild(pill('argument', inp.code, '#9aa3c7'));
      flow.appendChild(el('div', { text: '→', style: 'align-self:center;font:700 24px var(--mono);color:#4f46e5' }));
      flow.appendChild(pill(mode === 'generic' ? 'T becomes' : 'parameter type', T, '#4f46e5'));
      flow.appendChild(el('div', { text: '→', style: 'align-self:center;font:700 24px var(--mono);color:#4f46e5' }));
      flow.appendChild(pill('result type', T, mode === 'generic' ? '#22a06b' : (mode === 'any' ? '#f59e0b' : '#e5484d')));
      if (mode === 'generic') { msg.className = 'w-msg ok'; msg.innerHTML = '✓ T is inferred as <b>' + inp.type + '</b>, so <code>' + inp.out + '</code> is checked properly.' + extra; }
      else if (mode === 'any') { msg.className = 'w-msg bad'; msg.innerHTML = '⚠ The result is <b>any</b>: <code>' + inp.out + '</code> compiles, but so would any typo. The link between input and output is lost.'; }
      else { msg.className = 'w-msg bad'; msg.innerHTML = '✗ The result is <b>unknown</b>: safe, but <code>' + inp.out + '</code> is an error until you narrow it. The link is lost here too.'; }
    }
    show(current);
  });

  reg('generics-lab', function (host) {
    typeLab(host, {
      code: 'function pair<A, B>(a: A, b: B): [A, B] {\n  return [a, b];\n}\nconst p1 = pair("x", 1);\nconst p2 = pair<string | null, boolean>(null, true);\nconst list = [3, 1, 2].map((n) => String(n));',
      note: 'Hover-style types from the real compiler. Change the arguments and watch the type parameters follow.',
      presets: [
        { label: 'inference', code: 'function last<T>(items: T[]): T | undefined {\n  return items[items.length - 1];\n}\nconst a = last([1, 2, 3]);\nconst b = last(["x", "y"]);\nconst c = last([1, "two"]);' },
        { label: 'explicit', code: 'function make<T>(): T[] {\n  return [];\n}\nconst nothing = make();\nconst names = make<string>();' },
        { label: 'built-ins', code: 'const m = new Map([["a", 1]]);\nconst s = new Set(["x"]);\nconst p = Promise.resolve(42);\nconst r = [1, 2].reduce((acc, n) => acc + String(n), "");' }
      ]
    });
  });

  /* ---- 4.2 keyof / typeof / indexed access ---- */
  reg('keyof-lab', function (host) {
    typeLab(host, {
      code: 'const PRICES = { basic: 5, pro: 15, team: 40 } as const;\n\ntype Plan = keyof typeof PRICES;\ntype Price = (typeof PRICES)[Plan];\ndeclare const plan: Plan;\ndeclare const price: Price;',
      note: 'Edit the object: the derived types update by themselves. Try removing as const.',
      presets: [
        { label: 'array items', code: 'const ROLES = ["admin", "editor", "viewer"] as const;\ntype Role = (typeof ROLES)[number];\ndeclare const role: Role;' },
        { label: 'indexed access', code: 'type User = { id: number; tags: string[]; address: { city: string } };\ndeclare const k: keyof User;\ndeclare const tag: User["tags"][number];\ndeclare const city: User["address"]["city"];\ndeclare const anyValue: User[keyof User];' }
      ]
    });
  });

  reg('keyof-picker', function (host) {
    var TYPE = [['id', 'number'], ['name', 'string'], ['tags', 'string[]'], ['active', 'boolean']];
    host.appendChild(el('pre', { class: 'w-code', html: window.highlightCode('type User = {\n' + TYPE.map(function (p) { return '  ' + p[0] + ': ' + p[1] + ';'; }).join('\n') + '\n};', 'ts') }));
    host.appendChild(el('div', { class: 'w-note', text: 'Pick keys. K is the union of the keys you pick; User[K] is the union of their property types.' }));
    var row = el('div', { class: 'w-row' });
    var on = { name: true };
    var out = el('div');
    TYPE.forEach(function (p) {
      var b = el('button', { class: 'btn small', type: 'button', text: '"' + p[0] + '"', onclick: function () { on[p[0]] = !on[p[0]]; draw(); } });
      b.dataset.key = p[0];
      row.appendChild(b);
    });
    host.appendChild(row);
    host.appendChild(out);
    function draw() {
      Array.prototype.forEach.call(row.children, function (b) { b.className = 'btn small' + (on[b.dataset.key] ? ' primary' : ''); });
      var keys = TYPE.filter(function (p) { return on[p[0]]; });
      var types = [];
      keys.forEach(function (p) { if (types.indexOf(p[1]) === -1) types.push(p[1]); });
      var all = keys.length === TYPE.length;
      out.innerHTML = '';
      out.appendChild(el('div', { class: 'w-out', text: 'K       = ' + (keys.length ? keys.map(function (p) { return '"' + p[0] + '"'; }).join(' | ') : 'never') + (all ? '      (that is keyof User)' : '') }));
      out.appendChild(el('div', { class: 'w-out', text: 'User[K] = ' + (types.length ? types.join(' | ') : 'never') + (all ? '      (that is User[keyof User])' : '') }));
    }
    draw();
  });

  /* ---- 4.3 constraints ---- */
  regCards('constraint-cards', [
    { code: 'function len<T>(x: T) {\n  return x.length;\n}', ok: false, why: 'T could be anything (a number, say), so TypeScript cannot promise a length property.' },
    { code: 'function len<T extends { length: number }>(x: T) {\n  return x.length;\n}\nlen("abc");\nlen([1, 2]);', ok: true, why: 'Strings and arrays both have a numeric length, so they satisfy the constraint.' },
    { code: 'function len<T extends { length: number }>(x: T) {\n  return x.length;\n}\nlen(10);', ok: false, why: 'A number has no length property, so it does not satisfy the constraint.' },
    { code: 'function get<T, K extends keyof T>(o: T, k: K) {\n  return o[k];\n}\nget({ a: 1 }, "b");', ok: false, why: '"b" is not a key of { a: number }.' },
    { code: 'function withId<T extends { id: number }>(x: T): T {\n  return x;\n}\nconst r = withId({ id: 1, name: "Ada" });\nr.name.toUpperCase();', ok: true, why: 'Returning T keeps the extra name property; the constraint only sets a minimum.' },
    { code: 'function withId(x: { id: number }) {\n  return x;\n}\nconst ada = { id: 1, name: "Ada" };\nconst r = withId(ada);\nr.name;', ok: false, why: 'Without a type parameter the result is just { id: number }, so name is forgotten.' }
  ], 'Each card is checked by the real compiler.');

  /* ---- 4.4 generic classes ---- */
  regCards('generic-class-cards', [
    { code: 'class Box<T> {\n  constructor(public value: T) {}\n}\nconst b = new Box(5);\nb.value.toFixed(1);', ok: true, why: 'T is inferred from the constructor argument as number.' },
    { code: 'class Box<T> {\n  constructor(public value: T) {}\n}\nconst b = new Box<string>(5);', ok: false, why: 'T was set to string explicitly, so 5 does not fit.' },
    { code: 'class Box<T> {\n  static empty: T;\n}', ok: false, why: 'Static members cannot use the class type parameter: there is one static side for every T.' },
    { code: 'class Box<T> {\n  constructor(public value: T) {}\n  map<U>(fn: (v: T) => U) {\n    return new Box(fn(this.value));\n  }\n}\nconst s = new Box(2).map(String);\ns.value.toUpperCase();', ok: true, why: 'The method adds its own U; map(String) turns Box<number> into Box<string>.' },
    { code: 'class Store<T extends { id: number }> {\n  items: T[] = [];\n}\nnew Store<{ name: string }>();', ok: false, why: 'The type argument must satisfy the constraint: it needs an id.' }
  ], 'Each card is checked by the real compiler.');

  /* ---- 4.5 utility types in 3D ---- */
  reg('utility-3d', function (host) {
    var PROPS = [
      { key: 'id', type: 'number', opt: false },
      { key: 'name', type: 'string', opt: false },
      { key: 'email', type: 'string', opt: true },
      { key: 'password', type: 'string', opt: false }
    ];
    var OPS = {
      'User': { code: 'User', keep: [1, 1, 1, 1] },
      'Partial': { code: 'Partial<User>', keep: [1, 1, 1, 1], opt: 'all' },
      'Required': { code: 'Required<User>', keep: [1, 1, 1, 1], opt: 'none' },
      'Readonly': { code: 'Readonly<User>', keep: [1, 1, 1, 1], ro: true },
      'Pick': { code: 'Pick<User, "id" | "name">', keep: [1, 1, 0, 0] },
      'Omit': { code: 'Omit<User, "password">', keep: [1, 1, 1, 0] },
      'Record': { code: 'Record<"id" | "name" | "email" | "password", boolean>', keep: [1, 1, 1, 1], opt: 'none', all: 'boolean' }
    };
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Apply:' })]);
    var btns = {};
    Object.keys(OPS).forEach(function (k) {
      btns[k] = el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { apply(k); } });
      row.appendChild(btns[k]);
    });
    host.appendChild(row);
    var S = scene3d(host, { distance: 13, lookY: 0, hint: 'Drag to turn · each block is one property of the resulting type' });
    var out = el('pre', { class: 'w-code' });
    host.appendChild(out);
    if (!S) return;
    var blocks = PROPS.map(function (p, i) {
      var x = -4.5 + i * 3;
      var m = S.box(2.4, 1.3, 1.3, 0x3178c6);
      m.position.set(x, 0, 0);
      var lab = S.label('', [x, 0, 0.9], 'accent');
      var tag = S.label('', [x, -1.2, 0], 'small');
      return { p: p, m: m, lab: lab, tag: tag, x: x };
    });
    function apply(name) {
      var op = OPS[name];
      Object.keys(btns).forEach(function (k) { btns[k].className = 'btn small' + (k === name ? ' primary' : ''); });
      var lines = [];
      blocks.forEach(function (b, i) {
        var keep = !!op.keep[i];
        var opt = op.opt === 'all' ? true : op.opt === 'none' ? false : b.p.opt;
        var type = op.all || b.p.type;
        var from = b.m.position.y, to = keep ? 0 : -3.2;
        var fromS = b.m.scale.x, toS = keep ? 1 : 0.4;
        S.tween(450, function (t) {
          b.m.position.y = from + (to - from) * t;
          var s = fromS + (toS - fromS) * t;
          b.m.scale.set(s, s, s);
        });
        b.m.material.color.setHex(!keep ? 0xb0b6c8 : op.ro ? 0x6b7280 : opt ? 0x8fb8e6 : 0x3178c6);
        b.m.material.transparent = opt || !keep;
        b.m.material.opacity = !keep ? 0.25 : opt ? 0.55 : 1;
        b.lab.set((op.ro ? '🔒 ' : '') + b.p.key + (opt ? '?' : ''));
        b.lab.node.style.opacity = keep ? '1' : '0.25';
        b.tag.set(keep ? type : 'removed');
        if (keep) lines.push('  ' + (op.ro ? 'readonly ' : '') + b.p.key + (opt ? '?' : '') + ': ' + type + ';');
      });
      out.innerHTML = window.highlightCode('type Result = ' + op.code + ';\n// is the same as\ntype Result = {\n' + lines.join('\n') + '\n};', 'ts');
    }
    apply('User');
  });

  reg('utility-lab', function (host) {
    typeLab(host, {
      code: 'async function load(id: number, full?: boolean) {\n  return { id, title: "Post " + id, full: !!full };\n}\n\ntype Args = Parameters<typeof load>;\ntype Ret = ReturnType<typeof load>;\ntype Post = Awaited<Ret>;\ndeclare const args: Args;\ndeclare const post: Post;',
      note: 'Utility types read types straight out of your functions. Change load and watch the derived types follow.',
      presets: [
        { label: 'unions', code: 'type Event = "click" | "keydown" | "scroll" | null;\ndeclare const a: Exclude<Event, "scroll">;\ndeclare const b: Extract<Event, "click" | "tap">;\ndeclare const c: NonNullable<Event>;' },
        { label: 'compose', code: 'type User = { id: number; name: string; email: string; admin: boolean };\ndeclare const patch: Partial<Pick<User, "name" | "email">>;\ndeclare const safe: Readonly<Omit<User, "admin">>;\ndeclare const flags: Record<keyof User, boolean>;' }
      ]
    });
  });
})();
