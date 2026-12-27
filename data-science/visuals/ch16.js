/* Chapter 16: linear regression. */
(function () {
  'use strict';
  var G = GREENHOUSE, g = ST.rng(161), n = 10, SX = ST.seq(n, function (i) { return 3 + i * .75; }), SY = SX.map(function (x) { return .9 + .5 * x + g.n(0, .62); }), a = {}, X = function (s) { return -4.1 + (s - 3) * 1.2; }, Y = function (k) { return .15 + k * .56; };
  SX.forEach(function (s, i) { a['p' + i] = ['t_ball', { x: X(s), z: 0, y: Y(SY[i]), s: .55, tint: ['persimmon', 'teal', 'mustard', 'plum', 'lake', 'rose', 'moss', 'clay', 'teal', 'persimmon'][i], info: ['Plant ' + (i + 1), s.toFixed(1) + ' hours of sun, ' + SY[i].toFixed(1) + ' kg']}]; a['r' + i] = ['t_cyl', { x: X(s), z: 0, y: 0, sx: .2, sz: .2, sy: .01, tint: 'red', vis: 0 }]; a['l' + i] = ['t_dot', { x: X(s), z: 0, y: 0, s: .3, tint: 'dark', vis: 0 }]; });
  var K = 28; ST.seq(K).forEach(function (i) { a['d' + i] = ['t_ball', { x: -4.6 + i * 9.4 / (K - 1), z: .05, y: 1, s: .34, tint: 'dark', info: ['The line', 'Its height is the harvest it expects for this much sun.'] }]; });
  a.b = ['t_board', { x: 0, z: -3.4, s: 1, tag: '', tagY: 3.2 }]; [3, 5, 7, 9].forEach(function (s, i) { a['m' + i] = ['t_mark', { x: X(s), z: 1.7, s: .7, tint: 'mustard', tag: s + ' h sun' }]; });
  function sse(f) { return ST.sum(SX.map(function (s, i) { var e = SY[i] - f(s); return e * e; })); }
  var L = ST.line(SX, SY), FL = function () { return ST.mean(SY); }, ST1 = function (s) { return -1.2 + .95 * s; }, BE = function (s) { return L.a + L.b * s; };
  function line(f) { var o = {}; ST.seq(K).forEach(function (i) { var s = 3 + (-4.6 + i * 9.4 / (K - 1) + 4.1) / 1.2; o['d' + i] = { y: Y(f(s)) }; }); return o; }
  function springs(f) { var o = {}; SX.forEach(function (s, i) { var lo = Math.min(Y(SY[i]), Y(f(s))), h = Math.abs(Y(SY[i]) - Y(f(s))); o['r' + i] = { vis: 1, y: lo + .12, sy: Math.max(.02, h * 2) }; }); return o; }
  function show(f, t) { return G.mix(line(f), springs(f), { b: { tag: 'sum of squares: ' + sse(f).toFixed(1), tone: t || 'dark' } }); }
  Object.keys(line(FL)).forEach(function (k) { a[k][1].y = line(FL)[k].y; });
  var OUT = 14, SY2 = SY.slice(); SY2[9] = 1.2; var L2 = ST.line(SX, SY2), B2 = function (s) { return L2.a + L2.b * s; };
  KT3D.lab('springs-3d', {
    set: 'trialgarden', view: { dist: 11.2, pitch: .34, y: 1.35, z: 0 }, actors: a,
    scenes: [
      { tab: 'Find the line', set: { b: { tag: 'ten plants' } }, start: ['Ten plants', 'To the right: more sun. Upwards: more harvest. The dark dots are a line that still ignores the sun.'], steps: [
        { t: 'Springs', p: 'Between each plant and the line hangs a spring (red). Its length is the <b>residual</b>. Long springs pull hard: the square counts.', do: show(FL) },
        { t: 'Too steep', p: 'We tilt the line. On the left and on the right the springs now pull in opposite directions.', do: show(ST1) },
        { t: 'At rest', p: 'If you let go, the line settles here: ' + L.a.toFixed(1) + ' + ' + L.b.toFixed(2) + ' × hours. No other line has a smaller sum of squares.', do: show(BE, 'green') }
      ] },
      { tab: 'One wild point', set: G.mix(line(BE), { b: { tag: 'sum of squares: ' + sse(BE).toFixed(1) } }), start: ['A typing mistake', 'For the sunniest plant, somebody writes 1.2 kg instead of a value of over 5.'], steps: [
        { t: 'The point falls', p: 'Its spring becomes very long.', do: G.mix({ p9: { y: Y(1.2), tint: 'red', idle: 'glow', hop: .3 } }, { r9: { vis: 1, y: Y(1.2), sy: 2 * (Y(BE(SX[9])) - Y(1.2)) } }) },
        { t: 'The line gives way', p: 'One of ten points pulls the slope down from ' + L.b.toFixed(2) + ' to ' + L2.b.toFixed(2) + '. All the others now fit worse.', do: G.mix(line(B2), { r9: { y: Y(1.2), sy: 2 * (Y(B2(SX[9])) - Y(1.2)) }, b: { tag: 'slope ' + L.b.toFixed(2) + ' → ' + L2.b.toFixed(2), tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: one point decides', 'Squares give far-off points a lot of power. Look for such points before you believe the line, and find out what is behind them.', 0, 'Back to the clean data'] }
      ] }
    ]
  });
  // the plane
  var b = {}, U = [], h = ST.rng(7); for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) U.push([c, r]);
  var PX = function (c) { return -3.6 + c * 1.44; }, PZ = function (r) { return 1.5 - r * 1.15; }, HT = function (c, r) { return .5 + .26 * c + .42 * r; }, NZ = U.map(function () { return h.n(0, .12); });
  U.forEach(function (u, i) { b['t' + i] = ['t_cube', { x: PX(u[0]), z: PZ(u[1]), y: 0, s: 1, tint: 'mustard', vis: 0 }]; b['h' + i] = ['t_hedge', { x: PX(u[0]), z: PZ(u[1]), sx: .5, sz: .5, sy: HT(u[0], u[1]) + NZ[i], tint: ['clay', 'mustard', 'teal', 'plum'][u[1]], info: ['A plant', (3 + u[0]) + ' hours of sun, ' + u[1] * 10 + ' g of feed'] }]; });
  U.forEach(function (u, i) { if (0) return; b['q' + i] = ['t_ball', { x: PX(u[0]), z: PZ(u[1]), y: HT(u[0], u[1]) + .08, s: .34, tint: 'dark', vis: 0, info: ['The plane', 'What the model expects at this place.'] }]; });
  Object.keys(b).forEach(function (k) { if (k[0] === 't') delete b[k]; });
  [0, 2, 5].forEach(function (c, i) { b['mx' + i] = ['t_mark', { x: PX(c), z: 2.7, s: .7, tint: 'mustard', tag: (3 + c) + ' h sun' }]; }); [0, 1, 2, 3].forEach(function (r) { b['mz' + r] = ['t_mark', { x: 4.7, z: PZ(r), s: .6, tint: ['clay', 'mustard', 'teal', 'plum'][r], tag: r * 10 + ' g' }]; });
  b.b = ['t_board', { x: 0, z: -3.6, s: 1, tag: '24 plants', tagY: 3.2 }];
  function vis(f, st) { var o = {}; U.forEach(function (u, i) { o['h' + i] = f(u) ? { vis: 1, idle: '' } : { vis: st === undefined ? 0 : st }; }); return o; }
  function plane(on, f) { var o = {}; U.forEach(function (u, i) { o['q' + i] = { vis: on && (!f || f(u)) ? 1 : 0 }; }); return o; }
  var sick = function (u) { return u[1] === 3 - Math.min(3, Math.floor(u[0] / 1.5)); };
  KT3D.lab('tilting-plane-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .62, y: .6, z: 0 }, actors: b,
    scenes: [
      { tab: 'The plane', start: ['Two causes', 'To the right: more sun. To the back: more feed. The higher the hedge, the larger the harvest.'], steps: [
        { t: 'A plane instead of a line', p: 'The dark dots are the model: they rise to the right and to the back. Two causes, two slopes.', do: G.mix(plane(1), { b: { tag: 'a + b · sun + c · feed' } }) },
        { t: 'Hold the feed still', p: 'We only look at the row with 10 g. Along this row <b>only the sun</b> changes. Its slope is the coefficient of the sun.', do: G.mix(vis(function (u) { return u[1] === 1; }), plane(1, function (u) { return u[1] === 1; }), { b: { tag: 'slope of the sun' } }) },
        { t: 'Hold the sun still', p: 'Now only the column with 5 hours. From the front to the back, <b>only the feed</b> changes.', do: G.mix(vis(function (u) { return u[0] === 2; }), plane(1, function (u) { return u[0] === 2; }), { b: { tag: 'slope of the feed' } }) },
        { t: 'All together', p: 'The regression uses all the rows and all the columns at the same time. That is why it also works if the plants aren\'t standing so neatly.', do: G.mix(vis(function () { return true; }), plane(1), { b: { tag: 'both at once', tone: 'green' } }) }
      ] },
      { tab: 'Sun hides the feed', start: ['A gardener with a habit', 'Omar gave a lot of feed only to plants in the shade: "They need it."'], steps: [
        { t: 'These plants exist', p: 'Front right: much sun, little feed. Back left: little sun, much feed. All other combinations are missing.', do: vis(sick) },
        { t: 'Look only at the feed', p: 'The plants with a lot of feed are hardly higher than the others. "Feed is useless!"', do: { b: { tag: 'feed: no effect?', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: a cause is missing in the model', 'Less sun hides what the feed achieves. Put the sun into the model, then plants with the same sun are compared. But only if somebody has measured it.', 0, 'Take both causes'] }
      ] }
    ]
  });
  // bend the line
  var CL = { root: ['water and harvest', function (x, g) { return 1 + 5.2 * Math.sqrt(x) + g.n(0, .8); }], bowl: ['temperature and germination', function (x, g) { return 18 - .55 * (x - 5) * (x - 5) + g.n(0, 1); }], exp: ['age and size of a tree', function (x, g) { return Math.exp(.4 + .27 * x + g.n(0, .16)); }], line: ['distance and time', function (x, g) { return 2 + 1.5 * x + g.n(0, 1.2); }] }, OKB = { root: 'sqrt', bowl: 'sq', exp: 'log', line: 'id' };
  function solve(M, y) { var p = M[0].length, A = ST.seq(p, function (i) { return ST.seq(p + 1, function (j) { return ST.sum(M.map(function (r, k) { return r[i] * (j < p ? r[j] : y[k]); })); }); }); for (var i = 0; i < p; i++) { for (var k = 0; k < p; k++) if (k !== i) { var f = A[k][i] / A[i][i]; for (var j = i; j <= p; j++) A[k][j] -= f * A[i][j]; } } return A.map(function (r, i) { return r[p] / r[i]; }); }
  BENCH.dials('bend-line', {
    controls: [{ id: 'd', label: 'The data', options: Object.keys(CL).map(function (k) { return [k, CL[k][0]]; }), value: 'root' }, { id: 'm', label: 'The model', options: [['id', 'y ~ x'], ['sq', 'y ~ x + x²'], ['sqrt', 'y ~ √x'], ['log', 'log(y) ~ x']], value: 'id' }],
    run: function (v) {
      var g = ST.rng(31), P = ST.seq(90, function (i) { var x = .3 + 9.5 * i / 89; return [x, Math.max(.3, CL[v.d][1](x, g))]; }), row = { id: function (x) { return [1, x]; }, sq: function (x) { return [1, x, x * x]; }, sqrt: function (x) { return [1, Math.sqrt(x)]; }, log: function (x) { return [1, x]; } }[v.m], lg = v.m === 'log', B = solve(P.map(function (p) { return row(p[0]); }), P.map(function (p) { return lg ? Math.log(p[1]) : p[1]; })), lin = function (x) { return ST.sum(row(x).map(function (q, i) { return q * B[i]; })); }, f = function (x) { return lg ? Math.exp(lin(x)) : lin(x); };
      var E = P.map(function (p) { return [p[0], lg ? Math.log(p[1]) - lin(p[0]) : p[1] - lin(p[0])]; }), sd = ST.sd(E.map(function (e) { return e[1]; })), T = [0, 1, 2, 3, 4, 5].map(function (k) { return ST.mean(E.slice(k * 15, k * 15 + 15).map(function (e) { return e[1] / sd; })); }), bad = Math.max.apply(null, T.map(Math.abs)), S = [0, 1, 2].map(function (k) { return ST.sd(E.slice(k * 30, k * 30 + 30).map(function (e) { return e[1]; })); }), fun = S[2] / S[0], good = bad < .62 && fun < 1.7 && fun > .55, ymax = Math.max.apply(null, P.map(function (p) { return p[1]; }));
      return { good: good, html: PLOT({ x: [0, 10], y: [0, ymax * 1.08], h: 240, label: 'Data and curve', xl: 'x', yl: 'y' }, [{ dots: P, c: 'teal', r: 3.5, o: .55 }, { line: ST.curve(f, .1, 9.9), c: 'persimmon' }]) + '<p style="margin:8px 0 2px"><b>The residuals</b> (should be a dull, even band)</p>' + PLOT({ x: [0, 10], y: [-3.6, 3.6], yt: 0, h: 150, label: 'Residuals' }, [{ h: 0, c: 'ink', w: 1.5 }, { dots: E.map(function (e) { return [e[0], e[1] / sd]; }), c: good ? 'moss' : 'red', r: 3.5, o: .6 }]),
        cards: [['pattern in the residuals', bad >= .62 ? 'curved' : fun >= 1.7 || fun <= .55 ? 'a funnel' : 'none', good ? 'moss' : 'red']], say: good ? (OKB[v.d] === v.m ? '<b>Just right.</b> Nothing is left but noise.' : 'This works as well. If two models leave no pattern, take the simpler one.') : bad >= .62 ? 'The residuals are above zero here and below it there: the curve doesn\'t follow the points.' : 'The curve is right, but the points scatter more and more towards one side.', tone: good ? 'good' : 'bad' };
    },
    goals: [['Water and harvest: find a model without a pattern.', function (v, r) { return v.d === 'root' && r.good; }], ['Temperature and germination.', function (v, r) { return v.d === 'bowl' && r.good; }], ['Age and size of a tree: curved, and with a funnel.', function (v, r) { return v.d === 'exp' && r.good; }]], tries: [{ m: 'sqrt' }, { d: 'bowl', m: 'sq' }, { d: 'exp', m: 'log' }]
  });
  // residual detective
  function pic(f) { return function () { var g = ST.rng(f[2] || 9), P = ST.seq(110, function (i) { var x = .2 + 9.6 * g.u(); return [x, f[0](x, g, i)]; }); return PLOT({ x: [0, 10], y: [-4, 4], yt: 0, xt: 0, xl: f[1] || 'prediction', h: 210, label: 'Residuals' }, [{ h: 0, c: 'ink', w: 1.5 }, { dots: P, c: 'teal', r: 4, o: .6 }]); }; }
  BENCH.judge('residual-detective', { word: 'Case', items: [
    { q: 'What do these residuals tell you?', html: pic([function (x, g) { return g.n(0, 1.1); }]), options: [['Nothing: all is well', 'An even band around zero. The model has caught everything these columns have to say.'], ['The relation is curved', 'Then you would see a bowl or an arch.'], ['A group is missing', 'Then there would be two bands.']], answer: 0 },
    { q: 'And these?', html: pic([function (x, g) { return .16 * (x - 5) * (x - 5) - 1.5 + g.n(0, .75); }]), options: [['The scatter grows', 'It is the same everywhere.'], ['The relation is curved: add a square or a logarithm', 'Right. On the left and on the right the model is too low, in the middle too high.'], ['All is well', 'Look at the middle: nearly everything lies below zero.']], answer: 1 },
    { q: 'What helps here?', html: pic([function (x, g) { return g.n(0, .25 + .19 * x); }]), options: [['Delete the outermost points', 'They aren\'t mistakes. There is simply more scatter on that side.'], ['log(y), or robust standard errors', 'Right: a funnel. The larger the prediction, the larger the typical error.'], ['Add a square', 'The middle lies at zero everywhere. Nothing is curved.']], answer: 1 },
    { q: 'What is the model missing?', html: pic([function (x, g, i) { return (i % 2 ? 1.7 : -1.7) + g.n(0, .55); }]), options: [['A column with two groups', 'Two bands: for example with and without a greenhouse. Find the column, and put it in.'], ['More plants', 'With more plants you would see the two bands even more clearly.'], ['A logarithm', 'It doesn\'t make one band out of two.']], answer: 0 },
    { q: 'The same residuals, sorted by date:', html: pic([function (x, g) { return 1.9 * Math.sin(x * 1.5) + g.n(0, .6); }, 'date']), options: [['The rows are independent', 'Neighbouring days are similar. If today is too high, tomorrow probably is as well.'], ['Neighbouring days belong together', 'Right. The standard errors are too small here. This is a case for time series models.'], ['The scatter grows', 'It goes up and down in waves, always about equally strongly.']], answer: 1 },
    { q: 'Look at the point at the top right.', html: pic([function (x, g, i) { return i === 5 ? 3.7 : g.n(0, .45) - .06 * (x - 5); }, 'prediction', 28]), options: [['Delete it, then the model fits', 'First find out what it is. Perhaps it is the most interesting case of all.'], ['Look it up: a mistake, or a special case?', 'Right. Then report the result with and without it, if you can\'t explain it.'], ['Ignore it, one of 110 doesn\'t matter', 'If it lies far out, a single point can turn the whole line.']], answer: 1 }
  ], end: 'Arch, funnel, bands, waves, single points: five patterns, five messages. And no pattern is the best message of all.' });
  var q = function (t, ex, w1, w2) { return { q: t, options: [['Explain: one effect has to be right', w1], ['Predict: the number has to be right', w2]], answer: ex ? 0 : 1 }; };
  BENCH.judge('which-question', { word: 'Request', items: [
    q('"How many ferns should we order for next Saturday?"', 0, 'It doesn\'t matter why people buy ferns. What matters is how many.', 'Right. Take every column that is known on Friday, and test the error on new weeks.'),
    q('"Would we sell more ferns if we lowered the price by $2?"', 1, 'Right. It is about one coefficient: the price. And beware: in the past, prices were often lowered when things were going badly.', 'A model can predict well and still be wrong about the price.'),
    q('"Which subscribers are about to leave? We have time for 50 calls."', 0, 'You don\'t need a cause to know whom to call.', 'Right. You want a good ranking list.'),
    q('"Do our calls keep anybody from leaving?"', 1, 'Right. The question sounds similar, but it is about the effect of an action. Best answered with a test.', 'Those who are called are at risk anyway. A prediction model would perhaps say: "Calls drive people away."'),
    q('"How long will the delivery to Oakford take today?"', 0, 'The customer wants a time, not a reason.', 'Right. And a range with it: the prediction interval.'),
    q('"How much time does the rain cost us, so that we can plan another van for rainy days?"', 1, 'Right. The coefficient of the rain, with its interval and at the same distance.', 'You want to know what the rain adds, not the time of a single trip.'),
    q('"The model relies most on the number of open windows in the browser. Can we use it?"', 0, 'It surely isn\'t a cause.', 'For a prediction, yes, if it stays reliable. Only don\'t tell anyone to open more windows.'),
    q('"What does each extra hour of opening time bring in?"', 1, 'Right. But shops with longer hours are often in better places. You need a fair comparison.', 'You want to change the opening time. For that you need the effect.')
  ], end: 'As soon as somebody wants to change something, you need an explanation. If they only want to know what is coming, a prediction is enough.' });
})();
