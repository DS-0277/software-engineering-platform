/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('four-rounds', {
    kind: 'sim',
    meters: { wait: ['Waiting time', 11, ' min', 1, 20], mood: ['Mood of the team', 65], know: ['What we know about the process', 10] },
scenes: {
  a: { t: 'Week 1', p: 'Where do you begin?', c: [
    { a: 'Buy a second coffee machine at once ($4,200).', e: 'wait-0 mood-5', r: 'There are two machines now, and the queue is as long as before. The machine was never the slow part.' },
    { a: 'Watch for a day with a stopwatch, together with Ida: ordering 1, paying 5, making 3, bringing 2 minutes.', e: 'know+40 mood+5', f: 'seen', r: 'Paying takes longest! Nobody had thought of that.' },
    { a: 'Tell everybody to work faster.', e: 'wait-1 mood-20', r: 'One minute for three days. Then two cups broke.', later: [1, 'wait+1', 'Everything as before.'] } ] },
  b: { t: 'Week 2', p: 'What do you change?', c: [
    { if: 'seen', a: 'One thing: a card reader on the counter. You write down: "We expect 3 minutes less." One week, one shop.', e: 'wait-3 know+20 mood+5', r: 'Three and a half minutes less on the first day, three on average. As expected.' },
    { a: 'Three things at once: new table, new menu, new shifts.', e: 'wait-2 mood-10', r: 'It\'s a bit better. Because of what? Everybody has a different opinion.' },
    { if: '!seen', a: 'You ask the team what they think is slowest.', e: 'know+30 mood+10', f: 'seen', r: 'Three of four say: "Paying. The reader is at the back, by the cakes."' } ] },
  c: { t: 'Week 3', p: 'Milo: "What if people who only want a coffee had their own queue?" Nobody knows whether it will work.', who: 'Milo', c: [
    { a: '"Let\'s try it for three mornings. What do you expect?" Milo: "Two minutes less."', e: 'wait-2 know+15 mood+15', r: 'It\'s 2.1 minutes. Milo beams.' },
    { a: '"That confuses the guests."', e: 'mood-15', r: 'It would have been a good idea. The next one he keeps to himself.' },
    { a: '"Great! From tomorrow on in all four shops!"', e: 'wait-1 mood-10', r: 'On Mill Lane it works. In Oakford there is no room for a second queue.' } ] },
  d: { t: 'Week 4', p: 'An attempt goes wrong: ordering at the table by app. Waiting time goes up by two minutes.', c: [
    { a: 'Take it back, write down what you learned: "Guests want to see the cakes before they choose."', e: 'wait-1 know+15 mood+5', r: 'So you move the cakes to the beginning of the queue. Another minute less.' },
    { a: 'Keep it. It cost a lot of work.', e: 'wait+2 mood-10', r: 'Work that has been done is no reason.' },
    { a: 'Ask who had this idea.', e: 'wait+0 mood-25', r: 'Nobody says anything. There won\'t be any more ideas.' } ] },
  end: { t: 'After four weeks' }
},
ends: [
  [function (m) { return m.wait <= 5 && m.mood >= 60; }, 'good', 'Five minutes', 'Without a second machine, for the price of a card reader and a sign. And the team has got used to trying something new each week.'],
  [function (m) { return m.wait <= 8; }, 'mixed', 'Better, but why?', 'The queue is shorter. Whether it will stay like this, nobody can say, because it isn\'t clear what helped.'],
  [function () { return true; }, 'bad', 'Much moved, little changed', 'Money, orders and a lot of work, but nobody measured where the time goes.']
],
    goals: [
      { t: 'Waiting time of 5 minutes or less', f: function (s, h) { return (h.over && h.m.wait <= 5); } },
      { t: 'Mood of the team at least 60', f: function (s, h) { return (h.over && h.m.mood >= 60); } }
    ],
    hint: 'First look where the time goes. Then always one change, with an expectation.',
    solution: `2
1
1
1`
  });
})();
