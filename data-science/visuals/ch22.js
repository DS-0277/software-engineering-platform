/* Chapter 22: judging yes-or-no models. */
(function () {
  'use strict';
  var G = GREENHOUSE, a = {}, g = ST.rng(2201), SICK = [3, 7, 11, 14, 18], ALARM = [3, 7, 11, 18, 5, 16], P = function (i) { return [-3.6 + (i % 10) * .8, 1.9 - Math.floor(i / 10) * .95]; };
  var BX = [-3.6, -1.2, 1.2, 3.6], NAME = ['found', 'missed', 'false alarm', 'left alone'], TT = ['moss', 'red', 'mustard', 'lake'];
  function basketOf(i) { var s = SICK.indexOf(i) >= 0, f = ALARM.indexOf(i) >= 0; return s ? (f ? 0 : 1) : (f ? 2 : 3); }
  ST.seq(20).forEach(function (i) { a['p' + i] = ['t_sprout', { x: P(i)[0], z: P(i)[1], s: 1.05 + .25 * g.u(), tint: 'green', info: ['Seedling ' + (i + 1), 'Whether it is sick will only be known in the lab.'] }]; });
  BX.forEach(function (x, k) { a['b' + k] = ['t_tray', { x: x, z: .5, sx: 1.14, sz: 1.35, tint: TT[k], vis: 0, tag: NAME[k], tagY: 1.8 }]; });
  a.c = ['bot', { x: 3.9, z: 3.2, s: .5, tag: 'camera', tagY: 1.25 }]; a.b = ['t_board', { x: 0, z: -3.9, s: 1, tag: '20 seedlings', tagY: 3.0 }];
  function each(f) { var o = {}; ST.seq(20).forEach(function (i) { o['p' + i] = f(i); }); return o; }
  var cnt = [0, 0, 0, 0], POS = ST.seq(20, function (i) { var k = basketOf(i), n = cnt[k]++; return [BX[k] + ((n % 5) - 2) * .36, 0 + Math.floor(n / 5) * .4]; });
  var SORT = each(function (i) { return { x: POS[i][0], z: POS[i][1], y: .14, hop: .8, s: 1, idle: '', tag: '', tint: SICK.indexOf(i) >= 0 ? 'rose' : 'green' }; });
  KT3D.lab('four-baskets-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .6, y: .5, z: -.1 }, actors: a,
    scenes: [
      { tab: 'Sort them', start: ['Twenty seedlings', 'Some of them are sick, but nobody can see which ones. The camera looks at each one.'], steps: [
        { t: 'The camera decides', p: 'It reports six plants: "sick". It leaves the other fourteen alone.', do: G.mix(each(function (i) { return ALARM.indexOf(i) >= 0 ? { idle: 'glow', tag: '!', hop: .3 } : {}; }), { b: { tag: '6 reported' } }) },
        { t: 'The truth from the lab', p: 'A week later we know: five were really sick (pink).', do: G.mix(each(function (i) { return { tint: SICK.indexOf(i) >= 0 ? 'rose' : 'green' }; }), { b: { tag: '5 really sick' } }) },
        { t: 'Four baskets', p: 'Four found, one missed, two false alarms, thirteen rightly left alone.', do: G.mix(SORT, { b0: { vis: 1, tag: 'found: 4' }, b1: { vis: 1, tag: 'missed: 1' }, b2: { vis: 1, tag: 'false alarm: 2' }, b3: { vis: 1, tag: 'left alone: 13' }, b: { tag: '17 of 20 right' } }) },
        { t: 'Two questions', p: '<b>Recall:</b> green and red together are the sick ones, 4 of 5 found = 80%. <b>Precision:</b> green and yellow are the reported ones, 4 of 6 were right = 67%.', do: { b: { tag: 'recall 80%, prec. 67%', tone: 'green' }, b0: { idle: 'glow' } } }
      ] },
      { tab: 'Always healthy', set: each(function (i) { return { tint: SICK.indexOf(i) >= 0 ? 'rose' : 'green' }; }), start: ['A lazy camera', 'What if the camera simply says "healthy" every time?'], steps: [
        { t: 'Sorted', p: 'Fifteen are rightly left alone. It is right in 15 of 20 cases, so 75%. Doesn\'t sound that bad?', do: G.mix({ b1: { vis: 1, tag: 'missed: 5' }, b3: { vis: 1, tag: 'left alone: 15' } }, (function () { var m = 0, h = 0; return each(function (i) { var s = SICK.indexOf(i) >= 0, n = s ? m++ : h++; return { x: BX[s ? 1 : 3] + ((n % 5) - 2) * .36, z: 0 + Math.floor(n / 5) * .4, y: .14, s: 1, hop: .8 }; }); })(), { b: { tag: 'accuracy 75%' } }) },
        { t: 'And the sick ones?', p: 'All five stay in the greenhouse and infect their neighbours.', do: { b1: { idle: 'shake' }, b: { tag: 'found: 0 of 5', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: accuracy without use', 'The rarer the sick plants, the better this camera looks: with 1% sick ones it would be 99% accurate. Always look at the four baskets.', 0, 'Take the real camera'] }
      ] }
    ]
  });
  // two hills and a threshold
  function tail(m, t) { return 1 - ST.cdf((t - m) / 1.3); }
  var BASE = { half: .5, tenth: .1, rare: .01 };
  function rates(t, sep, base) { var r = tail(5 + sep, t), f = tail(3.4, t), tp = 1000 * base * r, fp = 1000 * (1 - base) * f; return { r: r, f: f, tp: tp, fp: fp, fn: 1000 * base - tp, tn: 1000 * (1 - base) - fp, p: tp + fp > 1e-9 ? tp / (tp + fp) : 1 }; }
  BENCH.dials('move-the-threshold', {
    controls: [{ id: 't', label: 'Threshold', min: 1, max: 9, step: .25, value: 8.5, fmt: function (v) { return 'score ' + (+v).toFixed(2); } }, { id: 'm', label: 'Model', options: [['0', 'weak'], ['1.6', 'good']], value: '0' }],
    run: function (v) {
      var q = rates(v.t, +v.m, .1), H = function (m, w) { return function (x) { return w * ST.pdf((x - m) / 1.3) / 1.3; }; }, no = H(3.4, 9), yes = H(5 + +v.m, 1), n = function (x) { return Math.round(x); }, z = [n(q.tp), n(q.fn), n(q.fp), n(q.tn)];
      return { r: q.r, p: q.p, html: PLOT({ x: [0, 11], y: [0, 3], xl: 'score of the model', yt: 0, h: 270, label: 'Scores of healthy and sick plants' }, [{ area: ST.curve(no, 0, 11), c: 'lake', o: .35 }, { area: ST.curve(no, v.t, 11), c: 'mustard', o: .7 }, { area: ST.curve(yes, 0, 11), c: 'red', o: .75 }, { area: ST.curve(yes, v.t, 11), c: 'moss', o: .95 }, { v: v.t, c: 'plum', t: 'threshold' }]) + '<p style="margin:6px 0">1,000 plants, 100 of them sick. Blue: healthy, left alone. Yellow: false alarms. Green: found. Red: missed.</p>',
        table: { head: ['', 'reported', 'left alone'], rows: [['really sick', z[0], z[1]], ['really healthy', z[2], z[3]]] },
        cards: [['recall', Math.round(100 * q.r) + '%', 'moss'], ['precision', Math.round(100 * q.p) + '%', 'mustard'], ['accuracy', ((q.tp + q.tn) / 10).toFixed(1) + '%', 'grey']], say: q.r < .1 ? 'Hardly anybody is reported. "Always healthy" would also be 90% accurate.' : q.r > .9 && q.p < .3 ? 'Nearly all sick ones found, but most alarms are false.' : 'Move the line to the left: more green, but also more yellow.' };
    },
    goals: [['Find at least 80% of the sick plants.', function (v, r) { return r.r >= .8; }], ['Get a precision of at least 60%.', function (v, r) { return v.t < 8.5 && r.p >= .6; }], ['Both at once: recall 80% and precision 60%. What do you need for this?', function (v, r) { return r.r >= .8 && r.p >= .6; }]],
    tries: [{ t: 3.5 }, { t: 6.5 }, { t: 7 }, { t: 7.5 }, { t: 5, m: '1.6' }, { t: 5.25, m: '1.6' }, { t: 5.5, m: '1.6' }]
  });
  // both curves
  var PC = function (x) { return Math.round(100 * x) + '%'; };
  BENCH.dials('draw-the-curve', {
    controls: [{ id: 't', label: 'Threshold', min: 0, max: 10, step: .25, value: 9, fmt: function (v) { return 'score ' + (+v).toFixed(2); } }, { id: 'b', label: 'How many are yes?', options: [['half', '50%'], ['tenth', '10%'], ['rare', '1%']], value: 'half' }],
    run: function (v) {
      var B = BASE[v.b], q = rates(v.t, .6, B), T = ST.seq(141, function (i) { return 14 - i * .1; }), auc = ST.cdf((5.6 - 3.4) / (1.3 * Math.SQRT2)), pt = T.map(function (t) { return rates(t, .6, B); }), ap = 0; pt.forEach(function (z, i) { if (i) ap += (z.r - pt[i - 1].r) * z.p; });
      var O = { x: [0, 1], y: [0, 1], w: 340, h: 300, min: 240, max: 420, xt: [0, .25, .5, .75, 1], yt: [0, .25, .5, .75, 1], fx: PC, fy: PC };
      var S = function (e) { return Object.assign({}, O, e); };
      return { q: q, ap: ap, html: '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px"><div><b>ROC curve</b>' + PLOT(S({ xl: 'false alarms among the no cases', yl: 'recall', label: 'ROC curve' }), [{ line: [[0, 0], [1, 1]], c: 'grey', w: 2, dash: 1 }, { line: pt.map(function (z) { return [z.f, z.r]; }), c: 'teal' }, { dots: [[q.f, q.r]], c: 'persimmon', r: 8, o: 1 }]) + '</div><div><b>Precision-recall curve</b>' + PLOT(S({ xl: 'recall', yl: 'precision', label: 'Precision-recall curve' }), [{ line: [[0, B], [1, B]], c: 'grey', w: 2, dash: 1 }, { line: pt.map(function (z) { return [z.r, z.p]; }), c: 'plum' }, { dots: [[q.r, q.p]], c: 'persimmon', r: 8, o: 1 }]) + '</div></div>',
        cards: [['AUC', auc.toFixed(2), 'teal'], ['average precision', ap.toFixed(2), 'plum'], ['reported of 1,000', Math.round(q.tp + q.fp), 'mustard'], ['of these really yes', Math.round(q.tp), 'moss']], say: v.b === 'rare' ? 'The ROC curve hasn\'t moved at all. But among the reported ones, there are now almost only false alarms. Only the right-hand curve shows this.' : 'Each threshold is one point on both curves. Dashed: guessing.', tone: v.b === 'rare' ? 'bad' : '' };
    },
    goals: [['Walk along the curve to a recall of about 80%.', function (v, r) { return r.q.r > .74 && r.q.r < .86; }], ['Stay there and make the event rare (1%). Which curve collapses?', function (v, r) { return v.b === 'rare' && r.q.r > .74 && r.q.r < .86; }], ['Still at 1%: find a threshold with a precision of at least 30%. What is the recall now?', function (v, r) { return v.b === 'rare' && r.q.p >= .3 && v.t < 9; }]],
    tries: [{ t: 4.5 }, { t: 4.5, b: 'rare' }, { t: 7.5, b: 'rare' }, { t: 8, b: 'rare' }, { t: 8.5, b: 'rare' }, { t: 8.75, b: 'rare' }]
  });
})();
