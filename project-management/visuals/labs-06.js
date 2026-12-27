/* Tools inside the lessons of chapter 6 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('find-the-missing', {
    kind: 'plan',
    plan: `start 2027-04-05
deadline 2027-04-23
A | Prepare the walls | 2 | | Lee
B | First coat | 2 | A | Lee
C | Second coat | 2 | B | Lee
D | Rosa accepts it | 1 | C | Rosa`,
    can: ['days', 'links', 'add', 'who'], show: ['gantt', 'net'],
    goals: [
      { t: 'Paint has to dry: a new task E "Drying", 1 day, between B and C', f: function (s, h) { return (h.has('E') && h.t('E').d === 1 && h.links('E') === 'B' && /(^|[ ,])E($|[ ,])/.test(h.links('C'))); } },
      { t: 'A check without repairs is a wish: a new task F "Repairs", 2 days, after D', f: function (s, h) { return (h.has('F') && h.t('F').d === 2 && h.links('F') === 'D'); } },
      { t: 'Lee is only there every second day. Double the days of A, B, C (4 days each)', f: function (s, h) { return (['A','B','C'].every(i => h.t(i).d === 4)); } }
    ],
    ask: [
      { q: 'The sum of the first plan was 7 days. Why does it take so much longer now?', options: [['Waiting, repairs and half days weren\'t in it: the work is almost the same, the duration isn\'t', '6 days of painting have become more than three weeks on the calendar.'], ['The plan was too detailed', 'It wasn\'t detailed enough.'], ['Lee works slowly', 'Lee does exactly the same amount of work.']], answer: 0 }
    ],
    hint: 'With "+ Task" you get a new line. Then write what it waits for, and change the "Waits for" of C to <code>E</code>.',
    solution: `add E | Drying | 1 | B
links C = E
add F | Repairs | 2 | D | Lee
days A 4
days B 4
days C 4`
  });
})();
