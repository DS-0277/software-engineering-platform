/* Chapter 4: spreadsheet foundations. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  var pr = [24, 18, 12, 9], rows = ['r0', 'r1', 'r2', 'r3'], zz = [-2.4, -0.9, 0.6, 2.1];
  KT3D.lab('copied-formula-3d', {
    set: 'pottingshed', view: { dist: 13.6, pitch: 0.66, y: 0.5, z: 0.4 },
    actors: G.mix(
      G.each(rows, function (n, i) { return ['t_pot', { x: -3.6, z: zz[i], tint: 'teal', tag: 'B' + (i + 2) + ': $' + pr[i], tone: 'teal', s: 0.9, info: ['Cell B' + (i + 2), 'The price of one product.'] }]; }),
      G.each(['q0', 'q1', 'q2', 'q3'], function (n, i) { return ['t_token', { x: 0.2, z: zz[i], tint: 'mustard', tag: '', vis: 0, s: 1.5, info: ['Cell C' + (i + 2), 'The tax for this row.'] }]; }), {
      rate: G.at('t_seal', 4.1, -2.4, 'persimmon', 'F1: 20%', ['Cell F1', 'The tax rate. It stands here and nowhere else.'], { s: 1.2 }),
      e1: ['t_ring', { x: 4.1, z: -0.9, tint: 'grey', tag: 'F2: empty', tone: 'grey', vis: 0, s: 0.8 }], e2: ['t_ring', { x: 4.1, z: 0.6, tint: 'grey', tag: 'F3: empty', tone: 'grey', vis: 0, s: 0.8 }], e3: ['t_ring', { x: 4.1, z: 2.1, tint: 'grey', tag: 'F4: empty', tone: 'grey', vis: 0, s: 0.8 }],
      bot: ['bot', { x: -1.6, z: -1.5, s: 0.62, ry: 0.4, tag: 'the formula' }], look: ['t_bee', { x: 2.2, y: 0.9, z: -2.4, tint: 'mustard', s: 1, vis: 0, idle: 'bob' }]
    }),
    scenes: [
      { tab: 'Without a dollar sign', code: '=B2*F1', start: ['A formula in C2', 'It multiplies the price in B2 by the rate in F1.'], steps: [
        { t: 'Row 2', p: 'The formula takes the cell to its left and the cell in <b>F1</b>. $24 × 20% = $4.80. Correct.', do: { q0: { vis: 1, tag: '$4.80', tone: 'moss' }, look: { vis: 1, x: 4.1, z: -2.4 }, rate: { idle: 'glow' } } },
        { t: 'Filled down to row 3', p: 'Everything moves down by one: <code>=B3*F2</code>. The price is right. But the rate is now looked for <b>one cell lower</b>.', do: { bot: { z: 0 }, rate: { idle: '' }, e1: { vis: 1 }, look: { z: -0.9 }, q1: { vis: 1, tag: '$0.00', tone: 'red', tint: 'grey' } } },
        { t: 'And so on', p: '<code>=B4*F3</code>, <code>=B5*F4</code>. All of them multiply by an empty cell.', do: { bot: { z: 2.6 }, e2: { vis: 1 }, e3: { vis: 1 }, look: { z: 2.1 }, q2: { vis: 1, tag: '$0.00', tone: 'red', tint: 'grey' }, q3: { vis: 1, tag: '$0.00', tone: 'red', tint: 'grey' } }, pop: ['red', 'Flow broken: the reference walked away', 'No error message appears. An empty cell counts as 0, so the tax is $0.00.', 1, 'Hold it in place'] }
      ] },
      { tab: 'With a dollar sign', code: '=B2*$F$1', set: { rate: { tag: '$F$1: 20%' } }, start: ['Held in place', 'The dollar signs say: whatever happens, look here.'], steps: [
        { t: 'Row 2', p: 'The same result as before: $4.80.', do: { q0: { vis: 1, tag: '$4.80', tone: 'moss' }, look: { vis: 1, x: 4.1, z: -2.4 } } },
        { t: 'Filled down', p: '<code>=B3*$F$1</code>. The price moves along, the rate stays.', do: { bot: { z: 0 }, rate: { idle: 'glow' }, q1: { vis: 1, tag: '$3.60', tone: 'moss' } } },
        { t: 'All rows', p: 'One formula, written once. Every row takes its own price and the same rate.', do: { bot: { z: 2.6 }, q2: { vis: 1, tag: '$2.40', tone: 'moss' }, q3: { vis: 1, tag: '$1.80', tone: 'moss' } } },
        { t: 'The rate changes', p: 'Type 25% into F1, and all four results follow at once.', do: { rate: { tag: '$F$1: 25%', hop: 0.5 }, q0: { tag: '$6.00', hop: 0.4 }, q1: { tag: '$4.50', hop: 0.4 }, q2: { tag: '$3.00', hop: 0.4 }, q3: { tag: '$2.25', hop: 0.4 } } }
      ] }
    ]
  });
  var H = ['Order', 'Customer', 'Product', 'Amount'], A = [['1001', 'Ruth', 'Olive tree', '$48'], ['1002', 'Theo', 'Mini cactus', '$4.50'], ['1003', 'Nora', 'Monstera', '$24'], ['1004', 'Sam', 'Lavender', '$6.50']];
  BENCH.steps('sort-one-column', { steps: [
    { t: 'Four orders.', p: 'Each row belongs together: Ruth bought an olive tree for $48.', table: { head: H, rows: A } },
    { t: 'Sorted correctly.', p: 'The whole table is sorted by the amount. The rows have moved, but Ruth still pays $48 for the olive tree.', table: { head: H, rows: [A[1], A[3], A[2], A[0]] } },
    { t: 'Only column D selected.', p: 'Now somebody marks only the amounts and sorts. The amounts move, everything else stays.', table: { head: H, rows: [['1001', 'Ruth', 'Olive tree', '$4.50'], ['1002', 'Theo', 'Mini cactus', '$6.50'], ['1003', 'Nora', 'Monstera', '$24'], ['1004', 'Sam', 'Lavender', '$48']] } },
    { t: 'What the check says.', p: 'The total is $83 before and after. So the total can\'t help you here. Only a look at a row you know shows it: <b>a mini cactus for $6.50?</b>', cards: [['Total before', '$83.00', 'moss'], ['Total after', '$83.00', 'moss'], ['Rows that are right', '1 of 4', 'red']], table: { head: H, rows: [['1001', 'Ruth', 'Olive tree', '$4.50'], ['1002', 'Theo', 'Mini cactus', '$6.50'], ['1003', 'Nora', 'Monstera', '$24'], ['1004', 'Sam', 'Lavender', '$48']] } }
  ] });
  var AM = [12, 28, 30, 45, 99, 100, 150], RL = { l: ['from $100: large', 100, 'large'], m: ['from $30: medium', 30, 'medium'] };
  BENCH.dials('order-of-rules', {
    controls: [{ id: 'o', label: 'Order of the rules', options: [['ml', 'first medium, then large'], ['lm', 'first large, then medium']] }, { id: 'e', label: 'The limits', options: [['g', 'more than (>)'], ['ge', 'at least (>=)']] }],
    run: function (v) {
      var L = v.o === 'ml' ? [RL.m, RL.l] : [RL.l, RL.m], op = v.e === 'ge' ? '>=' : '>', R = AM.map(function (a) { var g = 'small'; L.some(function (r) { if (v.e === 'ge' ? a >= r[1] : a > r[1]) { g = r[2]; return true; } return false; }); return ['$' + a, g, (a >= 100 ? 'large' : a >= 30 ? 'medium' : 'small') === g ? 'yes' : 'no']; }), bad = R.filter(function (r) { return r[2] === 'no'; }).length;
      return { table: { head: ['Order', 'Group', 'As the rule says?'], rows: R }, html: '<p>The rule in words: <b>from $100 large, from $30 medium, everything else small.</b></p><p><code>=IFS(D2' + op + L[0][1] + ', "' + L[0][2] + '", D2' + op + L[1][1] + ', "' + L[1][2] + '", TRUE, "small")</code></p>', bad: bad, say: v.o === 'ml' ? 'Nothing is ever "large". Every order from $30 on already stops at the first pair.' : bad ? 'Nearly. The orders of exactly $30 and $100 are on the wrong side.' : 'All seven orders are where the rule puts them.', tone: bad ? '' : 'good' };
    },
    goals: [['All orders land in the group that the rule names.', function (v, r) { return !r.bad; }]], tries: [{ o: 'lm', e: 'ge' }]
  });
  BENCH.dials('day-counter', {
    controls: [{ id: 'a', label: 'Ordered on', min: 1, max: 30, step: 1, value: 12, fmt: function (d) { return d + ' June'; } }, { id: 'n', label: 'Working days', min: 0, max: 15, step: 1, value: 4 }],
    run: function (v) {
      var W = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], d = new Date(Date.UTC(2026, 5, v.a)), e = new Date(d), left = v.n, f = function (x) { return x.getUTCDate() + (x.getUTCMonth() === 5 ? ' June' : ' July'); }; while (left) { e = new Date(+e + 864e5); if (e.getUTCDay() % 6) left--; } var cal = Math.round((e - d) / 864e5), we = cal - v.n;
      return { html: '<p><code>=WORKDAY(DATE(2026,6,' + v.a + '), ' + v.n + ')</code></p>', cards: [['Ordered', W[d.getUTCDay()] + ', ' + f(d), 'lake'], ['Arrives', W[e.getUTCDay()] + ', ' + f(e), 'moss'], ['Calendar days', cal, 'mustard'], ['of them Saturdays and Sundays', we, 'plum']], cal: cal, say: we === 0 ? 'No weekend in between: both ways of counting give the same.' : 'The parcel "takes ' + v.n + ' days" for the supplier, but the customer waits ' + cal + '. Always write down which days you mean.' };
    },
    goals: [['Find an order where 5 working days take 7 calendar days.', function (v, r) { return v.n === 5 && r.cal === 7; }], ['Find an order where 3 working days take only 3 calendar days.', function (v, r) { return v.n === 3 && r.cal === 3; }]], tries: [{ a: 15, n: 5 }, { a: 15, n: 3 }]
  });
  KTLAB.clinic('error-clinic', [
    { code: 'D2:  =B2/C2          C2 is empty', error: '#DIV/0!', options: ['Fill in the missing number in C2, or show "" while it is missing', 'Write =C2/B2', 'Make the column wider'], answer: 0, fixed: 'D2:  =IF(C2="", "", B2/C2)', why: 'Nobody can divide by nothing. If the gap is normal, say so in the formula.' },
    { code: 'D2:  =B2*C2          C2 contains: 9.50 $', error: '#VALUE!', options: ['Delete the row', 'Type 9.5 and choose the format for dollars', 'Use IFERROR(B2*C2, 0)'], answer: 1, fixed: 'C2:  9.5   (shown as $9.50)', why: 'The sign belongs into the format, not into the cell. With IFERROR the product would earn $0.' },
    { code: 'D2:  =XLOOKUP(A2, Prices[product], Prices[price])          A2 contains: Monstera (with a space at the end)', error: '#N/A', options: ['The product doesn\'t exist, so delete it', 'Type the price by hand', 'Look for TRIM(A2), and clean the list'], answer: 2, fixed: 'D2:  =XLOOKUP(TRIM(A2), Prices[product], Prices[price])', why: '"Monstera " and "Monstera" are two different texts. You can\'t see the space.' },
    { code: 'E2:  =#REF!*D2       yesterday it was =C2*D2', error: '#REF!', options: ['Undo the deletion of column C, or point to the right cell', 'Replace #REF! with 0', 'Save and open the file again'], answer: 0, fixed: 'E2:  =C2*D2', why: 'Somebody deleted the column that the formula needs.' },
    { code: 'B9:  =SUMM(B2:B8)', error: '#NAME?', options: ['Give the range a name', 'Write SUM with one M', 'Put quotation marks around B2:B8'], answer: 1, fixed: 'B9:  =SUM(B2:B8)', why: 'The program doesn\'t know this word. It may be a function of another language, too.' },
    { code: 'F2:  =UNIQUE(C2:C90)          F5 contains: note for Omar', error: '#SPILL!', options: ['Delete the formula', 'Use fewer rows', 'Move the note out of the way'], answer: 2, fixed: 'F5 is empty, the list spills down', why: 'The result needs several cells. If one of them is taken, it shows nothing at all.' },
    { code: 'B2:  1234567.89      the column is 40 pixels wide', error: '####', options: ['The number is broken', 'Make the column wider', 'Divide by 1,000'], answer: 1, fixed: 'B2:  1,234,567.89', why: 'Not an error. The number simply has no room.' },
    { code: 'B9:  =SUM(B2:B8)     shows 0, although there are numbers in B2:B8', error: 'no message at all', options: ['The numbers are texts: turn them into real numbers', 'SUM is broken', 'The sum really is 0'], answer: 0, fixed: 'B2:B8 as numbers, SUM shows 412', why: 'The most dangerous case of the eight. Nothing shouts. You only find it if you know roughly what should come out.' }
  ]);
  BENCH.spot('five-suspects', { text: 'The report is supposed to add up, and it doesn\'t. Click every cell that needs a closer look. The formula of a cell stands in brackets.', head: ['', 'Shop', 'Sales', 'Share'], rows: [
    ['row 2', 'Harbour Street', '34,442', '47%  (=C2/C$6)'], ['row 3', 'Mill Lane', '\u00a026018  (a text)', '36%  (=C3/C$6)'], ['row 4', 'Station Road', '13,436', '100%  (=C4/C4)'], ['row 5', 'Subtotal', '47,878  (=SUM(C2:C4))', ''], ['row 6', 'Total', '95,756  (=SUM(C2:C5))', '']
  ], wrong: { '1,2': '26018 without a comma and on the left side: a text. The sum skips it.', '2,3': 'Station Road is divided by itself. The reference to the total is wrong.', '4,2': 'The range includes the subtotal in row 5, so everything is counted twice.' }, fine: { '0,2': 'A real number.', '3,2': 'The formula is fine. The result is only wrong because of Mill Lane.' }, end: 'Three mistakes, and no error message. Repair them from top to bottom, since the later ones depend on the earlier ones.' });
})();
