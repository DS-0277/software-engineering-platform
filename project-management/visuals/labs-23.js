/* Tools inside the lessons of chapter 23 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('set-up-a-project', {
    kind: 'board',
    cards: `SHOP-1 | Set up the board | task | 1 | Doing | Mina`,
    columns: 'To do | Doing | Done', can: ['move', 'columns', 'limit', 'add', 'edit', 'points'],
    goals: [
      { t: 'A column "Review" between "Doing" and "Done"', f: function (s, h) { return (h.cols.join() === 'To do,Doing,Review,Done'); } },
      { t: '"Doing" has a limit of 3', f: function (s, h) { return (h.cols.includes('Doing') && h.limit('Doing') === 3); } },
      { t: 'An epic and at least two stories have been created', f: function (s, h) { return (h.order.filter(i => h.card(i).type === 'epic').length >= 1 && h.order.filter(i => h.card(i).type === 'story').length >= 2); } },
      { t: 'SHOP-1 is finished', f: function (s, h) { return (h.col('SHOP-1') === 'Done'); } }
    ],
    ask: [
      { q: 'Omar suggests states for "Waiting for Omar", "Waiting for Tess", "Waiting for Rosa", "Rejected", "Rejected again" and "Archived". What do you say?', options: [['"Let\'s begin with four. If something gets stuck in a certain place for three weeks, we\'ll add a column for it"', 'The board grows with real needs.'], ['"Never more than four"', 'It isn\'t a law.'], ['"Good, then we\'ll have it all"', 'Ten columns on a screen on which four fit.']], answer: 0 }
    ],
    hint: 'Use "+ Column" and "+ Card". You set the limit at the top of the column.',
    solution: `column Review after Doing
limit Doing 3
add SHOP-2 | Customers of Oakford Road order with the app | epic | - | To do
add SHOP-3 | See plants of the shop | story | 3 | To do
add SHOP-4 | Collect at the shop | story | 3 | To do
move SHOP-1 to Done`
  });

  DESK.lab('ten-searches', {
    kind: 'board',
    cards: `Q1 | See orders of today | story | 3 | Done | Mina | age=2; shop=Mill Lane
Q2 | Order list is empty after midnight | bug | 2 | Doing | Mina | age=6; shop=Mill Lane
Q3 | Cancel an order | story | 5 | Test | Lee | age=9; shop=Mill Lane
Q4 | Renew the certificate | task | 1 | To do | | age=0; shop=all
Q5 | Photo is upside down | bug | 1 | To do | | age=0; shop=Station Road
Q6 | Choose the shop | story | 5 | Doing | Sam | age=4; shop=all
Q7 | Statistics for Rosa | epic | - | To do | | age=0; shop=all
Q8 | Print the order | story | 2 | To do | Lee | age=0; shop=Station Road
Q9 | Prices without cents | bug | 1 | Done | Sam | age=1; shop=all
Q10 | Search by name | story | 8 | To do | Noor | age=0; shop=all`,
    columns: 'To do | Doing | Test | Done', can: ['search'], extra: ['age', 'shop'],
    goals: [
      { t: '1. All bugs', f: function (s, h) { return (h.found.slice().sort().join() === 'Q2,Q5,Q9'); } },
      { t: '2. Bugs that aren\'t finished yet', f: function (s, h) { return (h.found.slice().sort().join() === 'Q2,Q5'); } },
      { t: '3. Everything that nobody\'s down for', f: function (s, h) { return (h.found.slice().sort().join() === 'Q4,Q5,Q7'); } },
      { t: '4. Everything with "order" in the title', f: function (s, h) { return (h.found.slice().sort().join() === 'Q1,Q2,Q3,Q8'); } },
      { t: '5. Stories with more than 3 points', f: function (s, h) { return (h.found.slice().sort().join() === 'Q10,Q3,Q6'); } },
      { t: '6. Everything in progress: Doing or Test', f: function (s, h) { return (h.found.slice().sort().join() === 'Q2,Q3,Q6'); } },
      { t: '7. In progress and older than 5 days: here somebody has to help', f: function (s, h) { return (h.found.slice().sort().join() === 'Q2,Q3'); } },
      { t: '8. Not estimated', f: function (s, h) { return (h.found.join() === 'Q7'); } },
      { t: '9. All of Station Road, or everything of Lee\'s', f: function (s, h) { return (h.found.slice().sort().join() === 'Q3,Q5,Q8'); } },
      { t: '10. All stories, the largest first', f: function (s, h) { return (h.foundText.split(' ').length === 5 && h.found[0] === 'Q10' && h.found[4] === 'Q8'); } }
    ],
    ask: [
      { q: 'Which of these searches do you look at every morning?', options: [['The seventh: in progress and too old. It shows where help is needed today', 'A search that leads to an action.'], ['The tenth', 'Good for planning. Not every morning.'], ['The first', 'What do you do differently after it?']], answer: 0 }
    ],
    hint: '7: <code>status IN (Doing, Test) AND age &gt; 5</code>. 9: <code>shop = "Station Road" OR who = Lee</code>.',
    solution: `search type = bug
search type = bug AND status != Done
search who IS EMPTY
search title ~ order
search type = story AND points > 3
search status IN (Doing, Test)
search status IN (Doing, Test) AND age > 5
search points IS EMPTY
search shop = "Station Road" OR who = Lee
search type = story ORDER BY points DESC`
  });

  DESK.lab('rebuild-the-cafe-plan', {
    kind: 'plan',
    plan: `start 2027-03-08
deadline 2027-05-14
off 2027-03-26, 2027-03-29
A | Frame and roof | 10
B | Windows and door | 3
C | Water and electricity | 6
D | Floor and paint | 7
E | Kitchen machines | 4
F | Training | 5
G | Opening | 0`,
    can: ['links', 'days', 'baseline'], show: ['gantt', 'net'],
    goals: [
      { t: 'B and C after A, D after B and C, E after D, F after E, G after F', f: function (s, h) { return (h.links('B') === 'A' && h.links('C') === 'A' && ['B, C','C, B'].includes(h.links('D')) && h.links('E') === 'D' && h.links('F') === 'E' && h.links('G') === 'F'); } },
      { t: 'With links, before the change: save the baseline (32 days)', f: function (s, h) { return (!!s.base && s.base.end === 32); } },
      { t: 'Now the frame: 12 days', f: function (s, h) { return (!!s.base && h.t('A').d === 12 && h.end === 34); } }
    ],
    ask: [
      { q: 'What does the plan show you now that a list with typed-in dates couldn\'t?', options: [['Nothing', 'Look at the bars of the baseline under the new ones.'], ['That the frame is late', 'You\'d entered that yourself.'], ['That because of two days at the frame, everything after it moves by two days, and how far that is from the baseline', 'You changed one number, and seven answers changed.']], answer: 2 }
    ],
    hint: 'In the column "Waits for" you write, for example, B, C. Then save the baseline, and only then change the days of A.',
    solution: `links B = A
links C = A
links D = B, C
links E = D
links F = E
links G = F
baseline
days A 12`
  });

  DESK.lab('build-a-gantt', {
    kind: 'sheet',
    sheet: `Task | Start | Days | End | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
Paint | 1 | 3 | . | . | . | . | . | . | . | . | . | . | .
Floor | . | 2 | . | . | . | . | . | . | . | . | . | . | .
Shelves | . | 3 | . | . | . | . | . | . | . | . | . | . | .
Lamps | . | 1 | . | . | . | . | . | . | . | . | . | . | .
Clean | . | 1 | . | . | . | . | . | . | . | . | . | . | .
!width A 110
!width B 60
!width C 60
!width D 60
!width E 34
!width F 34
!width G 34
!width H 34
!width I 34
!width J 34
!width K 34
!width L 34
!width M 34
!width N 34
!input B3:B6 D2:N6`,
    goals: [
      { t: 'Column D: the last day of the task (start + days − 1)', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('D' + r, '=B' + r + '+C' + r + '-1'))); } },
      { t: 'Each task from "Floor" on begins the day after the one before', f: function (s, h) { return ([3,4,5,6].every(r => h.is('B' + r, '=D' + (r - 1) + '+1'))); } },
      { t: 'The bars: "■" on every day of the task, otherwise empty', f: function (s, h) { return (['E','F','G','H','I','J','K','L','M','N'].every((c, i) => [2,3,4,5,6].every(r => { const on = i + 1 >= h.v('B' + r) && i + 1 <= h.v('D' + r); return on ? h.v(c + r) === '■' : (h.v(c + r) === '' && !!h.f(c + r)); }))); } }
    ],
    ask: [
      { q: 'Now painting takes 4 days instead of 3. What do you have to change?', options: [['The formula', 'It stays as it is.'], ['All the starts and all the bars', 'Then you\'ve drawn, not calculated.'], ['One number. The rest moves along by itself', 'Exactly like in a planner. Only that each task may have just one before it.']], answer: 2 }
    ],
    hint: 'In E2: <code>=IF(AND(E$1&gt;=$B2,E$1&lt;=$D2),"■","")</code>. Then fill it from E2 to N6.',
    solution: `D2: =B2+C2-1
fill D2 to D3:D6
B3: =D2+1
fill B3 to B4:B6
E2: =IF(AND(E$1>=$B2,E$1<=$D2),"■","")
fill E2 to E2:N6`
  });
})();
