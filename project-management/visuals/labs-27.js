/* Tools inside the lessons of chapter 27 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('station-road-charter', {
    kind: 'doc',
    title: 'Project charter: café at Station Road',
facts: '<b>Your notes</b><ul><li>Customers at Station Road stay 16 minutes on average. At Mill Lane, it went from 18 to 36 since the café opened.</li><li>20 seats, 30 m², in the yard behind the shop.</li><li>$60,000 at most, reserves included.</li><li>Rosa would like to open on 12 April 2028, two days before Easter.</li><li>Yuna, who runs the shop at Station Road, will run the café.</li><li>You may decide on up to $2,000 by yourself.</li><li>The yard has old water pipes. Nobody knows what state they\'re in.</li></ul>',
parts: [
  { id: 'why', label: 'Why?', hint: 'The problem, with a number', rows: 2, need: [[['16'], 'The number of today'], [{ min: 8, max: 45 }, 'One or two sentences']] },
  { id: 'goal', label: 'How will we notice that it was worth it?', hint: 'From ... to ... by ...', rows: 2, need: [[{ number: true }, 'A goal with a number'], [['minutes', 'guests', 'sales', 'stay'], 'What\'s being measured'], [{ date: true }, 'By when']] },
  { id: 'what', label: 'What will be there at the end?', rows: 2, need: [[{ all: [['20']] }, 'How large'], [['yard', 'station road'], 'Where']] },
  { id: 'not', label: 'What does not belong to it?', rows: 1, need: [[['no ', 'not', 'without'], 'At least one thing that somebody could expect']] },
  { id: 'limits', label: 'Money and date', rows: 1, need: [[{ all: [['60,000']] }, 'The money'], [['april'], 'The date']] },
  { id: 'who', label: 'Who decides what?', rows: 2, need: [[['rosa'], 'The sponsor'], [['yuna'], 'The later owner'], [{ all: [['2,000']] }, 'What you may decide yourself']] },
  { id: 'risk', label: 'The largest unknown', rows: 1, need: [[['pipe', 'pipes', 'water'], 'What nobody knows yet']] }
],
check: ['Rosa could sign this without asking a question', 'It fits on one page'],
    solution: `why: Customers at Station Road stay only 16 minutes on average. At Mill Lane it has been 36 since the café opened, and they buy more.
goal: Customers stay 30 instead of 16 minutes on average by 30 April 2029.
what: A garden café with 20 seats in the yard behind the shop at Station Road, ready to open.
not: No covered terrace, no evening opening, and no new kitchen for the staff.
limits: At most $60,000 including reserves. Opening wished for on 12 April 2028.
who: Rosa approves plan and budget. Yuna takes over the café and accepts it. I decide on up to $2,000.
risk: Nobody knows what state the old water pipes in the yard are in.`
  });

  DESK.lab('ready-the-backlog', {
    kind: 'board',
    cards: `C6 | Statistics for Rosa | story | 8 | To do | | goal=no
C8 | Dark colours | story | 5 | To do | | goal=no
C3 | Pay in the app | story | 13 | To do | | goal=no
C1 | See the plants of my shop | story | 3 | To do | | goal=yes
C5 | Message when it's ready | story | 3 | To do | | goal=no
C2 | Put plants into the basket | story | 5 | To do | | goal=yes
C7 | Order shows the wrong shop | bug | 2 | To do | | goal=yes
C4 | Choose a time for collection | story | 5 | To do | | goal=yes`,
    view: 'backlog', columns: 'To do | Doing | Done', sprint: { name: 'Sprint 1', capacity: 16 }, can: ['plan', 'order', 'points', 'add', 'remove', 'edit'], extra: ['goal'],
    goals: [
      { t: 'What the goal needs is at the very top: C1, C2, C4 and C7', f: function (s, h) { return (['C1','C2','C4','C7'].every(i => h.has(i) && h.pos(i) < 4)); } },
      { t: 'Paying (13 points) is too large: remove it, and write at least two smaller stories instead, each with 8 points or fewer', f: function (s, h) { return (!h.has('C3') && h.order.filter(i => !['C1','C2','C3','C4','C5','C6','C7','C8'].includes(i)).length >= 2 && h.order.every(i => +h.card(i).points > 0 && h.card(i).points <= 8)); } },
      { t: 'The two wishes that help nobody at the shop are at the bottom: C6 and C8', f: function (s, h) { return (['C6','C8'].every(i => h.pos(i) >= h.order.length - 2)); } },
      { t: 'Sprint 1 contains what the goal needs, and no more than 16 points', f: function (s, h) { return (['C1','C2','C4','C7'].every(i => h.planned.includes(i)) && h.load <= 16); } }
    ],
    ask: [
      { q: 'Rosa: "Why isn\'t paying in it? That\'s the most important thing!" What do you say?', options: [['"It\'s too difficult"', 'True, but it doesn\'t answer the question.'], ['"In sprint 1 people order and pay in the shop. Then after two weeks we\'ll know whether it works at Station Road at all. Paying comes right after it, in two steps"', 'Smallest useful version first.'], ['"Good, then we\'ll put it in"', '28 points for 16.']], answer: 1 }
    ],
    hint: 'Add for example "Pay by card in the app" (5) and "Pay with a voucher" (3), then take C3 out.',
    solution: `top C7
top C4
top C2
top C1
remove C3
add C10 | Pay by card in the app | story | 5 | To do
add C11 | Get money back after cancelling | story | 5 | To do
bottom C6
bottom C8
plan C1, C2, C4, C7`
  });

  DESK.lab('one-day-two-teams', {
    kind: 'plan',
    plan: `start 2028-07-17
deadline 2028-09-15
A | Roof over the market | 20 | | Tom
B | Electricity and network | 5 | A | Lee
C | Sprint 1: order at the table | 10 | | Sam
D | Sprint 2: pay at the till | 10 | C | Sam
E | Sprint 3: whatever's still missing | 10 | D | Sam
F | Set up tills and tablets | 3 | | Noor
G | Choose suppliers, contracts | 5 | | Omar
H | Delivery of tables and stalls | 20 | G
I | Train both teams | 4 | F | Yuna
J | Trial opening with 40 guests | 2 | | Yuna
K | Put right what we find | 5 | J | Tom
L | Opening | 0 | K`,
    can: ['links', 'days', 'baseline'], show: ['gantt', 'net'],
    goals: [
      { t: 'Tills and tablets need the network and paying: F after B and D', f: function (s, h) { return (['B, D', 'D, B'].includes(h.links('F'))); } },
      { t: 'The trial opening needs trained people and tables: J after H and I', f: function (s, h) { return (['H, I', 'I, H'].includes(h.links('J'))); } },
      { t: 'The opening waits for sprint 3, too', f: function (s, h) { return (['E, K', 'K, E'].includes(h.links('L'))); } },
      { t: 'With this, save the baseline (39 days)', f: function (s, h) { return (!!s.base && s.base.end === 39); } },
      { t: 'Now enter the 28 days for the furniture', f: function (s, h) { return (h.t('H').d === 28 && !!s.base); } }
    ],
    ask: [
      { q: 'What\'s changed?', options: [['Nothing, one day later', 'Look at the critical path.'], ['The end\'s only moved from day 39 to day 40, but the critical path has jumped: before, it ran along the roof and the network, now it\'s the furniture', 'From today on, you ask the furniture supplier on Fridays, and no longer only Tom.'], ['We won\'t make it', '45 days are there, 40 are needed.']], answer: 1 }
    ],
    hint: 'Look at the critical path before and after the change.',
    solution: `links F = B, D
links J = H, I
links L = K, E
baseline
days H 28`
  });

  DESK.lab('truth-in-numbers', {
    kind: 'sheet',
    sheet: `Package | Budget | Should be done | Really accepted
Ground and concrete | 14000 | 100% | 100%
Steel frame | 18000 | 100% | 50%
Walls and gates | 12000 | 75% | 25%
Electricity | 9000 | 44.44% | 22.22%
Shelves | 13000 | 0% | 15.38%
Software for the stock | 6000 | 0% | 0%
.
Budget at the end (BAC) | =SUM(B2:B7)
Planned value (PV) | .
Earned value (EV) | .
Really spent (AC) | 42000
Speed (SPI) | .
Money (CPI) | .
Forecast of the final cost (EAC) | .
Over budget by | .
!format B2:B12 $#,##0
!format B13:B14 0.00
!format B15:B16 $#,##0
!format C2:D7 0%
!width A 230
!width C 130
!width D 130
!input B10:B11 B13:B16`,
    goals: [
      { t: 'PV: budget times what should be done, added up', f: function (s, h) { return (h.is('B10', '=SUMPRODUCT(B2:B7,C2:C7)')); } },
      { t: 'EV: budget times what\'s really been accepted', f: function (s, h) { return (h.is('B11', '=SUMPRODUCT(B2:B7,D2:D7)')); } },
      { t: 'SPI and CPI', f: function (s, h) { return (h.is('B13', '=B11/B10') && h.is('B14', '=B11/B12')); } },
      { t: 'Forecast at this pace, and how far that is over the budget', f: function (s, h) { return (h.is('B15', '=B9/B14') && h.is('B16', '=B15-B9')); } }
    ],
    ask: [
      { q: 'The old report said "green, 58% finished". Where might that have come from?', options: [['From a lie', 'Perhaps. But there\'s a simpler explanation.'], ['$42,000 of $72,000 have been spent: that\'s 58%. Somebody mistook money spent for work done', 'Lesson 10.5. It happens very often, and without bad intentions.'], ['From the calendar: week 14 of 22', 'That would be 64%.']], answer: 1 }
    ],
    hint: '<code>SUMPRODUCT</code> multiplies row by row and adds everything up.',
    solution: `B10: =SUMPRODUCT(B2:B7,C2:C7)
B11: =SUMPRODUCT(B2:B7,D2:D7)
B13: =B11/B10
B14: =B11/B12
B15: =B9/B14
B16: =B15-B9`
  });

  DESK.lab('your-project-on-a-page', {
    kind: 'doc',
    title: 'My project',
parts: [
  { id: 'name', label: 'Name, and the result in one sentence', rows: 2, need: [[{ min: 5, max: 40 }, 'Short enough to remember']] },
  { id: 'why', label: 'Why do I want this? How will I notice that it was worth it?', rows: 2, need: [[{ min: 8 }, 'More than "because"'], [{ number: true }, 'Something that can be counted']] },
  { id: 'who', label: 'Who\'s involved or affected? Who decides?', rows: 2, need: [[{ min: 4 }, 'At least two people, with names']] },
  { id: 'not', label: 'What does not belong to it?', rows: 1, need: [[['no ', 'not', 'without', 'never', 'later'], 'A clear limit']] },
  { id: 'steps', label: 'The five to ten most important steps, in order', rows: 4, need: [[{ min: 12 }, 'More than three words']] },
  { id: 'when', label: 'When? A range, and the one date that everything depends on', rows: 2, need: [[{ date: true }, 'A date'], [['between', 'to', 'or', 'latest', 'at best'], 'A range']] },
  { id: 'cost', label: 'What does it cost, in money and evenings? With a reserve', rows: 2, need: [[{ number: true }, 'A number'], [['reserve', 'spare', 'buffer', 'extra'], 'Something in reserve']] },
  { id: 'risk', label: 'The two largest risks, and what I do about them', rows: 3, need: [[['if', 'because', 'could', 'might', 'may'], 'What could happen'], [{ min: 14 }, 'And what you do about it']] },
  { id: 'way', label: 'Do I plan ahead, learn as I go, or both? Why?', rows: 2, need: [[['plan', 'planned', 'learn', 'try', 'step', 'both', 'agile'], 'A choice'], [{ min: 8 }, 'With a reason']] },
  { id: 'first', label: 'The first step: what, and on which day?', rows: 1, need: [[{ date: true }, 'A day']] },
  { id: 'stop', label: 'When do I stop or change direction?', rows: 1, need: [[['if', 'when', 'unless'], 'A condition, written on a good day']] }
],
check: ['I really want this', 'I\'ve shown it to somebody', 'The first step takes less than an hour', 'I put the weekly ten minutes in the calendar'],
    solution: `name: Tables for the street: on one Saturday 60 neighbours eat together at one long table.
why: We have lived here for four years and know three names. Afterwards I want to know at least 15 neighbours by name.
who: Noor and I organise it. Mrs Dahl decides about the courtyard. Lee helps with the tables. The neighbours in numbers 4 to 12 are affected.
not: No music after 22:00, no selling of food, and no second date if it rains.
steps: 1. Ask the town. 2. Ask Mrs Dahl about the courtyard. 3. Invitation in every letterbox. 4. Borrow tables. 5. List of who brings what. 6. Put up lights. 7. Celebrate. 8. Tidy up. 9. Thank people.
when: Between 10 June and 24 June 2028. Everything depends on the permit from the town, which takes four weeks.
cost: $180 for lights and paper, $60 in reserve. About 14 evenings for the two of us, with three extra.
risk: If it rains, we move into the hall of number 8, asked for by 1 June. If fewer than 20 people answer by 1 June, because they never saw the note, we ring at the doors.
way: Both. The permit and the tables are planned with dates. What people bring we learn as we go from the list.
first: On 3 April I ring the town. Ten minutes.
stop: If the town says no by 5 May, we make it a coffee morning in the courtyard for 20 people.`
  });
})();
