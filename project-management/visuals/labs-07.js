/* Tools inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('connect-the-work', {
    kind: 'plan',
    plan: `start 2027-02-08
A | Foundation | 5
B | Frame and roof | 10
C | Windows and door | 3
D | Water and electricity | 6
E | Floor and paint | 7
F | Kitchen machines in | 4
G | Safety check | 1
H | Train the team | 5
I | Tables and counter | 3
J | Opening | 0`,
    can: ['links'], show: ['net', 'gantt'], tab: 'net',
    goals: [
      { t: '<b>Building:</b> the frame (B) after the foundation (A). Windows (C) and water (D) after the frame', f: function (s, h) { return (h.links('B') === 'A' && h.links('C') === 'B' && h.links('D') === 'B'); } },
      { t: '<b>Inside:</b> the floor (E) needs the windows and the water. The kitchen (F) needs the water and the floor', f: function (s, h) { return (h.links('E').replace(/ /g,'').split(',').sort().join() === 'C,D' && h.links('F').replace(/ /g,'').split(',').sort().join() === 'D,E'); } },
      { t: '<b>The end:</b> the check (G) after the kitchen. Training (H) after the kitchen too. Tables (I) after the floor', f: function (s, h) { return (h.links('G') === 'F' && h.links('H') === 'F' && h.links('I') === 'E'); } },
      { t: 'The opening (J) waits for G, H and I', f: function (s, h) { return (h.links('J').replace(/ /g,'').split(',').sort().join() === 'G,H,I'); } }
    ],
    ask: [
      { q: 'Which task do the most others wait for directly?', options: [['The foundation', 'Only the frame waits for it directly.'], ['The frame, the water, the floor and the kitchen: two each. There isn\'t a single one', 'Click on "Network" and count the lines that leave each box.'], ['The opening', 'Nobody waits for it. It is the largest meeting point.']], answer: 1 }
    ],
    hint: 'You can write several predecessors with a comma: <code>C, D</code>.',
    solution: `links B = A
links C = B
links D = B
links E = C, D
links F = D, E
links G = F
links H = F
links I = E
links J = G, H, I`
  });

  DESK.lab('which-delay-hurts', {
    kind: 'plan',
    plan: `start 2027-03-01
A | Walls | 6
B | Paint | 4 | A
C | Lamps | 3 | B
D | Kitchen | 10 | A
E | Safety check | 1 | D
F | Set up | 2 | C, E
G | Garden path | 3 | A
H | Opening | 0 | F, G`,
    can: ['days'], show: ['gantt', 'net'],
    goals: [
      { t: 'Make the painter (B) four days slower. The end doesn\'t move, but the float of the lamps is gone', f: function (s, h) { return (h.t('B').d === 8 && h.end === 19 && h.t('C').tf === 0); } },
      { t: 'Now make the path (G) as long as you can without moving the end', f: function (s, h) { return (h.t('G').d === 13 && h.end === 19); } },
      { t: 'Set B back to 4 days, and make the kitchen (D) one day longer. This one does hurt', f: function (s, h) { return (h.t('B').d === 4 && h.t('D').d === 11 && h.end === 20); } }
    ],
    ask: [
      { q: 'Why did the lamps lose their spare time in step 1, although nothing about them has changed?', options: [['Because lamps are critical', 'Before that, they weren\'t.'], ['The planner has made a mistake', 'It has worked correctly.'], ['Paint and lamps share the same four days', 'Whoever comes first uses them up.']], answer: 2 }
    ],
    hint: 'In step 2: G may take as long as everything that comes after A until the opening: 19 − 6 = 13.',
    solution: `days B 8
days G 13
days B 4
days D 11`
  });

  DESK.lab('the-cafe-plan', {
    kind: 'plan',
    plan: `start 2027-03-08
deadline 2027-05-14
off 2027-03-26, 2027-03-29
A | Frame and roof | 10 | | Tom
B | Windows and door | 3 | A | Tom
C | Water and electricity | 6 | A | Lee
D | Floor and paint | 7 | B, C | Tom
E | Kitchen machines | 4 | D | Omar
F | Safety check | 1 | E | Lind
G | Tables and counter | 3 | D | Milo
H | Train the team | 5 | E | Ida`,
    can: ['days', 'links', 'add'], show: ['gantt', 'net'],
    goals: [
      { t: 'A milestone M1 "Roof and windows are tight": 0 days, after B', f: function (s, h) { return (h.has('M1') && h.t('M1').d === 0 && h.links('M1') === 'B'); } },
      { t: 'A milestone M2 "Kitchen accepted": 0 days, after F', f: function (s, h) { return (h.has('M2') && h.t('M2').d === 0 && h.links('M2') === 'F'); } },
      { t: 'A milestone M3 "Opening": 0 days, after everything that has to be ready (M2, G, H)', f: function (s, h) { return (h.has('M3') && h.t('M3').d === 0 && ['M2','G','H'].every(i => h.links('M3').split(/, */).includes(i))); } }
    ],
    ask: [
      { q: 'How many working days are there between the last task and the deadline?', options: [['More than two weeks. That\'s the reserve for the whole project', 'It only stays a reserve if nobody believes that they may use it up.'], ['Two days', 'Those are the holidays in March.'], ['None', 'Look at the card "Deadline".']], answer: 0 }
    ],
    hint: '"+ Task" and then 0 as the number of days. The name in the Id column must be M1, M2, M3.',
    solution: `add M1 | Roof and windows are tight | 0 | B
add M2 | Kitchen accepted | 0 | F
add M3 | Opening | 0 | M2, G, H`
  });

  DESK.lab('too-much-for-mina', {
    kind: 'plan',
    plan: `start 2027-04-05
person Mina 100
person Lee 100
A | Agree on the screens | 2 | | Mina
B | Plant list | 5 | A | Mina
C | Order list for the shop | 5 | A | Mina
D | Messages | 3 | A | Mina
E | Set up the tablet | 2 | A | Lee
F | Test in the shop | 2 | B, C, D, E | Lee`,
    can: ['who', 'level', 'links', 'days'], show: ['load', 'gantt'], tab: 'load',
    goals: [
      { t: 'Look at the load: Mina has too much on several days. Level the plan', f: function (s, h) { return (s.push && Object.keys(s.push).length > 0 && h.over === 0); } },
      { t: 'Take the levelling back and give the messages (D) and the order list (C) to Lee. Nobody may be overloaded, and it should take at most 12 days', f: function (s, h) { return (h.over === 0 && h.end <= 12); } }
    ],
    ask: [
      { q: 'What has the levelling cost?', options: [['Money', 'Not directly. Only time.'], ['Nothing', 'Compare the length: before it was 9 days.'], ['The project now takes 17 days instead of 9, because Mina does everything one after the other', 'That has been the truth from the beginning. The old plan just didn\'t say so.']], answer: 2 }
    ],
    hint: 'Lee can do E, D and C, but also not all at once. After you have changed the people, press "Level the work" again. For the third goal, C and D to Lee are enough.',
    solution: `level
unlevel
who C = Lee
who D = Mina
links D = B
links E = C
level`
  });

  DESK.lab('opening-day-fixed', {
    kind: 'sim',
    meters: { days: ['Days to spare', -9, '', -30, 30], quality: ['Quality', 80], money: ['Reserve', 6000, '', -6000, 6000, '$'], team: ['Strength of the team', 70] },
scenes: {
  a: { t: '22 March', p: 'You have worked it out twice. Nine days are missing. Rosa asks: "Are we on time?"', who: 'Rosa', c: [
    { a: '"Yes." You have seven weeks to sort it out.', e: 'team-5', f: 'hid', r: 'She tells the newspaper.', later: [3, 'quality-15 team-10', 'Now that the date is in the paper, every option costs twice as much.'] },
    { a: '"Not yet. Nine days are missing. Tomorrow I\'ll bring you three ways."', e: 'days+0', f: 'told', r: '"Good that you say it now. What do you need from me?"' },
    { a: '"No, it can\'t be done."', e: 'team-10', r: '"Then I don\'t need a project manager, but a calendar."' } ] },
  b: { t: 'What is in it?', p: 'You go through the scope with Rosa. What has to be there on 14 May?', c: [
    { a: 'Everything. She has waited for so long.', e: '', r: 'That\'s how it looks nice. The nine days stay.' },
    { a: 'Opening with 20 seats, cold menu and coffee. The large kitchen in June.', e: 'days+8 quality-5', f: 'small', r: '"Cake and coffee, at the festival? Nobody will order a roast there anyway."' },
    { a: 'Leave out the safety check of the ventilation. Nobody will notice.', e: 'days+4 quality-30', r: 'The town will notice. And one day, somebody in the kitchen.' } ] },
  c: { t: '2 April', p: 'Water and electricity are on the critical path. Lee works alone.', c: [
    { a: 'A second electrician for one week, $1,300.', e: 'days+4 money-1300', r: 'He has worked with Lee before. It works from the first day.' },
    { a: 'Everybody works on Saturdays from now on.', e: 'days+2 money-2400 team-25', r: 'The painter gets paid on Saturday for work that has eight days of float.' },
    { a: 'Let the painter begin while Lee is still in the kitchen.', e: 'days+3 quality-5', r: 'They step on each other\'s toes twice. But it works.' } ] },
  d: { t: '16 April', p: 'The oven company calls: "It could be a week late. Could be, but doesn\'t have to."', c: [
    { a: 'You wait and see.', e: '', r: 'It doesn\'t have to.', later: [1, 'days-6 team-10', 'It is a week late.'] },
    { a: 'You reserve a rental oven for $200. If you need it, it costs another $700.', e: 'money-200', f: 'rent', r: 'It feels like money thrown away.', later: [1, 'money-700', 'The oven really comes a week late. The rental oven is already standing there on Monday.'] },
    { a: 'You go to the oven company every day.', e: 'team-10 days-1', r: 'You learn a lot about ovens.' } ] },
  e: { t: '7 May', p: 'The safety check. One small thing isn\'t right: a sign is missing at the emergency exit.', c: [
    { a: 'You buy the sign for $30, and the inspector comes again on Monday. You had planned time for a second visit.', e: 'days-1 money-30 quality+5', r: 'She signs. "I wish everybody would allow time for that."' },
    { a: 'You put up a sign made of cardboard and hope for the best.', e: 'days-4 quality-10', r: 'She laughs, but she doesn\'t sign.' } ] },
  end: { t: '14 May' }
},
ends: [
  [function (m) { return m.days >= 0 && m.quality >= 60 && m.money >= 0; }, 'good', 'Open, the evening before the festival', '20 seats, coffee, cake and a rented oven. In June, the large kitchen follows, and nobody has missed it. You didn\'t find nine days. You found a different opening.'],
  [function (m) { return m.days >= -3; }, 'mixed', 'So close', 'A few days are missing. The festival takes place next to a closed door. Which early decision would have brought the most days?'],
  [function () { return true; }, 'bad', 'The wall was harder', 'The festival is over, and the café is still a building site. Working harder has changed nothing about the network.']
],
    goals: [
      { t: 'The opening holds', f: function (s, h) { return (h.over && h.m.days >= 0); } },
      { t: 'Quality of 60 or more, and the reserve is enough', f: function (s, h) { return (h.over && h.m.quality >= 60 && h.m.money >= 0); } }
    ],
    hint: 'Talk early, then make the scope for the first day smaller. That brings more days than anything you can buy.',
    solution: `2
2
1
2
1`
  });
})();
