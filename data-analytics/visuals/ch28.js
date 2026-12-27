/* Chapter 28: Capstone projects. */
(function () {
  'use strict';
  var G = window.GREENHOUSE;

  KT3D.lab('three-tills-3d', {
    set: 'pottingshed', view: { dist: 12.4, pitch: 0.68, y: 0.3, z: 0.3 },
    actors: {
      hs: G.at('t_basket', -3.9, -1.5, 'teal', 'Harbour Street', ['harbour-street.csv', 'Year-month-day, dollars. After each month comes a row "Total".']), ml: G.at('t_basket', -3.9, 0.4, 'mustard', 'Mill Lane', ['mill-lane.csv', 'Day.month.year, separated by semicolons, with a decimal comma.']), sr: G.at('t_basket', -3.9, 2.4, 'rose', 'Station Road', ['station-road.csv', 'Month/day/year, amounts in cents. October 2024 is in it twice.']),
      a: G.at('t_sieve', -1.2, -1.5, 'teal', 'no total rows', ['Step 1', '24 rows of totals are left out.'], { vis: 0, s: 0.8 }), b: G.at('t_sieve', -1.2, 0.4, 'mustard', 'read the comma', ['Step 2', '1.180,50 becomes 1180.50.'], { vis: 0, s: 0.8 }), c: G.at('t_sieve', -1.2, 2.4, 'rose', 'cents, no copies', ['Step 3', 'Divide by 100, each day once.'], { vis: 0, s: 0.8 }),
      t: G.at('t_tray', 1.9, 0.5, 'cream', 'one table', ['One table', 'date, shop, amount.'], { s: 1.2 }), book: ['t_scale', { x: 4, z: 0.1, s: 1, tag: 'the books', tone: 'plum', info: ['Tess\'s books', 'The trusted number for each shop.'] }],
      slip: G.at('t_letter', 1.9, -1.9, 'gold', 'paper slip', ['14 May 2025', '$79.68. The till was at the repair shop.'], { vis: 0 })
    },
    scenes: [
      { tab: 'Clean, then pour', start: ['Three tills', 'Each one writes its days in its own way.'], steps: [
        { t: 'Harbour Street', p: 'After each month stands a row "Total". It has to be left out, or the shop counts <b>double</b>.', do: { a: { vis: 1 }, hs: { x: -2.5, hop: 0.6 } } },
        { t: 'Mill Lane', p: 'Semicolon, day.month.year, decimal comma. With the right <b>locale</b>, the texts become dates and numbers.', do: { b: { vis: 1 }, ml: { x: -2.5, hop: 0.6 } } },
        { t: 'Station Road', p: 'Amounts in <b>cents</b>, and one month twice. So: each day once, and divide by 100.', do: { c: { vis: 1 }, sr: { x: -2.5, hop: 0.6 } } },
        { t: 'Now pour them together', p: 'Same columns, same types, same unit. Only now do they fit on top of each other.', do: { a: { vis: 0 }, b: { vis: 0 }, c: { vis: 0 }, hs: { x: -0.7, z: -1.3, hop: 1 }, ml: { x: -0.7, z: 0.4, hop: 1 }, sr: { x: -0.7, z: 2.1, hop: 1 }, t: { idle: 'glow' } } },
        { t: 'Onto the scale', p: 'Two shops agree with the books. Mill Lane is $79.68 too light: a day is missing.', do: { t: { idle: '' }, book: { idle: 'shake', tag: '$79.68 missing', tone: 'red' } } },
        { t: 'The paper slip', p: 'It is added as a row of its own, with its source. Now the scale is level.', do: { slip: { vis: 1, x: 1.9, z: -0.9, hop: 1 }, book: { idle: '', tag: 'agrees', tone: 'teal' } } }
      ] },
      { tab: 'Just pour', start: ['The quick way', 'Three CSV files, so stack them. What could go wrong?'], steps: [
        { t: 'All three into one', p: 'No error message. The table is full.', do: { hs: { x: -0.7, z: -1.3, hop: 1 }, ml: { x: -0.7, z: 0.4, hop: 1 }, sr: { x: -0.7, z: 2.1, hop: 1 } } },
        { t: 'Onto the scale', p: 'Harbour Street: twice as much. Station Road: more than a hundred times as much.', do: { book: { idle: 'shake', tag: 'over $6 million', tone: 'red' }, t: { tint: 'red' } }, pop: ['red', 'Flow broken: stacked without looking', 'Totals, cents and copies went in with the rest. The number is wrong, and nothing complains.', 0, 'Clean first'] }
      ] }
    ]
  });

  BENCH.judge('next-question', { word: 'Result', end: 'Four questions, from the total to the reason. A different answer at any point would have led you another way.', items: [
    { q: 'The first result: sales in spring by shop, 2026 against 2025. <b>What do you ask next?</b>', table: { head: ['Shop', '2025', '2026', 'Change'], rows: [['Station Road', 10257, 6664, '−35.0%'], ['Mill Lane', 15830, 16011, '+1.1%'], ['Harbour Street', 20361, 20644, '+1.4%'], ['Online', 12419, 20353, '+63.9%']] }, answer: 1, options: [['Which products does Online sell best?', 'Interesting, but the problem is in another row.'], ['What happened at Station Road: fewer purchases, or smaller ones?', 'You split the sum into its two parts. Each one points to another cause.'], ['How is the weather in Westbury?', 'A guess before the facts. Oakford has nearly the same weather, by the way.']] },
    { q: 'Station Road, spring. <b>Next question?</b>', table: { head: ['Year', 'Orders', 'Average order'], rows: [['2025', 411, '$24.96'], ['2026', 242, '$27.54']] }, answer: 0, options: [['Since when do fewer people come, and does it go on?', 'The time is the best trace of the cause.'], ['Which products have become too expensive?', 'Then the average would show something, too. It even rose.'], ['Should Milo give discounts?', 'That is a measure. You don\'t know the cause yet.']] },
    { q: 'By week: normal until the end of February, far too low from 2 March, back at last year\'s level from about 22 May. Milo mentions the closed street. <b>Next question?</b>', answer: 2, options: [['None. The street it was', 'Likely, but so far only one thing fits with another.'], ['How long will the street stay closed?', 'It is open again, says Milo.'], ['Was there the same dip in the other shops? If so, it can\'t have been the street', 'You look for what would speak against your suspicion.']] },
    { q: 'The other shops had no dip. In June, 19% of last spring\'s customers bought again at Station Road, as many as elsewhere. <b>And now?</b>', answer: 1, options: [['Ten more queries, to be quite sure', 'Rosa\'s meeting is on Thursday. The answer won\'t change any more.'], ['Estimate what it cost, and write the page', 'What, when, why, whether it is over: all there. Only "how much" is missing.'], ['Send Rosa all four tables', 'She\'d have to do your work a second time.']] }
  ] });

  KTINFO.sheet('dashboard-plan', { title: 'The plan on one sheet', sub: 'Company dashboard, agreed with Rosa and the managers', c: 'teal', blocks: [
    { title: 'Who looks, and what do they decide?', c: 'persimmon', pair: [{ title: 'Rosa, Monday 9:00', text: 'Which shop do I call this week?', c: 'plum' }, { title: 'The managers, Monday 8:30', text: 'What do we have to do to reach the target of the month?', c: 'teal' }] },
    { title: 'The words', c: 'mustard', head: ['Name', 'Means', 'Agreed with'], table: [
      ['Total sales', 'Complete orders, after discounts, by order date. Returns aren\'t deducted.', 'Tess'],
      ['Target sum', 'The monthly target per shop from the plan for the year', 'Rosa'],
      ['Reached', 'Total sales ÷ target sum', 'Rosa'],
      ['Margin', 'Sales less purchase price of the plants, ÷ sales. Without rent and wages.', 'Tess']] },
    { title: 'The model', c: 'lake', cards: [{ title: 'Sales', text: 'One row per order line.', res: '31,210 rows', c: 'persimmon' }, { title: 'Targets', text: 'One row per shop and month. No targets by product!', res: '120 rows', c: 'mustard' }, { title: 'Shops, Products, Date', text: 'Filter the facts. The manager stands in Shops.', res: 'three dimensions', c: 'teal' }], n: 3 },
    { title: 'The page, from top to bottom', c: 'moss', path: [
      ['Are we on course?', 'Two KPIs and the margin', 'top row, largest numbers', 'teal'],
      ['For which period?', 'A slicer with the months', 'below, across the page', 'lake'],
      ['Since when?', 'Line against the target', 'left, wide', 'moss'],
      ['Which shop?', 'Table with "Reached"', 'right', 'persimmon']] },
    { title: 'Who may see what', c: 'rose', head: ['Person', 'Sees', 'Tested'], table: [['Rosa', 'all four', 'yes'], ['Ana, Ben, Milo, Ida', 'their own shop', 'as each one'], ['Everybody else', 'nothing', 'yes, too']] },
    { note: 'Once this sheet is agreed, nobody discusses words any more, only numbers.' }
  ] });

  KT3D.lab('leaking-tank-3d', {
    set: 'greenhouse', view: { dist: 12.4, pitch: 0.46, y: 0.6, z: 0.1 },
    actors: {
      ig: G.at('t_can', -4.3, 0.9, 'rose', 'Instagram', ['Instagram', '117 people who started at least half a year ago.']), fr: G.at('t_can', 0.4, 0.9, 'teal', 'friends', ['Through friends', '87 people who started at least half a year ago.']),
      t1: G.at('t_tank', -2.2, -0.3, 'rose', '117 started', ['Subscribers from Instagram', 'After 180 days, 29% are still there.']), t2: G.at('t_tank', 2.5, -0.3, 'teal', '87 started', ['Subscribers through friends', 'After 180 days, 79% are still there.']),
      hole: ['t_ring', { x: -1.7, z: 1.5, s: 0.6, tint: 'red', tag: 'first 60 days', tone: 'red', vis: 0, info: ['The hole', 'Most leave in the first two to three months.'] }],
      price: ['t_seal', { x: 4.2, z: -1.7, s: 0.9, tint: 'gold', tag: 'lower price', tone: 'mustard', vis: 0, info: ['Ida\'s idea', 'A lower price for the large box.'] }], mail: G.at('t_letter', 0.4, -1.6, 'lake', 'a better start', ['The test', 'A message before the first box, care instructions, a question after two weeks.'], { vis: 0 }), flag: ['t_flag', { x: 0.2, z: -1.6, s: 0.9, tint: 'moss', tag: 'measure after 90 days', tone: 'moss', vis: 0 }]
    },
    scenes: [
      { tab: 'Follow them', start: ['Two tanks', 'On the left those who came through Instagram, on the right through friends. How full are the tanks half a year later?'], steps: [
        { t: 'After 60 days', p: 'Instagram: 67% are still there. Friends: 94%. The large leak is right at the beginning.', do: { ig: { idle: 'glow' }, hole: { vis: 1, idle: 'glow' }, t1: { tag: '67% left', s: 0.82 }, t2: { tag: '94% left' } } },
        { t: 'After 90 days', p: '48% against 89%.', do: { t1: { tag: '48% left', s: 0.68 }, t2: { tag: '89% left', s: 0.96 } } },
        { t: 'After 180 days', p: '<b>29% against 79%.</b> The size of the box makes hardly any difference in either tank.', do: { ig: { idle: '' }, t1: { tag: '29% left', s: 0.52 }, t2: { tag: '79% left', s: 0.9 } } }
      ] },
      { tab: 'Lower the price', set: { hole: { vis: 1 }, t1: { tag: '29% left', s: 0.52 }, t2: { tag: '79% left', s: 0.9 } }, start: ['Ida\'s idea', 'The large box becomes cheaper, for everyone.'], steps: [
        { t: 'All pay less', p: 'Those who came through friends as well, although they\'d have stayed anyway.', do: { price: { vis: 1, x: 0.3, z: -1.5, hop: 1 } } },
        { t: 'And the leak?', p: 'It is still there, since it wasn\'t about the box.', do: { hole: { idle: 'shake' }, t1: { idle: 'shake' } }, pop: ['red', 'Flow broken: repaired in the wrong place', 'Less income from everyone, and the Instagram customers leave as before. First find out who leaves, and when.', 2, 'Close the leak'] }
      ] },
      { tab: 'Close the leak', set: { hole: { vis: 1 }, t1: { tag: '29% left', s: 0.52 }, t2: { tag: '79% left', s: 0.9 } }, start: ['At the right place', 'The leak is in the first weeks, with one channel. Begin there.'], steps: [
        { t: 'One change', p: 'Every second newcomer from Instagram gets a better start. The others get what they always got.', do: { mail: { vis: 1, x: -3.3, z: 1.9, hop: 1 }, hole: { idle: 'glow' } } },
        { t: 'One number, one date', p: 'The share after 90 days decides, today it is 48%. Agreed <b>before</b> it begins.', do: { flag: { vis: 1, idle: 'wave' }, hole: { idle: '' } } }
      ] }
    ]
  });

  BENCH.talk('board-room', { cases: [
    { title: 'Mr. Hale asks', who: 'Mr. Hale, from the bank', intro: 'You have shown the forecast: about $102,000, between 90,000 and 114,000. Mr. Hale puts his glasses on.', turns: [
      { say: '"Between 90 and 114 thousand? Well, that is rather wide. Can\'t you say it more exactly?"', best: 'It is as wide as our past errors. A narrower one would only look better.', options: [
        ['"Certainly. 102,087."', '"To the dollar? You\'ve just told me you were off by 15% last time." He makes a note.', 0],
        ['"It is so wide because the same method was once 8% too low and once 15% too high in the last year. The recommendation is the same over the whole range."', '"I see. Then the width doesn\'t matter for today. Good."', 2],
        ['"Forecasts are always inexact."', '"I know. I asked about yours."', 1]] },
      { say: '"Online grew by 90% last autumn, and you calculate with 40. Are you hiding something from me?"', best: 'Show the slowdown, and calculate his version as well.', options: [
        ['"The growth went from 90% to 58%, so it is slowing down. Even with 60%, the hall doesn\'t pay off: $468 a month are missing."', '"So you\'ve already done my calculation." He nods.', 2],
        ['"40% is more careful."', '"Careful is fine. But why 40 and not 30?"', 1],
        ['"You\'re right, let\'s say 90%."', '"So the number depends on who asks?"', 0]] },
      { say: '"And the shops? They lost, according to your table."', best: 'Name it openly, with the reason and the evidence that it is over.', options: [
        ['"That was only Station Road."', '"And what is wrong with Station Road?"', 1],
        ['"The shops are fine."', 'He turns the page round and points to −1.7%.', 0],
        ['"Yes, 1.7% less. The street in front of Station Road was closed for twelve weeks. In June, the shop was back at last year\'s level. The other two grew."', '"Good. I appreciate that you say it as it is."', 2]] }
    ], end: 'Mr. Hale closes his folder: "Come back in January. With these numbers I know where I stand."' },
    { title: 'Rosa asks', who: 'Rosa', intro: 'Mr. Hale has left. Rosa had been looking forward to the hall.', turns: [
      { say: '"I\'m a little disappointed. The hall would have been so nice. Can\'t we calculate it once more?"', best: 'Stay with the numbers, and offer a way that fits her goal.', options: [
        ['"Of course, with 80% growth it works."', '"Then we\'ll do it!" In December, the money is missing.', 0],
        ['"The numbers say no."', 'She nods, but she looks unhappy. "So we\'ll keep on packing in the hallway."', 1],
        ['"I\'d be glad about it, too. What do you need it for most? Perhaps there is a smaller way."', '"For the parcels in spring, there\'s no room to move." Now you know what it is really about.', 2]] },
      { say: '"In April we stood in our own way. Can one put that into numbers?"', best: 'Say what is missing, and how you\'ll get it.', options: [
        ['"Not from the sales. But Omar can count the parcels per day in July. Then we\'ll know at which number it gets tight."', '"I\'ll tell him right away. When will I hear from you?"', 2],
        ['"Yes, I estimate 20% lost orders."', '"Really? Where do you get that from?" You have no answer.', 0],
        ['"No."', '"A pity." The topic is over, though it was a good question.', 1]] },
      { say: '"And if you turn out to be wrong?"', best: 'Say when you\'d notice it, and at which number you\'d change your mind.', options: [
        ['"I\'m not wrong."', 'She laughs. "Everyone is, at some time."', 0],
        ['"Then we\'ll see that in January."', '"That late?"', 1],
        ['"I\'ll check every month. If Online grows by more than 80% two months in a row, or the packing room is full, I\'ll come to you at once."', '"Agreed. That lets me sleep."', 2]] }
    ], end: 'A clear no, a smaller question that leads further, and a sign that would change your mind: that is a good end for an analysis.' }
  ] });
})();
