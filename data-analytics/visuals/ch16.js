/* Chapter 16: time and simple forecasts. */
(function () {
  'use strict';
  var G = GREENHOUSE, MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var S = [0.68, 0.78, 1.22, 1.33, 1.42, 1.03, 0.83, 0.85, 0.98, 1.02, 0.88, 0.96], Y25 = [9.65, 11.2, 17.73, 19.7, 21.43, 15.87, 13.49, 13.43, 15.73, 16.3, 15.22, 16.16];
  var T = S.map(function (_, i) { return 14.3 + i * 0.24; }), LOW = 0.6, k = 0.13;
  var N = Y25.map(function (y, i) { return y - T[i] * S[i]; }), X = function (i) { return -3.9 + i * 0.72; }, sy = function (v) { return Math.max(0.03, v * k / 0.5); };
  function row(p, f) { var o = {}; MN.forEach(function (m, i) { o[p + i] = f(i); }); return o; }
  var bottom = function (i) { return T[i] * LOW; }, season = function (i) { return T[i] * (S[i] - LOW); };
  KT3D.lab('soil-layers-3d', {
    set: 'pottingshed', view: { dist: 13.5, pitch: 0.46, y: 1, z: 0 },
    actors: G.mix(
      row('t', function (i) { return ['t_block', { x: X(i), z: 0, y: 0, sx: 0.55, sz: 0.55, sy: sy(bottom(i)), tint: 'oak', info: ['Trend, ' + MN[i], 'The level rises slowly from month to month.'] }]; }),
      row('s', function (i) { return ['t_block', { x: X(i), z: 0, y: bottom(i) * k, sx: 0.55, sz: 0.55, sy: sy(season(i)), tint: 'oak', info: ['Season, ' + MN[i], 'Factor ' + S[i].toFixed(2)] }]; }),
      row('n', function (i) { return ['t_block', { x: X(i), z: 0, y: (bottom(i) + season(i)) * k, sx: 0.55, sz: 0.55, sy: sy(Math.abs(N[i])), tint: 'oak', info: ['Noise, ' + MN[i], (N[i] < 0 ? '−' : '+') + '$' + Math.abs(Math.round(N[i] * 1000)) + ', without a pattern']}]; }),
      { l1: ['t_mark', { x: -4.6, z: 1.3, tint: 'cream', tag: 'sales 2025', tone: 'dark', s: 0.9 }], l2: ['t_mark', { x: -4.6, z: -1.9, tint: 'cream', tag: 'trend', tone: 'dark', s: 0.9, vis: 0 }], l3: ['t_mark', { x: -4.6, z: 2.3, tint: 'cream', tag: 'noise', tone: 'dark', s: 0.9, vis: 0 }] }),
    scenes: [{ tab: 'Lift them apart', start: ['The sales of 2025, January to December', 'A hill in spring, a hole in January. Three layers lie on top of each other, but you see only one.'], steps: [
      { t: 'Colour the layers', p: 'Yellow: the slow <b>trend</b>. Green: the <b>season</b>. Orange on top: the rest, the <b>noise</b>.', do: G.mix(row('t', function () { return { tint: 'mustard' }; }), row('s', function () { return { tint: 'moss' }; }), row('n', function () { return { tint: 'persimmon' }; })) },
      { t: 'The trend goes to the back', p: 'A gentle staircase: each month a little higher. This is what "we are growing" means.', do: G.mix(row('t', function (i) { return { z: -1.9, wait: i * 0.03 }; }), row('s', function (i) { return { y: 0, wait: i * 0.03 }; }), row('n', function (i) { return { y: season(i) * k, wait: i * 0.03 }; }), { l2: { vis: 1 }, l1: { tag: 'season', z: 0.1 } }) },
      { t: 'The noise comes to the front', p: 'Small and without a pattern. <b>If you do see a pattern in it, you have forgotten something</b>: a holiday, for example.', do: G.mix(row('n', function (i) { return { y: 0, z: 2.1, hop: 0.3, wait: i * 0.03 }; }), { l3: { vis: 1 } }) },
      { t: 'The season stays in the middle', p: 'May is 42% above the usual level, January 32% below. It will look nearly the same next year. <b>This is the part you can plan with.</b>', do: { s4: { idle: 'glow', tag: 'May 1.42', tone: 'moss' }, s0: { idle: 'glow', tag: 'Jan 0.68', tone: 'moss' } } }
    ] }]
  });

  function sum(f) { return FERN.sales().reduce(function (a, s) { return a + (f(s) ? s.sales : 0); }, 0); }
  var CACHE = {};
  function pair(m, sr) {
    var key = m + sr; if (CACHE[key]) return CACHE[key];
    var ok = function (y) { return sum(function (s) { return s.date.slice(0, 4) === y && (m === 'both' ? /-0[34]-/ : /-04-/).test(s.date) && (sr === 'all' || s.shop !== 'Station Road'); }); };
    return (CACHE[key] = [ok('2025'), ok('2026')]);
  }
  BENCH.dials('really-better', {
    controls: [{ id: 'm', label: 'Easter: 20 April 2025, 5 April 2026', options: [['apr', 'April alone'], ['both', 'March and April together']] }, { id: 's', label: 'Roadworks at Station Road', options: [['all', 'all shops'], ['no', 'without Station Road']] }],
    run: function (v) {
      var p = pair(v.m, v.s), g = p[1] / p[0] - 1, F = function (x) { return '$' + Math.round(x).toLocaleString('en-US'); };
      return { chart: { type: 'column', x: 'year', y: 'sales', data: [{ year: '2025', sales: Math.round(p[0]) }, { year: '2026', sales: Math.round(p[1]) }], label: true, fy: '$#,##0', hl: '2026', h: 220, title: (v.m === 'both' ? 'March and April' : 'April') + (v.s === 'all' ? ', all shops' : ', without Station Road') }, cards: [['2025', F(p[0]), 'lake'], ['2026', F(p[1]), 'teal'], ['Growth', (g * 100).toFixed(1) + '%', 'persimmon']], g: g, m: v.m, s: v.s,
        say: v.m === 'apr' && v.s === 'all' ? 'The number from the report. Two things disturb it: Easter came earlier, and one shop was hard to reach.' : v.m === 'both' && v.s === 'all' ? 'With both months, it no longer matters on which side of the month\'s end Easter lies.' : v.m === 'apr' ? 'Without the shop behind the roadworks, the growth is much larger. But Easter still disturbs it.' : 'Both disturbances are out. <b>This is how much the healthy part of the business has grown in spring.</b> Say in the report what you left out.' };
    },
    goals: [['Look at a period in which the date of Easter no longer matters.', function (v) { return v.m === 'both'; }], ['Take out both disturbances.', function (v) { return v.m === 'both' && v.s === 'no'; }]], tries: [{ m: 'both', s: 'all' }, { m: 'both', s: 'no' }]
  });

  var WEEKS = null;
  function weeks() {
    if (WEEKS) return WEEKS; var w = {}, t0 = Date.parse('2024-01-01'); FERN.sales().forEach(function (s) { if (s.shop === 'Station Road') { var i = Math.floor((Date.parse(s.date) - t0) / 6048e5); w[i] = (w[i] || 0) + s.sales; } });
    WEEKS = []; for (var i = 78; i < 129; i++) WEEKS.push({ i: i, week: new Date(t0 + i * 6048e5).toISOString().slice(0, 10), pct: Math.round(100 * (w[i] || 0) / (w[i - 52] || 1)) }); return WEEKS;
  }
  BENCH.dials('ring-the-bell', {
    controls: [{ id: 'b', label: 'The bell rings if a week lies below', min: 40, max: 110, step: 5, value: 40, fmt: function (x) { return x + '% of last year'; } }, { id: 'n', label: 'That many weeks in a row', min: 1, max: 6, step: 1, value: 1 }],
    run: function (v) {
      var W = weeks(), run = 0, rings = []; W.forEach(function (r) { run = r.pct < v.b ? run + 1 : 0; if (run === v.n) rings.push(r); });
      var START = 113, before = rings.filter(function (r) { return r.i < START; }), hit = W.filter(function (r) { return r.i >= START && r.i <= 124; }), first = null; run = 0;
      W.forEach(function (r) { run = r.pct < v.b ? run + 1 : 0; if (run >= v.n && r.i >= START && r.i <= 124 && first === null) first = r.i - START + 1; });
      return { chart: { type: 'line', x: 'week', y: 'pct', xt: 'time', data: W.map(function (r) { return { week: r.week, pct: r.pct }; }), fy: '0', h: 250, refs: [{ v: v.b, text: 'the bell' }], notes: rings.map(function (r) { return { x: r.week, y: r.pct, text: '●' }; }), title: 'Station Road: weekly sales in % of the same week a year earlier' }, cards: [['False alarms before March', before.length, before.length > 3 ? 'red' : 'moss'], ['Roadworks noticed', first === null ? 'never' : 'after ' + first + (first === 1 ? ' week' : ' weeks'), first === null ? 'red' : 'teal']], f: before.length, first: first, n: v.n,
        say: first === null ? 'Quiet, but also when it matters.' : before.length > 5 ? 'After the third false alarm nobody runs any more. And then come the real ones.' : before.length === 0 ? 'No false alarms, and the drop is noticed in week ' + first + '. A single week proves little here, but several low weeks in a row do.' : before.length + ' false alarms in eight months, and noticed in week ' + first + '.', tone: first !== null && before.length < 2 ? 'good' : '' };
    },
    goals: [['Notice the roadworks in the first week. Look at what this costs in false alarms.', function (v, r) { return r.first === 1; }], ['Notice them within five weeks, with not a single false alarm.', function (v, r) { return r.first !== null && r.first <= 5 && r.f === 0; }]], tries: [{ b: 85, n: 1 }, { b: 85, n: 2 }, { b: 85, n: 3 }, { b: 85, n: 4 }, { b: 80, n: 4 }, { b: 75, n: 3 }, { b: 70, n: 3 }]
  });

  var OLD = [8096, 9830, 15813, 17916, 17841, 14473, 10430, 11111, 12839, 13713, 11153, 13017, 9647, 11200, 17732, 19702, 21433, 15874, 13490, 13432, 15726, 16299, 15215, 16157], REAL = [11723, 12889, 19225, 20810, 23635, 17814];
  function iso(i) { return (2024 + Math.floor(i / 12)) + '-' + ('0' + (i % 12 + 1)).slice(-2) + '-01'; }
  var L12 = OLD.slice(12).reduce(function (a, b) { return a + b; }) / 12, L6 = OLD.slice(18).reduce(function (a, b) { return a + b; }) / 6;
  function fc(m, g) { return REAL.map(function (_, i) { return Math.round({ last: 16157, avg: L6, year: OLD[12 + i], grow: OLD[12 + i] * (1 + g / 100), season: L12 * S[i] * (1 + g / 100) }[m]); }); }
  function lines(F, open) { var d = OLD.map(function (y, i) { return { month: iso(i), sales: y, what: 'known' }; }); F.forEach(function (y, i) { d.push({ month: iso(24 + i), sales: y, what: 'forecast' }); }); if (open) REAL.forEach(function (y, i) { d.push({ month: iso(24 + i), sales: y, what: 'what happened' }); }); return d; }
  function pic(F, open, title) { return { type: 'line', x: 'month', xt: 'time', y: 'sales', color: 'what', data: lines(F, open), fy: '$#,##0', h: 270, colors: { known: '#8a7760', forecast: '#b04a1c', 'what happened': '#146b66' }, title: title }; }
  function tot(F) { return F.reduce(function (a, b) { return a + b; }, 0); }
  BENCH.dials('four-methods', {
    controls: [{ id: 'm', label: 'Forecast for January to June 2026', options: [['last', 'like December'], ['avg', 'average of 6 months'], ['year', 'like last year'], ['grow', 'last year + growth'], ['season', 'level × season']] }, { id: 'g', label: 'Growth', min: 0, max: 40, step: 1, value: 0, fmt: function (x) { return x + '%'; } }],
    run: function (v) {
      var F = fc(v.m, v.g), flat = v.m === 'last' || v.m === 'avg', uses = v.m === 'grow' || v.m === 'season';
      return { chart: pic(F, false, 'It is 31 December 2025. How will it go on?'), cards: [['Six months together', '$' + tot(F).toLocaleString('en-US'), 'persimmon'], ['Knows the season', flat ? 'no' : 'yes', flat ? 'red' : 'moss'], ['Knows the growth', uses && v.g > 0 ? 'yes, ' + v.g + '%' : 'no', uses && v.g > 0 ? 'moss' : 'mustard']], m: v.m, g: v.g, say: flat ? 'A flat line. In January far too much would be ordered, in May the shelves would be empty.' : !uses || !v.g ? 'The season is right. But this method believes that the company will not grow any more.' : v.g > 25 ? 'Growth of ' + v.g + '% for each month: for this you need a good reason.' : 'Season and growth, that is all these methods know. In the next lesson you uncover what really happened.' };
    },
    goals: [['Find a method that knows the hill in spring, but no growth.', function (v) { return v.m === 'year'; }], ['Now one with season and growth. Take the growth of last year: 19%.', function (v) { return v.m === 'grow' && v.g === 19; }]], tries: [{ m: 'year', g: 0 }, { m: 'grow', g: 19 }]
  });

  BENCH.dials('hide-six-months', {
    controls: [{ id: 'm', label: 'Method', options: [['avg', 'average of 6 months'], ['year', 'like last year'], ['grow', 'last year + growth']] }, { id: 'g', label: 'Growth', min: 0, max: 30, step: 1, value: 19, fmt: function (x) { return x + '%'; } }, { id: 'o', label: 'The last six months', options: [['no', 'hidden'], ['yes', 'uncovered']] }],
    run: function (v) {
      var F = fc(v.m, v.g), E = F.map(function (f, i) { return f - REAL[i]; }), open = v.o === 'yes', mae = tot(E.map(Math.abs)) / 6, bias = tot(E) / 6, pc = tot(E.map(function (e, i) { return Math.abs(e) / REAL[i]; })) / 6;
      var r = { chart: pic(F, open, open ? 'Forecast and reality' : 'January to June 2026 are covered'), m: v.m, g: v.g, open: open, mae: mae };
      r.cards = open ? [['Off by (MAE)', '$' + Math.round(mae).toLocaleString('en-US'), mae < 1000 ? 'moss' : mae < 2000 ? 'mustard' : 'red'], ['In percent (MAPE)', (pc * 100).toFixed(1) + '%', 'lake'], ['Direction (bias)', (bias < 0 ? '−$' : '+$') + Math.abs(Math.round(bias)).toLocaleString('en-US'), 'plum']] : [['Off by (MAE)', '?', 'lake'], ['Direction (bias)', '?', 'plum']];
      r.say = !open ? 'Choose first, then uncover. The other way round it is no test.' : v.m === 'grow' && mae < 600 ? 'Very good. But careful: you only know <b>now</b> that this growth was right. On 31 December nobody could know it. The honest test is the one with 19%.' : bias > 800 ? 'Nearly always too high: the growth was smaller than last year, also because of the roadworks.' : bias < -800 ? 'Always too low: something is missing here, the growth.' : 'Off in both directions.';
      return r;
    },
    goals: [['Uncover the honest forecast: last year + 19%.', function (v, r) { return r.open && v.m === 'grow' && v.g === 19; }], ['Afterwards: with which growth would the error have been less than $600?', function (v, r) { return r.open && v.m === 'grow' && r.mae < 600; }]], tries: [{ m: 'grow', g: 19, o: 'yes' }, { m: 'grow', g: 10, o: 'yes' }]
  });
})();
