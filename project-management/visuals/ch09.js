/* Chapter 9: budget and cost. */
(function () {
  'use strict';
  var S = SITE, $ = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US'); };
  KTLAB.sort('sort-the-bills', { bins: ['Once, for the café', 'Every month or year, for the café', 'Shared with others'], items: [
    ['Oak beams, $9,920', 'Once, for the café', 'Bought once and then built in.'], ['Coffee beans, $640', 'Every month or year, for the café', 'Running and variable: more guests, more beans.'], ['Rent of the main office, $2,100', 'Shared with others', 'The café uses one desk of it.'], ['Fee for the building permission, $900', 'Once, for the café', 'Fixed, no matter how many seats.'],
    ['Insurance for the café, $70 a month', 'Every month or year, for the café', 'Running and fixed.'], ['Tess does the accounts for all shops', 'Shared with others', 'A part of her time is for the café. Ask her how large.'], ['30 chairs, $2,700', 'Once, for the café', 'Variable, but one-time.'], ['Cleaning, $480 a month', 'Every month or year, for the café', 'Starts when the project ends. That\'s why it is so easy to forget.'],
    ['Taking away 2 tons of old glass, $380', 'Once, for the café', 'A classic among forgotten costs.'], ['The delivery van that supplies four shops', 'Shared with others', 'A share per trip would be fair.']
  ] });
  BENCH.steps('budget-from-the-bottom', { steps: [
    { t: 'The work', p: 'Three people, seventy hours each. Tom has estimated it himself.', cards: [['Hours', '210', 'lake'], ['Rate', '$48', 'mustard'], ['Work', '$10,080', 'teal']] },
    { t: 'The material', p: 'Beams, boards, tiles, screws. From the offer of 4 February, with delivery.', cards: [['Work', '$10,080', 'teal'], ['Material', '$9,920', 'persimmon']] },
    { t: 'The package', p: 'Work and material together. That is one row of the budget.', cards: [['Frame and roof', '$20,000', 'teal']] },
    { t: 'All eight packages', p: 'The same for the others, and add up. Frame and roof is a quarter of everything.', chart: { type: 'bar', data: [['Frame and roof', 20000], ['Kitchen machines', 13000], ['Water and electricity', 10200], ['Foundation', 9600], ['Windows and door', 9600], ['Floor and paint', 8000], ['Tables and counter', 5800], ['Drawings, permission', 4800]].map(function (r) { return { p: r[0], c: r[1] }; }), x: 'p', y: 'c', h: 260, legend: false, fy: function (v) { return '$' + (v / 1000) + 'k'; } } },
    { t: 'The budget', p: 'Planned work, plus money for known risks, plus money for surprises.', cards: [['Planned work', '$81,000', 'teal'], ['Contingency', '$6,000', 'mustard'], ['Management reserve', '$3,000', 'plum'], ['Budget', '$90,000', 'persimmon']] }
  ] });
  var RK = [['Rock in the ground', 0.2, 6000], ['A water pipe has to be moved', 0.25, 4000], ['Timber gets dearer', 0.4, 3500], ['Rain stops the work', 0.5, 2000], ['Rental oven', 0.3, 900]];
  BENCH.dials('how-much-is-enough', {
    controls: [{ id: 'r', label: 'Contingency reserve', min: 0, max: 17000, step: 500, value: 2000, fmt: $ }],
    run: function (v) {
      var D = {}, ok = 0, ev = 0; RK.forEach(function (x) { ev += x[1] * x[2]; });
      for (var i = 0; i < 32; i++) { var p = 1, c = 0; RK.forEach(function (x, k) { if (i >> k & 1) { p *= x[1]; c += x[2]; } else p *= 1 - x[1]; }); if (c <= v.r) ok += p; var b = Math.floor(c / 2000) * 2; D[b] = (D[b] || 0) + p; }
      var L = []; for (var k = 0; k <= 16; k += 2) L.push({ c: k ? '$' + k + 'k to ' + (k + 2) + 'k' : 'under $2k', p: Math.round((D[k] || 0) * 1000) / 10 }); var pc = Math.round(ok * 100);
      return { p: ok, chart: { type: 'column', data: L, x: 'c', y: 'p', h: 230, legend: false, fy: function (x) { return x + '%'; }, xTitle: 'What the risks cost together', yTitle: 'How often' }, table: { head: ['Risk', 'Chance', 'Cost', 'Expected'], rows: RK.map(function (x) { return [x[0], x[1] * 100 + '%', $(x[2]), $(x[1] * x[2])]; }) }, cards: [['Expected value', $(ev), 'mustard'], ['Reserve', $(v.r), 'lake'], ['It is enough in', pc + ' of 100 cases', pc >= 80 ? 'teal' : 'persimmon']], tone: pc >= 80 ? 'good' : 'bad', say: v.r >= 15000 ? 'Now it\'s enough even if almost everything happens at once. But this money is lying around and missing somewhere else.' : pc >= 80 ? 'A sensible place for a purse. The rest is a case for the management reserve.' : v.r >= ev ? 'More than the expected value, and still not enough in many cases. <b>The average helps only if you have many projects.</b>' : 'Less than the expected value. You\'ll have to ask Rosa for money quite often.' };
    },
    goals: [['Enough in at least 80 of 100 cases', function (v, r) { return r.p >= 0.8; }], ['... with no more than $9,000', function (v, r) { return r.p >= 0.8 && v.r <= 9000; }]], tries: [{ r: 9000 }]
  });
  var PV = [4.8, 25.4, 44, 58.2, 70, 81], T9 = ['January', 'end of February', 'mid-March', 'end of March', 'mid-April', 'May'], bar = function (i, v, k) { return ['t_hedge', { x: -5.0 + i * 0.95, z: 2.7, sy: Math.max(0.05, v / 34), sx: 0.7, sz: 0.7, tint: k || 'mustard', vis: 0, info: [T9[i], 'Spent so far: $' + v.toFixed(1).replace('.0', '') + ',000 or so.'] }]; }, B = {}; PV.forEach(function (v, i) { B['b' + i] = bar(i, v); });
  var show = function (i, tone) { var o = {}; for (var k = 0; k < i; k++) o['b' + k] = { tag: '' }; o['b' + i] = { vis: 1, tag: '$' + Math.round(PV[i]) + 'k', tone: tone || 'mustard' }; return o; };
  KT3D.lab('growing-curve-3d', {
    set: 'cafesite', view: { dist: 15, pitch: 0.42, y: 1.1, z: 0.6 }, actors: S.mix(S.cafe(2.4, -0.7, 1, 0), B, { tom: ['ben', { x: 0.2, z: 1.4, s: 0.78, ry: 0.5, tag: 'Tom', info: ['Tom', 'Leads the building work.'] }], ann: ['ann', { x: 5.0, z: 1.8, s: 0.78, ry: -0.6, vis: 0 }], ben2: ['postie', { x: 1.6, z: 2.2, s: 0.78, vis: 0 }] }),
    scenes: [
      { tab: 'The planned curve', start: ['January', 'The hedge shows how much has been spent in total. It begins very low.'], steps: [
        { t: 'Drawings and permission', p: 'Two people at a desk. Cheap.', do: S.mix(show(0), S.built(1)) },
        { t: 'Foundation and first timber', p: 'Now material arrives, and the digger.', do: S.mix(show(1), S.built(2)) },
        { t: 'Frame and roof', p: 'The steep part. Three people work, and beams, tiles and windows are paid.', do: S.mix(show(2), S.built(6), { ann: { vis: 1 }, ben2: { vis: 1 } }) },
        { t: 'Inside work', p: 'Water, electricity, floor. Still steep.', do: show(3) },
        { t: 'Kitchen', p: 'One large bill, few people.', do: S.mix(show(4), { ben2: { vis: 0 } }) },
        { t: 'The last things', p: 'Lamps, menu, sign. The curve gets flat: that\'s the S.', do: S.mix(show(5, 'moss'), S.built(7), { ann: { vis: 0 } }) }
      ] },
      { tab: 'Little spent. Good?', start: ['Mid-March', 'Planned: $44,000 and a roof on the café.'], steps: [
        { t: 'The account', p: 'Only $25,000 have been spent. Somebody says: "Great, we\'re saving money!"', do: S.mix({ b0: { vis: 1 }, b1: { vis: 1 }, b2: { vis: 1, sy: 25.4 / 34, tag: '$25k instead of $44k', tone: 'teal', tint: 'teal' } }) },
        { t: 'The site', p: 'Look to the right. There is a foundation, and nothing else.', do: S.mix(S.built(2), { base: { tag: 'no frame, no roof', tone: 'red', idle: 'glow' }, tom: { idle: 'shake' } }), pop: ['red', 'Flow broken: money isn\'t progress', 'Nothing was saved. The timber hasn\'t come, and the bill hasn\'t either. Money that wasn\'t spent is often work that wasn\'t done.', 0, 'The planned curve'] }
      ] }
    ]
  });
  BENCH.dials('empty-month', {
    controls: [{ id: 'win', label: 'Windows, $9,600', options: [[0, 'Pay in March'], [1, 'Pay in April, 30 days later']] }, { id: 'bank', label: 'First part of the loan, $10,000', options: [[0, 'In April with the rest'], [1, 'In March, when the foundation stands']] }, { id: 'carp', label: 'Carpenter, $20,000', options: [[0, 'All in March'], [1, 'A third each in March, April and May']] }, { id: 'kit', label: 'Kitchen, $13,000', options: [[0, 'Pay on delivery in April'], [1, 'Pay already in March: 2% off']] }],
    run: function (v) {
      [v.win, v.bank, v.carp, v.kit] = [+v.win, +v.bank, +v.carp, +v.kit]; var inn = [0, 8000, 8000 + v.bank * 10000, 45000 - v.bank * 10000, 8000], out = [4800, 9600, 29600 - v.win * 9600 - v.carp * 13333 + v.kit * 12740, 23200 + v.win * 9600 + v.carp * 6667 - v.kit * 13000, 13800 + v.carp * 6666], m = 24000, D = [], low = 1e9; ['Jan', 'Feb', 'Mar', 'Apr', 'May'].forEach(function (n, i) { m += inn[i] - out[i]; low = Math.min(low, m); D.push({ m: n, v: Math.round(m) }); });
      return { low: low, chart: { type: 'column', data: D, x: 'm', y: 'v', h: 230, legend: false, fy: function (x) { return $(x); }, yTitle: 'In the account at the end' }, cards: [['Lowest point', $(low), low >= 4000 ? 'teal' : 'persimmon'], ['At the end of May', $(m), 'lake'], ['All the bills', $(out.reduce(function (a, b) { return a + b; })), 'mustard']], tone: low >= 4000 ? 'good' : 'bad', say: low < 0 ? 'In March, money for wages is missing. <b>And yet everything is within the budget.</b>' : low < 4000 ? 'Just about. One bill that comes sooner, and you\'re below zero.' : v.kit ? 'You can afford the discount now. But look at how much air it costs.' : 'The café has become neither cheaper nor smaller. Only the dates have changed.' };
    },
    goals: [['At least $4,000 in the account in every month', function (v, r) { return r.low >= 4000; }], ['... with only one lever', function (v, r) { return r.low >= 4000 && +v.win + +v.bank + +v.carp + +v.kit === 1; }]], tries: [{ win: 1, bank: 0, carp: 0, kit: 0 }]
  });
  KTINFO.sheet('forecast-pieces', { title: '1 April: what will the café cost in the end?', sub: 'Planned work: $81,000', blocks: [
    { flow: [['Paid', '$46,500 have left the account.'], ['Promised', '$11,600 are ordered: kitchen and lamps.'], ['Still open', '$25,400, estimated anew by Lee, Tom and Omar.'], ['Forecast', '$83,500 at the end.']] },
    { pair: [{ title: 'A subtraction', c: 'red', text: '"81,000 minus 46,500: we still have $34,500." That is what lies in the purse.' }, { title: 'A forecast', c: 'teal', text: '"The rest still needs $37,000. That is $2,500 more than planned." That is what the work needs.' }] },
    { note: '$2,500 more fits into the contingency reserve of $6,000. Rosa should hear it all the same.' }
  ] });
})();
