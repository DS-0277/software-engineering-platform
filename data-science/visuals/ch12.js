/* Chapter 12: hypothesis tests. */
(function () {
  'use strict';
  var G = GREENHOUSE, H = [18, 21, 20, 23, 19, 20, 22, 24, 17, 22, 21, 23], LB = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1], X = function (i) { return -4.4 + i * 0.8; }, a = {}, g = ST.rng(8);
  function diff(L) { var s = [0, 0]; L.forEach(function (l, i) { s[l] += H[i] / 6; }); return s[1] - s[0]; }
  var sign = function (d) { return (d > 0.04 ? '+' : d < -0.04 ? '−' : '') + Math.abs(d).toFixed(1) + ' cm'; };
  H.forEach(function (h, i) { a['p' + i] = ['t_bloom', { x: X(i), z: -1.7, s: 0.45 + (h - 16) * 0.06, tint: 'moss', info: ['Plant ' + (i + 1), h + ' cm. The plant stays where it is. Only its label moves.'] }]; a['l' + i] = ['t_mark', { x: X(i), z: -0.1, s: 0.62, tint: LB[i] ? 'plum' : 'mustard', info: [LB[i] ? 'Red-blue lamp' : 'White lamp', 'In a world in which the lamp does nothing, this label could stand by any plant.'] }]; });
  a.l0[1].tag = 'white'; a.l1[1].tag = 'red-blue'; a.b = ['t_board', { x: 0, z: -3.6, s: 1.1, tag: 'red-blue − white', tagY: 3.1 }];
  var CX = function (c) { return -3.9 + c * 1.3; }; for (var c = 0; c < 7; c++) a['m' + c] = ['t_mark', { x: CX(c), z: 2.7, s: 0.62, tint: 'lake', tag: ['−3', '−2', '−1', '0', '+1', '+2', '+3'][c] + ' cm' }];
  var P = [], cnt = [0, 0, 0, 0, 0, 0, 0]; for (var k = 0; k < 28; k++) { var L = g.shuffle(LB), d = diff(L), q = Math.max(0, Math.min(6, Math.round(d) + 3)); P.push({ L: L, d: d, q: q, n: cnt[q]++ }); a['e' + k] = ['t_ball', { x: 5.3, z: 1.5, y: 0.25, s: 0.66, tint: 'mustard', vis: 0, info: ['One shuffle', 'The difference after swapping the labels: ' + sign(d)] }]; }
  a.real = ['t_flag', { x: CX(diff(LB) + 3), z: 1.0, s: 0.9, tint: 'persimmon', vis: 0, tag: '' }];
  function put(L) { var w = [], r = [], o = {}, at0 = [0, 2, 4, 6, 8, 10], at1 = [1, 3, 5, 7, 9, 11]; L.forEach(function (l, i) { (l ? r : w).push(i); }); at0.forEach(function (n, j) { o['l' + n] = { x: X(w[j]), hop: 0.6 }; }); at1.forEach(function (n, j) { o['l' + n] = { x: X(r[j]), hop: 0.6 }; }); return o; }
  function ball(i) { var o = {}; o['e' + i] = { vis: 1, x: CX(P[i].q), z: 1.5, y: 0.25 + P[i].n * 0.33, hop: 0.8 }; return o; }
  function many(f, t) { var o = {}; for (var i = f; i < t; i++) Object.assign(o, ball(i)); return o; }
  var far = P.filter(function (p) { return Math.abs(p.d) >= Math.abs(diff(LB)) - 1e-9; }).length;
  KT3D.lab('swapped-labels-3d', {
    set: 'trialgarden', view: { dist: 11.8, pitch: 0.62, y: 0.5, z: -0.2 }, actors: a,
    scenes: [
      { tab: 'Shuffle', start: ['Twelve plants, two lamps', 'Yellow labels: white lamp. Plum labels: red-blue lamp. The red-blue ones are ' + sign(diff(LB)) + ' taller on average.'], steps: [
        { t: 'What we saw', p: 'We plant a flag at ' + sign(diff(LB)) + '. Is that a lot?', do: { real: { vis: 1, tag: 'seen: ' + sign(diff(LB)) }, b: { tag: sign(diff(LB)) } } },
        { t: 'Suppose the lamp does nothing', p: 'Then the labels mean nothing, and we may swap them. The plants stay where they are. New difference: ' + sign(P[0].d) + '.', do: G.mix(put(P[0].L), ball(0), { b: { tag: sign(P[0].d) } }) },
        { t: 'Shuffle again', p: 'Now it is ' + sign(P[1].d) + '. This is pure chance at work.', do: G.mix(put(P[1].L), ball(1), { b: { tag: sign(P[1].d) } }) },
        { t: '28 shuffles', p: 'The pile shows what chance alone can do. Mostly it stays near 0. ' + (far ? far + ' of 28 are as extreme as the real one, counting both sides.' : 'None is as extreme as the real one.'), do: G.mix(put(P[27].L), many(2, 28), { b: { tag: '28 shuffles' }, real: { idle: 'glow' } }) }
      ] },
      { tab: 'The mistake', start: ['Shuffling can go wrong', 'This time each pair of neighbours stands on the same table, one plant under each lamp.'], steps: [
        { t: 'Shuffle across all tables', p: 'The labels wander anywhere. Table 1 now has two white ones.', do: G.mix(put(P[3].L), { b: { tag: 'all mixed' } }) },
        { t: 'But the lamps were assigned in pairs', p: 'Every table had one of each. The shuffle has to follow the same rule as the trial.', do: { l0: { idle: 'shake', tone: 'red', tag: 'which table?' }, l1: { idle: 'shake', tone: 'red', tag: 'which table?' } }, pop: ['red', 'Flow broken: a wrong shuffle', 'Shuffle exactly as chance decided in the trial. If lamps were drawn in pairs, only swap within the pairs. If whole gardens were drawn, swap whole gardens.', 0, 'Back to the simple trial'] }
      ] }
    ]
  });
  var tf = function (q, yes, why, no) { return { q: '"' + q + '"', options: [['Right', yes ? why : no], ['Wrong', yes ? no : why]], answer: yes ? 0 : 1 }; };
  BENCH.judge('p-true-false', { word: 'Sentence', items: [
    tf('p = 0.03, so there is a 97% probability that the new feed works.', false, 'p says something about the data in a world without an effect. How likely the effect is also depends on how plausible it was before.', 'That would be P(effect | data). But p starts from "no effect".'),
    tf('If the feed did nothing, we would see a difference like this or a larger one in 3 of 100 trials.', true, 'Exactly this is what p = 0.03 means.', 'Compare it with the definition once more: at least as extreme, if nothing is going on.'),
    tf('p = 0.40. So we have shown that the lamp has no effect.', false, 'You have only shown that the data doesn\'t rule out "no effect". Perhaps it doesn\'t rule out a large one, either.', 'With 5 plants per lamp, you would nearly always get a large p.'),
    tf('Study A has p = 0.001, study B p = 0.04. So the effect in A is larger.', false, 'A may just have had more plants. p mixes the effect and the size of the sample.', 'p isn\'t a measure of size.'),
    tf('With a million visitors, even a difference of 0.01 points can have p < 0.05.', true, 'Yes. That is why you always look at the effect as well.', 'Think of the standard error: it becomes tiny.'),
    tf('We repeat the trial. With p = 0.03 we will get p < 0.05 again with 97% probability.', false, 'If the true effect is as large as the one seen, it is only a little more than one in two.', 'The next sample has its own chance error.'),
    tf('p = 0.049 convinces me, p = 0.051 doesn\'t.', false, 'They say practically the same. The limit is a habit, not a wall.', 'Two results can hardly be more alike.'),
    tf('We tested 40 ads, and two had p < 0.05. That is what I would expect even if no ad worked.', true, '40 × 5% = 2. Right!', 'How many false alarms do 40 tests without an effect give on average?')
  ], end: 'If you got the first and the third right, you are ahead of many a published article.' });
  BENCH.dials('move-line', {
    controls: [{ id: 'e', label: 'True effect', min: 0, max: 4, step: .5, value: 2, fmt: function (x) { return x + ' cm'; } }, { id: 'n', label: 'Plants per group', options: [[10, '10'], [25, '25'], [50, '50'], [100, '100'], [200, '200']], value: 25 }, { id: 'a', label: 'α: false alarms allowed', options: [[.01, '1%'], [.05, '5%'], [.2, '20%']], value: .05 }],
    run: function (v) {
      var se = 5 * Math.sqrt(2 / v.n), z = ST.inv(1 - v.a / 2), k = z * se, pw = 1 - ST.cdf((k - v.e) / se) + ST.cdf((-k - v.e) / se), f = function (m) { return function (x) { return ST.pdf((x - m) / se); }; }, lo = -6, hi = 9, zero = ST.curve(f(0), lo, hi, 300), eff = ST.curve(f(v.e), lo, hi, 300);
      return { pw: pw, html: PLOT({ x: [lo, hi], y: [0, .47], yt: 0, xl: 'measured difference in cm', h: 280, label: 'Two worlds' }, [{ line: zero, c: 'grey' }, { area: ST.curve(f(0), k, hi, 120), c: 'red', o: .55 }, { area: ST.curve(f(0), lo, -k, 120), c: 'red', o: .55 }, v.e ? { area: ST.curve(f(v.e), k, hi, 200), c: 'moss', o: .4 } : null, v.e ? { line: eff, c: 'moss' } : null, { v: k, c: 'ink', dash: 1, w: 2, t: 'limit' }, { v: -k, c: 'ink', dash: 1, w: 2 }, { text: [-4.2, .43, 'grey: no effect'], c: 'grey' }, v.e ? { text: [6.6, .3, 'green: effect ' + v.e + ' cm'], c: 'moss' } : null]),
        cards: [['false alarms (red)', Math.round(v.a * 100) + '%', 'red'], v.e ? ['power (green)', Math.round(pw * 100) + '%', pw >= .8 ? 'moss' : 'mustard'] : ['power', 'no effect here', 'mustard'], v.e ? ['misses', Math.round((1 - pw) * 100) + '%', 'plum'] : ['measured differences beyond the limit', Math.round(v.a * 100) + '%', 'plum']],
        say: !v.e ? 'There is nothing to find. Everything beyond the limit is a false alarm.' : pw >= .8 ? '<b>A trial worth doing.</b> A real effect of this size is found in ' + Math.round(pw * 100) + ' of 100 cases.' : pw < .4 ? 'Most of these trials would find nothing, <b>although the effect is there</b>.' : 'It could go either way. Take more plants, or accept more false alarms.', tone: !v.e ? '' : pw >= .8 ? 'good' : pw < .4 ? 'bad' : '' };
    },
    goals: [['Reach a power of 80% for an effect of 2 cm, with α = 5%.', function (v, r) { return v.e === 2 && v.a === .05 && r.pw >= .8; }], ['Raise the power without a single extra plant (25 per group, effect 2 cm).', function (v, r) { return v.e === 2 && +v.n === 25 && v.a === .2; }], ['Show that 200 plants per group aren\'t enough for 0.5 cm (power under 25%).', function (v, r) { return v.e === .5 && +v.n === 200 && r.pw < .25; }]], tries: [{ n: 100 }, { a: .2 }, { e: .5, n: 200 }]
  });
  function welch(x, y) { var n = x.length, m = y.length, u = Math.pow(ST.sd(x), 2) / n, w = Math.pow(ST.sd(y), 2) / m, t = Math.abs(ST.mean(x) - ST.mean(y)) / Math.sqrt(u + w || 1e-9), df = (u + w) * (u + w) / (u * u / (n - 1) + w * w / (m - 1) || 1e-9), z = 1.96; return t > z + (z * z * z + z) / (4 * df) + (5 * Math.pow(z, 5) + 16 * z * z * z + 3 * z) / (96 * df * df); }
  var memo = {};
  BENCH.dials('break-the-test', {
    controls: [{ id: 'k', label: 'What is wrong with the data?', options: [['ok', 'nothing'], ['skew', 'a long tail'], ['sd', 'unequal scatter'], ['clus', '5 values from each plant'], ['peek', 'looked 5 times, stopped at p < 0.05']], value: 'ok' }, { id: 'n', label: 'Values per group', options: [[10, '10'], [50, '50'], [200, '200']], value: 50 }],
    run: function (v) {
      var key = v.k + v.n, n = +v.n; if (!memo[key]) {
        var g = ST.rng(99), hit = 0, S = 800; for (var s = 0; s < S; s++) {
          var mk = function (j) { if (v.k === 'skew') return ST.seq(n, function () { return Math.exp(1.2 * g.n()); }); if (v.k === 'sd') return ST.seq(n, function () { return g.n(0, j ? 4 : 1); }); if (v.k === 'clus') { var lv = 0; return ST.seq(n, function (i) { if (i % 5 === 0) lv = g.n(0, 2); return lv + g.n(); }); } return ST.seq(n, function () { return g.n(); }); }, x = mk(0), y = mk(1);
          if (v.k === 'peek') { for (var q = 1; q <= 5; q++) { var c = Math.max(2, Math.round(n * q / 5)); if (welch(x.slice(0, c), y.slice(0, c))) { hit++; break; } } } else hit += welch(x, y);
        } memo[key] = hit / S;
      }
      var r = memo[key], cells = ''; for (var i = 0; i < 100; i++) cells += '<rect x="' + (i % 20 * 15 + 2) + '" y="' + (Math.floor(i / 20) * 15 + 2) + '" width="12" height="12" rx="3" fill="' + (i < Math.round(r * 100) ? '#a83422' : '#cdbb92') + '"/>';
      return { r: r, html: '<p style="margin:0 0 8px">100 trials in a world <b>without any effect</b>. Red: the test says p &lt; 0.05 all the same.</p><svg viewBox="0 0 304 78" style="display:block;width:100%;max-width:560px;margin:0 auto" role="img" aria-label="False alarms">' + cells + '</svg>', cards: [['false alarms', (r * 100).toFixed(1) + '%', r > .08 ? 'red' : 'moss'], ['promised', '5%', 'lake']],
        say: { ok: 'Everything as promised: about 5%.', skew: r < .035 ? 'With few values, the test becomes a little too timid. That costs power, but it doesn\'t cry wolf.' : 'Even a long tail does little harm here. The more values, the less it matters.', sd: 'Welch\'s version copes with this. No problem.', clus: '<b>Terrible, and more values don\'t help.</b> The five values from one plant are almost copies of each other, but the test counts them as five pieces of evidence.', peek: '<b>Looking again and again</b> and stopping at the first p &lt; 0.05 multiplies the false alarms. Lesson 15.4 shows how to do it properly.' }[v.k], tone: r > .08 ? 'bad' : 'good' };
    },
    goals: [['Find the problem that makes the most false alarms.', function (v) { return v.k === 'clus'; }], ['Show that a long tail does hardly any harm with 200 values.', function (v) { return v.k === 'skew' && +v.n === 200; }], ['Break the test although all the data is perfect.', function (v) { return v.k === 'peek'; }]], tries: [{ k: 'clus' }, { k: 'skew', n: 200 }, { k: 'peek' }]
  });
  var PR = ['apron', 'window', 'music', 'coffee', 'greeting', 'sign', 'door', 'scent', 'shift', 'moon'], YR = ST.seq(40, function (y) { var g = ST.rng(1000 + y * 7); return PR.map(function () { return Math.max(.001, g.u()); }); });
  function holm(p) { var s = p.slice().sort(function (a, b) { return a - b; }), k = 0; while (k < s.length && s[k] < .05 / (s.length - k)) k++; return p.map(function (x) { return s.slice(0, k).indexOf(x) >= 0; }); }
  BENCH.dials('lucky-colour', {
    controls: [{ id: 'k', label: 'Properties you test', min: 1, max: 10, step: 1, value: 1 }, { id: 'y', label: 'Which year of data?', min: 1, max: 40, step: 1, value: 1 }, { id: 'c', label: 'Correction', options: [['none', 'none'], ['holm', 'Holm']], value: 'none' }],
    run: function (v) {
      var T = function (y) { var p = YR[y].slice(0, v.k); return v.c === 'holm' ? holm(p) : p.map(function (x) { return x < .05; }); }, p = YR[v.y - 1].slice(0, v.k), h = T(v.y - 1), hits = h.filter(Boolean).length, any = YR.filter(function (_, y) { return T(y).some(Boolean); }).length, cells = YR.map(function (_, y) { var on = T(y).some(Boolean); return '<rect x="' + (y % 20 * 15 + 2) + '" y="' + (Math.floor(y / 20) * 15 + 2) + '" width="12" height="12" rx="3" fill="' + (on ? '#a83422' : '#cdbb92') + '"' + (y === v.y - 1 ? ' stroke="#3a2f25" stroke-width="2"' : '') + '/>'; }).join('');
      return { hits: hits, any: any, table: { head: ['property', 'p', 'report?'], rows: p.map(function (x, i) { return [PR[i], x < .001 ? '0.001' : x.toFixed(3), h[i] ? '<b style="color:#a83422">"' + PR[i] + ' changes sales!"</b>' : '']; }) }, html: '<p style="margin:0 0 8px">40 years of pure chance. Red: a year with at least one "discovery".</p><svg viewBox="0 0 304 33" style="display:block;width:100%;max-width:560px" role="img" aria-label="Years with discoveries">' + cells + '</svg>', cards: [['discoveries this year', hits, hits ? 'red' : 'moss'], ['years with a false discovery', any + ' of 40', any > 5 ? 'red' : 'moss'], ['expected', v.c === 'holm' ? 'at most 5%' : Math.round((1 - Math.pow(.95, v.k)) * 100) + '%', 'lake']],
        say: v.c === 'holm' ? 'Corrected, false discoveries become rare again, no matter how many properties you test.' : hits ? '<b>A headline!</b> And complete nonsense: every number here was drawn by lot.' : v.k < 4 ? 'Nothing found. Don\'t give up so soon, test some more properties.' : 'Nothing this year. Try the next one.', tone: hits && v.c === 'none' ? 'bad' : v.c === 'holm' ? 'good' : '' };
    },
    goals: [['Find a "discovery" in pure chance.', function (v, r) { return r.hits > 0; }], ['Test all ten and find out how many of the 40 years are red.', function (v, r) { return v.k === 10 && v.c === 'none'; }], ['Switch on the correction, still with ten tests.', function (v) { return v.k === 10 && v.c === 'holm'; }]], tries: ST.seq(40, function (y) { return { k: 10, y: y + 1 }; }).concat([{ k: 10, c: 'holm' }])
  });
})();
