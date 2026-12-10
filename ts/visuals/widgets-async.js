/* TypeScript course, Chapter 6 widgets: sequential vs parallel awaits, catch cards,
   a module graph in 3D, a generator stepper, a schema lab */
(function () {
  'use strict';

  /* ---- 6.1 one after another, or all at once ---- */
  reg('await-timeline', function (host) {
    var TASKS = [{ name: 'getUser()', ms: 300, color: '#3178c6' }, { name: 'getOrders()', ms: 500, color: '#22a06b' }, { name: 'getPrefs()', ms: 200, color: '#f59e0b' }];
    var mode = 'seq';
    var bSeq = el('button', { class: 'btn small', type: 'button', text: 'await one by one' });
    var bPar = el('button', { class: 'btn small', type: 'button', text: 'Promise.all' });
    var play = el('button', { class: 'btn small primary', type: 'button', text: '▶ Play' });
    host.appendChild(el('div', { class: 'w-row' }, [bSeq, bPar, play]));
    var code = el('pre', { class: 'w-code' });
    host.appendChild(code);
    var lanes = el('div', { style: 'position:relative;margin:10px 0 4px;padding-left:110px' });
    host.appendChild(lanes);
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    var SCALE = 0.5; // px per ms
    var bars = TASKS.map(function (t) {
      var row = el('div', { style: 'position:relative;height:34px;margin:6px 0;background:#f5f6fa;border-radius:8px' });
      var lab = el('div', { text: t.name, style: 'position:absolute;left:-110px;top:7px;font:600 13px var(--mono)' });
      var bar = el('div', { style: 'position:absolute;top:4px;height:26px;border-radius:6px;width:0;background:' + t.color + ';transition:none' });
      row.appendChild(lab); row.appendChild(bar);
      lanes.appendChild(row);
      return bar;
    });
    var clock = el('div', { style: 'position:absolute;top:0;bottom:0;width:2px;background:#e5484d;left:110px' });
    lanes.appendChild(clock);
    var anim = 0;
    function starts() {
      if (mode === 'par') return [0, 0, 0];
      var s = [], t = 0;
      TASKS.forEach(function (k) { s.push(t); t += k.ms; });
      return s;
    }
    function draw(now) {
      var s = starts();
      bars.forEach(function (bar, i) {
        var done = Math.max(0, Math.min(TASKS[i].ms, now - s[i]));
        bar.style.left = (s[i] * SCALE) + 'px';
        bar.style.width = (done * SCALE) + 'px';
      });
      clock.style.left = (110 + now * SCALE) + 'px';
    }
    function setMode(m) {
      mode = m;
      bSeq.className = 'btn small' + (m === 'seq' ? ' primary' : '');
      bPar.className = 'btn small' + (m === 'par' ? ' primary' : '');
      code.innerHTML = window.highlightCode(m === 'seq'
        ? 'const user = await getUser();      // 300 ms\nconst orders = await getOrders();  // then 500 ms\nconst prefs = await getPrefs();    // then 200 ms'
        : 'const [user, orders, prefs] = await Promise.all([\n  getUser(), getOrders(), getPrefs()\n]);   // all start at once', 'ts');
      msg.className = 'w-msg'; msg.textContent = 'Press Play.';
      anim++; draw(0);
    }
    play.addEventListener('click', function () {
      var my = ++anim, total = mode === 'seq' ? 1000 : 500, t0 = performance.now();
      msg.className = 'w-msg'; msg.textContent = 'Running…';
      (function frame() {
        if (my !== anim) return;
        var now = Math.min(total, (performance.now() - t0) * 0.6);
        draw(now);
        if (now < total) { requestAnimationFrame(frame); return; }
        msg.className = 'w-msg ok';
        msg.textContent = mode === 'seq'
          ? 'Done after 1000 ms: each request waited for the one before, although they do not depend on each other.'
          : 'Done after 500 ms: the time of the slowest request. The result is typed [User, Order[], Prefs].';
      })();
    });
    bSeq.addEventListener('click', function () { setMode('seq'); });
    bPar.addEventListener('click', function () { setMode('par'); });
    setMode('seq');
  });

  /* ---- 6.2 catching errors ---- */
  regCards('catch-cards', [
    { code: 'try {\n  JSON.parse("{");\n} catch (e) {\n  console.log(e.message);\n}', ok: false, why: 'e is unknown in strict mode; check it first.' },
    { code: 'try {\n  JSON.parse("{");\n} catch (e) {\n  if (e instanceof Error) console.log(e.message);\n}', ok: true, why: 'instanceof Error narrows e, so message is allowed.' },
    { code: 'function fail(msg: string): never {\n  throw new Error(msg);\n}\nfunction f(x?: string): string {\n  if (!x) fail("missing");\n  return x.toUpperCase();\n}', ok: true, why: 'fail returns never, so after it TypeScript knows x is a string.' },
    { code: 'type R = { ok: true; value: number } | { ok: false; error: string };\nfunction use(r: R) {\n  return r.value * 2;\n}', ok: false, why: 'value only exists when ok is true. Check r.ok first: that is the point of a Result.' },
    { code: 'class MyError extends Error {\n  constructor(public code: number) {\n    super("code " + code);\n  }\n}\nconst e: unknown = new MyError(4);\nif (e instanceof MyError) console.log(e.code);', ok: true, why: 'Custom error classes narrow with instanceof and keep their extra fields.' }
  ], 'Each card is checked by the real compiler.');

  /* ---- 6.3 a module graph in 3D ---- */
  reg('module-graph-3d', function (host) {
    var FILES = {
      'main.ts': { pos: [0, 2.6, 0], color: 0x4f46e5 },
      'api.ts': { pos: [-3.6, 0, 0.8], color: 0x3178c6 },
      'format.ts': { pos: [3.6, 0, 0.8], color: 0x3178c6 },
      'types.ts': { pos: [0, -2.6, 0], color: 0x9aa3c7 }
    };
    var EDGES = [
      ['main.ts', 'api.ts', 'value', 'import { loadUser } from "./api"'],
      ['main.ts', 'format.ts', 'value', 'import { money } from "./format"'],
      ['main.ts', 'types.ts', 'type', 'import type { User } from "./types"'],
      ['api.ts', 'types.ts', 'type', 'import type { User } from "./types"'],
      ['format.ts', 'types.ts', 'type', 'import type { Money } from "./types"']
    ];
    var view = 'ts';
    var bTs = el('button', { class: 'btn small', type: 'button', text: 'TypeScript (what you write)' });
    var bJs = el('button', { class: 'btn small', type: 'button', text: 'JavaScript (what runs)' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Show:' }), bTs, bJs]));
    var S = scene3d(host, { distance: 13, lookY: 0, hint: 'Drag to turn · green arrows load code, grey ones only bring in types' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    if (!S) return;
    var nodes = {};
    Object.keys(FILES).forEach(function (n) {
      var f = FILES[n];
      var m = S.box(2.4, 0.9, 0.9, f.color);
      m.position.set(f.pos[0], f.pos[1], f.pos[2]);
      nodes[n] = m;
      S.label(n, [f.pos[0], f.pos[1], f.pos[2] + 0.7], 'accent');
    });
    var lines = EDGES.map(function (e) {
      var a = FILES[e[0]].pos, b = FILES[e[1]].pos;
      var color = e[2] === 'type' ? 0xb0b6c8 : 0x22a06b;
      var arrow = S.arrow([a[0], a[1] - 0.5, a[2]], [b[0], b[1] + 0.5, b[2]], color);
      return { e: e, obj: arrow };
    });
    function set(v) {
      view = v;
      bTs.className = 'btn small' + (v === 'ts' ? ' primary' : '');
      bJs.className = 'btn small' + (v === 'js' ? ' primary' : '');
      lines.forEach(function (l) {
        var hide = v === 'js' && l.e[2] === 'type';
        l.obj.visible = !hide;
      });
      var typesUsed = v === 'ts';
      nodes['types.ts'].material.transparent = !typesUsed;
      nodes['types.ts'].material.opacity = typesUsed ? 1 : 0.2;
      msg.className = 'w-msg' + (v === 'js' ? ' ok' : '');
      msg.innerHTML = v === 'ts'
        ? 'Five imports. Three of them (grey) are <code>import type</code>: they only bring in types.'
        : 'After compiling, the three <code>import type</code> lines are gone. <b>types.ts</b> is never loaded at run time: it only held types.';
    }
    bTs.addEventListener('click', function () { set('ts'); });
    bJs.addEventListener('click', function () { set('js'); });
    set('ts');
  });

  /* ---- 6.4 a generator pauses at each yield ---- */
  reg('generator-stepper', function (host) {
    var steps = [
      { line: 6, out: [], st: 'not started', note: '<code>countdown(3)</code> creates the generator object, but <b>no code inside runs yet</b>.' },
      { line: [7, 2], out: [], st: 'running', note: 'The first <code>next()</code> starts the function: <code>i = 3</code>.' },
      { line: 3, out: ['{ value: 3, done: false }'], st: 'paused', note: '<code>yield 3</code> hands 3 to the caller and <b>pauses</b> right here.' },
      { line: [8, 3], out: ['{ value: 3, done: false }', '{ value: 2, done: false }'], st: 'paused', note: 'The next <code>next()</code> resumes after the yield, loops, and pauses again at <code>yield 2</code>.' },
      { line: [9, 3], out: ['{ value: 3, done: false }', '{ value: 2, done: false }', '{ value: 1, done: false }'], st: 'paused', note: 'Again: <code>yield 1</code>.' },
      { line: [10, 4], out: ['{ value: 3, done: false }', '{ value: 2, done: false }', '{ value: 1, done: false }', '{ value: undefined, done: true }'], st: 'finished', note: 'The loop ends and the function returns, so <code>done</code> is <b>true</b>. for...of stops here.' }
    ];
    stepper(host, {
      code: [
        'function* countdown(n: number) {',
        '  for (let i = n; i > 0; i--) {',
        '    yield i;',
        '  }',
        '}',
        'const g = countdown(3);',
        'g.next();',
        'g.next();',
        'g.next();',
        'g.next();'
      ],
      steps: steps,
      render: function (box, st) {
        var colors = { 'not started': '#9aa3c7', running: '#3178c6', paused: '#f59e0b', finished: '#22a06b' };
        box.appendChild(el('div', { class: 'w-note', text: 'Generator state:' }));
        box.appendChild(el('div', { text: st.st, style: 'display:inline-block;padding:6px 14px;border-radius:999px;color:#fff;font:700 14px var(--mono);background:' + colors[st.st] }));
        box.appendChild(el('div', { class: 'w-note', text: 'Results of next():' }));
        box.appendChild(el('div', { class: 'w-out', text: st.out.length ? st.out.join('\n') : '(none yet)' }));
      }
    });
  });

  /* ---- 6.5 a schema infers its type ---- */
  reg('schema-lab', function (host) {
    var LIB = 'type Schema<T> = { parse(v: unknown): T };\ntype Infer<S> = S extends Schema<infer T> ? T : never;\ndeclare function string(): Schema<string>;\ndeclare function number(): Schema<number>;\ndeclare function boolean(): Schema<boolean>;\ndeclare function array<T>(item: Schema<T>): Schema<T[]>;\ndeclare function optional<T>(s: Schema<T>): Schema<T | undefined>;\ndeclare function object<S extends Record<string, Schema<any>>>(shape: S): Schema<{ [K in keyof S]: Infer<S[K]> }>;\n\n';
    typeLab(host, {
      code: LIB + 'const Post = object({\n  title: string(),\n  likes: number(),\n  tags: array(string()),\n  draft: optional(boolean())\n});\ntype Post = Infer<typeof Post>;',
      lines: 16,
      note: 'Edit the schema at the bottom (add a field, nest an object): the type Post follows automatically. This is how Zod-style libraries work.'
    });
  });
})();
