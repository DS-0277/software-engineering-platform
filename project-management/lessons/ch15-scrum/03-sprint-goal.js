window.LESSONS.push({
  id: 'sprint-goal',
  title: 'The sprint and its goal',
  summary: 'A fixed length and one clear purpose.',
  sections: [
    {
      heading: 'Why always the same length?',
      html: `
<p>A <b>sprint</b> is a fixed length of a month or less, and it's always the same. When one ends, the next begins straight away. It isn't extended, not even by a day, when something isn't finished.</p>
<p>This sounds stubborn, but it has good reasons. The rhythm gives calm: everybody knows when there'll be something to see. It makes planning easier: after five equal sprints, you know what fits in. And it brings the uncomfortable truth to light on the last day, instead of "We only need another two days".</p>
`
    },
    {
      heading: 'The Sprint Goal',
      html: `
<p>Every sprint has <b>one</b> goal, in one sentence. It says <b>why</b> this sprint is worth it. The tasks may change on the way, the goal stays.</p>
<p>> Bad: "Finish A4, A7, A9, A12 and three bugs." > Good: "Customers on Mill Lane know when their order is ready."</p>
<p>With the second sentence, the team can decide on Thursday to leave out A9, because the goal is reached without it. With the first, it can only tick off.</p>
<p>A good goal is <b>reachable in one sprint</b>, it says <b>what's different for whom</b>, and you can see at the end <b>whether</b> it was reached.</p>
`
    },
    {
      heading: 'What may change in the sprint?',
      html: `
<ul><li>Nothing that endangers the goal.</li><li>Quality isn't lowered.</li><li>The scope may be <b>renegotiated</b> with the Product Owner when more is known.</li><li>The backlog goes on being refined, for the next sprints.</li></ul>
<p>And a sprint can be <b>cancelled</b>: if the goal has become pointless, for example because the shop closes. Only the Product Owner may do that. It's rare.</p>
`,
      tip: 'Read out the goal in every Daily Scrum. If nobody can recite it after three days, it\'s either too long, or it isn\'t a goal.'
    }
  ],
  exercises: [
    {
      id: 'sprint-goal-1',
      title: 'Two days are missing',
      instructions: `<p>It's the last day, and the messages need two more days. Everybody says: "Then let's extend the sprint until Tuesday." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We say that it\'s finished."', why: 'And the customers notice on Monday.' },
      { text: '"All right, just this once."', why: 'And next time as well. In half a year, nobody knows how long a sprint is.' },
      { text: '"The sprint ends today. We show what works, and the rest goes back into the backlog. Then we look at why."', why: 'The rhythm stays, and the truth comes out.' },
      { text: '"Then we work through the weekend."', why: 'Then you\'ve learned nothing about how much fits in.' }
    ],
      answer: 2
    },
    {
      id: 'sprint-goal-2',
      title: 'Allowed in the middle of a sprint?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Allowed', 'Not allowed'],
      items: [
      { text: 'Leave out a story, because the goal is reached without it', bucket: 'Allowed', why: '' },
      { text: 'Add a task that nobody had thought of', bucket: 'Allowed', why: '' },
      { text: 'Talk about the next sprint\'s stories', bucket: 'Allowed', why: '' },
      { text: 'Swap the goal for another one because Rosa has a new idea', bucket: 'Not allowed', why: '' },
      { text: 'Skip the tests so that everything is finished', bucket: 'Not allowed', why: '' },
      { text: 'Extend by two days', bucket: 'Not allowed', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'On the last day of the sprint, a story isn\'t finished. What happens?', options: ['The sprint is extended', 'The sprint ends, and the story goes back into the backlog', 'It counts as finished', 'The team works at the weekend'], answer: 1, explain: 'The length is fixed.' },
    { q: 'Which is the best Sprint Goal?', options: ['"Finish 21 points"', '"Tickets 4, 7 and 9"', '"Customers can cancel an order themselves"', '"Improve the app"'], answer: 2, explain: 'What\'s different for whom, and you can see whether it was reached.' },
    { q: 'Who may cancel a sprint?', options: ['The Scrum Master', 'Any Developer', 'The Product Owner', 'The sponsor'], answer: 2, explain: 'When the goal no longer makes sense.' }
  ],
  project:
  {
    id: 'sprint-goal-p',
    title: 'A goal for two weeks',
    instructions: `<p>Set yourself a goal for the next two weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your to-do list as it is now', placeholder: '...', rows: 4 }, { label: '2. The one thing that would be different for somebody at the end. In one sentence', placeholder: '...', rows: 4 }, { label: '3. What on the list helps with that, and what doesn\'t?', placeholder: '...', rows: 4 }, { label: '4. If you only manage half: what do you leave out, and the goal still holds?', placeholder: '...', rows: 4 }],
    checklist: ['The goal contains no "and"', 'It says what\'s different for whom', 'I could leave out something without giving up the goal'],
    model: `<p><b>List:</b> sort photos, buy frames, call aunt, hooks, scanner, print, choose wall, dust.</p>
<p><b>Goal:</b> When my grandmother comes on the 14th, she sees her parents hanging in the hall.</p>
<p><b>Helps:</b> choose three photos, print, frames, hooks. <b>Doesn't:</b> the scanner, sorting all 900 photos.</p>
<p><b>Half:</b> one photo in one frame instead of three. The goal holds.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
