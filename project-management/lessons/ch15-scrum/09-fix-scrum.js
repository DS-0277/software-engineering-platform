window.LESSONS.push({
  id: 'fix-scrum',
  title: 'Fix-it set: Scrum in name only',
  summary: 'Five teams that do everything and get nothing from it.',
  sections: [
    {
      heading: 'Zombie Scrum',
      html: `
<p>From a distance, everything looks right: a board, a daily, a review, a retro. From close by: no heartbeat. Nobody talks to customers, nothing gets finished, and nothing changes. Some call this <i>zombie Scrum</i>.</p>
<p>Five teams, five boards. In each of them, something essential is missing.</p>
<p>But first the warm-up: what's the real problem?</p>
`,
      tip: 'With a sick team, ask only one question: "When did something last change because of one of your meetings?"'
    }
  ],
  exercises: [
    {
      id: 'fix-scrum-1',
      title: 'Ticket 1: Everything in progress',
      instructions: `<p>Five people, eleven days, nine cards under "Doing", none finished. The goal: "Customers can cancel an order" (cards C2 and C5). Put a limit of 3 on "Doing", and move back to "To do" whatever doesn't help the goal, until the limit holds.</p>`,
      kind: 'board',
      cards: `C1 | Dark colours | story | 2 | Doing | Lee | goal=no
C2 | Button "Cancel" | story | 3 | Doing | Mina | goal=yes
C3 | New logo | task | 1 | Doing | Sam | goal=no
C4 | Statistics for Rosa | story | 5 | Doing | Noor | goal=no
C5 | Shop sees the cancellation | story | 3 | Doing | Mina | goal=yes
C6 | Care tips, part 1 | story | 5 | Doing | Lee | goal=no
C7 | Faster search | story | 3 | Doing | Sam | goal=no
C8 | Clean up texts | task | 1 | Doing | Noor | goal=no
C9 | Photos from Oakford | task | 2 | Doing | Omar | goal=no`,
      columns: 'To do | Doing | Test | Done', can: ['move', 'limit'],
      goals: [
      { t: '"Doing" has a limit of 3 and keeps to it', f: function (s, h) { return (h.limit('Doing') === 3 && h.in('Doing').length <= 3); } },
      { t: 'C2 and C5 are still being worked on, and nothing has been thrown away', f: function (s, h) { return (['C2','C5'].every(i => h.col(i) === 'Doing') && h.limit('Doing') === 3); } }
    ],
      ask: [
      { q: 'Now four people have "nothing to do". What do you say?', options: [['"Take a new card each"', 'Then you\'re back at nine in a week.'], ['"How can you help so that C2 and C5 get finished?"', 'Testing, texts, asking Ida, watching while Mina programmes. The goal belongs to all of you.'], ['"Then you\'ve got the day off"', 'Tempting. But the goal isn\'t reached yet.']], answer: 1 }
    ],
      solution: `limit Doing 3
move C1 to To do
move C3 to To do
move C4 to To do
move C6 to To do
move C7 to To do
move C8 to To do
move C9 to To do`
    },
    {
      id: 'fix-scrum-2',
      title: 'Ticket 2: The full sprint',
      instructions: `<p>The team finished 14, 11 and 13 points in the last sprints. For sprint 5, 29 are planned, "because there's so much to do". Unplan until it fits (at most 13), but keep what the goal needs: <b>"Orders from two shops can be told apart."</b></p>`,
      kind: 'board',
      cards: `D1 | Shop is shown on the order | story | 3 | Backlog | | sprint=; goal=yes
D2 | Shop can be chosen | story | 5 | Backlog | | goal=yes
D3 | List only for my shop | story | 3 | Backlog | | goal=yes
D4 | Statistics | story | 5 | Backlog | | goal=no
D5 | Newsletter | story | 8 | Backlog | | goal=no
D6 | Colour of the heading | task | 1 | Backlog | | goal=no
D7 | Old photos away | task | 2 | Backlog | | goal=no
D8 | Print the order | story | 2 | Backlog | | goal=no`,
      view: 'backlog', columns: 'To do | Doing | Done', sprint: { name: 'Sprint 5', capacity: 13 }, can: ['plan'], extra: ['goal'],
      play: `plan D1, D2, D3, D4, D5, D6, D7, D8`,
      goals: [
      { t: 'At most 13 points', f: function (s, h) { return (h.load <= 13); } },
      { t: 'D1, D2 and D3 stay in the sprint', f: function (s, h) { return (['D1','D2','D3'].every(i => h.planned.includes(i))); }, keep: true }
    ],
      ask: [
      { q: 'Ida: "But then the newsletter is missing!" What do you answer?', options: [['"It\'ll be at the top of the next planning. If it\'s more important than the second shop, then let\'s change the goal now, not on Thursday"', 'Order instead of squeezing.'], ['"Nobody reads newsletters"', 'It isn\'t the team that decides that.'], ['"We\'ll try to squeeze it in"', '8 points on top of 11?']], answer: 0 }
    ],
      solution: `unplan D4, D5
unplan D6, D7, D8`
    },
    {
      id: 'fix-scrum-3',
      title: 'Ticket 3: The shopping-list goal',
      instructions: `<p>Sprint goal of team 3: "Finish E4, E7, E9, fix three bugs and improve performance." Write one that would help the team on Thursday.</p>`,
      kind: 'doc',
      title: 'Sprint goal',
facts: '<b>What is in the sprint</b><ul><li>E4: the photo is loaded in a small size first</li><li>E7: list remembers where you were</li><li>E9: plants are sorted by popularity</li><li>Ida: "People give up because it takes them a minute to find their plant."</li></ul>',
parts: [{ id: 'g', label: 'The goal in one sentence', rows: 2, start: 'Finish E4, E7, E9, fix three bugs and improve performance.', need: [[['customer', 'customers', 'people', 'guests'], 'For whom'], [['find', 'finds'], 'What is different for them'], [{ number: true }, 'You can see whether it was reached'], [{ not: ['e4', 'e7', 'e9'] }, 'No list of tickets'], [{ max: 25 }, 'At most 25 words']] }],
      solution: `g: Customers find their plant in less than 20 seconds.`
    },
    {
      id: 'fix-scrum-4',
      title: 'Ticket 4: The retro without consequences',
      instructions: `<p>For six sprints in a row, the retro notes of team 4 have said: "Communication should be better." Turn it into something that can happen in the next two weeks.</p>`,
      kind: 'doc',
      title: 'Experiment from the retro',
facts: '<b>What you find out when you ask</b><ul><li>Lee and Noor work from home on different days.</li><li>Twice, both of them built the same thing.</li><li>Decisions are made in private messages, and the others don\'t see them.</li></ul>',
parts: [{ id: 'w', label: 'What do we do differently?', rows: 2, start: 'Communication should be better.', need: [[['decision', 'decisions', 'message', 'messages', 'channel', 'board', 'write'], 'It hits what you found out'], [{ not: ['should be better'] }, 'Not a wish'], [{ min: 7 }, 'A whole sentence']] }, { id: 'c', label: 'Who sees to it, and how do we check it after the sprint?', rows: 2, need: [[['lee', 'noor', 'mina', 'sam'], 'A name'], [{ number: true }, 'A number']] }],
      solution: `w: We write every decision into the shared channel on the same day, with one sentence about why.
c: Sam reminds us. After the sprint we count: nothing was built twice (0 instead of 2).`
    },
    {
      id: 'fix-scrum-5',
      title: 'Ticket 5: Done, except for ...',
      instructions: `<p>Team 5 reports 21 points "Done". The cards tell another story. Move what isn't finished to "Test", and add a card "Second person tests every day" (type task) under "To do", so that it doesn't happen again.</p>`,
      kind: 'board',
      cards: `F1 | Choose the shop | story | 5 | Done | Mina | text=Done, except for the test.
F2 | Address of the shop | story | 3 | Done | Lee | text=Tested by Noor, live.
F3 | Print the order | story | 5 | Done | Sam | text=Done, only the printer driver is missing.
F4 | Message by e-mail | story | 8 | Done | Lee | text=Works on my computer.`,
      columns: 'To do | Doing | Test | Done', can: ['move', 'add'],
      goals: [
      { t: 'Only F2 is under "Done"', f: function (s, h) { return (h.in('Done').join() === 'F2'); } },
      { t: 'The others are under "Test"', f: function (s, h) { return (['F1','F3','F4'].every(i => h.col(i) === 'Test')); } },
      { t: 'A new task is under "To do"', f: function (s, h) { return (h.in('To do').some(i => h.card(i).type === 'task' && /test/i.test(h.card(i).title))); } }
    ],
      solution: `move F1 to Test
move F3 to Test
move F4 to Test
add F5 | Second person tests every day | task | - | To do`
    }
  ],
  quiz: [
    { q: 'Nine cards in progress, five people, nothing finished. What helps first?', options: ['More people', 'More pressure', 'Starting less: a limit, and finishing together what serves the goal', 'A longer sprint'], answer: 2, explain: 'Chapter 17 shows why.' },
    { q: 'For six sprints the retro has said "better communication". What\'s missing?', options: ['A better mood', 'A concrete change with a name and a way of checking it', 'More time', 'A new Scrum Master'], answer: 1, explain: 'A wish isn\'t an experiment.' },
    { q: 'What\'s the sign that Scrum is alive?', options: ['All the meetings take place', 'The board is colourful', 'Something regularly changes because the team has learned something', 'The points go up'], answer: 2, explain: 'Inspection without adaptation is pointless.' }
  ],
  project:
  {
    id: 'fix-scrum-p',
    title: 'A check-up for a Scrum team',
    instructions: `<p>Write a check-up with which you can examine a team in 30 minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things that you look at (board, goal, increment ...)', placeholder: '...', rows: 4 }, { label: '2. Three questions that you ask the team', placeholder: '...', rows: 4 }, { label: '3. For each: what would a healthy answer be?', placeholder: '...', rows: 4 }, { label: '4. What would you do first if transparency is missing?', placeholder: '...', rows: 4 }],
    checklist: ['All five tickets would have been noticed', 'I ask about changes, not only about meetings', 'My first step is small and friendly'],
    model: `<p><b>Looking:</b> (1) How many cards are under "Doing", and how many people are there? Healthy: at most as many cards as people. (2) The Sprint Goal: one sentence, visible. (3) I'd like to see and touch what was finished yesterday.</p>
<p><b>Asking:</b> "What have you changed because of the last retro?" (something concrete). "When did a customer last try something out?" (less than three weeks ago). "What happens if somebody says on Wednesday that it won't work?" (they talk to Ida and leave something out.)</p>
<p><b>If transparency is missing:</b> no reproaches. I'd ask everybody to put a dot on every card that isn't really finished yet, and I'd praise the first dot.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
