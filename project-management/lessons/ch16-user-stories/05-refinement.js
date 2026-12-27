window.LESSONS.push({
  id: 'refinement',
  title: 'Refinement',
  summary: 'Keeping the next items ready.',
  sections: [
    {
      heading: 'Tidying up along the way',
      html: `
<p><b>Refinement</b> means that you look at the items at the top of the backlog together, before they come into a sprint: clarify, split, estimate, delete. In the Scrum Guide, it isn't an event but an ongoing activity. Many teams meet for an hour a week.</p>
<p>You should prepare as much as is needed for <b>one to two sprints</b>. Not more: what's in tenth place will probably look different by the time it's its turn.</p>
`
    },
    {
      heading: 'Ready enough?',
      html: `
<p>Some teams have a <b>Definition of Ready</b>: a few questions that a story should pass before it's planned.</p>
<ul><li>Do we know for whom and why?</li><li>Are there examples (acceptance criteria)?</li><li>Is it small enough for a few days?</li><li>Is nothing missing that we have to wait for?</li></ul>
<p>It's a help, not a gate. If it turns into "We won't begin before everything's written down", then you've brought back the old handover, only in small pieces.</p>
`,
      tip: '"No" is a kind thing if it comes early. An item that has been in place 87 for two years is a no that nobody has dared to say.'
    }
  ],
  exercises: [
    {
      id: 'refinement-1',
      title: 'Refining for hours',
      instructions: `<p>Refinement has been taking three hours a week, and everybody is yawning. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only the Product Owner refines.', why: 'Then the questions come in planning.' },
      { text: 'Drop it.', why: 'Then planning takes three hours.' },
      { text: 'Longer breaks.', why: 'You\'re treating the yawning.' },
      { text: 'Only look at the next six to eight items, and have one or two people prepare each. An hour is enough.', why: 'You were refining things that won\'t come for half a year.' }
    ],
      answer: 3
    },
    {
      id: 'refinement-2',
      title: 'Ready for the next sprint?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Ready', 'Not yet'],
      items: [
      { text: 'Cancel an order: three examples, 3 points, nobody else needed', bucket: 'Ready', why: '' },
      { text: 'Price for size L wrong: can be repeated, photo attached', bucket: 'Ready', why: '' },
      { text: 'Choose the shop: two shops, criteria clear, 5 points', bucket: 'Ready', why: '' },
      { text: 'Statistics: "Rosa wants numbers"', bucket: 'Not yet', why: '' },
      { text: 'Pay in the app: contract with the bank is missing', bucket: 'Not yet', why: '' },
      { text: 'Everything should be faster', bucket: 'Not yet', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How far ahead should you refine a backlog?', options: ['Completely, right to the end', 'For about one to two sprints', 'Only on the day of planning', 'A year'], answer: 1, explain: 'What comes much later changes anyway.' },
    { q: 'What\'s a Definition of Ready good for?', options: ['As a gate that nothing gets through without a signature', 'As a short check whether a story is clear and small enough', 'It replaces the Definition of Done', 'It\'s an obligation in Scrum'], answer: 1, explain: 'A help. If it becomes a gate, it slows you down.' },
    { q: 'An item has been in the backlog for two years, untouched. What do you do?', options: ['Move it to the top, it\'s been waiting long enough', 'Delete it. If it\'s important, it comes back', 'Estimate it', 'Leave it, it doesn\'t hurt anybody'], answer: 1, explain: 'It does: every look through the list costs time.' }
  ],
  project:
  {
    id: 'refinement-p',
    title: 'Tidy a list',
    instructions: `<p>Take a real list (tasks, wishes, open tabs, bookmarks) and refine it for 20 minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many items before and after?', placeholder: '...', rows: 4 }, { label: '2. What did you delete, and how did that feel?', placeholder: '...', rows: 4 }, { label: '3. The top three: are they ready enough to begin tomorrow?', placeholder: '...', rows: 4 }, { label: '4. When will you tidy up next?', placeholder: '...', rows: 4 }],
    checklist: ['At least a quarter is gone', 'The top three have a clear first step', 'There\'s a fixed date for the next time'],
    model: `<p><b>Before:</b> 41 open tabs. <b>After:</b> 9.</p>
<p><b>Deleted:</b> 12 articles that I "wanted to read", three pairs of shoes, and a recipe that I've had open since summer. Felt strange for a minute, and then like an open window.</p>
<p><b>Top three:</b> book the train (begin: search for Friday), form for the school (begin: find the number), article on Kanban (needed for Chapter 17).</p>
<p><b>Next:</b> Fridays at 17:00, five minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
