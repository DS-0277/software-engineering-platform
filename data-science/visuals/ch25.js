/* Chapter 25: forecasting. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  function line(series, o) { // a small time chart: series = [[values, colour, dashed, from]]
    o = o || {}; var W = 560, H = o.h || 170, L = 34, all = [], n = 0; series.forEach(function (s) { s[0].forEach(function (v) { if (v != null) all.push(v); }); n = Math.max(n, s[0].length + (s[3] || 0)); });
    var lo = o.lo != null ? o.lo : Math.min.apply(0, all), hi = o.hi != null ? o.hi : Math.max.apply(0, all), X = function (i) { return L + (W - L - 8) * i / (n - 1); }, Y = function (v) { return H - 20 - (H - 34) * (v - lo) / (hi - lo || 1); };
    var g = '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="12" fill="#f3e6cb"/>';
    (o.bands || []).forEach(function (b) { g += '<rect x="' + X(b[0]) + '" y="8" width="' + (X(b[1]) - X(b[0])) + '" height="' + (H - 28) + '" rx="5" fill="' + b[2] + '" opacity=".35"/>'; });
    [lo, (lo + hi) / 2, hi].forEach(function (v) { g += '<line x1="' + L + '" x2="' + (W - 8) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#d8c397"/><text x="' + (L - 5) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="#4a3a28">' + Math.round(v) + '</text>'; });
    series.forEach(function (s) { g += '<polyline fill="none" stroke="' + s[1] + '" stroke-width="' + (s[4] || 2) + '" stroke-linejoin="round"' + (s[2] ? ' stroke-dasharray="5 4"' : '') + ' points="' + s[0].map(function (v, i) { return v == null ? '' : X(i + (s[3] || 0)).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ') + '"/>'; });
    if (o.x) g += '<text x="' + (W - 10) + '" y="' + (H - 6) + '" font-size="11" text-anchor="end" fill="#4a3a28">' + o.x + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block" role="img" aria-label="' + (o.label || 'A curve over time') + '">' + g + '</svg>';
  }
  function acf(v, k) { var m = ST.mean(v), a = 0, b = 0; v.forEach(function (x, i) { b += (x - m) * (x - m); if (i >= k) a += (x - m) * (v[i - k] - m); }); return a / b; }
  function diff(v) { return v.slice(1).map(function (x, i) { return x - v[i]; }); }
  function pair(v) { var d = diff(v); function r(x) { return [1, 2, 7].map(function (k) { return acf(x, k).toFixed(2); }); } return line([[v, '#146b66']], { x: 'day', label: 'A series of 120 days' }) + '<table style="width:100%;margin-top:8px;border-collapse:collapse;text-align:center"><tr><th style="text-align:left">Echo at lag</th><th>1</th><th>2</th><th>7</th></tr>' + [['the values', r(v)], ['the differences', r(d)]].map(function (q) { return '<tr><td style="text-align:left">' + q[0] + '</td>' + q[1].map(function (x) { return '<td><b>' + x + '</b></td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  function make(seed, f) { var g = ST.rng(seed), o = [], s = {}; for (var i = 0; i < 120; i++) o.push(f(g, i, s)); return o; }
  var walk = function (g, i, s) { s.v = (s.v == null ? 50 : s.v) + g.n(0, 2); return s.v; };
  BENCH.judge('real-or-walk', { word: 'curve', items: [
    { q: 'A trend and a turning point?', html: pair(make(12, walk)), options: [['A random walk', 'The values echo strongly, the differences don\'t at all. The "trend" is only chance added up.'], ['A real pattern', 'It looks like one. But look at the differences: no echo at all.']], answer: 0 },
    { q: 'Up and down like a saw', html: pair(make(8, function (g, i) { return 50 + [-9, -5, -2, 1, 6, 13, -4][i % 7] + g.n(0, 2.5); })), options: [['A random walk', 'A walk has no echo at lag 7 in its differences.'], ['A real pattern', 'A strong echo at lag 7, also in the differences: a week. You can forecast this.']], answer: 1 },
    { q: 'It only jitters', html: pair(make(5, function (g) { return 50 + g.n(0, 5); })), options: [['White noise: forecast the mean', 'No echo in the values. The −0.5 of the differences at lag 1 comes from taking differences of noise.'], ['A random walk: forecast the last value', 'With a walk, the values themselves would echo strongly.']], answer: 0 },
    { q: 'It always comes back', html: pair(make(21, function (g, i, s) { s.v = .75 * (s.v || 0) + g.n(0, 3); return 50 + s.v; })), options: [['An echo that fades', 'Clear at lag 1, weaker at lag 2, gone at lag 7. Tomorrow resembles today, but in two weeks you only know the mean.'], ['White noise', 'At lag 1 there is a clear echo.']], answer: 0 },
    { q: 'The price of a rare plant', html: pair(make(33, walk)), options: [['It will go on like this', 'The differences have no memory. The last direction says nothing about the next.'], ['The best forecast is the last value', 'Yes. The differences are noise, so this is a random walk.']], answer: 1 },
    { q: 'Growth with jitter', html: pair(make(44, function (g, i) { return 40 + .22 * i + g.n(0, 2.6); })), options: [['A real trend', 'Around the line there is only noise, and the differences at lag 1 are near −0.5: after a jump up, it goes back to the line. A walk doesn\'t do this.'], ['A random walk', 'Then the differences would be near 0 at lag 1. Here they are clearly negative.']], answer: 0 }
  ], end: 'Look at the differences: no echo at all means a random walk. An echo at 7 means a week. About −0.5 at lag 1 means noise around a fixed line.' });
  // three layers
  var W7 = [-.35, -.3, -.15, 0, .3, .75, -.25], D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], X7 = function (i) { return -3.6 + i * 1.2; }, a = {}, LV = 1.3;
  D.forEach(function (d, i) {
    a['l' + i] = ['t_block', { x: X7(i), z: .2, sx: 1.4, sz: 1.5, sy: LV * 2, tint: 'teal', info: ['Level', 'Where are we now, without weekday?'] }];
    a['t' + i] = ['t_block', { x: X7(i), y: LV, z: .2, sx: 1.4, sz: 1.5, sy: .04, tint: 'mustard', vis: 0, info: ['Trend', 'Added per step.'] }];
    a['s' + i] = ['t_block', { x: X7(i), y: LV, z: .2, sx: 1.4, sz: 1.5, sy: .04, tint: 'persimmon', vis: 0, info: ['Season', d + ': above or below the average.'] }];
    a['c' + i] = ['t_mark', { x: X7(i), z: 1.5, s: .55, tint: 'oak', tag: d, tagY: .1 }];
  });
  a.b = ['t_board', { x: 0, z: -3.7, s: 1, tag: 'next week', tagY: 3.1 }];
  function each(f) { var o = {}; D.forEach(function (d, i) { f(o, i, d); }); return o; }
  function col(tr, se, lv) { lv = lv || LV; return each(function (o, i) { var t = tr * (i + 1), s = se ? W7[i] : 0, low = Math.min(0, s), h = lv + low; o['l' + i] = { sy: 2 * Math.max(.05, h), y: 0 }; o['t' + i] = { vis: tr > 0 ? 1 : 0, y: h, sy: 2 * Math.max(.02, t) }; o['s' + i] = { vis: s > 0 ? 1 : 0, y: h + t, sy: 2 * Math.max(.02, s) }; }); }
  KT3D.lab('three-layers-3d', {
    set: 'weather', view: { dist: 10.6, pitch: .3, y: 1.15, z: .1 }, actors: a,
    scenes: [
      { tab: 'Stack the week', start: ['Next week', 'Seven days, seven piles. We build the forecast out of three layers.'], steps: [
        { t: 'The level', p: 'The same height for each day: where do we stand now, without weekdays?', do: G.mix(col(0, false), { b: { tag: 'level: 130' } }) },
        { t: 'Plus the trend', p: 'A little more every day. On Sunday, the trend has been added seven times.', do: G.mix(col(.07, false), { b: { tag: 'level + trend' } }) },
        { t: 'Plus the season', p: 'Saturday gets a lot on top. On Monday to Wednesday and on Sunday, something is taken away.', do: G.mix(col(.07, true), { b: { tag: 'level + trend + season', tone: 'green' } }) }
      ] },
      { tab: 'New values arrive', start: ['The layers learn', 'Each day, the forecast is compared with the truth. Then all three layers move a little.'], steps: [
        { t: 'The forecast stands', p: 'Level, trend and season from last week.', do: G.mix(col(.07, true), { b: { tag: 'the forecast' } }) },
        { t: 'A sunny Saturday', p: 'Much more than expected. With α = 0.2, the level only takes a fifth of the surprise.', do: G.mix(col(.07, true, 1.45), { c5: { tint: 'gold', idle: 'bounce' }, b: { tag: 'the level rises a little' } }) },
        { t: 'Five strong weeks', p: 'Now the surprise repeats itself. The level goes on rising, and so does the trend.', do: G.mix(col(.12, true, 1.95), { b: { tag: 'level and trend learned', tone: 'green' } }) }
      ] },
      { tab: 'Far ahead', start: ['Never slow down', 'What happens if the trend goes on unchanged for ever?'], steps: [
        { t: 'One week', p: 'All good.', do: G.mix(col(.07, false), { b: { tag: 'days 1 to 7' } }) },
        { t: 'Half a year', p: 'Now every pile stands for a month. The trend is the largest part of the forecast.', do: G.mix(col(.34, false), each(function (o, i) { o['c' + i] = { tag: 'M' + (i + 1) }; }), { b: { tag: 'months 1 to 7', tone: 'red' } }), pop: ['red', 'Flow broken: up into the sky', 'Nobody has measured that the growth goes on for half a year. A damped trend fades away with the distance. It is almost always the better choice far ahead.', 0, 'Look again'] }
      ] }
    ]
  });
  // walk forward
  var S = (function () { var g = ST.rng(2506), o = []; for (var i = 0; i < 156; i++) o.push(100 + .35 * i + 60 * Math.exp(-Math.pow(((i % 52) - 20) / 7, 2)) + g.n(0, 5)); return o; })();
  function fc(m, n, h) { var past = S.slice(0, n), lv = ST.mean(past.slice(-4)); return ST.seq(h, function (k) { if (m === 'last') return lv; var y = S[n + k - 52]; return m === 'year' ? y : y * lv / ST.mean(S.slice(n - 56, n - 52)); }); }
  function mae(m, n, h) { var f = fc(m, n, h); return ST.mean(f.map(function (v, k) { return Math.abs(v - S[n + k]); })); }
  var NM = { last: 'mean of the last 4 weeks', year: 'same week last year', both: 'last year, at today\'s level' };
  function avg(m, h) { var L = []; for (var n = 104; n + h <= 156; n += 4) L.push(mae(m, n, h)); return ST.mean(L); }
  BENCH.dials('walk-forward', {
    controls: [{ id: 't', label: 'Today is week', min: 104, max: 144, step: 4, value: 108 }, { id: 'h', label: 'Weeks ahead', options: [['4', '4'], ['12', '12']], value: '4' }, { id: 'm', label: 'The method', options: [['last', 'last 4 weeks'], ['year', 'last year'], ['both', 'last year × level']], value: 'last' }],
    run: function (v) {
      var h = +v.h, f = fc(v.m, v.t, h), e = mae(v.m, v.t, h), al = avg(v.m, h), from = 80;
      return { e: e, all: al, html: line([[S.slice(from, v.t), '#146b66'], [S.slice(v.t, 156), '#b59a6a', true, v.t - from, 1.5], [f, '#a8321f', false, v.t - from, 3]], { bands: [[v.t - from, Math.min(155, v.t + h - 1) - from, '#e2a33a']], x: 'week 81 to 156', label: 'Weekly orders with today, the test weeks and the forecast', h: 190 }) + '<p style="margin:8px 0 0">Green: what you know today. Red: the forecast. Dashed: what really came later.</p>',
        cards: [['error here', e.toFixed(1), 'persimmon'], ['mean of all starts', al.toFixed(1), 'teal']],
        table: { head: ['Method', 'here', 'all starts'], rows: Object.keys(NM).map(function (m) { return [NM[m], mae(m, v.t, h).toFixed(1), avg(m, h).toFixed(1)]; }) },
        say: e < al * .7 ? 'An easy moment: here the method looks better than it is.' : e > al * 1.4 ? 'A difficult moment: here the method looks worse than it is.' : 'About as good as on average.', tone: e > al * 1.4 ? 'bad' : '' };
    },
    goals: [['Find a week in which "last 4 weeks" looks great (error below 5).', function (v, r) { return v.m === 'last' && r.e < 5; }], ['Find a week in which the same method fails (error above 20).', function (v, r) { return v.m === 'last' && r.e > 20; }], ['Pick the method with the smallest mean error for 12 weeks ahead.', function (v, r) { return v.h === '12' && ['last', 'year', 'both'].every(function (m) { return avg(m, 12) >= r.all - 1e-9; }); }]],
    tries: (function () { var o = []; for (var t = 104; t <= 144; t += 4) ['last', 'year', 'both'].forEach(function (m) { ['4', '12'].forEach(function (h) { o.push({ t: t, m: m, h: h }); }); }); return o; })()
  });
})();
