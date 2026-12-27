/* Chapter 10: distributions. */
(function () {
  'use strict';
  var G = GREENHOUSE, CL = ['up to 62', '63-65', '66-68', '69-71', '72-74', '75-77', '78 or more'], N1 = [1, 3, 5, 6, 5, 3, 1], N2 = [5, 3, 3, 2, 3, 3, 5], CX = function (c) { return -4.5 + c * 1.5; };
  var order = [3, 4, 2, 5, 3, 1, 4, 3, 2, 0, 4, 3, 2, 5, 3, 1, 4, 2, 6, 3, 2, 4, 1, 5], a = {}, cnt = [0, 0, 0, 0, 0, 0, 0], pos1 = order.map(function (c) { return [CX(c), cnt[c]++]; }), cols2 = [], pos2 = [];
  N2.forEach(function (n, c) { for (var i = 0; i < n; i++) cols2.push([CX(c), i]); }); pos2 = cols2;
  CL.forEach(function (t, c) { a['m' + c] = ['t_mark', { x: CX(c), z: 2.2, s: 0.7, tint: c === 3 ? 'moss' : 'lake', tag: t }]; });
  for (var i = 0; i < 24; i++) a['t' + i] = ['t_block', { x: 5.6, z: -2.2, y: 0.05, s: 0.72, sx: 1.25, tint: ['teal', 'moss', 'persimmon', 'mustard', 'plum', 'lake'][i % 6], vis: 0, info: ['One tray', '100 seeds. The number of plants decides which stack it goes to.'] }];
  a.bot = ['bot', { x: -5.4, z: -1.9, s: 0.7, ry: 0.5, tag: 'Juno' }];
  function put(P, from, to, tint) { var o = {}; for (var i = from; i < to; i++) { o['t' + i] = { x: P[i][0], z: 0.1, y: 0.05 + P[i][1] * 0.43, vis: 1, hop: 0.6 }; if (tint) o['t' + i].tint = tint; } return o; }
  KT3D.lab('trays-hundred-3d', {
    set: 'seedlab', view: { dist: 11.6, pitch: 0.5, y: 1.0, z: -0.3 }, actors: a,
    scenes: [
      { tab: 'Trays of a hundred', start: ['100 seeds in each tray', 'Each seed comes up with 70%. Juno counts the plants and puts each tray on the stack where it belongs.'], steps: [
        { t: 'The first tray: 70', p: 'Exactly as expected. This happens in only 9 of 100 trays.', do: put(pos1, 0, 1) },
        { t: 'Five more', p: '73, 66, 76, 69 and 64. Nobody did anything wrong. This is ordinary chance.', do: put(pos1, 1, 6) },
        { t: 'All 24 trays', p: 'A hill builds up around 70. The further away, the fewer trays.', do: put(pos1, 6, 24) },
        { t: 'What is still normal?', p: 'About 95 of 100 trays lie between 61 and 79. A tray with 64 plants isn\'t a reason to complain.', do: { m3: { idle: 'glow', tag: '70 ± 9' }, m0: { tag: 'rare', tone: 'red' }, m6: { tag: 'rare', tone: 'red' } } }
      ] },
      { tab: 'A shared fate', start: ['Now the trays differ', 'On average, 70% again. But some trays stood by the cold window, others over the heating.'], steps: [
        { t: 'All 24 trays', p: 'In a cold tray nearly all seeds do badly together, in a warm one nearly all do well.', do: put(pos2, 0, 24, 'clay') },
        { t: 'Calculated with the formula', p: 'The binomial formula says: "Up to 62 plants? Only 1 tray in 20." There are five of 24.', do: { m0: { tag: '5 of 24!', tone: 'red', idle: 'shake' }, m6: { tag: '5 of 24!', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: not independent', 'Seeds in one tray share their fate. The average is right, but the scatter is far larger. Every "95% range" from the formula is too narrow.', 0, 'Back to independent seeds'] }
      ] }
    ]
  });
  // pegs and balls: 4 rows of pegs, 5 bins
  var f = {}, B = [1, 4, 6, 4, 1], BW = [3, 5, 2, 4, 2], BX = function (b) { return -2.8 + b * 1.4; }, at1 = [], at2 = [];
  for (var r = 0; r < 4; r++) for (var p = 0; p <= r; p++) f['p' + r + p] = ['t_dot', { x: (p - r / 2) * 1.4, z: -2.9 + r * 0.85, y: -0.15, s: 1.0, tint: 'plum' }];
  B.forEach(function (n, b) { for (var k = 0; k < n; k++) at1.push([BX(b), k]); f['b' + b] = ['t_step', { x: BX(b), z: 1.1, y: 0.03, sx: 0.85, sz: 1, sy: 0.5, tint: 'oak' }]; f['l' + b] = ['t_mark', { x: BX(b), z: 2.6, s: 0.6, tint: 'lake', tag: b + ' × right' }]; }); BW.forEach(function (n, b) { for (var k = 0; k < n; k++) at2.push([BX(b), k]); });
  var ordr = [6, 1, 11, 2, 7, 0, 12, 8, 3, 13, 9, 4, 15, 10, 14, 5]; at1 = ordr.map(function (k) { return at1[k]; });
  for (var q = 0; q < 16; q++) f['o' + q] = ['t_ball', { x: 0, z: -3.6, y: 0.4, s: 0.8, tint: ['persimmon', 'teal', 'mustard', 'rose'][q % 4], vis: q ? 0 : 1, info: ['A ball', 'At each peg it goes left or right with the same chance.'] }];
  function drop(P, from, to, tint) { var o = {}; for (var i = from; i < to; i++) { o['o' + i] = { x: P[i][0], z: 1.1, y: 0.35 + P[i][1] * 0.4, vis: 1, hop: 0.7 }; if (tint) o['o' + i].tint = tint; } return o; }
  KT3D.lab('falling-balls-3d', {
    set: 'seedlab', view: { dist: 11.4, pitch: 0.62, y: 0.7, z: -0.4 }, actors: f,
    scenes: [
      { tab: 'Only chance', start: ['Four rows of pegs', 'At each peg the ball goes left or right, half and half. At the end it lands in one of five boxes: how many times did it go right?'], steps: [
        { t: 'Right', p: 'The first peg sends it to the right.', do: { o0: { x: 0.7, z: -2.3, hop: 0.3 } } },
        { t: 'Left, right, left', p: 'Then left, right, left. Twice to the right, so it lies in the middle.', do: { o0: { x: 0, z: 1.1, y: 0.35, hop: 0.6 } } },
        { t: 'Seven more', p: 'Two or three ways lead to the boxes in the middle, but only one to the outermost.', do: drop(at1, 1, 8) },
        { t: 'All 16 balls', p: '1, 4, 6, 4, 1. There are six ways to go right twice, and only one to go right four times. The more rows, the more it looks like a <b>bell</b>.', do: drop(at1, 8, 16) }
      ] },
      { tab: 'With wind', start: ['A gust from the side', 'Now somebody opens the window from time to time.'], steps: [
        { t: 'Some balls are blown away', p: 'When the window is open, the wind pushes a ball to the right <b>at every peg</b>.', do: drop(at2, 0, 16, 'lake') },
        { t: 'Where is the bell?', p: 'One shared influence is stronger than many small ones.', do: { b0: { tint: 'red' }, b1: { tint: 'red', idle: 'shake' }, b3: { tint: 'red', idle: 'shake' }, b4: { tint: 'red' } }, pop: ['red', 'Flow broken: a shared push', 'The bell needs many small influences that don\'t know of each other. If one of them pushes at every step, you get two humps or a long tail.', 0, 'Close the window'] }
      ] }
    ]
  });
  function pois(k, m) { return Math.exp(k * Math.log(m) - m - ST.lgamma(k + 1)); }
  function rp(g, m) { var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= g.u(); } while (p > L); return k - 1; }
  BENCH.dials('orders-per-hour', {
    controls: [{ id: 'm', label: 'Orders per hour, on average', min: 2, max: 20, step: 1, value: 6 }, { id: 'k', label: 'How do they come?', options: [['one', 'each on their own'], ['grp', 'in groups of 1 to 5'], ['rush', 'calm hours and rush hours']], value: 'grp' }],
    run: function (v) {
      var g = ST.rng(77), x = ST.seq(600, function () { if (v.k === 'one') return rp(g, v.m); if (v.k === 'rush') return rp(g, g.u() < .25 ? v.m * 2.5 : v.m * .5); var n = rp(g, v.m / 3), s = 0; while (n--) s += 1 + g.i(5); return s; }), hi = Math.max(18, Math.ceil(v.m * 3)), m = ST.mean(x), va = Math.pow(ST.sd(x), 2), H = ST.hist(x, -.5, hi + .5, hi + 1), P = ST.seq(hi + 1, function (k) { return [k, 600 * pois(k, m)]; }), top = Math.max.apply(null, H.map(function (b) { return b[2]; }).concat(P.map(function (p) { return p[1]; })));
      return { ratio: va / m, html: PLOT({ x: [-.7, hi + .7], y: [0, top * 1.1], xl: 'orders in one hour', yl: 'hours', h: 270, label: 'Orders per hour' }, [{ bars: H, c: 'teal', o: .75 }, { line: P, c: 'persimmon', w: 2.5 }, { dots: P, c: 'persimmon', r: 3.5, o: 1 }]), cards: [['mean', m.toFixed(1), 'teal'], ['variance', va.toFixed(1), 'lake'], ['variance ÷ mean', (va / m).toFixed(1), va / m < 1.3 ? 'moss' : 'red']],
        say: va / m < 1.3 ? '<b>Poisson fits.</b> The orange points (Poisson) lie on the tops of the bars, and the ratio is close to 1.' : 'The orange points (Poisson with the same mean) don\'t fit: there are more empty hours and more very full ones. <b>Overdispersion.</b>', tone: va / m < 1.3 ? 'good' : 'bad' };
    },
    goals: [['Make the Poisson points fit the bars.', function (v, r) { return r.ratio < 1.3; }], ['Bring variance ÷ mean above 8.', function (v, r) { return r.ratio > 8; }]], tries: [{ k: 'one' }, { k: 'rush', m: 20 }]
  });
  BENCH.dials('move-average', {
    controls: [{ id: 'n', label: 'Large customers, of 100', min: 0, max: 10, step: 1, value: 0 }, { id: 's', label: 'Each of them spends', options: [[200, '$200'], [1000, '$1,000'], [5000, '$5,000']], value: 1000 }],
    run: function (v) {
      var g = ST.rng(12), x = ST.seq(100, function (i) { return i < v.n ? v.s * (.85 + .3 * g.u()) : Math.exp(3.3 + .5 * g.n()); }), L = function (t) { return Math.log(t) / Math.LN10; }, m = ST.mean(x), md = ST.q(x, .5), top = v.n ? ST.sum(x.slice(0, v.n)) / ST.sum(x) : 0, y = {}, D = x.map(function (t) { var k = Math.round(L(t) * 22); y[k] = (y[k] || 0) + 1; return [k / 22, y[k]]; });
      return { m: m, md: md, top: top, html: PLOT({ x: [.7, 4.2], y: [0, Math.max.apply(null, D.map(function (d) { return d[1]; })) + 5], yt: 0, xt: [1, 2, 3, 4], fx: function (t) { return '$' + Math.pow(10, t).toLocaleString('en-US'); }, xl: 'spent per year (each step: ten times as much)', h: 270, label: '100 customers' }, [{ dots: D, c: 'lake', r: 5, o: .6 }, { v: L(md), c: 'moss', t: 'median $' + Math.round(md) }, { v: L(m), c: 'red', t: 'mean $' + Math.round(m), at: 1 }]),
        cards: [['mean', '$' + Math.round(m), 'red'], ['median', '$' + Math.round(md), 'moss'], ['below the mean', x.filter(function (t) { return t < m; }).length + ' of 100', 'plum'], ['share of the large ones', Math.round(top * 100) + '%', 'mustard']],
        say: v.n === 0 ? 'Without giants, mean and median lie close together.' : m > 3 * md ? '<b>The mean describes nobody any more.</b> Most customers spend about $' + Math.round(md) + ', the large ones about $' + v.s.toLocaleString('en-US') + '. Between them, where the mean is, there is hardly anyone.' : 'The mean moves away. The median hardly notices.', tone: m > 3 * md ? 'bad' : '' };
    },
    goals: [['With a single customer, more than double the mean.', function (v, r) { return v.n === 1 && r.m > 60; }], ['Let less than 5% of the customers bring more than 80% of the money.', function (v, r) { return v.n < 5 && r.top > .8; }]], tries: [{ n: 1, s: 5000 }, { n: 4, s: 5000 }]
  });
  var DI = { dice: function (g) { return 1 + g.i(6); }, exp: function (g) { return 20 * g.e(); }, two: function (g) { return g.u() < .5 ? g.n(10, 1.5) : g.n(30, 1.5); }, rare: function (g) { return g.u() < .02 ? 100 : 0; }, wild: function (g) { return Math.min(1e5, 5 * Math.pow(1 - g.u(), -1 / 1.2)); } };
  BENCH.dials('average-anything', {
    controls: [{ id: 'd', label: 'Where the values come from', options: [['dice', 'a die'], ['exp', 'waiting times'], ['two', 'two humps'], ['rare', '1 in 50 pays $100'], ['wild', 'a very heavy tail']], value: 'two' }, { id: 'n', label: 'Values in each sample', options: [[1, '1'], [2, '2'], [5, '5'], [30, '30'], [300, '300']], value: 1 }],
    run: function (v) {
      var g = ST.rng(5), n = +v.n, M = ST.seq(2000, function () { var s = 0; for (var i = 0; i < n; i++) s += DI[v.d](g); return s / n; }), m = ST.mean(M), s = ST.sd(M), sk = ST.mean(M.map(function (t) { return Math.pow((t - m) / s, 3); })), lo = Math.min.apply(null, M), hi = v.d === 'wild' ? ST.q(M, .985) : Math.max.apply(null, M), pad = (hi - lo) * .04, k = v.d === 'dice' && n < 5 ? 5 * n + 1 : 40;
      if (v.d === 'dice' && n < 5) { lo -= .5 / n; hi += .5 / n; } var H = ST.hist(M, lo, hi + 1e-9, k), w = (hi - lo) / k, top = Math.max.apply(null, H.map(function (b) { return b[2]; })), C = ST.curve(function (t) { return 2000 * w * ST.pdf((t - m) / s) / s; }, lo - pad, hi + pad), fits = Math.abs(sk) < .35 && (n > 4 || v.d === 'exp');
      return { sk: sk, html: PLOT({ x: [lo - pad, hi + pad], y: [0, top * 1.12], xl: n === 1 ? 'single values' : 'mean of ' + n + ' values', yl: 'samples', h: 270, label: 'Means of 2,000 samples' }, [{ bars: H, c: 'plum', o: .7 }, { line: C, c: 'persimmon', w: 2.5 }]), cards: [['sd of the means', s < 10 ? s.toFixed(2) : s.toFixed(0), 'plum'], ['skewness (bell: 0)', sk.toFixed(1), Math.abs(sk) < .35 ? 'moss' : 'red']],
        say: v.d === 'wild' ? (n === 300 ? '<b>Still no bell.</b> Even with 300 values, a single giant decides the mean.' : 'A few giants decide everything.') : n === 1 ? 'These are the single values themselves. No bell.' : fits ? '<b>A bell</b>, although the single values look completely different. The orange curve fits.' : 'It is getting there. Take larger samples.', tone: fits && v.d !== 'wild' ? 'good' : v.d === 'wild' ? 'bad' : '' };
    },
    goals: [['Turn the two humps into one bell.', function (v) { return v.d === 'two' && +v.n >= 5; }], ['Find a case in which 30 values aren\'t enough.', function (v) { return +v.n === 30 && (v.d === 'rare' || v.d === 'wild'); }]], tries: [{ d: 'two', n: 30 }, { d: 'rare', n: 30 }]
  });
})();
