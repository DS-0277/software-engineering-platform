/* Interactive widgets, part D: added in the visuals review (chapters 1 to 4) */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }
  function show(v) {
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(show).join(', ') + ']';
    if (v && typeof v === 'object') return '{ ' + Object.keys(v).map(function (k) { return k + ': ' + show(v[k]); }).join(', ') + ' }';
    return String(v);
  }
  function selectOf(options, label) {
    var s = el('select', { class: 'w-input', 'aria-label': label || 'choose' });
    options.forEach(function (o, i) { s.appendChild(el('option', { value: String(i), text: o })); });
    return s;
  }

  /* ---- 1.3 operators: what == and + do to types, step by step ---- */
  reg('coercion-stepper', function (host) {
    var cases = [
      { expr: '"5" + 3', steps: ['<code>+</code> sees a <b>string</b> on one side, so it joins text instead of adding.', 'The number <code>3</code> is turned into the string <code>"3"</code>.', '<code>"5" + "3"</code> joins them.'] },
      { expr: '"5" - 3', steps: ['<code>-</code> only does math. It has no text meaning.', 'So the string <code>"5"</code> is turned into the number <code>5</code>.', '<code>5 - 3</code> is worked out.'] },
      { expr: '"5" * "2"', steps: ['<code>*</code> only does math.', 'Both strings become numbers: <code>5</code> and <code>2</code>.', '<code>5 * 2</code> is worked out.'] },
      { expr: '5 == "5"', steps: ['<code>==</code> compares a number with a string.', 'The rule: turn the string into a number. <code>"5"</code> becomes <code>5</code>.', 'Now it compares <code>5 == 5</code>. (With <code>===</code> it would stop at step 1: different types, so false.)'] },
      { expr: '"" == 0', steps: ['Again a string and a number.', 'The empty string <code>""</code> becomes the number <code>0</code>.', '<code>0 == 0</code>. A classic surprise, and a good reason to use <code>===</code>.'] },
      { expr: 'null == 0', steps: ['<code>null</code> has a special rule with <code>==</code>.', '<code>null</code> is only loosely equal to <code>null</code> and <code>undefined</code>. It is NOT converted to 0 here.', 'So the answer is false, even though <code>null &gt;= 0</code> is true. Confusing, right? Use <code>===</code>.'] },
      { expr: 'true + 1', steps: ['<code>+</code> with no strings means math.', '<code>true</code> becomes <code>1</code> (and <code>false</code> would become <code>0</code>).', '<code>1 + 1</code> is worked out.'] },
      { expr: '[] + {}', steps: ['Neither side is a number or string, so both are turned into <b>primitives</b> first.', 'An empty array becomes <code>""</code>. A plain object becomes <code>"[object Object]"</code>.', 'Now there are strings, so <code>+</code> joins them.'] }
    ];
    var pick = selectOf(cases.map(function (c) { return c.expr; }), 'expression');
    var list = el('ol', { class: 'prose', style: 'min-height:96px' });
    var res = el('div', { class: 'w-msg ok' });
    var i = 0;
    var next = btn('Next step →', function () { if (i < 3) { i++; draw(); } }, true);
    function draw() {
      var c = cases[+pick.value];
      list.innerHTML = c.steps.slice(0, i).map(function (s) { return '<li>' + s + '</li>'; }).join('');
      var value = new Function('return (' + c.expr + ');')();
      res.textContent = i === 3 ? c.expr + '  →  ' + show(value) + '   (type: ' + typeof value + ')' : '';
      next.disabled = i >= 3;
    }
    pick.addEventListener('change', function () { i = 0; draw(); });
    host.appendChild(el('p', { class: 'w-note', text: 'Pick an expression, then step through what JavaScript does to the types before it works out the answer.' }));
    host.appendChild(el('div', { class: 'w-row' }, [pick, next, resetBtn(function () { i = 0; draw(); })]));
    host.appendChild(list);
    host.appendChild(res);
    draw();
  });

  /* ---- 1.4 strings: methods give back NEW strings ---- */
  reg('string-methods', function (host) {
    var input = el('input', { class: 'w-input', value: '  Hello, JavaScript!  ', maxlength: '40', 'aria-label': 'text' });
    var out = el('div', { class: 'w-out' });
    var methods = [
      ['toUpperCase()', function (s) { return s.toUpperCase(); }],
      ['toLowerCase()', function (s) { return s.toLowerCase(); }],
      ['trim()', function (s) { return s.trim(); }],
      ['length', function (s) { return s.length; }],
      ['includes("Java")', function (s) { return s.includes('Java'); }],
      ['indexOf("a")', function (s) { return s.indexOf('a'); }],
      ['at(-3)', function (s) { return s.at(-3); }],
      ['replace("a", "4")', function (s) { return s.replace('a', '4'); }],
      ['replaceAll("a", "4")', function (s) { return s.replaceAll('a', '4'); }],
      ['split(" ")', function (s) { return s.split(' '); }],
      ['padStart(26, "*")', function (s) { return s.padStart(26, '*'); }],
      ['trim().repeat(2)', function (s) { return s.trim().repeat(2); }]
    ];
    var row = el('div', { class: 'w-row' });
    methods.forEach(function (m) {
      row.appendChild(btn('.' + m[0], function () {
        var s = input.value, r = m[1](s);
        out.textContent = 'text.' + m[0] + '\n→ ' + show(r) + '\n\ntext is still ' + JSON.stringify(s) + '  (strings never change; methods give you a new value)';
      }));
    });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'const text =' }), input]));
    host.appendChild(row);
    host.appendChild(out);
    out.textContent = 'Click a method to call it on text.';
  });

  /* ---- 1.5 numbers: the 64 bits inside every number ---- */
  reg('float-bits', function (host) {
    var input = el('input', { class: 'w-input', value: '0.1', 'aria-label': 'number' });
    var bits = el('div', { style: 'font:600 13px var(--mono);word-break:break-all;line-height:1.7' });
    var out = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    ['0.1', '0.2', '0.1 + 0.2', '0.3', '0.5', '1', '-2.75', '9007199254740993'].forEach(function (t) {
      row.appendChild(btn(t, function () { input.value = t; draw(); }));
    });
    function draw() {
      var v;
      try { v = Number(new Function('return (' + input.value + ');')()); } catch (e) { v = NaN; }
      var dv = new DataView(new ArrayBuffer(8));
      dv.setFloat64(0, v);
      var s = '';
      for (var i = 0; i < 8; i++) s += ('00000000' + dv.getUint8(i).toString(2)).slice(-8);
      bits.innerHTML = '<span style="background:#fde2e1;padding:2px 3px;border-radius:4px" title="sign">' + s[0] + '</span> ' +
        '<span style="background:#e4f6ee;padding:2px 3px;border-radius:4px" title="exponent">' + s.slice(1, 12) + '</span> ' +
        '<span style="background:#e9e7ff;padding:2px 3px;border-radius:4px" title="fraction">' + s.slice(12) + '</span>';
      var exact = isFinite(v) ? v.toPrecision(30).replace(/0+$/, '').replace(/\.$/, '') : String(v);
      out.textContent = 'You typed: ' + input.value + '\nJavaScript stores: ' + exact + '\nIt prints as: ' + v +
        (exact !== String(v) ? '\n\nThe stored value is the closest number that fits in 64 bits. It is not exactly what you typed.' : '\n\nThis one is stored exactly.');
    }
    input.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', html: 'Every JavaScript number is 64 bits: <span style="color:#c0352b">1 sign bit</span>, <span style="color:#0f7b55">11 exponent bits</span> and <span style="color:#4f46e5">52 fraction bits</span>. Fractions like 0.1 can not be written exactly in binary, just like 1/3 can not be written exactly in decimal.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Number:' }), input]));
    host.appendChild(row);
    host.appendChild(bits);
    host.appendChild(out);
    draw();
  });

  /* ---- 2.4 array methods: which items does each method visit? ---- */
  reg('find-race', function (host) {
    var data = [3, 8, 12, 5, 20, 7];
    var methods = [
      { label: 'find(n => n > 10)', test: function (n) { return n > 10; }, kind: 'find' },
      { label: 'findIndex(n => n > 10)', test: function (n) { return n > 10; }, kind: 'findIndex' },
      { label: 'some(n => n > 10)', test: function (n) { return n > 10; }, kind: 'some' },
      { label: 'every(n => n > 4)', test: function (n) { return n > 4; }, kind: 'every' },
      { label: 'filter(n => n > 10)', test: function (n) { return n > 10; }, kind: 'filter' },
      { label: 'findLast(n => n < 10)', test: function (n) { return n < 10; }, kind: 'findLast' }
    ];
    var pick = selectOf(methods.map(function (m) { return 'nums.' + m.label; }), 'method');
    var cells = el('div', { class: 'w-row center' });
    var msg = el('div', { class: 'w-msg' });
    var run = 0;
    var boxes = data.map(function (n, i) {
      var c = el('div', { class: 'w-cell', html: n + '<span class="idx">[' + i + ']</span>', style: 'min-width:52px;height:52px' });
      cells.appendChild(c);
      return c;
    });
    function go() {
      var my = ++run, m = methods[+pick.value];
      boxes.forEach(function (b) { b.className = 'w-cell'; });
      msg.className = 'w-msg'; msg.textContent = '';
      var order = data.map(function (_, i) { return i; });
      if (m.kind === 'findLast') order.reverse();
      var visited = 0, found = [], k = 0;
      (function step() {
        if (my !== run) return;
        if (k > 0) boxes[order[k - 1]].classList.remove('on');
        if (k >= order.length) return finish(false);
        var i = order[k++];
        visited++;
        var pass = m.test(data[i]);
        boxes[i].classList.add('on');
        setTimeout(function () {
          if (my !== run) return;
          boxes[i].classList.remove('on');
          boxes[i].classList.add(pass ? 'ok' : 'dim');
          if (pass) found.push(i);
          var stop = (pass && (m.kind === 'find' || m.kind === 'findIndex' || m.kind === 'some' || m.kind === 'findLast')) || (!pass && m.kind === 'every');
          if (stop) return finish(true);
          setTimeout(step, 150);
        }, 380);
      })();
      function finish(early) {
        var result = { find: data.find(m.test), findIndex: data.findIndex(m.test), some: data.some(m.test), every: data.every(m.test), filter: data.filter(m.test), findLast: data.findLast ? data.findLast(m.test) : found.map(function (i) { return data[i]; })[0] }[m.kind];
        msg.className = 'w-msg ok';
        msg.textContent = 'Result: ' + show(result) + '. Visited ' + visited + ' of ' + data.length + ' items' + (early ? ', then stopped early.' : '.');
      }
    }
    host.appendChild(el('p', { class: 'w-note', text: 'const nums = [3, 8, 12, 5, 20, 7]. Pick a method and press Run to see which items it checks and when it stops.' }));
    host.appendChild(el('div', { class: 'w-row' }, [pick, btn('▶ Run', go, true)]));
    host.appendChild(cells);
    host.appendChild(msg);
  });

  /* ---- 2.5 destructuring: what each name gets ---- */
  reg('destructure-lab', function (host) {
    var setup = 'const user = {\n  name: "Ada",\n  age: 36,\n  address: { city: "London", zip: "N1" }\n};\nconst colors = ["red", "green", "blue", "gold"];';
    var patterns = [
      { code: 'const { name, age } = user;', names: ['name', 'age'], why: 'Each name pulls out the property with the same name.' },
      { code: 'const { name: who } = user;', names: ['who'], why: '<code>name: who</code> means "take user.name, but call it who".' },
      { code: 'const { country = "UK" } = user;', names: ['country'], why: 'user has no country, so the default value is used.' },
      { code: 'const { address: { city } } = user;', names: ['city'], why: 'Patterns can nest. This reaches into user.address. (No variable called address is made.)' },
      { code: 'const { name, ...others } = user;', names: ['name', 'others'], why: '<code>...others</code> collects every property that was not named.' },
      { code: 'const [first, second] = colors;', names: ['first', 'second'], why: 'Arrays unpack by <b>position</b>, not by name.' },
      { code: 'const [first, , third] = colors;', names: ['first', 'third'], why: 'An empty slot skips an item.' },
      { code: 'const [head, ...rest] = colors;', names: ['head', 'rest'], why: 'The rest collects what is left into a new array.' },
      { code: 'const [a = 1, b = 2] = [undefined, 5];', names: ['a', 'b'], why: 'Defaults are used only when the value is <code>undefined</code>.' }
    ];
    var pick = selectOf(patterns.map(function (p) { return p.code; }), 'pattern');
    var table = el('div', { class: 'w-grid', style: 'grid-template-columns:auto 1fr;max-width:520px' });
    var why = el('div', { class: 'w-note' });
    function draw() {
      var p = patterns[+pick.value];
      var vals = new Function(setup + '\n' + p.code + '\nreturn [' + p.names.join(', ') + '];')();
      table.innerHTML = '';
      p.names.forEach(function (n, i) {
        table.appendChild(el('div', { class: 'w-cell on', text: n, style: 'padding:0 12px' }));
        table.appendChild(el('div', { class: 'w-cell', text: show(vals[i]), style: 'justify-content:start;padding:0 12px;place-items:center start' }));
      });
      why.innerHTML = p.why;
    }
    pick.addEventListener('change', draw);
    host.appendChild(codeBox(setup));
    host.appendChild(el('div', { class: 'w-row' }, [pick]));
    host.appendChild(table);
    host.appendChild(why);
    draw();
  });

  /* ---- 3.2 higher-order: build a pipeline of small functions ---- */
  reg('pipe-builder', function (host) {
    var fns = {
      double: function (x) { return x * 2; },
      addOne: function (x) { return x + 1; },
      square: function (x) { return x * x; },
      negate: function (x) { return -x; },
      half: function (x) { return x / 2; }
    };
    var chain = ['addOne', 'double'];
    var input = el('input', { type: 'number', class: 'w-input', value: '3', style: 'width:90px', 'aria-label': 'start value' });
    var flow = el('div', { class: 'w-row', style: 'font:600 16px var(--mono)' });
    var code = el('pre', { class: 'w-code' });
    var palette = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Add:' })]);
    Object.keys(fns).forEach(function (k) { palette.appendChild(btn(k, function () { if (chain.length < 6) { chain.push(k); draw(); } })); });
    palette.appendChild(btn('⟲ remove last', function () { chain.pop(); draw(); }));
    function draw() {
      var x = +input.value || 0;
      flow.innerHTML = '';
      flow.appendChild(el('span', { class: 'w-cell ok', text: String(x), style: 'padding:0 10px' }));
      chain.forEach(function (k) {
        x = fns[k](x);
        flow.appendChild(el('span', { text: '→ ' + k + ' →' }));
        flow.appendChild(el('span', { class: 'w-cell', text: String(x), style: 'padding:0 10px' }));
      });
      code.textContent = 'const double = x => x * 2;\nconst addOne = x => x + 1;\n// ...\nconst pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);\n\nconst run = pipe(' + chain.join(', ') + ');\nrun(' + input.value + ');   // ' + x;
    }
    input.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'pipe() takes small functions and returns ONE new function that runs them left to right. The value flows through each one.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Start with' }), input]));
    host.appendChild(palette);
    host.appendChild(flow);
    host.appendChild(code);
    draw();
  });

  /* ---- 3.3 this: the binding rules, in priority order ---- */
  reg('this-rules', function (host) {
    var setup = 'class Counter {\n  constructor(name) { this.name = name; }\n  show() { return this?.name; }\n  arrowShow = () => this.name;   // an arrow in a class field\n}\nconst a = new Counter("a");\nconst b = new Counter("b");';
    var calls = [
      { code: 'a.show()', rule: 'Implicit binding', this_: 'a', why: 'The object before the dot is <code>this</code>.' },
      { code: 'const f = a.show;\nf()', rule: 'Default binding', this_: 'undefined', why: 'No dot, no call/bind, no new. In classes and modules (strict mode) <code>this</code> is <code>undefined</code>. This is how <code>this</code> "goes missing".' },
      { code: 'a.show.call(b)', rule: 'Explicit binding', this_: 'b', why: '<code>call</code> and <code>apply</code> set <code>this</code> for one call. They beat the dot.' },
      { code: 'const g = a.show.bind(b);\ng()', rule: 'Hard binding (bind)', this_: 'b', why: '<code>bind</code> returns a new function whose <code>this</code> is fixed forever.' },
      { code: 'const h = a.show.bind(b);\nh.call(a)', rule: 'bind wins over call', this_: 'b', why: 'Once bound, even <code>call</code> can not change it.' },
      { code: 'const k = a.arrowShow;\nk()', rule: 'Arrow function (lexical)', this_: 'a', why: 'Arrows have no <code>this</code> of their own. They use the <code>this</code> from where they were created, so they never go missing.' },
      { code: 'new Counter("c")', rule: 'new binding', this_: 'a brand new object', why: '<code>new</code> makes a fresh object and runs the constructor with <code>this</code> pointing at it. It has the highest priority.' }
    ];
    var rules = ['new', 'bind / call / apply', 'the dot (obj.fn())', 'default (undefined)'];
    var ladder = el('div', { class: 'w-grid', style: 'grid-template-columns:1fr;max-width:420px' });
    var rulesCells = rules.map(function (r, i) { var c = el('div', { class: 'w-cell', text: (i + 1) + '. ' + r, style: 'justify-content:start;padding:0 12px;place-items:center start' }); ladder.appendChild(c); return c; });
    var out = el('div', { class: 'w-out' });
    var why = el('div', { class: 'w-note' });
    var row = el('div', { class: 'w-row' });
    calls.forEach(function (c) {
      row.appendChild(btn(c.code.split('\n').pop(), function () {
        var result;
        try { result = new Function(setup + '\n' + c.code.replace(/\n([^\n]*)$/, '\nreturn $1;').replace(/^([^\n]*)$/, 'return $1;'))(); }
        catch (e) { result = e.name + ': ' + e.message; }
        out.textContent = c.code + '\n→ ' + (result && typeof result === 'object' ? 'Counter { name: "' + result.name + '" }' : show(result)) + '\n\nRule: ' + c.rule + '   ·   this = ' + c.this_;
        why.innerHTML = c.why;
        var hit = { 'new binding': 0, 'Explicit binding': 1, 'Hard binding (bind)': 1, 'bind wins over call': 1, 'Implicit binding': 2, 'Default binding': 3 }[c.rule];
        if (hit == null) hit = -1;
        rulesCells.forEach(function (cell, i) { cell.className = 'w-cell' + (i === hit ? ' on' : ''); });
      }));
    });
    host.appendChild(codeBox(setup));
    host.appendChild(el('p', { class: 'w-note', html: 'Click a call. JavaScript checks the rules from the top: the first one that applies decides <code>this</code>. Arrow functions skip the ladder completely.' }));
    host.appendChild(row);
    host.appendChild(ladder);
    host.appendChild(out);
    host.appendChild(why);
    out.textContent = 'Click a call above.';
  });

  /* ---- 3.4 errors: read a stack trace from the top ---- */
  reg('stack-trace-reader', function (host) {
    var src = ['function getPrice(item) {', '  return item.price;', '}', 'function total(cart) {', '  let sum = 0;', '  for (let i = 0; i <= cart.length; i++) {', '    sum += getPrice(cart[i]);', '  }', '  return sum;', '}', 'function checkout(cart) {', '  return "Total: " + total(cart);', '}', '', 'checkout([{ price: 5 }, { price: 7 }]);'];
    var trace = [
      { text: "TypeError: Cannot read properties of undefined (reading 'price')", line: 2, note: 'Line 1 says <b>what</b> went wrong: something was <code>undefined</code> and the code tried to read <code>.price</code> from it.' },
      { text: '    at getPrice (shop.js:2:15)', line: 2, note: 'The first "at" line is <b>where</b> it crashed: inside <code>getPrice</code>, line 2. But the bug is often not here. getPrice was handed a bad value.' },
      { text: '    at total (shop.js:7:12)', line: 7, note: 'Who called getPrice? <code>total</code>, on line 7. Look at the loop on line 6: <code>i &lt;= cart.length</code> runs one time too many, so <code>cart[2]</code> is <code>undefined</code>. <b>This is the real bug</b>: it should be <code>&lt;</code>.' },
      { text: '    at checkout (shop.js:12:24)', line: 12, note: 'Who called total? <code>checkout</code>. Each line goes one call further back.' },
      { text: '    at shop.js:15:1', line: 15, note: 'The bottom is where it all started: the top-level code on line 15.' }
    ];
    var code = el('pre', { class: 'w-code' });
    var tr = el('div', { class: 'w-out', style: 'cursor:pointer' });
    var note = el('div', { class: 'w-note', style: 'min-height:48px' });
    function pickLine(k) {
      var t = trace[k];
      code.innerHTML = src.map(function (s, i) { return '<span class="line' + (i + 1 === t.line ? ' on' : '') + '">' + String(i + 1).padStart(2) + '  ' + esc(s || ' ') + '</span>'; }).join('');
      Array.prototype.forEach.call(tr.children, function (c, i) { c.style.background = i === k ? '#3a3f8f' : ''; });
      note.innerHTML = t.note;
    }
    trace.forEach(function (t, k) {
      tr.appendChild(el('div', { text: t.text, style: 'border-radius:4px;padding:0 4px', tabindex: '0', role: 'button', onclick: function () { pickLine(k); }, onkeydown: function (e) { if (e.key === 'Enter') pickLine(k); } }));
    });
    host.appendChild(el('p', { class: 'w-note', text: 'Click each line of the error, top to bottom. Each one points at a line of code.' }));
    host.appendChild(tr);
    host.appendChild(note);
    host.appendChild(code);
    pickLine(0);
  });

  /* ---- 3.5 regex: how the engine scans, and greedy vs lazy ---- */
  reg('regex-scan', function (host) {
    var cases = [
      { re: /\d+/, text: 'Order 66 shipped' },
      { re: /<.+>/, text: '<b>bold</b> text' },
      { re: /<.+?>/, text: '<b>bold</b> text' },
      { re: /colou?r/, text: 'my favourite color' },
      { re: /\bcat\b/, text: 'concatenate the cat' },
      { re: /x+/, text: 'no match here' }
    ];
    var pick = selectOf(cases.map(function (c) { return String(c.re) + '  on  "' + c.text + '"'; }), 'pattern');
    var cells = el('div', { class: 'w-row', style: 'gap:3px' });
    var log = el('div', { class: 'w-out', style: 'max-height:150px;overflow:auto' });
    var run = 0;
    function go() {
      var my = ++run, c = cases[+pick.value];
      var sticky = new RegExp(c.re.source, 'y');
      cells.innerHTML = '';
      var boxes = c.text.split('').map(function (ch, i) {
        var b = el('div', { class: 'w-cell', html: (ch === ' ' ? '␣' : esc(ch)) + '<span class="idx">' + i + '</span>', style: 'min-width:26px;height:40px' });
        cells.appendChild(b);
        return b;
      });
      log.textContent = '';
      var pos = 0;
      (function step() {
        if (my !== run) return;
        boxes.forEach(function (b) { b.classList.remove('on'); });
        if (pos > c.text.length) { log.textContent += '\nNo match anywhere: the result is null.'; return; }
        sticky.lastIndex = pos;
        var m = sticky.exec(c.text);
        if (boxes[pos]) boxes[pos].classList.add('on');
        if (m) {
          for (var i = pos; i < pos + m[0].length; i++) boxes[i].classList.add('ok');
          log.textContent += (log.textContent ? '\n' : '') + 'Try at ' + pos + ': MATCH "' + m[0] + '". The engine stops at the first match.';
          if (/\.\+>/.test(c.re.source)) log.textContent += '\n.+ is GREEDY: it grabs as much as it can, then backs off only until > fits. Add ? (.+?) to make it lazy.';
          if (/\.\+\?/.test(c.re.source)) log.textContent += '\n.+? is LAZY: it takes as little as possible, so it stops at the first >.';
          return;
        }
        log.textContent += (log.textContent ? '\n' : '') + 'Try at ' + pos + ': no match starting here, move one step right.';
        log.scrollTop = log.scrollHeight;
        pos++;
        setTimeout(step, 230);
      })();
    }
    host.appendChild(el('p', { class: 'w-note', text: 'A regex engine tries to match starting at position 0. If that fails, it moves one character to the right and tries again.' }));
    host.appendChild(el('div', { class: 'w-row' }, [pick, btn('▶ Scan', go, true)]));
    host.appendChild(cells);
    host.appendChild(log);
  });

  /* ---- 4.1 classes: what new and super do, in order ---- */
  reg('super-chain', function (host) {
    stepper(host, {
      code: ['class Animal {', '  constructor(name) {', '    this.name = name;', '  }', '}', 'class Dog extends Animal {', '  constructor(name, breed) {', '    super(name);', '    this.breed = breed;', '  }', '}', 'const rex = new Dog("Rex", "Lab");'],
      steps: [
        { line: 12, note: '<code>new Dog(...)</code> starts. Dog extends Animal, so Dog may not touch <code>this</code> until the parent has built the object.', obj: null },
        { line: 7, note: 'Dog\'s constructor runs with name = "Rex", breed = "Lab". Using <code>this</code> here, before <code>super()</code>, would throw a ReferenceError.', obj: null },
        { line: 8, note: '<code>super(name)</code> calls Animal\'s constructor. This is the moment the object is created.', obj: {} },
        { line: 3, note: 'Inside Animal: <code>this.name = name</code>. The parent fills in its part.', obj: { name: '"Rex"' } },
        { line: 9, note: 'Back in Dog, <code>this</code> now exists. Dog adds its own part: <code>this.breed</code>.', obj: { name: '"Rex"', breed: '"Lab"' } },
        { line: 12, note: 'Done. <code>rex</code> holds the finished object. <code>rex instanceof Dog</code> and <code>rex instanceof Animal</code> are both true.', obj: { name: '"Rex"', breed: '"Lab"' }, done: true }
      ],
      render: function (box, st) {
        if (!st.obj) { box.appendChild(el('div', { class: 'w-note', text: 'No object yet.' })); return; }
        var card = el('div', { class: 'w-grid', style: 'grid-template-columns:auto 1fr' });
        var keys = Object.keys(st.obj);
        box.appendChild(el('div', { class: 'w-label', text: st.done ? 'rex (a Dog)' : 'this' }));
        if (!keys.length) card.appendChild(el('div', { class: 'w-cell', text: '{ } empty', style: 'grid-column:span 2' }));
        keys.forEach(function (k) { card.appendChild(el('div', { class: 'w-cell on', text: k, style: 'padding:0 10px' })); card.appendChild(el('div', { class: 'w-cell', text: st.obj[k], style: 'padding:0 10px' })); });
        box.appendChild(card);
      }
    });
  });

  /* ---- 4.3 getters and setters: code that runs when you read or write ---- */
  reg('getter-setter', function (host) {
    var setup = 'class Temperature {\n  #celsius = 20;\n  get fahrenheit() { return this.#celsius * 9 / 5 + 32; }\n  set fahrenheit(f) {\n    const c = (f - 32) * 5 / 9;\n    if (c < -273.15) throw new RangeError("Colder than absolute zero!");\n    this.#celsius = c;\n  }\n  get celsius() { return this.#celsius; }\n}\nconst t = new Temperature();';
    var T = new Function(setup + '\nreturn t;')();
    var slider = el('input', { type: 'range', class: 'w-range', min: '-500', max: '220', value: '68', 'aria-label': 'fahrenheit' });
    var log = el('div', { class: 'w-out', style: 'max-height:160px;overflow:auto' });
    var gauge = el('div', { class: 'w-row', style: 'font:700 20px var(--mono)' });
    function draw() { gauge.textContent = 'stored #celsius: ' + T.celsius.toFixed(1) + '   ·   t.fahrenheit: ' + T.fahrenheit.toFixed(1); }
    function write(line) { log.textContent = line + '\n' + log.textContent; }
    slider.addEventListener('change', function () {
      try { T.fahrenheit = +slider.value; write('t.fahrenheit = ' + slider.value + '   → setter ran, converted and stored ' + T.celsius.toFixed(1) + ' °C'); }
      catch (e) { write('t.fahrenheit = ' + slider.value + '   → setter threw ' + e.name + ': ' + e.message + ' (nothing was stored)'); }
      draw();
    });
    host.appendChild(codeBox(setup));
    host.appendChild(el('p', { class: 'w-note', text: 'Drag the slider and let go. That writes t.fahrenheit, which looks like a plain property but really runs the setter. Try going below -460.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 't.fahrenheit =' }), slider, btn('read t.fahrenheit', function () { write('t.fahrenheit   → getter ran and returned ' + T.fahrenheit.toFixed(1)); })]));
    host.appendChild(gauge);
    host.appendChild(log);
    draw();
  });
})();
