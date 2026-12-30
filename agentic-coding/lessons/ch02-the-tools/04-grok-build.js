window.LESSONS.push({
  id: 'grok-build',
  title: 'Grok Build, formerly Cursor',
  summary: 'An editor built around agents, with a new name since November 2026.',
  sections: [
    {
      heading: 'What it is',
      html: `
<p><b>Cursor</b> was the best-known editor with AI built in: a relative of VS Code in which suggestions, chat and agents came as one. In August 2026, SpaceX completed its purchase of the company, and on <b>30 November 2026</b> Cursor was renamed <b>Grok Build</b>.</p>
<p>So when you read "Cursor" in an older article, job advert or course, think of this tool. The names changed in several places: the terminal tool is called <code>grok</code>, and in pull requests you now write <code>@Build</code> instead of <code>@Cursor</code>.</p>
`
    },
    {
      heading: 'What sets it apart',
      html: `
<ul><li><b>Reading and changing in one window.</b> You see the file, the change and the page side by side</li><li><b>Four modes</b> with Shift+Tab: Agent, Plan, Ask and Debug. In plan mode, only Markdown files may be changed until you approve</li><li><b>Models from several makers.</b> You can choose per task</li><li><b>Reads what others read:</b> <code>AGENTS.md</code> and <code>CLAUDE.md</code>, its own <code>.grok/rules/</code>, and for the time being the old <code>.cursor/rules/</code></li></ul>
`
    },
    {
      heading: 'What a new name teaches',
      html: `
<p>Between spring and December 2026, one tool was renamed, one was bought, one was replaced and one was shut down. That will go on. Three things protect you:</p>
<ol><li>Your rules are in a file that several tools can read</li><li>Your checks run without any agent: <code>npm run check</code></li><li>You know the way of working, not only the buttons</li></ol>
`,
      tip: 'If a script or workflow of yours mentions a tool\'s old name (<code>cursor-agent</code>, <code>@Cursor</code>), look for it now. Such names are often kept alive for some months and then switched off quietly.'
    }
  ],
  exercises: [
    {
      id: 'grok-build-1',
      title: 'Your team\'s rules are all in .cursor/rules/',
      instructions: `<p>The tool has a new name. The old folder still works. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change to another tool right away', why: 'A new name alone isn\'t a reason. Your needs are (Lesson 2.7).' },
      { text: 'Nothing, it works', why: 'It does, until it doesn\'t. And no other tool in the team is sure to read all of it.' },
      { text: 'Rewrite everything at once for all the tools', why: 'Five copies, and in a month five different versions.' },
      { text: 'Move the general rules to AGENTS.md, keep only the special ones in the tool\'s own folder', why: 'One source that nearly everybody reads, and little that belongs to one tool.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is Grok Build?', options: ['A new tool without a history', 'The renamed Cursor, since 30 November 2026', 'A test program'], answer: 1, explain: 'Older articles still say Cursor.' },
    { q: 'What may Grok Build change in plan mode before you approve?', options: ['Only Markdown files', 'Everything', 'Only the tests'], answer: 0, explain: 'So the plan itself can be written down, and the code stays as it is.' },
    { q: 'What protects you best when a tool disappears?', options: ['Knowing all its buttons and shortcuts, because the next one will be similar', 'A long contract', 'Rules and checks in neutral files that work without it'], answer: 2, explain: 'The way of working moves with you.' }
  ],
  project:
  {
    id: 'grok-build-p',
    title: 'How tied am I?',
    instructions: `<p>Take one tool that you use a lot, for code or for something else.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tool, and what of mine is inside it', placeholder: '...', rows: 4 }, { label: '2. What would still work tomorrow if it were gone?', placeholder: '...', rows: 4 }, { label: '3. What would be lost or stuck?', placeholder: '...', rows: 4 }, { label: '4. The one thing I\'ll move to a neutral place this week', placeholder: '...', rows: 4 }],
    checklist: ['I looked for the export, I didn\'t just suppose there is one', 'The neutral place can be opened with another program'],
    model: `<p><b>Tool:</b> the notes program on my phone. 900 notes.</p>
<p><b>Would still work:</b> nothing.</p>
<p><b>Stuck:</b> all 900. The export makes one PDF per note.</p>
<p><b>This week:</b> the 12 notes I really need go into a folder as plain text files.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
