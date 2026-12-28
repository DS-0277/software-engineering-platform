window.LESSONS.push({
  id: 'ready-and-done',
  title: 'Ready and done',
  summary: 'Using the team\'s agreed rules on real tickets.',
  sections: [
    {
      heading: 'Two gates',
      html: `
<p>In Chapter 8 the team agreed on two lists. Now they're needed every day.</p>
<p><b>Ready</b> (before somebody begins):</p>
<ul><li>We know who needs it and why</li><li>There are examples or conditions for "accepted"</li><li>It's small enough: 5 points at most</li><li>Nothing is missing that we're waiting for</li></ul>
<p><b>Done</b> (before we say "done"):</p>
<ul><li>Works, with tests, pipeline green</li><li>Reviewed by a second person</li><li>Tried with keyboard and large text</li><li>It's live (perhaps behind a switch), and Noor has seen it</li></ul>
`
    },
    {
      heading: '90% done',
      html: `
<p>"90% done" is the most dangerous state. The first 90% take half of the time, and the remaining 10% take the other half. That's why a board only knows done and not done. If something is too large to be done this week, it's cut up.</p>
`,
      tip: 'When you\'re asked how far you are, answer with what\'s <b>left</b>: "The review and trying it with large text. Tomorrow at noon." That can be checked.'
    }
  ],
  exercises: [
    {
      id: 'ready-and-done-1',
      title: 'Which gate stops it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Ready', 'Done'],
      items: [
      { text: 'Nobody knows what the page should show without any plants', bucket: 'Ready', why: 'First ask, then build.' },
      { text: 'Works, but not with the keyboard', bucket: 'Done', why: 'Then it isn\'t finished.' },
      { text: 'The access to the bookkeeper\'s system is missing', bucket: 'Ready', why: 'Somebody would begin and wait.' },
      { text: 'Lies on Jonas\'s computer', bucket: 'Done', why: 'Nobody else has it.' },
      { text: 'It\'s estimated at 21 points', bucket: 'Ready', why: 'Cut it up first.' },
      { text: 'Nobody has looked over it', bucket: 'Done', why: 'Four eyes.' }
    ]
    },
    {
      id: 'ready-and-done-2',
      title: 'An urgent fix',
      instructions: `<p>Payments fail. Jonas has a repair of four lines. "We'll skip the review, this is urgent!"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, the review is on Thursday."', why: 'And until then, nobody can pay?' },
      { text: '"Right, straight in."', why: 'Four lines written in fear. That\'s how the second fault is made.' },
      { text: '"I\'ll look at it now, three minutes, and the pipeline runs meanwhile."', why: 'The rule stays, it just goes fast.' }
    ],
      answer: 2,
      explain: 'In an emergency, the rules get faster, not fewer.'
    }
  ],
  quiz: [
    { q: 'What is the rule "ready" for?', options: ['Nobody begins with something that\'s unclear or too large', 'To have more meetings', 'So that tickets look full'], answer: 0, explain: 'Questions are cheaper before than after.' },
    { q: 'A ticket is "90% done". Where does it belong?', options: ['Under "Done"', 'It\'s not done', 'In a column of its own'], answer: 1, explain: 'The board only knows done and not done.' },
    { q: 'How do you say how far you are?', options: ['"Nearly finished"', 'With a percentage', 'With what\'s left and when it\'ll be done'], answer: 2, explain: 'That can be checked.' }
  ],
  project:
  {
    id: 'ready-and-done-p',
    title: 'Ready and done, for you',
    instructions: `<p>Write both lists for your project, or for something in everyday life (a parcel, a meal for guests, a homework).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Ready: three to five points', placeholder: '...', rows: 4 }, { label: '2. Done: three to five points', placeholder: '...', rows: 4 }, { label: '3. A thing that you began too early. Which point would have stopped it?', placeholder: '...', rows: 4 }, { label: '4. A thing that you called done too early', placeholder: '...', rows: 4 }, { label: '5. What do you do in an emergency?', placeholder: '...', rows: 4 }],
    checklist: ['Every point can be answered with yes or no', 'Fits on a card', 'The lists have already stopped something real'],
    model: `<p><b>Ready:</b> a member has asked for it. An example exists. Not larger than an evening.</p>
<p><b>Done:</b> Tom has tried it out. The tests are green. It's on the page. The instructions are up to date.</p>
<p><b>Too early:</b> the export for the town. Nobody had asked which columns.</p>
<p><b>Called done too early:</b> emails. In the spam folder for two weeks.</p>
<p><b>Emergency:</b> somebody else looks at it by phone. Always.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
