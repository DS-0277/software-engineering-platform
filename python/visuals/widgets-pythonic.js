/* Python course, Chapter 6 widgets: generator stepper, itertools lab */
(function () {
  'use strict';

  /* ---- 6.1 a generator pauses at every yield ---- */
  reg('generator-stepper', function (host) {
    var code = ['def countdown(n):', '    while n > 0:', '        yield n', '        n -= 1', '    print("done")', '', 'gen = countdown(3)', 'next(gen)', 'next(gen)', 'next(gen)', 'next(gen)'];
    var steps = [
      { line: 7, n: null, state: 'created', got: [], note: '<code>countdown(3)</code> makes a generator. <b>No line of the body has run yet.</b>' },
      { line: [8, 3], n: 3, state: 'paused', got: [3], note: 'The first <code>next()</code> runs the body until the first <code>yield</code>, hands out <b>3</b>, and <b>pauses</b> there. The local variable n = 3 is kept.' },
      { line: [9, 3], n: 2, state: 'paused', got: [3, 2], note: 'The next <code>next()</code> resumes right after the yield: <code>n -= 1</code>, loop again, yield <b>2</b>, pause.' },
      { line: [10, 3], n: 1, state: 'paused', got: [3, 2, 1], note: 'Resume, n becomes 1, yield <b>1</b>, pause.' },
      { line: [11, 5], n: 0, state: 'finished', got: [3, 2, 1], note: 'Resume: n becomes 0, the loop ends, <code>print("done")</code> runs and the function returns, which raises <b>StopIteration</b>. A for loop would stop quietly here.' }
    ];
    stepper(host, {
      code: code,
      steps: steps,
      render: function (box, st) {
        var colors = { created: '#8a91a8', paused: '#c98a00', finished: '#0f7b55' };
        box.appendChild(el('div', { class: 'w-note', text: 'Generator state' }));
        box.appendChild(el('div', { class: 'w-obj', style: 'border-color:' + colors[st.state] + ';color:' + colors[st.state], text: st.state.toUpperCase() }));
        box.appendChild(el('div', { class: 'w-note', text: 'Its local variables' }));
        box.appendChild(el('div', { class: 'w-obj', text: st.n === null ? '(not started)' : 'n = ' + st.n }));
        box.appendChild(el('div', { class: 'w-note', text: 'Values handed out so far' }));
        var row = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' });
        st.got.forEach(function (v, i) { row.appendChild(el('div', { class: 'w-obj' + (i === st.got.length - 1 && st.state === 'paused' ? ' new' : ''), text: String(v) })); });
        if (st.state === 'finished') row.appendChild(el('div', { class: 'w-obj', style: 'color:#c0352b', text: 'StopIteration' }));
        box.appendChild(row);
      }
    });
  });

  /* ---- 6.4 itertools lab (real Python) ---- */
  reg('itertools-lab', function (host) {
    var tools = {
      'chain': ['chain(a, b)', 'ABC', 'xy'],
      'product': ['product(a, b)', 'AB', '12'],
      'permutations': ['permutations(a, 2)', 'ABC', ''],
      'combinations': ['combinations(a, 2)', 'ABCD', ''],
      'accumulate': ['accumulate(a)', '[3, 1, 4, 1, 5]', ''],
      'pairwise': ['pairwise(a)', 'ABCD', ''],
      'batched': ['batched(a, 2)', 'ABCDE', ''],
      'groupby': ['[(k, list(g)) for k, g in groupby(a)]', 'AAABBCAA', ''],
      'zip_longest': ['zip_longest(a, b, fillvalue="-")', 'ABCD', 'xy']
    };
    var cur = 'product';
    var row = el('div', { class: 'w-row' });
    var btns = {};
    Object.keys(tools).forEach(function (k) { btns[k] = el('button', { class: 'btn small', type: 'button', text: k, onclick: function () { pick(k); } }); row.appendChild(btns[k]); });
    var a = el('input', { class: 'w-input', style: 'width:180px;font-family:var(--mono)', 'aria-label': 'a' });
    var b = el('input', { class: 'w-input', style: 'width:120px;font-family:var(--mono)', 'aria-label': 'b' });
    var bWrap = el('span', null, [el('b', { text: ' b = ' }), b]);
    var expr = el('div', { class: 'w-code' });
    var out = el('div', { class: 'w-out' });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'w-row' }, [el('b', { text: 'a = ' }), a, bWrap, el('button', { class: 'btn small primary', type: 'button', text: 'Run', onclick: function () { go(); } })]));
    host.appendChild(expr);
    host.appendChild(out);
    function lit(v) { return /^[\[\(\{]/.test(v.trim()) ? v : pyStr(v); }
    function pick(k) {
      cur = k;
      Object.keys(btns).forEach(function (x) { btns[x].className = 'btn small' + (x === k ? ' primary' : ''); });
      a.value = tools[k][1]; b.value = tools[k][2];
      bWrap.style.display = tools[k][0].indexOf('b') !== -1 && /\bb\b/.test(tools[k][0]) ? '' : 'none';
      go();
    }
    function go() {
      var e = tools[cur][0];
      expr.textContent = 'from itertools import ' + cur + '\n' + (/^\[/.test(e) ? e : 'list(' + e + ')');
      var src = 'from itertools import *\na = ' + lit(a.value) + '\nb = ' + lit(b.value || '') + '\nr = ' + (/^\[/.test(e) ? e : 'list(' + e + ')') + '\nprint(r)\nprint(len(r), "items")';
      out.className = 'w-out'; out.textContent = 'Running…';
      pyRun(src).then(function (res) { out.className = 'w-out' + (res.error ? ' err' : ''); out.textContent = pyText(res); });
    }
    pick(cur);
  });
})();
