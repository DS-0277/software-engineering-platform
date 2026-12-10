/* TypeScript course, Chapter 7 widgets: a strictness flag lab (real compiler), the DOM type
   tree in 3D, decorator order, brand cards */
(function () {
  'use strict';

  /* ---- 7.1 switch compiler flags and watch the errors change ---- */
  reg('flags-lab', function (host) {
    var FLAGS = [
      { k: 'strict', on: true, what: 'implicit any, null checks and more' },
      { k: 'noUncheckedIndexedAccess', on: false, what: 'list[0] may be undefined' },
      { k: 'exactOptionalPropertyTypes', on: false, what: '?: means absent, not undefined' },
      { k: 'noImplicitReturns', on: false, what: 'every path returns' },
      { k: 'noUnusedLocals', on: false, what: 'unused variables' }
    ];
    var CODE = [
      'function greet(name) {',
      '  return "Hi " + name;',
      '}',
      'let title: string = null;',
      'const list = ["a", "b"];',
      'const first: string = list[0];',
      'type Opts = { debug?: boolean };',
      'const opts: Opts = { debug: undefined };',
      'function sign(n: number) {',
      '  if (n > 0) return "+";',
      '}',
      'const forgotten = 42;',
      'console.log(greet, title, first, opts, sign);'
    ];
    var box = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 18px;margin:4px 0 8px' });
    FLAGS.forEach(function (f) {
      var cb = el('input', { type: 'checkbox' });
      cb.checked = f.on;
      cb.addEventListener('change', function () { f.on = cb.checked; refresh(); });
      box.appendChild(el('label', { style: 'display:flex;gap:6px;align-items:center;font:600 13px var(--mono);cursor:pointer' }, [cb, el('span', { text: f.k }), el('span', { class: 'w-note', style: 'margin:0;font-family:inherit', text: '(' + f.what + ')' })]));
    });
    host.appendChild(box);
    var pre = el('pre', { class: 'w-code' });
    host.appendChild(pre);
    var status = el('div', { class: 'w-note', text: 'Starting TypeScript…' });
    var list = el('div');
    host.appendChild(status);
    host.appendChild(list);
    var run = 0;
    function refresh() {
      var my = ++run;
      var cfg = {};
      FLAGS.forEach(function (f) { cfg[f.k] = f.on; });
      var header = '// @tsconfig: ' + JSON.stringify(cfg);
      var E = window.LANG_ENGINE;
      if (!E) { status.textContent = 'TypeScript is not available.'; return; }
      E.inspect(header + '\n' + CODE.join('\n')).then(function (info) {
        if (my !== run) return;
        var bad = {};
        var errs = info.error ? info.error.split(/\n\n(?=Line )/) : [];
        errs.forEach(function (e) { var m = /^Line (\d+):/.exec(e); if (m) bad[Number(m[1]) - 2] = true; /* line 1 is the @tsconfig header */ });
        pre.innerHTML = CODE.map(function (ln, i) {
          return '<span class="line' + (bad[i] ? ' on' : '') + '">' + window.highlightCode(ln, 'ts') + (bad[i] ? '   <b style="color:#ff8f8f">◀ error</b>' : '') + '</span>';
        }).join('');
        status.textContent = errs.length ? errs.length + ' error' + (errs.length > 1 ? 's' : '') + ' with these flags:' : 'No errors with these flags. Every bug in this code goes unnoticed!';
        list.innerHTML = '';
        errs.forEach(function (e) {
          var first = e.split('\n')[0].replace(/^Line (\d+):/, function (_, n) { return 'Line ' + (Number(n) - 1) + ':'; });
          list.appendChild(el('div', { class: 'w-out err', style: 'margin:4px 0', text: first }));
        });
      });
    }
    refresh();
  });

  /* ---- 7.2 the DOM element types as a 3D tree ---- */
  reg('dom-tree-3d', function (host) {
    var T = {
      EventTarget: { parent: null, pos: [0, 4.2, 0], adds: 'addEventListener()' },
      Node: { parent: 'EventTarget', pos: [0, 2.6, 0], adds: 'textContent, parentNode' },
      Element: { parent: 'Node', pos: [0, 1.0, 0], adds: 'id, classList, querySelector()' },
      HTMLElement: { parent: 'Element', pos: [0, -0.6, 0], adds: 'hidden, style, click()' },
      HTMLInputElement: { parent: 'HTMLElement', pos: [-5.2, -2.8, 0.6], adds: 'value, checked' },
      HTMLButtonElement: { parent: 'HTMLElement', pos: [0, -4.2, 1.0], adds: 'disabled, form' },
      HTMLCanvasElement: { parent: 'HTMLElement', pos: [5.2, -2.8, 0.6], adds: 'getContext()' }
    };
    var sel = el('select', { class: 'w-select' });
    ['HTMLInputElement', 'HTMLButtonElement', 'HTMLCanvasElement', 'HTMLElement', 'Element'].forEach(function (k) { sel.appendChild(el('option', { value: k, text: k })); });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Pick a type:' }), sel]));
    var S = scene3d(host, { distance: 17, lookY: 0, hint: 'Drag to turn · each type has everything from the types above it' });
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    if (!S) return;
    var boxes = {};
    Object.keys(T).forEach(function (k) {
      var t = T[k];
      var w = k.length * 0.14 + 0.6;
      var m = S.box(w, 0.75, 0.75, 0x9aa3c7);
      m.position.set(t.pos[0], t.pos[1], t.pos[2]);
      boxes[k] = m;
      S.label(k, [t.pos[0], t.pos[1], t.pos[2] + 0.55], 'accent');
      if (t.parent) { var p = T[t.parent].pos; S.arrow([t.pos[0], t.pos[1] + 0.4, t.pos[2]], [p[0], p[1] - 0.4, p[2]], 0xb0b6c8); }
    });
    function show() {
      var k = sel.value, chain = [], c = k;
      while (c) { chain.push(c); c = T[c].parent; }
      Object.keys(boxes).forEach(function (b) {
        var on = chain.indexOf(b) !== -1;
        boxes[b].material.color.setHex(b === k ? 0x4f46e5 : on ? 0x3178c6 : 0xaab2d0);
      });
      msg.className = 'w-msg ok';
      msg.innerHTML = 'A <b>' + k + '</b> has: ' + chain.map(function (n) { return '<code>' + T[n].adds + '</code> <span style="opacity:.6">(' + n + ')</span>'; }).join(' + ');
    }
    sel.addEventListener('change', show);
    show();
  });

  /* ---- 7.3 decorators: defined top-down, applied bottom-up ---- */
  reg('decorator-stepper', function (host) {
    var steps = [
      { line: 3, wraps: [], call: [], note: 'When the class is defined, decorator <b>expressions</b> are evaluated top-down: <code>timed("save")</code> runs first and returns a decorator.' },
      { line: 4, wraps: [], call: [], note: 'Then <code>logged</code> is evaluated (it is already a decorator, nothing to call).' },
      { line: [4, 5], wraps: ['logged'], call: [], note: 'Now they are <b>applied bottom-up</b>: the one closest to the method, <code>@logged</code>, wraps <code>save</code> first.' },
      { line: [3, 5], wraps: ['logged', 'timed'], call: [], note: '<code>@timed</code> wraps the result of <code>@logged</code>. The outermost layer is the decorator written at the top.' },
      { line: 8, wraps: ['logged', 'timed'], call: ['timed', 'logged', 'save'], note: 'A call goes through the layers from the outside in: <b>timed → logged → save</b>, and the result comes back out the same way.' }
    ];
    stepper(host, {
      code: [
        'class Store {',
        '',
        '  @timed("save")',
        '  @logged',
        '  save(x: number) { return x * 2; }',
        '}',
        '',
        'new Store().save(21);'
      ],
      steps: steps,
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-note', text: 'The method, wrapped:' }));
        var layers = ['save'].concat(st.wraps);
        var outer = null;
        layers.forEach(function (name, i) {
          var colors = ['#22a06b', '#3178c6', '#4f46e5'];
          var hot = st.call.indexOf(name) !== -1;
          var d = el('div', { style: 'border:2px solid ' + colors[i] + ';border-radius:12px;padding:8px 10px;margin-top:6px;background:' + (hot ? '#fff7e0' : '#fff') }, [
            el('div', { text: i === 0 ? 'save (original)' : '@' + name + ' wrapper' + (hot ? '  ← running' : ''), style: 'font:700 13px var(--mono);color:' + colors[i] })
          ]);
          if (outer) d.appendChild(outer);
          outer = d;
        });
        box.appendChild(outer);
      }
    });
  });

  /* ---- 7.5 brands ---- */
  regCards('brand-cards', [
    { code: 'type UserId = string;\ntype OrderId = string;\nfunction cancel(id: OrderId) {}\nconst u: UserId = "u1";\ncancel(u);', ok: true, why: 'Plain aliases are just names for string, so the mix-up compiles.' },
    { code: 'type UserId = string & { __brand: "User" };\ntype OrderId = string & { __brand: "Order" };\nfunction cancel(id: OrderId) {}\nconst u = "u1" as UserId;\ncancel(u);', ok: false, why: 'The brands differ, so a UserId is not an OrderId.' },
    { code: 'type OrderId = string & { __brand: "Order" };\nfunction cancel(id: OrderId) {}\ncancel("o1");', ok: false, why: 'A plain string has no brand. Create OrderIds through one function.' },
    { code: 'type OrderId = string & { __brand: "Order" };\nconst id = "o1" as OrderId;\nid.toUpperCase();', ok: true, why: 'A branded string is still a string for reading.' },
    { code: 'type Meters = number & { __u: "m" };\nconst a = 5 as Meters;\nconst b: number = a * 2;', ok: true, why: 'Arithmetic gives a plain number: only conversion functions should create new Meters.' }
  ], 'Each card is checked by the real compiler.');
})();
