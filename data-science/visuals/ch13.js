/* Chapter 13: Bayesian thinking. */
(function () {
  'use strict';
  var G = GREENHOUSE, R = [.5, .6, .7, .8, .9], PR = [.1, .2, .4, .2, .1], SEEDS = [1, 1, 0, 1, 1, 1, 1, 1, 0, 1], TN = ['clay', 'mustard', 'moss', 'lake', 'plum'], BX = function (i) { return -3.4 + i * 1.7; }, pct = function (x) { return (x > 0 && x < .005 ? '<1' : Math.round(x * 100)) + '%'; };
  function post(p, n) { var w = p.map(function (v, i) { for (var k = 0; k < n; k++) v *= SEEDS[k] ? R[i] : 1 - R[i]; return v; }), s = ST.sum(w); return w.map(function (v) { return v / s; }); }
  var a = G.bars('b', PR, BX(0), -1.9, 1.7, { k: 4.2, w: 1.1, tints: TN, tags: PR.map(pct), infos: R.map(function (r) { return ['The truth might be ' + pct(r), 'The height is how much I believe in this rate at the moment.']; }) });
  R.forEach(function (r, i) { a['m' + i] = ['t_mark', { x: BX(i), z: -0.1, s: 0.72, tint: TN[i], tag: 'rate ' + pct(r) }]; });
  SEEDS.forEach(function (u, k) { a['s' + k] = ['t_dot', { x: -4 + k * .89, z: 2, s: 1, tint: 'oak', info: ['Seed ' + (k + 1), 'Not up yet.'] }]; a['u' + k] = ['t_sprout', { x: -4 + k * .89, z: 2, s: 1, tint: 'green', vis: 0, info: ['Seed ' + (k + 1), 'It came up.'] }]; });
  function show(p, n) { var q = post(p, n), o = G.rise('b', q, 4.2, function (i) { return { tag: pct(q[i]) }; }); SEEDS.forEach(function (u, k) { var on = k < n; o['u' + k] = { vis: on && u ? 1 : 0 }; o['s' + k] = { vis: on && u ? 0 : 1, tint: on ? 'dark' : 'oak', tag: on ? 'failed' : '' }; }); return o; }
  var Z = [.25, .35, .4, 0, 0], q3 = post(PR, 10), best = q3.indexOf(Math.max.apply(null, q3));
  KT3D.lab('scale-learns-3d', {
    set: 'seedlab', view: { dist: 11.4, pitch: 0.56, y: 0.7, z: -0.2 }, actors: a,
    scenes: [
      { tab: 'Seed by seed', start: ['Five possible truths', 'How many seeds of this packet come up? Juno thinks 70% most likely. The columns show the belief before any seed: the <b>prior</b>.'], steps: [
        { t: 'The first seed comes up', p: 'All rates allow that, but high rates explain it better. They gain a little weight.', do: show(PR, 1) },
        { t: 'The second as well', p: 'The same step again, starting from the belief we have just reached.', do: show(PR, 2) },
        { t: 'The third fails', p: 'For a rate of 90%, a failure is a surprise (1 in 10). That column loses a lot.', do: show(PR, 3) },
        { t: 'Ten seeds, eight came up', p: 'Now ' + pct(R[best]) + ' has the most weight, but its neighbours are still possible. This is the <b>posterior</b>. All columns always add up to 100%.', do: show(PR, 10) }
      ] },
      { tab: 'A stubborn mind', set: show(Z, 0), start: ['Another gardener', '"More than 70% is impossible!" They give 80% and 90% a weight of exactly zero.'], steps: [
        { t: 'Ten seeds, eight came up', p: 'All the weight moves to 70%, the highest rate this gardener allows.', do: show(Z, 10) },
        { t: 'A thousand more seeds', p: 'Even if 85% of them came up, nothing could change. Zero times anything stays zero.', do: G.mix(show(Z, 10), { m3: { tone: 'red', idle: 'shake', tag: 'impossible?' }, m4: { tone: 'red', idle: 'shake', tag: 'impossible?' }, b2: { tag: '100%' }, b1: { tag: '0%', sy: .02 }, b0: { tag: '0%', sy: .02 } }), pop: ['red', 'Flow broken: a prior of zero', 'If you call something impossible, no data can ever convince you. Give everything that could happen a little weight.', 0, 'Start with an open mind'] }
      ] }
    ]
  });
  BENCH.dials('drag-prior', {
    controls: [{ id: 'm', label: 'Believed rate', min: 5, max: 60, step: 1, value: 10, fmt: function (x) { return x + '%'; } }, { id: 's', label: 'How firmly?', min: 2, max: 400, step: 2, value: 30, fmt: function (x) { return x + ' visitors'; } }, { id: 'n', label: 'Real visitors (30% buy)', min: 0, max: 400, step: 10, value: 0 }],
    run: function (v) {
      var a = v.s * v.m / 100, b = v.s - a, k = Math.round(v.n * .3), A = a + k, B = b + v.n - k, f = function (p, q) { return ST.curve(function (x) { return ST.beta(x, p, q); }, .001, .999, 260); }, P = f(a, b), Q = f(A, B), top = Math.max.apply(null, Q.concat(P).map(function (z) { return isFinite(z[1]) ? z[1] : 0; })), pm = A / (A + B), sd = Math.sqrt(pm * (1 - pm) / (A + B + 1)), w = v.n / (v.n + v.s);
      top = Math.min(top, 45);
      return { pm: pm, w: w, html: PLOT({ x: [0, 1], y: [0, top * 1.12], yt: 0, xl: 'share of visitors who buy', fx: function (x) { return Math.round(x * 100) + '%'; }, h: 270, label: 'Prior and posterior' }, [{ area: P, c: 'mustard', o: .3 }, { line: P, c: 'mustard' }, v.n ? { area: Q, c: 'teal', o: .3 } : null, v.n ? { line: Q, c: 'teal' } : null, v.n ? { v: .3, c: 'persimmon', w: 2, dash: 1, t: 'data: 30%' } : null]) + '<p style="margin:6px 0 0;font-size:14px"><b style="color:#a87a10">Yellow:</b> what you believed before. <b style="color:#146b66">Green:</b> what you believe now.</p>',
        cards: [['prior', 'Beta(' + a.toFixed(1) + ', ' + b.toFixed(1) + ')', 'mustard'], ['posterior', 'Beta(' + A.toFixed(1) + ', ' + B.toFixed(1) + ')', 'teal'], ['posterior mean', (pm * 100).toFixed(1) + '% ± ' + (sd * 100).toFixed(1), 'lake']],
        say: !v.n ? 'No data yet: you believe exactly what you believed before. Let some visitors come.' : 'The data has <b>' + Math.round(w * 100) + '%</b> of the say, your belief ' + Math.round((1 - w) * 100) + '%. That is ' + v.n + ' real visitors against ' + v.s + ' imagined ones.', tone: v.n && Math.abs(pm - .3) < .02 ? 'good' : '' };
    },
    goals: [['Let the data and your belief have an equal say.', function (v, r) { return v.n > 0 && Math.abs(r.w - .5) < .02; }], ['A wrong but weak belief (10%, at most 10 visitors): get within 1 point of 30%.', function (v, r) { return v.m <= 10 && v.s <= 10 && r.pm > .29; }], ['A wrong and firm belief: with 100 or more real visitors, stay under 20%.', function (v, r) { return v.n >= 100 && r.pm < .2; }]], tries: [{ n: 30 }, { s: 10, n: 400 }, { s: 400, n: 100 }]
  });
  var WHO = [['sceptic', 'expects 5%, firmly', 10, 190, 'plum'], ['enthusiast', 'expects 40%', 20, 30, 'moss'], ['know-nothing', 'everything is equally likely', 1, 1, 'mustard']];
  BENCH.dials('three-experts', {
    controls: [{ id: 'n', label: 'Customers asked', options: [[0, '0'], [10, '10'], [50, '50'], [200, '200'], [1000, '1,000'], [5000, '5,000']], value: 10 }, { id: 't', label: 'Share that says yes', min: 5, max: 60, step: 5, value: 20, fmt: function (x) { return x + '%'; } }],
    run: function (v) {
      var n = +v.n, k = Math.round(n * v.t / 100), M = [], L = [], top = 0; WHO.forEach(function (w) { var A = w[2] + k, B = w[3] + n - k, C = ST.curve(function (x) { return ST.beta(x, A, B); }, .001, .8, 400); M.push(A / (A + B)); top = Math.max(top, Math.max.apply(null, C.map(function (p) { return p[1]; }))); L.push({ area: C, c: w[4], o: .28 }, { line: C, c: w[4] }); });
      var gap = Math.max.apply(null, M) - Math.min.apply(null, M);
      return { gap: gap, html: PLOT({ x: [0, .8], y: [0, top * 1.1], yt: 0, xl: 'share of all customers who would say yes', fx: function (x) { return Math.round(x * 100) + '%'; }, h: 270, label: 'Three posteriors' }, L), cards: WHO.map(function (w, i) { return [w[0] + ' (' + w[1] + ')', (M[i] * 100).toFixed(1) + '%', w[4]]; }),
        say: !n ? 'Three people, three beliefs. Nobody has seen any data yet.' : gap < .02 ? '<b>They agree.</b> With ' + n.toLocaleString('en-US') + ' answers, it no longer matters what each of them believed before.' : 'They are still ' + (gap * 100).toFixed(0) + ' points apart. The answer depends on what you believed before: the data isn\'t enough yet.', tone: gap < .02 ? 'good' : gap > .15 ? 'bad' : '' };
    },
    goals: [['Bring all three within 2 points.', function (v, r) { return r.gap < .02; }], ['With 50 answers: make the sceptic and the know-nothing disagree by 25 points or more.', function (v, r) { return +v.n === 50 && r.gap >= .25; }]], tries: [{ n: 5000 }, { n: 50, t: 45 }]
  });
  // seven packets on a rail
  var N = [4, 200, 25, 90, 8, 400, 12], K = [.5, .33, .16, .23, .125, .29, .4167], T = [.31, .32, .24, .25, .27, .29, .33], NM = ['Rose', 'Fern', 'Basil', 'Thyme', 'Poppy', 'Lavender', 'Aster'], m = .28, S = 40, X = function (s) { return -3.2 + s * 12.4; }, c = {}, PU = K.map(function (k, i) { return (k * N[i] + m * S) / (N[i] + S); }), ZR = function (i) { return -3.1 + i * .82; };
  N.forEach(function (n, i) { c['r' + i] = ['t_mark', { x: -4.5, z: ZR(i), s: .6, tint: ['rose', 'moss', 'teal', 'lake', 'persimmon', 'plum', 'mustard'][i], tag: NM[i] + ', ' + n }]; c['p' + i] = ['t_bloom', { x: X(K[i]), z: ZR(i), s: .5 + Math.sqrt(n) * .025, tint: ['rose', 'moss', 'teal', 'lake', 'persimmon', 'plum', 'mustard'][i], info: [NM[i] + ' packets', n + ' orders, ' + pct(K[i]) + ' of the customers came back.']}]; c['t' + i] = ['t_dot', { x: X(T[i]), z: ZR(i) + .3, y: .06, s: .8, tint: 'green', vis: 0, info: [NM[i], 'The share over the following three years: ' + pct(T[i])] }]; });
  for (var j = 0; j <= 6; j++) c['m' + j] = ['t_mark', { x: X(j / 10), z: 2.9, s: .6, tint: 'lake', tag: j * 10 + '%' }];
  c.mid = ['t_flag', { x: X(m), z: -3.9, s: .9, tint: 'moss', vis: 0, tag: 'all together: 28%', tagY: 2.5 }];
  function go(P) { return G.set('p', 7, function (i) { return { x: X(P[i]), hop: .3 }; }); }
  var err = function (P) { return (100 * Math.sqrt(ST.mean(P.map(function (p, i) { return (p - T[i]) * (p - T[i]); })))).toFixed(0); };
  KT3D.lab('lucky-pot-3d', {
    set: 'trialgarden', view: { dist: 11.6, pitch: 0.8, y: 0.3, z: -0.2 }, actors: c,
    scenes: [
      { tab: 'Pull together', start: ['Which plant brings customers back?', 'The further right, the more buyers came back. On the signs: the number of orders. Large pots have many orders.'], steps: [
        { t: 'The winner is Rose', p: '50%! But it has only 4 orders: two of four people came back.', do: { p0: { idle: 'glow' } } },
        { t: 'And the loser is Poppy', p: 'Only 8 orders. The first and the last place both go to tiny groups. That is how chance looks.', do: { p0: { idle: '' }, p4: { idle: 'glow' } } },
        { t: 'The average of all', p: 'All orders together: 28% come back. For a group with few orders, this is a better guess than its own number.', do: { p4: { idle: '' }, mid: { vis: 1 } } },
        { t: 'Pull', p: 'Each pot moves towards the average, the small ones a long way, the large ones hardly at all. The weight of its own number is n / (n + ' + S + ').', do: go(PU) },
        { t: 'Three years later', p: 'Green dots: how it really turned out. The raw shares were wrong by ' + err(K) + ' points, the pulled ones by ' + err(PU) + '.', do: G.set('t', 7, { vis: 1 }) }
      ] },
      { tab: 'Pull too hard', start: ['The other mistake', 'If small groups are only noise, why not use one number for everybody?'], steps: [
        { t: 'All get 28%', p: 'Every pot goes to the middle.', do: G.mix(go(ST.seq(7, function () { return m; })), { mid: { vis: 1 } }) },
        { t: 'But Fern has 200 orders', p: 'A third of its buyers come back. That isn\'t chance any more, and now nobody can see it.', do: { p1: { idle: 'shake' }, r1: { tone: 'red', tag: 'Fern: 33%!' } }, pop: ['red', 'Flow broken: all in one pot', 'With one number for all, real differences disappear. Let the amount of data decide how strongly each group is pulled.', 0, 'Pull with weights'] }
      ] }
    ]
  });
})();
