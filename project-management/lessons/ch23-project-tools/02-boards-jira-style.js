window.LESSONS.push({
  id: 'boards-jira-style',
  title: 'Boards in the style of Jira',
  summary: 'Issues, epics, sprints and workflows.',
  sections: [
    {
      heading: 'The words',
      html: `
<p><b>Jira</b> is the most widespread tool for agile teams, and its words have spread to other tools:</p>
<div class="tbl"><table><tr><th>Word</th><th>Meaning</th></tr><tr><td><b>Project</b> (or <i>space</i>)</td><td>The container for a team's or product's work, with a short key such as <code>APP</code></td></tr><tr><td><b>Issue</b> (or <i>work item</i>)</td><td>Any entry. Has a number: <code>APP-12</code></td></tr><tr><td><b>Issue type</b></td><td>Epic, story, task, bug, sub-task</td></tr><tr><td><b>Workflow</b></td><td>The states, and which ways lead from one to another</td></tr><tr><td><b>Backlog / sprint</b></td><td>The list, and what's been taken from it for these two weeks</td></tr><tr><td><b>Assignee, reporter</b></td><td>Who does it, who wrote it</td></tr><tr><td><b>Labels, components</b></td><td>For finding things again</td></tr></table></div>
<p>The maker changes names now and then: issues have been called <i>work items</i> in parts of the interface for some time. If something looks different at your company, look for the idea and not for the word.</p>
`
    },
    {
      heading: 'Less is more',
      html: `
<p>In Jira you can configure almost everything: 14 states, 30 compulsory fields, permissions for each move. That's its danger. For every field ask: <i>who reads it and does something different because of it?</i></p>
<p>A good start: <b>four columns, three types, two fields</b> (estimate, epic). Everything else only when somebody's missed it twice.</p>
`
    },
    {
      heading: 'Good entries',
      html: `
<ul><li><b>Title:</b> what'll be different, not "app" or "problem".</li><li><b>For a bug:</b> what did you do, what did you expect, what happened? With a picture.</li><li><b>A link</b> to the epic, so that you know what for.</li><li><b>Close it</b> when it's finished. An open entry that's been done lies to everybody.</li></ul>
`,
      tip: 'Turn off the e-mail notifications except for "I was mentioned" and "assigned to me". Otherwise after two weeks nobody will read them any more, including the important ones.'
    }
  ],
  exercises: [
    {
      id: 'boards-jira-style-1',
      title: 'Epic, story, task or bug?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Epic', 'Story', 'Task', 'Bug'],
      items: [
      { text: 'Customers of all three shops can order', bucket: 'Epic', why: '' },
      { text: 'Pay in the app', bucket: 'Epic', why: '' },
      { text: 'As Ida, I want to see today\'s orders', bucket: 'Story', why: '' },
      { text: 'Renew the certificate by 30 April', bucket: 'Task', why: '' },
      { text: 'Order a new tablet', bucket: 'Task', why: '' },
      { text: 'The price is shown twice', bucket: 'Bug', why: '' }
    ]
    },
    {
      id: 'boards-jira-style-2',
      title: 'A bug report',
      instructions: `<p>Which entry can Mina start with straight away?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Problem with order"', why: 'A little better. A very little.' },
      { text: '"Old tablet in Mill Lane: press \'Cancel\' twice, the app closes. Expected: message \'Cancelled\'. Yesterday 14:10, photo attached"', why: 'Where, what done, what expected, what happened, when.' },
      { text: '"Please call me about the app"', why: 'She\'ll ring, and ask exactly those questions.' },
      { text: '"App doesn\'t work!!!"', why: 'Which one, where, when?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s an epic in Jira?', options: ['A particularly bad bug', 'A large piece of work that several stories belong to', 'A finished sprint', 'A comment'], answer: 1, explain: 'It says what for.' },
    { q: 'What\'s the greatest danger when setting up Jira?', options: ['Too few colours', 'Too many states and compulsory fields that nobody reads', 'Too short a key', 'Too few users'], answer: 1, explain: 'Everything\'s possible, but not everything\'s useful.' },
    { q: 'What belongs in a good bug report?', options: ['Who\'s to blame', 'As many exclamation marks as possible', 'What you did, what you expected, what happened, and where', 'The solution'], answer: 2, explain: 'Then nobody has to ask.' }
  ],
  project:
  {
    id: 'boards-jira-style-p',
    title: 'Set up your own board',
    instructions: `<p>In a tool of your choice (or on a wall):</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Name and columns, at most five', placeholder: '...', rows: 4 }, { label: '2. Which types and which fields? Who reads them?', placeholder: '...', rows: 4 }, { label: '3. The first eight entries, with good titles', placeholder: '...', rows: 4 }, { label: '4. One rule that everybody has to know', placeholder: '...', rows: 4 }],
    checklist: ['No column that nobody needs', 'Somebody else would understand every title', 'At least one entry is finished'],
    model: `<p><b>Garden 2027.</b> Columns: Some day | This month | Doing (at most 2) | Done.</p>
<p><b>Types:</b> task and "ask" (for neighbours, authorities). Field: month. I read it on the first of every month.</p>
<p><b>Entries:</b> sow tomatoes by 20 March; ask Mr Berg about the hedge; repair the tap by the shed; turn the compost ... <b>Done:</b> sharpen the shears.</p>
<p><b>Rule:</b> Anybody in the family may put something under "Some day". Only the person who does it pulls it to "Doing".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
