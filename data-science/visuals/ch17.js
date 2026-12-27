/* Chapter 17: regression for other outcomes. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  // 1. the bending path
  var a = {}, TP = [6, 8, 10, 12, 13, 15, 16, 18, 19, 21, 23, 25, 27, 29], UP = [0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1], LO = .25, HI = 2.35, X = function (t) { return -4.2 + (t - 5) * .33; }, Y = function (p) { return LO + p * (HI - LO); }, K = 30, XT = function (i) { return 3 + i * 29 / (K - 1); };
  var L = ST.line(TP, UP), FL = function (t) { return L.a + L.b * t; }, SG = function (t) { return ST.sig((t - 16.8) * .55); };
  TP.forEach(function (t, i) { a['p' + i] = ['t_ball', { x: X(t), z: 0, y: Y(UP[i]), s: .62, tint: UP[i] ? 'moss' : 'clay', info: ['Seed at ' + t + ' °C', UP[i] ? 'Sprouted: 1.' : 'Not sprouted: 0.'] }]; });
  ST.seq(K).forEach(function (i) { a['d' + i] = ['t_ball', { x: X(XT(i)), z: .1, y: Y(FL(XT(i))), s: .32, tint: 'dark', vis: 0, info: ['The model', 'Its height is the chance to sprout at this temperature.'] }]; });
  a.b = ['t_board', { x: 0, z: -3.4, s: 1, tag: '14 seeds', tagY: 3.7 }]; [10, 20, 30].forEach(function (t, i) { a['m' + i] = ['t_mark', { x: X(t), z: 2.5, s: .7, tint: 'mustard', tag: t + ' °C' }]; });
  a.one = ['t_mark', { x: -4.9, z: 0, y: HI - .1, s: .55, tint: 'moss', tag: 'yes = 1' }]; a.nul = ['t_mark', { x: -4.9, z: 0, y: LO - .15, s: .55, tint: 'clay', tag: 'no = 0' }];
  function path(f, c) { return G.set('d', K, function (i) { var p = f(XT(i)); return { vis: 1, y: Y(p), tint: c && (p > 1.001 || p < -.001) ? 'red' : 'dark' }; }); }
  var q17 = ST.seq(14).filter(function (i) { return SG(TP[i]) > .5 ? !UP[i] : UP[i]; });
  KT3D.lab('bending-path-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .3, y: 1.25, z: 0 }, actors: a,
    scenes: [
      { tab: 'A straight line', start: ['Two floors', 'To the right it gets warmer. Seeds that sprouted are on the upper floor (1), the others on the lower one (0).'], steps: [
        { t: 'Least squares', p: 'The best straight line, as in Chapter 16. In the middle it looks quite sensible: at 17 °C the chance is about one half.', do: path(FL) },
        { t: 'Look at the edges', p: 'At 30 °C the line promises ' + Math.round(FL(30) * 100) + '%, at 5 °C ' + Math.round(FL(5) * 100).toString().replace('-', 'minus ') + '%.', do: G.mix(path(FL, 1), { b: { tag: 'a chance of ' + Math.round(FL(30) * 100) + '%?', tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: more than certain', 'A chance lies between 0 and 1. The line doesn\'t know that. It needs a bend at both ends.', 1, 'Bend the line'] }
      ] },
      { tab: 'The S-curve', set: path(FL, 1), start: ['The same line', 'We leave the slope in the middle and bend both ends.'], steps: [
        { t: 'Bend', p: 'The path now runs close to the lower floor, climbs, and then runs close to the upper one. It never touches them.', do: G.mix(path(SG), { b: { tag: 'p = 1 / (1 + e^-z)', tone: 'green' } }) },
        { t: 'Read off chances', p: 'At 10 °C ' + Math.round(100 * SG(10)) + '%, at 20 °C ' + Math.round(100 * SG(20)) + '%, at 30 °C ' + (100 * SG(30)).toFixed(1) + '%. One degree more matters a lot in the middle and hardly at all at the edges.', do: { m0: { tag: '10 °C: ' + Math.round(100 * SG(10)) + '%' }, m1: { tag: '20 °C: ' + Math.round(100 * SG(20)) + '%' }, m2: { tag: '30 °C: ' + Math.floor(100 * SG(30)) + '%' } } },
        { t: 'It isn\'t a wall', p: 'Some seeds do the opposite of what is more likely. That is allowed: at a chance of 30%, 3 of 10 still sprout.', do: G.mix(G.set(q17.map(function (i) { return 'p' + i; }), function () { return { idle: 'glow', tint: 'mustard', hop: .4 }; }), { b: { tag: 'chances, not certainties', tone: 'dark' } }) }
      ] }
    ]
  });
  // 2. say it in people
  BENCH.dials('say-in-people', {
    controls: [{ id: 'p', label: 'Chance in the first group', min: 1, max: 90, step: 1, value: 20, fmt: function (v) { return v + '%'; } }, { id: 'r', label: 'Odds ratio', options: [['0.5', '0.5'], ['1.5', '1.5'], ['2', '2'], ['3', '3']], value: '2' }],
    run: function (v) {
      var p = v.p / 100, r = +v.r, o = p / (1 - p) * r, q = o / (1 + o), D = [], k = function (n, x) { for (var i = 0; i < 100; i++) D.push([x + i % 10, 9 - Math.floor(i / 10), 0, i < n ? 'persimmon' : 'pale']); }, N = Math.round(q * 100); k(v.p, 0); k(N, 12);
      return { p: v.p, r: r, q: q, x: q / p, html: PLOT({ x: [-.7, 21.7], y: [-.8, 11.4], xt: 0, yt: 0, w: 620, h: 330, label: 'Two groups of 100 people' }, [{ dots: D, r: 9, o: 1 }, { text: [4.5, 10.4, v.p + ' of 100'], c: 'ink' }, { text: [16.5, 10.4, N + ' of 100'], c: 'ink' }]), cards: [['the odds', '× ' + r, 'plum'], ['the people', '× ' + (q / p).toFixed(2), 'persimmon'], ['difference', (q > p ? '+' : '') + (100 * (q - p)).toFixed(1) + ' points', 'teal']],
        say: p <= .05 ? 'Rare events: the odds and the chance are almost the same. Here the odds ratio may be read as "times as many".' : 'The odds ratio stays the same wherever you start. What it means for people changes completely.', tone: 'info' };
    },
    goals: [['Double the odds so that almost twice as many people are affected (× 1.95 or more).', function (v, r) { return r.r === 2 && r.x >= 1.95; }], ['An odds ratio of 3 that means only 1.2 times as many people, or fewer.', function (v, r) { return r.r === 3 && r.x <= 1.2; }], ['Find the starting point where an odds ratio of 2 makes the most difference in points.', function (v, r) { return r.r === 2 && Math.abs(v.p - 41) <= 2; }]], tries: [{ p: 1 }, { p: 85, r: '3' }, { p: 41, r: '2' }]
  });
  // 4. trays within trays
  var b = {}, GX = [-3.45, -1.15, 1.15, 3.45], gs = ST.rng(174), GE = [.42, -.32, .3, -.38], BE = [[.16, -.12], [-.1, .14], [-.14, .16], [.12, -.1]], PL = [], T4 = ['teal', 'persimmon', 'lake', 'plum'];
  GX.forEach(function (x, g) { b['g' + g] = ['t_tray', { x: x, z: 0, sx: 1.32, sz: 2.95, tint: 'oak', info: ['Garden ' + (g + 1), 'Two beds, eight plants. They share the soil, the weather and the children.'] }]; [0, 1].forEach(function (k) { b['e' + g + k] = ['t_tray', { x: x, z: -.9 + k * 1.75, y: .16, sx: 1.1, sz: 1.2, tint: T4[g], info: ['Bed ' + (k + 1) + ' in garden ' + (g + 1), 'Four plants.'] }]; for (var i = 0; i < 4; i++) { var n = gs.n(0, .1); PL.push([g, k, i, n]); b['s' + (PL.length - 1)] = ['t_sprout', { x: x - .42 + (i % 2) * .84, z: -.9 + k * 1.75 - .32 + Math.floor(i / 2) * .64, y: .3, s: 1 + n, tint: 'green', info: ['A plant', 'In bed ' + (k + 1) + ' of garden ' + (g + 1) + '.'] }]; } }); });
  GX.forEach(function (x, g) { b['m' + g] = ['t_mark', { x: x, z: 2.6, s: .7, tint: T4[g], tag: 'garden ' + (g + 1) }]; b['M' + g] = ['t_sprout', { x: x, z: 0, y: .25, s: 2.4 + 1.5 * GE[g], tint: 'green', vis: 0, info: ['The mean of garden ' + (g + 1), 'One garden, one number.'] }]; });
  b.b = ['t_board', { x: 0, z: -3.5, s: 1, tag: '4 gardens, 32 plants', tagY: 2.8 }];
  function size(f) { return G.set('s', 32, function (i) { var p = PL[i]; return { s: Math.max(.5, 1.15 + f(p)) }; }); }
  var full = function (p) { return p[3] + 1.2 * BE[p[0]][p[1]] + 1.3 * GE[p[0]]; };
  KT3D.lab('trays-in-trays-3d', {
    set: 'trialgarden', view: { dist: 11.8, pitch: .62, y: .45, z: 0 }, actors: b,
    scenes: [
      { tab: 'Three levels', start: ['Trays within trays', 'Four gardens. In each garden two beds, in each bed four plants.'], steps: [
        { t: 'Plants differ', p: 'First the small differences from plant to plant. If this were all, 32 plants would be 32 results.', do: G.mix(size(function (p) { return 1.6 * p[3]; }), { b: { tag: 'scatter between plants' } }) },
        { t: 'Beds differ', p: 'One bed is damper than the other. All four plants in it feel it <b>together</b>.', do: G.mix(size(function (p) { return p[3] + 1.6 * BE[p[0]][p[1]]; }), { b: { tag: 'and between beds' } }) },
        { t: 'Gardens differ', p: 'Gardens 1 and 3 have better soil. All eight plants there are taller. This is by far the largest part.', do: G.mix(size(full), { b: { tag: 'and between gardens' }, g0: { idle: 'glow' }, g2: { idle: 'glow' } }) }
      ] },
      { tab: 'Hand or hose?', set: size(full), start: ['A trial', 'Gardens 1 and 3 are watered by hand, 2 and 4 with a hose. The lot was drawn over <b>gardens</b>.'], steps: [
        { t: 'Who gets what', p: 'Whole gardens belong together: nobody can water half a garden "by lot" here.', do: { m0: { tag: 'by hand' }, m2: { tag: 'by hand' }, m1: { tag: 'hose' }, m3: { tag: 'hose' }, b: { tag: 'which is better?' } } },
        { t: 'Count every plant', p: '16 against 16, a tiny p-value: "By hand is better, for certain!"', do: { b: { tag: '"p = 0.0001"', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: counted too often', 'The plants of one garden all tell the same story: good soil. You have asked 4 gardens, not 32 plants.', 2, 'Count gardens'] }
      ] },
      { tab: 'Count gardens', set: G.mix(size(full), { m0: { tag: 'by hand' }, m2: { tag: 'by hand' }, m1: { tag: 'hose' }, m3: { tag: 'hose' } }), start: ['One number per garden', 'What is left if every garden speaks with one voice?'], steps: [
        { t: 'Take the means', p: 'Eight plants become one mean. Two against two.', do: G.mix(G.set('s', 32, { vis: 0 }), G.set('M', 4, { vis: 1, hop: .5 }), { b: { tag: '2 against 2' } }) },
        { t: 'Be modest', p: 'With two gardens on each side, good soil and watering by hand can\'t be told apart. More gardens would help. More plants per garden wouldn\'t.', do: { b: { tag: 'we need more gardens', tone: 'green', idle: 'glow' } } }
      ] }
    ]
  });
  // 5. who is still here?
  var gg = ST.rng(1755), SB = ST.seq(700, function () { return [24 * gg.u(), 20.2 * gg.e()]; }), SHOW = [[1, 9], [2, 31], [4, 5], [5, 60], [7, 14], [8, 22], [10, 3], [11, 44], [13, 11], [15, 26], [17, 7], [19, 75], [21, 13], [23, 18]];
  function km(P) { var E = P.filter(function (p) { return p[1]; }).sort(function (x, y) { return x[0] - y[0]; }), all = P.map(function (p) { return p[0]; }).sort(function (x, y) { return x - y; }), n = all.length, i = 0, s = 1; for (var k = 0; k < E.length; k++) { while (all[i] < E[k][0]) i++; s *= 1 - 1 / (n - i); if (s <= .5) return E[k][0]; } return null; }
  BENCH.dials('still-here', {
    controls: [{ id: 't', label: 'Today is month', min: 12, max: 108, step: 4, value: 12, fmt: function (v) { return String(v); } }],
    run: function (v) {
      var T = v.t, P = SB.filter(function (s) { return s[0] < T; }).map(function (s) { var seen = T - s[0]; return s[1] <= seen ? [s[1], 1] : [seen, 0]; }), gone = P.filter(function (p) { return p[1]; }).map(function (p) { return p[0]; }), A = ST.q(gone, .5), B = ST.q(P.map(function (p) { return p[0]; }), .5), C = km(P), un = 1 - gone.length / P.length, L = [], f = function (z) { return z == null ? 'not yet known' : z.toFixed(1) + ' months'; };
      SHOW.forEach(function (s, i) { if (s[0] >= T) return; var e = Math.min(T, s[0] + s[1]), y = 14 - i, out = s[0] + s[1] <= T; L.push({ line: [[s[0], y], [e, y]], c: out ? 'grey' : 'teal', w: 5 }, { dots: [[e, y]], c: out ? 'red' : 'teal', r: 6, o: 1 }); }); L.push({ v: T, c: 'persimmon', t: 'today' });
      return { A: A, C: C, un: un, html: PLOT({ x: [0, 110], y: [0, 16.5], yt: 0, xl: 'month', h: 300, label: 'Fourteen subscriptions as bars' }, L) + '<p style="margin:6px 0 0">Red dot: has left. Teal: still here. The numbers below come from ' + P.length + ' subscribers of the same kind. Half of them really stay <b>14 months</b> or longer.</p>', cards: [['only those who left', f(A), 'red'], ['"all left today"', f(B), 'mustard'], ['Kaplan-Meier', f(C), 'moss'], ['still unfinished', Math.round(100 * un) + '%', 'teal']],
        say: C == null ? 'The honest answer is: we can\'t say yet. The other two give a number anyway, and it is far too small.' : Math.abs(A - 14) > 2 ? 'Kaplan-Meier is already close to 14. Those who only look at the leavers are far below it.' : 'Now nearly everybody has left, and all three agree. But who wants to wait that long?', tone: C == null ? 'info' : 'good' };
    },
    goals: [['Go forward until Kaplan-Meier can give a median.', function (v, r) { return r.C != null; }], ['Go on until "only those who left" is within 2 months of the truth.', function (v, r) { return Math.abs(r.A - 14) <= 2; }], ['Until fewer than 5% are unfinished.', function (v, r) { return r.un < .05; }]], tries: [{ t: 28 }, { t: 80 }, { t: 108 }]
  });
  // 7. choose the quantile
  var h7 = ST.rng(177), DL = ST.seq(150, function () { var x = 2 + 58 * h7.u(); return [x, Math.min(23.4, 5.2 + .055 * x + (.7 + .055 * x) * h7.e())]; }), memo = {};
  function qr(q) { if (memo[q]) return memo[q]; var best = 1e9, o; for (var i = 0; i < DL.length; i++) for (var j = i + 1; j < DL.length; j++) { var dx = DL[j][0] - DL[i][0]; if (Math.abs(dx) < 3) continue; var m = (DL[j][1] - DL[i][1]) / dx, c = DL[i][1] - m * DL[i][0], s = 0; for (var k = 0; k < DL.length && s < best; k++) { var e = DL[k][1] - c - m * DL[k][0]; s += e > 0 ? q * e : (q - 1) * e; } if (s < best) { best = s; o = { a: c, b: m }; } } return memo[q] = o; }
  BENCH.dials('choose-quantile', {
    controls: [{ id: 'q', label: 'Share below the line', min: 10, max: 95, step: 5, value: 30, fmt: function (v) { return v + '%'; } }, { id: 'k', label: 'Which line?', options: [['q', 'quantile line'], ['m', 'mean line']], value: 'q' }],
    run: function (v) {
      var m = v.k === 'm', l = m ? ST.line(DL.map(function (d) { return d[0]; }), DL.map(function (d) { return d[1]; })) : qr(v.q / 100), f = function (x) { return l.a + l.b * x; }, ok = DL.filter(function (d) { return d[1] <= f(d[0]) + 1e-9; }).length / DL.length;
      return { m: m, ok: ok, html: PLOT({ x: [0, 62], y: [0, 24], xl: 'distance (km)', yl: 'hours', h: 300, label: 'Deliveries and the chosen line' }, [{ dots: DL.map(function (d) { return [d[0], d[1], 0, d[1] <= f(d[0]) + 1e-9 ? 'teal' : 'persimmon']; }), r: 4.5, o: .65 }, { line: [[0, f(0)], [62, f(62)]], c: m ? 'plum' : 'ink' }]), cards: [['promise kept', Math.round(100 * ok) + '%', 'teal'], ['promise for 10 km', f(10).toFixed(1) + ' h', 'lake'], ['promise for 50 km', f(50).toFixed(1) + ' h', 'plum']],
        say: m ? 'The mean lies above the middle, because a few very slow deliveries pull it up. Still, it isn\'t a promise.' : v.q >= 90 ? 'A safe promise. For long trips it becomes much longer than for short ones: they are less reliable.' : v.q > 55 ? 'Better, but too many customers still wait longer than promised.' : 'Most customers would wait longer than promised.', tone: m || v.q < 90 ? 'info' : 'good' };
    },
    goals: [['Make a promise that you keep in 9 of 10 cases.', function (v, r) { return !r.m && v.q === 90; }], ['Find the median line.', function (v, r) { return !r.m && v.q === 50; }], ['How often would you keep a promise based on the mean?', function (v, r) { return r.m; }]], tries: [{ q: 90 }, { q: 50 }, { k: 'm' }]
  });
  var N = { ols: 'Normal regression', log: 'Logistic regression', poi: 'Poisson or negative binomial', mix: 'Mixed model', cox: 'Survival curves and Cox', qua: 'Quantile regression' }, it = function (q, o, ans) { return { q: q, options: o.map(function (x) { return [N[x[0]], x[1]]; }), answer: ans }; };
  BENCH.judge('which-outcome', { word: 'Question', items: [
    it('"Will this customer open the newsletter?"', [['log', 'Right. The outcome is yes or no.'], ['poi', 'That counts events. Here there is only one: opened or not.'], ['ols', 'It could predict chances below 0 or above 1.']], 0),
    it('"How many support calls does each new subscriber make in the first month?"', [['cox', 'It isn\'t about when, but about how many.'], ['ols', 'Most make 0 or 1 calls. There a normal regression fits badly.'], ['poi', 'Right. Small whole numbers, with many zeros.']], 2),
    it('"How long until a new plant has its first flower? A third haven\'t flowered yet."', [['ols', 'What would you enter for the third without a flower?'], ['cox', 'Right. For those without a flower we know: at least until today.'], ['log', 'Then you would only know whether, not when.']], 1),
    it('"How heavy is a tomato, depending on sun and feed?"', [['ols', 'Right. A measured number with even scatter: Chapter 16 is enough.'], ['qua', 'Possible, but nobody asked about the heaviest or lightest ones.'], ['poi', 'Weight isn\'t a count.']], 0),
    it('"Does the new lighting help? 5 shops with it, 5 without, 3,000 receipts."', [['ols', 'It would treat the 3,000 receipts as independent. The interval would be far too narrow.'], ['mix', 'Right. Receipts inside shops. The lighting was given to whole shops.'], ['log', 'The outcome is an amount, not yes or no.']], 1),
    it('"How much stock do we need so that it lasts on 19 of 20 days?"', [['ols', 'On about half of the days it wouldn\'t last.'], ['cox', 'Nothing here is about waiting for an event.'], ['qua', 'Right. The 95% line of demand.']], 2),
    it('"Accidents per street, with very different traffic."', [['poi', 'Right, with the number of vehicles as the exposure.'], ['log', 'Then a street with 1 accident would be the same as one with 20.'], ['qua', 'It doesn\'t compare rates.']], 0),
    it('"Did the welcome call keep subscribers for longer?" Most are still here.', [['log', 'Somebody who joined yesterday would count as "stayed".'], ['cox', 'Right. And the calls should have been given out by lot.'], ['ols', 'The months aren\'t finished for most of them.']], 1),
    it('"Growth curves for seedlings: which height is normal at which age, and which is worrying?"', [['ols', 'It shows only the middle.'], ['poi', 'Height isn\'t a count.'], ['qua', 'Right. Lines for 5%, 50% and 95%, like the curves in a baby\'s health book.']], 2)
  ], end: 'Look at the outcome first: yes or no, count, waiting time, groups, limits. The right model follows almost by itself.' });
})();
