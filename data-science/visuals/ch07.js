/* Chapter 7: preparing data. */
(function () {
  'use strict';
  var G = GREENHOUSE, H = [6.8, 5.9, 6.4, 6.1, 5.2, 4.9, 5.6, 5.0, 3.4, 3.9, 2.9, 3.5];
  function pos(i) { return { x: -3.6 + (i % 4) * 2.1, z: -1.5 + Math.floor(i / 4) * 1.75 }; }
  function gone(list, tag) { var o = {}; list.forEach(function (i, k) { o['p' + i] = { tint: 'grey', wilt: 0, s: 0.45, tag: k === 0 ? tag : '?' }; }); return o; }
  KT3D.lab('empty-pots-3d', {
    set: 'trialgarden', view: { dist: 12.2, pitch: 0.66, y: 0.3, z: 0.1 },
    actors: G.mix(G.grid('p', 3, 4, 0, 0, 0, 0, 't_bloom', function (i) { var p = pos(i); return { x: p.x, z: p.z, s: 0.5 + H[i] * 0.07, tint: ['persimmon', 'mustard', 'plum'][Math.floor(i / 4)], tag: String(H[i]), info: ['Plant ' + (i + 1), 'Row ' + ['one: full sun', 'two: half shade', 'three: shade'][Math.floor(i / 4)] + ', harvest ' + H[i] + ' kg']}; }),
      { sun: G.at('t_mark', -5.4, -1.5, 'mustard', 'sun', null, { s: 0.8 }), half: G.at('t_mark', -5.4, 0.25, 'clay', 'half shade', null, { s: 0.8 }), sh: G.at('t_mark', -5.4, 2.0, 'plum', 'shade', null, { s: 0.8 }), b: ['t_board', { x: 5.2, z: -1.2, s: 0.95, tint: 'cream', tag: 'truth: 4.97 kg' }] }),
    scenes: [
      { tab: 'Pure chance', start: ['Twelve plants, all weighed', 'The true average harvest is 4.97 kg. Then some of the notes get lost.'], steps: [
        { t: 'The wind took three notes', p: 'It took any three, from all rows. The gaps have nothing to do with the plants.', do: gone([1, 6, 10], 'lost') },
        { t: 'The average holds', p: 'The other nine give <b>5.02 kg</b>. Only a little less exact. This is the harmless kind: missing completely at random.', do: { b: { tag: '5.02 kg', idle: 'glow' } } }
      ] },
      { tab: 'The shady row', start: ['Juno came to the shade last', 'Often she had no time left for it. Everybody knows which plants stand in the shade.'], steps: [
        { t: 'Three gaps in one row', p: 'The rest gives <b>5.42 kg</b>, too much, because small harvests are missing.', do: G.mix(gone([8, 9, 11], 'no time'), { b: { tag: '5.42 kg', tone: 'red' } }) },
        { t: 'It can be repaired', p: 'You know that a third of the plants stand in the shade. Take the average <b>of each row</b>, then the average of the rows: (6.3 + 5.18 + 2.9) / 3 = 4.79. Much closer, although only one plant speaks for the shade.', do: { b: { tag: 'repaired: 4.79 kg', tone: '', idle: 'glow' }, p10: { idle: 'glow' } } }
      ] },
      { tab: 'The value itself', start: ['The scales are far away', 'Whoever has only a handful of tomatoes doesn\'t walk there. The note stays empty.'], steps: [
        { t: 'The small ones are missing', p: 'Everything under 4 kg is gone, and the remaining eight give 5.74 kg.', do: G.mix(gone([8, 9, 10, 11], 'too little'), { b: { tag: '5.74 kg', tone: 'red' } }) },
        { t: 'And you can\'t see it', p: 'In the table there are only empty fields. Nothing says that they are small. No calculation gets you back to 4.97.', do: { b: { idle: 'shake' } }, pop: ['red', 'Flow broken: the gap depends on the value', 'Only one thing helps: ask the people when they leave the field empty, and give them scales that are close by.', 0, 'Ask Juno'] }
      ] }
    ]
  });
  // compare the fills
  function data(kind) {
    var g = ST.rng(2), L = ST.seq(90, function () { var s = 3 + 7 * g.u(), y = 1.6 + .55 * s + g.n(0, .7), u = g.u(), miss = kind === 'chance' ? u < .35 : kind === 'sun' ? u < (s < 6 ? .7 : .08) : u < (y < 4.6 ? .75 : .05); return [s, y, miss]; });
    return { L: L, g: g };
  }
  BENCH.dials('compare-fills', {
    controls: [{ id: 'why', label: 'Why are values missing?', options: [['chance', 'by chance'], ['sun', 'rather in the shade'], ['value', 'rather small harvests']], value: 'sun' }, { id: 'how', label: 'What do you do?', options: [['drop', 'leave out'], ['mean', 'fill with the mean'], ['model', 'estimate from the sun'], ['multi', 'estimate + chance error']], value: 'drop' }],
    run: function (v) {
      var D = data(v.why), T = D.L, seen = T.filter(function (p) { return !p[2]; }), f = ST.line(seen.map(function (p) { return p[0]; }), seen.map(function (p) { return p[1]; })), m = ST.mean(seen.map(function (p) { return p[1]; })), res = ST.sd(seen.map(function (p) { return p[1] - f.a - f.b * p[0]; }));
      var fill = v.how === 'drop' ? [] : T.filter(function (p) { return p[2]; }).map(function (p) { return [p[0], v.how === 'mean' ? m : f.a + f.b * p[0] + (v.how === 'multi' ? D.g.n(0, res) : 0)]; });
      var all = seen.concat(fill), ys = all.map(function (p) { return p[1]; }), ty = T.map(function (p) { return p[1]; }), mm = ST.mean(ys), sd = ST.sd(ys), r = ST.line(all.map(function (p) { return p[0]; }), ys).r, tr = ST.line(T.map(function (p) { return p[0]; }), ty).r, o = { m: Math.abs(mm - ST.mean(ty)), s: sd / ST.sd(ty), r: r - tr };
      o.html = PLOT({ x: [3, 10], y: [2, 9], xl: 'hours of sun', yl: 'kg', h: 270, label: 'Harvest against sun' }, [{ dots: seen.map(function (p) { return [p[0], p[1]]; }), c: 'lake' }, { dots: fill, c: 'persimmon' }]);
      o.table = { head: ['', 'truth', 'your table'], rows: [['mean', ST.mean(ty).toFixed(2), mm.toFixed(2)], ['spread', ST.sd(ty).toFixed(2), sd.toFixed(2)], ['correlation with sun', tr.toFixed(2), r.toFixed(2)]] };
      o.tone = o.m < .13 && Math.abs(o.r) < .025 && Math.abs(o.s - 1) < .1 ? 'good' : 'bad';
      o.say = o.tone === 'good' ? '<b>Close to the truth</b> in all three rows.' : v.why === 'value' ? 'When the gaps depend on the harvest itself, <b>no fill</b> gets you to the truth. The small ones never appear anywhere.' : v.how === 'drop' ? 'Nothing is invented, but the average is off, because the shady plants are missing.' : v.how === 'mean' ? 'The red points lie on a flat line. The spread and the relation get smaller.' : v.how === 'model' ? 'The mean is good. But the red points lie exactly on a line, so the relation looks tighter than it is.' : 'Better. One draw is still luck, so repeat it several times.';
      return o;
    },
    goals: [['Find a way in which mean, spread and correlation all come close to the truth.', function (v, r) { return r.tone === 'good'; }], ['Find a kind of gap for which even the best way fails.', function (v, r) { return v.why === 'value' && (v.how === 'model' || v.how === 'multi') && r.tone === 'bad'; }]],
    tries: [{ why: 'chance', how: 'drop' }, { why: 'sun', how: 'multi' }, { why: 'value', how: 'multi' }]
  });
  BENCH.dials('noise-slope', {
    controls: [{ id: 'nx', label: 'Error in the hours of sun', min: 0, max: 3, step: 0.25, value: 0, fmt: function (v) { return '±' + v + ' h'; } }, { id: 'ny', label: 'Error in the harvest', min: 0, max: 3, step: 0.25, value: 0, fmt: function (v) { return '±' + v + ' kg'; } }],
    run: function (v) {
      var g = ST.rng(3), P = ST.seq(160, function () { var s = g.n(6.5, 1.5); return [s, 1.8 + .5 * s + g.n(0, .5), g.n(), g.n()]; }), Q = P.map(function (p) { return [p[0] + v.nx * p[2], p[1] + v.ny * p[3]]; }), f = ST.line(Q.map(function (p) { return p[0]; }), Q.map(function (p) { return p[1]; })), t = ST.line(P.map(function (p) { return p[0]; }), P.map(function (p) { return p[1]; }));
      return { b: f.b, t: t.b, html: PLOT({ x: [0, 13], y: [-2, 13], xl: 'measured hours of sun', yl: 'measured harvest', h: 290, label: 'Measured harvest against measured sun' }, [{ dots: Q, c: 'lake', o: .5 }, { line: [[0, t.a], [13, t.a + 13 * t.b]], c: 'moss', dash: 1, w: 2.5 }, { line: [[0, f.a], [13, f.a + 13 * f.b]], c: 'persimmon' }]), cards: [['true slope', t.b.toFixed(2), 'moss'], ['measured slope', f.b.toFixed(2), 'persimmon']],
        say: f.b < t.b * .6 ? '<b>The line has become flat.</b> The effect of the sun is as large as ever, only your measuring hides it.' : v.ny > 1 && v.nx < .6 ? 'The points scatter wildly, and the line hardly moves. Noise in the <b>result</b> costs precision, not direction.' : 'The green dashed line is the truth, the red one is what you would report.', tone: f.b < t.b * .6 ? 'bad' : '' };
    },
    goals: [['Halve the measured slope without touching the harvest.', function (v, r) { return v.ny === 0 && r.b < r.t / 2; }], ['Make the points scatter a lot, and keep the slope within 0.1 of the truth.', function (v, r) { return v.ny >= 2 && Math.abs(r.b - r.t) < .1; }]],
    tries: [{ nx: 2.5, ny: 0 }, { nx: 0, ny: 2 }, { nx: 0, ny: 3 }, { nx: 0, ny: 2.5 }]
  });
})();
