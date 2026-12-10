/* Python course, Chapter 2 widgets: hashing, sets, comprehension pipeline, sort keys */
(function () {
  'use strict';

  /* ---- 2.3 a toy hash table ---- */
  reg('dict-hash-lab', function (host) {
    var N = 8;
    var buckets = [];
    for (var i = 0; i < N; i++) buckets.push([]);
    function toyHash(s) {   // a small, stable string hash (real Python uses a different, randomised one)
      var h = 7;
      for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) % 100003;
      return h;
    }
    var key = el('input', { class: 'w-input', value: 'apple', style: 'width:140px', 'aria-label': 'key' });
    var val = el('input', { class: 'w-input', value: '5', style: 'width:80px', 'aria-label': 'value' });
    var put = el('button', { class: 'btn small primary', type: 'button', text: 'd[key] = value' });
    var get = el('button', { class: 'btn small', type: 'button', text: 'd[key]' });
    var grid = el('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0' });
    var msg = el('div', { class: 'w-out' });
    host.appendChild(el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'key' }), key, el('span', { class: 'w-label', text: 'value' }), val, put, get]));
    host.appendChild(grid);
    host.appendChild(msg);
    function draw(hi) {
      grid.innerHTML = '';
      buckets.forEach(function (b, i) {
        var cell = el('div', { style: 'border:2px solid ' + (i === hi ? '#4f46e5' : '#d6d9ec') + ';background:' + (i === hi ? '#eceafd' : '#fff') + ';border-radius:10px;padding:6px 8px;min-height:64px' }, [
          el('div', { style: 'font-size:12px;color:#8d95b8', text: 'bucket ' + i })
        ]);
        b.forEach(function (p) { cell.appendChild(el('div', { style: 'font:600 14px var(--mono)', text: JSON.stringify(p[0]) + ': ' + p[1] })); });
        grid.appendChild(cell);
      });
    }
    function where(k) { var h = toyHash(k); return { h: h, b: h % N }; }
    put.addEventListener('click', function () {
      var k = key.value, w = where(k), b = buckets[w.b];
      var found = b.filter(function (p) { return p[0] === k; })[0];
      if (found) found[1] = val.value; else b.push([k, val.value]);
      draw(w.b);
      msg.textContent = 'hash(' + JSON.stringify(k) + ') = ' + w.h + '\n' + w.h + ' % ' + N + ' buckets = ' + w.b + '  →  ' + (found ? 'key exists: value replaced' : 'stored in bucket ' + w.b) +
        (b.length > 1 ? '\n(' + b.length + ' keys share this bucket: a "collision". Python then compares the keys one by one.)' : '');
    });
    get.addEventListener('click', function () {
      var k = key.value, w = where(k);
      var found = buckets[w.b].filter(function (p) { return p[0] === k; })[0];
      draw(w.b);
      msg.textContent = 'hash(' + JSON.stringify(k) + ') = ' + w.h + ' → bucket ' + w.b + ' → ' + (found ? 'found: ' + found[1] + '  (looked in ONE bucket, not the whole dict)' : 'KeyError: ' + JSON.stringify(k));
    });
    [['apple', 5], ['pear', 2], ['kiwi', 9], ['plum', 4]].forEach(function (p) { var w = where(p[0]); buckets[w.b].push([p[0], String(p[1])]); });
    draw(-1);
    msg.textContent = 'Type a key and press d[key] = value to store it, or d[key] to look it up.';
  });

  /* ---- 2.4 Venn diagram lab ---- */
  reg('set-venn', function (host) {
    var A = ['Ann', 'Bo', 'Cy', 'Di'], B = ['Cy', 'Di', 'Ed', 'Flo'];
    var ops = [
      ['a | b', 'union', function (x) { return x.a || x.b; }],
      ['a & b', 'intersection', function (x) { return x.a && x.b; }],
      ['a - b', 'difference', function (x) { return x.a && !x.b; }],
      ['b - a', 'difference', function (x) { return x.b && !x.a; }],
      ['a ^ b', 'symmetric difference', function (x) { return x.a !== x.b; }]
    ];
    var pic = el('div');
    var out = el('div', { class: 'w-out' });
    var row = el('div', { class: 'w-row' });
    host.appendChild(el('div', { class: 'w-code', text: 'a = {"Ann", "Bo", "Cy", "Di"}    # likes Python\nb = {"Cy", "Di", "Ed", "Flo"}   # likes Java' }));
    host.appendChild(row);
    host.appendChild(pic);
    host.appendChild(out);
    function draw(op) {
      var on = { left: op && op[2]({ a: true, b: false }), mid: op && op[2]({ a: true, b: true }), right: op && op[2]({ a: false, b: true }) };
      var fill = function (v) { return v ? 'rgba(79,70,229,.55)' : 'rgba(255,255,255,0)'; };
      var svg = '<svg viewBox="0 0 520 250" style="width:100%;max-width:520px;display:block;margin:auto">' +
        '<defs><clipPath id="vA"><circle cx="200" cy="125" r="105"/></clipPath><clipPath id="vB"><circle cx="320" cy="125" r="105"/></clipPath></defs>' +
        '<circle cx="200" cy="125" r="105" fill="' + fill(on.left) + '"/>' +
        '<circle cx="320" cy="125" r="105" fill="' + fill(on.right) + '"/>' +
        '<circle cx="320" cy="125" r="105" clip-path="url(#vA)" fill="' + (on.mid ? 'rgba(79,70,229,.85)' : '#fff') + '"/>' +
        '<circle cx="200" cy="125" r="105" fill="none" stroke="#4f46e5" stroke-width="3"/>' +
        '<circle cx="320" cy="125" r="105" fill="none" stroke="#0f7b55" stroke-width="3"/>' +
        '<text x="120" y="20" font-weight="800" fill="#4f46e5">a</text><text x="395" y="20" font-weight="800" fill="#0f7b55">b</text>' +
        '<text x="150" y="115" font-family="monospace" font-size="16" text-anchor="middle">Ann</text><text x="150" y="145" font-family="monospace" font-size="16" text-anchor="middle">Bo</text>' +
        '<text x="260" y="115" font-family="monospace" font-size="16" text-anchor="middle">Cy</text><text x="260" y="145" font-family="monospace" font-size="16" text-anchor="middle">Di</text>' +
        '<text x="370" y="115" font-family="monospace" font-size="16" text-anchor="middle">Ed</text><text x="370" y="145" font-family="monospace" font-size="16" text-anchor="middle">Flo</text></svg>';
      pic.innerHTML = svg;
      if (!op) { out.textContent = 'Pick an operation.'; return; }
      var all = A.concat(B.filter(function (x) { return A.indexOf(x) < 0; }));
      var res = all.filter(function (x) { return op[2]({ a: A.indexOf(x) >= 0, b: B.indexOf(x) >= 0 }); }).sort();
      out.textContent = op[0] + '   (' + op[1] + ')\n→ {' + res.map(function (x) { return '"' + x + '"'; }).join(', ') + '}';
    }
    ops.forEach(function (op) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: op[0], onclick: function () { draw(op); } })); });
    draw(null);
  });

  /* ---- 2.5 comprehension pipeline ---- */
  reg('comp-pipeline', function (host) {
    var exprs = [['n', function (n) { return n; }], ['n * n', function (n) { return n * n; }], ['n * 10', function (n) { return n * 10; }], ['-n', function (n) { return -n; }], ['str(n) * 2', function (n) { return '"' + n + n + '"'; }]];
    var conds = [['(no filter)', null], ['if n % 2 == 0', function (n) { return n % 2 === 0; }], ['if n % 2 == 1', function (n) { return n % 2 === 1; }], ['if n > 3', function (n) { return n > 3; }], ['if n != 4', function (n) { return n !== 4; }]];
    var selE = el('select', { class: 'w-select' }), selC = el('select', { class: 'w-select' });
    exprs.forEach(function (e, i) { selE.appendChild(el('option', { value: String(i), text: e[0] })); });
    conds.forEach(function (c, i) { selC.appendChild(el('option', { value: String(i), text: c[0] })); });
    selE.value = '1'; selC.value = '1';
    var go = el('button', { class: 'btn small primary', type: 'button', text: '▶ Run it' });
    var code = el('div', { style: 'font:700 18px var(--mono);margin:8px 0' });
    var lanes = el('div', { style: 'display:grid;grid-template-columns:110px 1fr;gap:6px 10px;align-items:center' });
    host.appendChild(el('div', { class: 'w-row' }, ['[', selE, el('b', { text: 'for n in range(1, 7)' }), selC, ']', go]));
    host.appendChild(code);
    host.appendChild(lanes);
    var src = [1, 2, 3, 4, 5, 6];
    var run = 0;
    function render(animate) {
      var my = ++run;
      var e = exprs[+selE.value], c = conds[+selC.value];
      code.textContent = '[' + e[0] + ' for n in range(1, 7)' + (c[1] ? ' ' + c[0] : '') + ']';
      lanes.innerHTML = '';
      var rowIn = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }), rowF = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }), rowOut = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' });
      lanes.appendChild(el('b', { text: '1. take n' })); lanes.appendChild(rowIn);
      lanes.appendChild(el('b', { text: '2. filter' })); lanes.appendChild(rowF);
      lanes.appendChild(el('b', { text: '3. result' })); lanes.appendChild(rowOut);
      var result = [];
      src.forEach(function (n, i) {
        var keep = !c[1] || c[1](n);
        var cIn = el('div', { class: 'w-cell', text: String(n) });
        var cF = el('div', { class: 'w-cell ' + (keep ? 'ok' : 'dim'), text: keep ? '✓' : '✕' });
        rowIn.appendChild(cIn); rowF.appendChild(cF);
        if (keep) result.push(e[1](n));
        if (animate) { cF.style.visibility = 'hidden'; setTimeout(function () { if (my === run) { cF.style.visibility = ''; cIn.classList.add('on'); } }, 250 + i * 300); }
      });
      result.forEach(function (v, i) {
        var cOut = el('div', { class: 'w-cell on', text: String(v), style: 'min-width:48px' });
        rowOut.appendChild(cOut);
        if (animate) { cOut.style.visibility = 'hidden'; setTimeout(function () { if (my === run) cOut.style.visibility = ''; }, 250 + src.length * 300 + i * 200); }
      });
    }
    [selE, selC].forEach(function (s) { s.addEventListener('change', function () { render(false); }); });
    go.addEventListener('click', function () { render(true); });
    render(false);
  });

  /* ---- 2.6 sort key explorer ---- */
  reg('sort-key-lab', function (host) {
    var words = ['banana', 'Kiwi', 'apple', 'fig', 'Cherry', 'date'];
    var keys = [
      ['(no key)', function (w) { return w; }, 'compares the text itself: capitals come first'],
      ['key=len', function (w) { return w.length; }, 'compares lengths; ties keep their original order (a stable sort)'],
      ['key=str.lower', function (w) { return w.toLowerCase(); }, 'compares lowercase copies, so case is ignored'],
      ['key=lambda w: w[-1]', function (w) { return w[w.length - 1]; }, 'compares the last letter'],
      ['key=lambda w: (len(w), w.lower())', function (w) { return [w.length, w.toLowerCase()]; }, 'compares length first, then the word: tuples compare item by item']
    ];
    var row = el('div', { class: 'w-row' });
    var rev = el('input', { type: 'checkbox' });
    var code = el('div', { style: 'font:700 17px var(--mono);margin:6px 0' });
    var list = el('div', { style: 'display:flex;flex-direction:column;gap:6px' });
    var note = el('div', { class: 'w-note' });
    host.appendChild(row);
    host.appendChild(el('label', { class: 'w-row' }, [rev, ' reverse=True']));
    host.appendChild(code);
    host.appendChild(list);
    host.appendChild(note);
    var cur = keys[0];
    function cmp(a, b) {
      if (Array.isArray(a)) { for (var i = 0; i < a.length; i++) { var c = cmp(a[i], b[i]); if (c) return c; } return 0; }
      return a < b ? -1 : a > b ? 1 : 0;
    }
    function draw() {
      var withKey = words.map(function (w, i) { return { w: w, k: cur[1](w), i: i }; });
      withKey.sort(function (x, y) { return (rev.checked ? -1 : 1) * cmp(x.k, y.k) || x.i - y.i; });
      code.textContent = 'sorted(words' + (cur[0] === '(no key)' ? '' : ', ' + cur[0]) + (rev.checked ? ', reverse=True' : '') + ')';
      list.innerHTML = '';
      withKey.forEach(function (x) {
        list.appendChild(el('div', { class: 'w-row', style: 'margin:0' }, [
          el('span', { class: 'w-obj', style: 'min-width:110px', text: '"' + x.w + '"' }),
          el('span', { class: 'w-note', text: 'key → ' + JSON.stringify(x.k).replace(/^\[(.*)\]$/, '($1)') })
        ]));
      });
      note.textContent = cur[2] + '.';
    }
    keys.forEach(function (k) { row.appendChild(el('button', { class: 'btn small', type: 'button', text: k[0], onclick: function () { cur = k; draw(); } })); });
    rev.addEventListener('change', draw);
    draw();
  });
})();
