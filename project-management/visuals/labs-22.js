/* Tools inside the lessons of chapter 22 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('the-interruption', {
    kind: 'sim',
    meters: { focus: ['The team\'s focus', 70], happy: ['Satisfied people around it', 50], work: ['Progress', 0] },
scenes: {
  a: { t: '9:40', p: 'Omar\'s standing in the doorway: "Mina, quick question: can the list be printed?" Mina\'s wearing headphones.', who: 'Omar', c: [
    { a: 'Let him, it\'s only a minute.', e: 'focus-20 work+5', r: 'It was four minutes. Mina needs until 10:15 to find her way back in.' },
    { a: '"Come over to me, Omar. What do you need it for?"', e: 'work+20 happy+15', r: 'For the greenhouse, because there\'s no network there. You write that down. Mina hasn\'t even noticed.' },
    { a: '"Not now!"', e: 'work+20 happy-15', r: 'Quiet. But next time he\'ll come when you\'re at lunch.' } ] },
  b: { t: '11:00', p: 'Tess would like all the developers in a meeting on costs, two hours, tomorrow from 10 to 12.', who: 'Tess', c: [
    { a: '"Of course."', e: 'focus-25 happy+10', r: 'Four people, a whole morning. Two questions concerned them.' },
    { a: '"Which questions do you have for them? I\'ll get you the answers by this evening."', e: 'happy+15 work+10', r: 'There are three. Mina answers them after lunch, in five minutes.' },
    { a: '"They don\'t have time for that."', e: 'happy-20', r: 'Now Tess has the feeling that something\'s being hidden from her.' } ] },
  c: { t: '14:00', p: 'Sam explains to you why the message will take longer: "The queue isn\'t idempotent." You didn\'t understand a word.', who: 'Sam', c: [
    { a: 'Nod, and tell Rosa: "Technical problems."', e: 'happy-10', r: 'Rosa: "Which ones?" You: "..."' },
    { a: '"I don\'t know that word. What would a customer notice?"', e: 'work+20 happy+10', r: '"She\'d get the message twice." Aha! "And would that be so bad for the first week?" Sam thinks. "No. Actually not."' },
    { a: '"Can\'t you just leave it out?"', e: 'focus-10', r: 'He breathes in audibly. "Just."' } ] },
  d: { t: '16:30', p: 'Rosa rings: "When will the app be finished? I need it now, I\'m on the phone to the newspaper."', who: 'Rosa', c: [
    { a: 'Run over to the team and ask.', e: 'focus-20 happy+5', r: 'Four people discuss it loudly for a quarter of an hour. Rosa has already hung up.' },
    { a: '"Say: in May. Customers will be able to order and collect. The exact day comes on Monday, from me."', e: 'happy+20 work+15', r: 'You could answer that yourself, because you ask every Friday.' },
    { a: '"On 3 May!"', e: 'happy+15 work-10', r: 'It\'s in the newspaper. Now the team knows it, too.' } ] },
  end: { t: '17:30' }
},
ends: [
  [function (m) { return m.focus >= 60 && m.happy >= 85; }, 'good', 'A quiet day', 'Four people got their answers, and the team didn\'t notice any of it. Except Mina, on going home: "Funny, I got so much done today."'],
  [function (m) { return m.focus >= 45; }, 'mixed', 'Half shielded', 'Some of it got through. Either people were annoyed, or the team was interrupted.'],
  [function () { return true; }, 'bad', 'Everybody was very busy', 'Eight interruptions, eight new starts. In the evening, nobody knows what they actually did.']
],
    goals: [
      { t: 'The team\'s focus: 60 or more', f: function (s, h) { return (h.over && h.m.focus >= 60); } },
      { t: 'Satisfied people around it: 85 or more', f: function (s, h) { return (h.over && h.m.happy >= 85); } }
    ],
    solution: `2
2
2
2`
  });

  DESK.lab('plan-a-spike', {
    kind: 'board',
    cards: `R1 | Design the start page | story | 3 | Backlog | | risk=low
R2 | List of plants | story | 5 | Backlog | | risk=low
R3 | Orders go straight into the till | story | 8 | Backlog | | risk=high
R4 | Dark colours | story | 2 | Backlog | | risk=low
R5 | Choose the pot size | story | 3 | Backlog | | risk=low`,
    view: 'backlog', columns: 'To do | Doing | Done', sprint: { name: 'Sprint 1', capacity: 12 }, can: ['add', 'plan', 'order', 'points', 'edit'], extra: ['risk'],
    goals: [
      { t: 'There\'s a spike about the till, and it\'s at the very top', f: function (s, h) { return (h.card(h.order[0]).type === 'spike' && /till/i.test(h.card(h.order[0]).title)); } },
      { t: 'It\'s planned for this sprint, "Orders go straight into the till" isn\'t yet', f: function (s, h) { return (h.card(h.order[0]).type === 'spike' && h.planned.includes(h.order[0]) && !h.planned.includes('R3')); } },
      { t: 'At least two other stories are planned, and no more than 12 points', f: function (s, h) { return (h.planned.length >= 3 && h.load <= 12); } }
    ],
    ask: [
      { q: 'After two days, the spike says: "The till can\'t do it. The maker\'s planning it for next year." Was it a waste?', options: [['No. For two days, you\'ve bought the knowledge that saves you three weeks. Now Ida types it in, and it works too', 'The most expensive answer is the late one.'], ['The team should have known that before', 'How? The maker\'s website said "open interfaces".'], ['Yes, two days for nothing', 'What would R3 have cost before you\'d noticed?']], answer: 0 }
    ],
    solution: `add R6 | Can the till take orders? | spike | 2 | Backlog
top R6
plan R6, R1, R2`
  });

  DESK.lab('launch-checklist', {
    kind: 'doc',
    title: 'Go live: ordering app, Mill Lane',
facts: '<b>What you know</b><ul><li>Pilot in Mill Lane, other shops follow after a week.</li><li>If it goes wrong, Mina can switch it off in five minutes. Then there is the paper list again.</li><li>Ida and two colleagues have to have practised with it.</li><li>On the first day, Sam is in the shop from 8:00 to 18:00.</li><li>No-go if an order gets lost in the test on Monday.</li></ul>',
parts: [
  { id: 'go', label: 'We only start if ... (go or no-go)', rows: 2, need: [[['order', 'orders'], 'The orders'], [['lost', 'arrive', 'arrives', 'arrived'], 'None gets lost'], [['monday', 'test', 'tested'], 'How and when it is checked']] },
  { id: 'out', label: 'How does it get out?', rows: 2, need: [[['mill lane', 'pilot', 'one shop'], 'One shop first'], [['11 may', 'tuesday'], 'When'], [['week', 'other shops', 'station road', 'then the'], 'When the others follow']] },
  { id: 'back', label: 'How do we get back?', rows: 2, need: [[['mina'], 'Who does it'], [['five minutes', '5 minutes'], 'How quickly'], [['paper'], 'What there is instead']] },
  { id: 'people', label: 'Who knows about it, and who helps?', rows: 2, need: [[['ida'], 'Who has practised'], [['practise', 'practised', 'train', 'trained', 'training', 'practice'], 'Training'], [['sam'], 'Who is there on the first day']] }
],
check: ['Would somebody who wasn\'t there on Monday know what to do?', 'Is it clear who decides on "back"?'],
    solution: `go: In the test on Monday, 30 orders arrive in the shop and none gets lost.
out: Pilot in Mill Lane on Tuesday, 11 May, at 8:00. If the week goes well, the other shops follow.
back: Mina switches it off within five minutes. Then we use the paper list again.
people: Ida and two colleagues have practised with it. Sam is in the shop from 8:00 to 18:00 on the first day.`
  });
})();
