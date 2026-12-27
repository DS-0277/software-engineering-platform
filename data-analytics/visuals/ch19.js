/* Chapter 19: DAX. */
(function () {
  'use strict';
  var G = GREENHOUSE, N = 24, P = G.names('p', N), at = function (i) { return { x: -2.6 + (i % 8) * 0.74, z: 0.2 + Math.floor(i / 8) * 0.8 }; };
  var shop = function (i) { return [0, 1, 0, 2, 1, 3, 0, 1][(i * 5 + Math.floor(i / 8)) % 8]; }, cat = function (i) { return (i * 7 + 2) % 3; }, yr = function (i) { return i % 2; }, KIND = ['t_pot', 't_bloom', 't_can'];
  function keep(f) { return G.set('p', N, function (i) { return f(i) ? { s: 0.62, tint: ['teal', 'mustard', 'rose', 'plum'][shop(i)] } : { s: 0.22, tint: 'grey' }; }); }
  function count(f) { var n = 0; for (var i = 0; i < N; i++) if (f(i)) n++; return n; }
  var A = function () { return true; }, M = function (i) { return shop(i) === 1; }, MY = function (i) { return M(i) && yr(i) === 1; }, MYP = function (i) { return MY(i) && cat(i) === 0; }, YP = function (i) { return yr(i) === 1 && cat(i) === 0; };
  KT3D.lab('coloured-glass-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.5, y: 0.5, z: 0.1 },
    actors: G.mix(G.each(P, function (k, i) { return [KIND[cat(i)], Object.assign(at(i), { s: 0.62, tint: ['teal', 'mustard', 'rose', 'plum'][shop(i)], info: ['One row of Sales', ['Harbour Street', 'Mill Lane', 'Station Road', 'Online'][shop(i)] + ', ' + ['pots', 'houseplants', 'garden'][cat(i)] + ', ' + (2025 + yr(i))] })]; }), {
      g1: ['t_clearpane', { x: -4.3, z: -1.9, s: 1, tint: 'mustard', tag: 'shop', tone: 'mustard', info: ['A pane', 'The row of the matrix: one shop.'] }], g2: ['t_clearpane', { x: -3.1, z: -1.9, s: 1, tint: 'lake', tag: 'year', tone: 'lake', info: ['A pane', 'The column of the matrix: one year.'] }], g3: ['t_clearpane', { x: -1.9, z: -1.9, s: 1, tint: 'rose', tag: 'category', tone: 'rose', info: ['A pane', 'A slicer on the page.'] }], c: ['t_easel', { x: 4.2, z: -1.5, s: 0.9, tag: 'rows seen: 24', tone: 'dark' }] }),
    scenes: [
      { tab: 'Pane by pane', start: ['24 rows of Sales', 'No pane in front: everything is visible. This is the total at the bottom right of the matrix.'], steps: [
        { t: 'The row: Mill Lane', p: 'The first pane lets only Mill Lane through. <b>Now the measure counts only these rows.</b>', do: G.mix(keep(M), { g1: { x: -1.6, z: -0.7, tag: 'Mill Lane' }, c: { tag: 'rows seen: ' + count(M) } }) },
        { t: 'The column: 2026', p: 'The second pane is put in front. Only what gets through <b>both</b> remains.', do: G.mix(keep(MY), { g2: { x: 0, z: -0.7, tag: '2026' }, c: { tag: 'rows seen: ' + count(MY) } }) },
        { t: 'The slicer: pots', p: 'The third pane comes from the page. Every chart on the page gets it.', do: G.mix(keep(MYP), { g3: { x: 1.6, z: -0.7, tag: 'pots' }, c: { tag: 'rows seen: ' + count(MYP) } }) }
      ] },
      { tab: 'The total row', set: G.mix(keep(MYP), { g1: { x: -1.6, z: -0.7, tag: 'Mill Lane' }, g2: { x: 0, z: -0.7, tag: '2026' }, g3: { x: 1.6, z: -0.7, tag: 'pots' }, c: { tag: 'rows seen: ' + count(MYP) } }), start: ['One cell: Mill Lane, 2026, pots', 'And now we go down to the total row.'], steps: [
        { t: 'One pane less', p: 'In the total row, the shop isn\'t filtered. <b>The measure runs again</b>, over more rows. It doesn\'t add up the cells above.', do: G.mix(keep(YP), { g1: { x: -4.3, z: -1.9, tag: 'shop: free' }, c: { tag: 'rows seen: ' + count(YP) } }) }
      ] },
      { tab: 'CALCULATE', set: G.mix(keep(MY), { g1: { x: -1.6, z: -0.7, tag: 'Mill Lane' }, g2: { x: 0, z: -0.7, tag: '2026' }, g3: { vis: 0 }, c: { tag: 'rows seen: ' + count(MY) } }), start: ['A preview of the next lesson', 'The cell sees Mill Lane, 2026. The measure says: CALCULATE(..., Shops[shop] = "Online").'], steps: [
        { t: 'A pane is exchanged', p: 'Mill Lane goes out, Online comes in. The year stays. In every row of the matrix, you now see Online.', do: G.mix(keep(function (i) { return shop(i) === 3 && yr(i) === 1; }), { g1: { tint: 'plum', tone: 'plum', tag: 'Online', idle: 'glow' }, c: { tag: 'rows seen: ' + count(function (i) { return shop(i) === 3 && yr(i) === 1; }) } }) }
      ] }
    ]
  });

  var Q = [2, 1, 3, 1], C = [6, 10, 1, 4], NM = ['Clay pot', 'Fern', 'Seeds', 'Plant food'], X = [-3.3, -1.3, 0.7, 2.7], sum = 0, SUMS = Q.map(function (q, i) { sum += q * C[i]; return sum; });
  KT3D.lab('walking-counter-3d', {
    set: 'pottingshed', view: { dist: 13, pitch: 0.46, y: 0.7, z: 0.3 },
    actors: G.mix(G.each(['r0', 'r1', 'r2', 'r3'], function (k, i) { return [['t_pot', 't_bloom', 't_sprout', 't_can'][i], { x: X[i], z: 0, s: 0.9, tint: ['clay', 'moss', 'mustard', 'lake'][i], tag: Q[i] + ' × $' + C[i], tone: 'dark', info: [NM[i], Q[i] + ' pieces, cost $' + C[i] + ' each'] }]; }), { you: ['bot', { x: -4.6, z: 1.6, s: 0.65, ry: 2.6, tag: 'SUMX' }], n: ['t_board', { x: 4.2, z: -1.4, s: 0.9, tag: 'noted: 0', tone: 'teal' }] }),
    scenes: [
      { tab: 'SUMX', start: ['Four lines of a receipt', 'Above each one: pieces × cost. The counter hasn\'t started yet.'], steps: Q.map(function (q, i) { var d = { you: { x: X[i], z: 1.4, hop: 0.3, tag: 'row ' + (i + 1) }, n: { tag: 'noted: $' + SUMS[i] } }; d['r' + i] = { idle: 'glow', tag: q + ' × $' + C[i] + ' = $' + q * C[i], tone: 'teal' }; if (i) d['r' + (i - 1)] = { idle: '' }; return { t: 'Row ' + (i + 1) + ': ' + NM[i], p: i === 0 ? 'The counter stands on this row. <b>Only here</b> does <code>Sales[quantity]</code> have one single value. It multiplies and notes the result.' : i === 3 ? 'At the end all notes are added up: <b>$' + sum + '</b>. This is <code>SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))</code>.' : 'One step further: multiply again, note it below the last one.', do: d }; }) },
      { tab: 'First add up, then multiply', start: ['The shortcut', 'SUM(quantity) × SUM(cost). It sounds the same.'], steps: [
        { t: 'Everything in one heap', p: 'All pieces: 7. All costs: $21.', do: { r0: { x: -1.4, z: 0.3 }, r1: { x: -0.6, z: -0.2 }, r2: { x: 0, z: 0.5 }, r3: { x: 0.7, z: -0.1 }, you: { x: -2.6, z: 1.4, tag: '7 × $21' }, n: { tag: 'noted: $147', tone: 'red' } } },
        { t: 'Seven of everything', p: 'Now each piece costs $21, even the bag of seeds.', do: { n: { idle: 'shake' }, you: { idle: 'shake' } }, pop: ['red', 'Flow broken: $147 instead of $' + sum, 'If you first add up and then multiply, you lose which price belongs to which piece. First per row, then add up.', 0, 'Row by row'] }
      ] },
      { tab: 'Over days', set: { r0: { tag: 'Mon: $60' }, r1: { tag: 'Tue: $90' }, r2: { tag: 'Wed: $75' }, r3: { tag: 'Thu: $95' }, you: { tag: 'AVERAGEX' }, n: { tag: 'noted: nothing' } }, start: ['Another table', 'The counter can walk over any table. Here: one row per day.'], steps: [
        { t: 'The row becomes a filter', p: 'On Monday it asks for the measure <code>[Total sales]</code>. The day turns into a pane of glass, and the measure sees only Monday.', do: { you: { x: X[0], z: 1.4, tag: 'filter: Monday' }, r0: { idle: 'glow' }, n: { tag: 'noted: 60' } } },
        { t: 'And so on', p: 'Tuesday, Wednesday, Thursday. At the end the average of the four notes: <b>$80 per day</b>.', do: { you: { x: X[3], z: 1.4, tag: 'filter: Thursday' }, r0: { idle: '' }, r3: { idle: 'glow' }, n: { tag: 'average: $80' } } }
      ] }
    ]
  });

  BENCH.judge('five-liars', { word: 'Number', items: [
    { q: 'Margin by category. The total isn\'t calculated from the sums.', table: { head: ['', 'Sales', 'Profit', 'Margin'], rows: [['Seeds', '$1,000', '$800', '80%'], ['Pots', '$9,000', '$4,500', '50%'], ['<b>Total</b>', '<b>$10,000</b>', '<b>$5,300</b>', '<b>65%</b>']] }, options: [['It takes the average of the two margins', '5,300 ÷ 10,000 is 53%, not 65%.'], ['The profit is wrong', 'It adds up.'], ['Rounding', 'Twelve points are no rounding.']], answer: 0 },
    { q: 'What was forgotten?', table: { head: ['Shop', 'Sales', 'Share'], rows: [['Harbour Street', '$152,653', '100%'], ['Mill Lane', '$116,693', '100%'], ['Online', '$102,666', '100%']] }, options: [['REMOVEFILTERS on the shops in the divisor', 'Each row divides by itself.'], ['A relationship', 'Then the sales would all be equal.'], ['A date table', 'Nothing here depends on time.']], answer: 0 },
    { q: '2026, seen on 30 June.', table: { head: ['Year', 'Sales', 'Last year', 'Growth'], rows: [['2025', '$185,908', '$156,230', '+19%'], ['2026', '$106,097', '$185,908', '−43%']] }, options: [['Business has collapsed', 'Every single month is above last year.'], ['Six months are compared with twelve', 'Move only the days back that already have data.'], ['Last year is wrong for 2025', '156,230 is right.']], answer: 1 },
    { q: 'The stock.', table: { head: ['Month', 'Stock'], rows: [['Apr', '2,296'], ['May', '2,958'], ['Jun', '1,998'], ['<b>Total</b>', '<b>7,252</b>']] }, options: [['June is wrong', 'It was counted on 30 June.'], ['A level was added up over time', 'The total should be 1,998: the last count.'], ['Returns are missing', 'They wouldn\'t change the total like this.']], answer: 1 },
    { q: 'Different customers. The total is less than the sum.', table: { head: ['Month', 'Customers'], rows: [['Apr', '420'], ['May', '460'], ['Jun', '390'], ['<b>Total</b>', '<b>890</b>']] }, options: [['The total must be 1,270', 'Whoever came in April and in May is one person.'], ['Everything is right', 'Each month counts its own customers, the total each person once. This measure doesn\'t lie.'], ['The model is broken', 'It does just what it should.']], answer: 1 }
  ], end: 'Four lies and one truth. A total that isn\'t the sum of its rows is only suspicious, not guilty.' });
})();
