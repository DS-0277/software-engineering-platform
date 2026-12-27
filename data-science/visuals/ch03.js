/* Chapter 3: NumPy. */
(function () {
  'use strict';
  var G = GREENHOUSE, V = [12, 15, 9, 10, 14, 8, 20, 22, 18, 11, 13, 10], K = 0.055, TI = ['teal', 'persimmon', 'lake', 'mustard'];
  function spot(i) { return { x: -1.5 + (i % 3) * 1.15, z: -1.9 + Math.floor(i / 3) * 1.0 }; }
  KT3D.lab('tray-3d', {
    set: 'seedlab', view: { dist: 11.4, pitch: 0.62, y: 0.3, z: -0.2 },
    actors: G.mix({ bag: G.at('t_basket', -4.6, 0.6, 'clay', 'a list', ['A list', 'A basket with loose things. Each one is wrapped on its own.'], { s: 1.0 }), tray: ['t_tray', { x: -0.35, z: -0.4, sx: 2.1, sz: 2.6, tint: 'oak', vis: 0, tag: '', tagY: 1.4 }], fx: G.at('t_can', 4.4, 0.4, 'lake', 'times 1.2', ['A calculation', 'It is told once, for all places.'], { s: 1.0, vis: 0 }) },
      G.grid('p', 3, 4, 0, 0, 0, 0, 't_pot', function (i) { return { x: -4.9 + (i % 4) * 0.22, z: 0.35 + Math.floor(i / 4) * 0.22, y: 0.3, s: 0.36, tint: TI[i % 4], info: ['The value ' + V[i], 'In a list it is a thing of its own, with a label that says "I am a number".'] }; })),
    scenes: [{ tab: 'From list to array', start: ['Twelve numbers in a basket', 'A Python list takes anything: numbers, texts, other lists. Before it calculates, Python has to look at each piece.'], steps: [
      { t: 'Into the tray', p: 'As an array, the numbers stand side by side in fixed places. All of them have the <b>same type</b>, so nobody has to look any more.', do: G.mix(G.set('p', 12, function (i) { return Object.assign(spot(i), { y: 0.1, s: 0.7, hop: 1.2, wait: i * 0.04, tint: 'teal' }); }), { tray: { vis: 1, tag: 'dtype: int64' }, bag: { tag: 'empty now' } }) },
      { t: 'Shape', p: 'The same 12 places can be read as 4 rows with 3 columns: <code>shape = (4, 3)</code>. The numbers stay where they are.', do: G.mix(G.set('p', 12, function (i) { return { tint: TI[Math.floor(i / 3)] }; }), { tray: { tag: 'shape (4, 3)' } }) },
      { t: 'All at once', p: 'One instruction, twelve results. No loop in Python, and the processor takes several places at a time.', do: G.mix(G.set('p', 12, { sy: 1.35, idle: 'bob' }), { fx: { vis: 1, idle: 'shake' }, tray: { tag: 'tray * 1.2' } }) }
    ] }, { tab: 'One odd piece', set: G.mix(G.set('p', 12, function (i) { return Object.assign(spot(i), { y: 0.1, s: 0.7, tint: 'teal' }); }), { tray: { vis: 1, tag: 'dtype: int64' } }), start: ['Almost all are numbers', 'In the file, somebody typed "n/a" in one place.'], steps: [
      { t: 'A text slips in', p: 'The tray needs one type for all. What fits a number and a text? Only text.', do: { p7: { tint: 'red', idle: 'shake', tag: '"n/a"', tone: 'red' } } },
      { t: 'All become text', p: 'Twelve places, and not one number is left.', do: G.mix(G.set('p', 12, { tint: 'grey' }), { p7: { tint: 'red', idle: '' }, tray: { tag: 'dtype: <U21, all text', tone: 'red' } }), pop: ['red', 'Flow broken: the tray holds text', 'Any calculation now stops with a TypeError. Look at the dtype as soon as you have loaded something.', 0, 'Back to clean numbers'] }
    ] }]
  });
  KT3D.lab('fold-3d', {
    set: 'trialgarden', view: { dist: 12, pitch: 0.62, y: 0.6, z: -0.2 },
    actors: G.mix({ base: ['t_tray', { x: -0.35, z: -0.4, sx: 2.4, sz: 2.7, tint: 'oak', tag: 'shape (4, 3)', tagY: 2.6 }], h0: G.at('t_mark', -2.9, 1.7, 'persimmon', 'axis 0: down the rows', null, { s: 0.8 }), h1: G.at('t_mark', 2.9, -2.6, 'lake', 'axis 1: along the columns', null, { s: 0.8 }) },
      G.each(G.names('b', 12), function (k, i) { var p = spot(i); return ['t_hedge', { x: p.x, z: p.z, y: 0.08, sx: 0.75, sz: 0.75, sy: V[i] * K, tint: TI[Math.floor(i / 3)], info: ['Bed ' + 'ABCD'[Math.floor(i / 3)] + ', ' + ['Monday', 'Tuesday', 'Wednesday'][i % 3], V[i] + ' litres']}]; })),
    scenes: [
      { tab: 'axis=0', start: ['Litres for four beds on three days', 'Each hedge is one number. Beds are the rows, one colour each. Days are the columns.'], steps: [
        { t: 'Direction 0 disappears', p: 'The four rows are folded onto each other. The beds are gone.', do: G.mix(G.each(G.names('b', 12), function (k, i) { return { z: 1.0, sy: V[i] * K, y: 0.08 + [0, 1, 2, 3].slice(0, Math.floor(i / 3)).reduce(function (a, r) { return a + V[r * 3 + i % 3] * K; }, 0), hop: 0.3 }; }), { base: { tag: '' } }) },
        { t: 'Three numbers remain', p: 'One total for <b>each day</b>: 53, 64, 45. The shape (4, 3) has become (3,).', do: { b9: { tag: 'Mon 53' }, b10: { tag: 'Tue 64' }, b11: { tag: 'Wed 45' }, h0: { tag: 'folded away' }, base: { tag: '' } } }
      ] },
      { tab: 'axis=1', start: ['The same table', 'Now the other direction.'], steps: [
        { t: 'Direction 1 disappears', p: 'The three columns are folded onto each other. The days are gone.', do: G.mix(G.each(G.names('b', 12), function (k, i) { var r = Math.floor(i / 3); return { x: -1.5, y: 0.08 + V.slice(r * 3, i).reduce(function (a, q) { return a + q * K; }, 0), hop: 0.3 }; }), { base: { tag: '' } }) },
        { t: 'Four numbers remain', p: 'One total for <b>each bed</b>: 36, 32, 60, 34. Bed C got nearly twice as much.', do: { b2: { tag: 'A 36' }, b5: { tag: 'B 32' }, b8: { tag: 'C 60', idle: 'glow' }, b11: { tag: 'D 34' }, h1: { tag: 'folded away' } } }
      ] },
      { tab: 'The wrong one', start: ['Which bed is the thirstiest?', 'A colleague types <code>sum(axis=0)</code>, "because axis 0 is the rows".'], steps: [
        { t: 'Three numbers', p: 'Out come 53, 64 and 45. They read them as beds A, B and C.', do: G.mix(G.each(G.names('b', 12), function (k, i) { return { z: 1.0, y: 0.08 + [0, 1, 2, 3].slice(0, Math.floor(i / 3)).reduce(function (a, r) { return a + V[r * 3 + i % 3] * K; }, 0), hop: 0.3 }; }), { b9: { tag: 'bed A?' }, b10: { tag: 'bed B?', tone: 'red', idle: 'shake' }, b11: { tag: 'bed C?' }, base: { tag: '' } }), pop: ['red', 'Flow broken: folded the wrong way', 'There are four beds, but only three numbers. The shape would have told: (4, 3) without the beds leaves (3,).', 1, 'Fold the other way'] }
      ] }
    ]
  });
  var E = [
    ['h[1]', function (r) { return r === 1; }, 'One number in the brackets picks a whole row. Counting starts at 0.'], ['h[:, 1]', function (r, c) { return c === 1; }, 'All rows, column 1.'], ['h[0:2, 1:3]', function (r, c) { return r < 2 && c >= 1 && c < 3; }, 'Rows 0 and 1, columns 1 and 2. The end is always left out.'],
    ['h[-1, :]', function (r) { return r === 3; }, 'Minus one is the last row.'], ['h[::2]', function (r) { return r % 2 === 0; }, 'From start to end in steps of 2: rows 0 and 2.'], ['h[h > 22]', function (r, c, v) { return v > 22; }, 'A mask. It gives back a line, not a table: the picked cells may lie anywhere.'],
    ['h[(h > 19) & (h < 23)]', function (r, c, v) { return v > 19 && v < 23; }, 'Two masks at once, each one in brackets.'], ['h[[0, 3]]', function (r) { return r === 0 || r === 3; }, 'A list of places: row 0 and row 3. This makes a copy.'], ['h[[0, 1, 2], [0, 1, 2]]', function (r, c) { return r === c && r < 3; }, 'Two lists are paired up: (0,0), (1,1), (2,2). Many expect a block of 3 by 3 here.']
  ], HH = [[21, 23, 19, 22, 24], [24, 22, 25, 23, 20], [20, 21, 18, 26, 22], [23, 19, 24, 21, 25]];
  function grid(f, on) { return '<table style="border-collapse:separate;border-spacing:5px;margin:0 auto">' + HH.map(function (R, r) { return '<tr>' + R.map(function (v, c) { var y = on && f(r, c, v); return '<td style="width:48px;min-width:0;height:40px;padding:0;text-align:center;border-radius:8px;font-weight:700;background:' + (y ? '#146b66' : '#ecdcb9') + ';color:' + (y ? '#f8eeda' : '#4a3a2a') + '">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  KTLAB.custom('light-cells', function (box) {
    var i = 0, open = false, code = el('b', { style: 'font:700 18px ui-monospace,Menlo,Consolas,monospace;color:#0f5f58;overflow-wrap:anywhere' }), pic = el('div', { class: 'bn-paper', style: 'overflow-x:auto' }), say = el('div', { class: 'bn-say' }), row = el('div', { class: 'bn-seg', role: 'group', 'aria-label': 'Expression' }), count = el('span');
    E.forEach(function (e, k) { row.appendChild(el('button', { type: 'button', text: e[0], style: 'font-family:ui-monospace,Menlo,Consolas,monospace', onclick: function () { i = k; open = false; show(); } })); });
    var go = el('button', { type: 'button', class: 'btn small run', text: 'Light up the cells', onclick: function () { open = true; show(); } }); [row, code, pic, el('div', { class: 'bn-row' }, [go]), say].forEach(function (x) { box.appendChild(x); });
    function show() { [].forEach.call(row.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); code.textContent = E[i][0]; pic.innerHTML = grid(E[i][1], open); go.disabled = open; var n = 0; HH.forEach(function (R, r) { R.forEach(function (v, c) { if (E[i][1](r, c, v)) n++; }); }); say.innerHTML = open ? '<b>' + n + ' cells.</b> ' + E[i][2] : 'Which cells will light up? Decide first, then press the button.'; }
    show();
  });
  var SH = [['(4, 3)', [4, 3]], ['(3,)', [3]], ['(4,)', [4]], ['(4, 1)', [4, 1]], ['(1, 3)', [1, 3]], ['a number', []]];
  function cast(a, b) { var n = Math.max(a.length, b.length), o = [], bad = -1; for (var k = 1; k <= n; k++) { var x = a[a.length - k], y = b[b.length - k]; if (x === undefined) x = 1; if (y === undefined) y = 1; if (x !== y && x !== 1 && y !== 1) bad = k; o.unshift(Math.max(x, y)); } return bad > 0 ? null : o; }
  function lined(s, n) { var t = ''; for (var k = n; k >= 1; k--) { var v = s[s.length - k]; t += '<td style="width:52px;min-width:0;text-align:center;font-weight:700;border-radius:8px;background:' + (v === undefined ? '#f0e2c6' : v === 1 ? '#e6c98a' : '#b9d6cb') + '">' + (v === undefined ? '&nbsp;' : v) + '</td>'; } return t; }
  BENCH.dials('shapes-fit', {
    controls: [{ id: 'a', label: 'First shape', options: SH.map(function (s, i) { return [String(i), s[0]]; }), value: '0' }, { id: 'b', label: 'Second shape', options: SH.map(function (s, i) { return [String(i), s[0]]; }), value: '1' }],
    run: function (v) {
      var a = SH[+v.a][1], b = SH[+v.b][1], r = cast(a, b), n = Math.max(a.length, b.length, 1);
      return { r: r, html: '<table style="border-collapse:separate;border-spacing:6px;margin:0 auto"><tr><th style="text-align:right;padding-right:10px">first</th>' + lined(a, n) + '</tr><tr><th style="text-align:right;padding-right:10px">second</th>' + lined(b, n) + '</tr><tr><th style="text-align:right;padding-right:10px">result</th>' + (r ? lined(r, n) : '<td colspan="' + n + '" style="background:#e9b7a2;border-radius:8px;text-align:center;font-weight:700;color:#7e2415">error</td>') + '</tr></table>',
        say: !r ? 'In one place, two different numbers meet, and neither is 1. NumPy stops, and that is good.' : r.length === 2 && a.length + b.length === 3 && (a.length === 1 ? a[0] : b[0]) === 4 && r[1] === 4 ? '<b>Careful.</b> Four values lying and four values standing give a table of 16. If you wanted 4 differences, this is the silent mistake.' : 'It fits. Yellow places with a 1 are stretched, missing ones on the left are filled up.', tone: r ? 'good' : 'bad' };
    },
    goals: [['Find a pair that doesn\'t fit.', function (v, r) { return !r.r; }], ['Make a table of 4 by 4 out of two small arrays.', function (v, r) { return r.r && r.r.join() === '4,4'; }]], tries: [{ a: '0', b: '2' }, { a: '2', b: '3' }]
  });
  // arrows on the lawn: 1 step = 0.9
  var U = 0.9;
  function dot(x, y, tint, tag) { return ['t_dot', { x: x * U - 2, z: 1.6 - y * U, s: 0.9, tint: tint, tag: tag }]; }
  KT3D.lab('arrows-3d', {
    set: 'weather', view: { dist: 13.2, pitch: 0.75, y: 0.2, z: 0.1 },
    actors: { o: dot(0, 0, 'dark', 'start (0, 0)'), a: dot(3, 1, 'persimmon', 'a = (3, 1)'), b: dot(1, 3, 'lake', 'b = (1, 3)'), s: ['t_dot', { x: -2, z: 1.6, s: 0.9, tint: 'moss', vis: 0, tag: 'a + b' }], la: ['link', { a: 'o', b: 'a', tint: 'persimmon' }], lb: ['link', { a: 'o', b: 'b', tint: 'lake' }], ls: ['link', { a: 'o', b: 's', tint: 'moss', vis: 0 }], num: ['t_board', { x: 4.4, z: -1.5, s: 0.95, tint: 'cream', tag: 'two arrows' }] },
    scenes: [
      { tab: 'Adding', start: ['Two arrows from one point', 'The red one goes 3 steps right and 1 up. The blue one goes 1 right and 3 up.'], steps: [
        { t: 'One after the other', p: 'Go along a, and from there along b. You end at (4, 4): the numbers are simply added, place by place.', do: { s: { vis: 1, x: 4 * U - 2, z: 1.6 - 4 * U, hop: 0.6 }, num: { tag: '(3, 1) + (1, 3) = (4, 4)' } } },
        { t: 'A new arrow', p: 'The green arrow is the sum. Its length is about 5.7 steps.', do: { ls: { vis: 1 }, s: { idle: 'glow' } } }
      ] },
      { tab: 'The dot product', start: ['Do they point the same way?', 'The dot product answers this with one number.'], steps: [
        { t: 'Somewhat', p: '3 × 1 + 1 × 3 = <b>6</b>. Positive: they point roughly into the same half.', do: { num: { tag: 'a @ b = 6' } } },
        { t: 'Nearly the same direction', p: 'Turn b to (3, 1). Now it is 3 × 3 + 1 × 1 = <b>10</b>, the most it can be with this length.', do: { b: { x: 3 * U - 2, z: 1.6 - 1 * U - 0.12, tag: 'b = (3, 1)' }, num: { tag: 'a @ b = 10' } } },
        { t: 'A right angle', p: 'Turn b to (−1, 3): −3 + 3 = <b>0</b>. The two have nothing in common.', do: { b: { x: -1 * U - 2, z: 1.6 - 3 * U, tag: 'b = (−1, 3)' }, num: { tag: 'a @ b = 0', tone: 'mustard' } } },
        { t: 'Apart', p: 'Turn b to (−3, −1): <b>−10</b>. They point in opposite directions.', do: { b: { x: -3 * U - 1.6, z: 1.6 + 1 * U, tag: 'b = (−3, −1)' }, num: { tag: 'a @ b = −10', tone: 'red' } } }
      ] }
    ]
  });
})();
