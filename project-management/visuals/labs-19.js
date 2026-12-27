/* Tools inside the lessons of chapter 19 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('two-rhythms', {
    kind: 'plan',
    plan: `start 2027-03-15
deadline 2027-05-14
off 2027-03-26, 2027-03-29
A | Inside work | 20
B | Kitchen machines | 8 | A
C | Safety check | 2 | B
S1 | Sprint 1: see plants | 10
S2 | Sprint 2: order and collect | 10 | S1
S3 | Sprint 3: messages | 10 | S2
S4 | Sprint 4: what guests ask for | 10 | S3
T | Train the team | 3 | B, S4
O | Opening | 0 | C, T`,
    can: ['links', 'add'], show: ['gantt', 'net'],
    goals: [
      { t: 'The training waits for the machines and for the sprint that brings the messages, no longer for the last one', f: function (s, h) { return (h.links('T') === 'B, S3' || h.links('T') === 'S3, B'); } },
      { t: 'A decision day "M" of 0 days after sprint 2: app or paper list?', f: function (s, h) { return (h.has('M') && h.t('M').d === 0 && h.links('M') === 'S2'); } },
      { t: 'The opening could take place on day 33', f: function (s, h) { return (h.t('O').es === 33); } }
    ],
    ask: [
      { q: 'Sprint 4 now runs up to a week after the earliest possible opening. Is that bad?', options: [['No. The app doesn\'t end with the opening. But three days before, nothing new goes live', 'Fixed day, movable content. And calm on the big day.'], ['Then we\'ll cancel sprint 4', 'Then nobody will have time when the first guests say what\'s missing.'], ['Yes, everything has to be finished by the opening', 'Why? What guests ask for, you only find out from guests.']], answer: 0 }
    ],
    hint: 'Change the link of T from S4 to S3. Then "+ Task": M with 0 days after S2.',
    solution: `links T = B, S3
add M | Decide: app or paper list | 0 | S2`
  });

  DESK.lab('the-first-team', {
    kind: 'sim',
    meters: { use: ['Visible use', 0], trust: ['Trust of the staff', 50], back: ['Backing from the top', 60] },
scenes: {
  a: { t: 'January', p: 'The management: "200 people, all at once, from 1 February." What do you say?', c: [
    { a: '"Agreed!"', e: 'trust-25 back+10', f: 'all', r: 'There are 200 cups with "Be agile" on them. The purchasing department has a competition for what else they can be used for.' },
    { a: '"What should be better for customers in six months?" And then: "Let\'s begin with one team that has exactly this problem."', e: 'trust+10 back+5', r: '"That an order doesn\'t take nine days." Now you\'ve got a what-for.' },
    { a: '"First a study."', e: 'back-20', r: 'In April it\'s finished. By then the management has a new topic.' } ] },
  b: { t: 'February', p: 'Which team begins?', c: [
    { a: 'The one that\'s doing best. Then it\'s sure to succeed.', e: 'use+15 trust-5', r: 'It succeeds. "Well, with *them*," say the others.' },
    { a: 'Volunteers with a real problem: the order team, plus one person each from the warehouse and purchasing.', e: 'use+20 trust+15', r: 'Seven people. On the first day they find out that an order lies in the warehouse for five days because a list is printed only on Mondays.' },
    { a: 'The one with the most resistance.', e: 'trust-15 use+5', r: 'Brave. They prove to you for three months that it doesn\'t work.' } ] },
  c: { t: 'March', p: 'Mr Krause, warehouse, 22 years with the company: "We\'ve seen all this before. In 2015 it was called Lean."', who: 'Mr Krause', c: [
    { a: '"You have to be open to new things."', e: 'trust-15', r: 'He nods, and goes back to his warehouse. So do six others.' },
    { a: '"What happened in 2015?"', e: 'trust+20', f: 'krause', r: 'He talks for half an hour. "We found 40 things, and nobody ever came back to us about them." You write that down. And you come back on Friday, with the first one done.' },
    { a: 'Go to his boss.', e: 'trust-25 back+5', r: 'Now he does what he\'s told. Nothing more.' } ] },
  d: { t: 'April', p: 'The order team needs a decision, and it takes three weeks, because it has to go through four levels.', c: [
    { a: 'Teach the team patience.', e: 'use-5 trust-10', r: '"So that\'s being agile," says somebody.' },
    { a: 'To the management: "Up to $500, the team decides itself. If you agree, that saves three weeks each time."', e: 'use+30 back+5 trust+10', r: 'A minute of silence. "Fine. Up to $500." That\'s the moment at which something really changes.' },
    { a: 'Decide it yourself, without asking.', e: 'use+15 back-25', r: 'It works, once.' } ] },
  e: { t: 'June', p: 'Orders now take three days instead of nine. The management: "Wonderful! Now everybody, from July!"', c: [
    { a: '"Fine. I\'ll write a handbook."', e: 'use+5 trust-15', r: '84 pages. In the warehouse, it holds the door open.' },
    { a: '"Two more teams, who want it themselves. Let the first team show them how. Then the next two."', e: 'use+25 trust+15', r: 'Mr Krause shows it himself. "Twenty-two years," he says, "and nobody had asked about the printer."' },
    { a: '"It\'s finished."', e: 'use-10 back-10', r: 'By September, there\'s a list on Mondays again.' } ] },
  end: { t: 'After six months' }
},
ends: [
  [function (m) { return m.use >= 70 && m.trust >= 75; }, 'good', 'Three days instead of nine', 'One team, one real problem, one decision given away. The rest is spreading because others want it.'],
  [function (m) { return m.use >= 35; }, 'mixed', 'One island', 'One team has become quicker. Around it, everything\'s as it was.'],
  [function () { return true; }, 'bad', 'New words', 'The meetings are called something else. In 2030, somebody will say: "We\'ve seen all this before."']
],
    goals: [
      { t: 'Visible use: 70 or more', f: function (s, h) { return (h.over && h.m.use >= 70); } },
      { t: 'Trust of the staff: 75 or more', f: function (s, h) { return (h.over && h.m.trust >= 75); } }
    ],
    hint: 'Ask what for, begin small with volunteers, listen to the sceptic, take the decisions down to the team.',
    solution: `2
2
2
2
2`
  });
})();
