/* Chapter 14: business metrics. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  BENCH.judge('repair-metric', { word: 'Metric', items: [
    { q: 'Marketing: "We have 12,400 followers." What is better?', options: [['Number of all likes', 'The same problem in another colour.'], ['Followers per employee', 'A rate, but of what use?'], ['Orders per month that begin with a visit from Instagram', 'Yes. It can fall, and it is close to what matters.']], answer: 2 },
    { q: 'Shop: "A good service." How do you measure it?', options: [['Share of customers who come again within 90 days', 'Right. People show with their feet whether they liked it.'], ['Average rating by the staff themselves', 'It will be excellent.'], ['Number of thank-you letters', 'Two a year. Too few to see anything.']], answer: 0 },
    { q: 'Warehouse: "Parcels sent per day."', options: [['Parcels per day and the share that arrives on time and undamaged', 'Yes: the amount with a guardrail.'], ['Parcels per hour, as many as possible', 'Then they fly.'], ['Weight of all parcels', 'Clay pots win against seeds.']], answer: 0 },
    { q: 'Subscriptions: "505 subscriptions have been sold."', options: [['"That is 505 × $15."', 'And who has left again?'], ['Running subscriptions today, with those who joined and left this month', 'Right: 212 running, 34 joined, 25 left in June.'], ['Subscriptions sold per day since 2024', 'It also only counts those who joined.']], answer: 1 },
    { q: 'Station Road: "Sales are 22% below last year. The team works badly."', options: [['Take profit instead of sales', 'It would have fallen in the same way.'], ['Sales per working hour, and the visitors at the door counter', 'Yes. During the roadworks fewer people came. The team can\'t change that, but it can change what happens with those who come.'], ['Compare with Online', 'Online has no road.']], answer: 1 }
  ], end: 'Clear, comparable, changeable, hard to game, close to what matters.' });

  // $100 of price tags as ten trays: what goes away at each step
  var P = G.names('c', 20), px = function (i) { return -1.9 + (i % 5) * 0.62; }, pz = function (i) { return -1.3 + Math.floor(i / 5) * 0.62; };
  function go(list, x, z, tint, w) { var o = {}; list.forEach(function (i, n) { o['c' + i] = { x: x + (n % 3) * 0.5, z: z + Math.floor(n / 3) * 0.5, tint: tint, hop: 0.8, wait: n * 0.05 }; }); return o; }
  KT3D.lab('sale-3d', {
    set: 'plantshop', view: { dist: 13, pitch: 0.62, y: 0.4, z: 0.2 },
    actors: G.mix(G.each(P, function (k, i) { return ['t_token', { x: px(i), z: pz(i), s: 0.8, tint: 'gold', info: ['$5', 'One of 20 coins: together $100 at list price.'] }]; }), {
      tray: ['t_mark', { x: -0.7, z: 1.5, tint: 'cream', tag: 'list price: $100', tone: 'dark', s: 1.2 }],
      ret: G.at('t_basket', -4.3, 0.2, 'red', 'back: $5', ['Returns and discounts', 'At Fern & Field about 4 of 100 dollars, rounded to one coin here.'], { s: 0.9, vis: 0 }), sup: G.at('t_van', 3.9, -1.4, 'lake', 'suppliers: $40', ['Cost of goods', 'What we paid for the plants and pots ourselves.'], { s: 0.8, vis: 0 }), run: G.at('t_shop', -4.3, -1.9, 'plum', 'rent, wages: $45', ['Running costs', 'Rent, wages, electricity, advertising. An example, since they aren\'t in our data.'], { s: 0.7, vis: 0 }) }),
    scenes: [{ tab: 'From $100 to $10', start: ['A hundred dollars on the price tags', 'Twenty coins of $5. How many remain?'], steps: [
      { t: 'Discounts and returns', p: 'About $4 of 100 go away before anything else. Rounded: <b>one coin</b>. What is left are the <b>net sales</b>.', do: G.mix(go([19], -4.1, 1.1, 'red'), { ret: { vis: 1 }, tray: { tag: 'net sales: $95' } }) },
      { t: 'The suppliers', p: 'The plants had to be bought: <b>$40</b>. What is left is the <b>gross profit</b>.', do: G.mix(go([11, 12, 13, 14, 15, 16, 17, 18], 3.2, 0, 'lake'), { sup: { vis: 1 }, tray: { tag: 'gross profit: $55' } }) },
      { t: 'Rent, wages, light', p: 'These costs come whether somebody buys or not: <b>$45</b>, as an example.', do: G.mix(go([2, 3, 4, 5, 6, 7, 8, 9, 10], -4.8, -0.9, 'plum'), { run: { vis: 1 }, ret: { x: -4.3, z: 1.9 }, c19: { x: -4.1, z: 2.5 }, tray: { tag: 'profit: $10' } }) },
      { t: 'What remains', p: '<b>Two coins of twenty.</b> If a 20% discount had been given at the start, four coins would have been missing: the profit and as much again.', do: { c0: { idle: 'glow' }, c1: { idle: 'glow' }, tray: { idle: 'glow' } } }
    ] }]
  });

  function tr(tag, tint) { return { tag: tag, tone: tint }; }
  KT3D.lab('metric-tree-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.36, y: 1.2, z: 0 },
    actors: { top: ['t_block', { x: 0, y: 2.7, z: -1, sx: 3.2, sz: 1.6, sy: 1, tint: 'oak', tag: 'sales: $34,442', tone: 'dark', info: ['The trunk', 'Nobody can change it directly.'] }],
      a: ['t_block', { x: -3.6, y: 0, z: 0.4, sx: 2, sz: 1.6, sy: 2, tint: 'teal', tag: 'visitors: 4,310', tone: 'teal', info: ['Visitors', 'Changed by: advertising, the shop window, the weather.'] }], b: ['t_block', { x: 0, y: 0, z: 0.4, sx: 2, sz: 1.6, sy: 2, tint: 'mustard', tag: 'conversion: 28.8%', tone: 'mustard', info: ['Conversion', 'Changed by: staff, range of goods, queue at the till.'] }], c: ['t_block', { x: 3.6, y: 0, z: 0.4, sx: 2, sz: 1.6, sy: 2, tint: 'rose', tag: 'average order: $27.71', tone: 'rose', info: ['Average order', 'Changed by: prices, advice, what stands beside the till.'] }],
      l1: ['line', { a: 'top', b: 'a', tint: 'dark' }], l2: ['line', { a: 'top', b: 'b', tint: 'dark' }], l3: ['line', { a: 'top', b: 'c', tint: 'dark' }] },
    scenes: [
      { tab: 'Pull at a leaf', start: ['Harbour Street, first half of 2026', '4,310 visitors × 28.8% × $27.71 = $34,442.'], steps: [
        { t: '10% more visitors', p: 'A new shop window. 4,741 come in, the rest stays the same: sales <b>+10%</b>.', do: { a: Object.assign({ sy: 2.9, idle: 'glow' }, tr('visitors: 4,741', 'teal')), top: Object.assign({ sy: 1.4 }, tr('sales: $37,886', 'dark')) } },
        { t: '10% better conversion', p: 'Back to the start, now with a second person at the till: 31.7% buy. Again <b>+10%</b>. In a tree of multiplication, every leaf pulls equally hard.', do: { a: Object.assign({ sy: 2, idle: '' }, tr('visitors: 4,310', 'teal')), b: Object.assign({ sy: 2.9, idle: 'glow' }, tr('conversion: 31.7%', 'mustard')) } },
        { t: 'All three at once', p: 'All of them +10%: not +30%, but 1.1 × 1.1 × 1.1 = <b>+33%</b>.', do: { a: Object.assign({ sy: 2.9 }, tr('visitors: 4,741', 'teal')), b: { idle: '' }, c: Object.assign({ sy: 2.9 }, tr('average order: $30.48', 'rose')), top: Object.assign({ sy: 2.1, idle: 'glow' }, tr('sales: $45,842', 'dark')) } }
      ] },
      { tab: 'A leaf withers', start: ['The same tree', 'Sales are falling. The report only shows the trunk.'], steps: [
        { t: 'The trunk shrinks', p: 'Sales −9%. Rosa thinks of a discount.', do: { top: Object.assign({ sy: 0.7, idle: 'shake' }, tr('sales: $31,350', 'red')) } },
        { t: 'Which leaf?', p: 'Visitors and average order are as before. The <b>conversion</b> has fallen to 26.2%.', do: { b: Object.assign({ sy: 1.2, idle: 'glow', tint: 'red' }, tr('conversion: 26.2%', 'red')) }, pop: ['red', 'Flow broken: a queue at the till', 'One till was out of order, and people left again. A discount would only have made the queue longer.', 'close', 'Repair the till'] }
      ] }
    ]
  });

  var J = [['Jana', ['Instagram', 'Search', 'Newsletter'], 40], ['Tom', ['Search'], 25], ['Lea', ['Instagram', 'Newsletter'], 60], ['Ben', ['Instagram', 'Search'], 35], ['Mia', ['Newsletter'], 20], ['Ali', ['Instagram', 'Search', 'Search', 'Newsletter'], 60]], CH = ['Instagram', 'Search', 'Newsletter'];
  BENCH.dials('move-credit', {
    controls: [{ id: 'm', label: 'Rule', options: [['last', 'last click'], ['first', 'first click'], ['linear', 'linear'], ['pos', 'position 40/20/40']] }],
    run: function (v) {
      var c = { Instagram: 0, Search: 0, Newsletter: 0 }; J.forEach(function (j) { var n = j[1].length; j[1].forEach(function (k, i) { var w = v.m === 'last' ? (i === n - 1 ? 1 : 0) : v.m === 'first' ? (i ? 0 : 1) : v.m === 'linear' ? 1 / n : n === 1 ? 1 : n === 2 ? 0.5 : i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2); c[k] += w * j[2]; }); }); var top = CH.slice().sort(function (a, b) { return c[b] - c[a]; });
      return { table: { head: ['Customer', 'Way to the purchase', 'Paid'], rows: J.map(function (j) { return [j[0], j[1].join(' › '), '$' + j[2]]; }) }, chart: { type: 'bar', x: 'channel', y: 'credit', data: CH.map(function (k) { return { channel: k, credit: Math.round(c[k]) }; }), fy: '$#,##0', label: true, ymax: 200, title: 'Credit per channel, together always $240' }, m: v.m, low: top[2], say: { last: 'Instagram gets nothing at all. By this rule, one would switch it off. Then who starts the way?', first: 'Now Instagram seems to do nearly everything, and the newsletter hardly anything.', linear: 'Everyone gets something. It sounds fair, but it is a rule as well.', pos: 'Beginning and end count most.' }[v.m] };
    },
    goals: [['Find a rule by which Instagram is the best channel.', function (v, r) { return r.m === 'first'; }], ['Look at one in which all channels get something.', function (v, r) { return r.m === 'linear' || r.m === 'pos'; }]], tries: [{ m: 'first' }, { m: 'linear' }]
  });

  BENCH.dials('too-much-too-little', {
    controls: [{ id: 'q', label: 'Order when the stock falls to', min: 10, max: 160, step: 5, value: 30, fmt: function (x) { return x + ' pieces'; } }, { id: 'n', label: 'Pieces per order', min: 40, max: 400, step: 20, value: 100, fmt: function (x) { return x + ' pieces'; } }],
    run: function (v) {
      var r = FERN.rng(77), stock = 120, way = [], L = [], lost = 0, sum = 0, orders = 0, waste = 0, D = 120; for (var d = 1; d <= D; d++) { way = way.filter(function (w) { if (w.day === d) { stock += w.n; return false; } return true; }); var want = Math.max(0, Math.round(9 + (r() + r() + r() - 1.5) * 9)), sold = Math.min(want, stock); lost += want - sold; stock -= sold; var rot = stock > 150 ? Math.round((stock - 150) * 0.03) : 0; stock -= rot; waste += rot; if (!way.length && stock <= v.q) { way.push({ day: d + 7, n: v.n }); orders++; } sum += stock; L.push({ day: d, stock: stock }); }
      var cost = lost * 1.9 + waste * 1.3 + orders * 18 + sum / D * 0.25; return { chart: { type: 'area', x: 'day', y: 'stock', data: L, xt: 'num', y0: 0, h: 240, refs: [{ v: v.q, text: 'order now' }], title: 'Geraniums in stock over 120 days (delivery takes 7 days)' }, cards: [['Not sold: shelf empty', lost, lost > 30 ? 'red' : 'moss'], ['Thrown away', waste, waste > 30 ? 'red' : 'moss'], ['Deliveries', orders, 'lake'], ['Cost of all this', '$' + Math.round(cost), 'plum']], cost: cost, lost: lost, waste: waste, say: lost > 60 ? 'The shelf is often empty. The order goes out too late: 7 days at about 9 pieces need more than 60.' : waste > 60 ? 'There is always enough, but much of it withers.' : 'Hardly anything missing, hardly anything withered.', tone: lost <= 30 && waste <= 30 ? 'good' : 'bad' };
    },
    goals: [['Lose at most 10 sales through empty shelves.', function (v, r) { return r.lost <= 10; }], ['And keep the total cost under $250.', function (v, r) { return r.lost <= 10 && r.cost < 250; }]], tries: [{ q: 80, n: 140 }, { q: 85, n: 140 }]
  });

  KT3D.lab('watered-target-3d', {
    set: 'pottingshed', view: { dist: 13, pitch: 0.5, y: 0.7, z: 0 },
    actors: G.mix(G.row('p', 5, -4.4, -0.7, 1.15, 't_bloom', function () { return { sy: 0.8, tint: 'rose' }; }), { tank: G.at('t_tank', 2.2, -1.2, 'lake', 'water used: 20 l', ['The gauge', 'Counts how much water flows through the tap. This is the metric.'], { s: 1 }), goal: G.at('t_flag', 4.3, -1, 'gold', 'target: 50 l', ['The target', 'Whoever reaches 50 litres a day gets a bonus.'], { s: 1, vis: 0, tone: 'mustard' }), who: ['ben', { x: 0.6, z: 1.5, s: 0.62, ry: 3, tag: 'the helper' }], can: ['t_can', { x: -0.6, z: 1.3, tint: 'teal', s: 0.9 }], drain: ['t_tray', { x: 4, z: 1.6, tint: 'grey', tag: 'the drain', tone: 'grey', vis: 0 }] }),
    scenes: [
      { tab: 'One number', start: ['Plants need water', 'Where 20 litres are used, the plants look all right. More water, better plants, thinks Rosa.'], steps: [
        { t: 'Measure becomes target', p: 'From now on: a bonus for 50 litres a day.', do: { goal: { vis: 1, idle: 'glow' } } },
        { t: 'It works!', p: 'The gauge rises: 50 litres. Everybody is satisfied.', do: { goal: { idle: '' }, tank: { tag: 'water used: 50 l', idle: 'glow' }, can: { x: 3.2, z: 1.5, hop: 1 }, who: { x: 2.3, z: 1.9 } } },
        { t: 'Where did the water go?', p: 'Into the <b>drain</b>. That is quicker than watering, and the gauge doesn\'t mind.', do: G.mix(G.set('p', 5, function () { return { sy: 0.35, tint: 'grey' }; }), { drain: { vis: 1, tint: 'lake' }, tank: { idle: '' } }), pop: ['red', 'Flow broken: the number is fine, the plants are not', 'The gauge measured water, not care. As long as nothing depended on it, both went together.', 1, 'Do it better'] }
      ] },
      { tab: 'A pair of numbers', set: { goal: { vis: 1, tag: 'healthy plants: 5 of 5' }, tank: { tag: 'water used: 20 l' } }, start: ['What do we really want?', 'Healthy plants. This becomes the target. The water is only watched beside it.'], steps: [
        { t: 'The drain is of no use now', p: 'Pouring water away doesn\'t bring the bonus any closer.', do: { who: { x: -2, z: 1.4 }, can: { x: -3, z: 0.7, hop: 1 } } },
        { t: 'Both numbers', p: 'Five healthy plants with 24 litres. If one of the two looks odd, somebody goes and has a look.', do: G.mix(G.set('p', 5, function () { return { sy: 1.15 }; }), { tank: { tag: 'water used: 24 l' }, goal: { idle: 'glow' } }) }
      ] }
    ]
  });

  BENCH.judge('settle-argument', { word: 'Argument', items: [
    { q: 'Return rate in June. Omar: 4.9%. Tess: 3.1%.', table: { head: ['', 'Omar', 'Tess'], rows: [['counted', 'returned pieces', 'returned dollars'], ['divided by', 'pieces sold', 'sales'], ['orders', 'complete', 'complete']] }, options: [['One of them made a mistake', 'Both calculated correctly.'], ['Pieces against dollars: mainly cheap things come back', 'Right. Two metrics, two names: "return rate (pieces)" and "(value)".'], ['Take the average: 4%', 'It would be a number that means nothing.']], answer: 1 },
    { q: 'Sales in May. Ida: $23,635. The bookkeeping: $24,112.', table: { head: ['', 'Ida', 'Bookkeeping'], rows: [['date', 'day of the order', 'day of the payment'], ['cancelled', 'without', 'without'], ['tax', 'without', 'without']] }, options: [['Orders from the end of April were paid in May, and others only in June', 'Yes. Two dates, two sums. Over the year the difference nearly disappears.'], ['Ida has forgotten the tax', 'Both are without tax.'], ['The database has lost rows', 'Look at the first row of the table before you suspect the machine.']], answer: 0 },
    { q: 'New customers in 2026. Ida: 733. Milo: "In my shop alone it was 380!"', table: { head: ['', 'Ida', 'Milo'], rows: [['counted', 'people registered since January', 'purchases by people the till didn\'t know'], ['same person twice', 'counts once', 'counts twice']] }, options: [['Milo exaggerates', 'He counts something else.'], ['Milo counts purchases of unknown people, Ida counts people', 'Exactly: different grain. And whoever doesn\'t give a name at the till is "new" every time.'], ['Ida has too few', 'She has all who are registered.']], answer: 1 },
    { q: 'Delivery on time. Omar: 96%. The customers: "Never!"', table: { head: ['', 'Omar', 'Customers'], rows: [['starts', 'when the parcel is handed over', 'when they press "buy"'], ['ends', 'at the door', 'at the door']] }, options: [['The customers are impatient', 'Perhaps. But their clock starts earlier.'], ['Omar must work faster', 'His part is fine. The time is lost before.'], ['Two different starting points: packing takes days', 'Right. Take the definition from the customer\'s side, and Omar\'s as a part of it.']], answer: 2 }
  ], end: 'What is counted, divided by what, by which date, from where to where? Lay both definitions side by side, and most arguments are over in a minute.' });
})();
