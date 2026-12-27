/* Chapter 24: groups and patterns. */
(function () {
  'use strict';
  var G = GREENHOUSE, COL = ['teal', 'persimmon', 'plum', 'mustard', 'lake', 'rose', 'moss', 'red'];
  // who is like Mia?
  var P = { Mia: [6, 900, .1], Jon: [5, 1500, .15], Lea: [1, 930, .95], Kim: [5.5, 1150, .8] }, SD = [1.8, 630, .3];
  BENCH.dials('measure-two-customers', {
    controls: [{ id: 'z', label: 'Scale', options: [['raw', 'as it is'], ['sd', 'scaled']], value: 'raw' }, { id: 'v', label: 'Weight of the visits', min: 0, max: 5, step: 1, value: 1 }, { id: 'o', label: 'Weight of online', min: 0, max: 5, step: 1, value: 1 }, { id: 's', label: 'Weight of the money', min: 0, max: 5, step: 1, value: 1 }],
    run: function (v) {
      var w = [v.v, v.s, v.o], N = ['visits', 'money', 'online'], out = ['Jon', 'Lea', 'Kim'].map(function (n) { var part = P[n].map(function (x, i) { var d = (x - P.Mia[i]) / (v.z === 'sd' ? SD[i] : 1); return w[i] * d * d; }), t = ST.sum(part); return { n: n, d: Math.sqrt(t), part: part.map(function (q) { return t ? q / t : 0; }) }; }).sort(function (a, b) { return a.d - b.d; }), max = out[2].d || 1;
      return { first: out[0].n, tie: Math.abs(out[0].d - out[1].d) < 1e-9, html: '<div style="display:grid;gap:10px">' + out.map(function (q) { return '<div style="display:grid;grid-template-columns:44px 1fr 56px;gap:8px;align-items:center"><b>' + q.n + '</b><span style="height:22px;border-radius:8px;background:#e6d3ab;display:flex;overflow:hidden">' + q.part.map(function (x, i) { return '<span title="' + N[i] + '" style="height:22px;width:' + (100 * x * q.d / max) + '%;background:' + ['#146b66', '#a87a10', '#5c3559'][i] + '"></span>'; }).join('') + '</span><b style="text-align:right">' + (q.d >= 100 ? Math.round(q.d) : q.d.toFixed(2)) + '</b></div>'; }).join('') + '</div><p style="margin:8px 0 0">The distance from Mia. Green: from the visits. Yellow: from the money. Purple: from online.</p>',
        table: { head: ['', 'visits', 'a year', 'online'], rows: Object.keys(P).map(function (n) { return [n, P[n][0], '$' + P[n][1], Math.round(100 * P[n][2]) + '%']; }) },
        cards: [['most like Mia', out[0].n, 'teal']], say: v.z === 'raw' ? 'Only yellow: the dollars have the largest numbers, so they decide alone.' : 'Now all three columns count. The weights say what is important to <b>you</b>.', tone: v.z === 'raw' ? 'bad' : '' };
    },
    goals: [['Scale the columns. Who is most like Mia now?', function (v) { return v.z === 'sd' && v.v === 1 && v.o === 1 && v.s === 1; }], ['Make Kim the most similar one.', function (v, r) { return r.first === 'Kim' && !r.tie; }], ['Scaled, and Lea is in first place: what do you have to believe for this?', function (v, r) { return v.z === 'sd' && r.first === 'Lea' && !r.tie; }]],
    tries: (function () { var o = [{ z: 'sd' }]; [0, 1, 2, 5].forEach(function (a) { [0, 1, 5].forEach(function (b) { [0, 1, 5].forEach(function (c) { o.push({ z: 'sd', v: a, o: b, s: c }); }); }); }); return o; })()
  });
  // k-means with garden stakes
  var PT = [[-3.6, .3], [-3.0, 1.2], [-2.6, .1], [-3.3, -.7], [-2.2, .9], [-2.4, -.6], [2.3, 1.7], [3.0, 1.1], [3.6, 1.8], [2.6, .6], [3.5, .5], [1.9, 1.1], [.6, -1.9], [1.3, -1.3], [1.9, -2.1], [.9, -1.0], [1.5, -2.6], [2.2, -1.4]], T3 = ['rose', 'lake', 'mustard'], a = {};
  function near(C) { return PT.map(function (p) { var b = 0; C.forEach(function (c, k) { var d = function (q) { return (q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1]); }; if (d(c) < d(C[b])) b = k; }); return b; }); }
  function move(C, g) { return C.map(function (c, k) { var L = PT.filter(function (p, i) { return g[i] === k; }); return L.length ? [ST.mean(L.map(function (p) { return p[0]; })), ST.mean(L.map(function (p) { return p[1]; }))] : c; }); }
  PT.forEach(function (p, i) { a['p' + i] = ['t_bloom', { x: p[0], z: p[1], s: .55, tint: 'cream', info: ['Plant ' + (i + 1), 'Its place stands for two columns.'] }]; });
  T3.forEach(function (t, k) { a['s' + k] = ['t_flag', { x: -1.2 + k * 1.2, z: 2.8, s: 1.1, tint: t, tag: 'stake ' + (k + 1), tagY: 2.0, info: ['Stake ' + (k + 1), 'The centre of a group.'] }]; });
  a.b = ['t_board', { x: 0, z: -3.9, s: 1, tag: '18 plants, 3 stakes', tagY: 3.0 }];
  function stakes(C) { var o = {}; C.forEach(function (c, k) { o['s' + k] = { x: c[0], z: c[1], hop: .8 }; }); return o; }
  function paint(g) { var o = {}; g.forEach(function (k, i) { o['p' + i] = { tint: T3[k], hop: .2 }; }); return o; }
  function inertia(C, g) { return ST.sum(PT.map(function (p, i) { var c = C[g[i]]; return (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]); })).toFixed(0); }
  var C0 = [[-1.4, 1.9], [-.8, -.6], [.6, .9]], g0 = near(C0), C1 = move(C0, g0), g1 = near(C1), C2 = move(C1, g1), g2 = near(C2), Cn = C2, gn = g2; for (var it = 0; it < 9; it++) { Cn = move(Cn, gn); gn = near(Cn); }
  var B0 = [[-3.3, 1.0], [-2.6, -.9], [2.4, -.3]], Bn = B0, bn = near(B0); for (it = 0; it < 12; it++) { Bn = move(Bn, bn); bn = near(Bn); }
  KT3D.lab('garden-stakes-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .68, y: .35, z: 0 }, actors: a,
    scenes: [
      { tab: 'Assign and move', start: ['Eighteen plants', 'You can see three groups. The computer can\'t. It has three stakes and two rules.'], steps: [
        { t: 'Put the stakes anywhere', p: 'Three places at random. They are all wrong, and that doesn\'t matter.', do: G.mix(stakes(C0), { b: { tag: 'random start' } }) },
        { t: 'Assign', p: 'Each plant takes the colour of the nearest stake. The sum of the squared distances is ' + inertia(C0, g0) + '.', do: G.mix(paint(g0), { b: { tag: 'sum: ' + inertia(C0, g0) } }) },
        { t: 'Move', p: 'Each stake goes to the middle of its plants. Sum: ' + inertia(C1, g1) + '.', do: G.mix(stakes(C1), paint(g1), { b: { tag: 'sum: ' + inertia(C1, g1) } }) },
        { t: 'Again', p: 'Assign, move, assign, move. Sum: ' + inertia(C2, g2) + '.', do: G.mix(stakes(C2), paint(g2), { b: { tag: 'sum: ' + inertia(C2, g2) } }) },
        { t: 'Until nobody moves', p: 'Now no plant changes its colour any more. Sum: ' + inertia(Cn, gn) + '. Finished.', do: G.mix(stakes(Cn), paint(gn), { b: { tag: 'finished: ' + inertia(Cn, gn), tone: 'green' } }) }
      ] },
      { tab: 'A bad start', start: ['Unlucky', 'The same plants, but two stakes happen to land in the same group.'], steps: [
        { t: 'Start', p: 'Two stakes on the left, one on the right.', do: G.mix(stakes(B0), paint(near(B0)), { b: { tag: 'random start' } }) },
        { t: 'Assign and move', p: 'Again and again, until nobody moves. The sum stays at ' + inertia(Bn, bn) + ' instead of ' + inertia(Cn, gn) + '.', do: G.mix(stakes(Bn), paint(bn), { b: { tag: 'finished: ' + inertia(Bn, bn), tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: stuck in a bad place', 'One group was cut in two, and two others were thrown together. The method can\'t see this. That is why you start ten times (n_init=10) and keep the smallest sum.', 0, 'Start again'] }
      ] }
    ]
  });
  // three shapes, three methods
  var SH = (function () {
    var g = ST.rng(2403), o = { blobs: [], rings: [], noise: [] };
    [[2.6, 2.6], [7.2, 3], [5, 7.4]].forEach(function (c) { for (var i = 0; i < 32; i++) o.blobs.push([c[0] + g.n(0, .75), c[1] + g.n(0, .75)]); });
    for (var i = 0; i < 100; i++) { var r = i < 36 ? 1.1 : 3.9, w = (i < 36 ? i / 36 : (i - 36) / 64) * 2 * Math.PI; o.rings.push([5 + r * Math.cos(w) + g.n(0, .14), 5 + r * Math.sin(w) + g.n(0, .14)]); }
    for (i = 0; i < 36; i++) o.noise.push([2.8 + g.n(0, .42), 5.4 + g.n(0, .42)]); for (i = 0; i < 36; i++) o.noise.push([7.3 + g.n(0, .42), 4.6 + g.n(0, .42)]); for (i = 0; i < 18; i++) o.noise.push([g.u() * 10, g.u() * 10]);
    return o;
  })(), KK = { blobs: 3, rings: 2, noise: 2 }, D2 = function (p, q) { return (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); };
  function km(X, k) { var best = null; for (var s = 0; s < 8; s++) { var g = ST.rng(s + 5), C = ST.seq(k, function () { return X[g.i(X.length)]; }), L; for (var t = 0; t < 30; t++) { L = X.map(function (p) { var b = 0; for (var j = 1; j < k; j++) if (D2(p, C[j]) < D2(p, C[b])) b = j; return b; }); C = C.map(function (c, j) { var q = X.filter(function (p, i) { return L[i] === j; }); return q.length ? [ST.mean(q.map(function (p) { return p[0]; })), ST.mean(q.map(function (p) { return p[1]; }))] : c; }); } var e = ST.sum(X.map(function (p, i) { return D2(p, C[L[i]]); })); if (!best || e < best[0]) best = [e, L]; } return best[1]; }
  function ward(X, k) { var S = X.map(function (p, i) { return { n: 1, c: p, m: [i] }; }); while (S.length > k) { var b = [1e9]; for (var i = 0; i < S.length; i++) for (var j = i + 1; j < S.length; j++) { var d = D2(S[i].c, S[j].c) * S[i].n * S[j].n / (S[i].n + S[j].n); if (d < b[0]) b = [d, i, j]; } var p = S[b[1]], q = S[b[2]], n = p.n + q.n; S[b[1]] = { n: n, c: [(p.c[0] * p.n + q.c[0] * q.n) / n, (p.c[1] * p.n + q.c[1] * q.n) / n], m: p.m.concat(q.m) }; S.splice(b[2], 1); } var L = []; S.forEach(function (s, k) { s.m.forEach(function (i) { L[i] = k; }); }); return L; }
  function dens(X) { var N = X.map(function (p) { return X.map(function (q, j) { return D2(p, q) < .72 ? j : -1; }).filter(function (j) { return j >= 0; }); }), L = X.map(function () { return -1; }), c = 0; X.forEach(function (p, i) { if (L[i] >= 0 || N[i].length < 5) return; var Q = [i]; L[i] = c; while (Q.length) { var u = Q.pop(); if (N[u].length < 5) continue; N[u].forEach(function (j) { if (L[j] < 0) { L[j] = c; Q.push(j); } }); } c++; }); return L; }
  var MEM = {}, FIT = { 'blobs/kmeans': 1, 'blobs/ward': 1, 'blobs/density': 1, 'rings/density': 1, 'noise/density': 1 };
  BENCH.dials('three-shapes', {
    controls: [{ id: 'd', label: 'The data', options: [['blobs', 'three clouds'], ['rings', 'two rings'], ['noise', 'two crowds and stragglers']], value: 'rings' }, { id: 'm', label: 'The method', options: [['kmeans', 'k-means'], ['ward', 'hierarchical'], ['density', 'density']], value: 'kmeans' }],
    run: function (v) {
      var X = SH[v.d], key = v.d + '/' + v.m, L = MEM[key] || (MEM[key] = v.m === 'kmeans' ? km(X, KK[v.d]) : v.m === 'ward' ? ward(X, KK[v.d]) : dens(X)), n = Math.max.apply(null, L) + 1, out = L.filter(function (k) { return k < 0; }).length, ok = !!FIT[key];
      return { ok: ok, html: PLOT({ x: [0, 10], y: [0, 10], w: 460, h: 400, xt: 0, yt: 0, min: 260, max: 520, label: 'Points coloured by group' }, [{ dots: X.map(function (p, i) { return [p[0], p[1], 5.5, L[i] < 0 ? 'grey' : COL[L[i] % 8]]; }), o: .85 }]),
        cards: [['groups', n, 'teal'], ['belongs nowhere', out, 'grey']], say: ok ? (v.d === 'noise' ? 'The grey ones belong to nobody. Only this method can say so.' : v.d === 'rings' ? 'It follows the crowd, whatever its shape.' : 'With round clouds, everybody can do it.') : v.d === 'rings' ? 'Cut in the middle: this method only knows compact groups next to each other.' : 'Every straggler has to join a group, and pulls its centre along.', tone: ok ? 'good' : 'bad' };
    },
    goals: [['Three clouds: does the choice matter?', function (v) { return v.d === 'blobs'; }], ['Find the method that separates the two rings.', function (v, r) { return v.d === 'rings' && r.ok; }], ['Let the stragglers belong to nobody.', function (v, r) { return v.d === 'noise' && r.ok; }]],
    tries: [{ d: 'blobs' }, { d: 'rings', m: 'density' }, { d: 'noise', m: 'density' }]
  });
  // the shadow on the wall
  var c = {}, gs = ST.rng(2405), CL = ST.seq(16, function (i) { var t = -1 + 2 * i / 15; return [t * 2.1, 1.35 + t * .55 + gs.n(0, .1), gs.n(0, .16), Math.floor(i / 5.34)]; });
  function turn(deg) { var w = deg * Math.PI / 180, o = {}; CL.forEach(function (p, i) { var x = p[0] * Math.cos(w) - p[2] * Math.sin(w), z = p[0] * Math.sin(w) + p[2] * Math.cos(w); o['b' + i] = { x: x, y: p[1], z: .9 + z }; o['s' + i] = { x: x, y: p[1] + .75, z: -2.12 }; }); return o; }
  var T0 = turn(120);
  c.w = ['t_easel', { x: 0, z: -2.5, s: 1, vis: 0 }]; c.wall = ['t_block', { x: 0, y: 0, z: -2.5, sx: 7.6, sy: 6.2, sz: .16, tint: 'cream', info: ['The wall', 'Here you see the shadow: two dimensions instead of three.'] }];
  CL.forEach(function (p, i) { c['b' + i] = ['t_ball', Object.assign({ s: .3, tint: T3[p[3]], info: ['Plant ' + (i + 1), 'Three measurements: length, height, depth.'] }, T0['b' + i])]; c['s' + i] = ['t_ball', Object.assign({ s: .2, tint: 'dark' }, T0['s' + i])]; });
  c.b = ['t_mark', { x: -3.6, z: 2.5, s: .75, tint: 'teal', tag: 'width of the shadow: 0.8' }];
  function width(d) { var x = CL.map(function (p) { var w = d * Math.PI / 180; return p[0] * Math.cos(w) - p[2] * Math.sin(w); }); return (Math.max.apply(null, x) - Math.min.apply(null, x)).toFixed(1); }
  c.b[1].tag = 'shadow: ' + width(120) + ' wide';
  KT3D.lab('shadow-3d', {
    set: 'trialgarden', view: { dist: 11, pitch: .3, y: 1.3, z: -.2 }, actors: c,
    scenes: [
      { tab: 'Turn it', start: ['Sixteen plants in the air', 'Each ball is a plant with three measurements. The three colours are three varieties. On the wall behind them: the shadow.'], steps: [
        { t: 'From this side', p: 'The shadow is a narrow stripe. All the varieties lie on top of each other. You see almost nothing.', do: G.mix(turn(80), { b: { tag: 'shadow: ' + width(80) + ' wide' } }) },
        { t: 'Turn', p: 'Turn the cloud a bit further, and the shadow gets wider.', do: G.mix(turn(40), { b: { tag: 'shadow: ' + width(40) + ' wide' } }) },
        { t: 'The widest shadow', p: 'Here it is at its widest: the varieties are next to each other. This direction is the <b>first principal component</b>.', do: G.mix(turn(0), { b: { tag: 'shadow: ' + width(0) + ' wide', tint: 'moss' } }) }
      ] },
      { tab: 'Forgot to scale', set: G.mix(turn(0), { b: { tag: 'shadow: ' + width(0) + ' wide' } }), start: ['A question of units', 'Now somebody enters the depth in millimetres instead of metres.'], steps: [
        { t: 'Stretched', p: 'The cloud is pulled apart in depth. PCA looks for the largest variance and turns towards it.', do: (function () { var o = {}; CL.forEach(function (p, i) { var z = p[2] * 9; o['b' + i] = { z: .9 + Math.max(-2, Math.min(2.2, z)), y: p[1], x: p[0] }; o['s' + i] = { x: z * 1.3, y: p[1] + .75, z: -2.12 }; }); o.b = { tag: 'PC1 = only depth', tint: 'red' }; return o; })(), pop: ['red', 'Flow broken: the unit decides', 'The shadow is wide, but the colours are mixed up: it only shows the noise of one column with large numbers. Scale all columns first.', 0, 'Scale and turn again'] }
      ] }
    ]
  });
  // t-SNE, small, in the page
  function tsne(X, perp, seed) {
    var n = X.length, D = X.map(function (p) { return X.map(function (q) { var s = 0; for (var k = 0; k < p.length; k++) s += (p[k] - q[k]) * (p[k] - q[k]); return s; }); }), P = ST.seq(n, function () { return new Float64Array(n); }), H = Math.log(perp), i, j, t;
    for (i = 0; i < n; i++) { var lo = 0, hi = Infinity, b = 1, row; for (t = 0; t < 40; t++) { var s = 0, e = 0; row = D[i].map(function (d, j) { return j === i ? 0 : Math.exp(-d * b); }); s = ST.sum(row) || 1e-12; for (j = 0; j < n; j++) if (row[j] > 1e-12) { row[j] /= s; e -= row[j] * Math.log(row[j]); } else row[j] = 0; if (Math.abs(e - H) < 1e-4) break; if (e > H) { lo = b; b = hi === Infinity ? b * 2 : (b + hi) / 2; } else { hi = b; b = (b + lo) / 2; } } for (j = 0; j < n; j++) P[i][j] = row[j]; }
    var g = ST.rng(seed), Y = ST.seq(n, function () { return [g.n(0, .01), g.n(0, .01)]; }), V = ST.seq(n, function () { return [0, 0]; }), Q = new Float64Array(n * n), sym = function (i, j) { return Math.max(1e-12, (P[i][j] + P[j][i]) / (2 * n)); }, S = ST.seq(n, function (i) { return ST.seq(n, function (j) { return sym(i, j); }); });
    for (t = 0; t < 420; t++) { var z = 0, ex = t < 100 ? 6 : 1; for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { var q = 1 / (1 + D2(Y[i], Y[j])); Q[i * n + j] = Q[j * n + i] = q; z += 2 * q; } for (i = 0; i < n; i++) { var gx = 0, gy = 0; for (j = 0; j < n; j++) if (j !== i) { var u = Q[i * n + j], f = (ex * S[i][j] - u / z) * u; gx += f * (Y[i][0] - Y[j][0]); gy += f * (Y[i][1] - Y[j][1]); } var m = t < 100 ? .5 : .8; V[i][0] = m * V[i][0] - 40 * gx; V[i][1] = m * V[i][1] - 40 * gy; } for (i = 0; i < n; i++) { Y[i][0] += V[i][0]; Y[i][1] += V[i][1]; } }
    return Y;
  }
  var WORLD = (function () { var g = ST.rng(2406), mk = function (L) { var o = []; L.forEach(function (c, k) { for (var i = 0; i < c[3]; i++) o.push([c[0] + g.n(0, c[2]), c[1] + g.n(0, c[2]), k]); }); return o; }; return { size: mk([[-6, 0, .35, 35], [6, 0, 2.2, 35]]), dist: mk([[-7, 0, .7, 26], [-3.5, 0, .7, 26], [8, 0, .7, 26]]), noise: mk([[0, 0, 3, 80]]) }; })(), TM = {};
  function sq(Y, c, L) { var m = Math.max.apply(null, Y.map(function (p) { return Math.max(Math.abs(p[0]), Math.abs(p[1])); })) * 1.08; return PLOT({ x: [-m, m], y: [-m, m], w: 330, h: 330, xt: 0, yt: 0, top: 6, min: 220, max: 380, label: L }, [{ dots: Y.map(function (p, i) { return [p[0], p[1], 5, COL[c[i]]]; }), o: .8 }]); }
  BENCH.dials('misleading-map', {
    controls: [{ id: 'd', label: 'The truth', options: [['size', 'a tight and a loose group'], ['dist', 'two near, one far away'], ['noise', 'one cloud, no groups']], value: 'dist' }, { id: 'p', label: 'Perplexity', options: [['3', '3'], ['12', '12'], ['25', '25']], value: '25' }],
    run: function (v) {
      var X = WORLD[v.d], k = v.d + v.p, Y = TM[k] || (TM[k] = tsne(X, +v.p, 7)), c = X.map(function (p) { return p[2]; }), cen = function (A, g) { var q = A.filter(function (p, i) { return c[i] === g; }); return [ST.mean(q.map(function (p) { return p[0]; })), ST.mean(q.map(function (p) { return p[1]; }))]; }, sp = function (A, g) { var m = cen(A, g); return ST.mean(A.filter(function (p, i) { return c[i] === g; }).map(function (p) { return Math.sqrt(D2(p, m)); })); }, r = function (A) { return v.d === 'size' ? sp(A, 1) / sp(A, 0) : v.d === 'dist' ? Math.sqrt(D2(cen(A, 0), cen(A, 2)) / D2(cen(A, 0), cen(A, 1))) : 0; };
      var name = v.d === 'size' ? 'loose / tight' : 'far / near', say = v.d === 'size' ? 'In truth, one group is much looser. On the map, both are blown up to a similar size.' : v.d === 'dist' ? 'The third group is over four times as far away. On the map, only about half of this is left.' : v.p === '3' ? 'There are <b>no</b> groups here! And yet you see little islands. That is what a small perplexity does to noise.' : 'One cloud stays one cloud. With a perplexity of 3 it looks quite different.';
      return { html: '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px"><div><b>The truth</b>' + sq(X, c, 'The original points') + '</div><div><b>The map (t-SNE)</b>' + sq(Y, c, 'The map') + '</div></div>', cards: v.d === 'noise' ? [['true groups', '0', 'grey']] : [[name + ', truth', r(X).toFixed(1) + ' ×', 'teal'], [name + ', map', r(Y).toFixed(1) + ' ×', 'persimmon']], say: say, tone: v.d === 'noise' && v.p !== '3' ? '' : 'bad' };
    },
    goals: [['See what happens to a tight and a loose group.', function (v) { return v.d === 'size'; }], ['Make islands out of pure noise.', function (v) { return v.d === 'noise' && v.p === '3'; }], ['Look at the same noise with a perplexity of 25.', function (v) { return v.d === 'noise' && v.p === '25'; }]],
    tries: [{ d: 'size' }, { d: 'noise', p: '3' }, { d: 'noise' }]
  });
})();
