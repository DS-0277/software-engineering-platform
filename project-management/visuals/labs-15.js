/* Tools inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('plan-sprint-one', {
    kind: 'board',
    cards: `A1 | See 20 plants with photo and price | story | 3 | Backlog | | value=8; goal=yes
A2 | Put a plant into the order, with pot size | story | 5 | Backlog | | value=9; goal=yes
A3 | Care tips for every plant | story | 5 | Backlog | | value=3; goal=no
A4 | Send the order to the shop's list | story | 3 | Backlog | | value=9; goal=yes
A5 | Dark colours | story | 2 | Backlog | | value=2; goal=no
A6 | Ida marks "collected" | story | 1 | Backlog | | value=6; goal=yes
A7 | Pay in the app | story | 8 | Backlog | | value=7; goal=no
A8 | Photos load slowly | bug | 2 | Backlog | | value=4; goal=no`,
    view: 'backlog', columns: 'To do | Doing | Done', sprint: { name: 'Sprint 1', capacity: 13 }, can: ['plan', 'order'], extra: ['value', 'goal'],
    goals: [
      { t: 'Everything that the goal needs is in the sprint', f: function (s, h) { return (['A1','A2','A4','A6'].every(i => h.planned.includes(i))); } },
      { t: 'No more than 13 points', f: function (s, h) { return (['A1','A2','A4','A6'].every(i => h.planned.includes(i)) && h.load <= 13); } }
    ],
    ask: [
      { q: 'There\'s one point left. Should you add something?', options: [['"Pay in the app" would be more important', '8 points, and the goal works without it: people pay in the shop.'], ['Yes, "Dark colours", then it\'s nice and full', 'It would be 14, and it doesn\'t help the goal.'], ['No. A little air is good for what always comes up. If everything is finished earlier, we take the next one from the top', 'Full sprints are like full car parks: nothing moves any more.']], answer: 2 }
    ],
    hint: 'The column "goal" shows what the goal needs.',
    solution: `plan A1, A2, A4, A6`
  });

  DESK.lab('fifteen-minutes', {
    kind: 'sim',
    meters: { min: ['Minutes', 0, '', 0, 60], truth: ['How clear the state is', 30], own: ['The team does it by itself', 50] },
scenes: {
  a: { t: '9:15', p: 'Everybody is there, except Lee, who comes two minutes later, as so often. How do you begin?', c: [
    { a: 'You wait for Lee.', e: 'min+4', r: 'Tomorrow, three people will come late.' },
    { a: 'You begin on time and read out the goal: "Customers know when their order is ready."', e: 'min+1 truth+10 own+5', r: 'Lee slips in quietly and catches up.' },
    { a: '"Lee, this is the third time!" In front of everybody.', e: 'min+5 own-15', r: 'Silence. Lee doesn\'t say anything else today.' } ] },
  b: { t: '9:17', p: 'Mina turns to you: "So yesterday I did the list, then a meeting, then ..." She\'s reporting to you.', who: 'Mina', c: [
    { a: 'You nod and take notes.', e: 'min+6 own-15', r: 'The next two turn to you as well.' },
    { a: 'You take a step back and look at the board: "What needs to happen today so that the message card gets finished?"', e: 'min+2 truth+15 own+15', r: 'Mina turns to the others. "I need the text from Noor."' },
    { a: '"Please keep it short."', e: 'min+3 own-5', r: 'It gets shorter. It\'s still a report.' } ] },
  c: { t: '9:20', p: 'Noor: "The payment thing is almost finished." It also was yesterday, and the day before.', who: 'Noor', c: [
    { a: '"Great!"', e: 'min+1', r: 'On day 9 it\'ll still be almost finished.', later: [1, 'truth-15', 'It wasn\'t almost finished.'] },
    { a: '"What\'s missing, and what would help you?"', e: 'min+2 truth+25 own+5', r: '"Honestly: I don\'t understand the bank\'s test. I\'ve been stuck since Monday." Sam: "I\'ve done that before. At ten at my desk?"' },
    { a: '"Why isn\'t it finished yet?"', e: 'min+3 own-10 truth+5', r: '"I\'m working on it." The word "stuck" isn\'t mentioned.' } ] },
  d: { t: '9:23', p: 'Sam and Lee begin to discuss how the database should be built. It\'s interesting. The others look at the ceiling.', c: [
    { a: 'You listen. It\'s important.', e: 'min+15 own-5', r: 'It is important. For two of five.' },
    { a: '"That sounds important. Who needs to be there? Straight afterwards, all right?"', e: 'min+1 own+10', r: 'Two stay, three begin to work.' },
    { a: '"Not now!"', e: 'min+1 own-10', r: 'They don\'t discuss it later either.' } ] },
  e: { t: 'Almost finished', p: 'Everybody wants to leave. The question of the goal is still open.', c: [
    { a: '"Will we reach the goal by Friday? Thumbs up or down."', e: 'min+1 truth+20 own+10', r: 'Three up, two sideways. "If we leave out the cancellation, it works." Two minutes later, Ida knows about it.' },
    { a: '"Then have a good day!"', e: 'min+0', r: 'Everyone has a private opinion about Friday.' },
    { a: 'You hand out the tasks for today.', e: 'min+4 own-25', r: 'They do them. Tomorrow they\'ll wait for you.' } ] },
  end: { t: 'Finished' }
},
ends: [
  [function (m) { return m.min <= 15 && m.truth >= 70 && m.own >= 60; }, 'good', 'A plan for today', 'Seven minutes, one problem found that had been hidden for three days, and nobody looked at you. In two weeks they won\'t even notice when you\'re on holiday.'],
  [function (m) { return m.min <= 15; }, 'mixed', 'On time, but what for?', 'The meeting was short. But the most important sentence of the day wasn\'t said.'],
  [function () { return true; }, 'bad', 'Another status meeting', 'Too long, or too much reporting. Tomorrow two of them will have "something urgent".']
],
    goals: [
      { t: '15 minutes at most', f: function (s, h) { return (h.over && h.m.min <= 15); } },
      { t: 'The state is clear (70 or more), and the team does it by itself (60 or more)', f: function (s, h) { return (h.over && h.m.truth >= 70 && h.m.own >= 60); } }
    ],
    hint: 'Ask about the work, not about the people. Discussions come straight afterwards, in a smaller group.',
    solution: `2
2
2
2
1`
  });

  DESK.lab('the-review', {
    kind: 'sim',
    meters: { learn: ['Learned', 0], trust: ['Trust', 60], mood: ['Mood of the team', 60] },
scenes: {
  a: { t: '14:00', p: 'One of three stories isn\'t finished: the cancellation works, except when you press twice. How do you begin?', c: [
    { a: '"We\'ve reached our goal. The cancellation isn\'t finished, so we won\'t show it."', e: 'trust+15', r: 'Rosa nods. "Fine. What\'s there?"' },
    { a: 'You show it as well, and make sure that nobody presses twice.', e: 'trust+0', f: 'fake', r: 'It works. Mina holds her breath.', later: [2, 'trust-25 mood-10', 'Omar presses twice.'] },
    { a: 'You apologise for a long time.', e: 'trust-5 mood-15', r: 'The team stares at the table, although it did good work.' } ] },
  b: { t: '14:05', p: 'Now for the messages. How do you show them?', c: [
    { a: '14 slides with pictures of every screen.', e: 'learn+5 mood-5', r: 'Omar looks at his phone. "Looks good."' },
    { a: 'Mrs Dahl gets the tablet: "Please order a fern." Then you say nothing.', e: 'learn+35 mood+10', f: 'dahl', r: 'She orders. The message comes. She reads: "Your order is ready." "Yes, but where? At the till or in the garden?"' },
    { a: 'Mina clicks through it quickly, and explains.', e: 'learn+10', r: '"Very nice," says Mrs Dahl.' } ] },
  c: { t: '14:20', p: 'Omar: "The care tips are missing! I asked for them in January!"', who: 'Omar', c: [
    { a: '"They\'re at place 9."', e: 'trust-5', r: 'True. He crosses his arms.' },
    { a: '"What happens to you without them?" Omar: "20 calls a day about watering."', e: 'learn+25 trust+10', r: 'Twenty calls! Nobody knew that. Ida writes it down.' },
    { a: '"All right, next sprint."', e: 'trust+5 mood-10', r: 'You\'ve just made a promise that belongs to Ida.' } ] },
  d: { t: '14:40', p: 'What happens with all that?', c: [
    { a: '"Thank you for coming!"', e: '', r: 'Everybody leaves. The notes stay on the table.' },
    { a: 'Ida moves the cards around right there: "Where do I collect it?" to the top, care tips to third place. "Is that right for you?"', e: 'learn+20 trust+15 mood+10', r: 'Rosa: "Now I understand what these meetings are for."' },
    { a: 'You\'ll send a report next week.', e: 'learn+5', r: 'It has four pages.' } ] },
  end: { t: 'Afterwards' }
},
ends: [
  [function (m) { return m.learn >= 70 && m.trust >= 80; }, 'good', 'The order has changed', 'One sentence of Mrs Dahl and 20 calls a day have changed the plan. This is what the hour was for.'],
  [function (m) { return m.trust >= 55; }, 'mixed', 'A nice presentation', 'Everybody was friendly. In four weeks, you\'ll find out what they had really thought.'],
  [function () { return true; }, 'bad', 'Trust lost', 'If somebody notices that you\'re showing something that isn\'t finished, they\'ll doubt the finished things too.']
],
    goals: [
      { t: 'Learned: 70 or more', f: function (s, h) { return (h.over && h.m.learn >= 70); } },
      { t: 'Trust: 80 or more', f: function (s, h) { return (h.over && h.m.trust >= 80); } }
    ],
    hint: 'Say openly what isn\'t finished, let others use it, and change the order in the room.',
    solution: `1
2
2
2`
  });

  DESK.lab('is-it-done', {
    kind: 'board',
    cards: `B1 | Choose the pot size | story | 3 | Done | Mina | text=Tested by Noor on the old tablet. Live in the shop since Tuesday.
B2 | Message "ready" | story | 5 | Done | Lee | text=Works on Lee's laptop. Test follows on Monday.
B3 | Prices in large type | task | 1 | Done | Sam | text=Tested by Lee. Live in the shop. Old tablet: fine.
B4 | Cancel an order | story | 3 | Done | Noor | text=Tested by Mina. Crashes on the old tablet if you press twice.
B5 | Photos load faster | bug | 2 | Done | Mina | text=Tested by Mina herself, everything fine. Live in the shop.
B6 | Opening hours | task | 1 | Done | Lee | text=Tested by Ida on the old tablet. Live in the shop.`,
    columns: 'To do | Doing | Test | Done', can: ['move'],
    goals: [
      { t: 'What doesn\'t meet the definition is no longer under "Done"', f: function (s, h) { return (['B2','B4','B5'].every(i => h.col(i) !== 'Done')); } },
      { t: 'What does meet it stays there', f: function (s, h) { return (['B1','B3','B6'].every(i => h.col(i) === 'Done')); }, keep: true }
    ],
    ask: [
      { q: 'How many points did the team really finish?', options: [['13, only the message is missing', 'The cancellation crashes, and nobody else has looked at the photos.'], ['15, everything\'s under "Done"', 'Read what\'s written on the cards.'], ['5', '3 + 1 + 1. The rest isn\'t lost, it\'s only not finished. Next sprint, 10 points will quickly follow, or a surprise.']], answer: 2 }
    ],
    hint: 'B2 hasn\'t been tested, B4 crashes, B5 was tested only by the person who built it.',
    solution: `move B2 to Test
move B4 to Doing
move B5 to Test`
  });
})();
