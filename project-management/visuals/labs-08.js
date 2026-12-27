/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('ten-thousand-cafes', {
    kind: 'plan',
    plan: `start 2027-03-08
deadline 2027-05-14
off 2027-03-26, 2027-03-29
A | Frame and roof | 10
B | Windows and door | 3 | A
C | Water and electricity | 6 | A
D | Floor and paint | 7 | B, C
E | Kitchen machines | 4 | D
F | Safety check | 1 | E
G | Tables and counter | 3 | D
H | Train the team | 5 | E
I | Opening | 0 | F, G, H`,
    can: ['range'], show: ['chance', 'gantt'], runs: 10000,
ranges: { A: [8, 10, 18], B: [2, 3, 8], C: [5, 6, 13], D: [6, 7, 12], E: [3, 4, 14], F: [1, 1, 6], G: [2, 3, 6], H: [4, 5, 8] },
    goals: [
      { t: 'The kitchen has the widest range (E: 3, 4, 14). Rosa pays for a fixed delivery date. Set it to 3, 4, 6, and see what it brings', f: function (s, h) { return (s.ranges.E && s.ranges.E[2] === 6 && h.sim().p(0.8) < 42); } }
    ],
    ask: [
      { q: 'The plan says 32 days. By which day are we finished in 80 of 100 cases?', options: [['Day 38', 'Before half of the hill.'], ['About day 45', 'Between the deadline (48 days) and that, there are only three days left.'], ['Day 32', 'That is the plan with the likely values. It hardly ever works.']], answer: 1 },
      { q: 'What did the fixed date for the kitchen change?', options: [['Nothing, the likely value is the same', 'Look at the 80% line.'], ['The project now takes exactly 32 days', 'The other tasks still have their ranges.'], ['The hill is narrower, and the 80% date comes more than three days sooner, although the plan still says 32 days', 'You didn\'t work faster. You removed uncertainty.']], answer: 2 }
    ],
    hint: 'You change the range in the row of E: best 3, likely 4, worst 6.',
    solution: `range E 3 4 6`
  });

  DESK.lab('zoom-the-plan', {
    kind: 'plan',
    plan: `start 2027-03-01
A | Frame, roof and windows | 13
P | Inside work, 3 to 5 weeks | 20 | A
Z | Machines, checks, training | 12 | P`,
    can: ['add', 'links', 'days'], show: ['gantt', 'net'],
    goals: [
      { t: 'Four new tasks: P1 "Water and electricity" 6 days after A, P2 "Floor" 4 days after P1, P3 "Plaster and paint" 6 days after P2, P4 "Lamps and doors" 2 days after P3', f: function (s, h) { return ([['P1',6,'A'],['P2',4,'P1'],['P3',6,'P2'],['P4',2,'P3']].every(x => h.has(x[0]) && h.t(x[0]).d === x[1] && h.links(x[0]) === x[2])); } },
      { t: 'The block P is gone, and Z now waits for P4', f: function (s, h) { return (!h.has('P') && h.links('Z') === 'P4'); } }
    ],
    ask: [
      { q: 'What has breaking it down shown?', options: [['18 days instead of 20, and now it\'s clear who has to be there in which week. The last block stays rough on purpose', 'You\'ll break it down at the end of March, when you know when the machines come.'], ['Nothing', 'Look at the total.'], ['The project has got longer', 'Compare: 45 days before.']], answer: 0 }
    ],
    hint: 'First "+ Task" four times, then change the link of Z, then remove P.',
    solution: `add P1 | Water and electricity | 6 | A
add P2 | Floor | 4 | P1
add P3 | Plaster and paint | 6 | P2
add P4 | Lamps and doors | 2 | P3
links Z = P4
remove P`
  });

  DESK.lab('just-give-me-a-date', {
    kind: 'sim',
    meters: { trust: ['Rosa\'s trust', 60], strain: ['Strain in the team', 20] },
scenes: {
  a: { t: '15 March, at the coffee machine', p: '"When does it open? Just give me a date." The simulation says: 50% by 4 May, 80% by 10 May.', who: 'Rosa', c: [
    { a: '"4 May."', e: 'trust+8', f: 'early', r: '"Finally a clear answer!" She writes it on her hand.', later: [2, 'trust-15 strain+25', 'Rosa has told everybody 4 May. Now it\'s a promise, and it holds in every second case.'] },
    { a: '"What do you need it for?"', e: 'trust+3', f: 'asked', r: '"The printer wants the date for the invitations today."' },
    { a: '"I can\'t say that yet."', e: 'trust-12', r: '"You\'ve been planning for two months!"' } ] },
  b: { t: 'The printer', p: 'The invitations have to go to print. What stands on them?', who: 'Rosa', c: [
    { a: '"Opening on 14 May." It is after the 80% date and before the festival.', e: 'trust+8', f: 'print', r: 'Printed. Four days of air between the 80% date and the paper.' },
    { a: '"Opening on 4 May." More festive.', e: 'strain+20', f: 'early', r: '800 pieces, thick paper.', later: [2, 'trust-15 strain+10', 'On 6 May, forty people stand in front of a fence, with an invitation in their hand.'] },
    { a: '"Opening in May. The day will follow on our website."', e: 'trust+2', r: 'Not elegant, but true.' } ] },
  c: { t: '1 April, the team', p: 'Tom asks: "What do we work towards? The 14th?"', who: 'Tom', c: [
    { a: '"Towards 4 May. 14 May is on the invitations. What lies between them is our buffer, and everybody may see how much of it is used."', e: 'strain+2 trust+5', r: 'Tom draws a bar on the wall with ten boxes. "Now I understand it."' },
    { a: '"Yes, the 14th."', e: 'strain+0', r: 'Work fills the time.', later: [1, 'strain+25', 'Everything drifts towards the 14th. On 10 May, everything happens at once.'] },
    { a: '"30 April." You don\'t mention that it\'s invented.', e: 'strain+20', r: 'Tom finds out by the evening. From now on, he divides your dates by two.' } ] },
  d: { t: '16 April', p: 'The kitchen is delayed. The new 80% date is 12 May. Nobody has asked you yet.', c: [
    { a: 'You tell Rosa today: "12 instead of 10 May. The invitation still holds. I\'ll know more on the 23rd."', e: 'trust+12', r: '"All right. Thank you for saying so."' },
    { a: 'You wait until somebody asks.', e: '', r: 'A quiet week.', later: [1, 'trust-15', 'Rosa hears it from the kitchen builder.'] },
    { a: 'You tell her it could also be June, so that she\'s pleased afterwards.', e: 'trust-15 strain+5', r: 'She calls the newspaper, the band and her lawyer.' } ] },
  end: { t: '14 May' }
},
ends: [
  [function (m) { return m.trust >= 65 && m.strain <= 40; }, 'good', 'A date you can rely on', 'Opened on 12 May for friends, on the 14th for everybody. Rosa says: "If you say a date, it\'s a date." This sentence is worth more than two days sooner.'],
  [function (m) { return m.trust >= 45; }, 'mixed', 'It just about worked', 'The café is open, but next time they will add two weeks to your dates by themselves. Where did the plan date and the promise get mixed up?'],
  [function () { return true; }, 'bad', 'Nobody believes the dates any more', 'The café is open, but nobody will rely on a date of yours soon. The dates were known. They only went to the wrong people.']
],
    goals: [
      { t: 'Rosa\'s trust is at least 65', f: function (s, h) { return (h.over && h.m.trust >= 65); } },
      { t: 'Strain in the team is 40 or less', f: function (s, h) { return (h.over && h.m.strain <= 40); } }
    ],
    hint: 'First ask what the date is needed for. The printed one is the late one, the team works towards the early one.',
    solution: `2
1
1
1`
  });
})();
