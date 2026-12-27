/* Chapter 13: suppliers and contracts. */
(function () {
  'use strict';
  var $ = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); };
  var B = [['Hansen', [3, 5, 4]], ['Kitchen Pro', [5, 2, 2]], ['Nord', [2, 4, 5]]], pc = function (v) { return 'weight ' + v; };
  BENCH.dials('score-three-bids', {
    controls: [{ id: 'p', label: 'Price', min: 0, max: 10, value: 5, fmt: pc }, { id: 'e', label: 'Experience', min: 0, max: 10, value: 3, fmt: pc }, { id: 's', label: 'Service', min: 0, max: 10, value: 2, fmt: pc }],
    run: function (v) {
      var W = [v.p, v.e, v.s], T = W[0] + W[1] + W[2] || 1, R = B.map(function (b) { return { n: b[0], v: Math.round(b[1].reduce(function (a, x, i) { return a + x * W[i]; }, 0) / T * 100) / 100 }; }).sort(function (a, b) { return b.v - a.v; });
      return { w: R[0].n, t: T, chart: { type: 'bar', data: R, x: 'n', y: 'v', y0: 0, ymax: 5, h: 170, legend: false }, table: { head: ['', 'Price', 'Experience', 'Service'], rows: B.map(function (b) { return [b[0]].concat(b[1]); }) }, cards: [['Share of the price', Math.round(W[0] / T * 100) + '%', 'mustard'], ['Winner', R[0].n, 'teal'], ['Ahead by', (R[0].v - R[1].v).toFixed(2) + ' points', R[0].v - R[1].v < 0.2 ? 'persimmon' : 'lake']], tone: R[0].v - R[1].v < 0.2 ? 'bad' : 'good', say: R[0].v - R[1].v < 0.2 ? 'So close that a little push at one dial decides. <b>Then the points don\'t decide, a talk with both does.</b>' : 'You see: whoever sets the weights chooses the winner. <b>That\'s why they are fixed before anybody opens an offer.</b>' };
    },
    goals: [['Make Kitchen Pro win', function (v, r) { return r.w === 'Kitchen Pro'; }], ['Make Nord win', function (v, r) { return r.w === 'Nord'; }], ['And now the cheating: is there a setting in which Hansen wins by less than 0.2?', function (v, r) { return r.w === 'Hansen' && /0\.[01]/.test((function () { var W = [v.p, v.e, v.s], T = W[0] + W[1] + W[2] || 1, L = B.map(function (b) { return b[1].reduce(function (a, x, i) { return a + x * W[i]; }, 0) / T; }).sort(function (a, b) { return b - a; }); return (L[0] - L[1]).toFixed(2); })()); }]], tries: [{ p: 10, e: 1, s: 1 }, { p: 0, e: 2, s: 9 }, { p: 7, e: 4, s: 2 }]
  });
  BENCH.dials('who-carries-the-risk', {
    controls: [{ id: 'k', label: 'Contract', options: [['fix', 'Fixed price'], ['tm', 'Time and materials'], ['cap', 'Time and materials, cap 25% above the estimate'], ['plus', 'Cost plus 15%']] }, { id: 'u', label: 'How unclear?', min: 0, max: 100, step: 10, value: 30, fmt: function (v) { return v < 30 ? 'clear' : v < 70 ? 'partly' : 'very'; } }, { id: 'h', label: 'Work, of the estimate', min: 80, max: 200, step: 10, value: 100, fmt: function (v) { return v + '%'; } }],
    run: function (v) {
      var est = 10000, real = est * v.h / 100, fix = est * (1.08 + v.u * 0.005), pay = { fix: fix, tm: real * 1.08, cap: Math.min(real * 1.08, est * 1.25), plus: real * 1.15 }[v.k], sup = pay - real;
      return { pay: pay, sup: sup, chart: { type: 'column', data: [{ w: 'Estimate', v: est }, { w: 'You pay', v: pay }, { w: 'It costs the supplier', v: real }], x: 'w', y: 'v', h: 220, legend: false, fy: $ }, cards: [['You pay', $(pay), pay > est * 1.3 ? 'persimmon' : 'lake'], ['Left for the supplier', $(sup), sup < 0 ? 'persimmon' : 'teal']], tone: sup < 0 || pay > est * 1.3 ? 'bad' : 'good', say: v.k === 'fix' ? (sup < 0 ? 'The supplier loses money. Now they save on quality or look for change requests. <b>You\'ve won on paper only.</b>' : v.u >= 70 ? 'The job is unclear, so the supplier has added a thick cushion: ' + $(fix - est * 1.08) + '. You pay for it even if nothing goes wrong.' : 'Clear job, fixed price: that fits together.') : v.k === 'tm' ? (v.h > 120 ? 'Each extra hour is yours. You need to look every week at what was done.' : 'You pay for what\'s done. If it goes well, you gain from it.') : v.k === 'cap' ? (sup < 0 ? 'Above the cap, the supplier pays. That\'s why they set it carefully, or say early that something isn\'t right.' : 'Hours below, an upper limit above. A good compromise if the job is partly clear.') : 'The supplier always earns, the more the dearer it gets. <b>Only for work that nobody can estimate</b>, and with open books.' };
    },
    goals: [['Find a case in which the supplier loses money', function (v, r) { return r.sup < 0; }], ['The work takes 160%. Choose a contract with which you pay at most $12,500', function (v, r) { return v.h === 160 && r.pay <= 12500; }], ['The job is very unclear, but goes smoothly (100%). With which contract do you pay less than $11,000?', function (v, r) { return v.u >= 70 && v.h === 100 && r.pay < 11000; }]], tries: [{ k: 'fix', h: 200 }, { k: 'cap', h: 160 }, { k: 'tm', u: 80, h: 100 }]
  });
  BENCH.dials('how-much-is-99', {
    controls: [{ id: 'a', label: 'Availability', options: [[95, '95%'], [99, '99%'], [99.5, '99.5%'], [99.9, '99.9%'], [99.99, '99.99%']], value: 99.5 }],
    run: function (v) {
      var h = 720 * (100 - v.a) / 100, t = function (x) { return x >= 24 ? (x / 24).toFixed(1) + ' days' : x >= 1 ? x.toFixed(1) + ' hours' : Math.round(x * 60) + ' minutes'; };
      return { h: h, cards: [['Down per month, at most', t(h), h > 4 ? 'persimmon' : 'teal'], ['Per year, at most', t(h * 12.17), 'lake'], ['Guests lost if it\'s a Saturday', String(Math.round(Math.min(h, 9) * 14)), 'mustard']], tone: h < 1 ? 'good' : 'bad', say: v.a >= 99.99 ? 'Four minutes. For a hospital. For booking tables, you\'d be paying for something that you can also do with pencil and paper for an hour.' : v.a <= 95 ? 'A day and a half. And it counts as "kept".' : 'And nobody promises that the time doesn\'t fall on a Saturday at noon. <b>Ask what counts as down</b>, and whether planned maintenance counts too.' };
    },
    goals: [['Find the first level with less than one hour down per month', function (v) { return v.a === 99.9; }]], tries: [{ a: 99.9 }]
  });
})();
