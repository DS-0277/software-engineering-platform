/* Tools inside the lessons of chapter 18 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('points-race', {
    kind: 'sim',
    meters: { pts: ['Points per sprint', 20, '', 0, 60], val: ['Use for customers', 50], hon: ['Honesty', 70] },
scenes: {
  a: { t: 'January', p: '"Your team has 20 points, the other has 34. By summer I want to see 30." What do you answer?', who: 'Mr Falk, new manager', c: [
    { a: '"All right, 30 by summer."', e: 'pts+4 hon-15', f: 'target', r: 'The team hears about it at lunch. Lee: "Then the prices were a 3 and not a 1."' },
    { a: '"Points can\'t be compared. What do you want to have more of?"', e: 'hon+5 val+5', to: 'c', r: 'He thinks. "Fewer calls in the shops. More orders through the app." There you are.' },
    { a: '"That\'s nonsense."', e: 'hon+0 val-5', r: 'Right, but he\'s been here for three weeks and wants to help. The next conversation will be harder.', f: 'target' } ] },
  b: { t: 'February', p: 'The points have gone up from 20 to 27. Nobody\'s working any differently.', c: [
    { a: 'Enjoy it.', e: 'pts+8 hon-20', r: 'Next month it\'s 35. You\'re praised.' },
    { a: 'Lay three stories from autumn beside three of today: same size, double the number.', e: 'pts-7 hon+20', r: 'Embarrassed laughter. Then: "Well, there was that number."' } ] },
  c: { t: 'March', p: 'Mr Falk would like something he can show upstairs every month. What do you give him?', c: [
    { a: 'Points and hours per person.', e: 'pts+6 hon-20 val-10', r: 'Noor stops helping Lee. Helping gives no points.' },
    { a: 'Orders through the app, calls to the shops, and next to it: days from idea to customer, and errors.', e: 'val+20 hon+10', r: 'Four numbers, two of each kind. Calls: 31, 24, 17.' },
    { a: 'Everything there is: 28 charts.', e: 'val-5', r: 'He looks for the one he likes best.' } ] },
  d: { t: 'June', p: 'Bonuses are due. "Shall we link them to the number of orders?"', who: 'Mr Falk', c: [
    { a: '"Yes, that\'s fair."', e: 'val+5 hon-20', r: 'In July there are a striking number of small orders. Omar orders for the shop, one plant at a time.' },
    { a: '"Then the number will be right, and will no longer mean anything. Better for everybody, when the year went well."', e: 'val+10 hon+10', r: 'He nods slowly. "That happened to us with the calls at my old company."' },
    { a: '"Then rather points."', e: 'pts+15 hon-25 val-10', r: 'Fifty! What a team.' } ] },
  end: { t: 'December' }
},
ends: [
  [function (m) { return m.val >= 80 && m.hon >= 75; }, 'good', 'Fewer calls, more orders', 'Points per sprint: about 20, like in January. Nobody\'s asked about them for months.'],
  [function (m) { return m.hon >= 50; }, 'mixed', 'Numbers and work, half and half', 'Some of the energy went into the numbers. It\'s missing elsewhere.'],
  [function () { return true; }, 'bad', 'A record year, on paper', 'The points have doubled. The customers haven\'t noticed anything.']
],
    goals: [
      { t: 'Use for customers: 80 or more', f: function (s, h) { return (h.over && h.m.val >= 80); } },
      { t: 'Honesty: 75 or more', f: function (s, h) { return (h.over && h.m.hon >= 75); } }
    ],
    hint: 'Ask what the number\'s for. Then measure exactly that.',
    solution: `2
2
2`
  });
})();
