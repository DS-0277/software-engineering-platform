/* Chapter 3: data and where it comes from. */
(function () {
  'use strict';
  var G = GREENHOUSE, OC = ['persimmon', 'persimmon', 'teal', 'mustard', 'mustard', 'mustard'], NAME = ['lavender', 'small pot', 'monstera', 'tomato', 'soil', 'plant food'];
  var tray = function (i, x, vis) { return G.at('t_tray', x, -1.7, ['persimmon', 'teal', 'mustard'][i], 'order ' + (10412 + i), ['Order ' + (10412 + i), 'One purchase at the till, with everything that was in the basket.'], { s: 1.05, vis: vis === undefined ? 1 : vis }); };
  KT3D.lab('grain-3d', {
    set: 'greenhouse', view: { dist: 13.2, pitch: 0.62, y: 0.5, z: 0.4 },
    actors: G.mix({
      r0: tray(0, -3.6), r1: tray(1, 0), r2: tray(2, 3.6), count: G.at('t_mark', -4.9, 0.2, 'cream', 'rows: ?', ['The counter', 'Counts whatever stands in one row.'], { s: 1.5 }),
      bee: ['t_bee', { x: -4.9, y: 1.6, z: 0.2, tint: 'mustard', s: 1.2, idle: 'bob' }]
    }, G.row('p', 6, -4, -1.7, 0.5, 't_pot', function (i) { var x = [-4.1, -3.1, 0, 3.0, 3.6, 4.2][i]; return { x: x, z: -1.7, y: 0.1, s: 0.72, tint: OC[i], info: [NAME[i], 'One product in order ' + [10412, 10412, 10413, 10414, 10414, 10414][i] + '.'] }; })),
    scenes: [
      { tab: 'Two ways to count', start: ['Three orders', 'Three customers paid. Their baskets stand in three trays, with six products in them.'], steps: [
        { t: 'Table orders', p: 'One row is <b>one order</b>. You count the trays: <b>3 rows</b>. What is inside, this table doesn\'t know.', do: { count: { tag: 'rows: 3', tone: 'teal' }, r0: { idle: 'glow' }, r1: { idle: 'glow' }, r2: { idle: 'glow' } } },
        { t: 'Table order_lines', p: 'Now one row is <b>one product in one order</b>. Every pot steps out of its tray and becomes a row of its own.', do: G.mix({ r0: { idle: '' }, r1: { idle: '' }, r2: { idle: '' }, count: { tag: 'rows: 6', tone: 'mustard' } }, G.set('p', 6, function (i) { return { x: -3.6 + i * 1.5, z: 1.9, y: 0, hop: 0.9, s: 0.85, tag: String([10412, 10412, 10413, 10414, 10414, 10414][i]), tone: OC[i] }; })) },
        { t: 'The number repeats', p: 'Order 10412 now stands in two rows and 10414 in three. That is not a mistake. It is the grain.', do: { p0: { idle: 'glow' }, p1: { idle: 'glow' } } },
        { t: 'Both tables are right', p: 'Orders: count trays. Products sold: count pots. You only have to know which one is in front of you.', do: { p0: { idle: '' }, p1: { idle: '' }, bee: { x: 0, z: 0.4 } } }
      ] },
      { tab: 'The wrong count', set: G.mix({ count: { tag: 'rows: 6', tone: 'mustard' } }, G.set('p', 6, function (i) { return { x: -3.6 + i * 1.5, z: 1.9, y: 0, s: 0.85 }; })), start: ['A quick question', 'Rosa asks how many orders there were. In front of you lies the table order_lines.'], steps: [
        { t: 'Count the rows', p: 'Six rows. "We had six orders."', do: { bee: { x: 3.9, z: 1.9 }, count: { tag: '6 orders?', tone: 'red' } } },
        { t: 'Everything after it is wrong', p: 'The average order is now half as large as it really is, and nobody sees an error message.', do: { count: { idle: 'shake' } }, pop: ['red', 'Flow broken: rows are not orders', 'One row is one product here. In the real table that would be 31,479 instead of 16,699.', 'next', 'Count it the right way'] },
        { t: 'Count different numbers', p: 'Count the <b>different</b> order numbers instead: 10412, 10413, 10414. Three orders.', do: G.mix({ count: { idle: '', tag: '3 orders', tone: 'moss' } }, G.set('p', 6, function (i) { return { x: [-4.1, -3.1, 0, 3.0, 3.6, 4.2][i], z: -1.7, y: 0.1, s: 0.72, hop: 0.9 }; })) }
      ] },
      { tab: 'Stock at month end', set: G.mix({ r0: { tag: '31 January', tint: 'lake', tone: 'lake' }, r1: { tag: '28 February', tint: 'lake', tone: 'lake' }, r2: { tag: '31 March', tint: 'lake', tone: 'lake' }, count: { tag: 'in stock: ?' } }, G.set('p', 6, { vis: 0 }), { p0: { vis: 1, tint: 'moss', x: -3.9 }, p1: { vis: 1, tint: 'moss', x: -3.3 } }), start: ['Two pots on a shelf', 'At the end of every month somebody counts the shelf. Nothing is sold and nothing arrives.'], steps: [
        { t: 'January', p: 'Two pots. The table gets a row with a 2.', do: { count: { tag: 'January: 2', tone: 'lake' } } },
        { t: 'February and March', p: 'The same two pots are counted again. The table has three rows with a 2 in each.', do: { p0: { x: 3.3, hop: 1 }, p1: { x: 3.9, hop: 1 }, count: { tag: '2, 2, 2', tone: 'lake' } } },
        { t: 'Add them up?', p: '2 + 2 + 2 = 6. But there are only two pots on the shelf.', do: { count: { tag: 'in stock: 6', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: a level is not a flow', 'You may add up sales over time, but not stock. Take the last value or the average.', 'close', 'Understood'] }
      ] }
    ]
  });
  KTLAB.sort('label-the-columns', { bins: ['Amount', 'Category', 'Ordered category', 'Date', 'Identifier'], items: [
    ['quantity: 1, 4, 2', 'Amount', 'You may add and average it.'], ['shop_id: 1, 2, 3, 4', 'Identifier', 'Digits, but only a name for a shop.'], ['channel: Search, Flyer, Friend', 'Category', 'No order in it.'], ['order_date: 2026-06-13', 'Date', 'You can sort, subtract and group by month.'],
    ['box size: small, medium, large', 'Ordered category', 'There is an order, but no exact distance.'], ['postcode: 01067', 'Identifier', 'As a number it would lose its zero.'], ['unit_price: 24.00', 'Amount', 'You may average it. A sum of prices rarely makes sense.'], ['status: complete, cancelled', 'Category', 'Two groups to count.'],
    ['rating: 1 to 5 stars', 'Ordered category', 'Five stars are better than four, but nobody knows by how much.'], ['delivered: 2026-06-17', 'Date', 'Minus the order date, it becomes an amount: days.'], ['loyalty card: 7731 0042', 'Identifier', 'It names one customer.'], ['temperature: 18.5 degrees', 'Amount', 'Measured. But 20 degrees isn\'t twice as warm as 10.']
  ] });
  var door = function (x, tint, tag, info) { return ['t_gate', { x: x, z: -2.6, tint: tint, tag: tag, tone: tint, s: 1.05, info: info }]; };
  KT3D.lab('four-doors-3d', {
    set: 'greenhouse', view: { dist: 13.8, pitch: 0.55, y: 0.6, z: 0.2 },
    actors: {
      d1: G.at('t_shop', -4.8, -2.3, 'persimmon', 'the till', ['The till', 'Writes down every sale at the moment of paying.'], { s: 0.95 }), d2: G.at('t_laptop', -1.6, -2.1, 'lake', 'the website', ['The website', 'Writes down every page and every click.'], { s: 1.2 }),
      d3: G.at('t_dial', 1.6, -2.1, 'teal', 'the sensors', ['The sensors', 'Measure temperature and humidity every ten minutes.'], { s: 1.05 }), d4: G.at('t_letter', 4.8, -2.1, 'plum', 'the survey', ['The survey', 'Asks people what they think.'], { s: 1.3 }),
      bed: G.at('t_bed', 0, 2.3, 'oak', 'the data', ['The data', 'What you get to see in the end.'], { s: 1.35 }),
      a: ['ann', { x: -5.6, z: 0.2, s: 0.8, vis: 0, info: ['A buyer', 'Paid, so there is a row.'] }], b: ['ben', { x: -4.0, z: 0.2, s: 0.8, vis: 0, info: ['A visitor', 'Looked around and left.'] }],
      s1: ['t_sprout', { x: -4.8, z: -1.2, tint: 'persimmon', s: 1.8, vis: 0 }], s2: ['t_sprout', { x: -1.6, z: -1.2, tint: 'lake', s: 1.8, vis: 0 }], s3: ['t_sprout', { x: 1.6, z: -1.2, tint: 'teal', s: 1.8, vis: 0 }], s4: ['t_sprout', { x: 4.8, z: -1.2, tint: 'plum', s: 1.8, vis: 0 }],
      g1: ['wilt', { x: -4.0, z: 1.2, s: 0.8, vis: 0 }], g2: ['wilt', { x: -1.3, z: 0.6, s: 0.8, vis: 0 }], g3: ['wilt', { x: 1.6, z: 0.6, s: 0.8, vis: 0 }], g4: ['wilt', { x: 4.8, z: 0.6, s: 0.8, vis: 0 }]
    },
    scenes: [
      { tab: 'What comes in', start: ['Four doors', 'Each source lets facts into the greenhouse. The bed in front is the data you work with.'], steps: [
        { t: 'The till', p: 'A customer pays, and a row grows: product, time, amount. Exact, because money depends on it.', do: { a: { vis: 1 }, s1: { vis: 1, x: -1.5, z: 2.3, y: 0.35, hop: 1 }, d1: { idle: 'glow' } } },
        { t: 'The website', p: 'Every page view is a row, even without a purchase. Far more rows, and much noise.', do: { d1: { idle: '' }, d2: { idle: 'glow' }, s2: { vis: 1, x: -0.5, z: 2.3, y: 0.35, hop: 1 } } },
        { t: 'The sensors', p: 'Day and night, without getting tired. They measure, but they don\'t know why.', do: { d2: { idle: '' }, d3: { idle: 'glow' }, s3: { vis: 1, x: 0.5, z: 2.3, y: 0.35, hop: 1 } } },
        { t: 'The survey', p: 'The only door for opinions and plans. A row grows only if somebody answers.', do: { d3: { idle: '' }, d4: { idle: 'glow' }, s4: { vis: 1, x: 1.5, z: 2.3, y: 0.35, hop: 1 } } }
      ] },
      { tab: 'What stays outside', set: { a: { vis: 1 }, s1: { vis: 1, x: -1.5, z: 2.3, y: 0.35 }, s2: { vis: 1, x: -0.5, z: 2.3, y: 0.35 }, s3: { vis: 1, x: 0.5, z: 2.3, y: 0.35 }, s4: { vis: 1, x: 1.5, z: 2.3, y: 0.35 } }, start: ['The gap beside each door', 'The bed looks full. What didn\'t get in?'], steps: [
        { t: 'Beside the till', p: 'This visitor looked for ten minutes and left. <b>The till knows nothing about it.</b>', do: { b: { vis: 1, tag: 'no row', tone: 'red', idle: 'shake' }, g1: { vis: 1 } } },
        { t: 'Beside the website', p: 'Somebody looks on the phone and buys on the laptop: two visitors. Somebody else refuses cookies: none.', do: { b: { idle: '' }, g2: { vis: 1, tag: 'one person, two visitors', tone: 'red' } } },
        { t: 'Beside the sensor', p: 'The battery was empty from Friday to Monday. In the table there is just a gap between two rows.', do: { g3: { vis: 1, tag: 'three days missing', tone: 'red' } } },
        { t: 'Beside the survey', p: '300 of 2,900 customers answered. The others are silent, and silence isn\'t a "yes".', do: { g4: { vis: 1, tag: '2,600 silent', tone: 'red' } }, pop: ['red', 'Flow broken: the gaps are invisible', 'Nothing in the table tells you who isn\'t in it. You have to know how the data was collected.', 'close', 'Understood'] }
      ] }
    ]
  });
  var RAW = [['Glazed pot', '22,50', '05.03.2026', 'Töpferei Grün'], ['Clay pot, small', '4,20', '12.03.2026', 'Kiln & Co'], ['Plant stand', '1.034,00', '01.04.2026', 'Möbel Käfer']];
  var bad = function (t) { return t.replace(/ö/g, 'Ã¶').replace(/ü/g, 'Ã¼').replace(/ä/g, 'Ã¤'); }, M = ['January', 'February', 'March', 'April', 'May'];
  BENCH.dials('repair-the-import', {
    controls: [{ id: 's', label: 'Separator', options: [['c', 'comma'], ['s', 'semicolon'], ['t', 'tab']] }, { id: 'e', label: 'Encoding', options: [['w', 'Windows-1252'], ['u', 'UTF-8']] }, { id: 'l', label: 'Country for numbers and dates', options: [['us', 'United States'], ['at', 'Austria']] }],
    run: function (v) {
      var f = v.e === 'u' ? String : bad, L = ['product;price;valid_from;supplier'].concat(RAW.map(function (r) { return r.join(';'); })), head, rows, n = 0;
      if (v.s === 's') { head = ['product', 'price', 'valid_from', 'supplier']; rows = RAW.map(function (r) { var d = r[2].split('.'), p = v.l === 'at' ? r[1].replace('.', '').replace(',', '.') : r[1].replace(/[.,]/g, '') / (r[1].indexOf('.') > 0 ? 100000 : 1); return [r[0], v.l === 'at' ? '$' + (+p).toLocaleString('en-US', { minimumFractionDigits: 2 }) : r[1].indexOf('.') > 0 ? '$1.034' : '$' + (+p).toLocaleString('en-US'), v.l === 'at' ? +d[0] + ' ' + M[+d[1] - 1] : +d[0] > 12 ? 'text: ' + r[2] : ['', 'January', '', '', '', 'May', '', '', '', '', '', '', 'December'][+d[0]] + ' ' + +d[1], f(r[3])]; }); }
      else if (v.s === 'c') { head = ['product;price;valid_from;supplier', 'column 2', 'column 3']; rows = L.slice(1).map(function (l) { var p = l.split(','); return [f(p[0]), f(p[1] || ''), f(p[2] || '')]; }); } else { head = ['product;price;valid_from;supplier']; rows = L.slice(1).map(function (l) { return [f(l)]; }); }
      n = (v.s === 's') + (v.e === 'u') + (v.l === 'at');
      return { table: { head: head, rows: rows }, n: n, say: v.s !== 's' ? 'The file is cut in the wrong places. Look at the signs between the values.' : v.l !== 'at' ? 'A glazed pot for $2,250, and the clay pot is valid from 3 December. The columns look fine, the values don\'t.' : v.e !== 'u' ? 'Prices and dates are right. But who is "TÃ¶pferei"?' : 'Everything makes sense: prices, dates and names.', tone: n === 3 ? 'good' : '' };
    },
    goals: [['Get four columns out of the file.', function (v) { return v.s === 's'; }], ['Every price, date and name makes sense.', function (v, r) { return r.n === 3; }]], tries: [{ s: 's', e: 'u', l: 'at' }]
  });
  BENCH.dials('missing-customers', {
    controls: [{ id: 'w', label: 'Who is asked?', options: [['r', 'People who have had the box for over a year'], ['c', 'Everybody who has the box now'], ['a', 'Everybody who ever had it']], value: 'c' }, { id: 'h', label: 'How?', options: [['m', 'They may write a review'], ['p', 'We call 100 of them']], value: 'p' }],
    run: function (v) {
      var G0 = { r: [2, 4, 14, 80], c: [8, 14, 30, 90], a: [140, 96, 88, 113] }[v.w], w = v.h === 'm' ? [0.3, 0.06, 0.05, 0.25] : [1, 1, 1, 1], q = G0.map(function (n, i) { return n * w[i]; }), sum = q.reduce(function (a, b) { return a + b; }, 0), K = ['1 star', '2 stars', '3 stars', '4 or 5'], avg = (q[0] + 2 * q[1] + 3 * q[2] + 4.6 * q[3]) / sum, truth = v.w === 'a' && v.h === 'p';
      return { chart: { type: 'column', x: 'rating', y: 'share', data: q.map(function (n, i) { return { rating: K[i], share: n / sum }; }), fy: '0%', y0: 0, ymax: 1.08, label: true, title: 'Answers', h: 230 }, cards: [['Average rating', avg.toFixed(1), avg > 4 ? 'moss' : avg > 3.3 ? 'mustard' : 'persimmon'], ['People who had a chance to answer', { r: 100, c: 142, a: 437 }[v.w] + ' of 437']],
        say: v.w === 'r' ? 'Wonderful numbers. But everybody who didn\'t like the box stopped long before the year was over.' : v.w === 'c' ? 'Better, but those who stopped are still missing. And they are the ones who could tell you what is wrong.' : v.h === 'm' ? 'Now everybody could answer, but mostly the furious and the delighted do. The middle is silent.' : 'Not a nice number, but one you can work with. A third of all people who tried the box gave it one star.', tone: truth ? 'good' : '', avg: avg };
    },
    goals: [['Find the setting with the most flattering result.', function (v, r) { return r.avg > 4.1; }], ['Find the setting that comes closest to the truth.', function (v) { return v.w === 'a' && v.h === 'p'; }]], tries: [{ w: 'r', h: 'm' }, { w: 'a', h: 'p' }]
  });
  var SH = ['Harbour Street', 'Mill Lane', 'Station Road'], MO = ['April', 'May', 'June'], V = [[6671, 7460, 5698], [5242, 6112, 4076], [2079, 2557, 2962]], n0 = function (x) { return x.toLocaleString('en-US'); }, LONG = []; SH.forEach(function (s, i) { MO.forEach(function (m, j) { LONG.push({ shop: s, month: m, sales: V[i][j] }); }); });
  var wide = function (more) { return { head: ['shop'].concat(MO, more ? ['July'] : []), rows: SH.map(function (s, i) { return [s].concat(V[i].map(n0), more ? [n0([5120, 3890, 3050][i])] : []); }) }; }, long = function (k, more) { return { head: ['shop', 'month', 'sales'], rows: LONG.slice(0, k).map(function (r) { return [r.shop, r.month, n0(r.sales)]; }).concat(more ? [['Harbour Street', 'July', '5,120'], ['Mill Lane', 'July', '3,890'], ['Station Road', 'July', '3,050']] : []) }; };
  BENCH.steps('wide-and-long', { steps: [
    { t: 'Wide.', p: 'One row per shop, one column per month. Pleasant to read, and how most reports look.', table: wide() },
    { t: 'The first row becomes three.', p: 'Take Harbour Street. The name of each column moves <b>into</b> the table, into a column called month.', table: long(3) },
    { t: 'Long.', p: 'Nine numbers, nine rows. One row is now <b>one shop in one month</b>.', table: long(9) },
    { t: 'July arrives.', p: 'In the wide table a new column appears. Every formula that adds up April to June misses it.', table: wide(true) },
    { t: 'July arrives in the long table.', p: 'Three new rows at the end. "Add up sales per shop" still works, without a change.', table: long(9, true) },
    { t: 'Charts want it long.', p: 'Month along the bottom, sales as the height, shop as the colour: three columns, three jobs.', chart: { type: 'line', x: 'month', xt: 'cat', y: 'sales', color: 'shop', data: LONG, fy: '#,##0', y0: 0, h: 240 } }
  ] });
})();
