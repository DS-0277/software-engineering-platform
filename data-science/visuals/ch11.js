/* Chapter 11: estimating from a sample. */
(function () {
  'use strict';
  var G = GREENHOUSE, g = ST.rng(4), a = {}, PX = function (i) { return -4.4 + (i % 12) * 0.8; }, PZ = function (i) { return -2.9 + Math.floor(i / 12) * 0.85; }, tall = [];
  for (var i = 0; i < 36; i++) { var h = i >= 24 ? 1.25 + .25 * g.u() : .7 + .5 * g.u(); tall.push(h); a['p' + i] = ['t_bloom', { x: PX(i), z: PZ(i), s: h * .62, tint: 'plum', info: ['Lavender', Math.round(h * 45) + ' cm. ' + (i >= 24 ? 'It stands by the path and gets more sun.' : 'It stands in the middle of the field.')] }]; }
  var CX = function (c) { return -3.6 + c * 1.2; }, PILE = [1, 2, 5, 7, 5, 2, 1], P1 = [], P2 = [], P3 = [];
  PILE.forEach(function (n, c) { for (var k = 0; k < n; k++) P1.push([c, k]); }); [0, 0, 3, 17, 3, 0, 0].forEach(function (n, c) { for (var k = 0; k < n; k++) P2.push([c + (k > 8 ? .28 : k > 5 && n > 9 ? -.28 : 0), k % 9 > 5 ? k % 9 - 6 : k % 9]); }); [0, 0, 0, 0, 4, 12, 7].forEach(function (n, c) { for (var k = 0; k < n; k++) P3.push([c + (k > 5 ? .25 : 0), k % 6]); });
  var first = [P1.findIndex(function (p) { return p[0] === 2 && !p[1]; }), P1.findIndex(function (p) { return p[0] === 4 && !p[1]; }), P1.findIndex(function (p) { return p[0] === 3 && !p[1]; })];
  for (var b = 0; b < 23; b++) a['e' + b] = ['t_ball', { x: 5.4, z: 1.2, y: 0.25, s: 0.7, tint: 'mustard', vis: 0, info: ['One gardener\'s average', 'Each ball is the mean of one sample.'] }];
  for (var c = 0; c < 7; c++) a['m' + c] = ['t_mark', { x: CX(c), z: 2.5, s: 0.65, tint: c === 3 ? 'moss' : 'lake', tag: (39 + 2 * c) + ' cm' }];
  a.truth = ['t_flag', { x: 0, z: 0.35, s: 0.95, tint: 'moss', tag: 'truth: 45', tagY: 2.6 }];
  function land(P, L, tint) { var o = {}; L.forEach(function (k) { o['e' + k] = { vis: 1, x: CX(P[k][0]), z: 1.3, y: 0.25 + P[k][1] * 0.36, hop: 0.8 }; if (tint) o['e' + k].tint = tint; }); return o; }
  function pick(L, tint) { var o = {}; for (var i = 0; i < 36; i++) o['p' + i] = L.indexOf(i) >= 0 ? { tint: tint, idle: 'glow' } : { tint: 'plum', idle: '' }; return o; }
  var all = ST.seq(23), rest = all.filter(function (k) { return first.indexOf(k) < 0; });
  KT3D.lab('hundred-gardeners-3d', {
    set: 'trialgarden', view: { dist: 11.6, pitch: 0.6, y: 0.6, z: -0.3 }, actors: a,
    scenes: [
      { tab: 'Many samples', start: ['A field of lavender', 'The true average is 45 cm (green flag), but nobody knows it. Several gardeners each measure a few plants.'], steps: [
        { t: 'Gardener 1', p: 'Picks four plants by lot. Their average is 43 cm.', do: G.mix(pick([2, 13, 19, 30], 'persimmon'), land(P1, [first[0]], 'persimmon')) },
        { t: 'Gardener 2', p: 'Four other plants, 47 cm. Nobody has made a mistake.', do: G.mix(pick([5, 10, 25, 33], 'teal'), land(P1, [first[1]], 'teal')) },
        { t: 'Many more gardeners', p: 'Each ball is the average of one sample. They pile up around the truth. The width of this pile is the <b>standard error</b>.', do: G.mix(pick([], ''), land(P1, rest.concat([first[2]]))) },
        { t: 'Each measures 16 plants', p: 'With four times as many plants, the pile is half as wide. The plants themselves are as different as before.', do: land(P2, all, 'moss') }
      ] },
      { tab: 'Only by the path', start: ['It is raining', 'Nobody wants to walk into the wet field.'], steps: [
        { t: 'Only the front row is measured', p: 'By the path it is sunnier. All plants there are taller.', do: pick(ST.seq(12, function (i) { return 24 + i; }), 'clay') },
        { t: 'The averages pile up nicely', p: 'A beautiful narrow pile. Each gardener reports a small standard error.', do: land(P3, all, 'clay') },
        { t: 'In the wrong place', p: 'They all agree, and they are all wrong.', do: { truth: { idle: 'shake', tone: 'red', tag: 'nobody is here' } }, pop: ['red', 'Flow broken: a biased sample', 'The standard error only measures chance. If the selection is wrong, more plants only make you surer of the wrong number.', 0, 'Draw plants by lot'] }
      ] }
    ]
  });
  var X = [3.2, 4.1, 4.4, 4.9, 5.0, 5.3, 5.9, 6.2, 6.8, 7.7, 9.4, 14.0], STAT = { mean: ST.mean, median: function (x) { return ST.q(x, .5); }, max: function (x) { return Math.max.apply(null, x); } };
  BENCH.dials('draw-again', {
    controls: [{ id: 'k', label: 'New samples drawn', min: 1, max: 1000, step: 1, value: 1 }, { id: 's', label: 'What do you calculate?', options: [['median', 'median'], ['mean', 'mean'], ['max', 'largest value']], value: 'median' }],
    run: function (v) {
      var g = ST.rng(21), R = [], last; for (var i = 0; i < v.k; i++) { last = X.map(function () { return g.i(12); }); R.push(STAT[v.s](last.map(function (j) { return X[j]; }))); }
      var n = X.map(function () { return 0; }); last.forEach(function (j) { n[j]++; }); var chips = function (f) { return X.map(function (x, j) { return f(x, n[j]); }).join(''); }, S = 'display:inline-block;min-width:34px;margin:2px;padding:3px 5px;border-radius:7px;text-align:center;font-weight:700;', H = ST.hist(R, 2.9, 14.4, 46), top = Math.max.apply(null, H.map(function (b) { return b[2]; }));
      var html = '<p style="margin:0 0 6px"><b>The last sample:</b> how often was each plant drawn?</p><div>' + chips(function (x, k) { return '<span style="' + S + (k ? 'background:#dcead0;color:#2f4a16' : 'background:#eadbbd;color:#6b5a45') + '">' + x.toFixed(1) + '<br><small>' + (k ? k + ' ×' : 'none') + '</small></span>'; }) + '</div>' + PLOT({ x: [2.8, 14.6], y: [0, Math.max(3, top * 1.12)], xl: v.s + ' of each new sample', yl: 'samples', h: 240, label: 'Bootstrap results' }, [{ bars: H, c: 'plum', o: .8 }, { v: STAT[v.s](X), c: 'moss', t: 'in your data' }]);
      return { html: html, cards: [['this time', R[R.length - 1].toFixed(2), 'plum'], ['bootstrap SE', v.k > 1 ? ST.sd(R).toFixed(2) : '-', 'teal'], ['95% interval', v.k >= 200 ? ST.q(R, .025).toFixed(1) + ' to ' + ST.q(R, .975).toFixed(1) : 'draw more', 'lake']],
        say: v.s === 'max' ? '<b>The bootstrap fails here.</b> No new sample can ever hold a plant larger than 14.0, although there is certainly one in the field.' : v.k < 200 ? 'Some plants are drawn twice, others not at all. That is what makes the ' + v.s + ' change.' : 'The width of this pile shows how much your ' + v.s + ' could have been different with another sample.', tone: v.s === 'max' ? 'bad' : '' };
    },
    goals: [['Draw at least 500 samples and read off the interval of the median.', function (v) { return v.k >= 500 && v.s === 'median'; }], ['Find something the bootstrap can\'t do.', function (v) { return v.s === 'max'; }]], tries: [{ k: 800 }, { s: 'max' }]
  });
  BENCH.dials('climb-hill', {
    controls: [{ id: 'p', label: 'Your guess: p', min: 5, max: 95, step: 1, value: 30, fmt: function (x) { return (x / 100).toFixed(2); } }, { id: 'n', label: 'The data', options: [[10, '7 of 10'], [20, '14 of 20'], [100, '70 of 100']], value: 20 }],
    run: function (v) {
      var n = +v.n, k = Math.round(n * .7), p = v.p / 100, top = ST.binom(k, n, .7), L = function (q) { return ST.binom(k, n, q); }, C = ST.curve(function (q) { return L(q) / top; }, .01, .99, 200), B = ST.seq(n + 1, function (j) { return [j - .5, j + .5, ST.binom(j, n, p), j === k ? 'persimmon' : 'lake']; }), r = L(p) / top;
      return { r: r, html: '<p style="margin:0 0 4px"><b>In a world with p = ' + p.toFixed(2) + ':</b> how likely is each count? Orange is what you saw.</p>' + PLOT({ x: [-.6, n + .6], y: [0, Math.max.apply(null, B.map(function (b) { return b[2]; })) * 1.1], yt: 0, xl: 'seeds that come up', h: 190, label: 'Probabilities' }, [{ bars: B }]) + '<p style="margin:10px 0 4px"><b>The hill:</b> how well does each p explain the data?</p>' + PLOT({ x: [0, 1], y: [0, 1.12], xl: 'p', h: 200, yt: 0, label: 'Likelihood' }, [{ area: C, c: 'moss', o: .3 }, { line: C, c: 'moss' }, { v: p, c: 'persimmon', w: 1.5, dash: 1 }, { dots: [[p, r]], c: 'persimmon', r: 8, o: 1 }]),
        cards: [['P(' + k + ' of ' + n + ' | p)', L(p) < .0001 ? 'under 0.0001' : L(p).toFixed(4), 'persimmon'], ['compared with the top', (r * 100).toFixed(r < .1 ? 1 : 0) + '%', r > .99 ? 'moss' : 'lake']], say: r > .99 ? '<b>The top.</b> No other p makes these data less surprising. This is the maximum likelihood estimate.' : r > .15 ? 'Still plausible: this world explains the data not much worse than the best one.' : 'In this world your data would be a strange coincidence. Move on.', tone: r > .99 ? 'good' : r > .15 ? '' : 'bad' };
    },
    goals: [['Climb to the top.', function (v, r) { return r.r > .995; }], ['With 7 of 10: find a p of 0.45 or less that is still plausible (above 15%).', function (v, r) { return +v.n === 10 && v.p <= 45 && r.r > .15; }], ['Show that the same p is ruled out by 70 of 100 (under 1%).', function (v, r) { return +v.n === 100 && v.p >= 40 && v.p <= 45 && r.r < .01; }]], tries: [{ p: 70 }, { n: 10, p: 45 }, { n: 100, p: 45 }]
  });
  // four targets
  var t = {}, TX = [-4.2, -1.5, 1.2, 3.9], B0 = [0, 0, .62, .62], V0 = [.14, .62, .14, .58], NM = ['on target, close', 'on target, wide', 'off target, close', 'off target, wide'], ang = [0.4, 1.9, 3.1, 4.4, 5.5, 2.5], rad = [.6, 1, .8, .9, .5, .3];
  TX.forEach(function (x, j) {
    [['a', 1.25, 'cream'], ['b', .85, 'red'], ['c', .45, 'cream'], ['d', .17, 'red']].forEach(function (q, k) { t[q[0] + j] = ['t_cyl', { x: x, z: 0, y: 0.05 + k * .05, sx: q[1] * 2.3, sz: q[1] * 2.3, sy: .12, tint: k % 2 ? 'persimmon' : 'mustard' }]; });
    t['m' + j] = ['t_mark', { x: x, z: 2.3, s: .7, tint: ['moss', 'lake', 'clay', 'plum'][j], tag: 'gardener ' + (j + 1) }];
    ang.forEach(function (w, k) { t['s' + j + k] = ['t_ball', { x: x, z: -3.2, y: .5, s: .42, tint: 'dark', vis: 0 }]; });
  });
  function shoot(j, k0) { var o = {}; ang.forEach(function (w, k) { o['s' + j + k] = { vis: 1, hop: 1, y: .3, x: TX[j] + B0[j] * 1.1 + V0[j] * 1.25 * (k0 || 1) * rad[k] * Math.cos(w), z: .2 - B0[j] * .7 + V0[j] * 1.25 * (k0 || 1) * rad[k] * Math.sin(w) }; }); return o; }
  KT3D.lab('four-targets-3d', {
    set: 'trialgarden', view: { dist: 11.2, pitch: 0.86, y: 0.3, z: 0.1 }, actors: t,
    scenes: [
      { tab: 'Four gardeners', start: ['Everybody estimates the same number', 'The middle of the target is the truth. Each ball is an estimate from another sample.'], steps: [
        { t: 'Gardener 1', p: 'Close together, around the middle. <b>No bias, little variance.</b> We would all like that.', do: G.mix(shoot(0), { m0: { tag: NM[0] } }) },
        { t: 'Gardener 2', p: 'Around the middle as well, but far apart. <b>No bias, much variance.</b> Typical of a small sample.', do: G.mix(shoot(1), { m1: { tag: NM[1] } }) },
        { t: 'Gardener 3', p: 'Close together, but in the wrong place. <b>Bias, little variance.</b> Typical of scales that show too much.', do: G.mix(shoot(2), { m2: { tag: NM[2] } }) },
        { t: 'Gardener 4', p: 'Far apart and in the wrong place. <b>Both at once.</b>', do: G.mix(shoot(3), { m3: { tag: NM[3] } }) }
      ] },
      { tab: 'Ten times the data', set: G.mix(shoot(0), shoot(1), shoot(2), shoot(3)), start: ['Rosa pays for more', 'All four may now collect ten times as much data.'], steps: [
        { t: 'The scatter shrinks', p: 'With ten times as much data, all of them hit about three times as close together.', do: G.mix(shoot(0, .32), shoot(1, .32), shoot(2, .32), shoot(3, .32)) },
        { t: 'Who has got better?', p: 'Gardeners 1 and 2 are now excellent. And 3 and 4?', do: { m2: { tag: 'still wrong', tone: 'red', idle: 'shake' }, m3: { tag: 'still wrong', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: bias stays', 'More data only cures variance. Whoever measures or selects wrongly now misses with great precision, and looks more convincing than before.', 0, 'Look at all four again'] }
      ] }
    ]
  });
})();
