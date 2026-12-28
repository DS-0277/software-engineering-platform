window.LESSONS.push({
  id: 'branches',
  title: 'Branches and small changes',
  summary: 'How work reaches the main branch.',
  sections: [
    {
      heading: 'Two ways to work side by side',
      html: `
<p>Four people change the same project. So that they don't get in each other's way, each works on a <b>branch</b>: a copy with its own history. At the end it's joined with the main branch. That's a <b>merge</b>.</p>
<p>The question is only: <b>how long does a branch live?</b></p>
<ul><li><b>Long branches:</b> three weeks on its own, then everything at once. In the meantime, the others have carried on. That's called merge hell, and it's well earned.</li><li><b>Short branches (trunk-based development):</b> a day, two at most. Small changes that are joined with the main branch again and again. The main branch always works.</li></ul>
<p>The studies by DORA have shown for years: teams with small changes deliver faster <b>and</b> have fewer faults.</p>
`
    },
    {
      heading: 'And if something takes three weeks?',
      html: `
<p>Then you cut it into small pieces that can be merged although nobody sees them yet:</p>
<ol><li>First what's <b>invisible</b>: a new table, a new function that nobody calls</li><li>Then behind a <b>switch</b> (feature flag): it's in the product, but only on for us</li><li>At the end, turn on the switch. If something's wrong, turn it off again.</li></ol>
<p>There's a second reason for small changes: somebody can really <b>read</b> 80 lines. With 1,400 lines, people write "Looks good" (Lesson 18.2).</p>
`
    },
    {
      heading: 'The rules at Little Oak',
      html: `
<ul><li><code>main</code> always works and can go live at any time</li><li>A branch belongs to <b>one</b> ticket and lives two days at most</li><li>Every change needs a green pipeline and one review</li><li>One change, one sentence: "PC-23: Refuse bookings in the past"</li></ul>
`,
      tip: 'Fetch the main branch into yours every morning. Small conflicts with your coffee are better than a large one on Friday evening.'
    }
  ],
  exercises: [
    {
      id: 'branches-1',
      title: 'Three weeks of work, cut into small pieces',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Merge the new table for refunds, nobody uses it yet', 'Merge the calculation of the refund with its tests, nobody calls it yet', 'Merge the button behind a switch that\'s only on for us', 'Rosa and Paul try it out with their own accounts', 'Turn the switch on for everybody', 'Take the switch and the old code out']
    },
    {
      id: 'branches-2',
      title: 'Your branch is nine days old',
      instructions: `<p>The main branch has 41 new changes. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Start again', why: 'Only if it\'s really hopeless.' },
      { text: 'Overwrite main with my version', why: 'And the work of three people is gone.' },
      { text: 'Finish it first, three more days', why: 'Then it\'s 60.' },
      { text: 'Fetch main today, solve the conflicts, and merge what\'s already finished in pieces', why: 'From here on it\'s getting smaller instead of bigger.' }
    ],
      answer: 3,
      explain: 'Conflicts grow with every day. Today is the cheapest day.'
    }
  ],
  quiz: [
    { q: 'How long should a branch live?', options: ['Until everything\'s finished, no matter how long', 'A day or two', 'Exactly one month'], answer: 1, explain: 'Small pieces, joined often.' },
    { q: 'How do you merge something that isn\'t finished yet?', options: ['Invisible at first, or behind a switch', 'Not at all', 'And hope that nobody clicks on it'], answer: 0, explain: 'It\'s in the product, but only you can see it.' },
    { q: 'What must always be true of the main branch?', options: ['It belongs to the boss', 'It\'s updated once a month', 'It works and could go live'], answer: 2, explain: 'That\'s what the pipeline and the reviews are for.' }
  ],
  project:
  {
    id: 'branches-p',
    title: 'Cut it up',
    instructions: `<p>Take something large, from Plant Clinic or your own project, and cut it into changes that can each be merged.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The whole thing in one sentence', placeholder: '...', rows: 4 }, { label: '2. Four to seven pieces, each works and breaks nothing', placeholder: '...', rows: 4 }, { label: '3. Which one is invisible, which is behind a switch?', placeholder: '...', rows: 4 }, { label: '4. When does the switch go away again?', placeholder: '...', rows: 4 }, { label: '5. Which piece could you do today?', placeholder: '...', rows: 4 }],
    checklist: ['After every piece, the product works', 'No piece takes longer than two days', 'The switch has an end date'],
    model: `<p><b>The whole:</b> members can reserve a tool.</p>
<p><b>Pieces:</b> 1. table for reservations. 2. function "is it free on this day?", with tests. 3. page with a calendar, only shows. 4. button, behind a switch. 5. confirmation by email. 6. on for all.</p>
<p><b>Invisible:</b> 1 and 2. <b>Switch:</b> 4 and 5, gone two weeks after the start.</p>
<p><b>Today:</b> piece 1.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
