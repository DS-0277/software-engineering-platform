/* Chapter 13: charts that work. */
(function () {
  'use strict';
  var G = GREENHOUSE, C = { teal: '#146b66', pers: '#b04a1c', lake: '#2f6791', must: '#a87a10', rose: '#a34a61', moss: '#4d6b2b', grey: '#bcab90', ink: '#3a2f25', mut: '#6b5a47' };
  function svg(w, h, inner, alt) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + alt + '" style="width:100%;max-width:' + w + 'px;height:auto;display:block;margin:0 auto">' + inner + '</svg>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 16) + '" font-weight="' + (o.b || 600) + '" text-anchor="' + (o.a || 'middle') + '" fill="' + (o.c || C.ink) + '">' + s + '</text>'; }
  function rect(x, y, w, h, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + f + '"/>'; }
  function slice(cx, cy, r, a, b, f) { var p = function (t) { return (cx + r * Math.sin(t * 2 * Math.PI)).toFixed(1) + ' ' + (cy - r * Math.cos(t * 2 * Math.PI)).toFixed(1); }; return '<path d="M' + cx + ' ' + cy + 'L' + p(a) + 'A' + r + ' ' + r + ' 0 ' + (b - a > 0.62 ? 1 : 0) + ' 1 ' + p(b) + 'Z" fill="' + f + '" stroke="#f6eddb" stroke-width="2"/>'; }
  var WAYS = {
    pie: function () { return svg(420, 260, slice(210, 130, 110, 0, 0.24, C.pers) + slice(210, 130, 110, 0.24, 0.45, C.grey) + slice(210, 130, 110, 0.45, 0.73, C.lake) + slice(210, 130, 110, 0.73, 1, '#d6c5a4') + txt(255, 95, 'A', { c: '#fff' }) + txt(188, 205, 'B', { c: '#fff' }), 'A pie with the slices A and B'); },
    area: function () { return svg(420, 220, '<circle cx="130" cy="110" r="60" fill="' + C.pers + '"/><circle cx="290" cy="110" r="75" fill="' + C.lake + '"/>' + txt(130, 116, 'A', { c: '#fff' }) + txt(290, 116, 'B', { c: '#fff' }), 'Two circles, A and B'); },
    shade: function () { return svg(420, 180, rect(70, 30, 120, 120, '#7fa9a4') + rect(230, 30, 120, 120, '#5f938d') + txt(130, 96, 'A') + txt(290, 96, 'B'), 'Two fields in different shades, A and B'); },
    stack: function () { return svg(420, 260, rect(110, 30, 70, 40, C.grey) + rect(110, 72, 70, 74, C.pers) + rect(110, 148, 70, 92, '#d6c5a4') + rect(240, 40, 70, 66, C.grey) + rect(240, 108, 70, 86, C.lake) + rect(240, 196, 70, 44, '#d6c5a4') + txt(145, 115, 'A', { c: '#fff' }) + txt(275, 157, 'B', { c: '#fff' }), 'Two stacked bars with the parts A and B'); },
    bar: function () { return svg(420, 260, '<line x1="80" x2="340" y1="240" y2="240" stroke="' + C.mut + '"/>' + rect(110, 90, 70, 150, C.pers) + rect(240, 65, 70, 175, C.lake) + txt(145, 170, 'A', { c: '#fff' }) + txt(275, 170, 'B', { c: '#fff' }), 'Two bars on one line, A and B'); }
  };
  function ways(k) { return WAYS[k]; }
  BENCH.judge('which-bigger', { word: 'Picture', items: [
    { q: 'Slices: how much larger is B than A?', html: ways('pie'), options: [['About equal', 'Nearly everybody says so. B is 17% larger: 28 against 24.'], ['About 17%', 'Exactly. But was that seen or guessed?'], ['About 50%', 'Too much. Angles are hard to estimate.']], answer: 1 },
    { q: 'Shades: B is darker. By how much is the value higher?', html: ways('shade'), options: [['About 17%', 'Right, and nobody can really see this.'], ['About double', 'The shades suggest nearly anything.'], ['One can\'t say it', 'An honest answer. The value is 17% higher.']], answer: 0 },
    { q: 'Circles: how many times as large is B?', html: ways('area'), options: [['About 1.25 times', 'That is the diameter. The area counts.'], ['About 1.55 times', 'Right. We nearly always estimate areas as too small.'], ['About 3 times', 'Too much.']], answer: 1 },
    { q: 'Stacked, without a common line: how much larger is B?', html: ways('stack'), options: [['About 16%', 'Yes: 86 against 74. The eye has to move the piece first.'], ['A is larger', 'It lies higher up. The height is not the length.'], ['About 60%', 'Much too much.']], answer: 0 },
    { q: 'Side by side on one line: how much larger is B?', html: ways('bar'), options: [['About equal', 'One sees at once that B is higher.'], ['About 17%', 'Easy, isn\'t it? The same ratio as in the first picture.'], ['About 60%', 'Look at the tops: it is only a small step.']], answer: 1 }
  ], end: 'Three of the five pictures show the same difference of about 17%. Only with bars on one line could you see it without effort.' });

  KTINFO.sheet('chart-chooser', { title: 'The chart chooser', sub: 'Say the sentence. Find its word on the left.', c: 'persimmon', blocks: [
    { title: 'What word is in your sentence?', c: 'persimmon', path: [
      ['the most, more than, ranking', 'Bars, sorted', 'Up to 5 values close together and far from zero: dots.', 'persimmon'],
      ['since, rises, every spring', 'Line', 'One line per thing, at most five. Or small charts side by side.', 'lake'],
      ['usually, spread, exceptions', 'Histogram, box plot', 'One number: histogram. Many groups: box plots.', 'moss'],
      ['the more ... the more', 'Scatter plot', 'Too many points: heatmap.', 'teal'],
      ['consists of, share', 'Stacked bar', 'Two to four parts of one whole: a pie is allowed.', 'mustard'],
      ['from ... to ..., because of', 'Waterfall', 'Fewer and fewer at each step: funnel.', 'plum'],
      ['near, far, spreads to', 'Map', 'With rates, not totals.', 'rose'],
      ['exactly, look up', 'Table', 'Or one large number with a comparison.', 'walnut']
    ] },
    { title: 'Before you send it', c: 'teal', strip: [['Zero', 'Do the bars start there?'], ['Order', 'Is it sorted, or in its natural order?'], ['Colour', 'Does only one thing stand out?'], ['Title', 'Does it say the message?'], ['Names', 'At the line, or in a far-away box?']] }
  ] });

  var ST = [95.6, 1.5, 0.9, -3.7, 11.8], base = 85, k = 0.11, H = function (v) { return Math.max(0.02, v * k / 0.5); };
  var X = [-4.2, -2.5, -0.8, 0.9, 2.6, 4.3], low = [0, 95.6 - base, 97.1 - base, 94.3 - base, 94.3 - base, 0], hi = [95.6 - base, 1.5, 0.9, 3.7, 11.8, 106.1 - base], tint = ['walnut', 'moss', 'moss', 'red', 'teal', 'oak'], tags = ['2025: $95.6k', '+1.5', '+0.9', '−3.7', '+11.8', '2026: $106.1k'], what = ['First half of 2025', 'Harbour Street', 'Mill Lane', 'Station Road', 'Online', 'First half of 2026'];
  function block(i, o) { return ['t_block', Object.assign({ x: X[i], z: 0, y: low[i] * k * 1.0, sx: 1, sz: 1, sy: H(hi[i]) * 1.0, tint: tint[i] === 'walnut' ? 'oak' : tint[i], tag: tags[i], tone: i === 3 ? 'red' : i === 0 || i === 5 ? 'dark' : 'moss', info: [what[i], i === 0 || i === 5 ? 'A total: it stands on the ground (drawn from $85,000, so that the steps can be seen).' : 'A step: it begins where the last one ended.'], vis: 0 }, o)]; }
  KT3D.lab('waterfall-3d', {
    set: 'plantshop', view: { dist: 13, pitch: 0.34, y: 1.1, z: 0 },
    actors: G.mix({ b0: block(0, { vis: 1 }), b1: block(1), b2: block(2), b3: block(3), b4: block(4), b5: block(5) }, { you: ['bot', { x: -4.9, z: 2.2, s: 0.6, ry: 2.7, tag: 'you' }] }),
    scenes: [
      { tab: 'Step by step', start: ['Where we come from', 'First half of 2025: $95,588. The total stands on the ground.'], steps: [
        { t: 'Harbour Street', p: '<b>+$1,465</b>. The block floats at the height at which the first one ended.', do: { b1: { vis: 1, idle: 'glow' }, you: { x: -3.3 } } },
        { t: 'Mill Lane', p: '<b>+$939</b>, on top of it.', do: { b1: { idle: '' }, b2: { vis: 1, idle: 'glow' }, you: { x: -1.6 } } },
        { t: 'Station Road', p: '<b>−$3,710</b>. This block hangs down: its upper edge is where we were, its lower edge where we are now.', do: { b2: { idle: '' }, b3: { vis: 1, idle: 'glow' }, you: { x: 0.1 } } },
        { t: 'Online', p: '<b>+$11,814</b>. The one large step.', do: { b3: { idle: '' }, b4: { vis: 1, idle: 'glow' }, you: { x: 1.8 } } },
        { t: 'Where we are', p: '$106,097. Exactly as high as the last step ended. <b>That is the test of every waterfall.</b>', do: { b4: { idle: '' }, b5: { vis: 1, idle: 'glow' }, you: { x: 2.9 } } }
      ] },
      { tab: 'A step is missing', set: { b1: { vis: 1 }, b2: { vis: 1 }, b4: { vis: 1, x: X[3], y: (97.98 - base) * k }, b5: { vis: 1 } }, start: ['The report without Station Road', 'Somebody left out the unpleasant step: "It is a special case."'], steps: [
        { t: 'It doesn\'t fit', p: 'After Online we would be at $109,807. The total says $106,097.', do: { b5: { idle: 'shake' }, b4: { idle: 'shake' } }, pop: ['red', 'Flow broken: $3,710 are missing', 'Start plus steps isn\'t the end. Never leave out a step because it looks bad.', 0, 'Put it back'] }
      ] }
    ]
  });

  var TOWN = [['Saltmarsh', 24000, 914, 'M20 180 L150 160 L190 230 L150 320 L30 310 Z', 98, 235], ['Oakford', 17000, 697, 'M150 160 L290 130 L330 210 L260 270 L190 230 Z', 246, 196], ['Westbury', 21000, 533, 'M190 230 L260 270 L330 210 L430 260 L400 345 L150 320 Z', 300, 292], ['Northcote', 2900, 139, 'M20 180 L40 30 L250 20 L290 130 L150 160 Z', 150, 96], ['Elmhurst', 2100, 133, 'M250 20 L470 40 L430 260 L330 210 L290 130 Z', 376, 120]];
  BENCH.dials('population-map', {
    controls: [{ id: 'm', label: 'What the shade shows', options: [['total', 'customers'], ['pop', 'inhabitants'], ['rate', 'customers per 1,000']] }],
    run: function (v) {
      var val = function (t) { return v.m === 'total' ? t[2] : v.m === 'pop' ? t[1] : t[2] / t[1] * 1000; }, V = TOWN.map(val), hi = Math.max.apply(null, V), lo = 0, mix = function (a) { var A = [241, 227, 196], B = [20, 107, 102]; return 'rgb(' + A.map(function (c, i) { return Math.round(c + (B[i] - c) * a); }).join() + ')'; };
      return { html: svg(490, 360, TOWN.map(function (t) { var a = (val(t) - lo) / hi; return '<path d="' + t[3] + '" fill="' + mix(a * 0.92) + '" stroke="#f6eddb" stroke-width="3"/>' + txt(t[4], t[5], t[0], { s: 17, c: a > 0.62 ? '#fff' : C.ink }) + txt(t[4], t[5] + 21, v.m === 'rate' ? val(t).toFixed(0) : val(t).toLocaleString('en-US'), { s: 16, c: a > 0.62 ? '#fff' : C.ink }); }).join(''), 'Map of five towns'), m: v.m, cards: [['Darkest', TOWN[V.indexOf(hi)][0], 'teal'], ['Lightest', TOWN[V.indexOf(Math.min.apply(null, V))][0], 'mustard']], say: { total: 'Saltmarsh is dark, the two in the north are pale. Is this news?', pop: 'Nearly the same map. It only shows where people live.', rate: 'Now the picture has turned round. The two small towns lead, and Westbury stands out: many people, few customers. And notice how large the two small towns look: area isn\'t people.' }[v.m] };
    },
    goals: [['Compare the map of the customers with that of the inhabitants.', function (v, r) { return r.m === 'pop'; }], ['Find the map that tells something new.', function (v, r) { return r.m === 'rate'; }]], tries: [{ m: 'pop' }, { m: 'rate' }]
  });

  var COL = [['#b83a2a', 'red'], ['#4f8a3a', 'green'], ['#c96a1e', 'orange'], ['#1f5f99', 'blue'], ['#e3b84a', 'yellow'], ['#7a4b78', 'purple'], ['#bcab90', 'light grey'], ['#3a2f25', 'dark brown']];
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function gam(c) { c = Math.max(0, Math.min(1, c)); return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function lum(h) { var c = rgb(h).map(lin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function deuter(h) { var c = rgb(h).map(lin), M = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]; return '#' + M.map(function (m) { return ('0' + Math.round(255 * gam(m[0] * c[0] + m[1] * c[1] + m[2] * c[2])).toString(16)).slice(-2); }).join(''); }
  function lab(h) { var c = rgb(h).map(lin), l = Math.cbrt(0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2]), m = Math.cbrt(0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2]), s = Math.cbrt(0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2]); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }
  function far(a, b) { a = lab(a); b = lab(b); return 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
  function greyOf(h) { var g = ('0' + Math.round(255 * gam(lum(h))).toString(16)).slice(-2); return '#' + g + g + g; }
  BENCH.dials('colour-checker', {
    controls: [{ id: 'a', label: 'Colour of A', options: COL.map(function (c, i) { return [String(i), c[1]]; }), value: '0' }, { id: 'b', label: 'Colour of B', options: COL.map(function (c, i) { return [String(i), c[1]]; }), value: '1' }],
    run: function (v) {
      var a = COL[+v.a][0], b = COL[+v.b][0], see = [['Most people', a, b], ['Red-green deficiency', deuter(a), deuter(b)], ['Black and white', greyOf(a), greyOf(b)]], d = far(see[1][1], see[1][2]), PA = '#f6eddb', ca = ratio(a, PA), cb = ratio(b, PA), ok = d >= 15 && ca >= 3 && cb >= 3;
      return { html: svg(600, 210, see.map(function (s, i) { var x = 15 + i * 200; return txt(x + 85, 22, s[0], { s: 15 }) + rect(x + 15, 60, 34, 130, s[1]) + rect(x + 53, 90, 34, 100, s[2]) + rect(x + 97, 45, 34, 145, s[1]) + rect(x + 135, 75, 34, 115, s[2]); }).join(''), 'The same bars as three kinds of eyes see them'), cards: [['Difference for red-green deficiency', d < 15 ? 'too small' : 'clear', d < 15 ? 'red' : 'moss'], ['A against the background', ca.toFixed(1) + ' : 1', ca >= 3 ? 'moss' : 'red'], ['B against the background', cb.toFixed(1) + ' : 1', cb >= 3 ? 'moss' : 'red']], ok: ok, trap: d < 15, a: v.a, b: v.b, say: v.a === v.b ? 'The same colour twice.' : d < 15 ? 'About one man in twelve can hardly tell these two apart.' : ok ? 'Everybody can tell them apart, and both stand out from the background (at least 3 : 1).' : 'They can be told apart, but one of them is too pale for the background: less than 3 : 1.', tone: ok ? 'good' : 'bad' };
    },
    goals: [['Find a pair that works for everybody.', function (v, r) { return r.ok; }], ['Find a pair that fails only because one of the two is too pale.', function (v, r) { return !r.ok && !r.trap && v.a !== v.b; }]], tries: [{ a: '2', b: '3' }, { a: '4', b: '3' }]
  });

  var months = [['Jan', 9647, 11723], ['Feb', 11200, 12889], ['Mar', 17732, 19225], ['Apr', 19702, 20810], ['May', 21433, 23635], ['Jun', 15874, 17814]];
  BENCH.judge('catch-the-trick', { word: 'Chart', items: [
    { q: '"Harbour Street is miles ahead of Online!"', chart: function () { return { type: 'column', x: 'shop', y: 'sales', y0: 31500, data: [{ shop: 'Harbour Street', sales: 34442 }, { shop: 'Online', sales: 32201 }], fy: '$#,##0', h: 260 }; }, options: [['The scale starts at 31,500, so the bars lie', 'Yes. In truth, Harbour Street is 7% ahead.'], ['Wrong numbers', 'They are right.'], ['Two bars are too few', 'Two bars are fine, but they must start at zero.']], answer: 0 },
    { q: '"The number of customers grows without a break!"', chart: function (F) { var n = {}, t = 0; F.tables().customers.forEach(function (c) { if (c.joined >= '2024-01-01') n[c.joined.slice(0, 7)] = (n[c.joined.slice(0, 7)] || 0) + 1; }); return { type: 'line', x: 'month', y: 'customers', xt: 'cat', ordered: true, data: Object.keys(n).sort().map(function (k) { t += n[k]; return { month: k, customers: t }; }), h: 260, title: 'Customers in total since January 2024' }; }, options: [['The line is too thin', 'That isn\'t the point.'], ['A running total can only rise', 'Right. Ask for the new customers per month.'], ['The time is too short', 'Two and a half years are plenty.']], answer: 1 },
    { q: '"Since February it has only been going up!"', chart: function () { return { type: 'line', x: 'month', y: 'sales', xt: 'cat', data: months.slice(1, 5).map(function (m) { return { month: m[0], sales: m[2] }; }), fy: '$#,##0', y0: 0, h: 260, title: 'Sales February to May 2026' }; }, options: [['The scale', 'It starts at zero. All in order.'], ['A bar would be better', 'For time, a line is right.'], ['It is spring, and it ends just before June, when it falls', 'Exactly. The same months rise every year.']], answer: 2 },
    { q: '"Sales and newsletters move together!"', chart: function () { return { type: 'column', x: 'month', y: 'sales', y2: 'newsletters', xt: 'cat', data: months.map(function (m, i) { return { month: m[0], sales: m[2], newsletters: [1, 2, 4, 5, 6, 4][i] }; }), fy: '$#,##0', h: 270 }; }, options: [['Two scales that were made to fit, and spring is behind both', 'Right. In spring there are more newsletters and more customers.'], ['Newsletters can\'t be counted', 'They can.'], ['The columns should be blue', 'Colour changes nothing here.']], answer: 0 },
    { q: '"Pots are our largest product group!" (front slice)', chart: function () { return { type: 'pie', x: 'group', y: 'sales', depth: true, legend: true, label: false, data: [{ group: 'Houseplants', sales: 33695 }, { group: 'Pots', sales: 18127 }, { group: 'Garden plants', sales: 27192 }, { group: 'The rest', sales: 27084 }], h: 280 }; }, options: [['The colours', 'They aren\'t to blame.'], ['The tilted pie makes the slice in front look larger', 'Yes. Pots have 17%, houseplants 32%.'], ['Too few slices', 'Fewer would be even better.']], answer: 1 },
    { q: '"The growth is slowing down!"', chart: function () { return { type: 'column', x: 'period', y: 'sales', xt: 'cat', data: [{ period: '2024', sales: 156230 }, { period: '2025', sales: 185908 }, { period: '2026', sales: 106097 }], fy: '$#,##0', h: 260, title: 'Sales per year' }; }, options: [['The bars start at zero, that is wrong', 'That is exactly right.'], ['One should use a log scale', 'It wouldn\'t change the problem.'], ['2026 is only half a year', 'Right. A note is missing, or the comparison January to June.']], answer: 2 }
  ], end: 'All numbers were right. Look at the axes, the period and the type first, and only then at the message.' });

  BENCH.judge('chart-review', { word: 'Ticket', items: [
    { q: 'Ticket 1. A pie with six slices, and the question is about a ranking.', chart: function () { return { type: 'pie', x: 'g', y: 'v', data: [['Houseplants', 33695], ['Garden plants', 27192], ['Pots', 18127], ['Seeds & bulbs', 10163], ['Care', 9245], ['Tools', 7676]].map(function (r) { return { g: r[0], v: r[1] }; }), h: 260 }; }, options: [['Wrong type: sorted bars', 'Yes. Six similar angles can\'t be ranked.'], ['Wrong colours', 'With better colours the angles stay.'], ['Too small', 'Larger angles are still angles.']], answer: 0 },
    { q: 'Ticket 3. Average order per shop, as a line.', chart: function () { return { type: 'line', x: 's', y: 'v', xt: 'cat', y0: 24, fy: '$0.00', data: [['Harbour Street', 27.71], ['Mill Lane', 26.23], ['Station Road', 28.05], ['Online', 26.07]].map(function (r) { return { s: r[0], v: r[1] }; }), h: 240 }; }, options: [['The line should be smoother', 'Then it would claim even more.'], ['A line between things, and a cut scale', 'Two mistakes at once. As bars from zero, they are nearly equal.'], ['The title is missing, otherwise fine', 'It is missing as well. But that is the smallest problem.']], answer: 1 },
    { q: 'Ticket 5. The question: "Which five products sell the least?"', chart: function (F) { var o = {}; F.sales().forEach(function (s) { if (s.date >= '2025-07-01') o[s.product] = (o[s.product] || 0) + s.sales; }); return { type: 'bar', x: 'p', y: 'v', data: Object.keys(o).map(function (k) { return { p: k, v: Math.round(o[k]) }; }), h: 300, sort: 'desc', top: 14, label: false }; }, options: [['The bars must be thicker', 'It doesn\'t help to find the last five.'], ['A pie would be clearer', 'With 37 slices?'], ['It shows the top, but the question is about the bottom', 'Right. Turn the order round and show only five.']], answer: 2 }
  ], end: 'Type, order, scale, amount. Now it is your turn.' });
})();
