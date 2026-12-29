window.LESSONS.push({
  id: 'will-it-trigger',
  title: 'Will it be found?',
  summary: 'Descriptions that trigger at the right moment.',
  sections: [
    {
      heading: 'The label on the drawer',
      html: `
<p>The best skill is worthless if nobody opens it. The agent decides <b>by the description alone</b> whether it fits. It doesn't know the contents at that moment.</p>
<p>Two things can go wrong. It <b>doesn't trigger</b>: you say "Greta's joining with fish", and it builds the page freehand. Or it triggers <b>too often</b>: you ask "Which stalls are there?", and it starts adding one.</p>
`
    },
    {
      heading: 'How to write the label',
      html: `
<ul><li><b>What it does, and when.</b> "Use it when ..."</li><li><b>The words that people really use.</b> "new stallholder", "joins us", "stall page"</li><li><b>The most important first.</b> Long descriptions get cut off (in Claude Code, at 1,536 characters)</li><li><b>Say what it isn't for,</b> if there's a neighbour: "Not for changing prices, see <code>update-prices</code>"</li><li><b>If it's dangerous:</b> don't let it trigger by itself at all. In Claude Code, <code>disable-model-invocation: true</code> means: only you start it. Good for a release or for sending mails</li></ul>
`,
      tip: 'Test it with sentences, not with a feeling. Write down five that should trigger and five that shouldn\'t, and try them in new sessions. If one is wrong, change the label, not the contents.'
    }
  ],
  exercises: [
    {
      id: 'will-it-trigger-1',
      title: 'Trigger or not?',
      instructions: `<p>Description: "Adds a new stall to Market Day, with photo, products and test. Use it when a new stallholder joins."</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Should trigger', 'Shouldn\'t'],
      items: [
      { text: '"Greta\'s joining us with fish on Saturday"', bucket: 'Should trigger', why: 'The words "stall" and "add" don\'t even appear' },
      { text: '"We need a page for the new flower stand"', bucket: 'Should trigger', why: 'Stand, stall: the same thing' },
      { text: '"Which stalls have the most orders?"', bucket: 'Shouldn\'t', why: 'Only a question' },
      { text: '"Tomas has a new price for goat\'s cheese"', bucket: 'Shouldn\'t', why: 'An existing stall' },
      { text: '"Set up everything for Ivo\'s coffee cart"', bucket: 'Should trigger', why: '"Everything" means all the steps' }
    ]
    }
  ],
  quiz: [
    { q: 'How does the agent decide whether to open a skill?', options: ['It reads all the skills completely', 'By name and description', 'At random'], answer: 1, explain: 'The contents come only afterwards.' },
    { q: 'Your skill sends an email to 200 people. How should it be started?', options: ['By itself, when it fits', 'Every morning', 'Only by you, expressly'], answer: 2, explain: '<code>disable-model-invocation: true</code>.' },
    { q: 'The skill triggers at the wrong moments. What do you change first?', options: ['The description', 'The contents', 'The model'], answer: 0, explain: 'The label opens the drawer, not what\'s in it.' }
  ],
  project:
  {
    id: 'will-it-trigger-p',
    title: 'Test your label',
    instructions: `<p>Test the description of your skill.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five sentences that should trigger', placeholder: '...', rows: 4 }, { label: '2. Five that shouldn\'t', placeholder: '...', rows: 4 }, { label: '3. Results: how many were right?', placeholder: '...', rows: 4 }, { label: '4. What did you change in the description?', placeholder: '...', rows: 4 }, { label: '5. Should it be allowed to start by itself at all?', placeholder: '...', rows: 4 }],
    checklist: ['The sentences sound like real people', 'I tested in new sessions'],
    model: `<p><b>Should:</b> "We're singing at the Christmas market on the 12th", "New date!", "Please put the spring concert online" ...</p>
<p><b>Shouldn't:</b> "When's the next concert?", "The spring concert is cancelled" ...</p>
<p><b>Results:</b> 8 of 10. "New date!" didn't trigger, "cancelled" did.</p>
<p><b>Changed:</b> "...when a performance or date is announced. Not for changes or cancellations."</p>
<p><b>By itself:</b> yes, it only writes on a branch.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
