/* Interactive widgets, part F: new lessons in chapters 1 and 2 */
(function () {
  'use strict';

  function btn(text, fn, primary) { return el('button', { class: 'btn small' + (primary ? ' primary' : ''), type: 'button', text: text, onclick: fn }); }
  function show(v) {
    if (typeof v === 'string') return JSON.stringify(v);
    if (typeof v === 'bigint') return v + 'n';
    if (typeof v === 'symbol') return v.toString();
    if (typeof v === 'function') return 'function';
    if (Array.isArray(v)) return '[' + v.map(show).join(', ') + ']';
    if (v && typeof v === 'object') return '{ ' + Object.keys(v).map(function (k) { return k + ': ' + show(v[k]); }).join(', ') + ' }';
    if (Object.is(v, -0)) return '-0';
    return String(v);
  }

  /* ---- 1.8 types: one value, every view of it ---- */
  reg('typeof-explorer', function (host) {
    var samples = ['"42"', '"42px"', '""', '" "', '"0"', '0', '-0', 'NaN', 'null', 'undefined', 'true', '[]', '[5]', '{}', '10n', 'Infinity'];
    var input = el('input', { class: 'w-input', value: '"42"', 'aria-label': 'a JavaScript value' });
    var table = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    samples.forEach(function (s) { row.appendChild(btn(s, function () { input.value = s; draw(); })); });
    function draw() {
      var v;
      try { v = new Function('return (' + input.value + ');')(); }
      catch (e) { table.textContent = 'That is not a valid value: ' + e.message; return; }
      function safe(fn) { try { return show(fn()); } catch (e) { return e.name + '!'; } }
      table.textContent =
        'value            ' + input.value + '\n' +
        'typeof           ' + JSON.stringify(typeof v) + (v === null ? '   ← the famous bug' : Array.isArray(v) ? '   ← arrays are objects' : '') + '\n' +
        'Number(value)    ' + safe(function () { return Number(v); }) + '\n' +
        'String(value)    ' + safe(function () { return String(v); }) + '\n' +
        'Boolean(value)   ' + safe(function () { return Boolean(v); }) + (Boolean(v) ? '   (truthy)' : '   (falsy)') + '\n' +
        'value == 0       ' + safe(function () { return v == 0; }) + '\n' +
        'value === 0      ' + safe(function () { return v === 0; });
    }
    input.addEventListener('input', draw);
    host.appendChild(el('p', { class: 'w-note', text: 'Type any value (or click one) to see its type and what it turns into when converted.' }));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Value:' }), input]));
    host.appendChild(row);
    host.appendChild(table);
    draw();
  });

  /* ---- 1.9 switch: matching and fall-through ---- */
  reg('switch-stepper', function (host) {
    var cases = ['"small"', '"medium"', '"large"'];
    var pick = el('select', { class: 'w-input', 'aria-label': 'size' }, cases.concat(['"huge"']).map(function (c) { return el('option', { value: c, text: c }); }));
    var brk = el('input', { type: 'checkbox', checked: 'checked', 'aria-label': 'break after small' });
    var code = el('pre', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    var run = 0;
    function lines() {
      return ['switch (size) {', '  case "small":', '    console.log("Small cup");', brk.checked ? '    break;' : '    // (no break!)', '  case "medium":', '    console.log("Medium cup");', '    break;', '  case "large":', '    console.log("Large cup");', '    break;', '  default:', '    console.log("Unknown size");', '}'];
    }
    function paint(on) {
      code.innerHTML = lines().map(function (t, k) { return '<span class="line' + (on.indexOf(k) !== -1 ? ' on' : '') + '">' + esc(t) + '</span>'; }).join('');
    }
    function go() {
      var my = ++run, L = lines(), v = pick.value, path = [0];
      var start = { '"small"': 1, '"medium"': 4, '"large"': 7 }[v];
      var notes = [];
      if (start == null) { path.push(1, 4, 7, 10); start = 10; notes.push('No case matched ' + v + ', so default runs.'); }
      else { for (var c = 1; c < start; c += 3) path.push(c); notes.push(v + ' === ' + L[start].trim().slice(5, -1) + ', so the code runs from that case.'); }
      var k = start, printed = [];
      path.push(k);
      while (++k < L.length - 1) {
        path.push(k);
        if (/break;/.test(L[k])) { notes.push('break: leave the switch.'); break; }
        var m = /console\.log\("(.*)"\)/.exec(L[k]);
        if (m) printed.push(m[1]);
        if (/no break/.test(L[k])) notes.push('No break, so it FALLS THROUGH into the next case without checking it!');
      }
      var i = 0;
      out.textContent = '';
      (function step() {
        if (my !== run) return;
        paint([path[i]]);
        if (++i < path.length) setTimeout(step, 330);
        else { paint([]); out.textContent = notes.join('\n') + '\n\nOutput:\n' + (printed.join('\n') || '(nothing)'); }
      })();
    }
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'size =' }), pick, el('label', { class: 'w-note' }, [brk, ' break after "small"']), btn('▶ Run', go, true)]));
    host.appendChild(code);
    host.appendChild(out);
    brk.addEventListener('change', function () { paint([]); });
    paint([]);
  });

  /* ---- 1.10 debugging: a pretend debugger with a watch panel ---- */
  reg('debugger-sim', function (host) {
    var list = [-5, -2, -9];
    var steps = [];
    var max = 0;
    steps.push({ line: 2, vars: { list: show(list), max: '0' }, note: '<code>let max = 0</code>. Watch this value. Is 0 a safe starting point?' });
    list.forEach(function (n) {
      steps.push({ line: 3, vars: { list: show(list), max: String(max), n: String(n) }, note: 'Next item: <code>n = ' + n + '</code>.' });
      var bigger = n > max;
      steps.push({ line: 4, vars: { list: show(list), max: String(max), n: String(n), 'n > max': String(bigger) }, note: 'Is ' + n + ' &gt; ' + max + '? <b>' + bigger + '</b>' + (bigger ? '' : ', so max does not change.') });
      if (bigger) max = n;
    });
    steps.push({ line: 6, vars: { list: show(list), max: String(max) }, note: 'Returns <b>' + max + '</b>. Found it: no negative number is ever bigger than the starting 0. The bug is on line 2. Start with <code>list[0]</code> instead.' });
    stepper(host, {
      code: ['function findMax(list) {', '  let max = 0;', '  for (const n of list) {', '    if (n > max) max = n;', '  }', '  return max;', '}', 'findMax([-5, -2, -9]);'],
      steps: steps,
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-label', text: 'Watch' }));
        var t = el('div', { class: 'w-out' });
        t.textContent = Object.keys(st.vars).map(function (k) { return k.padEnd(9) + st.vars[k]; }).join('\n');
        box.appendChild(t);
        box.appendChild(el('div', { class: 'w-note', text: 'Call stack: findMax ← (main)' }));
      }
    });
  });

  /* ---- 2.2 parameters: how arguments fill the parameter list ---- */
  reg('args-mapper', function (host) {
    var sig = 'function f(a, b = 10, ...rest)';
    var calls = ['f(1, 2, 3, 4)', 'f(1)', 'f()', 'f(1, undefined)', 'f(1, null)', 'f(...[7, 8, 9])', 'f(0, 0)'];
    var pick = el('select', { class: 'w-input', 'aria-label': 'call' }, calls.map(function (c) { return el('option', { value: c, text: c }); }));
    var slots = el('div', { class: 'w-row', style: 'align-items:stretch' });
    var note = el('div', { class: 'w-note' });
    function draw() {
      var r = new Function('function f(a, b = 10, ...rest) { return [a, b, rest]; }\nreturn ' + pick.value + ';')();
      slots.innerHTML = '';
      [['a', r[0], 'plain'], ['b = 10', r[1], 'default'], ['...rest', r[2], 'rest']].forEach(function (p) {
        slots.appendChild(el('div', { class: 'w-cell' + (p[1] === undefined ? ' dim' : ' on'), style: 'flex-direction:column;height:auto;padding:8px 14px;display:flex;gap:4px' }, [
          el('div', { text: p[0], style: 'font-size:13px;opacity:.85' }), el('div', { text: show(p[1]) })
        ]));
      });
      var args = pick.value.slice(2, -1);
      note.innerHTML = pick.value === 'f(1, null)' ? '<code>null</code> is a real value, so the default is NOT used.' :
        pick.value === 'f(1, undefined)' ? 'Passing <code>undefined</code> counts as "missing", so b uses its default.' :
        pick.value === 'f(0, 0)' ? '0 is a real value too. Defaults only care about <code>undefined</code>.' :
        /\.\.\.\[/.test(pick.value) ? 'Spread in a call unpacks the array into separate arguments.' :
        !args ? 'No arguments: a is undefined, b is 10, rest is an empty array (never undefined).' :
        'Extra arguments after a and b are collected into the rest array.';
    }
    pick.addEventListener('change', draw);
    host.appendChild(codeBox(sig + ' { ... }'));
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Call:' }), pick]));
    host.appendChild(slots);
    host.appendChild(note);
    draw();
  });

  /* ---- 2.4 hoisting: the setup pass, then the run pass ---- */
  reg('hoisting-passes', function (host) {
    var code = ['console.log(greet());', 'console.log(count);', 'console.log(total);', 'function greet() { return "hi"; }', 'var count = 1;', 'let total = 2;'];
    var steps = [
      { line: [4, 5, 6], note: '<b>Pass 1 (setup)</b>: the engine scans the whole block and creates every declared name before running anything.', env: { greet: 'function (ready)', count: 'undefined', total: '<uninitialized> (TDZ)' } },
      { line: 1, note: '<b>Pass 2 (run)</b>, line 1: <code>greet</code> is already a full function, so this works and logs "hi".', env: { greet: 'function (ready)', count: 'undefined', total: '<uninitialized> (TDZ)' }, out: ['hi'] },
      { line: 2, note: 'Line 2: <code>count</code> exists but is still <code>undefined</code>. No error, just a quiet (and confusing) undefined.', env: { greet: 'function (ready)', count: 'undefined', total: '<uninitialized> (TDZ)' }, out: ['hi', 'undefined'] },
      { line: 3, note: 'Line 3: <code>total</code> is in its temporal dead zone. <b>ReferenceError: Cannot access \'total\' before initialization</b>. The program stops here.', env: { greet: 'function (ready)', count: 'undefined', total: '<uninitialized> (TDZ)' }, out: ['hi', 'undefined', 'ReferenceError!'], bad: true },
      { line: [5, 6], note: 'If line 3 were removed, lines 5 and 6 would finally give <code>count</code> and <code>total</code> their values.', env: { greet: 'function (ready)', count: '1', total: '2' }, out: ['hi', 'undefined'] }
    ];
    stepper(host, {
      code: code, steps: steps,
      render: function (box, st) {
        box.appendChild(el('div', { class: 'w-label', text: 'Environment' }));
        var t = el('div', { class: 'w-out' });
        t.textContent = Object.keys(st.env).map(function (k) { return k.padEnd(7) + st.env[k]; }).join('\n');
        box.appendChild(t);
        box.appendChild(el('div', { class: 'w-label', text: 'Console' }));
        box.appendChild(el('div', { class: 'w-out', style: st.bad ? 'color:#ffb4ad' : '', text: (st.out || []).join('\n') || '(nothing yet)' }));
      }
    });
  });
})();
