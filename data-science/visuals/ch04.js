/* Chapter 4: pandas foundations. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  function item(k, i, x, z, tint, label, n) { return ['t_block', { x: x, z: z, y: 0.05, s: 0.85, tint: tint, tag: label + (n == null ? '' : ' ' + n) }]; }
  KT3D.lab('shelves-3d', {
    set: 'pottingshed', view: { dist: 12.2, pitch: 0.58, y: 0.3, z: 0.4 },
    actors: { m: G.at('t_mark', -5.2, -1.6, 'lake', 'Monday', ['Monday', 'A Series: one value for each label.'], { s: 0.9 }), t: G.at('t_mark', -5.2, 0.6, 'persimmon', 'Tuesday', ['Tuesday', 'Another Series, in another order.'], { s: 0.9 }), r: G.at('t_mark', -5.2, 2.7, 'moss', 'sum', null, { s: 0.9, vis: 0 }),
      m0: item('', 0, -3.0, -1.6, 'lake', 'fern', 5), m1: item('', 1, -0.6, -1.6, 'lake', 'rose', 2), m2: item('', 2, 1.8, -1.6, 'lake', 'basil', 7),
      t0: item('', 0, -3.0, 0.6, 'persimmon', 'basil', 1), t1: item('', 1, -0.6, 0.6, 'persimmon', 'fern', 4), t2: item('', 2, 1.8, 0.6, 'persimmon', 'cactus', 3) },
    scenes: [
      { tab: 'pandas: by label', start: ['Two columns, two orders', 'Monday counts fern, rose, basil. Tuesday counts basil, fern, cactus. What is Monday + Tuesday?'], steps: [
        { t: 'Look for the partner', p: 'pandas reads the labels and puts equal ones below each other. The order plays no part.', do: { t1: { x: -3.0, hop: 0.8 }, t0: { x: 1.8, hop: 0.8 }, t2: { x: 4.2, hop: 0.5 } } },
        { t: 'Add up the pairs', p: 'fern 5 + 4 = 9, basil 7 + 1 = 8. These two have a partner.', do: { r: { vis: 1 }, m0: { z: 2.7, x: -3.0, tag: 'fern 9', tint: 'moss' }, t1: { z: 2.7, x: -3.0, y: 0.75, tag: '', tint: 'moss' }, m2: { z: 2.7, x: 1.8, tag: 'basil 8', tint: 'moss' }, t0: { z: 2.7, x: 1.8, y: 0.75, tag: '', tint: 'moss' } } },
        { t: 'Alone means missing', p: 'Rose has no Tuesday, cactus no Monday. The result is <b>NaN</b>, not 2 and not 3. With <code>fill_value=0</code> you decide otherwise.', do: { m1: { tag: 'rose NaN', tint: 'grey' }, t2: { tag: 'cactus NaN', tint: 'grey' } } }
      ] },
      { tab: 'NumPy: by place', start: ['The same numbers as arrays', 'Now without labels. There is only "first, second, third".'], steps: [
        { t: 'First plus first', p: 'fern 5 + basil 1, rose 2 + fern 4, basil 7 + cactus 3. Three numbers come out: 6, 6, 10.', do: { r: { vis: 1 }, m0: { z: 2.7, tag: '6' }, t0: { z: 2.7, y: 0.75, tag: '' }, m1: { z: 2.7, tag: '6' }, t1: { z: 2.7, y: 0.75, tag: '' }, m2: { z: 2.7, tag: '10' }, t2: { z: 2.7, y: 0.75, tag: '' } } },
        { t: 'What are these numbers?', p: 'Six of what? A fern and a basil were added.', do: { m0: { idle: 'shake', tag: 'fern + basil?', tone: 'red' }, m1: { tag: 'rose + fern?', tone: 'red' }, m2: { tag: 'basil + cactus?', tone: 'red' } }, pop: ['red', 'Flow broken: added by place', 'This happens as soon as you leave the labels behind, for example with .values or .to_numpy(). Only do it when both are certainly in the same order.', 0, 'Back to the labels'] }
      ] }
    ]
  });
  var R = [['Monstera', 'Houseplants', 24, 'Greenway'], ['Pothos', 'Houseplants', 9.5, 'Fernhill'], ['Lavender', 'Garden', 6.5, 'Fernhill'], ['Rose', 'Garden', 19, null], ['Clay pot', 'Pots', 4, 'Kiln & Co'], ['Glazed pot', 'Pots', 22, 'Kiln & Co'], ['Trowel', 'Tools', 8.5, null]];
  var Q = [
    ['df["price"] < 10', function (r) { return r[2] < 10; }, 'A simple mask: one true or false for each row.'],
    ['(df["kind"] == "Pots") & (df["price"] > 10)', function (r) { return r[1] === 'Pots' && r[2] > 10; }, '<b>and</b>: both have to be true.'],
    ['(df["kind"] == "Garden") | (df["price"] > 20)', function (r) { return r[1] === 'Garden' || r[2] > 20; }, '<b>or</b>: one is enough. Monstera and the glazed pot come in through the price.'],
    ['~df["kind"].isin(["Garden", "Pots"])', function (r) { return r[1] !== 'Garden' && r[1] !== 'Pots'; }, '~ turns true into false. Everything that is neither garden nor pots.'],
    ['df["price"].between(6.5, 19)', function (r) { return r[2] >= 6.5 && r[2] <= 19; }, 'Both borders are included, so lavender and rose are in.'],
    ['df["supplier"] == "Fernhill"', function (r) { return r[3] === 'Fernhill'; }, 'A gap is not equal to anything. Rose and trowel stay out.'],
    ['df["supplier"] != "Fernhill"', function (r) { return r[3] !== 'Fernhill'; }, 'Careful: here the <b>gaps come along</b>. "Not Fernhill" also means "nobody knows".'],
    ['df["supplier"].isna()', function (r) { return r[3] === null; }, 'The only reliable way to find gaps.']
  ];
  KTLAB.custom('which-rows', function (box) {
    var i = 0, open = false, seg = el('div', { class: 'bn-row' }), cond = el('div', { class: 'bn-paper', style: 'font:700 15px/1.5 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere' }), t = el('table'), say = el('div', { class: 'bn-say', 'aria-live': 'polite' }), picked = [];
    var check = el('button', { type: 'button', class: 'btn small run', text: 'Check', onclick: function () { open = true; show(); } }), next = el('button', { type: 'button', class: 'btn small', text: 'Next condition', onclick: function () { i = (i + 1) % Q.length; open = false; picked = []; show(); } });
    seg.appendChild(check); seg.appendChild(next);
    [cond, el('div', { style: 'overflow-x:auto' }, [t]), seg, say].forEach(function (x) { box.appendChild(x); });
    function show() {
      cond.textContent = 'df[' + Q[i][0] + ']'; t.innerHTML = ''; t.appendChild(el('tr', {}, ['back?', 'product', 'kind', 'price', 'supplier'].map(function (h) { return el('th', { text: h }); }))); var wrong = 0;
      R.forEach(function (r, k) {
        var is = Q[i][1](r), on = !!picked[k]; if (is !== on) wrong++;
        var c = el('input', { type: 'checkbox', 'aria-label': r[0] }); c.checked = on; c.disabled = open; c.onchange = function () { picked[k] = c.checked; };
        var tr = el('tr', open ? { style: 'background:' + (is ? '#c9dcc4' : 'transparent') } : {}, [el('td', {}, [c, open && is !== on ? el('b', { style: 'color:#9c3f16;margin-left:6px', text: is ? 'missed' : 'not this' }) : ''].filter(Boolean))].concat([r[0], r[1], r[2].toFixed(2), r[3] || 'NaN'].map(function (x) { return el('td', { text: x }); }))); t.appendChild(tr);
      });
      check.disabled = open; say.innerHTML = open ? (wrong ? '<b>' + wrong + (wrong === 1 ? ' row is' : ' rows are') + ' different.</b> ' : '<b>All right.</b> ') + Q[i][2] : 'Condition ' + (i + 1) + ' of ' + Q.length + '. Tick the rows that come back.';
    }
    show();
  });
  var C = [['H', 24], ['P', 4], ['G', 6.5], ['H', 9.5], [null, 12], ['P', 22], ['G', 19], ['H', 18]], TN = { H: 'persimmon', P: 'lake', G: 'moss' }, PX = { H: -3.2, P: 0, G: 3.2 };
  KT3D.lab('tables-3d', {
    set: 'pottingshed', view: { dist: 12.6, pitch: 0.55, y: 0.4, z: 0.2 },
    actors: G.mix(G.each(G.names('r', 8), function (k, i) { var c = C[i]; return ['t_pot', { x: -4.6 + i * 1.25, z: -1.2, y: 0.05, s: 0.7, tint: c[0] ? TN[c[0]] : 'grey', tag: '$' + c[1], info: ['One row', (c[0] ? 'Group ' + { H: 'houseplants', P: 'pots', G: 'garden' }[c[0]] : 'The group is missing') + ', price $' + c[1]] }]; }),
      G.each(['tH', 'tP', 'tG'], function (k) { var g = k[1]; return ['t_tray', { x: PX[g], z: 1.3, sx: 1.3, sz: 0.9, tint: TN[g], vis: 0, tag: { H: 'houseplants', P: 'pots', G: 'garden' }[g], tagY: 0.2 }]; }), { out: ['t_board', { x: 5.2, z: -1.0, s: 0.9, tint: 'cream', vis: 0, tag: 'result' }] }),
    scenes: [
      { tab: 'Three steps', start: ['Eight rows, one after the other', 'Each pot is a row with a price. The colour is the category. You want the mean price per category.'], steps: [
        { t: 'Split', p: 'The rows are sorted onto tables, one for each category.', do: G.mix({ tH: { vis: 1 }, tP: { vis: 1 }, tG: { vis: 1 } }, G.set('r', 8, function (i) { var g = C[i][0]; if (!g) return { x: 5.2, z: 2.6, idle: 'shake' }; var n = C.slice(0, i).filter(function (q) { return q[0] === g; }).length; return { x: PX[g] - 0.8 + n * 0.8, z: 1.3, y: 0.12, hop: 1 }; })) },
        { t: 'Apply', p: 'On each table the same sum is done: here the mean. No table knows anything about the others.', do: { tH: { tag: 'mean $17.17' }, tP: { tag: 'mean $13.00' }, tG: { tag: 'mean $12.75' }, r0: { tag: '' }, r3: { tag: '' }, r7: { tag: '' }, r1: { tag: '' }, r5: { tag: '' }, r2: { tag: '' }, r6: { tag: '' } } },
        { t: 'Combine', p: 'The three results become a new table. Eight rows have become three.', do: { out: { vis: 1, tag: '3 rows, one per group', idle: 'glow' } } }
      ] },
      { tab: 'The grey pot', start: ['One row without a category', 'Somebody forgot to fill it in. What does groupby do with it?'], steps: [
        { t: 'It finds no table', p: 'The other seven are sorted. The grey one has nowhere to go.', do: G.mix({ tH: { vis: 1 }, tP: { vis: 1 }, tG: { vis: 1 } }, G.set('r', 8, function (i) { var g = C[i][0]; if (!g) return { x: 0, z: 3.2, tag: '$12, no category', tone: 'red', idle: 'shake' }; var n = C.slice(0, i).filter(function (q) { return q[0] === g; }).length; return { x: PX[g] - 0.8 + n * 0.8, z: 1.3, y: 0.12, tag: '' }; })) },
        { t: 'And disappears', p: 'The sums of the groups give $103. The table holds $115.', do: { r4: { vis: 0 }, out: { vis: 1, tag: '$103 of $115', tone: 'red' } }, pop: ['red', 'Flow broken: $12 are missing', 'groupby drops rows without a group and says nothing. Use dropna=False, or compare the totals.', 0, 'Bring it back'] }
      ] }
    ]
  });
  KTLAB.predict('adds-up', [
    { code: 's = pd.Series([4, np.nan, 6])\ns.sum()', options: ['10.0', 'nan', '5.0'], answer: 0, why: 'The sum skips the gap.' },
    { code: 's.mean()', options: ['3.33', '5.0', 'nan'], answer: 1, why: '10 divided by 2. The gap is not counted, neither above nor below the line.' },
    { code: 'len(s), s.count()', options: ['(3, 3)', '(2, 2)', '(3, 2)'], answer: 2, why: '`len` counts places, `count` counts real values.' },
    { code: '(s + 1).sum()', options: ['12.0', '13.0', 'nan'], answer: 0, why: '5 and 7. A gap plus 1 is still a gap, and the sum skips it. So no 1 is added for it.' },
    { code: 'np.array([4, np.nan, 6]).sum()', options: ['10.0', 'nan', '0.0'], answer: 1, why: 'NumPy does not skip. One gap, and the whole sum is missing. `np.nansum` skips.' },
    { code: 's == np.nan', options: ['[False, True, False]', '[False, False, False]', 'an error'], answer: 1, why: 'A gap is not equal to anything, not even to another gap. `s.isna()` finds it.' },
    { code: 'pd.Series([np.nan, np.nan]).sum()', options: ['nan', '0.0', 'an error'], answer: 1, why: 'The sum of nothing is 0. In a sales report this looks like "sold nothing". Use `min_count=1`.' },
    { code: 's.fillna(0).mean()', options: ['5.0', '3.33', 'nan'], answer: 1, why: 'Now there are three values, one of them 0. You have claimed that the missing one was zero.' }
  ].map(function (q) { q.why = q.why.replace(/`([^`]+)`/g, '<code>$1</code>'); return q; }));
})();
