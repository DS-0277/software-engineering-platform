/* Chapter 10: earned value. */
(function () {
  'use strict';
  var S = SITE, $ = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); };
  var coin = function (x, z, y, v) { return ['coin', { x: x, z: z, y: y || 0, s: 1.1, vis: v ? 1 : 0, tint: 'gold' }]; }, A = { tom: ['ben', { x: -4.6, z: 1.8, s: 0.82, ry: 0.6, tag: 'Tom', info: ['Tom', 'Leads the building work.'] }] };
  [0, 1, 2].forEach(function (i) { var x = -2.6 + i * 2.7; A['g' + i] = ['t_stone', { x: x, z: -0.6, s: 1.5, sy: 0.25, tint: 'mustard', info: ['Wall ' + (i + 1), 'Planned at $1,000, finished by tonight.'] }]; A['w' + i] = ['bricks', { x: x, z: -0.6, s: 1.7, vis: 0, info: ['Wall ' + (i + 1), 'Its earned value is $1,000, whatever it really cost.'] }]; A['p' + i] = ['t_sticky', { x: x, z: 1.1, s: 0.9, tint: 'mustard', tag: '$1,000', tone: 'mustard', info: ['The plan', 'What this wall may cost.'] }]; });
  for (var k = 0; k < 6; k++) A['c' + k] = ['t_hedge', { x: 4.4 + (k % 2) * 0.62, z: 1.9 + Math.floor(k / 2) * 0.55, sy: 0.24, sx: 0.55, sz: 0.55, tint: 'persimmon', vis: 0 }];
  var pay = function (n) { return S.set('c', n, { vis: 1 }); };
  KT3D.lab('three-walls-3d', {
    set: 'cafesite', view: { dist: 14.2, pitch: 0.46, y: 0.9, z: 0.6 }, actors: A,
    scenes: [
      { tab: 'One day', start: ['In the morning: the plan', 'Three walls, $1,000 each, all finished by tonight. <b>PV = $3,000</b>.'], steps: [
        { t: 'At eleven: the first wall', p: 'It stands, and it cost $1,100. EV = $1,000, AC = $1,100.', do: S.mix({ tom: { x: -1.2, z: 0.8 }, w0: { vis: 1, hop: 0.4 }, p0: { tag: 'earned', tone: 'moss', tint: 'moss' } }, pay(2), { c1: { tag: 'paid $1,100', tone: 'persimmon' } }) },
        { t: 'At four: the second wall', p: 'Two hours of overtime and new mortar: $1,300. EV = $2,000, AC = $2,400.', do: S.mix({ tom: { x: 1.5, z: 0.8 }, w1: { vis: 1, hop: 0.4 }, p1: { tag: 'earned', tone: 'moss', tint: 'moss' } }, pay(5), { c1: { tag: '' }, c4: { tag: 'paid $2,400', tone: 'persimmon' } }) },
        { t: 'In the evening', p: '<b>PV 3,000, EV 2,000, AC 2,400.</b> One wall is missing, and the two that stand were too dear by $400. Two pieces of news, two subtractions.', do: { tom: { x: 3.0, z: 1.6, idle: 'nod' }, p2: { tag: 'not earned', tone: 'red', tint: 'red' }, g2: { idle: 'glow' } } }
      ] },
      { tab: 'Only the bills', start: ['The same evening', 'Somebody looks only at the bills: $3,000 planned, $2,400 spent.'], set: { w0: { vis: 1 }, w1: { vis: 1 } }, steps: [
        { t: '"$600 saved!"', p: 'And the money is already given away, for a nicer door.', do: S.mix(pay(5), { c4: { tag: '$600 saved?', tone: 'teal' }, tom: { x: 3.0, z: 1.6 } }) },
        { t: 'Tomorrow', p: 'The third wall is still missing. It will cost $1,000 at least.', do: { p2: { tag: 'where is wall 3?', tone: 'red', tint: 'red' }, g2: { idle: 'glow' }, c4: { tag: '' }, tom: { idle: 'shake' } }, pop: ['red', 'Flow broken: the third number is missing', 'Without the earned value, a missing wall looks like a saving. You need all three numbers.', 0, 'See all three'] }
      ] }
    ]
  });
  var FOUR = ['Ahead and cheaper', 'Ahead, but too dear', 'Behind, but cheaper', 'Behind and too dear'], pic = function (a) { return { table: { head: ['', 'PV', 'EV', 'AC'], rows: [[a[0]].concat(a.slice(1).map($))] }, chart: { type: 'bar', data: ['PV', 'EV', 'AC'].map(function (n, i) { return { n: n, v: a[i + 1] }; }), x: 'n', y: 'v', h: 150, legend: false, fy: function (v) { return v ? '$' + v / 1000 + 'k' : '0'; } } }; };
  BENCH.judge('read-four-projects', { word: 'Report', items: [
    [['Garden café', 52000, 44000, 46500], 3, ['EV is the smallest.', 'EV is below PV.', 'It is behind, yes. But 46,500 for work worth 44,000 isn\'t cheap.', 'SV −8,000, CV −2,500. SPI 0.85, CPI 0.95.']],
    [['Ordering app', 4000, 4400, 4300], 0, ['SPI 1.10 and CPI 1.02. Nice.', 'EV is larger than AC, so it isn\'t too dear.', 'EV is larger than PV.', 'Compare EV with both.']],
    [['Storeroom', 15000, 15600, 19500], 1, ['19,500 paid for work worth 15,600.', 'SPI 1.04, CPI 0.80. On time, but it burns money.', 'EV is larger than PV.', 'It isn\'t behind.']],
    [['New website', 9000, 7200, 6000], 2, ['EV is smaller than PV.', 'EV is smaller than PV.', 'SPI 0.80, CPI 1.20. Good work, but too few people on it?', 'It cost less than it\'s worth.']]
  ].map(function (r) { return Object.assign({ q: 'What does this report say?', options: FOUR.map(function (f, i) { return [f, r[2][i]]; }), answer: r[1] }, pic(r[0])); }), end: 'The same order every time: first EV against PV (time), then EV against AC (money).' });
  var PL = [0, 3, 9, 17, 26, 35, 45, 57, 71, 87, 100], EV = [0, 2, 6, 11, 17, 24, 31, 39, 47, 56, 65, 74, 84, 93, 100], es = function (e) { if (e >= 100) return 10; var k = 0; while (PL[k + 1] <= e) k++; return k + (e - PL[k]) / (PL[k + 1] - PL[k]); };
  BENCH.dials('watch-the-last-month', {
    controls: [{ id: 'w', label: 'Week', min: 1, max: 14, value: 4, fmt: function (v) { return 'week ' + v; } }],
    run: function (v) {
      var D = []; for (var w = 1; w <= v.w; w++) { var pv = PL[Math.min(10, w)]; D.push({ w: w, k: 'SPI', v: Math.round(EV[w] / pv * 100) / 100 }); D.push({ w: w, k: 'SPI(t)', v: Math.round(es(EV[w]) / w * 100) / 100 }); }
      var a = EV[v.w] / PL[Math.min(10, v.w)], b = es(EV[v.w]) / v.w;
      return { a: a, b: b, chart: { type: 'line', data: D, x: 'w', y: 'v', color: 'k', xt: 'num', h: 240, y0: 0.5, ymax: 1.1, xTitle: 'Week (10 planned, 14 needed)', yTitle: 'Index' }, cards: [['Finished', EV[v.w] + '%', 'mustard'], ['SPI', a.toFixed(2), a >= 0.95 ? 'teal' : 'persimmon'], ['SPI(t)', b.toFixed(2), 'persimmon'], ['In weeks', (es(EV[v.w]) - v.w).toFixed(1), 'lake']], tone: 'bad', say: v.w === 14 ? '<b>Finished, four weeks late. SPI: 1.00.</b> The SPI(t) says 0.71, that is 10 divided by 14.' : v.w > 10 ? 'Since week 10 the plan stands at 100%, and the SPI can only rise. <b>It gets healthy by itself, while every week makes the project later.</b>' : 'Up to about the middle, the two run side by side.' };
    },
    goals: [['Find a week in which the SPI shows more than 0.9, although the project is more than 2 weeks late', function (v, r) { return r.a > 0.9 && es(EV[v.w]) - v.w < -2; }], ['Go to the last week and compare', function (v) { return v.w === 14; }]], tries: [{ w: 13 }, { w: 14 }]
  });
  var TK = [['Screen', 4, 100, 100, 1, 1], ['Plants', 5, 95, 70, 1, 0.8], ['Orders', 6, 90, 55, 1, 0.5], ['Alerts', 3, 90, 40, 1, 0.5], ['Tablet', 2, 100, 100, 1, 1], ['Paying', 6, 60, 25, 1, 0.2], ['Test', 3, 20, 0, 0, 0], ['Manual', 2, 0, 0, 0, 0]], ALL = TK.reduce(function (a, t) { return a + t[1]; }, 0);
  BENCH.dials('how-done-is-it', {
    controls: [{ id: 'r', label: 'Rule', options: [['say', 'Ask: "How many percent?"'], ['half', '50/50: half at the start'], ['mile', 'Milestones: designed 20%, built 50%, tested 80%, accepted 100%'], ['zero', '0/100: only what is accepted']] }],
    run: function (v) {
      var val = function (t) { return v.r === 'say' ? t[2] / 100 : v.r === 'half' ? (t[5] === 1 ? 1 : t[4] ? 0.5 : 0) : v.r === 'mile' ? t[5] : t[5] === 1 ? 1 : 0; }, sum = 0, tr = 0; TK.forEach(function (t) { sum += t[1] * val(t); tr += t[1] * t[3] / 100; }); var p = Math.round(sum / ALL * 100), q = Math.round(tr / ALL * 100);
      return { p: p, q: q, chart: { type: 'column', data: TK.reduce(function (L, t) { return L.concat([{ t: t[0], k: 'By this rule', v: Math.round(val(t) * 100) }, { t: t[0], k: 'The truth, seen later', v: t[3] }]); }, []), x: 't', y: 'v', color: 'k', stack: false, h: 270, fy: function (x) { return x + '%'; } }, cards: [['By this rule', p + '%', 'mustard'], ['The truth', q + '%', 'lake'], ['Difference', (p > q ? '+' : '') + (p - q) + ' points', Math.abs(p - q) <= 8 ? 'teal' : 'persimmon']], tone: Math.abs(p - q) <= 8 ? 'good' : 'bad', say: v.r === 'say' ? '<b>Nobody has lied.</b> But everybody has counted what was easy and left out what is unknown.' : v.r === 'zero' ? 'Strict: never too high. With tasks this large, it is too low. If they were cut smaller, it would fit well.' : v.r === 'mile' ? '<b>Close to the truth</b>, because each step needs proof: built, tested, accepted.' : 'Simple, and not bad on average. But a task that has only just begun counts as much as one that is almost finished.' };
    },
    goals: [['Find the rule that comes closest to the truth', function (v) { return v.r === 'mile'; }]], tries: [{ r: 'mile' }]
  });
  BENCH.spot('spot-the-report', { text: 'Four small projects. Three cells contradict the other numbers in their row. All other cells are right.', head: ['Project', 'PV', 'EV', 'AC', 'SPI', 'CPI', 'Comment'], rows: [
    ['Shelves', '$1,000', '$900', '$750', '0.90', '1.20', 'Late, but cheap'], ['Path', '$2,000', '$2,000', '$2,500', '1.00', '1.25', 'On time, too dear'], ['Lamps', '$800', '$1,000', '$1,000', '0.80', '1.00', 'Ahead, cost as planned'], ['Menu', '$500', '$300', '$400', '0.60', '0.75', 'Late, but cheap']
  ], wrong: { '1,5': '2,000 / 2,500 = 0.80. The fraction was upside down, and the comment beside it knows that.', '2,4': '1,000 / 800 = 1.25. The project is ahead, as the comment says.', '3,6': 'CPI 0.75 means: too dear. $400 for work worth $300.' }, end: 'Two fractions were upside down, and one comment had only looked at AC being smaller than PV. These are the two most common mistakes.' });
})();
