/* Chapter 29: small calculators beside the five capstone projects. */
(function () {
  'use strict';
  function $(v) { return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 }); }
  // who pays for free delivery?
  BENCH.dials('who-pays-delivery', {
    controls: [{ id: 'fee', label: 'Delivery costs us', min: 1, max: 7, step: .2, value: 4.2, fmt: function (v) { return '$' + v.toFixed(2); } }, { id: 'more', label: 'More orders of 1,000', min: 0, max: 40, step: 1, value: 7 }, { id: 'm', label: 'Margin of an order', min: 6, max: 24, step: 1, value: 14, fmt: function (v) { return '$' + v; } }],
    run: function (v) {
      var old = 80, gift = -old * v.fee, gain = v.more * (v.m - v.fee), sum = gift + gain, need = v.m > v.fee ? Math.ceil(old * v.fee / (v.m - v.fee)) : null;
      return { sum: sum, need: need, html: PLOT({ x: [0, 3], y: [-600, 600], h: 250, xt: 0, yl: '$ per 1,000 visitors', label: 'Gift, gain and sum' }, [{ bars: [[.2, .8, gift, 'red'], [1.2, 1.8, gain, 'moss'], [2.2, 2.8, sum, sum < 0 ? 'red' : 'teal']], o: .85 }, { h: 0, c: 'ink', w: 1.5 }, { text: [.5, 60, 'a gift to 80'], c: 'red' }, { text: [1.5, -90, 'new orders'], c: 'moss' }, { text: [2.5, sum < 0 ? 60 : -90, 'together'], c: 'ink' }]),
        cards: [['per 1,000 visitors', $(sum), sum < 0 ? 'red' : 'teal'], ['needed to break even', need == null ? 'never' : need + ' more', 'mustard']],
        say: sum < 0 ? 'The 80 who would have ordered anyway now get the delivery as a gift. The few new orders can\'t make up for it.' : 'Now the additional orders pay for the gift.', tone: sum < 0 ? 'bad' : 'good' };
    },
    goals: [['Make it pay off with more orders alone.', function (v, r) { return r.sum > 0 && v.fee > 4.1 && v.fee < 4.3 && v.m === 14; }], ['Keep 7 more orders and $14 margin. How cheap would the delivery have to be?', function (v, r) { return v.more === 7 && v.m === 14 && r.sum > 0; }]],
    tries: [{ more: 40 }, { fee: 1 }]
  });
  // the credit that belongs to somebody else
  var E = (function () { var g = ST.rng(29); return ST.seq(12, function () { return g.n(0, .25); }); })();
  BENCH.dials('credit-of-movers', {
    controls: [{ id: 't', label: 'True effect of the card', min: 0, max: 6, step: .5, value: 3, fmt: function (v) { return '$' + v.toFixed(1); } }, { id: 'g', label: 'Movers grow by', min: 0, max: 2, step: .1, value: .9, fmt: function (v) { return '$' + v.toFixed(1) + '/month'; } }, { id: 's', label: 'Movers in card group', min: 0, max: 60, step: 5, value: 20, fmt: function (v) { return '+' + v + '%'; } }],
    run: function (v) {
      var D = ST.seq(12, function (i) { return 7 + v.g * v.s / 100 * i + (i >= 6 ? v.t : 0) + E[i]; }), did = ST.mean(D.slice(6)) - ST.mean(D.slice(0, 6)), plac = ST.mean(D.slice(3, 6)) - ST.mean(D.slice(0, 3)), wrong = did - v.t;
      return { did: did, plac: plac, wrong: wrong, html: PLOT({ x: [.5, 12.5], y: [0, 22], h: 250, xl: 'month', yl: '$ more with card' }, [{ v: 6.5, c: 'mustard', dash: 1, t: 'the card comes' }, { line: D.map(function (y, i) { return [i + 1, y]; }), c: 'teal' }, { dots: D.map(function (y, i) { return [i + 1, y]; }), c: 'teal', r: 5 }]),
        cards: [['true', '$' + v.t.toFixed(2), 'moss'], ['calculated', '$' + did.toFixed(2), 'persimmon'], ['placebo', '$' + plac.toFixed(2), 'plum']],
        say: Math.abs(wrong) < .35 ? 'The calculation is right: both groups were parallel before.' : 'The calculation credits the card with <b>$' + wrong.toFixed(2) + '</b> that belong to the people who moved. The placebo gives a hint: the line was rising before the card.', tone: Math.abs(wrong) < .35 ? 'good' : 'bad' };
    },
    goals: [['The card does nothing at all, but the calculation shows at least $3.', function (v, r) { return v.t === 0 && r.did >= 3; }], ['Movers grow by at least $1 a month, and the calculation is still right. Why?', function (v, r) { return v.g >= 1 && Math.abs(r.wrong) < .35; }]],
    tries: [{ t: 0, g: 2, s: 60 }, { g: 1, s: 0 }]
  });
  // whom to call
  var P = (function () { var g = ST.rng(2903); return ST.seq(1000, function () { var z = g.n(-2.45, 1.05); return 1 / (1 + Math.exp(-z)); }).sort(function (a, b) { return b - a; }); })();
  BENCH.dials('whom-to-call', {
    controls: [{ id: 'c', label: 'A call costs', min: 1, max: 15, step: 1, value: 6, fmt: function (v) { return '$' + v; } }, { id: 'k', label: 'Stay because of it', min: 5, max: 60, step: 5, value: 25, fmt: function (v) { return v + '%'; } }, { id: 'n', label: 'Calls (riskiest first)', min: 0, max: 600, step: 10, value: 300 }],
    run: function (v) {
      var worth = 80 * v.k / 100, s = 0, L = [[0, 0]], best = 0, bn = 0; P.slice(0, 600).forEach(function (p, i) { s += p * worth - v.c; L.push([i + 1, s]); if (s > best) { best = s; bn = i + 1; } }); var now = L[v.n][1], cut = v.c / worth, lo = -600, hi = Math.max(200, best * 1.15);
      return { now: now, best: best, bn: bn, html: PLOT({ x: [0, 600], y: [lo, hi], h: 250, xl: 'number of calls', yl: 'profit in $' }, [{ h: 0, c: 'ink', w: 1.2 }, { line: L, c: 'teal' }, { v: v.n, c: 'persimmon', t: 'your choice' }, { dots: [[v.n, now]], c: 'persimmon', r: 7 }]),
        cards: [['your profit', $(now), now < 0 ? 'red' : 'teal'], ['worth it from', cut >= 1 ? 'never' : 'p = ' + cut.toFixed(2), 'mustard'], ['risk of the last one', v.n ? P[v.n - 1].toFixed(2) : '-', 'plum']],
        say: v.n > bn + 20 ? 'Too many calls. The last ones cost more than they bring.' : v.n < bn - 20 ? 'There are still people for whom a call would be worth it.' : 'Close to the best number: the last person called has just about the threshold.', tone: now < 0 ? 'bad' : '' };
    },
    goals: [['Find the best number of calls (within $5 of the peak).', function (v, r) { return r.best > 0 && r.best - r.now < 5; }], ['The calls hardly help (10% or less stay). Is there still a profit above $20?', function (v, r) { return v.k <= 10 && r.now > 20; }]],
    tries: (function () { var o = []; for (var n = 0; n <= 600; n += 10) { o.push({ n: n }); o.push({ n: n, k: 10, c: 1 }); } return o; })()
  });
  // one more piece
  BENCH.dials('one-more-piece', {
    controls: [{ id: 'p', label: 'Price', min: 4, max: 30, step: 1, value: 12, fmt: function (v) { return '$' + v; } }, { id: 'c', label: 'Purchase', min: 1, max: 20, step: 1, value: 5, fmt: function (v) { return '$' + v; } }, { id: 's', label: 'Uncertainty', min: 2, max: 14, step: 1, value: 6, fmt: function (v) { return '± ' + v; } }, { id: 'q', label: 'You order', min: 0, max: 60, step: 1, value: 40 }],
    run: function (v) {
      var L = [], best = 0; for (var k = 1; k <= 60; k++) { var w = v.p * (1 - ST.cdf((k - .5 - 30) / v.s)) - v.c; L.push([k - 1, k, w, w > 0 ? 'moss' : 'red']); if (w > 0) best = k; } var last = v.q ? L[v.q - 1][2] : 0, sum = ST.sum(L.slice(0, v.q).map(function (b) { return b[2]; }));
      return { best: best, sum: sum, html: PLOT({ x: [0, 60], y: [-v.c - 1, v.p], h: 250, xl: 'which piece?', yl: 'expected profit in $' }, [{ bars: L, o: .8 }, { v: v.q, c: 'ink', t: 'you order ' + v.q }]),
        cards: [['expected in all', $(sum), sum < 0 ? 'red' : 'teal'], ['your last piece', (last < 0 ? '−$' : '$') + Math.abs(last).toFixed(2), last < 0 ? 'red' : 'moss']],
        say: 'The forecast is 30. ' + (v.q > best ? 'Your last pieces are red: they will probably wither.' : v.q < best ? 'The next piece would still be green: it brings more than it costs.' : '<b>Exactly right.</b> The next piece would cost more than it brings.'), tone: v.q === best ? 'good' : '' };
    },
    goals: [['Order up to the last green piece.', function (v, r) { return v.q === r.best && r.best > 0; }], ['Find a product for which one should order fewer than the forecast of 30, and order the right amount.', function (v, r) { return r.best > 0 && r.best < 30 && v.q === r.best; }]],
    tries: (function () { var o = []; for (var q = 0; q <= 60; q++) { o.push({ q: q }); o.push({ q: q, c: 9 }); } return o; })()
  });
  // read before you count
  BENCH.judge('read-ten-first', { word: 'review', items: [
    { q: 'A complaint about the delivery?', html: '<p>"The box came four days late, but the rose looks even better than in the photo."</p>', options: [['Yes', 'It names something that went wrong with the delivery. The rule from Lesson 26.4: praise and complaint in one text counts as a complaint.'], ['No', 'The praise is for the plant. The delivery was still late.']], answer: 0 },
    { q: 'A complaint about the delivery?', html: '<p>"The delivery fee is a joke."</p>', options: [['Yes', 'It has the word "delivery" in it, but it is about the price. A bag of words easily falls for this.'], ['No, about the price', 'Right. The parcel may have arrived perfectly.']], answer: 1 },
    { q: 'A complaint about the delivery?', html: '<p>"The roots of the basil were rotten."</p>', options: [['Yes, it probably got wet on the way', 'Perhaps. But the text doesn\'t say so, and guesses don\'t belong in labels.'], ['No, about the plant', 'You can only label what is there.']], answer: 1 },
    { q: 'A complaint about the delivery?', html: '<p>"Soil everywhere in the box. I want my money back."</p>', options: [['Yes', 'Packing belongs to the delivery. This has to be in the instructions, or two people will label it differently.'], ['No, about the plant', 'The plant isn\'t mentioned.']], answer: 0 },
    { q: 'A complaint about the delivery?', html: '<p>"Arrived on time and safely packed. Cheaper than the garden centre."</p>', options: [['Yes, it is about delivery', 'About the delivery, but it is praise. The target needs both: a complaint AND the delivery.'], ['No, it is praise', 'Exactly. Two conditions, both have to be true.']], answer: 1 }
  ], end: 'Five reviews, and you already know the three places where your classifier will have trouble: the fee, mixed reviews, and praise with the same words.' });
})();
