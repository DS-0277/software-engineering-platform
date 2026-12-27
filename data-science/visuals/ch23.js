/* Chapter 23: understanding and trusting a model. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  // 900 deliveries, a model that is right on average
  var g = ST.rng(2301), D = ST.seq(900, function () { var o = { town: g.pick(['centre', 'centre', 'suburb', 'suburb', 'hills']), rain: g.b(.3) ? 'rain' : 'dry', day: g.pick(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']), van: g.pick(['old van', 'new van']) }; o.e = g.n(0, .7) + (o.town === 'hills' && o.rain === 'rain' ? 4.2 : 0) - .15; return o; });
  var NAMES = { town: 'area', rain: 'weather', day: 'weekday', van: 'van' }, OPT = [['town', 'area'], ['rain', 'weather'], ['day', 'weekday'], ['van', 'van']];
  function mean(L) { return ST.mean(L.map(Math.abs)); }
  BENCH.dials('sort-the-mistakes', {
    controls: [{ id: 'a', label: 'Group by', options: OPT, value: 'van' }, { id: 'b', label: 'and by', options: [['-', 'nothing']].concat(OPT), value: '-' }],
    run: function (v) {
      var M = {}, two = v.b !== '-' && v.b !== v.a; D.forEach(function (d) { var k = d[v.a] + (two ? ' + ' + d[v.b] : ''); (M[k] = M[k] || []).push(d.e); });
      var R = Object.keys(M).map(function (k) { return [k, M[k].length, mean(M[k]), ST.mean(M[k])]; }).sort(function (p, q) { return q[2] - p[2]; }), all = mean(D.map(function (d) { return d.e; })), w = R[0], bar = R.slice(0, 8), max = 5;
      return { worst: w, two: two, html: '<div style="display:grid;gap:6px">' + bar.map(function (r) { return '<div style="display:grid;grid-template-columns:minmax(92px,150px) 1fr 52px;gap:8px;align-items:center"><span style="overflow-wrap:anywhere">' + r[0] + '</span><span style="height:16px;border-radius:8px;background:#e6d3ab"><span style="display:block;height:16px;border-radius:8px;width:' + Math.min(100, 100 * r[2] / max) + '%;background:' + (r[2] > 1.6 ? '#a83422' : r[2] > .9 ? '#a87a10' : '#146b66') + '"></span></span><b style="text-align:right">' + r[2].toFixed(1) + ' h</b></div>'; }).join('') + '</div>',
        cards: [['overall', all.toFixed(2) + ' h', 'grey'], ['worst group', w[2].toFixed(2) + ' h', w[2] > 1.6 ? 'red' : 'teal'], ['mean with sign', (w[3] > 0 ? '+' : '') + w[3].toFixed(1) + ' h', 'plum'], ['deliveries', w[1], 'lake']], say: w[2] > 3 ? '<b>Found:</b> rain in the hills. ' + w[1] + ' deliveries with an error of over 4 hours, always too late. One new column (hills and rain) repairs it.' : w[2] > 1.2 ? 'Something is hidden here. Combine it with a second column.' : 'All groups about the same. The problem isn\'t here.', tone: w[2] > 3 ? 'good' : w[2] > 1.2 ? '' : '' };
    },
    goals: [['Find a single column whose groups differ clearly.', function (v, r) { return !r.two && r.worst[2] > 1.2; }], ['Find the corner of two columns where nearly all the damage happens.', function (v, r) { return r.worst[2] > 3; }]],
    tries: [{ a: 'town' }, { a: 'rain' }, { a: 'town', b: 'rain' }]
  });
  // Shapley: sharing the harvest
  var a = {}, W = { '': 2, S: 5, F: 2, W: 2.5, FS: 7, SW: 5.5, FW: 2.5, FSW: 8 }, V = function (l) { return W[l.split('').sort().join('')]; }, N = { S: 'sun', F: 'feed', W: 'water' };
  a.S = ['t_ball', { x: -3.6, z: 1.9, s: .8, tint: 'mustard', tag: 'sun', tagY: 1.2, info: ['Sun', '8.5 hours instead of the usual 5.'] }]; a.F = ['crate', { x: -2.3, z: 1.9, s: .8, tag: 'feed', tagY: 1.2, info: ['Feed', '25 grams.'] }]; a.W = ['t_can', { x: -1.0, z: 1.9, s: .8, tint: 'lake', tag: 'water', tagY: 1.2, info: ['Water', '2.2 litres.'] }];
  a.t = ['t_tray', { x: 2.2, z: .3, sx: 2.2, sz: 1.5, tint: 'moss', info: ['The bed', 'Whoever is in it helps the plant.'] }]; a.p = ['t_sprout', { x: 2.2, z: -.2, y: .14, s: 1.3, tint: 'green' }]; a.b = ['t_board', { x: 0, z: -3.6, s: 1, tag: 'without help: 2 kg', tagY: 3.0 }];
  ['S', 'F', 'W'].forEach(function (k, i) { a['m' + k] = ['t_mark', { x: -3.6 + i * 1.3, z: 3.1, s: .65, tint: ['mustard', 'clay', 'lake'][i], vis: 0, tag: '' }]; });
  function join(order, i) { var o = {}, k = order[i], before = V(order.slice(0, i)), now = V(order.slice(0, i + 1)); o[k] = { x: 1.2 + i * 1.0, z: .95, hop: 1, y: .1 }; o.p = { s: .7 + now * .32 }; o.b = { tag: N[k] + ': ' + before + ' to ' + now + ' kg' }; o['m' + k] = { vis: 1, tag: '+' + (now - before) }; return o; }
  function run(order, words) { return words.map(function (w, i) { return { t: w[0], p: w[1], do: join(order, i) }; }); }
  KT3D.lab('share-the-harvest-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .5, y: .75, z: 0 }, actors: a,
    scenes: [
      { tab: 'Sun first', start: ['Three helpers', 'Without help, the plant bears 2 kg. With sun, feed and water 8 kg. Who has earned how much of the 6 kg? One after the other, please.'], steps: run('SFW', [['The sun comes', 'From 2 to 5 kg: the sun gets +3.'], ['Then the feed', 'From 5 to 7: +2. With enough sun, feed is worth something.'], ['Then the water', 'From 7 to 8: +1. Together 6 kg.']]) },
      { tab: 'Feed first', start: ['Another order', 'The same three, but now the feed comes first.'], steps: run('FWS', [['The feed comes', 'From 2 to 2 kg: +0. Without sun, the plant can\'t do anything with it.'], ['Then the water', 'From 2 to 2.5: +0.5.'], ['Then the sun', 'From 2.5 to 8: +5.5! The sun reaps what the other two have prepared.']]).concat([{ t: 'Unfair', p: 'Just now, the feed was worth 2 kg, now 0. The order alone decides.', do: { b: { tag: 'feed: 2 kg or 0?', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: whoever comes last gets it all', 'The share depends on the order, and there is no right order. So we try all six and take the mean.', 2, 'All six orders'] }]) },
      { tab: 'All six', set: { S: { x: 1.2, z: .95, y: .1 }, F: { x: 2.2, z: .95, y: .1 }, W: { x: 3.2, z: .95, y: .1 }, p: { s: 3.2 }, b: { tag: 'six orders' } }, start: ['Shapley\'s idea', 'Three helpers can come in six orders. For each one, we write down who brought how much.'], steps: [
        { t: 'The sun', p: '3, 3, 5, 3, 5.5 and 5.5 kg: on average <b>4.2 kg</b>.', do: { mS: { vis: 1, tag: 'sun 4.2' }, S: { idle: 'glow' } } },
        { t: 'The feed', p: '0, 0, 2, 0, 2.5 and 2.5: on average <b>1.2 kg</b>.', do: { mF: { vis: 1, tag: 'feed 1.2' }, S: { idle: '' }, F: { idle: 'glow' } } },
        { t: 'The water', p: '0.5, 0.5, 0.5, 0.5, 1 and 1: on average <b>0.7 kg</b>. Together 6 kg (rounded): nothing is lost, nothing is counted twice.', do: { mW: { vis: 1, tag: 'water 0.7' }, F: { idle: '' }, W: { idle: 'glow' }, b: { tag: '2 + 6 = 8 kg', tone: 'green' } } }
      ] }
    ]
  });
  // pull the lever
  var LV = { mails: ['more reminder emails', -4.1, .2, 'Unopened emails are a symptom. Those who want to leave now get even more post that they don\'t read.'], late: ['no more late deliveries', -2.4, -3.6, 'A real cause. The model even promised too little, because part of the effect was hidden in the emails and calls.'], phone: ['hide the support number', -1.8, 2.3, 'The calls disappear, the problems don\'t. Whoever can\'t reach anybody leaves.'], gift: ['no more gift boxes', -.6, 0, 'People with gift boxes leave more often because they never chose the box. Without gifts, they would never have become customers.'], months: ['wait until all have been here for longer', -3.0, 0, 'You can\'t order time. Those who have been here for long are the ones who stayed.'] };
  var SGN = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1); };
  BENCH.dials('pull-the-lever', {
    controls: [{ id: 'l', label: 'Lever', options: Object.keys(LV).map(function (k) { return [k, LV[k][0]]; }), value: 'gift' }, { id: 'on', label: 'What do you do?', options: [['ask', 'ask the model'], ['do', 'really do it']], value: 'ask' }],
    run: function (v) {
      var L = LV[v.l], real = v.on === 'do', base = 12.5, m = base + L[1], w = base + L[2], bars = [[.2, .9, base], [1.2, 1.9, m]].concat(real ? [[2.2, 2.9, w]] : []);
      return { html: PLOT({ x: [0, 3.1], y: [0, 16], xt: [.55, 1.55, 2.55], fx: function (x) { return x < 1 ? 'today' : x < 2 ? 'the model says' : 'really'; }, yl: '% who leave', h: 260, label: 'Share who leave' }, [{ bars: [bars[0]], c: 'grey', o: 1 }, { bars: [bars[1]], c: 'mustard', o: 1 }, real && { bars: [bars[2]], c: L[2] < -1 ? 'moss' : L[2] > 1 ? 'red' : 'lake', o: 1 }]),
        cards: [['promised', SGN(L[1]) + ' points', 'mustard'], ['really', real ? SGN(L[2]) + ' points' : '?', !real ? 'grey' : L[2] < -1 ? 'moss' : L[2] > 1 ? 'red' : 'lake']], say: real ? L[3] : 'The model simply sets the column to a new value and predicts. It sounds promising.', tone: !real ? '' : L[2] < -1 ? 'good' : 'bad' };
    },
    goals: [['Ask for the lever with the biggest promise.', function (v) { return v.l === 'mails'; }], ['Find the lever that really works.', function (v) { return v.on === 'do' && v.l === 'late'; }], ['Find the one that makes things worse.', function (v) { return v.on === 'do' && v.l === 'phone'; }]],
    tries: [{ l: 'mails' }, { l: 'late', on: 'do' }, { l: 'phone', on: 'do' }]
  });
  // three ideas of fairness
  var GR = { A: { b: .8, m1: 6.4, m0: 4.2 }, B: { b: .6, m1: 5.6, m0: 3.6 } }, SD = 1.2;
  function grp(q, t) { var r = 1 - ST.cdf((t - q.m1) / SD), f = 1 - ST.cdf((t - q.m0) / SD), y = q.b * r + (1 - q.b) * f; return { yes: y, rec: r, pre: q.b * r / Math.max(1e-9, y) }; }
  var PC = function (x) { return Math.round(100 * x) + '%'; };
  BENCH.dials('all-three', {
    controls: [{ id: 'a', label: 'Limit for A', min: 2, max: 8, step: .1, value: 5, fmt: function (v) { return (+v).toFixed(1); } }, { id: 'b', label: 'Limit for B', min: 2, max: 8, step: .1, value: 5, fmt: function (v) { return (+v).toFixed(1); } }],
    run: function (v) {
      var A = grp(GR.A, v.a), B = grp(GR.B, v.b), T = [['Approved', 'yes'], ['Recall: reliable payers with a yes', 'rec'], ['Precision: yes, and really pays', 'pre']], E = T.map(function (t) { return Math.abs(A[t[1]] - B[t[1]]) < .015; }), k = E.filter(Boolean).length, H = function (q, c) { return [{ area: ST.curve(function (x) { return q.b * ST.pdf((x - q.m1) / SD); }, 0, 10), c: c, o: .6 }, { area: ST.curve(function (x) { return (1 - q.b) * ST.pdf((x - q.m0) / SD); }, 0, 10), c: 'red', o: .55 }]; };
      return { E: E, k: k, some: A.yes > .1 && B.yes > .1 && A.yes < .97, html: '<b>Group A</b> (80% pay)' + PLOT({ x: [0, 10], y: [0, .4], h: 130, yt: 0, xt: 0, label: 'Group A' }, H(GR.A, 'teal').concat([{ v: v.a, c: 'plum', t: 'yes from here' }])) + '<b>Group B</b> (60% pay)' + PLOT({ x: [0, 10], y: [0, .4], h: 150, yt: 0, xl: 'score', label: 'Group B' }, H(GR.B, 'teal').concat([{ v: v.b, c: 'plum', t: 'yes from here' }])) + '<p style="margin:6px 0">Green: will pay. Red: won\'t pay.</p>',
        table: { head: ['', 'A', 'B', 'equal?'], rows: T.map(function (t, i) { return [t[0], PC(A[t[1]]), PC(B[t[1]]), E[i] ? 'yes' : 'no']; }) }, say: k === 3 ? 'All three.' : E[0] ? '<b>Equal approval.</b> But look at the other two: the yes doesn\'t mean the same in both groups.' : E[1] ? '<b>Equal chance</b> for reliable payers. The price: more unpaid invoices in B.' : E[2] ? '<b>The yes means the same.</b> But reliable payers in B get a yes less often.' : 'Move the limits until one of the lines says yes.', tone: k ? 'good' : '' };
    },
    goals: [['Make the share of approvals equal.', function (v, r) { return r.E[0] && r.some; }], ['Make the recall equal.', function (v, r) { return r.E[1] && r.some; }], ['Make the precision equal. Have you ever seen three times yes?', function (v, r) { return r.E[2] && r.some; }]],
    tries: (function () { var o = []; for (var b = 2; b <= 8; b += .1) o.push({ a: 5, b: Math.round(b * 10) / 10 }); return o; })()
  });
})();
