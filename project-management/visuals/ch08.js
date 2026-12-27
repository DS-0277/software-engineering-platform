/* Chapter 8: dates you can trust. */
(function () {
  'use strict';
  var S = SITE, W = [['Tom', 'ben', 'Kitchen', 'persimmon', -2.3], ['Ida', 'ann', 'Team', 'teal', 0.1], ['you', 'cleo', 'Permission', 'mustard', 2.5]], X0 = -4.4;
  var A = {}; W.forEach(function (w, i) { A['w' + i] = [w[1], { x: X0, z: w[4], s: 0.72, ry: 1.3, tag: w[2], tone: w[3], info: [w[2], 'On time in 80 of 100 cases.'] }]; A['p' + i] = ['t_stone', { x: X0 + 0.8, z: w[4] + 0.05, s: 0.55, tint: w[3] }]; A['q' + i] = ['t_stone', { x: 2.7, z: w[4] * 0.35 + 0.1, s: 0.55, tint: w[3] }]; A['r' + i] = ['road', { a: 'p' + i, b: 'q' + i, tint: w[3], sx: 0.45 }]; });
  A.bar = ['t_barrier', { x: 3.9, z: 0.1, s: 0.9, ry: 1.57, tag: 'gate closed', tone: 'dark' }]; A.flag = ['t_flag', { x: 5.2, z: 0.1, s: 0.9, tint: 'moss', tag: 'opening' , tone: 'moss' }]; A.cal = ['t_calendar', { x: 4.6, z: 3.0, s: 0.8, tint: 'lake', vis: 0 }];
  var go = function (x) { return W.reduce(function (o, w, i) { if (x[i] !== null) o['w' + i] = { x: x[i], z: w[4] * (x[i] > 2 ? 0.45 : 0.72) + 0.1 }; return o; }, {}); }, base = go([X0, X0, X0]); W.forEach(function (w, i) { base['w' + i].z = w[4]; });
  KT3D.lab('three-roads-3d', {
    set: 'projectroom', view: { dist: 14.4, pitch: 0.62, y: 0.3, z: 0.7 }, actors: A,
    scenes: [
      { tab: 'A lucky project', start: ['Three roads, one gate', 'The café opens when all three are here. Each one is on time in 80 of 100 cases.'], set: base, steps: [
        { t: 'Halfway', p: 'All three are in good time.', do: go([-0.8, -0.6, -0.9]) },
        { t: 'All three arrive', p: 'This happens in 0.8 × 0.8 × 0.8 = <b>51 of 100</b> cases. The plan draws only this one.', do: S.mix(go([2.9, 2.9, 2.9]), { cal: { vis: 1, tag: 'day 32', tone: 'moss', tint: 'moss' }, bar: { y: -2.5, tag: '' }, flag: { hop: 0.3 } }) }
      ] },
      { tab: 'A normal one', start: ['The same project again', 'Nothing has changed. Only the dice fall differently.'], set: base, steps: [
        { t: 'Two are quick', p: 'Kitchen and permission are even early.', do: go([2.9, -0.9, 2.9]) },
        { t: 'They wait', p: 'Being early doesn\'t help anybody. The gate opens only when the last one is here.', do: { w0: { idle: 'nod', tag: 'two days early', tone: 'moss' }, w2: { idle: 'nod', tag: 'waits', tone: 'moss' }, w1: { x: 0.6, tag: 'one trainer is ill', tone: 'red', idle: 'shake' }, cal: { vis: 1, tag: 'day 32', tone: 'mustard', tint: 'mustard' } } },
        { t: 'Day 38', p: 'The slowest one decides about the date. The two early days are gone, the six late ones count.', do: { w1: { x: 2.9, z: 0.15, idle: '', tag: 'Team', tone: 'teal' }, cal: { tag: 'day 38', tone: 'red', tint: 'red' }, bar: { y: -2.5, tag: '' } }, pop: ['red', 'Flow broken: one of three was late', 'It isn\'t anybody\'s fault. With three roads of 80% each, this happens in almost every second project. The plan said nothing about it.', 2, 'What helps?'] }
      ] },
      { tab: 'What helps', start: ['Three things you can do', 'Work faster? No. Look at the weakest road.'], set: base, steps: [
        { t: 'Start earlier where you can', p: 'The training doesn\'t need the kitchen for its first half. It moves forward.', do: { w1: { x: -1.6, tag: 'starts sooner', tone: 'teal' } } },
        { t: 'Pass on early days', p: '"I\'m ready!" The kitchen calls the inspector two days before.', do: S.mix(go([2.9, 1.2, 1.6]), { w0: { tag: 'calls the others', tone: 'persimmon', idle: 'nod' } }) },
        { t: 'And say day 38 from the beginning', p: 'The plan aims at day 32. The promise contains the gate.', do: S.mix(go([2.9, 2.9, 2.9]), { w1: { x: 2.9, z: 0.15, tag: 'Team' }, w0: { idle: '', tag: 'Kitchen' }, bar: { y: -2.5, tag: '' }, cal: { vis: 1, tag: 'day 35 of 38', tone: 'moss', tint: 'moss' } }) }
      ] }
    ]
  });
  function rnd(seed) { var a = seed; return function () { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; }
  function tri(u) { return u < 1 / 7 ? 3 + Math.sqrt(u * 7) : 10 - Math.sqrt((1 - u) * 42); }
  BENCH.dials('place-the-buffer', {
    controls: [{ id: 'where', label: 'Where do the spare days go?', options: [['each', 'A share into every task'], ['end', 'All together at the end']], value: 'each' }, { id: 'n', label: 'Spare days, all together', min: 0, max: 15, step: 1, value: 5, fmt: function (v) { return v + ' days'; } }],
    run: function (v) {
      var r = rnd(7), hold = 0, N = 2000, B = {}, plan = 25 + v.n, sum = 0; for (var i = 0; i < N; i++) { var t = 0; for (var k = 0; k < 5; k++) { var d = tri(r()); t += v.where === 'each' ? Math.max(d, 5 + v.n / 5) : d; } if (t <= plan + 1e-9) hold++; sum += t; var b = Math.round(t); B[b] = (B[b] || 0) + 1; }
      var D = []; for (var x = 20; x <= 45; x++) D.push({ day: x, n: B[x] || 0 }); var p = Math.round(hold / N * 100);
      return { p: p, plan: plan, chart: { type: 'column', data: D, x: 'day', y: 'n', h: 210, legend: false, xTitle: 'The day it is really finished (2,000 runs)', yTitle: 'Runs' }, cards: [['Promised', 'day ' + plan, 'lake'], ['Finished on average', 'day ' + (sum / N).toFixed(1), 'mustard'], ['Promise kept', p + '%', p >= 80 ? 'teal' : 'persimmon']], tone: p >= 80 ? 'good' : 'bad', say: v.where === 'each' ? 'Every task has ' + (v.n / 5).toFixed(1) + ' days of air, and uses it up, whether it needs it or not (Parkinson). <b>If only one of the five needs more than that, the date is gone.</b>' : v.n < 6 ? 'Here the tasks may help each other. But there isn\'t enough in the purse yet.' : '<b>The same days, a different place.</b> A bad task takes from the purse, a good one puts something back.' };
    },
    goals: [['Keep the promise in at least 80 of 100 cases', function (v, r) { return r.p >= 80; }], ['... with 8 spare days or fewer', function (v, r) { return r.p >= 80 && v.n <= 8; }]], tries: [{ where: 'end', n: 8 }]
  });
})();
