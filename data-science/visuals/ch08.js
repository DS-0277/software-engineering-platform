/* Chapter 8: charts in Python. */
(function () {
  'use strict';
  var G = GREENHOUSE, V = [1.0, 1.5, 1.25, 2.0, 2.45], X0 = -1.9, DX = 0.95;
  var a = { sheet: ['t_board', { x: 0, z: -1.4, s: 2.3, tint: 'cream', tag: 'fig: the sheet', tagY: 3.5, info: ['The figure', 'plt.subplots() gives you an empty sheet. Nothing can be seen on it yet.'] }], xax: ['t_step', { x: 0, z: 0.35, y: 0.05, sx: 2.6, sz: 0.25, sy: 0.4, tint: 'oak', vis: 0, tag: '' }], yax: ['t_step', { x: -2.75, z: 0.35, y: 0.05, sx: 0.18, sz: 0.25, sy: 6, tint: 'oak', vis: 0, tag: '' }],
    title: ['t_mark', { x: -4.6, z: -0.9, s: 1.0, tint: 'persimmon', vis: 0, tag: 'ax.set_title' }], xl: ['t_mark', { x: 0.2, z: 1.9, s: 0.9, tint: 'lake', vis: 0, tag: 'week' }], yl: ['t_mark', { x: -4.4, z: 1.1, s: 0.9, tint: 'lake', vis: 0, tag: 'pieces' }], me: ['bot', { x: 4.0, z: 1.5, s: 0.75, ry: -0.5, tag: 'ax' }], leg: ['t_mark', { x: 3.4, z: 0.2, s: 0.9, tint: 'moss', vis: 0, tag: 'target' }] };
  V.forEach(function (v, i) { a['b' + i] = ['t_block', { x: X0 + i * DX, z: 0.35, y: 0.2, sx: 0.62, sz: 0.5, sy: 0.02, tint: i === 4 ? 'persimmon' : 'teal', vis: 0, info: ['Bar ' + (i + 1), 'ax.bar draws one for each value. Its length is the message.'] }]; });
  function bars(k, extra) { var o = {}; V.forEach(function (v, i) { o['b' + i] = Object.assign({ vis: 1, sy: v * k }, extra || {}); }); return o; }
  KT3D.lab('picture-frame-3d', {
    set: 'seedlab', view: { dist: 11.8, pitch: 0.42, y: 1.1, z: -0.2 }, actors: a,
    scenes: [
      { tab: 'Build it up', start: ['An empty sheet', '<code>fig, ax = plt.subplots()</code> gives you two things: <b>fig</b>, the sheet, and <b>ax</b>, the picture on it.'], steps: [
        { t: 'The picture gets its scales', p: '<code>ax</code> knows where left, right, bottom and top are. You talk to it from now on.', do: { xax: { vis: 1 }, yax: { vis: 1 }, me: { idle: 'nod' } } },
        { t: 'ax.bar(week, sales)', p: 'Now the data comes in. Five values, five bars. The scale starts at zero.', do: bars(1, { hop: 0.2 }) },
        { t: 'Names for the axes', p: '<code>ax.set_xlabel("week")</code> and <code>ax.set_ylabel("pieces")</code>. Without them, nobody knows what grows here.', do: { xl: { vis: 1 }, yl: { vis: 1 } } },
        { t: 'The message', p: '<code>ax.set_title("Week 5 was the best")</code>. A title says what there is to see, not what the axes are called.', do: { title: { vis: 1, tag: 'Week 5 was the best' }, b4: { idle: 'glow' } } },
        { t: 'Save the sheet', p: 'The sheet is saved, not the picture: <code>fig.savefig("sales.svg")</code>.', do: { sheet: { tag: 'sales.svg', idle: 'glow' }, me: { tag: 'done', idle: '' } } }
      ] },
      { tab: 'The cut scale', set: G.mix({ xax: { vis: 1 }, yax: { vis: 1 }, xl: { vis: 1 }, yl: { vis: 1 } }, bars(1)), start: ['100, 102, 101, 103 and 104', 'Five weeks, nearly the same. A flat chart, and somebody finds it boring.'], steps: [
        { t: 'The honest picture', p: 'With a scale from 0, all bars are almost equal. That is the truth: 4% more than at the start.', do: (function () { var o = {}; [2.0, 2.04, 2.02, 2.06, 2.08].forEach(function (v, i) { o['b' + i] = { sy: v }; }); return o; })() },
        { t: 'ax.set_ylim(99, 105)', p: 'Now the last bar is five times as long as the first. The numbers haven\'t changed.', do: (function () { var o = {}; [0.5, 1.5, 1.0, 2.0, 2.5].forEach(function (v, i) { o['b' + i] = { sy: v }; }); o.yl = { tag: 'from 99', tone: 'red', idle: 'shake' }; return o; })(), pop: ['red', 'Flow broken: the bars lie', 'A bar says "so many times as much" with its length. Cut off the bottom, and it says something false. For small changes take a line or points.', 0, 'Start at zero again'] }
      ] }
    ]
  });
  // the same data, five pictures
  function sample(shape) {
    var g = ST.rng(shape === 'few' ? 5 : 11), n = shape === 'few' ? 9 : 240;
    return ST.seq(n, function () { return shape === 'bell' || shape === 'few' ? g.n(20, 3.4) : shape === 'two' ? (g.u() < .5 ? g.n(14.5, 1.5) : g.n(25.5, 1.5)) : shape === 'tail' ? 11 + g.e() * 6 : 12 + 16 * g.u(); }).map(function (v) { return Math.max(4, Math.min(38, v)); });
  }
  function kde(x, lo, hi) { var h = 1.06 * ST.sd(x) * Math.pow(x.length, -.2) * .8; return ST.curve(function (t) { return ST.sum(x.map(function (v) { return ST.pdf((t - v) / h); })) / x.length / h; }, lo, hi, 100); }
  BENCH.dials('five-pictures', {
    controls: [{ id: 's', label: 'The data', options: [['bell', 'one hump'], ['two', 'two humps'], ['tail', 'a long tail'], ['flat', 'flat'], ['few', 'only 9 values']], value: 'bell' }, { id: 'k', label: 'The picture', options: [['hist', 'histogram'], ['kde', 'density'], ['ecdf', 'ECDF'], ['box', 'box plot'], ['strip', 'all points']], value: 'box' }],
    run: function (v) {
      var x = sample(v.s), o = { x: [2, 40], xl: 'height in cm', h: 260, label: v.k + ' of the data' }, L, q = [.25, .5, .75].map(function (p) { return ST.q(x, p); }), g = ST.rng(2);
      if (v.k === 'hist') { var H = ST.hist(x, 2, 40, 19).map(function (b) { return b; }); o.y = [0, Math.max.apply(null, H.map(function (b) { return b[2]; })) * 1.12]; o.yl = 'plants'; L = [{ bars: H, c: 'teal' }]; }
      if (v.k === 'kde') { var K = kde(x, 2, 40); o.y = [0, Math.max.apply(null, K.map(function (p) { return p[1]; })) * 1.12]; o.yt = 0; L = [{ area: K, c: 'lake' }, { line: K, c: 'lake' }]; }
      if (v.k === 'ecdf') { var s = x.slice().sort(function (a, b) { return a - b; }), E = [[2, 0]]; s.forEach(function (t, i) { E.push([t, i / s.length], [t, (i + 1) / s.length]); }); E.push([40, 1]); o.y = [0, 1.04]; o.yl = 'share of plants'; L = [{ line: E, c: 'plum' }, { h: .5, c: 'grey', dash: 1, w: 1.5 }]; }
      if (v.k === 'box') { var iq = q[2] - q[0], lo = Math.min.apply(null, x.filter(function (t) { return t >= q[0] - 1.5 * iq; })), hi = Math.max.apply(null, x.filter(function (t) { return t <= q[2] + 1.5 * iq; })); o.y = [0, 1]; o.yt = 0; L = [{ line: [[lo, .5], [q[0], .5]], c: 'ink' }, { line: [[q[2], .5], [hi, .5]], c: 'ink' }, { rect: [q[0], q[2], .28, .72], c: 'mustard', o: .7 }, { line: [[q[1], .28], [q[1], .72]], c: 'red', w: 4 }, { dots: x.filter(function (t) { return t < lo || t > hi; }).map(function (t) { return [t, .5]; }), c: 'persimmon' }]; }
      if (v.k === 'strip') { o.y = [0, 1]; o.yt = 0; L = [{ dots: x.map(function (t) { return [t, .3 + .4 * g.u()]; }), c: 'moss', r: v.s === 'few' ? 7 : 4, o: .55 }]; }
      var bad = (v.s === 'two' && v.k === 'box') || (v.s === 'few' && v.k !== 'strip') || (v.s === 'flat' && v.k === 'box');
      var say = { box: { two: '<b>The humps are gone.</b> The box shows its middle exactly where there are almost no plants.', few: 'A box out of nine values looks exact, and isn\'t.', flat: 'You would never guess that the data is flat.', tail: 'You can see that it is lopsided: the line on the right is longer, with points beyond it.', bell: 'A fine summary: middle, quarters, and the length of the tails.' },
        hist: { few: 'With nine values, each bar is one plant. This is chance, not shape.', two: 'Two humps, clearly visible. Perhaps two varieties are mixed here.' }, kde: { few: 'A smooth curve out of nine values: most of it is invented.', flat: 'It rounds off the edges. In reality there is nothing below 12 and above 28.', tail: 'It shows plants below 11 cm. There are none.' }, ecdf: { two: 'The flat part in the middle shows the gap between the humps.', bell: 'Read it: at 20 cm the curve is at one half. Half of the plants are smaller.', few: 'Nine steps. Honest, but there isn\'t much to see.' }, strip: { few: '<b>With so few values, show them.</b> Nothing is invented, nothing hidden.', two: 'You see both groups, and also how many there are.' } }[v.k][v.s] || 'Compare with the other pictures of the same data.';
      return { html: PLOT(o, L), say: say, tone: bad ? 'bad' : '' };
    },
    goals: [['Find a picture that hides the two humps.', function (v) { return v.s === 'two' && v.k === 'box'; }], ['Show nine values without inventing anything.', function (v) { return v.s === 'few' && v.k === 'strip'; }]], tries: [{ s: 'two', k: 'box' }, { s: 'few', k: 'strip' }]
  });
  BENCH.dials('bar-meaning', {
    controls: [{ id: 'n', label: 'Plants per group', options: [[5, '5'], [20, '20'], [80, '80'], [320, '320']], value: 20 }, { id: 'k', label: 'The line shows', options: [['sd', 'SD'], ['se', 'SE'], ['ci', '95% interval']], value: 'sd' }],
    run: function (v) {
      var n = +v.n, L = [], out = [], len = 0;
      [20, 21.6].forEach(function (m, j) { var g = ST.rng(40 + j), z = ST.seq(n, function () { return g.n(); }), zm = ST.mean(z), zs = ST.sd(z), x = z.map(function (t) { return m + 3 * (t - zm) / zs; }), h = v.k === 'sd' ? 3 : (v.k === 'se' ? 1 : 1.96) * 3 / Math.sqrt(n); len = h; L.push({ dots: x.map(function (t) { return [j + 1 - .22 + .12 * (g.u() - .5), t]; }), c: j ? 'persimmon' : 'lake', o: .3, r: 3.5 }, { line: [[j + 1 + .08, m - h], [j + 1 + .08, m + h]], c: 'ink', w: 3 }, { line: [[j + 1 + .02, m - h], [j + 1 + .14, m - h]], c: 'ink' }, { line: [[j + 1 + .02, m + h], [j + 1 + .14, m + h]], c: 'ink' }, { dots: [[j + 1 + .08, m]], c: j ? 'persimmon' : 'lake', r: 7, o: 1 }); });
      var se = 3 / Math.sqrt(n), d = 1.96 * se * Math.SQRT2;
      return { len: len, d: d, html: PLOT({ x: [.5, 2.6], y: [11, 31], xt: [1, 2], fx: function (t) { return t === 1 ? 'white lamp' : 'red-blue lamp'; }, yl: 'height in cm', h: 290, label: 'Two groups with error bars' }, L), cards: [['length of the line', '± ' + len.toFixed(1) + ' cm'], ['95% interval of the difference', (1.6 - d).toFixed(1) + ' to ' + (1.6 + d).toFixed(1) + ' cm', d < 1.6 ? 'moss' : 'red']],
        say: v.k === 'sd' ? '<b>SD:</b> how different the plants are. It stays at 3 cm, whether you measure 5 plants or 320.' : v.k === 'se' ? '<b>SE:</b> how far off the average is likely to be. With four times as many plants it is half as long.' : '<b>95% interval:</b> about twice the SE. ' + (d < 1.6 && 1.96 * se * 2 > 1.6 ? 'Look: the two lines overlap, and still the interval of the difference stays above 0.' : 'For the question "is there a difference?", read the interval of the difference.') };
    },
    goals: [['Find a line that doesn\'t get shorter with more plants.', function (v) { return v.k === 'sd' && +v.n === 320; }], ['Make the interval of the difference stay above 0.', function (v, r) { return r.d < 1.6; }]], tries: [{ n: 320, k: 'sd' }]
  });
})();
