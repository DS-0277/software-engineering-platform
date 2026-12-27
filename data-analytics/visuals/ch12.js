/* Chapter 12: exploring a new dataset. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  KTINFO.sheet('first-hour', { title: 'The first hour with new data', sub: 'Always in this order. Each station ends with a note, not with a chart for others.', c: 'teal', blocks: [
    { title: 'Seven stations', c: 'teal', path: [
      ['0 to 5 minutes', 'Where does it come from?', 'Who collects it, what is it for, what is one row?', 'lake'],
      ['5 to 10', 'How much is it?', 'Rows, columns, the first and the last ten rows.', 'teal'],
      ['10 to 25', 'Each column by itself', 'Gaps, range, frequent values. A small picture each.', 'moss'],
      ['25 to 35', 'The most important number', 'Its shape, its middle, its spread, its strangers.', 'mustard'],
      ['35 to 45', 'Two at a time', 'Groups side by side, and everything over time.', 'persimmon'],
      ['45 to 55', 'The largest surprise', 'Is it the world or the recording?', 'rose'],
      ['55 to 60', 'Four sentences', 'What it is, what is missing, what to watch, what next.', 'plum']
    ] },
    { title: 'The page beside it', c: 'mustard', head: ['I saw', 'I think', 'I check'], table: [['66 rides last 0 or 1 minutes', 'The dock is broken', 'All at one station?'], ['Peaks at 8 and at 17', 'The way to work', 'Only on weekdays?'], ['No rides after 22', 'The rental is closed', 'Ask the owner']] },
    { note: 'After one hour, you know whether the data can answer the question at all. This is the most valuable hour of the whole job.' }
  ] });

  var N = G.names('f', 7), W = [[-4.5, 1.7], [-3.1, 1.1], [-1.7, 1.6], [-0.3, 0.9], [1.1, 1.4], [2.5, 0.7], [3.8, 0.9]];
  function show(n) { var o = {}; N.forEach(function (k, i) { o[k] = { vis: i < n ? 1 : 0 }; }); return o; }
  KT3D.lab('footprints-3d', {
    set: 'pottingshed', view: { dist: 13, pitch: 0.55, y: 0.6, z: 0.2 },
    actors: G.mix(G.each(N, function (k, i) { return ['t_dot', { x: W[i][0], z: W[i][1], y: 0.05, s: 1.1, tint: 'persimmon', vis: 0 }]; }), {
      you: ['bot', { x: -4.6, z: 2.5, s: 0.6, ry: 2.8, tag: 'you' }], lens: ['t_lens', { x: -4.4, z: 0.4, s: 0.9, tint: 'lake', tag: '' }],
      clock: G.at('t_dial', -2.7, -1.7, 'teal', 'by hour', ['Receipts by hour', 'Between 14 and 15 there is nothing at all. The other hours look normal.'], { s: 1, vis: 0 }),
      cal: G.at('t_board', 0, -1.9, 'mustard', 'by month', ['Receipts by month', 'The hole is only there in May. In April and June there are about 25 receipts at this hour.'], { s: 0.9, vis: 0 }),
      till: G.at('t_laptop', 2.5, -1.4, 'plum', 'the till', ['The till', 'In May it was switched off from 14 to 15.'], { s: 1, vis: 0 }), book: G.at('t_letter', 4.4, -0.1, 'cream', 'notebook', ['A notebook', 'The receipts of this hour, written by hand.'], { s: 1.1, vis: 0, tone: 'dark' }), heat: G.at('t_dot', -0.3, 2.7, 'gold', 'the heat?', ['The first idea', 'It sounds good, but it doesn\'t fit.'], { s: 1.6, vis: 0, tone: 'mustard' }) }),
    scenes: [
      { tab: 'The tracks', start: ['The café in May', 'Receipts in May: 278. In April there were 310. Why fewer, in such good weather?'], steps: [
        { t: 'Is it real?', p: 'You count again, in another way: 278. Good, the number is right.', do: G.mix(show(2), { you: { x: -3.6, z: 2.2 }, lens: { x: -3.1, z: 0.4 } }) },
        { t: 'Where exactly?', p: 'You split it by hour. Between 14 and 15 there is <b>not one</b> receipt.', do: G.mix(show(3), { clock: { vis: 1, idle: 'glow' }, you: { x: -2.4, z: 2.4 }, lens: { x: -1.6, z: -0.4 } }) },
        { t: 'Since when?', p: 'Only in <b>May</b>. In April there were 26 at this hour, in June 25.', do: G.mix(show(4), { clock: { idle: '' }, cal: { vis: 1, idle: 'glow' }, you: { x: -0.9, z: 2.2 }, lens: { x: 0.9, z: -0.5 } }) },
        { t: 'What would have to be true?', p: 'If the café had been closed, the chairs would have been empty. You ask. No: it was full. <b>But the till was off.</b>', do: G.mix(show(6), { cal: { idle: '' }, till: { vis: 1, idle: 'glow' }, you: { x: 1.7, z: 2.2 }, lens: { x: 3.4, z: -0.6 } }) },
        { t: 'The end of the trail', p: 'From 14 to 15 the till was updated every day in May. The sales were written by hand into a <b>notebook</b> and never typed in. Nothing had gone down.', do: G.mix(show(7), { till: { idle: '' }, book: { vis: 1, idle: 'bob' }, you: { x: 3.4, z: 2.2, arm: [1.2, 1.2] } }) }
      ] },
      { tab: 'The shortcut', start: ['The same surprise', '278 receipts instead of 310. A colleague already knows why.'], steps: [
        { t: 'A good story', p: '"It was too hot in May, so nobody drinks coffee." It sounds right, and everybody nods.', do: { heat: { vis: 1, idle: 'glow' }, you: { x: -1.6, z: 2.6 } } },
        { t: 'Does it hold?', p: 'June was hotter, with <b>313</b> receipts. And in May, the hours before and after are as full as ever. The heat doesn\'t pause from 14 to 15.', do: { heat: { idle: 'shake', tint: 'grey', tone: 'grey', tag: 'not the heat' } }, pop: ['red', 'Flow broken: stopped too early', 'The first good story ended the search. Nobody had looked at the hours.', 0, 'Follow the tracks'] }
      ] }
    ]
  });

  BENCH.judge('case-board', { word: 'Headline', items: [
    { q: 'The bike rental asks where the ten new bikes should go. Which sentence do you send?', options: [['"Interesting patterns in the use of bikes"', 'That is a title for a drawer. What are the patterns, and what should they do?'], ['"Put them at Park: 163 of 500 guest rides start there, more than anywhere else"', 'Yes. Place, number, comparison.'], ['"Rides by station and rider, May to June 2026"', 'This describes the table, not the finding.']], answer: 1 },
    { q: 'The library asks whether it needs more children\'s books.', options: [['"Yes, definitely!"', 'How many, when, and how do you know?'], ['"Children\'s books are 28% of all loans"', 'True, perhaps. But it doesn\'t answer the question.'], ['"For July and August, yes: loans double then. In the other months the shelf is enough"', 'Right. It answers with a limit, and the limit saves money.']], answer: 2 },
    { q: 'The café asks whether the discount for own cups worked.', options: [['"Own cups went from 8% to 23% of the receipts. Whether it pays off, we can\'t say without the costs"', 'Good. It says what the data shows, and where it ends.'], ['"The discount pays off"', 'There isn\'t a single cost in the file.'], ['"280 own cups since March"', 'Compared with what?']], answer: 0 }
  ], end: 'Answer, number, comparison, limit. If one of the four is missing, the next question is sure to come.' });
})();
