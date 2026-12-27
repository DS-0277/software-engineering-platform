/* Chapter 5: pandas, combining and reshaping. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  // two shelves: orders on the left, customers on the right, matched by the colour of the key
  var L = [['#1', 'A', 'persimmon'], ['#2', 'B', 'lake'], ['#3', 'A', 'persimmon'], ['#4', '?', 'grey']], R = [['A', 'Oakford', 'persimmon'], ['B', 'Westbury', 'lake'], ['C', 'Elmhurst', 'moss']];
  function z(i) { return -2.3 + i * 1.35; }
  var acts = { hl: G.at('t_mark', -5.4, -2.4, 'dark', 'orders', ['The left table', 'Four orders. Two are from customer A, one has no customer number.'], { s: 0.9 }), hr: G.at('t_mark', 5.5, -2.4, 'dark', 'customers', ['The right table', 'Three customers. C has never ordered.'], { s: 0.9 }) };
  L.forEach(function (o, i) { acts['l' + i] = ['t_block', { x: -3.6, z: z(i), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: o[2], tag: o[0] + (o[1] === '?' ? ' no number' : ' by ' + o[1]) }]; });
  R.forEach(function (o, i) { acts['r' + i] = ['t_block', { x: 3.6, z: z(i), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: o[2], tag: o[0] + ' ' + o[1] }]; });
  acts.rx = ['t_block', { x: 3.6, z: z(2), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: 'persimmon', vis: 0, tag: 'A Oakford, again' }];
  acts.c2 = ['t_block', { x: 3.6, z: z(0), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: 'persimmon', vis: 0 }];
  acts.d0 = ['t_block', { x: -3.6, z: z(0), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: 'persimmon', vis: 0 }]; acts.d1 = ['t_block', { x: -3.6, z: z(2), y: 0.05, sx: 1.0, sz: 0.8, sy: 0.8, tint: 'persimmon', vis: 0 }];
  KT3D.lab('two-shelves-3d', {
    set: 'pottingshed', view: { dist: 14, pitch: 0.62, y: 0.3, z: 0.3 }, actors: acts,
    scenes: [
      { tab: 'inner and left', start: ['Orders and customers', 'The colour is the key: persimmon is customer A, blue is B, green is C. The grey order has no number.'], steps: [
        { t: 'Find the partner', p: 'Every order looks for the customer with the same key. Customer A is found twice, and that is all right: two orders, one customer.', do: { r0: { x: -2.3, z: z(0), hop: 0.7 }, c2: { vis: 1, x: -2.3, z: z(2) }, r1: { x: -2.3, z: z(1), hop: 0.7 }, r2: { x: 4.6, z: z(2) } } },
        { t: 'inner: only pairs', p: 'Order #4 has no partner and falls out. Four orders have become three.', do: { l3: { x: -5.2, z: 3.0, tag: '#4 is gone', tone: 'red', idle: 'shake' }, r2: { tag: 'C is gone, too' } } },
        { t: 'left: all orders stay', p: 'With <code>how="left"</code>, order #4 stays, with a gap for the town. All four are there again.', do: { l3: { x: -3.6, z: z(3), tag: '#4 town: NaN', tone: '', idle: '' }, r2: { tag: 'C never ordered' } } }
      ] },
      { tab: 'A doubled key', set: { rx: { vis: 1 }, r2: { z: z(3) } }, start: ['Customer A was entered twice', 'Perhaps they moved, or somebody typed them in again. It happens in every company.'], steps: [
        { t: 'Every order finds two partners', p: 'Orders #1 and #3 each match both entries for A.', do: { r0: { idle: 'shake' }, rx: { idle: 'shake' }, l0: { idle: 'glow' }, l2: { idle: 'glow' } } },
        { t: 'So they appear twice', p: 'Four orders have become six rows. If each was $20, the total grows from $80 to $120.', do: { d0: { vis: 1, x: -2.4, tag: '#1 again', tone: 'red' }, d1: { vis: 1, x: -2.4, tag: '#3 again', tone: 'red' }, l0: { idle: '' }, l2: { idle: '' } }, pop: ['red', 'Flow broken: $40 too much', 'pandas gives no message. With validate="many_to_one" it would have stopped here.', 0, 'Clean the customers first'] }
      ] }
    ]
  });
  // wide and long
  var N = [[9, 4, 6], [5, 7, 3]], M = ['Jan', 'Feb', 'Mar'], P = ['Fern', 'Rose'], TT = ['persimmon', 'lake'], a = {};
  P.forEach(function (p, r) { a['p' + r] = ['t_mark', { x: -4.0, z: -0.9 + r * 1.8, s: 0.85, tint: TT[r], tag: p }]; M.forEach(function (m, c) { a['v' + (r * 3 + c)] = ['t_block', { x: -1.9 + c * 2.1, z: -0.9 + r * 1.8, y: 0.05, s: 1.05, sy: 0.25 + N[r][c] * 0.11, tint: TT[r], tag: String(N[r][c]), info: [p + ', ' + m, N[r][c] + ' sold'] }]; }); });
  M.forEach(function (m, c) { a['m' + c] = ['t_mark', { x: -1.9 + c * 2.1, z: -2.5, s: 0.85, tint: 'moss', tag: m }]; });
  a.board = ['t_board', { x: 5.6, z: -1.6, s: 0.9, tint: 'cream', tag: '2 rows, 3 months' }];
  function longX(i) { return -5.2 + i * 1.75; }
  KT3D.lab('folding-table-3d', {
    set: 'pottingshed', view: { dist: 12.6, pitch: 0.6, y: 0.4, z: -0.4 }, actors: a,
    scenes: [
      { tab: 'melt and pivot', start: ['A wide table', 'Each month has its own column. A new month needs a new column, and every formula has to be changed.'], steps: [
        { t: 'melt: one row per number', p: 'Every value gets a row of its own. The name of the month was a heading, now it is a <b>value</b> beside the number.', do: G.mix(G.each(G.names('v', 6), function (k, i) { return { x: longX(i), z: 1.5, hop: 1, tag: P[Math.floor(i / 3)] + ' ' + M[i % 3] + ' ' + N[Math.floor(i / 3)][i % 3] }; }), { m0: { vis: 0 }, m1: { vis: 0 }, m2: { vis: 0 }, p0: { vis: 0 }, p1: { vis: 0 }, board: { tag: '6 rows, 3 columns' } }) },
        { t: 'A new month is easy now', p: 'April only adds rows. <code>groupby("month")</code>, <code>groupby("product")</code> and every chart keep working.', do: { board: { tag: 'product, month, sold', idle: 'glow' } } },
        { t: 'pivot: back again', p: 'For the printed report you fold it back. Nothing has been lost.', do: G.mix(G.each(G.names('v', 6), function (k, i) { return { x: -1.9 + (i % 3) * 2.1, z: -0.9 + Math.floor(i / 3) * 1.8, hop: 1, tag: String(N[Math.floor(i / 3)][i % 3]) }; }), { m0: { vis: 1 }, m1: { vis: 1 }, m2: { vis: 1 }, p0: { vis: 1 }, p1: { vis: 1 }, board: { tag: '2 rows, 3 months', idle: '' } }) }
      ] },
      { tab: 'Two in one place', start: ['A doubled row', 'In the long table, "Fern, February" appears twice: once with 4, once with 6 after a correction.'], steps: [
        { t: 'pivot looks at the cell', p: 'Two values want to go into the same place. Which one is right? <code>pivot</code> can\'t know, so it stops with an error.', do: { v1: { tag: '4 or 6?', tone: 'red', idle: 'shake' } } },
        { t: 'pivot_table takes the mean', p: 'It doesn\'t ask. It writes 5, a number that nobody ever counted.', do: { v1: { tag: '5', tone: 'red', idle: '' } }, pop: ['red', 'Flow broken: a number nobody counted', 'Without aggfunc, pivot_table takes the mean of both. First find out why there are two rows, then decide.', 0, 'Clean up the long table'] }
      ] }
    ]
  });
  var D = [118, 112, 126, 131, 158, 196, 140, 124, 117, 129, 138, 171, 214, 149, 121, 119, 133, 142, 165, 205, 151], WD = 'MTWTFSS';
  KTLAB.custom('slide-window', function (box) {
    var w = 7, at = 9, shifted = false, pic = el('div', { class: 'bn-paper', style: 'overflow-x:auto' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite' }), row = el('div', { class: 'bn-row' }), seg = el('div', { class: 'bn-seg', role: 'group', 'aria-label': 'Window' });
    [3, 5, 7, 10].forEach(function (n) { seg.appendChild(el('button', { type: 'button', text: n + ' days', onclick: function () { w = n; show(); } })); });
    var sl = el('input', { type: 'range', min: 0, max: 20, value: 9, 'aria-label': 'Day', style: 'width:min(420px,100%)' }); sl.oninput = function () { at = +sl.value; show(); };
    var cb = el('input', { type: 'checkbox' }); cb.onchange = function () { shifted = cb.checked; show(); }; row.appendChild(el('label', { style: 'display:flex;gap:8px;align-items:center' }, [cb, el('span', { text: 'shift(1): without today' })]));
    [seg, sl, row, pic, say].forEach(function (x) { box.appendChild(x); });
    function val(i) { var e = shifted ? i - 1 : i, s = e - w + 1; if (s < 0) return null; var t = 0; for (var k = s; k <= e; k++) t += D[k]; return t / w; }
    function show() {
      [].forEach.call(seg.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === w + ' days')); });
      var e = shifted ? at - 1 : at, s = e - w + 1, X = function (i) { return 30 + i * 30; }, Y = function (v) { return 200 - (v - 90) * 1.35; }, g = '';
      if (e >= 0) g += '<rect x="' + (X(Math.max(0, s)) - 14) + '" y="16" width="' + ((e - Math.max(0, s)) * 30 + 28) + '" height="190" rx="8" fill="#e6c98a" opacity=".55"/>';
      D.forEach(function (v, i) { g += '<rect x="' + (X(i) - 9) + '" y="' + Y(v) + '" width="18" height="' + (200 - Y(v)) + '" rx="3" fill="' + (i === at ? '#b04a1c' : '#7f9fae') + '"/><text x="' + X(i) + '" y="220" text-anchor="middle" font-size="12" fill="#3a2f25">' + WD[i % 7] + '</text>'; });
      var p = ''; D.forEach(function (v, i) { var q = val(i); if (q !== null) { p += (p ? 'L' : 'M') + X(i) + ' ' + Y(q); } }); g += '<path d="' + p + '" fill="none" stroke="#146b66" stroke-width="3"/>'; var q = val(at); if (q !== null) g += '<circle cx="' + X(at) + '" cy="' + Y(q) + '" r="6" fill="#146b66"/>';
      pic.innerHTML = '<svg viewBox="0 0 660 230" style="width:100%;min-width:520px;display:block" role="img" aria-label="Daily orders with a moving average">' + g + '</svg>';
      var L = []; for (var k = Math.max(0, s); k <= e; k++) L.push(D[k]);
      say.innerHTML = q === null ? '<b>NaN.</b> There aren\'t ' + w + ' days before this one yet.' : '<b>' + q.toFixed(1) + '</b> is the mean of ' + L.join(', ') + '. ' + (w === 7 ? 'Seven days hold each weekday once, so the green line is calm.' : w === 10 ? 'Ten days hold some weekdays twice. The green line still waves.' : 'A short window follows the weekend up and down.') + (shifted ? ' Today (' + D[at] + ') is not in it.' : '');
    }
    show();
  });
})();
