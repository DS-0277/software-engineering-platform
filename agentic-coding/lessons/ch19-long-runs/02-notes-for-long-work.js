window.LESSONS.push({
  id: 'notes-for-long-work',
  title: 'Notes for long work',
  summary: 'Progress files, commits and self-checks.',
  sections: [
    {
      heading: 'Six hours, four memories',
      html: `
<p>In the course of a long run, the shelf gets full several times. Each time, it's summed up, and something gets lost (Lesson 6.3). After the third time, the agent no longer knows why it decided against the first way at 10:00. So it tries it again.</p>
<p>What helps is what helps people as well: <b>write it down.</b></p>
`,
      examples: [
        { caption: 'progress.md, kept by the agent itself', noRun: true, lang: 'markdown', code: `# Goal: all 34 pages on the new layout
## State: 19 of 34 done (last: honey.js, commit 7c1e)
## Decided
- The old \`box\` becomes \`card\`, never \`panel\` (panel has no edge)
- Pages with a map: leave them, ask at the end (3 so far)
## Tried, doesn't work
- Changing all of them with a script: breaks the pages with tables
## Next: bread.js, cheese.js, flowers.js` }
      ]
    },
    {
      heading: 'The rhythm',
      html: `
<p>After each piece: <b>test, commit, note.</b> Then the next one. Whatever happens, at most one piece is lost. And a new session (or a different agent, or you) can carry on at any time: "Read progress.md and carry on."</p>
<ul><li><b>The notes belong in a file,</b> not in the conversation</li><li><b>"Tried, doesn't work" is the most valuable part.</b> Nobody else will tell the next one</li><li><b>Small steps,</b> each with a commit. That's a chain of save points (Lesson 4.1)</li><li><b>A look back now and then:</b> "Every five pages, check whether the first ones still match the goal"</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'notes-for-long-work-1',
      title: 'The handover note',
      instructions: `<p>Your agent has been working on the text messages for three hours. The shelf is almost full, and you want to carry on tomorrow in a new session. Write the note.</p>`,
      kind: 'doc',
      title: 'progress.md',
facts: '<b>What has happened</b><ul><li>Goal: customers get a text message when their order is ready. Tests green</li><li>Finished: the message text, sending with a test provider (commit a41f)</li><li>Open: opting out, and not after 20:00</li><li>The first provider was dropped: it can\'t send to numbers with a leading zero</li><li>Decided with Mara: at most one message per order</li><li>Next file: <code>src/sms/optout.js</code></li></ul>',
parts: [
  { id: 'goal', label: 'Goal and proof', rows: 2, need: [[['ready', 'message'], 'What it\'s about'], [['test', 'green', 'check'], 'How we see that it\'s finished']] },
  { id: 'state', label: 'State', rows: 2, need: [[['a41f'], 'With the commit'], [['opt', '20:00'], 'What\'s still open']] },
  { id: 'dec', label: 'Decided', rows: 1, need: [[['one', '1'], 'What was agreed with Mara']] },
  { id: 'no', label: 'Tried, doesn\'t work', rows: 2, need: [[['provider'], 'What was tried'], [['zero'], 'And why it doesn\'t work']] },
  { id: 'next', label: 'Next', rows: 1, need: [[['optout.js'], 'The place where it carries on']] }],
      solution: `goal: Customers get a text message when their order is ready. Finished when npm run check is green and one message has arrived with the test provider.
state: The text and sending are finished, commit a41f. Open: opting out, and no messages after 20:00.
dec: At most one message per order (agreed with Mara).
no: The first provider: it can't send to numbers with a leading zero.
next: src/sms/optout.js, first the test.`
    }
  ],
  quiz: [
    { q: 'Why does the progress belong in a file?', options: ['Because the conversation gets summed up and loses details', 'Because files are prettier', 'So that the agent gets practice at writing'], answer: 0, explain: 'A file is still there after the third summary as well.' },
    { q: 'Which part is missed the most when it isn\'t there?', options: ['The date', 'What was tried and doesn\'t work', 'The names of the files'], answer: 1, explain: 'Otherwise the next one tries it again.' },
    { q: 'What\'s the rhythm for long work?', options: ['Do everything, then one large commit', 'Commit once an hour', 'A small piece, test, commit, note, the next piece'], answer: 2, explain: 'Then at most one piece can get lost.' }
  ],
  project:
  {
    id: 'notes-for-long-work-p',
    title: 'Your progress file',
    instructions: `<p>Set up a progress file for your next long piece of work.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The headings', placeholder: '...', rows: 4 }, { label: '2. When does the agent write in it?', placeholder: '...', rows: 4 }, { label: '3. What\'s a "piece", after which there\'s a commit?', placeholder: '...', rows: 4 }, { label: '4. The sentence with which a new session begins', placeholder: '...', rows: 4 }, { label: '5. What happens to the file at the end?', placeholder: '...', rows: 4 }],
    checklist: ['A new session was able to carry on with it without me explaining anything'],
    model: `<p><b>Headings:</b> goal, state, decided, tried, next.</p>
<p><b>When:</b> after each decade of concerts.</p>
<p><b>A piece:</b> one year.</p>
<p><b>Sentence:</b> "Read progress.md. Carry on with 'next'. Same rhythm."</p>
<p><b>At the end:</b> what's lasting moves to AGENTS.md, the rest gets deleted.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
