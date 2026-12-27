/* Chapter 9: describing data. */
(function () {
  'use strict';
  var G = GREENHOUSE, money = function (x) { return '$' + x.toFixed(2); };
  var A = [9, 12, 15, 18, 21, 24, 27, 34], ids = G.names('o', 8), px = function (v) { return -4.4 + (v - 5) * 0.118; };
  function beam(tilt) { return { beam: { rz: tilt }, }; }
  KT3D.lab('balance-beam-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.36, y: 0.9, z: 0 },
    actors: G.mix({ beam: ['t_line', { x: -4.9, y: 0.72, z: 0, sx: 9.8, sy: 2.4, sz: 6, tint: 'lake' }], foot: ['t_step', { x: px(20), z: 0, sx: 0.28, sz: 0.7, sy: 2.2, tint: 'persimmon', tag: '', tone: 'persimmon', tagY: -0.1 }], sign: ['t_mark', { x: -3.4, z: 2.1, tint: 'cream', tag: 'mean: $20', tone: 'persimmon', s: 1.3 }], sign2: ['t_mark', { x: 3.2, z: 2.1, tint: 'cream', tag: 'median: $19.50', tone: 'teal', s: 1.3 }], mid: ['t_bee', { x: px(19.5), y: 1.7, z: 0, tint: 'teal', idle: 'bob', vis: 0 }] },
      G.each(ids, function (k, i) { return ['t_pot', { x: px(A[i]), y: 0.8, z: 0, s: 0.62, tint: i < 4 ? 'teal' : 'mustard', tag: '$' + A[i], tone: i < 4 ? 'teal' : 'mustard', info: ['An order of $' + A[i], 'Its place on the beam is its value.'] }]; })),
    scenes: [
      { tab: 'Eight orders', start: ['Orders on a beam', 'Each pot stands at the place of its value, from $9 on the left to $34 on the right.'], steps: [
        { t: 'The mean: the point of balance', p: 'Put the support at <b>$20</b>, and the beam is level. The mean is 160 ÷ 8 = $20.', do: { foot: { idle: 'glow' }, sign: { idle: 'glow' } } },
        { t: 'The median: the middle of the row', p: 'Four pots on the left, four on the right. The middle lies between $18 and $21: <b>$19.50</b>. Here both numbers say nearly the same.', do: { foot: { idle: '' }, sign: { idle: '' }, mid: { vis: 1 }, sign2: { idle: 'glow' } } }
      ] },
      { tab: 'A wedding order', set: { mid: { vis: 1 } }, start: ['The last order gets larger', 'The customer with $34 decides to order the flowers for a wedding.'], steps: [
        { t: '$34 becomes $82', p: 'One pot moves far to the right. The beam would tip over at once.', do: { o7: { x: px(82), tag: '$82', tone: 'red', tint: 'red', hop: 1 } } },
        { t: 'The support has to follow', p: 'It is level again only at <b>$26</b>. Six of the eight orders are now below the mean.', do: { foot: { x: px(26) }, sign: { tag: 'mean: $26', idle: 'shake' } } },
        { t: 'The median stays', p: 'Still four on the left and four on the right: <b>$19.50</b>. It counts heads, not dollars.', do: { sign: { idle: '' }, sign2: { idle: 'glow' }, mid: { idle: 'bob' } }, pop: ['red', 'Careful: "on average $26"', 'Most customers spent much less. Say "typically about $20, and one order of $82".', 'close', 'Understood'] }
      ] }
    ]
  });
  var Z = [-1.9, -1.5, -1.2, -1, -0.8, -0.6, -0.45, -0.3, -0.15, 0, 0, 0.15, 0.3, 0.45, 0.6, 0.8, 1, 1.2, 1.5, 1.9];
  function qn(a, p) { a = a.slice().sort(function (x, y) { return x - y; }); var k = p * (a.length - 1), i = Math.floor(k); return a[i] + ((a[i + 1] === undefined ? a[i] : a[i + 1]) - a[i]) * (k - i); }
  function sd(a) { var m = a.reduce(function (x, y) { return x + y; }, 0) / a.length; return Math.sqrt(a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / (a.length - 1)); }
  BENCH.dials('stretch-the-data', {
    controls: [{ id: 's', label: 'Spread', min: 2, max: 45, step: 1, value: 10, fmt: function (x) { return x; } }, { id: 'o', label: 'One typing error', options: [['', 'no'], ['1', 'the largest value gets a zero too many']] }],
    run: function (v) {
      var L = Z.map(function (z) { return Math.max(1, Math.round(100 + z * v.s)); }); if (v.o) L[19] = L[19] * 10; var m = L.reduce(function (a, b) { return a + b; }, 0) / 20, lo = Math.min.apply(null, L), hi = Math.max.apply(null, L), q1 = qn(L, 0.25), q3 = qn(L, 0.75);
      return { chart: { type: 'dot', x: 'day', y: 'sales', data: L.map(function (x, i) { return { day: i + 1, sales: x }; }), xt: 'num', refs: [{ v: m, text: 'average' }], y0: 0, h: 250, fy: '$#,##0', title: 'Sales on 20 days' }, cards: [['Average', '$' + m.toFixed(0), 'lake'], ['Range', '$' + (hi - lo), 'persimmon'], ['Middle half', '$' + q1.toFixed(0) + ' to $' + q3.toFixed(0), 'teal'], ['Standard deviation', '$' + sd(L).toFixed(0), 'plum']], sd: sd(L), say: v.o ? 'A single wrong value: range and standard deviation explode, the average jumps. The middle half hasn\'t moved at all.' : v.s < 6 ? 'Every day is like the other. Here the average alone would really be enough.' : v.s > 32 ? 'The same average of $100, but one day $15 and the next $185. Who only hears "$100 on average" plans wrongly.' : 'The average stays at $100, no matter how far the days are apart.' };
    },
    goals: [['Set a standard deviation of about $30 (28 to 32).', function (v, r) { return !v.o && r.sd >= 28 && r.sd <= 32; }], ['Find the measure that a typing error doesn\'t touch.', function (v) { return !!v.o; }]], tries: [{ s: 30, o: '' }, { s: 10, o: '1' }]
  });
  var V = [12, 27, 8, 22, 34, 15, 19, 41, 6, 24, 17, 29, 13, 55, 21, 9, 26, 18, 33, 14, 23, 16, 48, 11, 28, 7, 20, 37, 25, 12, 19, 31, 5, 22, 62, 17, 14, 27, 10, 44], cnt = [0, 0, 0, 0, 0, 0, 0], where = V.map(function (v) { var b = Math.min(6, Math.floor(v / 10)); return [b, cnt[b]++]; }), dots = G.names('d', 40), NM = ['$0\u20139', '$10\u201319', '$20\u201329', '$30\u201339', '$40\u201349', '$50\u201359', '$60+'];
  function drop(a, b) { var o = {}; for (var i = a; i < b; i++) o['d' + i] = { vis: 1, x: -4.2 + where[i][0] * 1.4 + (where[i][1] % 3 - 1) * 0.36, z: 1.5 - Math.floor(where[i][1] / 3) * 0.44, y: 0, hop: 1.2, wait: (i - a) / (b - a) * 0.6 }; return o; }
  KT3D.lab('growing-histogram-3d', {
    set: 'greenhouse', view: { dist: 13.2, pitch: 0.78, y: 0.2, z: 0.9 },
    actors: G.mix(G.each(dots, function (k, i) { return ['t_dot', { x: -5, z: 2.6, y: 0, tint: ['teal', 'teal', 'lake', 'mustard', 'persimmon', 'persimmon', 'red'][where[i][0]], s: 0.8, vis: 0, info: ['An order of $' + V[i], 'It belongs to ' + NM[where[i][0]] + '.'] }]; }), G.each(G.names('b', 7), function (k, i) { return ['t_mark', { x: -4.2 + i * 1.4, z: 3.1, tint: 'cream', tag: NM[i], s: 0.8 }]; }), G.each(G.names('h', 7), function (k, i) { return ['t_hedge', { x: -4.2 + i * 1.4, z: -0.2, sx: 1.7, sz: 1.2, sy: 0.02, vis: 0, tint: 'moss', tag: '' }]; })),
    scenes: [{ tab: 'Order by order', start: ['Seven beds', 'Each bed is a range of $10. An order goes into the bed to which its amount belongs.'], steps: [
      { t: 'The first ten', p: 'With ten orders, you see nothing but chance. Any shape would be possible.', do: drop(0, 10) },
      { t: 'Twenty-five', p: 'Slowly it becomes clear where most of them land: between $10 and $29.', do: drop(10, 25) },
      { t: 'Forty', p: 'Now the shape is there: a hill on the left and a tail to the right. <b>Skewed to the right</b>, as money nearly always is.', do: drop(25, 40) },
      { t: 'Bars instead of dots', p: 'A histogram draws only the height: how many are in each bed. ' + cnt.join(', ') + '.', do: G.mix(G.set('d', 40, { vis: 0 }), G.each(G.names('h', 7), function (k, i) { return { vis: 1, sy: cnt[i] * 0.2, tag: String(cnt[i]), tone: 'moss' }; })) }
    ] }, { tab: 'Beds too wide', set: G.mix(G.each(G.names('h', 7), function (k, i) { var s = [cnt[0] + cnt[1] + cnt[2] + cnt[3], 0, 0, 0, cnt[4] + cnt[5] + cnt[6], 0, 0][i]; return { vis: s ? 1 : 0, x: i === 0 ? -2.1 : 2.8, sx: i === 0 ? 6.6 : 5, sy: s * 0.075, tag: s ? String(s) : '', tone: 'moss' }; }), G.each(G.names('b', 7), function (k, i) { return { vis: i === 1 || i === 5 ? 1 : 0, tag: i === 1 ? '$0\u201339' : i === 5 ? '$40 and more' : '' }; })), start: ['Only two bars', 'The same forty orders in two ranges of different meaning: nobody sees a hill or a tail any more.'], steps: [
      { t: 'What was lost', p: 'That most orders lie between $10 and $29, and that hardly any lie above $50. With bars that are too wide, every data set looks harmless.', do: { h0: { idle: 'shake' } }, pop: ['red', 'Too wide: the shape is gone', 'Try several widths before you believe a histogram.', 0, 'Back to narrow beds'] }
    ] }]
  });
  function days() { var H = {}; FERN.orderList('2026-01-01', '2026-06-30').forEach(function (o) { var k = o.shop + '|' + o.date; H[k] = (H[k] || 0) + o.amount; }); return Object.keys(H).map(function (k) { return { shop: k.split('|')[0], sales: Math.round(H[k] * 100) / 100 }; }); }
  function boxes() { return { type: 'box', x: 'shop', y: 'sales', data: days(), fy: '$#,##0', h: 300, title: 'Sales per day, January to June 2026' }; }
  BENCH.judge('delivery-boxes', { word: 'Question', items: [
    { q: 'Which shop has the highest typical day?', chart: boxes, options: [['Online, the box is the highest up', 'Look at the lines inside the boxes, not at the edge.'], ['Harbour Street: its median line is the highest', 'Yes, at about $176. Online is close behind with $171.'], ['Station Road', 'It has the lowest box of all.']], answer: 1 },
    { q: 'In which shop is a day the easiest to predict, in dollars?', chart: boxes, options: [['Station Road: the shortest box', 'Yes. Half of its days lie between $56 and $111. A small shop also has small swings.'], ['Harbour Street', 'It has the longest box: half of the days lie between $123 and $242.'], ['It is the same everywhere', 'Compare the lengths of the boxes.']], answer: 0 },
    { q: 'What do the dots above the whiskers mean?', chart: boxes, options: [['Typing errors that must be deleted', 'Perhaps, but most of them are simply very good Saturdays in May.'], ['The average', 'The average isn\'t drawn here.'], ['Single days far above the usual: worth a look', 'Exactly. The rule marks them, you decide what they are.']], answer: 2 },
    { q: 'Can you say: "Harbour Street sells more than Mill Lane every day"?', chart: boxes, options: [['No, the boxes overlap: on many days Mill Lane is ahead', 'Right. "Usually more", but by no means every day.'], ['Yes, the median is higher', 'That says something about the typical day, not about each one.'], ['Yes, the box is longer', 'The length shows the spread.']], answer: 0 }
  ], end: 'Middle line, box, whiskers, dots: always in this order.' });
  BENCH.dials('wrong-average', {
    controls: [{ id: 'a', label: 'Visitors in Harbour Street (10% buy)', min: 50, max: 2000, step: 50, value: 1000 }, { id: 'b', label: 'Visitors in Mill Lane (20% buy)', min: 50, max: 2000, step: 50, value: 1000 }, { id: 'c', label: 'Visitors at the market stall (60% buy)', min: 5, max: 1000, step: 5, value: 25 }],
    run: function (v) {
      var b = [v.a * 0.1, v.b * 0.2, v.c * 0.6], n = v.a + v.b + v.c, r = (b[0] + b[1] + b[2]) / n;
      return { chart: { type: 'column', x: 'way', y: 'rate', data: [{ way: 'average of the three rates', rate: 0.3 }, { way: 'all buyers / all visitors', rate: r }], fy: '0.0%', label: true, h: 230, ymax: Math.max(0.3, r) * 1.2, hl: 'all buyers / all visitors' }, table: { head: ['Place', 'Visitors', 'Buyers', 'Rate'], rows: [['Harbour Street', v.a, Math.round(b[0]), '10%'], ['Mill Lane', v.b, Math.round(b[1]), '20%'], ['Market stall', v.c, Math.round(b[2]), '60%'], ['Together', n, Math.round(b[0] + b[1] + b[2]), (100 * r).toFixed(1) + '%']] }, r: r, eq: v.a === v.b && v.b === v.c, say: v.a === v.b && v.b === v.c ? 'Only now, with three places of equal size, are both the same.' : r < 0.25 ? 'The 25 visitors of the stall count as much as 1,000 others in the simple average. That is why it is far too high.' : 'The larger the stall, the closer the two come together.', tone: v.a === v.b && v.b === v.c ? 'good' : '' };
    },
    goals: [['Make both averages equal.', function (v, r) { return r.eq; }], ['Bring the real rate below 13%.', function (v, r) { return r.r < 0.13; }]], tries: [{ a: 1000, b: 1000, c: 1000 }, { a: 2000, b: 400, c: 5 }]
  });
  BENCH.dials('same-start-line', {
    controls: [{ id: 'm', label: 'The axis', options: [['d', 'dollars'], ['i', 'index, start = 100'], ['l', 'dollars, log scale']] }],
    run: function (v) {
      var H = {}; FERN.sales().forEach(function (s) { if (s.shop !== 'Online' && s.shop !== 'Harbour Street') return; var k = s.shop + '|' + s.date.slice(0, 4) + (s.date.slice(5, 7) < '07' ? ' H1' : ' H2'); H[k] = (H[k] || 0) + s.sales; });
      var L = Object.keys(H).sort(function (a, b) { return a.split('|')[1] < b.split('|')[1] ? -1 : 1; }).map(function (k) { var p = k.split('|'); return { half: p[1], shop: p[0], v: v.m === 'i' ? 100 * H[k] / H[p[0] + '|2024 H1'] : H[k] }; });
      return { chart: { type: 'line', x: 'half', y: 'v', color: 'shop', data: L, fy: v.m === 'i' ? '0' : '$#,##0', log: v.m === 'l', label: 'ends', h: 290 }, say: { d: 'You see that Harbour Street is still a little larger. That Online has grown ten times as fast is hard to see.', i: 'Both begin at 100. Online stands at 254, Harbour Street at 112. You no longer see who is larger.', l: 'On the log scale, the same distance is the same factor. The steepness is the growth rate: Online rises almost in a straight line.' }[v.m] };
    },
    goals: [['Choose the view that shows best who grows faster.', function (v) { return v.m === 'i'; }], ['Look at the log scale as well.', function (v) { return v.m === 'l'; }]], tries: [{ m: 'i' }, { m: 'l' }]
  });
  KT3D.lab('two-greenhouses-3d', {
    set: 'greenhouse', view: { dist: 13.4, pitch: 0.46, y: 1, z: 0 },
    actors: G.mix({
      a: G.at('t_mark', -2.8, 2.4, 'teal', 'greenhouse A', ['Greenhouse A', '200 seeds: 40 easy, 160 difficult.'], { s: 1.3 }), b: G.at('t_mark', 2.8, 2.4, 'persimmon', 'greenhouse B', ['Greenhouse B', '200 seeds: 160 easy, 40 difficult.'], { s: 1.3 }),
      ta: ['t_hedge', { x: -2.8, z: 0, sx: 2.2, sz: 1.6, sy: 0.02, tint: 'teal', vis: 0 }], tb: ['t_hedge', { x: 2.8, z: 0, sx: 2.2, sz: 1.6, sy: 0.02, tint: 'persimmon', vis: 0 }],
      ea: ['t_hedge', { x: -3.9, z: 0, sx: 0.7, sz: 1.3, sy: 0.02, tint: 'teal', vis: 0 }], eb: ['t_hedge', { x: 1.6, z: 0, sx: 2, sz: 1.3, sy: 0.02, tint: 'persimmon', vis: 0 }], da: ['t_hedge', { x: -1.9, z: 0, sx: 2, sz: 1.3, sy: 0.02, tint: 'lake', vis: 0 }], db: ['t_hedge', { x: 3.9, z: 0, sx: 0.7, sz: 1.3, sy: 0.02, tint: 'mustard', vis: 0 }]
    }),
    scenes: [
      { tab: 'In total', start: ['Two greenhouses, 200 seeds each', 'Who gardens better? Count how many come up.'], steps: [
        { t: 'The totals', p: 'A: 100 of 200 come up, 50%. B: 134 of 200, 67%. B looks clearly better.', do: { ta: { vis: 1, sy: 2, tag: 'A: 50%', tone: 'teal' }, tb: { vis: 1, sy: 2.68, tag: 'B: 67%', tone: 'persimmon' } } },
        { t: 'Rosa decides', p: '"Then B gets all seeds in future." Wait a moment.', do: { tb: { idle: 'glow' } }, pop: ['red', 'Careful: two different mixtures', 'A got mostly difficult seeds, B mostly easy ones. Look at the parts first.', 1, 'Show the parts'] }
      ] },
      { tab: 'By kind', start: ['The same seeds, sorted', 'Broad beds: many seeds. Narrow beds: few seeds.'], steps: [
        { t: 'Easy seeds', p: 'A: 36 of 40 come up, <b>90%</b>. B: 128 of 160, <b>80%</b>. A is better.', do: { ea: { vis: 1, sy: 3.6, tag: 'easy: 90%', tone: 'teal' }, eb: { vis: 1, sy: 3.2, tag: 'easy: 80%', tone: 'persimmon' } } },
        { t: 'Difficult seeds', p: 'A: 64 of 160, <b>40%</b>. B: 6 of 40, <b>15%</b>. A is better again, by far.', do: { da: { vis: 1, sy: 1.6, tag: 'difficult: 40%', tone: 'lake' }, db: { vis: 1, sy: 0.6, tag: 'difficult: 15%', tone: 'mustard' } } },
        { t: 'Why is the total the other way round?', p: 'Look at the <b>width</b> of the beds. A has 160 difficult seeds, B only 40. The total of A is mostly the 40%, that of B mostly the 80%.', do: { da: { idle: 'glow' }, eb: { idle: 'glow' } } },
        { t: 'The answer', p: 'The better gardener is A, with both kinds. The total didn\'t compare the gardeners, but the seeds they were given.', do: { da: { idle: '' }, eb: { idle: '' }, a: { idle: 'glow', tag: 'A: better in both' } } }
      ] }
    ]
  });
})();
