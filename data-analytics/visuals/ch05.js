/* Chapter 5: spreadsheets for analysis. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  var D = [['Basil', 'mustard', '$2.20'], ['Lavender', 'plum', '$6.50'], ['Monstera', 'moss', '$24'], ['Clay pot', 'persimmon', '$4.00'], ['Olive', 'teal', '$48'], ['Clay pot', 'persimmon', '$4.20']], X = [-4.4, -2.65, -0.9, 0.85, 2.6, 4.35], id = ['d0', 'd1', 'd2', 'd3', 'd4', 'd5'];
  var walk = function (n) { return { bee: { x: X[n], y: 1.5, hop: 0.3 } }; };
  KT3D.lab('seed-drawers-3d', {
    set: 'pottingshed', view: { dist: 13.4, pitch: 0.5, y: 0.7, z: 0.3 },
    actors: G.mix(G.each(id, function (k, i) { return ['t_block', { x: X[i], z: -1.2, sx: 1.9, sy: 1.7, sz: 1.6, tint: D[i][1], tag: D[i][0], tone: D[i][1], info: ['Drawer ' + (i + 1), D[i][0] + ', ' + D[i][2]] }]; }), {
      ask: ['t_letter', { x: -4.4, z: 1.9, tint: 'cream', tag: 'Monstera?', s: 1.1, info: ['What you look for', 'The first part of the formula.'] }], bee: ['t_bee', { x: -4.4, y: 1.5, z: -0.2, tint: 'mustard', s: 1.2, idle: 'bob', info: ['XLOOKUP', 'Goes along the drawers from the first to the last.'] }],
      res: ['t_token', { x: 2.6, z: 1.9, tint: 'mustard', tag: 'result', vis: 0, s: 2, info: ['What it brings back', 'The value from the same row of another column.'] }]
    }),
    scenes: [
      { tab: 'Found', code: '=XLOOKUP("Monstera", products, prices, "unknown")', start: ['Six drawers', 'Each drawer has a name on the front and a price inside. The formula looks for one name.'], steps: [
        { t: 'Is it this one?', p: 'It begins at the first drawer and compares the names: Basil? No. Lavender? No.', do: walk(1) },
        { t: 'Found', p: 'Monstera. The names are exactly the same, so it stops.', do: G.mix(walk(2), { d2: { idle: 'glow' } }) },
        { t: 'Bring it back', p: 'It takes the price out of <b>the same row</b>: $24. It doesn\'t look at the other drawers any more.', do: { d2: { idle: '' }, res: { vis: 1, tag: '$24', tone: 'moss', hop: 0.8 } } }
      ] },
      { tab: 'Not found', code: '=XLOOKUP("Monstera ", products, prices, "unknown")', set: { ask: { tag: '"Monstera "', tone: 'red' } }, start: ['A space at the end', 'Somebody typed "Monstera" and a space. You don\'t see it.'], steps: [
        { t: 'Past the right drawer', p: '"Monstera" and "Monstera " are different texts. The bee flies on.', do: G.mix(walk(3), { d2: { idle: 'shake' } }) },
        { t: 'To the end', p: 'No drawer fits. The formula answers with its fourth part.', do: G.mix(walk(5), { d2: { idle: '' }, res: { vis: 1, tint: 'grey', tag: 'unknown', tone: 'red' } }), pop: ['red', 'Flow broken: no match', 'Without the fourth part you would see #N/A. Clean the text with TRIM, and don\'t hide the error.', 'next', 'Clean it'] },
        { t: 'TRIM', p: '<code>TRIM(A2)</code> cuts off the space, and the drawer is found.', do: G.mix(walk(2), { ask: { tag: 'Monstera', tone: 'moss' }, d2: { idle: 'glow' }, res: { tint: 'mustard', tag: '$24', tone: 'moss' } }) }
      ] },
      { tab: 'Found twice', code: '=XLOOKUP("Clay pot", products, prices)', set: { ask: { tag: 'Clay pot?' } }, start: ['Two drawers, one name', 'The clay pot got a new price in March. The old drawer was never removed.'], steps: [
        { t: 'The first one wins', p: 'The formula stops at the fourth drawer and brings back $4.00.', do: G.mix(walk(3), { d3: { idle: 'glow' }, res: { vis: 1, tag: '$4.00', tone: 'mustard' } }) },
        { t: 'Nobody mentions the other', p: 'The sixth drawer holds the valid price: $4.20. No error and no hint.', do: { d3: { idle: '' }, d5: { idle: 'shake', tag: 'Clay pot $4.20', tone: 'red' }, res: { tag: '$4.00', tone: 'red' } }, pop: ['red', 'Flow broken: a duplicate in the list', 'Before you look up, check that every name appears only once.', 'close', 'Understood'] }
      ] }
    ]
  });
  var SHOP = ['persimmon', 'teal', 'mustard'], CAT = [0, 0, 1, 1, 0, 1, 2, 2, 0, 1, 2, 0], SH = [0, 1, 0, 2, 0, 1, 2, 1, 2, 0, 0, 1], cnt, part = ['t_pot', 't_block', 't_basket'], ks = [0.62, 0.62, 0.62];
  var put = function (fn) { cnt = {}; return G.set('p', 12, function (i) { var k = fn(i), n = cnt[k[0] + ',' + k[1]] = (cnt[k[0] + ',' + k[1]] || 0) + 1; return { x: k[0] + ((n - 1) % 3 - 1) * 0.5, z: k[1] + Math.floor((n - 1) / 3) * 0.5 - 0.2, y: 0.12, hop: 1, s: 0.5 }; }); };
  var pots = {}; for (var i = 0; i < 12; i++) pots['p' + i] = [part[CAT[i]], { x: -5.0 + (i % 6) * 0.72, z: 2.6 + Math.floor(i / 6) * 0.75, s: ks[CAT[i]], tint: SHOP[SH[i]], info: ['One sale', 'Shape: ' + ['plant', 'pot', 'care'][CAT[i]] + '. Colour: the shop.'] }];
  var T = function (x, z, tint, tag, s) { return ['t_tray', { x: x, z: z, tint: tint, tag: tag, tone: tint, vis: 0, s: s || 0.92 }]; };
  KT3D.lab('turning-table-3d', {
    set: 'greenhouse', view: { dist: 13.2, pitch: 0.78, y: 0.3, z: 0.5 },
    actors: G.mix(pots, { a0: T(-3.2, -1.9, 'persimmon', 'Harbour Street'), a1: T(0, -1.9, 'teal', 'Mill Lane'), a2: T(3.2, -1.9, 'mustard', 'Station Road'), b0: T(-3.2, -0.2, 'moss', 'plants'), b1: T(0, -0.2, 'plum', 'pots'), b2: T(3.2, -0.2, 'lake', 'care'), c0: T(-3.2, 0.1, 'persimmon', ''), c1: T(0, 0.1, 'teal', ''), c2: T(3.2, 0.1, 'mustard', '') }),
    scenes: [{ tab: 'One table, three questions', start: ['Twelve sales', 'Every thing in front is one row. The colour is the shop, the shape is the category.'], steps: [
      { t: 'Shop in Rows', p: 'The rows are sorted by colour. Count or add up what is in each tray, and you have <b>sales per shop</b>.', do: G.mix({ a0: { vis: 1 }, a1: { vis: 1 }, a2: { vis: 1 } }, put(function (i) { return [-3.2 + SH[i] * 3.2, -1.9]; })) },
      { t: 'Category instead', p: 'You drag another field into Rows. The same twelve things are sorted by shape: <b>sales per category</b>.', do: G.mix({ a0: { vis: 0 }, a1: { vis: 0 }, a2: { vis: 0 }, b0: { vis: 1 }, b1: { vis: 1 }, b2: { vis: 1 } }, put(function (i) { return [-3.2 + CAT[i] * 3.2, -0.2]; })) },
      { t: 'Shop in Rows, category in Columns', p: 'Now both. Nine places, and in each stand the sales of one shop <b>and</b> one category. An empty place is an answer, too.', do: G.mix({ b0: { vis: 1, z: -1.9, x: -3.2, tag: 'plants' }, b1: { z: -1.9, tag: 'pots' }, b2: { z: -1.9, tag: 'care' }, c0: { vis: 1, z: -0.3, x: -3.2, tint: 'moss' }, c1: { vis: 1, z: -0.3, tint: 'plum' }, c2: { vis: 1, z: -0.3, tint: 'lake' }, a0: { vis: 1, x: -3.2, z: 1.3, tint: 'moss', tag: '' }, a1: { vis: 1, z: 1.3, tint: 'plum', tag: '' }, a2: { vis: 1, z: 1.3, tint: 'lake', tag: '' } }, put(function (i) { return [-3.2 + CAT[i] * 3.2, [-1.9, -0.3, 1.3][SH[i]]]; })) },
      { t: 'A filter', p: 'Only the persimmon shop is let in. Everything else leaves the table, and all numbers become smaller.', do: G.mix(G.set('p', 12, function (i) { return SH[i] ? { vis: 0 } : {}; }), { c0: { vis: 0 }, c1: { vis: 0 }, c2: { vis: 0 }, a0: { vis: 0 }, a1: { vis: 0 }, a2: { vis: 0 } }) }
    ] }, { tab: 'The old photograph', set: G.mix({ a0: { vis: 1 }, a1: { vis: 1 }, a2: { vis: 1 } }, put(function (i) { return [-3.2 + SH[i] * 3.2, -1.9]; }), { p11: { vis: 0 }, p10: { vis: 0 } }), start: ['Monday morning', 'The PivotTable was built on Friday, from ten sales.'], steps: [
      { t: 'Two new sales', p: 'They are added to the list. In the PivotTable nothing moves.', do: { p10: { vis: 1, x: -0.6, z: 2.4, y: 0, s: 0.75, tag: 'new', tone: 'red' }, p11: { vis: 1, x: 0.6, z: 2.4, y: 0, s: 0.75, tag: 'new', tone: 'red' } }, pop: ['red', 'Flow broken: not refreshed', 'The table shows Friday. Nobody can see that from the outside.', 'next', 'Refresh'] },
      { t: 'Refresh', p: 'Now the list is read again, and both land in their trays.', do: { p10: { x: -2.6, z: -1.7, y: 0.12, s: 0.5, hop: 1.4, tag: '' }, p11: { x: 0.5, z: -1.7, y: 0.12, s: 0.5, hop: 1.4, tag: '' } } }
    ] }]
  });
  BENCH.dials('price-the-box', {
    controls: [{ id: 'p', label: 'Price', min: 13, max: 21, step: 0.5, value: 15, fmt: function (x) { return '$' + x.toFixed(2); } }, { id: 'l', label: 'Customers who leave per extra dollar', min: 0, max: 20, step: 2, value: 0 }, { id: 'c', label: 'Costs per box', min: 11, max: 16, step: 0.1, value: 13.7, fmt: function (x) { return '$' + x.toFixed(2); } }],
    run: function (v) {
      var f = function (p) { var n = Math.max(0, 130 - v.l * (p - 15)); return { n: n, profit: n * (p - v.c) - 420 }; }, r = f(v.p), P = [], best = -1e9, bp = 0; for (var p = 13; p <= 21; p += 0.5) { var q = f(p); P.push({ price: p, profit: Math.round(q.profit) }); if (q.profit > best) { best = q.profit; bp = p; } }
      return { chart: { type: 'line', x: 'price', xt: 'num', y: 'profit', data: P, fx: '$0', fy: '$#,##0', refs: [{ v: 0, text: 'nothing lost' }], notes: [{ x: v.p, y: Math.round(r.profit), text: 'here' }], h: 240, title: 'Profit per month' }, cards: [['Customers', Math.round(r.n), 'lake'], ['Profit per month', '$' + Math.round(r.profit).toLocaleString('en-US'), r.profit < 0 ? 'red' : 'moss'], ['Best price in this model', '$' + bp.toFixed(2), 'mustard']], profit: r.profit, best: bp,
        say: v.l === 0 ? 'Nobody leaves, so the highest price is always the best. Do you believe that?' : v.l < 12 ? 'Now a higher price costs customers, but it still pays off.' : 'With so many leaving, the curve turns over: beyond the top, every dollar more costs money.', tone: v.l > 0 ? 'good' : '' };
    },
    goals: [['Reach a profit without anybody leaving in the model.', function (v, r) { return v.l === 0 && r.profit > 0; }], ['Find a number of leaving customers for which $21 is no longer the best price.', function (v, r) { return r.best < 21; }]], tries: [{ p: 19, l: 0 }, { p: 18, l: 20 }]
  });
  BENCH.spot('review-the-model', { text: 'A colleague calculated the profit of a stand at the spring market. The formulas stand in brackets. Click what you would ask about.', head: ['Line', 'Value', 'Note'], rows: [
    ['Visitors per day', '900', 'estimate'], ['Share that buys', '6%', 'as last year'], ['Average order', '$26.50', ''], ['Sales per day', '$1,431  (=B1*B2*B3)', ''], ['Sales, 3 days', '$5,152  (=B4*3*1.2)', ''], ['Cost of goods', '$2,100', 'typed in'], ['Stand', '$650', 'invoice of the market'], ['Staff', '$0', ''], ['Profit', '$2,402  (=B5-B6-B7)', '']
  ], wrong: { '4,1': 'What is the 1.2? A guess of 20% more, hidden in the formula. It belongs in a line of its own, with a reason.', '5,1': 'Typed in. If more visitors come, the cost of the goods must rise too. It should be calculated from the sales.', '7,1': 'Three days without anybody working there? Either somebody works for nothing, or it was forgotten.', '8,1': 'The formula leaves out the staff (B8). If somebody fills it in, the profit won\'t change.' }, fine: { '0,1': 'A guess, but marked as one. Fine for a model.', '6,1': 'With a source. That is how it should be.', '1,1': 'It says where it comes from.' }, end: 'None of this is bad will. Every one of these happens to everybody, and a second pair of eyes finds them within five minutes.' });
  KTLAB.sort('what-broke-it', { bins: ['Lookup', 'PivotTable', 'Model'], items: [
    ['A product gets the price of its neighbour in the alphabet', 'Lookup', 'The nearest match instead of the exact one.'], ['The sales of yesterday are missing', 'PivotTable', 'Nobody pressed Refresh.'], ['After inserting a column, all prices are wrong', 'Lookup', 'VLOOKUP counts columns with a fixed number.'],
    ['Twice as many orders as in the books', 'PivotTable', 'It counts rows instead of different orders.'], ['The result doesn\'t react to an input', 'Model', 'A number was typed over a formula in between.'], ['The project pays for itself within an hour', 'Model', 'Thousands and dollars were mixed.'],
    ['One of two equal names is never found', 'Lookup', 'It always takes the first one.'], ['The three Mays of three years stand in one row', 'PivotTable', 'Grouped by month without the year.'], ['Every price increase makes the profit larger', 'Model', 'The model holds the number of customers fixed.']
  ] });
})();
