/* Chapter 11: relationships and causes. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  function rng(s) { return FERN.rng(s); }
  function bell(r) { var a = 0; for (var i = 0; i < 12; i++) a += r(); return a - 6; }
  function corr(P) { var n = P.length, mx = 0, my = 0, a = 0, b = 0, c = 0; P.forEach(function (p) { mx += p[0] / n; my += p[1] / n; }); P.forEach(function (p) { a += (p[0] - mx) * (p[1] - my); b += (p[0] - mx) * (p[0] - mx); c += (p[1] - my) * (p[1] - my); }); return { r: b && c ? a / Math.sqrt(b * c) : 0, slope: b ? a / b : 0, cut: my - (b ? a / b : 0) * mx, sum: c }; }
  // points on paper: o = { x: [from, to], y: [from, to], xs, ys: values on the axes, xt, yt: titles, line: [slope, intercept], left: true (draws the leftovers), title, w, h }
  function dots(P, o) {
    var W = o.w || 640, H = o.h || 340, L = o.ys ? 46 : 16, B = o.xs ? 42 : 14, T = o.title ? 30 : 12, x = function (v) { return L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (W - L - 14); }, y = function (v) { return H - B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (H - B - T); }, F = o.f || 13;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.alt || o.title || 'Scatter plot') + '" style="width:100%;height:auto;display:block">';
    if (o.title) s += '<text x="' + L + '" y="18" font-size="' + (F + 2) + '" font-weight="700" fill="#3a2f25">' + o.title + '</text>';
    (o.ys || []).forEach(function (v) { s += '<line x1="' + L + '" x2="' + (W - 14) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#dccbab"/><text x="' + (L - 7) + '" y="' + (y(v) + 4) + '" font-size="' + F + '" text-anchor="end" fill="#6b5a47">' + v + '</text>'; });
    (o.xs || []).forEach(function (v) { s += '<text x="' + x(v) + '" y="' + (H - B + 17) + '" font-size="' + F + '" text-anchor="middle" fill="#6b5a47">' + v + '</text>'; });
    s += '<line x1="' + L + '" x2="' + (W - 14) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" stroke="#8a7760"/>';
    if (o.xt) s += '<text x="' + (W - 14) + '" y="' + (H - 6) + '" font-size="' + F + '" text-anchor="end" fill="#3a2f25" font-weight="600">' + o.xt + '</text>';
    if (o.line) { var f = function (v) { return o.line[0] * v + o.line[1]; }; if (o.left) P.forEach(function (p) { s += '<line x1="' + x(p[0]) + '" x2="' + x(p[0]) + '" y1="' + y(p[1]) + '" y2="' + y(Math.max(o.y[0], Math.min(o.y[1], f(p[0])))) + '" stroke="#b04a1c" stroke-width="2" stroke-dasharray="4 3"/>'; });
      var a = o.x[0], b = o.x[1], cut = function (v) { var q = f(v); return o.line[0] === 0 ? v : q > o.y[1] ? (o.y[1] - o.line[1]) / o.line[0] : q < o.y[0] ? (o.y[0] - o.line[1]) / o.line[0] : v; }; a = cut(a); b = cut(b); if (a >= o.x[0] - 0.01 && b <= o.x[1] + 0.01 && a < b) s += '<line x1="' + x(a) + '" x2="' + x(b) + '" y1="' + y(f(a)) + '" y2="' + y(f(b)) + '" stroke="#146b66" stroke-width="3" stroke-linecap="round"/>'; }
    P.forEach(function (p) { s += '<circle cx="' + x(p[0]).toFixed(1) + '" cy="' + y(p[1]).toFixed(1) + '" r="' + (o.r || 5) + '" fill="' + (p[2] || '#2f6791') + '" stroke="#f6eddb" stroke-width="1.5"/>'; }); return s + '</svg>';
  }
  function cloud(r, seed, n) { var R = rng(seed), P = []; for (var i = 0; i < (n || 80); i++) { var a = bell(R), b = r * a + Math.sqrt(1 - r * r) * bell(R); P.push([Math.max(-3.2, Math.min(3.2, a)), Math.max(-3.2, Math.min(3.2, b))]); } return P; }
  var AX = { x: [-3.5, 3.5], y: [-3.5, 3.5], w: 560, h: 330 };
  function curve() { var R = rng(8), P = []; for (var i = 0; i < 80; i++) { var a = -3 + i * 6 / 79; P.push([a, 2.6 - a * a * 0.6 + bell(R) * 0.25]); } return P; }
  function two() { var A = cloud(0, 4, 40).map(function (p) { return [-1.8 + p[0] * 0.42, -1.6 + p[1] * 0.42]; }), B = cloud(0, 9, 40).map(function (p) { return [1.8 + p[0] * 0.42, 1.6 + p[1] * 0.42, '#b04a1c']; }); return A.concat(B); }
  function rOf(P) { return corr(P).r.toFixed(2).replace('-', '−'); }
  BENCH.judge('guess-correlation', { word: 'Cloud', items: [
    { q: 'What is r here?', html: function () { return dots(cloud(0.9, 3), AX); }, options: [['About 0.9', 'Yes, it is ' + '0.9: a narrow cloud that rises.'], ['About 0.4', 'At 0.4 the cloud would be much wider.'], ['About −0.9', 'The cloud rises, so r is positive.']], answer: 0 },
    { q: 'And here?', html: function () { return dots(cloud(-0.6, 12), AX); }, options: [['About 0.6', 'It falls from left to right, so the sign is a minus.'], ['About −0.6', 'Right: falling, with a clear spread.'], ['About −1', 'Then all points would lie on one line.']], answer: 1 },
    { q: 'A wide cloud.', html: function () { return dots(cloud(0.3, 21), AX); }, options: [['0', 'Nearly. But look at the corners: at the lower right and the upper left there is less.'], ['About 0.8', 'Compare it with the first cloud.'], ['About 0.3', 'Yes. This is how little a "correlation of 0.3" looks like. Remember it when you read the news.']], answer: 2 },
    { q: 'What is r for this shape?', html: function () { return dots(curve(), AX); }, options: [['About 0, although the connection is very strong', 'Right. r only looks for straight lines. The left half rises, the right half falls, and both cancel each other out.'], ['About 0.9: one can see a clear shape', 'The shape is clear, but it isn\'t a line.'], ['Can\'t be calculated', 'It can. The result is just useless.']], answer: 0 },
    { q: 'Two shops, two colours. All points together give r = 0.9 or so. What do you say?', html: function () { return dots(two(), AX); }, options: [['A strong connection', 'Look at one colour alone: does it rise?'], ['Inside each shop there is no connection. Only the difference between the shops makes the 0.9', 'Exactly. One would have to look at each shop by itself.'], ['The orange points are wrong', 'They are simply another shop.']], answer: 1 }
  ], end: 'First the picture, then the number. Never the other way round.' });

  var AN = (function () { var x = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5]; return [['1: a line with a spread', x, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]], ['2: a curve', x, [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74]], ['3: a line and one stranger', x, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]], ['4: one point decides', [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]]].map(function (s) { return { t: s[0], P: s[1].map(function (v, i) { return [v, s[2][i]]; }) }; }); })();
  BENCH.dials('anscombe', {
    controls: [{ id: 's', label: 'Data set', options: [['0', '1'], ['1', '2'], ['2', '3'], ['3', '4']] }, { id: 'l', label: 'Line through the points', options: [['off', 'off'], ['on', 'on']] }],
    run: function (v) { var A = AN[+v.s], c = corr(A.P); return { html: dots(A.P, { x: [2, 20], y: [2, 14], xs: [4, 8, 12, 16, 20], ys: [4, 8, 12], line: v.l === 'on' ? [c.slope, c.cut] : null, title: 'Data set ' + A.t, r: 7, h: 320 }), cards: [['Average of x', '9.00'], ['Average of y', '7.50'], ['Correlation', c.r.toFixed(2)], ['Line', 'y = ' + c.cut.toFixed(1) + ' + ' + c.slope.toFixed(1) + 'x']], s: v.s, l: v.l, say: 'The four cards don\'t change. The picture does. ' + ['Here r describes the points well.', 'Here a curve would be right, not a line.', 'Without the one point at the top, all others lie exactly on a line.', 'Without the point on the right, there would be no line at all.'][+v.s] }; },
    goals: [['Switch on the line and look at data set 4.', function (v, r) { return r.s === '3' && r.l === 'on'; }], ['Look at data set 2 with the line.', function (v, r) { return r.s === '1' && r.l === 'on'; }]], tries: [{ s: '3', l: 'on' }, { s: '1', l: 'on' }]
  });

  var CAFE = (function () { var R = rng(17), P = []; for (var i = 0; i < 14; i++) { var t = 13 + i * 1.4; P.push([t, Math.round((t - 11.8) * 1.7 + bell(R) * 3.2)]); } return P; })(), best = corr(CAFE);
  function sq(a, b) { return CAFE.reduce(function (s, p) { var d = p[1] - (a * p[0] + b); return s + d * d; }, 0); }
  BENCH.dials('fit-by-hand', {
    controls: [{ id: 'a', label: 'Slope: coffees per degree', min: 0, max: 3, step: 0.1, value: 0.5, fmt: function (x) { return x.toFixed(1); } }, { id: 'b', label: 'Height at 22 degrees', min: 0, max: 40, step: 1, value: 25, fmt: function (x) { return x + ' coffees'; } }],
    run: function (v) { var cut = v.b - v.a * 22, q = sq(v.a, cut), m = sq(best.slope, best.cut), r2 = 1 - q / best.sum; return { html: dots(CAFE, { x: [12, 33], y: [0, 45], xs: [15, 20, 25, 30], ys: [0, 10, 20, 30, 40], line: [v.a, cut], left: true, xt: 'highest temperature in °C', title: 'Iced coffees per day', r: 6 }), cards: [['Squares of the leftovers', Math.round(q).toLocaleString('en-US'), q < m * 1.1 ? 'moss' : 'persimmon'], ['The best possible', Math.round(m).toLocaleString('en-US'), 'teal'], ['Explained by the line (R²)', (Math.max(0, r2) * 100).toFixed(0) + '%', 'lake']], q: q / m, say: q < m * 1.1 ? 'Hardly any better is possible. The program finds slope ' + best.slope.toFixed(2) + ' and a height of ' + (best.slope * 22 + best.cut).toFixed(1) + '.' : 'The dashed lines are the leftovers. Long ones count most of all, because they are squared.', tone: q < m * 1.1 ? 'good' : '' }; },
    goals: [['Get the squares to at most 10% above the best possible.', function (v, r) { return r.q <= 1.1; }]], tries: [{ a: Math.round(best.slope * 10) / 10, b: Math.round(best.slope * 22 + best.cut) }]
  });

  var K = 0.03;
  KT3D.lab('behind-both-3d', {
    set: 'plantshop', view: { dist: 13, pitch: 0.36, y: 1.2, z: 0 },
    actors: G.mix({ sun: ['t_dot', { x: 0, y: 3.4, z: -0.6, s: 3.4, tint: 'gold', idle: 'glow', tag: 'sunshine', tone: 'mustard', info: ['The hidden cause', 'It drives both of them. In the table with ice cream and sunburn, it has no column.'] }],
      ice: ['t_hedge', { x: -3, z: 0.3, sy: 1.5, sx: 1.2, sz: 1.2, tint: 'rose', tag: '50 ice creams', tone: 'rose', info: ['Ice creams sold', 'The height shows the number.'] }], burn: ['t_hedge', { x: 3, z: 0.3, sy: 1.2, sx: 1.2, sz: 1.2, tint: 'persimmon', tag: '12 sunburns', tone: 'persimmon', info: ['Sunburns at the pharmacy', 'The height shows the number.'] }] },
      { l1: ['line', { a: 'sun', b: 'ice', tint: 'mustard' }], l2: ['line', { a: 'sun', b: 'burn', tint: 'mustard' }], hand: ['bot', { x: -4.6, z: 1.9, s: 0.6, ry: 2.6, tag: 'you' }] }),
    scenes: [
      { tab: 'Together', start: ['A sunny day', 'Many ice creams, many sunburns.'], steps: [
        { t: 'Clouds', p: 'The sun goes behind the clouds. <b>Both</b> fall.', do: { sun: { s: 1.3, tint: 'grey', idle: '', tag: 'clouds', tone: 'grey' }, ice: { sy: 0.45, tag: '15 ice creams' }, burn: { sy: 0.15, tag: '2 sunburns' } } },
        { t: 'Heat', p: 'The sun is back, stronger than ever. <b>Both</b> rise. Whoever only sees the two columns must think that one of them drives the other.', do: { sun: { s: 4, tint: 'gold', idle: 'glow', tag: 'sunshine', tone: 'mustard' }, ice: { sy: 2.1, tag: '70 ice creams' }, burn: { sy: 1.5, tag: '15 sunburns' } } }
      ] },
      { tab: 'Pull at one', set: { sun: { s: 1.3, tint: 'grey', idle: '', tag: 'clouds', tone: 'grey' }, ice: { sy: 0.45, tag: '15 ice creams' }, burn: { sy: 0.15, tag: '2 sunburns' } }, start: ['A cloudy day', 'Now you test it: you move only one thing, by yourself.'], steps: [
        { t: 'Free ice cream', p: 'You give away 60 ice creams. The left one shoots up.', do: { hand: { arm: [1.4, 1.4] }, ice: { sy: 2.2, tag: '75 ice creams', idle: 'glow' } } },
        { t: 'Does the other follow?', p: 'Still <b>2 sunburns</b>. Ice cream isn\'t the cause.', do: { ice: { idle: '' }, burn: { idle: 'shake' }, hand: { arm: [0, 0] } }, pop: ['red', 'Flow broken: the wrong lever', 'Both rise and fall together, but no rope runs from one to the other.', 2, 'Pull at the sun'] }
      ] },
      { tab: 'The real lever', set: { sun: { s: 1.3, tint: 'grey', idle: '', tag: 'clouds', tone: 'grey' }, ice: { sy: 0.45, tag: '15 ice creams' }, burn: { sy: 0.15, tag: '2 sunburns' } }, start: ['Back to the cloudy day', 'What happens if you move the sun?'], steps: [
        { t: 'The sun comes out', p: 'Both follow. The ropes run from here.', do: { sun: { s: 3.6, tint: 'gold', idle: 'glow', tag: 'sunshine', tone: 'mustard' }, ice: { sy: 1.8, tag: '60 ice creams' }, burn: { sy: 1.3, tag: '13 sunburns' } } },
        { t: 'What this is good for', p: 'If you want fewer sunburns, don\'t ban ice cream. Hand out <b>sun cream on sunny days</b>.', do: { burn: { sy: 0.3, tag: '3 sunburns', idle: 'glow' }, hand: { x: 1.4, z: 2, arm: [1.2, 0] } } }
      ] }
    ]
  });

  BENCH.dials('new-sign', {
    controls: [{ id: 'm', label: 'Mill Lane after the new sign (before: 40)', min: 28, max: 60, step: 1, value: 52, fmt: function (x) { return x + ' orders'; } }, { id: 'h', label: 'Harbour Street, no sign (before: 60)', min: 42, max: 84, step: 1, value: 69, fmt: function (x) { return x + ' orders'; } }],
    run: function (v) {
      var e = 40 * v.h / 60, d = v.m - e, L = [{ week: 'before', shop: 'Mill Lane', orders: 40 }, { week: 'after', shop: 'Mill Lane', orders: v.m }, { week: 'before', shop: 'Harbour Street', orders: 60 }, { week: 'after', shop: 'Harbour Street', orders: v.h }, { week: 'before', shop: 'Mill Lane without a sign', orders: 40 }, { week: 'after', shop: 'Mill Lane without a sign', orders: Math.round(e * 10) / 10 }];
      return { chart: { type: 'line', x: 'week', y: 'orders', color: 'shop', data: L, xt: 'cat', y0: 0, h: 270, title: 'Orders per week', colors: { 'Mill Lane': '#b04a1c', 'Harbour Street': '#2f6791', 'Mill Lane without a sign': '#8a7760' } }, cards: [['Change in Mill Lane', (v.m >= 40 ? '+' : '−') + Math.abs(v.m - 40), 'persimmon'], ['Change in Harbour Street', (v.h >= 60 ? '+' : '−') + Math.round(Math.abs(v.h / 60 - 1) * 100) + '%', 'lake'], ['Expected without a sign', e.toFixed(0), 'plum'], ['Left for the sign', (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(0), Math.abs(d) < 1.5 ? 'mustard' : d > 0 ? 'moss' : 'red']], d: d, say: Math.abs(d) < 1.5 ? 'Mill Lane did what it would have done anyway. The sign has probably brought nothing.' : d > 0 ? 'More than expected. This part may be due to the sign, if nothing else changed in Mill Lane only.' : 'Less than expected. Perhaps the sign covers the shop window?', tone: Math.abs(d) < 1.5 ? '' : d > 0 ? 'good' : 'bad' };
    },
    goals: [['Mill Lane rises by 12, and still the sign has brought nothing.', function (v, r) { return v.m === 52 && Math.abs(r.d) < 1.5; }], ['Mill Lane falls, and still the sign has helped.', function (v, r) { return v.m < 40 && r.d > 2; }]], tries: [{ m: 52, h: 78 }, { m: 36, h: 45 }]
  });

  function res(a, b, c, d, more) { return { head: ['Version', 'Visitors', 'Buyers', 'Rate'].concat(more ? [more[0]] : []), rows: [['A (old)', a.toLocaleString('en-US'), b, (100 * b / a).toFixed(1) + '%'].concat(more ? [more[1]] : []), ['B (new)', c.toLocaleString('en-US'), d, (100 * d / c).toFixed(1) + '%'].concat(more ? [more[2]] : [])] }; }
  BENCH.judge('ship-or-not', { word: 'Test', items: [
    { q: '<b>Larger pictures.</b> Two weeks, by chance. The difference lies between 0.2 and 1.8 points. Rebuilding costs nothing.', table: res(4980, 199, 5020, 251), options: [['Introduce it', 'Yes. The range doesn\'t contain 0, the groups are alike in size, and it is free.'], ['Test for another month', 'Even at the lower end it helps, and it costs nothing. What are you waiting for?'], ['Throw it away', 'Then you give up a quarter more buyers.']], answer: 0 },
    { q: '<b>A green button.</b> One week. The difference lies between −2.6 and +3.8 points.', table: res(610, 25, 598, 28), options: [['Introduce it, 0.6 points are 0.6 points', 'The range reaches from much worse to much better.'], ['No difference: green doesn\'t work', 'The test can\'t say that either. It was much too small.'], ['Nothing is decided: too few visitors', 'Right. Let it run on, or drop it if it isn\'t worth it.']], answer: 2 },
    { q: '<b>A countdown: "Only 2 hours left!"</b> Two weeks, by chance.', table: res(8010, 320, 7960, 414, ['Returned', '3%', '14%']), options: [['Introduce it: many more buyers', 'Read the last column.'], ['No: many of them send it back, and the countdown isn\'t even true', 'Yes. Sales alone aren\'t the goal. And customers remember being tricked.'], ['Test a countdown with 1 hour', 'That would make it worse.']], answer: 1 },
    { q: '<b>A new start page.</b> Planned as 50:50.', table: res(6200, 248, 4100, 205), options: [['Introduce it: 5% against 4%', 'First look at the visitors.'], ['The groups differ far too much in size: find the mistake first', 'Right. Perhaps the new page didn\'t load on old phones, and these visitors are missing.'], ['Take the smaller group times 1.5', 'That doesn\'t bring the missing visitors back.']], answer: 1 },
    { q: '<b>A shorter form.</b> Ida looks in every morning. On day 4 of 14, B is ahead for the first time: p = 0.04. "Let\'s stop, we have a winner!"', table: res(1420, 57, 1405, 79), options: [['Run it to the end as planned', 'Exactly. With a look every day, chance produces a "winner" far too often.'], ['Stop, p is below 0.05', 'That only counts for a single look at the planned end.'], ['Stop and introduce A', 'There is no reason for this either.']], answer: 0 }
  ], end: 'Same size? How large? How certain? Worth it? And what about the other numbers? Five questions, always in this order.' });
})();
