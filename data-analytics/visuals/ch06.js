/* Chapter 6: cleaning data. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  var num = function (x) { return x.toLocaleString('en-US'); };
  BENCH.judge('column-profiler', { items: [
    { q: 'Column "date". What do you note down?', table: { head: ['Profile', 'Value'], rows: [['Rows', '400'], ['Empty', '0'], ['Different values', '91'], ['Smallest', '1 January 2026'], ['Largest', '31 March 2062']] }, options: [['Nothing, since no value is missing', 'Look at the largest value again: that is in 36 years.'], ['One or more dates in the year 2062: probably 2026 with swapped digits', 'Right. Smallest and largest find such things at once.'], ['91 days are too many for three months', 'January to March 2026 has 90 days. The 91st is the one from 2062.']], answer: 1 },
    { q: 'Column "supplier".', table: { head: ['Value', 'Rows'], rows: [['Fernhill', 121], ['Greenway', 98], ['Lindqvist', 71], ['Rosewood', 66], ['Kiln & Co', 39], ['Kiln and Co', 4], ['test', 1]] }, options: [['Kiln & Co is written in two ways, and there is a test row', 'Exactly. The rare values at the end of the list are the interesting ones.'], ['There are seven suppliers', 'There are five. Two of the seven values are no suppliers.'], ['Kiln & Co delivers too little', 'Perhaps. But that isn\'t a question of cleaning.']], answer: 0 },
    { q: 'Column "pieces".', chart: function () { return { type: 'hist', data: [2, 5, 8, 12, 14, 15, 18, 20, 20, 22, 24, 25, 25, 28, 30, 30, 32, 35, 38, 40, 42, 45, 48, 50, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0].map(function (v) { return { pieces: v }; }), x: 'pieces', bins: 12, title: 'How many pieces per delivery?', h: 230 }; }, options: [['The data is fine: small deliveries are normal', 'Deliveries of exactly 0 pieces?'], ['The zeros should be deleted', 'Not so fast. First find out what they mean.'], ['Many deliveries with 0 pieces: probably "not counted", or a cancelled delivery', 'Yes. A peak at exactly 0 is nearly always a gap in disguise.']], answer: 2 },
    { q: 'Column "phone".', table: { head: ['Profile', 'Value'], rows: [['Rows', '400'], ['Empty', '312'], ['Different values', '61'], ['Most frequent', '555 0000 (27 times)']] }, options: [['555 0000 is a large customer', 'With 27 different suppliers?'], ['The field is mostly empty, and 555 0000 is typed in when nobody knows the number', 'Right. This column isn\'t good enough as a key for matching.'], ['312 rows must be deleted', 'The rest of these rows is fine. Only the phone number is missing.']], answer: 1 },
    { q: 'Column "delivery number".', table: { head: ['Profile', 'Value'], rows: [['Rows', '400'], ['Empty', '0'], ['Different values', '388'], ['Smallest', 'D-1001'], ['Largest', 'D-1388']] }, options: [['12 rows are double, if one row is one delivery', 'Yes: 388 numbers without a gap from 1001 to 1388, and 400 rows.'], ['12 deliveries are missing', 'Then there would be gaps in the numbers, not more rows.'], ['Everything is fine', '400 rows, but only 388 different numbers. Something is double.']], answer: 0 }
  ], end: 'Five columns, five findings, and nothing has been changed yet. Now you know what to repair, and what you have to ask about.' });
  var HH = [4, 6, 0, 5, 0], NM = ['shelf 1', 'shelf 2', 'shelf 3', 'shelf 4', 'shelf 5'], XX = [-4, -2, 0, 2, 4], ids = ['h0', 'h1', 'h2', 'h3', 'h4'];
  KT3D.lab('empty-pots-3d', {
    set: 'greenhouse', view: { dist: 12.6, pitch: 0.42, y: 1.1, z: 0 },
    actors: G.mix(G.each(ids, function (k, i) { return ['t_hedge', { x: XX[i], z: -0.8, sx: 1.3, sz: 1.1, sy: Math.max(0.02, HH[i] * 0.42), tint: 'moss', vis: HH[i] ? 1 : 0, tag: HH[i] ? HH[i] + ' sold' : '', tone: 'moss', info: [NM[i], HH[i] ? HH[i] + ' plants sold on this shelf.' : 'The cell is empty.'] }]; }), {
      e2: ['t_ring', { x: 0, z: -0.8, tint: 'red', tag: 'empty', tone: 'red', s: 0.75 }], e4: ['t_ring', { x: 4, z: -0.8, tint: 'red', tag: 'empty', tone: 'red', s: 0.75 }],
      avg: ['t_line', { x: -5, y: 2.1, z: -0.15, sx: 10, sy: 1.3, sz: 1.3, tint: 'persimmon', tag: '', vis: 0 }], lab: ['t_mark', { x: 0, z: 2, tint: 'cream', tag: 'average: ?', s: 1.3 }]
    }),
    scenes: [
      { tab: 'Leave the gaps', start: ['Five shelves, two gaps', 'Somebody counted how many plants were sold per shelf. Two cells are empty.'], steps: [
        { t: 'Average of what is known', p: '(4 + 6 + 5) ÷ <b>3</b> = 5.0. The two gaps don\'t count at all. This is what <code>AVERAGE</code> does.', do: { avg: { vis: 1, y: 2.1 }, lab: { tag: 'average: 5.0 (3 of 5)', tone: 'moss' } } },
        { t: 'And say it', p: '"5.0 per shelf, known for 3 of 5." With these few words, the reader knows how far to trust it.', do: { e2: { idle: 'glow' }, e4: { idle: 'glow' } } }
      ] },
      { tab: 'Write 0', start: ['Zeros instead of gaps', 'Somebody finds empty cells ugly and writes 0.'], steps: [
        { t: 'Two shelves without a sale', p: 'Now the data claims that nothing was sold there. Nobody knows that.', do: { e2: { tag: '0', tone: 'grey', tint: 'grey' }, e4: { tag: '0', tone: 'grey', tint: 'grey' } } },
        { t: 'The average falls', p: '(4 + 6 + 0 + 5 + 0) ÷ <b>5</b> = 3.0. Forty percent less, without one plant fewer being sold.', do: { avg: { vis: 1, y: 1.26 }, lab: { tag: 'average: 3.0', tone: 'red' } }, pop: ['red', 'Flow broken: "unknown" became "nothing"', 'A 0 is right only if really nothing was sold.', 2, 'Another way'] }
      ] },
      { tab: 'Fill with the average', start: ['A guess for each gap', 'Somebody writes the average of the others into the gaps: 5 and 5.'], steps: [
        { t: 'The average stays', p: '25 ÷ 5 = 5.0. That looks clever.', do: { h2: { vis: 1, sy: 2.1, tint: 'mustard', tag: '5, guessed', tone: 'mustard' }, h4: { vis: 1, sy: 2.1, tint: 'mustard', tag: '5, guessed', tone: 'mustard' }, e2: { vis: 0 }, e4: { vis: 0 }, avg: { vis: 1, y: 2.1 }, lab: { tag: 'average: 5.0', tone: 'moss' } } },
        { t: 'But the data looks too calm', p: 'Four of five values now lie close together. Who sees this table believes that the shelves are all alike, and that five were counted.', do: { h2: { idle: 'glow' }, h4: { idle: 'glow' } }, pop: ['red', 'Careful: invented agreement', 'If you fill a gap, mark it. An extra column "estimated" is enough.', 'close', 'Understood'] }
      ] }
    ]
  });
  var R = [['7001', 'Ruth Banks', 'ruth@example.com', 'Saltmarsh', '2024-03-11'], ['7002', 'R. Banks', 'RUTH@example.com', 'Westbury', '2026-04-30'], ['7003', 'Theo Marsh', 'theo@example.com', 'Oakford', '2025-08-02'], ['7004', 'Theo Marsh', 'theo@example.com', 'Oakford', '2025-08-02'], ['7005', 'Kim Soto', 'kim.s@example.com', 'Oakford', '2026-01-10'], ['7006', 'Kim Soto', 'kimsoto@example.com', 'Elmhurst', '2025-11-05']];
  BENCH.dials('which-row-stays', {
    controls: [{ id: 'k', label: 'The same person, if ...', options: [['n', 'the name is the same'], ['e', 'the e-mail is the same'], ['c', 'the e-mail is the same (small letters)']] }, { id: 'r', label: 'Which row stays?', options: [['f', 'the first in the list'], ['d', 'the newest']] }],
    run: function (v) {
      var key = function (r) { return v.k === 'n' ? r[1] : v.k === 'e' ? r[2] : r[2].toLowerCase(); }, best = {}; R.forEach(function (r, i) { var k = key(r); if (best[k] === undefined || (v.r === 'd' && r[4] > R[best[k]][4])) best[k] = i; }); var keep = Object.keys(best).map(function (k) { return best[k]; }).sort(), lostKim = keep.indexOf(4) < 0 || keep.indexOf(5) < 0, ruth = keep.indexOf(0) >= 0 && keep.indexOf(1) >= 0;
      return { table: { head: ['card', 'name', 'e-mail', 'town', 'updated', ''], rows: R.map(function (r, i) { return r.concat(keep.indexOf(i) >= 0 ? 'stays' : 'removed'); }) }, cards: [['Rows left', keep.length, 'lake'], ['Really different people', 4, 'moss']], n: keep.length, lostKim: lostKim, ruth: ruth, keep: keep,
        say: lostKim ? 'Two different people are called Kim Soto. One of them has just disappeared.' : ruth ? 'Ruth is still there twice: "RUTH@" and "ruth@" are different texts.' : v.r === 'f' ? 'Four people, correct. But for Ruth the old address in Saltmarsh stayed.' : 'Four people, each with the newest address.', tone: !lostKim && !ruth && v.r === 'd' ? 'good' : '' };
    },
    goals: [['Exactly the four real people are left.', function (v, r) { return !r.lostKim && !r.ruth; }], ['Ruth has her newest address.', function (v, r) { return !r.lostKim && !r.ruth && r.keep.indexOf(1) >= 0; }]], tries: [{ k: 'c', r: 'd' }]
  });
  var W = ['Saltmarsh', 'saltmarsh', ' Saltmarsh', 'SALTMARSH', 'Salt  marsh', 'Salt marsh', 'Saltmarch', 'Saltmarsh ', 'Oakford', 'oakford', 'Oakf.', 'Oakford  ', 'OAKFORD', 'Westbury', 'westbury ', 'Westburry'], MAP = { 'Salt Marsh': 'Saltmarsh', 'Saltmarch': 'Saltmarsh', 'Oakf.': 'Oakford', 'Westburry': 'Westbury', 'salt marsh': 'Saltmarsh' };
  BENCH.dials('city-map', {
    controls: [{ id: 't', label: 'Remove spaces (TRIM)', options: [['', 'off'], ['1', 'on']] }, { id: 'p', label: 'Same capital letters (PROPER)', options: [['', 'off'], ['1', 'on']] }, { id: 'm', label: 'Mapping table with 4 lines', options: [['', 'off'], ['1', 'on']] }],
    run: function (v) {
      var f = function (s) { if (v.t) s = s.trim().replace(/ +/g, ' '); if (v.p) s = s.toLowerCase().replace(/(^|[^a-z])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }); if (v.m && MAP[s]) s = MAP[s]; return s; }, C = {}; W.forEach(function (w) { var k = f(w); C[k] = (C[k] || 0) + 1; }); var K = Object.keys(C).sort(function (a, b) { return C[b] - C[a]; });
      return { table: { head: ['Town, as the program sees it', 'Entries'], rows: K.map(function (k) { return ['"' + k.replace(/ /g, '\u00b7') + '"', C[k]]; }) }, cards: [['Different towns', K.length, K.length === 3 ? 'moss' : 'persimmon'], ['Entries', W.length]], n: K.length, say: K.length === 3 ? 'Three towns. The table needed only four lines, because the first two steps had done most of the work.' : v.m && !(v.t && v.p) ? 'The mapping table finds only what is written exactly as in its lines. Without the first two steps it would need many more.' : 'A dot stands for a space, so that you can see it.', tone: K.length === 3 ? 'good' : '' };
    },
    goals: [['Only the three real towns are left.', function (v, r) { return r.n === 3; }]], tries: [{ t: '1', p: '1', m: '1' }]
  });
  var ch = function (rows) { return { head: ['Order', 'Date as written'], rows: rows }; };
  BENCH.judge('which-date', { items: [
    { q: 'File 1: how must these dates be read?', table: ch([['5001', '03/06/2026'], ['5002', '04/06/2026'], ['5003', '13/06/2026'], ['5004', '17/06/2026']]), options: [['Day, month, year', '13 and 17 can\'t be months. So the first part is the day.'], ['Month, day, year', 'Then the third one would be in month 13.'], ['It can\'t be decided', 'One value over 12 is enough to decide it.']], answer: 0 },
    { q: 'File 2?', table: ch([['6001', '06/03/2026'], ['6002', '06/04/2026'], ['6003', '06/04/2026'], ['6004', '06/05/2026']]), options: [['Day, month: from March to May', 'The order numbers follow each other closely. Would there be only four orders in two months?'], ['Month, day: 3 to 5 June', 'Yes. The orders follow each other, so the dates should as well.'], ['Year first', 'The year stands at the end.']], answer: 1 },
    { q: 'File 3: what happened here?', table: ch([['7001', '1 December 2026'], ['7002', '2 December 2026'], ['7003', 'text: 13/12/2026'], ['7004', '12 February 2026'], ['7005', 'text: 14/02/2026']]), options: [['Some orders are from the future', 'Nearly. But why are exactly those with a day over 12 texts?'], ['Two files were mixed', 'The way of writing is the same everywhere.'], ['Day/month was read as month/day, and what didn\'t fit stayed a text', 'The typical picture. All of them are wrong, also those that look like dates. Read the file again.']], answer: 2 },
    { q: 'File 4?', table: ch([['8001', '46186'], ['8002', '46187'], ['8003', '46190']]), options: [['Order numbers in the wrong column', 'They lie exactly in the range of the days of June 2026.'], ['Dates as a spreadsheet stores them: only the format is missing', 'Right. 46186 is 13 June 2026. Choose a date format.'], ['Seconds since 1970', 'That would be a number with ten digits.']], answer: 1 },
    { q: 'File 5: orders from late in the evening.', table: ch([['9001', '2026-05-31T23:40Z'], ['9002', '2026-05-31T23:55Z'], ['9003', '2026-06-01T00:10Z']]), options: [['All clear, two orders in May and one in June', 'The Z means world time (UTC). In the shop it may be another day already.'], ['The dates are broken', 'This is the cleanest way of writing there is.'], ['World time: convert it into the time of the shop first, then decide on the month', 'Yes. In summer, 23:40 UTC is 1:40 the next morning in Berlin, and 19:40 the same day in New York.']], answer: 2 }
  ], end: 'The way of writing isn\'t in the file. You find it by looking at the values, or by asking.' });
  var P = [1.5, 1.7, 1.4, 1.8, 1.6, 1.5, 5.6, 1.7], pid = []; for (var i = 0; i < 8; i++) pid.push('s' + i);
  KT3D.lab('giant-sunflower-3d', {
    set: 'greenhouse', view: { dist: 13.6, pitch: 0.38, y: 1.6, z: 0 },
    actors: G.mix(G.each(pid, function (k, i) { return ['t_bloom', { x: -4.6 + i * 1.3, z: -0.8, sx: i === 6 ? 1.25 : 1, sz: i === 6 ? 1.25 : 1, sy: P[i] * 0.66, tint: 'mustard', tag: i === 6 ? '' : '', info: ['Plant ' + (i + 1), P[i].toFixed(1) + ' m high according to the list.'] }]; }), {
      fence: ['t_line', { x: -5.6, y: 1.65, z: -0.1, sx: 11, sy: 1.4, sz: 1.4, tint: 'teal', tag: '', vis: 0 }], lens: ['t_lens', { x: 1.6, z: 1.9, tint: 'lake', s: 1.1, vis: 0, tag: 'look closer' }], note: ['t_mark', { x: -3.6, z: 2, tint: 'cream', tag: 'average: 2.1 m', s: 1.3 }], man: ['ben', { x: 4.6, z: 1.6, s: 0.95, vis: 0, tag: 'the gardener' }]
    }),
    scenes: [
      { tab: 'Find it', start: ['Eight sunflowers', 'Somebody wrote down their height. The average is 2.1 m, but seven of the eight are smaller than that.'], steps: [
        { t: 'Draw the fence', p: 'The normal middle goes from 1.5 to 1.7 m. With 1.5 times its width above, the fence stands at about 2 m.', do: { fence: { vis: 1, tag: 'fence', tone: 'teal' } } },
        { t: 'One is outside', p: 'Plant 7: 5.6 m. The rule says <b>look at it</b>. It doesn\'t say <b>delete it</b>.', do: { s6: { idle: 'glow', tag: '5.6 m', tone: 'red' }, lens: { vis: 1, x: 3.2, z: 1.2, hop: 0.5 } } }
      ] },
      { tab: 'A mistake', set: { fence: { vis: 1 }, s6: { tag: '5.6 m', tone: 'red' } }, start: ['Case 1', 'You go to the bed and look.'], steps: [
        { t: 'It is as small as the others', p: 'The plant is 1.56 m high. Somebody forgot the 1 and typed a point in the wrong place.', do: { s6: { sy: 1.03, sx: 1, sz: 1, tag: '1.56 m', tone: 'moss' } } },
        { t: 'Correct and write down', p: 'New average: 1.6 m. In the log: "Plant 7: 5.6 corrected to 1.56, measured again."', do: { note: { tag: 'average: 1.6 m', tone: 'moss' } } }
      ] },
      { tab: 'News', set: { fence: { vis: 1 }, s6: { tag: '5.6 m', tone: 'red' } }, start: ['Case 2', 'You go to the bed and look.'], steps: [
        { t: 'It really is that tall', p: 'The gardener says: "This is the new variety." The most interesting plant in the whole bed.', do: { man: { vis: 1 }, s6: { idle: 'glow', tag: 'new variety', tone: 'moss' } } },
        { t: 'Show it separately', p: 'Average without it: 1.6 m. And one line more: "One plant of the new variety: 5.6 m."', do: { note: { tag: '1.6 m, and one of 5.6 m', tone: 'moss' }, s6: { idle: '' } } }
      ] },
      { tab: 'Deleted quietly', set: { fence: { vis: 1 }, s6: { tag: '5.6 m', tone: 'red' } }, start: ['Case 3', 'No time to look. "Outliers are always deleted."'], steps: [
        { t: 'Gone', p: 'The average is 1.6 m, and the table looks tidy.', do: { s6: { vis: 0, tag: '' }, note: { tag: 'average: 1.6 m', tone: 'moss' } } },
        { t: 'Nobody will ever know', p: 'The new variety that could have doubled the sales is in no report.', do: { note: { idle: 'shake' } }, pop: ['red', 'Flow broken: deleted without a word', 'If you leave out a value, say so below the result, with the value and the reason.', 2, 'Do it differently'] }
      ] }
    ]
  });
  var PAIR = [['Ruth Banks', 'Ruth Banks', 100, 1], ['Theo Marsh', 'Theodor Marsh', 86, 1], ['Nora Field', 'Nora Fields', 95, 1], ['Max Orley', 'Max Orly', 94, 1], ['Lena Holt', 'Lea Holt', 93, 0], ['Sam Okoro', 'Samuel Okoro', 83, 1], ['Ivy Chen', 'Ivan Chen', 80, 0], ['Ben Adler', 'Beth Adler', 82, 0], ['Kim Soto', 'K. Soto', 78, 1], ['Ola Berg', 'Olaf Berger', 74, 0], ['Ana Ruiz', 'Ana Ruiz Lopez', 72, 1], ['Dora Vale', 'Doris Hale', 67, 0]];
  BENCH.dials('match-customers', {
    controls: [{ id: 's', label: 'Similar enough from', min: 60, max: 100, step: 1, value: 70, fmt: function (x) { return x + '%'; } }, { id: 'p', label: 'Same postcode needed?', options: [['', 'no'], ['1', 'yes']] }],
    run: function (v) {
      var F = 0, M = 0, OK = 0, rows = PAIR.map(function (p, i) { var post = p[3] || i === 7, hit = p[2] >= v.s && (!v.p || post), t = hit ? (p[3] ? 'right match' : 'FALSE MATCH') : p[3] ? 'MISSED' : 'rightly apart'; if (hit && p[3]) OK++; if (hit && !p[3]) F++; if (!hit && p[3]) M++; return [p[0], p[1], p[2] + '%', post ? 'same' : 'different', t]; });
      return { table: { head: ['Our list', 'Their list', 'Similar', 'Postcode', 'Result'], rows: rows }, cards: [['Right matches', OK + ' of 7', 'moss'], ['False matches', F, F ? 'red' : 'moss'], ['Missed', M, M ? 'mustard' : 'moss']], F: F, M: M, say: F && M ? 'Both kinds of mistakes at the same time. That is normal: with names alone you can\'t get rid of both.' : F ? 'Nobody is missed, but strangers are taken for the same person.' : M ? 'No false match any more. In return, real customers stay apart.' : 'Nothing wrong and nothing missed.', tone: !F && !M ? 'good' : '' };
    },
    goals: [['No false match (missed ones are allowed).', function (v, r) { return !r.F; }], ['All seven found, with one false match at most.', function (v, r) { return !r.M && r.F <= 1; }]], tries: [{ s: 94, p: '' }, { s: 70, p: '1' }]
  });
  BENCH.steps('bridge-builder', { steps: [
    { t: 'The starting point.', p: 'The raw file of June has 663 rows and a total of $17,966.02. The books say $17,814.04. <b>$151.98 too much.</b>', chart: { type: 'waterfall', x: 'step', y: 'v', data: [{ step: 'Raw file', v: 17966.02, total: 1 }], fy: '#,##0', y0: 17500, h: 240 }, cards: [['Difference', '$151.98', 'red']] },
    { t: 'Eleven rows twice.', p: 'Same order, same product, same minute. Loaded twice on 13 June. Without them, <b>$151.70</b> less.', table: { head: ['Step', 'Rows', 'Sales'], rows: [['Raw file', 663, '17,966.02'], ['Duplicates', -11, '−151.70']] }, cards: [['Difference', '$0.28', 'mustard']] },
    { t: '28 cents. Rounding?', p: 'It could be. But you look: two orders over $0.14 each, customer "Test Test". <b>Not rounding, but two tests by the developers.</b>', table: { head: ['Step', 'Rows', 'Sales'], rows: [['Raw file', 663, '17,966.02'], ['Duplicates', -11, '−151.70'], ['Test orders', -2, '−0.28']] }, cards: [['Difference', '$0.00', 'moss']] },
    { t: 'The bridge stands.', p: 'Rows <b>and</b> dollars agree with the books. Both matter: two mistakes can cancel each other out in dollars, but hardly in both.', table: { head: ['Step', 'Rows', 'Sales'], rows: [['Raw file', 663, '17,966.02'], ['Duplicates', -11, '−151.70'], ['Test orders', -2, '−0.28'], ['Clean', 650, '17,814.04'], ['Books', 650, '17,814.04']] }, cards: [['Rows', '650 = 650', 'moss'], ['Dollars', 'equal', 'moss']] }
  ] });
  KTLAB.sort('damage-report', { bins: ['Duplicate', 'Text instead of a number', 'Gap in disguise', 'Mixed units', 'Spelling'], items: [
    ['400 rows, 388 different numbers', 'Duplicate', 'More rows than keys.'], ['COUNT gives 188, COUNTA gives 200', 'Text instead of a number', 'Twelve cells are not numbers.'], ['27 customers have the phone number 555 0000', 'Gap in disguise', 'Typed in because the field had to be filled.'],
    ['Weights between 0.3 and 11,000', 'Mixed units', 'Kilograms and grams.'], ['Six suppliers instead of five', 'Spelling', 'One of them is written in two ways.'], ['A peak at an age of exactly 99', 'Gap in disguise', 'The form wanted a number.'], ['The sum is 0, although the column is full', 'Text instead of a number', 'SUM skips texts.']
  ] });
})();
