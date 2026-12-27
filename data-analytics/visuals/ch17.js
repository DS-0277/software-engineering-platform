/* Chapter 17: why did the number move? */
(function () {
  'use strict';
  var G = GREENHOUSE, INK = '#3a2f25', DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function week(a, t, o) { return Object.assign({ type: 'column', x: 'day', y: 'orders', ordered: true, label: true, h: 200, title: t, data: a.map(function (y, i) { return { day: (i < 7 ? '' : 'next ') + DAY[i % 7], orders: y }; }) }, o); }
  BENCH.judge('vanished-tuesday', { word: 'Alarm', items: [
    { q: '"On Tuesday nobody bought anything!" All four shops: 0 orders.', chart: week([31, 0, 38, 35, 49, 62, 44], 'Orders per day'), options: [['Business: a bad day', 'Four shops and the website, and not a single order? Not even in a snowstorm.'], ['Data: the file of Tuesday wasn\'t loaded', 'Exactly 0 on a normal weekday comes from a machine. Load it again.'], ['Public holiday', 'Then Online would still have some orders.']], answer: 1 },
    { q: '"Thursday was a record!"', chart: week([31, 33, 38, 70, 49, 62, 44], 'Orders per day'), table: { head: ['Thursday', 'Number'], rows: [['Rows', 70], ['Different order numbers', 35]] }, options: [['Business: a great day', 'Look at the small table: only 35 different numbers.'], ['Data: loaded twice', 'Exactly double, and each number occurs twice.'], ['Impossible to say', 'It can be said: count the different order numbers.']], answer: 1 },
    { q: '"Something is wrong since Friday." Rain all weekend, all three shops are weaker, Online is stronger.', table: { head: ['Friday to Sunday', 'Usual', 'Now'], rows: [['Harbour Street', 74, 58], ['Mill Lane', 51, 43], ['Station Road', 33, 24], ['Online', 41, 52]] }, options: [['Business: the weather', 'Uneven, in the right direction, with a reason. This is what people look like.'], ['Data: loaded twice', 'Nothing is double here.'], ['Data: tracking broken', 'Then only one source would fall, and steeply.']], answer: 0 },
    { q: '"Online: purchases down by 60% since the update on Wednesday at 14:00."', table: { head: ['Online, per day', 'Before', 'Since'], rows: [['Purchases in the tracking', 20, 8], ['Payments at the bank', 20, 19]] }, options: [['Business: the new page scares people away', 'Then the payments would fall as well.'], ['Data: the tracking lost purchases in the update', 'The money arrives, only the counting is broken.'], ['Season', 'Seasons don\'t begin at 14:00.']], answer: 1 },
    { q: '"Sales today are down by 55%!" It is 11:30.', chart: week([31, 33, 38, 35, 49, 62, 44, 30, 15], 'Orders per day, until now', { label: false }), options: [['Business: something is wrong', 'Look at the clock.'], ['Data: the day isn\'t over yet', 'Compare with yesterday at 11:30, or leave out today.'], ['Data: a wrong filter', 'Possible, but the simplest explanation comes first.']], answer: 1 }
  ], end: 'Four of five were data, not business. In real life it isn\'t quite so bad, but nearly.' });

  var SX = [-3.6, -1.2, 1.2, 3.6], SN = ['Harbour Street', 'Mill Lane', 'Station Road', 'Online'], SV = ['+$282', '+$181', '−$3,593', '+$7,934'], ST = ['moss', 'moss', 'red', 'moss'], CA = ['Houseplants', 'Pots', 'Tools', 'Care', 'Garden', 'Seeds'], CV = ['−47%', '−37%', '−59%', '−38%', '−13%', '−33%'];
  KT3D.lab('follow-branch-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.6, y: 0.4, z: 0.2 },
    actors: G.mix({ root: ['t_pot', { x: 0, z: -2.4, s: 1.2, tint: 'moss', tag: 'total +8%', tone: 'moss', info: ['Sales, March to May', '$58,867 in 2025, $63,671 in 2026'] }], you: ['bot', { x: -4.3, z: 2.6, s: 0.6, ry: 2.5, tag: 'you' }] },
      G.each(['s0', 's1', 's2', 's3'], function (_, i) { return ['t_pot', { x: SX[i], z: -0.5, tint: 'oak', tag: SN[i], vis: 0, info: [SN[i], SV[i]] }]; }),
      G.each(['l0', 'l1', 'l2', 'l3'], function (_, i) { return ['line', { a: 'root', b: 's' + i, tint: 'moss', vis: 0 }]; }),
      { o: ['t_pot', { x: -0.2, z: 1.5, s: 0.9, tint: 'oak', tag: 'orders', vis: 0 }], a: ['t_pot', { x: 2.6, z: 1.5, s: 0.9, tint: 'oak', tag: 'average order', vis: 0 }], lo: ['line', { a: 's2', b: 'o', tint: 'moss', vis: 0 }], la: ['line', { a: 's2', b: 'a', tint: 'moss', vis: 0 }] },
      G.each(['c0', 'c1', 'c2', 'c3', 'c4', 'c5'], function (_, i) { return ['t_sprout', { x: -4 + i * 1.6, z: 1.7 + (i % 2) * 0.9, tint: 'red', tag: CA[i] + ' ' + CV[i], tone: 'red', vis: 0 }]; })),
    scenes: [
      { tab: 'By place', start: ['Everything looks fine', 'Sales from March to May: 8% more than last year. Most reports end here.'], steps: [
        { t: 'Split by shop', p: 'Three branches are green. One isn\'t: <b>Station Road, −$3,593</b>, that is −35%. Online had covered it up.', do: G.mix(G.each(['s0', 's1', 's2', 's3'], function (_, i) { return { vis: 1, tint: ST[i], tone: ST[i], tag: SN[i] + ' ' + SV[i] }; }), { l0: { vis: 1 }, l1: { vis: 1 }, l2: { vis: 1, tint: 'red' }, l3: { vis: 1 } }) },
        { t: 'Follow the red branch', p: 'Only this one is interesting now. The other three stay as they are.', do: { s2: { idle: 'shake' }, you: { x: 0.2, z: 0.4 } }, pop: ['red', 'Flow broken: a shop is withering', 'The total hid it. Always split, even when everything looks fine.', 1, 'Look closer'] }
      ] },
      { tab: 'By the metric tree', set: G.mix(G.each(['s0', 's1', 's2', 's3'], function (_, i) { return { vis: 1, tint: ST[i], tone: ST[i], tag: SN[i] }; }), { l0: { vis: 1 }, l1: { vis: 1 }, l2: { vis: 1, tint: 'red' }, l3: { vis: 1 }, you: { x: 4.6, z: 2.2 } }), start: ['Station Road', 'Sales = orders × average order. Which of the two?'], steps: [
        { t: 'Two smaller branches', p: 'The <b>orders</b> fell from 411 to 242: −41%. The <b>average order</b> even rose from $24.96 to $27.54.', do: { o: { vis: 1, tint: 'red', tone: 'red', tag: 'orders −41%', idle: 'shake' }, a: { vis: 1, tint: 'moss', tone: 'moss', tag: 'average order +10%' }, lo: { vis: 1, tint: 'red' }, la: { vis: 1 } } },
        { t: 'What the tree tells us', p: 'Fewer people came in. Those who came bought as always. So: not the prices, not the goods, but <b>the way to the door</b>.', do: { o: { idle: 'glow' }, you: { x: -2.2, z: 2.2 } } }
      ] },
      { tab: 'By product', set: { root: { vis: 0 }, s2: { vis: 1, x: 0, z: -1.2, tint: 'red', tone: 'red', tag: 'Station Road −35%' }, you: { x: -4.6, z: 0.4 } }, start: ['A cross-check', 'If it were the goods, only some groups would have withered.'], steps: [
        { t: 'All six groups', p: 'Everything has fallen, though not equally: garden plants least of all, tools most. <b>All of them</b>: that speaks for the shop, not for a product.', do: G.each(['c0', 'c1', 'c2', 'c3', 'c4', 'c5'], function (_, i) { return { vis: 1, wait: i * 0.1 }; }) }
      ] }
    ]
  });

  BENCH.dials('price-volume', {
    controls: [{ id: 'p', label: 'New price', min: 10, max: 18, step: 0.5, value: 10, fmt: function (x) { return '$' + x.toFixed(2); } }, { id: 'n', label: 'New pieces', min: 60, max: 180, step: 5, value: 100 }],
    run: function (v) {
      var P0 = 10, N0 = 100, sx = 2.7, sy = 13, x0 = 70, y0 = 270, box = function (x, y, w, h, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + Math.max(0, w) + '" height="' + Math.max(0, h) + '" fill="' + f + '" ' + (o || '') + '/>'; }, vol = (v.n - N0) * P0, pr = (v.p - P0) * v.n, n = Math.min(v.n, N0);
      var s = '<svg viewBox="0 0 600 310" role="img" aria-label="Sales as an area: pieces times price" style="width:100%;height:auto;display:block">' + box(x0, y0 - P0 * sy, n * sx, P0 * sy, '#bcab90') + (vol >= 0 ? box(x0 + N0 * sx, y0 - P0 * sy, (v.n - N0) * sx, P0 * sy, '#146b66') : box(x0 + v.n * sx, y0 - P0 * sy, (N0 - v.n) * sx, P0 * sy, 'none', 'stroke="#a83422" stroke-width="2" stroke-dasharray="6 4"')) + box(x0, y0 - v.p * sy, v.n * sx, (v.p - P0) * sy, '#b04a1c');
      s += '<line x1="' + x0 + '" x2="580" y1="' + y0 + '" y2="' + y0 + '" stroke="' + INK + '"/><line x1="' + x0 + '" x2="' + x0 + '" y1="20" y2="' + y0 + '" stroke="' + INK + '"/><text x="575" y="296" text-anchor="end" font-size="16" font-weight="600" fill="' + INK + '">pieces</text><text x="' + (x0 - 10) + '" y="34" text-anchor="end" font-size="16" font-weight="600" fill="' + INK + '">price</text><text x="' + (x0 + n * sx / 2) + '" y="215" text-anchor="middle" font-size="17" font-weight="700" fill="' + INK + '">as before</text></svg>';
      var F = function (x) { return (x < 0 ? '−$' : '+$') + Math.abs(Math.round(x)); };
      return { html: s, cards: [['Before', '$1000', 'mustard'], ['Volume', F(vol), vol < 0 ? 'red' : 'teal'], ['Price', F(pr), 'persimmon'], ['Now', '$' + Math.round(v.p * v.n), 'lake']], vol: vol, pr: pr, now: v.p * v.n, v: v, say: v.p === P0 && v.n === N0 ? 'Before: 100 pieces at $10. Now pull at the dials.' : pr > 0 && vol < 0 ? (pr + vol > 0 ? 'Fewer pieces, and yet more money: the higher price more than makes up for it.' : Math.round(pr + vol) === 0 ? 'Exactly balanced: the same sales, but a completely different business.' : 'The higher price scared away too many people.') : 'Green: more pieces at the old price. Orange: the higher price on all pieces of today.' };
    },
    goals: [['Reach the same sales as before ($1,000) with a higher price.', function (v, r) { return v.p > 10 && Math.abs(r.now - 1000) < 1; }], ['Make the price part and the volume part equally large (at least $200 each).', function (v, r) { return r.vol >= 200 && Math.abs(r.pr - r.vol) <= 20; }]], tries: [{ p: 12.5, n: 80 }, { p: 13, n: 140 }, { p: 12, n: 125 }]
  });

  KTLAB.sort('evidence-board', { bins: ['Speaks for the roadworks', 'Speaks against another explanation', 'Proves nothing'], items: [
    ['The drop begins in the week of 2 March', 0, 'On this day, the road in front of the door was dug up. The time fits exactly.'],
    ['Since 23 May, sales are back at last year\'s level', 0, 'The roadworks ended on 22 May. Beginning and end fit: the strongest evidence of all.'],
    ['The competitor in Westbury opened in January already', 1, 'In January and February, Station Road was still fine. So it wasn\'t the competitor.'],
    ['Milo\'s team was the same in both years', 1, 'If it had been the team, something about it would have to be different.'],
    ['Online grew in spring', 2, 'It has been growing for two years, also in other towns.'],
    ['Sales in March are lower than in May', 2, 'As in every year. That is the season.'],
    ['Six regular customers mention the detour', 0, 'Only six voices, but they say how it happened, which no table does.'],
    ['Milo is convinced that it was the roadworks', 2, 'He may well be right. But a conviction isn\'t evidence.']
  ] });

  BENCH.judge('case-overview', { word: 'Caller', items: [
    { q: 'Omar: "So much is coming back!" Your first question to the data?', options: [['Returns per product, before and since October', 'If one product stands out, you are nearly finished.'], ['Returns per weekday', 'What would you do with the answer?'], ['The total number of returns this year', 'It grows with sales. You need the rate.']], answer: 0 },
    { q: 'Ida: "Pots +12% since March. My newsletter!"', options: [['How many people read the newsletter?', 'Later, perhaps. First split the +12%.'], ['Price or pieces?', 'Sales are price × pieces. Look at each one alone.'], ['How were houseplants doing?', 'A good comparison, but the split comes first.']], answer: 1 },
    { q: 'Tess: "After the last week of November, everything collapsed."', options: [['How high was the level before the peak?', 'If it is the same before and after, nothing collapsed.'], ['Which employee was on holiday?', 'Don\'t look for the guilty before you know whether anything happened.'], ['How was December 2024?', 'Useful as well, but the simplest comparison comes first.']], answer: 0 },
    { q: 'Ida: "Many new subscribers, but the number hardly grows."', options: [['How many started in each channel?', 'She knows this already.'], ['How many ended, by channel?', 'The number changes by those who come minus those who leave. Look at the second half.'], ['Is the box too expensive?', 'An explanation, not a first question.']], answer: 1 },
    { q: 'Rosa: "Online +64%. All because of the ads?"', options: [['How much did the ads cost?', 'Important for the question whether they pay off, not for this one.'], ['How much comes from new customers, and how much of that from ads?', 'This gives an upper limit for what the ads can explain.'], ['Do people like the ads?', 'Nice to know.']], answer: 1 }
  ], end: 'A good first question has an answer that changes what you do next.' });
})();
