/* Chapter 10: how sure are we? */
(function () {
  'use strict';
  var G = GREENHOUSE;
  function rng(s) { return FERN.rng(s); }
  function poisson(r, m) { if (m > 60) { var a = 0; for (var i = 0; i < 12; i++) a += r(); return Math.max(0, Math.round(m + (a - 6) * Math.sqrt(m))); } var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  BENCH.dials('same-week', {
    controls: [{ id: 'm', label: 'Orders expected per week', min: 9, max: 900, step: 1, value: 25 }, { id: 's', label: 'Another hundred weeks', options: [['3', 'A'], ['14', 'B'], ['15', 'C']] }],
    run: function (v) {
      var r = rng(+v.s * 7 + 1), L = []; for (var i = 0; i < 100; i++) L.push({ week: i + 1, orders: poisson(r, v.m) }); var q = Math.sqrt(v.m), lo = Math.min.apply(null, L.map(function (x) { return x.orders; })), hi = Math.max.apply(null, L.map(function (x) { return x.orders; })), out = L.filter(function (x) { return x.orders < v.m - 2 * q || x.orders > v.m + 2 * q; }).length;
      return { chart: { type: 'line', x: 'week', y: 'orders', data: L, xt: 'num', band: [v.m - 2 * q, v.m + 2 * q], h: 260, title: 'A hundred weeks in which nothing changed' }, cards: [['Usual swing (root)', q.toFixed(1), 'teal'], ['In percent', (100 * q / v.m).toFixed(0) + '%', 'plum'], ['Smallest week', lo, 'persimmon'], ['Largest week', hi, 'lake'], ['Weeks outside the band', out, 'mustard']], p: q / v.m, say: 'The band is twice the usual swing. Only a few of 100 weeks lie outside, and even they have no reason. ' + (v.m < 40 ? 'With such small numbers the weeks jump wildly.' : v.m > 300 ? 'In percent, everything is calm now.' : '') };
    },
    goals: [['Find a size at which the usual swing is only 5%.', function (v, r) { return Math.abs(r.p - 0.05) < 0.002; }], ['And one at which it is more than 25%.', function (v, r) { return r.p > 0.25; }]], tries: [{ m: 400, s: '3' }, { m: 9, s: '3' }]
  });
  var seeds = [], R = rng(5); for (var i = 0; i < 40; i++) seeds.push(i % 10 < 3 ? 1 : 0); for (i = 39; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = seeds[i]; seeds[i] = seeds[j]; seeds[j] = t; }
  var S = G.names('s', 40), CR = function (i) { return { x: -3.6 + (i % 8) * 0.36, z: -1.1 + Math.floor(i / 8) * 0.42, y: 0.12 }; };
  function layered(i) { return i < 28 ? 0 : 1; }
  function out(list, x, z) { var o = {}; list.forEach(function (k, n) { o['s' + k] = { x: x + (n % 5) * 0.42, z: z + Math.floor(n / 5) * 0.45, y: 0, hop: 1, wait: n * 0.04 }; }); return o; }
  var pick1 = [3, 9, 12, 17, 22, 25, 30, 33, 36, 38], reds = function (L, f) { return L.filter(function (k) { return f(k); }).length; };
  KT3D.lab('scoop-3d', {
    set: 'pottingshed', view: { dist: 12.6, pitch: 0.62, y: 0.4, z: 0.4 },
    actors: G.mix({ tray: ['t_tray', { x: -2.3, z: -0.2, sx: 1.75, sz: 2.1, tint: 'oak', tag: 'all seeds: 30% red', tone: 'dark', tagY: 1.3 }], dish: ['t_tray', { x: 2.8, z: 0.1, sx: 1.25, sz: 1.3, tint: 'teal', tag: 'sample: empty', tone: 'teal', tagY: 1.3 }], hand: ['bot', { x: 0.7, z: 2.3, s: 0.6, ry: 3.1, tag: 'you' }] },
      G.each(S, function (k, i) { return ['t_dot', Object.assign(CR(i), { s: 0.62, tint: seeds[i] ? 'red' : 'cream', info: [seeds[i] ? 'A red seed' : 'A light seed', 'One of the 40 that you see here for 1,000.'] })]; })),
    scenes: [
      { tab: 'Stirred', start: ['A well stirred crate', 'Red and light seeds lie mixed. 30% are red, but imagine that you don\'t know it.'], steps: [
        { t: 'Ten at random', p: 'You take ten from everywhere. <b>' + reds(pick1, function (k) { return seeds[k]; }) + ' of 10</b> are red.', do: G.mix(out(pick1, 2.0, -0.2), { dish: { tag: 'sample: ' + reds(pick1, function (k) { return seeds[k]; }) * 10 + '% red' }, hand: { arm: [1.2, 0] } }) },
        { t: 'Not exact, but close', p: 'With ten seeds, anything from 10% to 50% is normal. With 100 it would be 21% to 39%. The scoop has to be larger, but the crate may be as large as it likes.', do: { dish: { idle: 'glow' }, hand: { arm: [0, 0] } } }
      ] },
      { tab: 'Not stirred', set: G.mix(G.each(S, function (k, i) { return { tint: i >= 28 ? 'red' : 'cream' }; }), { tray: { tag: 'red ones in front' } }), start: ['Nobody has stirred', 'The red seeds lie in front, where the hand reaches first. Still 30% in total.'], steps: [
        { t: 'Ten from the front', p: 'It is quick and handy. <b>10 of 10</b> are red.', do: G.mix(out([28, 29, 30, 31, 32, 33, 34, 35, 36, 37], 2.0, -0.2), { dish: { tag: 'sample: 100% red', tone: 'red' }, hand: { x: -0.2, z: 1.9, arm: [1.2, 1.2] } }) },
        { t: 'A larger scoop?', p: 'Take the next two from the front as well: 12 of 12. More of the same doesn\'t help.', do: G.mix(out([28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39], 2.0, -0.2), { dish: { idle: 'shake' } }), pop: ['red', 'Flow broken: a crooked sample', 'You asked those who stood closest. In a shop these are the regular customers.', 0, 'Stir first'] }
      ] }
    ]
  });
  BENCH.dials('hundred-scoops', {
    controls: [{ id: 'n', label: 'People asked in each survey', options: [['25', '25'], ['100', '100'], ['400', '400']] }, { id: 's', label: 'Another hundred surveys', options: [['1', 'A'], ['2', 'B'], ['3', 'C']] }],
    run: function (v) {
      var r = rng(+v.s * 31 + 4), n = +v.n, hit = 0, L = []; for (var i = 0; i < 100; i++) { var k = 0; for (var q = 0; q < n; q++) if (r() < 0.3) k++; var p = k / n, m = 1.96 * Math.sqrt(p * (1 - p) / n), ok = Math.abs(p - 0.3) <= m; if (ok) hit++; L.push([p, m, ok]); }
      var W = 620, H = 330, x = function (p) { return 30 + Math.max(0, Math.min(0.7, p)) / 0.7 * (W - 60); }, svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A hundred surveys with their ranges" style="width:100%;height:auto;display:block">'; [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].forEach(function (p) { svg += '<line x1="' + x(p) + '" x2="' + x(p) + '" y1="8" y2="306" stroke="' + (p === 0.3 ? '#3a2f25' : '#dccbab') + '" stroke-width="' + (p === 0.3 ? 2 : 1) + '"/><text x="' + x(p) + '" y="324" font-size="13" text-anchor="middle" fill="#6b5a47">' + Math.round(p * 100) + '%</text>'; }); L.forEach(function (l, i) { var y = 11 + i * 2.95; svg += '<line x1="' + x(l[0] - l[1]) + '" x2="' + x(l[0] + l[1]) + '" y1="' + y + '" y2="' + y + '" stroke="' + (l[2] ? '#5fa9a0' : '#a83422') + '" stroke-width="1.8"/><circle cx="' + x(l[0]) + '" cy="' + y + '" r="1.6" fill="' + (l[2] ? '#146b66' : '#a83422') + '"/>'; }); svg += '</svg>';
      return { html: svg, cards: [['Ranges that catch the 30%', hit + ' of 100', 'teal'], ['That miss it', 100 - hit, 'red'], ['Margin', '\u00b1 ' + (100 * 1.96 * Math.sqrt(0.21 / n)).toFixed(0) + ' points', 'mustard']], n: n, say: 'Each line is one survey of ' + n + ' people. The true value is 30%, the dark line. Red ones miss it, without knowing it. ' + (n === 400 ? 'With 400 people the ranges are narrow, but still about 5 of 100 miss.' : 'More people make the ranges narrower, not more often right.') };
    },
    goals: [['Look at 25 and at 400 people: only the width changes.', function (v, r) { return r.n === 400; }]], tries: [{ n: '400', s: '1' }]
  });
  BENCH.dials('two-shelves', {
    controls: [{ id: 'd', label: 'Real gap that you saw', min: 0, max: 8, step: 0.5, value: 5, fmt: function (x) { return x + ' points'; } }, { id: 'n', label: 'Customers per shelf', options: [['100', '100'], ['500', '500'], ['4000', '4,000']], value: '500' }],
    run: function (v) {
      var n = +v.n, r = rng(n + 9), L = [], more = 0, p = 0.115, sd = Math.sqrt(p * (1 - p) * 2 / n); for (var i = 0; i < 1000; i++) { var a = 0; for (var k = 0; k < 12; k++) a += r(); var g = (a - 6) * sd * 100; L.push({ gap: Math.round(g * 100) / 100 }); if (Math.abs(g) >= v.d) more++; } var P = more / 1000;
      return { chart: { type: 'hist', data: L, x: 'gap', bins: 31, h: 260, title: '1,000 times shuffled: gaps that chance makes by itself' }, cards: [['Your gap', v.d + ' points', 'persimmon'], ['Chance alone does this in', (100 * P).toFixed(P < 0.01 ? 1 : 0) + '% of the cases', P < 0.05 ? 'moss' : 'mustard'], ['p-value', P < 0.001 ? 'below 0.001' : P.toFixed(3), 'lake']], P: P, say: P < 0.05 ? 'Chance alone rarely gives such a gap. The shelf probably matters. Now ask: are ' + v.d + ' points worth it?' : 'Such a gap appears often, even if the shelves are the same. With this data you can\'t tell.', tone: P < 0.05 ? 'good' : '' };
    },
    goals: [['A gap of 3 points that is <b>not</b> convincing.', function (v, r) { return v.d === 3 && r.P >= 0.05; }], ['The same 3 points, convincing.', function (v, r) { return v.d === 3 && r.P < 0.05; }], ['A gap of 1 point that isn\'t chance, or nearly so: is it worth a new shelf?', function (v, r) { return v.d <= 1.5 && v.d >= 1 && r.P < 0.05; }]], tries: [{ d: 3, n: '100' }, { d: 3, n: '4000' }, { d: 1.5, n: '4000' }]
  });
  BENCH.dials('funnel-dots', {
    controls: [{ id: 'm', label: 'Show only products sold at least', min: 0, max: 200, step: 10, value: 0, fmt: function (x) { return x + ' times'; } }],
    run: function (v) {
      var r = rng(42), L = []; for (var i = 0; i < 90; i++) { var n = Math.round(5 + Math.pow(r(), 2.2) * 800), k = 0; for (var q = 0; q < n; q++) if (r() < 0.05) k++; if (n >= v.m) L.push({ sold: n, rate: k / n }); } var hi = Math.max.apply(null, L.map(function (x) { return x.rate; })), lo = Math.min.apply(null, L.map(function (x) { return x.rate; }));
      return { chart: { type: 'scatter', x: 'sold', y: 'rate', data: L, fy: '0%', y0: 0, ymax: 0.3, refs: [{ v: 0.05, text: 'true rate: 5%' }], h: 290, xTitle: 'pieces sold', yTitle: 'return rate' }, cards: [['Highest rate', (hi * 100).toFixed(0) + '%', 'red'], ['Lowest rate', (lo * 100).toFixed(0) + '%', 'teal'], ['Products', L.length, 'lake']], hi: hi, say: v.m < 50 ? 'All products are equally good. Still, the small ones on the left scatter between 0% and a fifth. A ranking would only list small ones at both ends.' : 'With enough cases, all of them come close to the truth of 5%.', tone: v.m >= 100 ? 'good' : '' };
    },
    goals: [['Find a minimum number at which no rate is above 10% any more.', function (v, r) { return r.hi <= 0.1; }]], tries: [{ m: 200 }]
  });
  var H1 = [0.9, 1.1, 0.8, 1.0, 1.7, 0.95, 1.15, 0.6, 1.05, 0.9], H2 = [1.05, 0.85, 1.1, 0.95, 1.0, 1.3, 0.9, 1.0, 0.75, 1.2], P10 = G.names('p', 10);
  function grow(H) { return G.each(P10, function (k, i) { return { sy: H[i], sx: 1, sz: 1 }; }); }
  KT3D.lab('lucky-pot-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.36, y: 0.9, z: 0 },
    actors: G.mix(G.each(P10, function (k, i) { return ['t_bloom', { x: -4.5 + i, z: 0, sy: 0.4, tint: 'rose', tag: '', info: ['Pot ' + (i + 1), 'The same soil, the same seed, the same water as all the others.'] }]; }), { gold: ['t_seal', { x: -0.5, z: 1.5, s: 0.9, tint: 'gold', vis: 0, tag: 'pot of the month', tone: 'mustard' }], bad: ['t_seal', { x: 2.5, z: 1.5, s: 0.9, tint: 'grey', vis: 0, tag: 'told off', tone: 'grey' }] }),
    scenes: [{ tab: 'Two rounds', start: ['Ten equal pots', 'The same seed, the same soil, the same water. Only luck is different: a little more sun, a stronger grain.'], steps: [
      { t: 'Round 1', p: 'Pot 5 is by far the tallest, pot 8 the smallest. Omar looks for reasons.', do: G.mix(grow(H1), { p4: { sy: H1[4], idle: 'glow' }, p7: { sy: H1[7] } }) },
      { t: 'Praise and blame', p: 'Pot 5 gets a gold label, pot 8 a telling-off.', do: { gold: { vis: 1 }, bad: { vis: 1 }, p4: { idle: '' } } },
      { t: 'Round 2', p: 'New seeds in all pots. Pot 5 is now average. Pot 8 as well.', do: G.mix(grow(H2), { gold: { idle: 'shake' } }) },
      { t: 'What Omar concludes', p: '"The gold label has made it lazy, and the telling-off has helped." But nothing has worked here except <b>luck, which doesn\'t repeat itself</b>.', do: { p5: { idle: 'glow' } }, pop: ['red', 'Careful: regression to the mean', 'After an extreme value, a more ordinary one follows most of the time, whatever you do.', 'close', 'Understood'] }
    ] }]
  });
  BENCH.judge('judge-the-survey', { word: 'Survey', items: [
    { q: '"94% are satisfied with our repair service." 2,000 letters were sent, 110 came back. The main problem?', options: [['94% is too high', 'It may be right for those who answered.'], ['Only 5.5% answered: we don\'t know what the others think', 'Exactly. The rate of answers belongs next to the result.'], ['2,000 are too few', 'The number sent out is large enough.']], answer: 1 },
    { q: '"Would you buy our plants in recycled pots?" 88% say yes. Rosa wants to change all pots tomorrow.', options: [['Good, 88% is clear', 'Clear answers to a question that costs nothing.'], ['One should ask for the colour as well', 'That doesn\'t solve the problem.'], ['It asks for good intentions. Better: put both pots on the shelf and count', 'Yes. What people do is worth more than what they say they would do.']], answer: 2 },
    { q: 'A survey at the till, by the cashier: "Were you satisfied with me today?" 99% yes.', options: [['Hardly anyone says no to somebody\'s face', 'Right. Who asks, and how, changes the answer.'], ['The cashier is excellent', 'Perhaps. But this survey couldn\'t have shown anything else.'], ['1% is worrying', 'With this way of asking even a bad cashier would get 95%.']], answer: 0 },
    { q: '400 random customers, one question by e-mail and one reminder, 210 answers. "How many days ago did you last water your plants?"', options: [['Useless, since not everybody answered', 'With 53%, that is a very good rate.'], ['A solid survey: random, many answers, a question about something that happened', 'Yes. There is still a margin of about 7 points, but you can work with that.'], ['Nobody remembers it', 'Better than "how often per month", which nobody has ever counted.']], answer: 1 },
    { q: '"Satisfaction has risen from 4.1 to 4.2!" Last time 60 people answered, this time 55.', options: [['A success', 'With 55 answers, a tenth is well within what chance does.'], ['It should be 4.5', 'That is a wish, not a check.'], ['Too small a change for so few answers', 'Right. "Unchanged" is the honest headline.']], answer: 2 }
  ], end: 'Who was asked, who answered, what was the question, how many were there? With these four, you see through most surveys.' });
})();
