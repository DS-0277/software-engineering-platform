/* Python course, Chapter 3 widgets: function machine, argument binding, LEGB, call stack */
(function () {
  'use strict';

  /* ---- 3.1 a function is a machine ---- */
  reg('function-machine', function (host) {
    var machines = [
      ['def double(n):\n    return n * 2', 'double', function (v) { return v * 2; }, '7'],
      ['def square(n):\n    return n * n', 'square', function (v) { return v * v; }, '9'],
      ['def shout(text):\n    return text.upper() + "!"', 'shout', function (v) { return '"' + String(v).replace(/^"|"$/g, '').toUpperCase() + '!"'; }, '"hi"'],
      ['def is_even(n):\n    return n % 2 == 0', 'is_even', function (v) { return v % 2 === 0 ? 'True' : 'False'; }, '10']
    ];
    var cur = machines[0];
    var code = el('pre', { class: 'w-code' });
    var input = el('input', { class: 'w-input', style: 'width:110px' });
    var go = el('button', { class: 'btn small primary', type: 'button', text: '▶ Call it' });
    var stage = el('div', { style: 'display:flex;align-items:center;gap:14px;margin:12px 0;min-height:90px;flex-wrap:wrap' });
    var row = el('div', { class: 'w-row' });
    machines.forEach(function (m) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: m[1], onclick: function () { cur = m; input.value = m[3]; draw(); } })); });
    host.appendChild(row);
    host.appendChild(code);
    host.appendChild(el('div', { class: 'w-row' }, [el('b', { class: 'call-name' }), input, go]));
    host.appendChild(stage);
    function draw(result) {
      code.textContent = cur[0];
      host.querySelector('.call-name').textContent = cur[1] + '(';
      stage.innerHTML = '';
      var inBox = el('div', { class: 'w-obj', text: input.value || '?' });
      var mach = el('div', { style: 'padding:16px 22px;border-radius:16px;background:#4f46e5;color:#fff;font:800 18px var(--mono);box-shadow:0 6px 0 #3d35c4', text: '⚙ ' + cur[1] });
      var outBox = el('div', { class: 'w-obj' + (result !== undefined ? ' new' : ''), text: result !== undefined ? result : '…' });
      stage.appendChild(el('div', null, [el('div', { class: 'w-note', text: 'argument' }), inBox]));
      stage.appendChild(el('div', { text: '→', style: 'font-size:26px' }));
      stage.appendChild(mach);
      stage.appendChild(el('div', { text: '→', style: 'font-size:26px' }));
      stage.appendChild(el('div', null, [el('div', { class: 'w-note', text: 'return value' }), outBox]));
    }
    go.addEventListener('click', function () {
      var raw = input.value.trim();
      var v = /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw;
      draw();
      var mach = stage.children[2];
      mach.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 500 });
      setTimeout(function () {
        var r;
        if (cur[1] !== 'shout' && typeof v !== 'number') r = 'TypeError';
        else r = String(cur[2](v));
        draw(r);
      }, 520);
    });
    input.value = cur[3];
    draw();
  });

  /* ---- 3.2 how arguments bind to parameters (real Python: inspect.signature().bind) ---- */
  reg('args-binder', function (host) {
    var sig = 'def f(a, b=2, *args, c, d=4, **kwargs): ...';
    var calls = ['f(1, c=3)', 'f(1, 5, 6, 7, c=3)', 'f(1, c=3, d=0, color="red")', 'f(*[1, 2, 3], **{"c": 9})', 'f(1, 2)', 'f(a=1, c=2, b=3)', 'f(1, a=2, c=3)'];
    var inp = el('input', { class: 'w-input', style: 'width:100%;max-width:420px', value: calls[1], 'aria-label': 'a call' });
    var out = el('div', { class: 'w-out', text: 'Press Bind.' });
    var go = el('button', { class: 'btn small primary', type: 'button', text: 'Bind' });
    host.appendChild(el('div', { class: 'w-code', text: sig }));
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Try:' })]);
    calls.forEach(function (c) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: c, onclick: function () { inp.value = c; bind(); } })); });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row' }, [inp, go]));
    host.appendChild(out);
    function bind() {
      var call = inp.value.trim().replace(/^f\(/, '').replace(/\)$/, '');
      var src = 'import inspect\n' +
        'def f(a, b=2, *args, c, d=4, **kwargs): ...\n' +
        'def show(*a, **k):\n' +
        '    ba = inspect.signature(f).bind(*a, **k)\n' +
        '    ba.apply_defaults()\n' +
        '    for name, value in ba.arguments.items():\n' +
        '        print(f"{name:<7} = {value!r}")\n' +
        'show(' + call + ')';
      out.className = 'w-out';
      out.textContent = 'Running Python…';
      pyRun(src).then(function (res) {
        out.className = 'w-out' + (res.error ? ' err' : '');
        out.textContent = res.error ? res.error.split('\n')[0].replace(/^Line \d+: /, '') : pyText(res);
      });
    }
    go.addEventListener('click', bind);
  });

  /* ---- 3.3 LEGB lookup ---- */
  reg('legb-lookup', function (host) {
    var levels = [
      { key: 'L', name: 'Local', sub: 'inside inner()', color: '#4f46e5' },
      { key: 'E', name: 'Enclosing', sub: 'inside outer()', color: '#0f7b55' },
      { key: 'G', name: 'Global', sub: 'the module', color: '#c98a00' },
      { key: 'B', name: 'Built-in', sub: 'len, print, ...', color: '#8a91a8' }
    ];
    var where = { x: 'L', y: 'E', z: 'G', len: 'B', w: null };
    var code = el('pre', { class: 'w-code', text: 'z = "global z"\n\ndef outer():\n    y = "enclosing y"\n    def inner():\n        x = "local x"\n        print(NAME)     # which one is found?\n    inner()' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-note', text: 'Look up:' })]);
    var rings = el('div', { style: 'position:relative;margin:14px auto;max-width:520px' });
    var msg = el('div', { class: 'w-out' });
    host.appendChild(code);
    host.appendChild(row);
    host.appendChild(rings);
    host.appendChild(msg);
    var boxes = [];
    var parent = rings;
    levels.slice().reverse().forEach(function (lv, i) {
      var b = el('div', { style: 'border:3px solid ' + lv.color + ';border-radius:16px;padding:10px 12px 12px;background:#fff;transition:background .3s' }, [
        el('div', { style: 'font-weight:800;color:' + lv.color, text: lv.key + ' · ' + lv.name }), el('div', { class: 'w-note', style: 'margin:0 0 6px', text: lv.sub })]);
      b._lv = lv;
      parent.appendChild(b);
      parent = b;
      boxes.unshift(b);
    });
    var run = 0;
    function look(name) {
      var my = ++run;
      boxes.forEach(function (b) { b.style.background = '#fff'; });
      msg.textContent = 'Looking for ' + name + '…';
      var target = where[name];
      var i = 0;
      (function step() {
        if (my !== run) return;
        if (i > 0) boxes[i - 1].style.background = '#f4f5fa';
        if (i >= boxes.length) { msg.textContent = 'NameError: name \'' + name + '\' is not defined\nPython searched L, E, G and B and found nothing.'; return; }
        var b = boxes[i];
        b.style.background = b._lv.key === target ? '#e4f6ee' : '#fff4dc';
        if (b._lv.key === target) {
          msg.textContent = 'Found ' + name + ' in ' + b._lv.name + ' (' + b._lv.key + ') after checking ' + (i + 1) + ' scope' + (i ? 's' : '') + '.';
          return;
        }
        i++;
        setTimeout(step, 650);
      })();
    }
    Object.keys(where).forEach(function (n) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: n, onclick: function () { code.textContent = code.textContent.replace(/print\(.*?\)/, 'print(' + n + ')'); look(n); } })); });
    msg.textContent = 'Pick a name. Python searches from the inside out.';
  });

  /* ---- 3.5 call stack for factorial(4) ---- */
  reg('call-stack', function (host) {
    var steps = [];
    var n0 = 4, stack = [];
    function snap(note, line, ret) { steps.push({ line: line, note: note, frames: stack.map(function (o) { return Object.assign({}, o); }), ret: ret }); }
    for (var n = n0; n >= 1; n--) {
      stack.push({ n: n, waiting: n > 1 });
      snap(n > 1 ? 'Call <code>factorial(' + n + ')</code>. n is not 1, so it must wait for <code>factorial(' + (n - 1) + ')</code>. A new frame goes on top.' : 'Call <code>factorial(1)</code>: the <b>base case</b>! It can answer right away.', n > 1 ? 4 : 3);
    }
    var acc = 1;
    for (var m = 1; m <= n0; m++) {
      var top = stack.pop();
      acc = m === 1 ? 1 : acc * m;
      if (stack.length) {
        stack[stack.length - 1].got = acc;
        snap('<code>factorial(' + m + ')</code> returns <b>' + acc + '</b>. Its frame is removed, and the frame below gets the answer.', m === 1 ? 3 : 4, acc);
      } else {
        snap('The first call, <code>factorial(' + n0 + ')</code>, returns <b>' + acc + '</b>. The stack is empty again.', 4, acc);
      }
      void top;
    }
    stepper(host, {
      code: ['def factorial(n):', '    if n == 1:', '        return 1', '    return n * factorial(n - 1)', '', 'print(factorial(4))'],
      steps: steps,
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-note', text: 'The call stack (newest on top):' }));
        var col = el('div', { style: 'display:flex;flex-direction:column-reverse;gap:6px' });
        st.frames.forEach(function (f, i) {
          var isTop = i === st.frames.length - 1;
          col.appendChild(el('div', { style: 'border:2px solid ' + (isTop ? '#4f46e5' : '#c9cdf0') + ';background:' + (isTop ? '#eceafd' : '#fff') + ';border-radius:10px;padding:6px 10px;font:600 15px var(--mono)',
            text: 'factorial(n=' + f.n + ')' + (f.got !== undefined ? '  ← got ' + f.got + ', returns ' + f.n + ' * ' + f.got : f.waiting ? '  waiting…' : '') }));
        });
        if (!st.frames.length) col.appendChild(el('div', { class: 'w-obj new', text: 'result: ' + st.ret }));
        box.appendChild(col);
      }
    });
  });
})();
