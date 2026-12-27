/* Chapter 21: models for tables. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  // ridge and lasso by coordinate descent, 12 columns, three of them matter
  var L = (function () {
    var g = ST.rng(2101), TRUE = [3, 0, 0, -2, 0, 0, 0, 1.5, 0, 0, 0, 0], P = 12;
    function draw(n) { var X = ST.seq(n, function () { return ST.seq(P, function () { return g.n(); }); }); return [X, X.map(function (r) { return ST.sum(r.map(function (v, j) { return v * TRUE[j]; })) + g.n(0, 2.6); })]; }
    var A = draw(20), B = draw(800), N = A[0].length, my = ST.mean(A[1]);
    function fit(kind, lam) { var b = ST.seq(P, function () { return 0; }), r = A[1].map(function (v) { return v - my; }); for (var it = 0; it < 400; it++) for (var j = 0; j < P; j++) { var c = 0, q = 0; for (var i = 0; i < N; i++) { var x = A[0][i][j]; c += x * (r[i] + x * b[j]); q += x * x; } c /= N; q /= N; var nb = kind === 'ridge' ? c / (q + lam) : Math.sign(c) * Math.max(0, Math.abs(c) - lam) / q, d = nb - b[j]; if (d) { for (i = 0; i < N; i++) r[i] -= A[0][i][j] * d; b[j] = nb; } } return b; }
    function err(D, b) { return Math.sqrt(ST.mean(D[0].map(function (r, i) { var e = my + ST.sum(r.map(function (v, j) { return v * b[j]; })) - D[1][i]; return e * e; }))); }
    return { fit: fit, err: err, A: A, B: B, T: TRUE };
  })();
  var STEP = [0, .02, .05, .1, .2, .3, .5, .8, 1.1, 1.4, 1.7, 2.5], CACHE = {};
  function leash(kind) { return CACHE[kind] || (CACHE[kind] = STEP.map(function (l) { var b = L.fit(kind, l); return { b: b, tr: L.err(L.A, b), te: L.err(L.B, b) }; })); }
  BENCH.dials('tighten-the-leash', {
    controls: [{ id: 'kind', label: 'Leash', options: [['ridge', 'ridge'], ['lasso', 'lasso']], value: 'ridge' }, { id: 's', label: 'How tight', min: 0, max: 11, step: 1, value: 0, fmt: function (v) { return 'alpha ' + STEP[v]; } }],
    run: function (v) {
      var all = leash(v.kind), q = all[v.s], best = Math.min.apply(null, all.map(function (z) { return z.te; })), near = q.te < best * 1.015, kept = q.b.filter(function (z) { return Math.abs(z) > 1e-6; }).length;
      return { near: near, kept: kept, html: PLOT({ x: [.4, 12.6], y: [-4, 5], xl: 'column', yl: 'coefficient', h: 270, xt: ST.seq(12, function (i) { return i + 1; }), label: 'Twelve coefficients' }, [{ bars: q.b.map(function (z, i) { return [i + .7, i + 1.3, z]; }), c: 'teal' }, { dots: L.T.map(function (z, i) { return [i + 1, z]; }), c: 'persimmon', r: 6, o: 1 }]) + '<p style="margin:6px 0">Orange dots: the truth. Only three columns matter.</p>' + PLOT({ x: [0, 11], y: [1, 5], xl: 'how tight', yl: 'error', h: 200, xt: 0, label: 'Error for each leash' }, [{ line: all.map(function (z, i) { return [i, z.tr]; }), c: 'teal' }, { line: all.map(function (z, i) { return [i, z.te]; }), c: 'persimmon' }, { v: v.s, c: 'plum', w: 2 }]),
        cards: [['error in training', q.tr.toFixed(2), 'teal'], ['error on new data', q.te.toFixed(2), near ? 'moss' : 'red'], ['columns in use', kept + ' of 12', 'plum']], say: kept === 0 ? 'The leash is so short that nothing is left but the mean.' : near ? 'A good length for this leash: small enough for calm, long enough for the three real effects.' : v.s < 3 ? '<b>Too loose:</b> the useless columns get coefficients as well.' : '<b>Too tight:</b> the real effects are held back too.', tone: near ? 'good' : 'bad' };
    },
    goals: [['Ridge: find the leash with the smallest error on new data.', function (v, r) { return v.kind === 'ridge' && r.near; }], ['Lasso: do the same.', function (v, r) { return v.kind === 'lasso' && r.near; }], ['Use lasso to keep only 1 to 3 columns.', function (v, r) { return v.kind === 'lasso' && r.kept > 0 && r.kept < 4; }]],
    tries: ST.seq(12, function (i) { return { kind: 'ridge', s: i }; }).concat(ST.seq(12, function (i) { return { kind: 'lasso', s: i }; }))
  });
  // the closest plants
  var XY = [[-3.5, 1.2, 2.1], [-2.9, -.4, 2.6], [-2.3, .9, 2.4], [-3.4, -1.5, 3.0], [-1.5, 1.5, 2.9], [-1.4, -.9, 3.6], [-.5, .5, 3.9], [.3, 1.4, 4.0], [.2, -.6, 4.8], [1.1, .7, 4.6], [1.2, -1.4, 5.3], [2.0, 1.4, 4.5], [2.1, -.2, 5.4], [3.0, .7, 5.2], [3.1, -1.3, 6.2], [3.7, 1.5, 5.0]], a = {}, Q = [.65, .1];
  XY.forEach(function (p, i) { a['p' + i] = ['t_sprout', { x: p[0], z: p[1], s: .8 + p[2] * .22, tint: 'green', info: ['Plant ' + (i + 1), 'Harvest: ' + p[2].toFixed(1) + ' kg']}]; });
  a.q = ['t_bloom', { x: Q[0], z: Q[1], s: .8, tint: 'rose', vis: 0, tag: '? kg', tagY: 1.5, info: ['The new plant', 'We know its sun and its feed, but not its harvest.'] }]; a.b = ['t_board', { x: 0, z: -3.5, s: 1, tag: 'how much will it bear?', tagY: 3.0 }]; a.r = ['t_mark', { x: 3.6, z: 2.5, s: .7, tint: 'mustard', tag: 'more sun' }]; a.l = ['t_mark', { x: -3.6, z: 2.5, s: .7, tint: 'lake', tag: 'less sun' }];
  var ORD = ST.seq(16).sort(function (i, j) { var d = function (k) { return Math.pow(XY[k][0] - Q[0], 2) + Math.pow(XY[k][1] - Q[1], 2); }; return d(i) - d(j); });
  function kg(k) { return ST.mean(ORD.slice(0, k).map(function (i) { return XY[i][2]; })).toFixed(1); }
  ORD.slice(0, 5).forEach(function (i, k) { a['w' + k] = ['link', { a: 'q', b: 'p' + i, tint: 'persimmon', vis: 0 }]; });
  function askN(n, t) { var o = {}; ORD.forEach(function (i, k) { o['p' + i] = { idle: k < n ? 'glow' : '', tag: k < n && n < 6 ? XY[i][2].toFixed(1) : '' }; if (k < 5) o['w' + k] = { vis: k < n ? 1 : 0 }; }); o.b = { tag: t }; return o; }
  KT3D.lab('closest-plants-3d', {
    set: 'trialgarden', view: { dist: 11.5, pitch: .62, y: .5, z: -.1 }, actors: a,
    scenes: [
      { tab: 'Ask five', start: ['Sixteen plants', 'Plants with similar conditions stand close together: on the right more sun, at the back more feed. We know the harvest of each one.'], steps: [
        { t: 'A new one', p: 'The pink plant has just been planted. How much will it bear?', do: { q: { vis: 1, hop: 1 } } },
        { t: 'The nearest one', p: 'With k = 1 we ask only the most similar plant: ' + kg(1) + ' kg. If this one had a bad year, we are wrong as well.', do: askN(1, 'k = 1: ' + kg(1) + ' kg') },
        { t: 'The nearest five', p: 'With k = 5, chance evens out. The mean is ' + kg(5) + ' kg.', do: G.mix(askN(5, 'k = 5: ' + kg(5) + ' kg'), { q: { tag: kg(5) + ' kg' } }) }
      ] },
      { tab: 'Ask everybody', set: { q: { vis: 1 } }, start: ['More is better?', 'If five are better than one, how about all sixteen?'], steps: [
        { t: 'k = 16', p: 'Everybody has a say, even those from the shade on the far left.', do: G.mix(askN(16, 'k = 16: ' + kg(16) + ' kg'), { b: { tone: 'red', idle: 'shake', tag: 'k = 16: ' + kg(16) + ' kg' } }), pop: ['red', 'Flow broken: always the same answer', 'Whoever asks all of them gets the overall mean, no matter where the new plant stands. The model has become too simple.', 0, 'Back to the neighbours'] }
      ] },
      { tab: 'Forgot to scale', set: { q: { vis: 1 } }, start: ['A question of units', 'Somebody has entered the feed in milligrams. In numbers, it is now a thousand times as important as the sun.'], steps: [
        { t: 'The wrong neighbours', p: 'Only the feed counts now. The "nearest" plants stand in the same row, but anywhere from shade to sun.', do: G.mix(G.set([ 'p1', 'p6', 'p12', 'p13', 'p2' ], 5, { idle: 'glow' }), { p1: { idle: 'shake', tag: '2.6' }, p2: { idle: 'shake', tag: '2.4' }, p6: { tag: '3.9', idle: 'glow' }, p12: { tag: '5.4', idle: 'glow' }, p13: { tag: '5.2', idle: 'glow' }, b: { tag: 'neighbours? 3.9 kg', tone: 'red' } }), pop: ['red', 'Flow broken: only one column counts', 'The distance adds up the columns. The one with the largest numbers wins. Scale first, then measure.', 0, 'Scale both columns'] }
      ] }
    ]
  });
  // twelve plants walk through a tree
  var t = {}, SUN = [3, 4, 5, 4, 5, 3, 7, 8, 9, 8, 7, 9], FEED = [5, 25, 10, 30, 28, 8, 10, 30, 8, 25, 28, 12], KG = [2.2, 2.9, 2.6, 3.0, 3.1, 2.3, 4.1, 5.6, 4.4, 5.5, 5.3, 4.3];
  ST.seq(12).forEach(function (i) { t['p' + i] = ['t_sprout', { x: -2.75 + (i % 6) * 1.1, z: 2.3 - Math.floor(i / 6) * .75, s: .8 + KG[i] * .16, tint: 'green', info: ['Plant ' + (i + 1), SUN[i] + ' hours of sun, ' + FEED[i] + ' g of feed, ' + KG[i].toFixed(1) + ' kg'] }]; });
  t.g0 = ['signpost', { x: 0, z: 1.6, s: .8, vis: 0, tag: 'sun over 6 h?', tagY: 2.0 }]; t.g1 = ['signpost', { x: 2.4, z: .75, s: .75, vis: 0, tag: 'feed over 15 g?', tagY: 1.9 }];
  t.l0 = ['t_tray', { x: -2.6, z: .7, sx: 1.45, sz: 1.1, tint: 'lake', vis: 0 }]; t.l1 = ['t_tray', { x: 2.5, z: .7, sx: 1.45, sz: 1.1, tint: 'mustard', vis: 0 }]; t.l2 = ['t_tray', { x: 3.7, z: -1.0, sx: 1.05, sz: .95, tint: 'moss', vis: 0 }];
  t.b = ['t_board', { x: 0, z: -4, s: 1, tag: 'guess: 3.8 kg', tagY: 2.9 }];
  function ids(f) { return ST.seq(12).filter(f).map(function (i) { return 'p' + i; }); }
  var LOW = ids(function (i) { return SUN[i] <= 6; }), HI = ids(function (i) { return SUN[i] > 6; }), H1 = ids(function (i) { return SUN[i] > 6 && FEED[i] <= 15; }), H2 = ids(function (i) { return SUN[i] > 6 && FEED[i] > 15; });
  function into(list, x, z, c) { return G.set(list, function (k) { return { x: x + (k % c - (c - 1) / 2) * .62, z: z - .3 + Math.floor(k / c) * .6, y: .14, hop: .8 }; }); }
  var ONE = G.mix({ g0: { vis: 1 }, l0: { vis: 1, tag: '2.7 kg', tagY: 1.7 }, l1: { vis: 1, tag: '4.9 kg', tagY: 1.7 } }, into(LOW, -2.6, .7, 3), into(HI, 2.5, .7, 3), { b: { tag: 'one question' } });
  KT3D.lab('grow-a-tree-3d', {
    set: 'trialgarden', view: { dist: 11.6, pitch: .6, y: .55, z: -.3 }, actors: t,
    scenes: [
      { tab: 'Two questions', start: ['Twelve plants, one guess', 'Without a question, we would guess the mean for each plant: 3.8 kg. We are wrong by more than 1 kg on average.'], steps: [
        { t: 'The best question', p: 'We try all columns and all thresholds. "More than 6 hours of sun?" separates best: on the left 2.7 kg on average, on the right 4.9.', do: ONE },
        { t: 'Ask again', p: 'In the sunny group we search again. The best question is now the feed: 4.3 kg without much of it, 5.5 kg with it.', do: G.mix({ g1: { vis: 1 }, l1: { x: 1.1, z: -1.0, sx: 1.05, sz: .95, tag: '4.3 kg' }, l2: { vis: 1, tag: '5.5 kg', tagY: 1.7 } }, into(H1, 1.1, -1.0, 2), into(H2, 3.7, -1.0, 2), { b: { tag: 'two questions', tone: 'green' } }) },
        { t: 'And on the left?', p: 'In the shade, more feed brings only a little. The tree finds by itself that feed only counts with enough sun. A line would have to be told.', do: { l0: { idle: 'glow' }, b: { tag: 'stop here' } } }
      ] },
      { tab: 'Too many questions', set: ONE, start: ['Why stop?', 'Each further question makes the error in training smaller.'], steps: [
        { t: 'Until everybody is alone', p: 'Ten more questions, and each plant has its own leaf. The training error is zero.', do: G.mix({ l0: { vis: 0 }, l1: { vis: 0 }, g0: { vis: 0 } }, G.set('p', 12, function (i) { return { x: -4.1 + (i % 6) * 1.64, z: i < 6 ? 1.9 : .3, y: 0, hop: .6, tag: KG[i].toFixed(1) }; }), { b: { tag: 'error 0.0 kg', tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: learned by heart', 'The tree now knows twelve plants, not the garden. For new plants, a leaf with only one case is a bad advisor. Limit the depth, or ask for at least 5 to 20 cases per leaf.', 0, 'Prune the tree'] }
      ] }
    ]
  });
  // five trees in the forest
  var f = {}, TX = [-3.8, -1.9, 0, 1.9, 3.8], SAY = [4.9, 3.6, 4.4, 5.2, 3.9], TT = ['moss', 'teal', 'mustard', 'lake', 'rose'];
  TX.forEach(function (x, i) { f['t' + i] = ['t_sprout', { x: x, z: -.9, s: 4, tint: 'green', info: ['Tree ' + (i + 1), 'It has seen its own sample of the rows and, at each question, only some of the columns.'] }]; f['c' + i] = ['t_card', { x: x, z: 1.15, y: .1, s: .8, tint: TT[i], vis: 0, tag: SAY[i].toFixed(1) + ' kg', tagY: .8 }]; f['n' + i] = ['t_tray', { x: x, z: -.9, sx: .9, sz: 1.0, tint: TT[i] }]; });
  f.q = ['t_bloom', { x: -3.6, z: 2.4, s: .7, tint: 'rose', tag: 'new plant', tagY: .95 }]; f.b = ['t_board', { x: 0, z: -3.9, s: 1, tag: 'five trees', tagY: 3.0 }];
  KT3D.lab('through-the-forest-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .55, y: .7, z: 0 }, actors: f,
    scenes: [
      { tab: 'Five opinions', start: ['Five different trees', 'Each tree grew from its own sample of the plants, and at each question it was only allowed to look at some of the columns.'], steps: [
        { t: 'Ask each one', p: 'The new plant walks through the forest. Each tree gives its own answer. They range from 3.6 to 5.2 kg.', do: G.mix({ q: { x: 0, z: 2.7, hop: .3 } }, G.set('c', 5, { vis: 1, hop: .6 })) },
        { t: 'The mean', p: 'Together they say 4.4 kg. One is too high, one too low: much of it cancels out. That is all the magic.', do: { b: { tag: 'mean: 4.4 kg', tone: 'green', idle: 'glow' }, q: { tag: '4.4 kg' } } },
        { t: 'The truth', p: 'In autumn it bears 4.5 kg. The forest is off by 0.1, the single trees by 0.5 on average.', do: { q: { tag: 'really 4.5 kg', idle: 'glow' } } }
      ] },
      { tab: 'Five copies', set: G.mix(G.set('n', 5, { tint: 'grey' }), { b: { tag: 'five equal trees' } }), start: ['No lots', 'Now all five trees see the same rows and the same columns.'], steps: [
        { t: 'Ask each one', p: 'Everybody says the same thing.', do: G.mix({ q: { x: 0, z: 2.7 } }, G.set('c', 5, { vis: 1, tag: '5.2 kg', tint: 'grey' })) },
        { t: 'The mean', p: 'The mean of five equal answers is the same answer.', do: { b: { tag: 'mean: 5.2 kg', tone: 'red', idle: 'shake' }, q: { tag: 'really 4.5 kg' } }, pop: ['red', 'Flow broken: an echo, not a vote', 'Averaging only helps if the trees make different mistakes. That is why each one gets different rows and columns.', 0, 'Draw lots again'] }
      ] }
    ]
  });
  // boosting on a curve
  var gb = ST.rng(2105), F = function (x) { return 4 + 1.8 * Math.sin(1.2 * x) + .25 * x; }, X1 = ST.seq(70, function (i) { return 10 * (i + gb.u()) / 70; }), Y1 = X1.map(function (x) { return F(x) + gb.n(0, .9); }), X2 = ST.seq(700, function (i) { return 10 * (i + .5) / 700; }), Y2 = X2.map(function (x) { return F(x) + gb.n(0, .9); });
  function split(idx, r) { var S = ST.sum(idx.map(function (i) { return r[i]; })), n = idx.length, c = 0, best = [-1]; for (var k = 0; k < n - 1; k++) { c += r[idx[k]]; var v = c * c / (k + 1) + (S - c) * (S - c) / (n - k - 1); if (v > best[0]) best = [v, k]; } return n < 2 ? null : [(X1[idx[best[1]]] + X1[idx[best[1] + 1]]) / 2, idx.slice(0, best[1] + 1), idx.slice(best[1] + 1)]; }
  function grow(idx, r, d) { var s = d ? split(idx, r) : null; if (!s) { var m = ST.mean(idx.map(function (i) { return r[i]; })); return function () { return m; }; } var a = grow(s[1], r, d - 1), b = grow(s[2], r, d - 1); return function (x) { return x <= s[0] ? a(x) : b(x); }; }
  var COUNT = [0, 1, 2, 3, 5, 10, 20, 40, 80, 150, 300, 600], MEM = {};
  function boost(rate) { if (MEM[rate]) return MEM[rate]; var m = ST.mean(Y1), p = Y1.map(function () { return m; }), q = Y2.map(function () { return m; }), all = ST.seq(70), out = [], rm = function (a, b) { return Math.sqrt(ST.mean(a.map(function (v, i) { return (v - b[i]) * (v - b[i]); }))); }; for (var n = 0; n <= 600; n++) { if (COUNT.indexOf(n) >= 0) out.push({ p: p.slice(), q: q.slice(), tr: rm(Y1, p), te: rm(Y2, q) }); var h = grow(all, Y1.map(function (v, i) { return v - p[i]; }), 2); p = p.map(function (v, i) { return v + rate * h(X1[i]); }); q = q.map(function (v, i) { return v + rate * h(X2[i]); }); } return MEM[rate] = out; }
  BENCH.dials('add-one-tree', {
    controls: [{ id: 'n', label: 'Number of trees', min: 0, max: 11, step: 1, value: 0, fmt: function (v) { return COUNT[v]; } }, { id: 'rate', label: 'Learning rate', options: [['0.1', '0.1'], ['0.5', '0.5'], ['1', '1.0']], value: '0.1' }],
    run: function (v) {
      var A = boost(+v.rate), q = A[v.n], best = Math.min.apply(null, A.map(function (z) { return z.te; })), near = q.te < best * 1.01, over = !near && A.slice(0, v.n).some(function (z) { return z.te < q.te - .01; });
      return { near: near, over: over, te: q.te, html: PLOT({ x: [0, 10], y: [0, 10], h: 280, xl: 'x', yl: 'y', label: 'Points and the sum of the trees' }, [{ dots: X1.map(function (x, i) { return [x, Y1[i]]; }), c: 'teal', r: 4 }, { line: ST.curve(F, 0, 10), c: 'grey', w: 2, dash: 1 }, { line: X2.map(function (x, i) { return [x, q.q[i]]; }), c: 'persimmon' }]) + '<p style="margin:6px 0">Dashed: the truth. Orange: the mean plus all trees so far.</p>' + PLOT({ x: [0, 11], y: [0, 2.2], h: 200, xl: 'number of trees', yl: 'error', xt: ST.seq(12), fx: function (i) { return COUNT[i]; }, label: 'Error by number of trees' }, [{ line: A.map(function (z, i) { return [i, z.tr]; }), c: 'teal' }, { line: A.map(function (z, i) { return [i, z.te]; }), c: 'persimmon' }, { v: v.n, c: 'plum', w: 2 }]),
        cards: [['error in training', q.tr.toFixed(2), 'teal'], ['error on new data', q.te.toFixed(2), near ? 'moss' : 'red'], ['the noise', '0.90', 'grey']], say: v.n === 0 ? 'Without a tree there is only the mean.' : near ? 'Stop here. More trees only learn the noise.' : over ? '<b>Too many:</b> the training error keeps falling, the other one has turned round.' : 'Each tree has learned what was still wrong. Keep going.', tone: near ? 'good' : over ? 'bad' : '' };
    },
    goals: [['Learning rate 0.1: stop at the right moment.', function (v, r) { return v.rate === '0.1' && r.near; }], ['Go too far on purpose. Which error goes up?', function (v, r) { return r.over && v.n >= 9; }], ['Learning rate 1.0: how many trees until the best point? Is it as good?', function (v, r) { return v.rate === '1' && r.near; }]],
    tries: ST.seq(12, function (i) { return { rate: '0.1', n: i }; }).concat(ST.seq(12, function (i) { return { rate: '1', n: i }; }))
  });
})();
