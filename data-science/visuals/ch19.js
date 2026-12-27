/* Chapter 19: predicting. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  BENCH.judge('frame-the-problem', { word: 'Request', items: [
    { q: '"Predict which subscribers are unhappy." Ida can phone 50 people a week.', options: [['How unhappy is each customer, from 1 to 10?', 'Nobody has written down unhappiness. There is no target to learn from.'], ['Who cancels within the next 30 days, seen from Monday morning?', 'Right. It is written in the data, it has a time, and Ida can phone before it happens.'], ['Who has cancelled in the last year?', 'We know this already. Nobody needs a model for it.']], answer: 1 },
    { q: '"AI should tell us how much to order." Omar orders every Thursday for the following week.', options: [['How many pieces of each product will be sold in the coming week, seen from Thursday?', 'Right. One row = one product in one week, and the moment is Omar\'s Thursday.'], ['How many did we sell last week?', 'This is a report, not a forecast.'], ['How many will be sold tomorrow?', 'The goods only arrive next week. The forecast would come too late.']], answer: 0 },
    { q: '"Find out which deliveries were late." The list should be ready on Friday.', options: [['A classification model with 20 columns', 'The times are in the delivery log. Filter them.'], ['No model: a query is enough', 'Right. What has already happened and is written down doesn\'t have to be predicted.'], ['A forecast for next week', 'Nobody asked for that.']], answer: 1 },
    { q: '"Which customers would buy more if we gave them a voucher?"', options: [['Who will buy a lot next month?', 'Those would buy anyway. You would give the vouchers to the wrong people.'], ['For whom does the voucher change something?', 'Right, and for this you need an experiment: part of them gets a voucher by lot. A normal prediction doesn\'t answer it.'], ['Who used vouchers before?', 'This doesn\'t tell you what they would have bought without.']], answer: 1 },
    { q: '"Predict returns so that we can pack those orders more carefully." The prediction is needed at the packing table.', options: [['With all columns of the returns table', 'It is only filled in after the return.'], ['With what is known when packing: products, price, first order or not', 'Right. The moment of the prediction decides which columns are allowed.'], ['With the text of the complaints', 'They only come after the delivery.']], answer: 1 },
    { q: '"The model says: 73% chance of rain-related delays." And then?', options: [['We show it on the dashboard', 'Who does what differently because of it?'], ['Above 60%, Milo starts an hour earlier. This costs $30, a delayed tour costs $90', 'Right. An action, a threshold and what each mistake costs. Now the prediction is worth something.'], ['We make it more accurate first', 'As long as nobody acts on it, accuracy is worth nothing.']], answer: 1 }
  ], end: 'Who acts? What exactly is the target? When is the prediction made? What is known at that moment?' });
  // the locked shed
  var a = {}, g = ST.rng(192), N = 20, OUT = [3, 6, 12, 15, 18], TT = ['teal', 'lake', 'moss', 'plum', 'rose'], P = function (i) { return [-4.1 + (i % 5) * 1.12, 1.5 - Math.floor(i / 5) * 1.0]; };
  ST.seq(N).forEach(function (i) { a['p' + i] = ['t_bloom', { x: P(i)[0], z: P(i)[1], s: .52 + .16 * g.u(), tint: TT[i % 5], info: ['Plant ' + (i + 1), 'Its sun, its water and its harvest are known.'] }]; });
  a.h = ['house', { x: 3.1, z: -1.1, s: 1.35, tint: 'clay', info: ['The shed', 'Here lies the test set.'] }]; a.k = ['t_mark', { x: 3.1, z: 1.8, s: .75, tint: 'red', tag: 'the shed' }]; a.b = ['t_board', { x: -1, z: -3.6, s: 1, tag: '20 plants', tagY: 3.0 }]; a.m = ['bot', { x: 1.15, z: 1.9, s: .55, tag: 'the model', tagY: 1.5, vis: 0 }];
  function inShed(v) { return G.set(OUT.map(function (i) { return 'p' + i; }), function (k) { return { x: 2.5 + (k % 3) * .6, z: -.9 - Math.floor(k / 3) * .4, hop: 1, vis: v, s: v ? .5 : .2 }; }); }
  function openShed() { return G.set(OUT.map(function (i) { return 'p' + i; }), function (k) { return { vis: 1, s: .55, x: 1.9 + k * .62, z: .35, hop: .6 }; }); }
  KT3D.lab('locked-shed-3d', {
    set: 'trialgarden', view: { dist: 11.5, pitch: .62, y: .5, z: -.1 }, actors: a,
    scenes: [
      { tab: 'Lock it', start: ['Twenty plants', 'We know the harvest of all of them. We want a model that predicts the harvest of <b>new</b> plants.'], steps: [
        { t: 'Lots first', p: 'Five plants are drawn by lot and put into the shed. Then it is locked. Nobody looks at them any more.', do: G.mix(inShed(0), { k: { tag: 'locked' }, b: { tag: '15 to learn, 5 locked' } }) },
        { t: 'Learn', p: 'The model learns from the other fifteen. We try things out, change them, compare. All of this outside the shed.', do: G.mix({ m: { vis: 1, hop: .5 } }, G.set('p', N, function (i) { return OUT.indexOf(i) < 0 ? { idle: 'glow' } : {}; }), { b: { tag: 'error outside: 0.4 kg' } }) },
        { t: 'Open it, once', p: 'Only when everything is decided do we open the shed. The model predicts five plants that it has never seen. The error is 0.6 kg: this is the honest number.', do: G.mix(G.set('p', N, function (i) { return OUT.indexOf(i) < 0 ? { idle: '' } : {}; }), openShed(), { k: { tag: 'open' }, b: { tag: 'honest: 0.6 kg', tone: 'green' } }) }
      ] },
      { tab: 'Just a quick look', set: G.mix(inShed(0), { m: { vis: 1 }, k: { tag: 'locked' }, b: { tag: 'error outside: 0.4 kg' } }), start: ['Curious', 'The shed is locked. But the key is lying around.'], steps: [
        { t: 'A first look', p: 'Version 1: 0.72 kg. "Hm. I\'ll change something."', do: G.mix(openShed(), { k: { tag: 'look 1: 0.72' } }) },
        { t: 'And another', p: 'Version 2: 0.66. Version 3: 0.69. Version 4 to 30 ...', do: { k: { tag: 'look 30', idle: 'shake' }, h: { idle: 'shake' } } },
        { t: 'A new record', p: 'Version 31: 0.41 kg! It fits exactly these five plants.', do: { b: { tag: 'record: 0.41 kg', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: the test has become training', 'You have chosen the version that is best for these five plants. For new ones, the error is still about 0.6. Now nobody knows the honest number any more.', 0, 'Start again, with a lock'] }
      ] }
    ]
  });
  // the wiggle dial
  function poly(x, y, k) { var u = x.map(function (v) { return v / 3 - 1; }), T = function (v) { var o = [1, v]; for (var i = 2; i <= k; i++) o.push(2 * v * o[i - 1] - o[i - 2]); return o.slice(0, k + 1); }, M = u.map(T), p = k + 1, A = ST.seq(p, function (i) { return ST.seq(p + 1, function (j) { return ST.sum(M.map(function (r, q) { return r[i] * (j < p ? r[j] : y[q]); })) + (i === j ? 1e-7 : 0); }); }); for (var i = 0; i < p; i++) { var m = i; for (var q = i + 1; q < p; q++) if (Math.abs(A[q][i]) > Math.abs(A[m][i])) m = q; var t = A[i]; A[i] = A[m]; A[m] = t; for (q = 0; q < p; q++) if (q !== i) { var f = A[q][i] / A[i][i]; for (var j = i; j <= p; j++) A[q][j] -= f * A[i][j]; } } var c = A.map(function (r, i) { return r[p] / r[i]; }); return function (v) { var z = T(v / 3 - 1); return ST.sum(z.map(function (w, i) { return w * c[i]; })); }; }
  var F = function (x) { return 3 + 2 * Math.sin(x); };
  function sample(n, seed) { var g = ST.rng(seed), x = ST.seq(n, function (i) { return .02 + 5.96 * (i + g.u()) / n; }); return [x, x.map(function (v) { return F(v) + g.n(0, .7); })]; }
  var NEW = sample(600, 99);
  BENCH.dials('wiggle-dial', {
    controls: [{ id: 'k', label: 'Flexibility (degree)', min: 0, max: 14, step: 1, value: 0, fmt: String }, { id: 'n', label: 'Training data', options: [['25', '25 plants'], ['400', '400 plants']], value: '25' }],
    run: function (v) {
      var S = sample(+v.n, 1943), f = poly(S[0], S[1], v.k), E = function (D) { return Math.sqrt(ST.mean(D[0].map(function (x, i) { var e = f(x) - D[1][i]; return e * e; }))); }, a = E(S), b = Math.min(9.9, E(NEW)), all = ST.seq(15, function (k) { var f2 = poly(S[0], S[1], k); return Math.sqrt(ST.mean(NEW[0].map(function (x, i) { var e = f2(x) - NEW[1][i]; return e * e; }))); }), min = Math.min.apply(null, all), near = b < min * 1.03, tr = ST.seq(15, function (k) { var f2 = poly(S[0], S[1], k); return Math.sqrt(ST.mean(S[0].map(function (x, i) { var e = f2(x) - S[1][i]; return e * e; }))); });
      return { near: near, a: a, b: b, html: PLOT({ x: [0, 6], y: [-.5, 7], xl: 'sun (scaled)', yl: 'harvest', h: 270, label: 'Points and the fitted curve' }, [{ dots: S[0].map(function (x, i) { return [x, S[1][i]]; }), c: 'teal', r: v.n === '25' ? 5 : 2.5, o: v.n === '25' ? .8 : .35 }, { line: ST.curve(F, 0, 6), c: 'grey', w: 2, dash: 1 }, { line: ST.curve(function (x) { return Math.max(-3, Math.min(10, f(x))); }, 0, 6, 240), c: 'persimmon' }]) + '<p style="margin:6px 0">Dashed: the truth. Orange: the model.</p>' + PLOT({ x: [0, 14], y: [0, 3], xl: 'flexibility', yl: 'error', h: 210, label: 'Training and test error' }, [{ line: tr.map(function (e, k) { return [k, e]; }), c: 'teal' }, { line: all.map(function (e, k) { return [k, Math.min(3.2, e)]; }), c: 'persimmon' }, { v: v.k, c: 'plum', w: 2 }]),
        cards: [['error in training', a.toFixed(2), 'teal'], ['error on new plants', b >= 9.9 ? 'over 9' : b.toFixed(2), near ? 'moss' : 'red'], ['the noise', '0.70', 'grey']], say: near ? 'The sweet spot: hardly more error on new plants than the noise allows.' : v.k < 3 ? '<b>Too simple:</b> the model misses the curve. Both errors are high.' : '<b>Too clever:</b> the curve chases single points. In training it gets better and better, on new plants worse and worse.', tone: near ? 'good' : 'bad' };
    },
    goals: [['Find a setting that works well on new plants.', function (v, r) { return v.n === '25' && r.near; }], ['Turn it up until the training error is below 0.35. What happens on the right?', function (v, r) { return v.n === '25' && r.a < .35; }], ['Now take 400 plants and the same high setting.', function (v, r) { return v.n === '400' && v.k >= 11; }]], tries: [{ k: 3 }, { k: 4 }, { k: 5 }, { k: 13 }, { k: 14 }, { n: '400', k: 14 }]
  });
  // the turning beds
  var b = {}, g5 = ST.rng(195), BX = [-3.7, -1.85, 0, 1.85, 3.7], ER = ['0.46', '0.47', '0.49', '0.52', '0.50'];
  BX.forEach(function (x, i) { b['t' + i] = ['t_tray', { x: x, z: 0, sx: 1.05, sz: 1.9, tint: 'teal', info: ['Bed ' + (i + 1), 'A fifth of the training data, chosen by lot.'] }]; for (var k = 0; k < 4; k++) b['s' + i + k] = ['t_sprout', { x: x - .38 + (k % 2) * .76, z: -.65 + Math.floor(k / 2) * 1.2, y: .16, s: 1 + .4 * g5.u(), tint: 'green' }]; b['m' + i] = ['t_mark', { x: x, z: 2.1, s: .7, tint: 'mustard', tag: 'part ' + (i + 1) }]; });
  b.b = ['t_board', { x: 0, z: -3.5, s: 1, tag: 'five parts', tagY: 3.0 }];
  function turn(i, t) { var o = {}; BX.forEach(function (x, k) { o['t' + k] = { tint: k === i ? 'mustard' : 'teal' }; o['m' + k] = { tag: k === i ? 'test: ' + ER[k] : k < i ? ER[k] + ' ✓' : 'learn' }; }); o.b = { tag: t || 'round ' + (i + 1) }; return o; }
  KT3D.lab('turning-beds-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .62, y: .45, z: 0 }, actors: b,
    scenes: [
      { tab: 'Five rounds', start: ['Five beds', 'The training data, divided into five equal parts by lot. The locked shed is still locked.'], steps: [
        { t: 'Round 1', p: 'Yellow is tested, teal is for learning. Error: 0.46.', do: turn(0) },
        { t: 'Round 2', p: 'The next bed. The model starts from scratch, it has forgotten round 1.', do: turn(1) },
        { t: 'Rounds 3 to 5', p: 'And so on, until every bed has been tested once.', do: turn(4, 'round 5') },
        { t: 'The mean', p: 'Five errors: 0.46, 0.47, 0.49, 0.52 and 0.50. The mean is 0.49, and you also see how much it varies. Every plant was tested once, by a model that didn\'t know it.', do: { b: { tag: 'mean: 0.49', tone: 'green', idle: 'glow' }, m4: { tag: '0.50 ✓' }, t4: { tint: 'teal' } } }
      ] },
      { tab: 'Only forwards', set: G.set('m', 5, function (i) { return { tag: ['Jan', 'Feb', 'Mar', 'Apr', 'May'][i] }; }), start: ['Time order', 'Now the five beds are five months. We want to predict the future.'], steps: [
        { t: 'By lot?', p: 'Test March, learn from January, February, April <b>and May</b>.', do: { t2: { tint: 'mustard' }, m2: { tag: 'Mar: test' }, t3: { idle: 'shake' }, t4: { idle: 'shake' }, b: { tag: 'learns from May?', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: it knows the future', 'In March, nobody knew what April and May would bring. The error looks smaller than it will be in real use.', 2, 'Only forwards'] }
      ] },
      { tab: 'Step by step', set: G.mix(G.set('m', 5, function (i) { return { tag: ['Jan', 'Feb', 'Mar', 'Apr', 'May'][i] }; }), G.set('t', 5, { tint: 'grey' })), start: ['The honest way', 'Grey months haven\'t happened yet.'], steps: [
        { t: 'Learn January, test February', p: 'Not much to learn from yet.', do: { t0: { tint: 'teal' }, t1: { tint: 'mustard' }, b: { tag: 'step 1' } } },
        { t: 'Learn two, test March', p: 'The training part grows.', do: { t1: { tint: 'teal' }, t2: { tint: 'mustard' }, b: { tag: 'step 2' } } },
        { t: 'And on', p: 'Up to: learn January to April, test May. Exactly as in real use: always from the past into the next month.', do: { t2: { tint: 'teal' }, t3: { tint: 'teal' }, t4: { tint: 'mustard' }, b: { tag: 'step 4', tone: 'green' } } }
      ] }
    ]
  });
  // find the leak
  var K = function (q, leak, why, no) { return { q: q, options: [['Clean', leak ? no : why], ['It leaks', leak ? why : no]], answer: leak ? 1 : 0 }; };
  BENCH.judge('find-the-leak', { word: 'Case', items: [
    K('Who will cancel next month? Column: number of days since the last order, counted up to the day of the prediction.', 0, 'Right. It only looks back from the day of the prediction.', 'Nothing here comes from the future. It would only be a leak if you counted up to the end of the month.'),
    K('Which parcel will arrive damaged? Column: "replacement sent" (yes/no).', 1, 'Right. A replacement is sent <b>because</b> it was damaged.', 'When is this column filled in?'),
    K('Tomorrow\'s orders. Column: the mean of the 7 days around it (3 before, the day itself, 3 after).', 1, 'Right. A centred average contains the day itself and the future.', 'Look at which seven days they are.'),
    K('Gaps in "age" are filled with the median. The median is calculated in each fold from the training rows only.', 0, 'Right. This is what a pipeline does.', 'The test rows aren\'t involved. That is fine.'),
    K('All columns are scaled first, then the table is split by lot.', 1, 'Right. Mean and spread come from the test rows as well. Usually a small leak, but an unnecessary one.', 'Where does the mean come from that you subtract?'),
    K('Photos of 40 plants, 25 of each. They are split by photo into training and test.', 1, 'Right. The model recognises the plant and its background. Split by plant.', 'Is a photo of the same plant really new?'),
    K('Sales of the next week. Column: the planned offers of the next week from the marketing calendar.', 0, 'Right, as long as the calendar is fixed beforehand. The offers lie in the future, but they are already known.', 'It is about what you <b>know</b> at the moment of the prediction, not about when it happens.'),
    K('Out of 5,000 columns, the 30 with the highest correlation with the target are chosen from the whole table. Then cross-validation with these 30.', 1, 'Right, and a big one: even with pure chance, this gives wonderful scores.', 'Which rows helped to choose the 30?')
  ], end: 'Always the same two questions: when was this known? And which rows did it learn from?' });
})();
