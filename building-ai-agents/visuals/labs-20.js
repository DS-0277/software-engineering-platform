/* Tools inside the lessons of chapter 20 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('chain-report', {
    kind: 'doc',
    title: 'EverChain: should we switch?',
facts: '<b>Notes</b><ul><li>[1] Lab test, May 2026: EverChain 5,100 km, CH-11 3,200 km. Dry road.</li><li>[2] Forum, one rider: 2,900 km in winter with salt.</li><li>[3] Our own notes: CH-11 lasts about 3,000 km with our customers.</li><li>[4] Velo Direct: "three times as long". No figures.</li><li>[5] Fits all bikes with 11 gears. 8 of our 60 regular customers have 8 gears.</li><li>Sum: with 1.6 times the life, EverChain costs about $13 per 1,000 km, CH-11 $16.</li><li>Nothing found about cargo bikes.</li></ul>',
parts: [
  { id: 'answer', label: 'The answer, first', hint: 'Yes, no, or yes for whom', rows: 2, need: [[['yes', 'switch', 'offer', 'recommend'], 'A clear recommendation'], [{ max: 45 }, 'At most 45 words']] },
  { id: 'facts', label: 'What carries it, with the numbers of the sources', rows: 4, need: [[{ all: ['5,100', '[1]'] }, 'The test, with [1]'], [{ all: ['[3]'] }, 'Our own experience, with [3]'], [['13', '16', 'cheaper'], 'The sum'], [{ not: ['three times'] }, 'Without the advertising claim as a fact']] },
  { id: 'unsure', label: 'What\'s uncertain', rows: 3, need: [[['salt', 'winter'], 'Winter with salt'], [['one rider', 'single', 'only one', 'one case'], 'That it\'s only one single case'], [['cargo'], 'What wasn\'t found']] },
  { id: 'next', label: 'What next?', rows: 2, need: [[['try', 'order', 'test', 'ask', 'start'], 'One step']] }],
check: ['Rosa understands it in one minute', 'Every number can be checked'],
    solution: `answer: Yes, for customers with 11 gears. The EverChain costs more, but lasts clearly longer, so it's cheaper per kilometre.
facts: In an independent test, it lasted 5,100 km, the CH-11 3,200 [1]. With our customers, the CH-11 lasts about 3,000 km [3]. With fitting, that's about $13 per 1,000 km instead of $16. It doesn't fit 8 of our 60 regular customers [5].
unsure: In winter with salt, it seems to last much less, 2,900 km. But that's only one rider in a forum [2]. We found nothing about cargo bikes.
next: Order ten, fit them on bikes that are ridden a lot, and note the kilometres until April.`
  });
})();
