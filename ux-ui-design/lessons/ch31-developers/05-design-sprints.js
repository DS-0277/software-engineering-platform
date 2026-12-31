window.LESSONS.push({
  id: 'design-sprints',
  title: 'Design in short sprints',
  summary: 'Research and design beside delivery.',
  sections: [
    {
      heading: 'Two boats that sail one behind the other',
      html: `
<p>Theo's team works in <b>sprints</b> of two weeks: at the beginning, it's agreed what gets built, at the end it's finished and is shown. (All about it in the course <b>Project Management</b>.) And Noor? If Noor only starts designing at the beginning of the sprint, Theo waits. If Noor designs everything beforehand, we're back at the wall.</p>
<p>The solution has been well known for years: <b>two tracks side by side.</b> One finds out <b>what</b> is worth building. The other one builds it.</p>
`
    },
    {
      heading: 'The names for it',
      html: `
<p><b>Dual track</b> or <b>continuous discovery</b>: discovering and delivering run side by side, all the time. It's not two teams. <b>The same people</b> do both, only with different shares: Mai 80% discovering, Theo 20%.</p>
`
    },
    {
      heading: 'Noor\'s week in a sprint',
      html: `
<div class="tbl"><table><tr><th>Day</th><th></th></tr><tr><td>Monday</td><td>Planning: what's being built? Questions about it</td></tr><tr><td>Tuesday</td><td>Sketches for the next topic, with Theo</td></tr><tr><td>Wednesday</td><td>Draw the current one: states, words</td></tr><tr><td>Thursday</td><td>Three tests at the pier</td></tr><tr><td>Friday</td><td>Look at what's been built, tidy up the system</td></tr></table></div>
<p>Something always comes in between. <b>So plan only about two thirds.</b></p>
`
    },
    {
      heading: 'What does "ready to build" mean?',
      html: `
<p>Agree on it, in writing. For example: <i>the problem is known. It's been tested with at least three people. States and words are there. Theo has seen it and knows how to do it.</i> (In Scrum, this is often called the <b>Definition of Ready</b>.)</p>
<p>And for "finished": <i>it works with the keyboard, Noor has looked at it, we can measure whether it helps.</i> (<b>Definition of Done</b>.)</p>
`
    },
    {
      heading: 'The greatest danger: sprint tunnel vision',
      html: `
<p>Whoever only ever thinks two weeks ahead builds a hundred good parts that don't make a whole. Hang up the <b>user journey map</b> (Chapter 6), and look once a month: where are we? Does it still belong together?</p>
`,
      tip: 'You may be one sprint ahead, not three. Whoever designs three sprints ahead draws for the wastepaper basket, because everybody will know more by then.'
    }
  ],
  exercises: [
    {
      id: 'design-sprints-1',
      title: 'The next sprint',
      instructions: `<p>Plan sprint 5: only what's ready to be built. The team can do 13 points. Drag the cards, or use "plan".</p>`,
      kind: 'board',
      cards: 'L1 | Show children\'s prices as an example | story | 5 | Backlog | Theo | tested=yes; value=9\nL2 | Voice message in the ferry | story | 8 | Backlog | | tested=no; value=2\nL3 | Storm banner | story | 5 | Backlog | Theo | tested=yes; value=10\nL4 | Contrast of the warning | bug | 1 | Backlog | Theo | tested=yes; value=8\nL5 | New start page, still two directions | story | 8 | Backlog | Noor | tested=no; value=7\nL6 | Test: why do people still call? | spike | 2 | Backlog | Mai | tested=yes; value=7', columns: 'To do | Doing | Done', sprint: { name: 'Sprint 5', capacity: 13 }, can: ['plan', 'order', 'search'], view: 'backlog',
      goals: [
      { t: 'The storm banner is planned, it has the greatest value', f: function (s, h) { return (h.planned.indexOf('L3') >= 0); } },
      { t: 'Nothing untested is planned for building, but something is', f: function (s, h) { return (h.planned.length > 0 && h.planned.indexOf('L2') < 0 && h.planned.indexOf('L5') < 0); } },
      { t: 'A question for the next sprint is being looked into as well', f: function (s, h) { return (h.planned.indexOf('L6') >= 0); } },
      { t: 'The sprint is well filled, but not too full: 11 to 13 points', f: function (s, h) { return (h.load >= 11 && h.load <= 13); } }
    ],
      hint: 'L1 5 + L3 5 + L4 1 + L6 2 = 13.',
      solution: `plan L1, L3, L4, L6`
    },
    {
      id: 'design-sprints-2',
      title: 'Theo\'s finished early and needs work',
      instructions: `<p>Noor's design for the start page isn't tested yet. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take something small that\'s ready: errors, tidying up, or come along to the test on Thursday', why: 'There\'s always something useful.' },
      { text: 'Draw something quickly within the hour', why: 'Quickly drawn, slowly repaired.' },
      { text: 'Let Theo build it already, as a precaution', why: 'Building is the most expensive way to find out that something\'s wrong.' }
    ],
      answer: 0
    },
    {
      id: 'design-sprints-3',
      title: 'Discover or deliver?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Discover', 'Deliver'],
      items: [
      { text: 'Asking five people at the pier why they call', bucket: 'Discover', why: 'What\'s worth it?' },
      { text: 'Building the storm banner with all states', bucket: 'Deliver', why: 'It\'s clear what.' },
      { text: 'Two sketches against each other in a test', bucket: 'Discover', why: 'Which direction?' },
      { text: 'Correcting the contrast', bucket: 'Deliver', why: 'Known, just do it.' },
      { text: 'Looking at the numbers of the last week', bucket: 'Discover', why: 'New questions.' },
      { text: 'Writing the texts for the finished design', bucket: 'Deliver', why: 'For building.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "dual track" mean?', options: ['Two teams compete for the better solution, and the winner\'s version gets built', 'Finding out what\'s worthwhile and building run side by side', 'The page exists for phones and computers'], answer: 1, explain: 'With the same people, in different shares.' },
    { q: 'How far ahead should the design be?', options: ['Finished completely before anybody builds', 'Three to six sprints, so that there\'s always enough of a stock for the developers', 'About one sprint'], answer: 2, explain: 'After that, everybody will know more.' },
    { q: 'An idea fails in the test before it\'s been built. What\'s that?', options: ['A success, because it has saved weeks', 'A failure of the designer', 'A reason to build it anyway, since so many hours of work have already gone into it'], answer: 0, explain: 'That\'s what the discovery track is for.' }
  ],
  project:
  {
    id: 'design-sprints-p',
    title: 'Your two tracks',
    instructions: `<p>Plan three sprints (or three weekends) for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Sprint 1: discover / deliver', placeholder: '...', rows: 4 }, { label: 'Sprint 2: discover / deliver', placeholder: '...', rows: 4 }, { label: 'Sprint 3: discover / deliver', placeholder: '...', rows: 4 }, { label: 'When\'s something "ready to build" for you?', placeholder: '...', rows: 4 }, { label: 'How do you keep an eye on the whole?', placeholder: '...', rows: 4 }],
    checklist: ['At least one idea may be dropped without anybody being sad'],
    model: `<p><b>1:</b> discover: how do they swap today? / deliver: day view. <b>2:</b> discover: does "still outside" sound friendly? / deliver: swapping. <b>3:</b> discover: why does Sam never open the app? / deliver: reminder.</p>
<p><b>Ready:</b> two housemates have tried it, all states are written down.</p>
<p><b>The whole:</b> the journey map hangs on the fridge.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
