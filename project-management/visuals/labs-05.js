/* Tools inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('three-interviews', {
    kind: 'sim',
    meters: { know: ['What you know', 0], time: ['Minutes', 90, '', 0, 90], open: ['How open they are', 50] },
scenes: {
  a: { t: 'Ida, runs the shop', p: 'Ida has twenty minutes. You sit by the till.', who: 'Ida', c: [
    { a: '"What should the new counter be able to do?"', e: 'time-15 know+5', r: '"It should be nice. And big enough." You write down: nice, big.' },
    { a: '"Tell me about last Saturday. What did you do between ten and eleven?"', e: 'time-20 know+20 open+10', f: 'sat', r: '"I looked for the scissors six times. And I couldn\'t see who was next, because the card reader is in front of my nose."' },
    { a: '"Would you like a counter with drawers?"', e: 'time-10 know+3', r: '"Sure, why not?" To this question everybody says yes.' } ] },
  b: { t: 'Behind the counter', p: 'It is ten o\'clock. You could go to the next interview or stay here.', c: [
    { a: 'You stand in the corner for half an hour and watch.', e: 'time-30 know+25', f: 'watched', r: 'You count: Ida turns around 40 times to reach the bags. Nobody has ever mentioned the bags.' },
    { a: 'You go on at once. You have an appointment.', e: 'time-0', r: 'You are on time.' },
    { a: 'You ask Ida to write down everything that annoys her this week.', e: 'time-5 know+5 open-10', r: 'She has written two lines by Friday. She has other things to do.' } ] },
  c: { t: 'Kim, cleaning', p: 'Kim is surprised. "Nobody has ever asked me anything."', who: 'Kim', c: [
    { a: '"When does the cleaning not work the way it should?"', e: 'time-15 know+20 open+15', r: '"When there is a gap under the counter. Then I am on my knees every evening." Then a pause, and: "And when there is no water."' },
    { a: '"Is everything all right with the cleaning?"', e: 'time-5 know+2', r: '"Yes, yes."' },
    { a: 'You explain the plan to Kim for ten minutes.', e: 'time-15 know+2 open-5', r: 'Kim nods politely.' } ] },
  d: { t: 'At the end', p: 'You have notes from two people. How do you make sure that you understood them?', c: [
    { a: 'You repeat the three most important points to each of them and ask what is missing.', e: 'time-15 know+15', r: 'Ida: "The bags, yes! And I need a place for the watering can." You had forgotten that one.' },
    { a: 'You write it up nicely in the office.', e: 'time-10 know+2', r: 'It looks good. One line is wrong, but you don\'t know which.' } ] },
  end: { t: 'In the office' }
},
ends: [
  [function (m) { return m.know >= 60; }, 'good', 'Three things that nobody would have ordered', 'Bags within reach, no gap at the floor, a place for the watering can. None of them came as an answer to "What do you want?"'],
  [function (m) { return m.know >= 35; }, 'mixed', 'A good start', 'You know what people say. What they do, you know only in part.'],
  [function () { return true; }, 'bad', 'Nice and big', 'With these notes, any counter would be right. That means that none is.']
],
    goals: [
      { t: 'You know enough: 60 points or more', f: function (s, h) { return (h.over && h.m.know >= 60); } },
      { t: 'You stayed within the 90 minutes', f: function (s, h) { return (h.over && h.m.time > 0); } }
    ],
    hint: 'Ask about a day that really happened, look for yourself, and ask for the exception.',
    solution: `2
1
1
1`
  });

  DESK.lab('draw-the-line', {
    kind: 'doc',
    title: 'Scope statement: garden café',
facts: '<b>Your notes</b><ul><li>30 seats, kitchen, toilet that is accessible with a wheelchair. Everybody agrees.</li><li>Ida would love a children\'s corner. Rosa: "Not now."</li><li>Milo asks about a stage for music. Rosa: "Next year perhaps."</li><li>The cash register is part of it. The software for it already exists.</li><li>Nobody knows whether the water pipe in the garden is large enough. "It should be."</li><li>The old oak must stay. The town insists.</li><li>$90,000, opening on 14 May 2027.</li><li>Hiring the staff is done by Tess, not by us.</li></ul>',
parts: [
  { id: 'in', label: 'We deliver', hint: 'Things that will exist at the end', rows: 3, need: [[['30 seats'], 'The seats'], [['kitchen'], 'The kitchen'], [['toilet', 'wheelchair'], 'The toilet'], [['register', 'till'], 'The cash register']] },
  { id: 'out', label: 'We don\'t deliver', hint: 'What will somebody miss?', rows: 3, need: [[['children'], 'Ida\'s wish'], [['stage', 'music'], 'Milo\'s wish'], [['staff', 'hiring'], 'What Tess does']] },
  { id: 'assume', label: 'Assumptions', hint: 'We take for granted that ... Who checks it, until when?', rows: 2, need: [[['water', 'pipe'], 'What nobody knows'], [['check', 'checks', 'find out', 'asks', 'ask'], 'Who checks it']] },
  { id: 'limits', label: 'Limits', hint: 'What we can\'t change', rows: 2, need: [[['oak'], 'The tree'], [{ all: [['90,000', '90000']] }, 'The money'], [{ all: [['14 may', 'may 14']] }, 'The date']] }
],
check: ['The deliverables are things, not activities', 'Ida and Milo know that their wishes are on the "out" list, from me, not from this page'],
    solution: `in: A building with 30 seats, a kitchen that has passed the safety check, a toilet that is accessible with a wheelchair, and a working cash register.
out: A children's corner. A stage for music. Hiring the staff, which Tess does.
assume: The water pipe in the garden is large enough. Tom checks it by 29 January.
limits: The old oak stays. The budget is $90,000. The opening is on 14 May 2027.`
  });

  DESK.lab('just-one-more', {
    kind: 'sim',
    meters: { days: ['Days to spare', 6, '', -20, 20], money: ['Reserve', 5000, '', -5000, 5000, '$'], mood: ['Mood', 60] },
scenes: {
  a: { t: 'Monday', p: '"While the wall is open, could you put in one more socket? It\'s only a socket." Ida', who: 'Ida', c: [
    { a: '"Sure, no problem."', e: 'mood+10', r: 'Ida is pleased. Milo has heard it.', later: [1, 'days-2 money-540', 'The socket: electrician, new drawing, plaster, paint again. Two days, $540.'] },
    { a: '"I\'ll ask the electrician today what it costs, then we decide. Is that all right?"', e: 'mood+5 days-0', f: 'asked', r: 'It turns out: if he does it today, before the wall is closed, it is $95 and no delay. You say yes, and you know why.' },
    { a: '"No. The scope has been signed."', e: 'mood-15', r: 'You are right. Ida buys an extension cable and doesn\'t ask you any more.' } ] },
  b: { t: 'Wednesday', p: 'Rosa: "I saw a green tiled wall in a magazine. That is what I want behind the counter."', who: 'Rosa', c: [
    { a: 'You nod. Rosa is the sponsor.', e: 'mood+5 days-4 money-2600', r: 'The tiles come from Portugal. Nobody asked.' },
    { a: '"Looks lovely. It is $2,600 and four days. For that, we could leave out the wooden wall at the entrance, then it is $900 and one day. What do you think?"', e: 'mood+15 money-900 days-1', f: 'swap', r: '"Ah. Then the wooden wall goes." It took her ten seconds.' },
    { a: '"That isn\'t in the budget."', e: 'mood-15', r: '"It is my budget," says Rosa.' } ] },
  c: { t: 'The week after', p: 'Three people come on the same day: a coat rack, a water bowl for dogs, a second mirror. "Tiny things!"', c: [
    { a: 'You put up a list: every wish gets a line with who, what for and price. On Fridays you decide about all of them together.', e: 'mood+10 days-0 money-140', f: 'list', r: 'On Friday the dog bowl gets a yes ($40), the coat rack too ($100), and nobody misses the mirror.' },
    { a: 'You say yes to all three. They really are tiny.', e: 'mood+10 days-2 money-700', r: 'Tiny things have a way of coming in threes.', later: [1, 'days-2', 'On Monday there are five new tiny things. Word has got around.'] },
    { a: 'You say no to all three.', e: 'mood-20', r: 'The dog bowl appears anyway.' } ] },
  d: { t: 'Three weeks before', p: 'The town: "From April on, a second handrail is required at the entrance."', who: 'Ms Lind', c: [
    { a: 'You ask whether it can wait until autumn.', e: 'days-3 mood-5', r: '"No," says the letter, three days later.' },
    { a: 'You treat it like any other change: write it down, price $380, half a day. It\'s a must, so you decide at once and tell Rosa.', e: 'money-380 days-1 mood+5', r: 'Not every change is a wish. Some are simply the law.' },
    { a: 'You hope that nobody notices.', e: '', r: 'The inspector is a person who notices.', later: [1, 'days-9 mood-20', 'At the safety check: no handrail, no permission. A new appointment in nine days.'] } ] },
  end: { t: 'The opening' }
},
ends: [
  [function (m) { return m.days >= 0 && m.money >= 0 && m.mood >= 50; }, 'good', 'On time, with a green wall and a dog bowl', 'You didn\'t refuse much. You just made the price visible every time, and most people found it fair.'],
  [function (m) { return m.days >= 0 && m.money >= 0; }, 'mixed', 'On time, but nobody asks you any more', 'The scope is untouched. So are a few good ideas that nobody told you about.'],
  [function () { return true; }, 'bad', 'Late, and nobody knows why', 'There wasn\'t one big mistake. There were nine friendly nods.']
],
    goals: [
      { t: 'The opening day holds, and the reserve is enough', f: function (s, h) { return (h.over && h.m.days >= 0 && h.m.money >= 0); } },
      { t: 'The mood stays at 50 or better', f: function (s, h) { return (h.over && h.m.mood >= 50); } }
    ],
    hint: 'Neither yes nor no: first the price, then the decision.',
    solution: `2
2
1
2`
  });
})();
