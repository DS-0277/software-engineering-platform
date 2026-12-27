window.LESSONS.push({
  id: 'choosing-a-tool',
  title: 'Choosing a tool',
  summary: 'Process first, tool second.',
  sections: [
    {
      heading: 'The tool isn\'t the problem',
      html: `
<p>"We need a better tool" is often the answer to a question that nobody asked. If nobody knows who decides on the order, then no software will know it either. A tool makes a good process quicker, and a bad one quicker too.</p>
<p>So the order is: <b>What do we need to be able to see? Who does what with it, and when?</b> Only then: which tool can do that with the least effort?</p>
`
    },
    {
      heading: 'The families',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Examples</th><th>Good at</th><th>Weak at</th></tr><tr><td><b>Board</b></td><td>Jira, Trello, Azure Boards, GitHub Projects</td><td>Flow, sprints, many small tasks</td><td>Dates that depend on one another</td></tr><tr><td><b>Planner</b></td><td>Microsoft Project, Primavera P6, Smartsheet</td><td>Links, critical path, resources</td><td>Work that changes every day</td></tr><tr><td><b>Work platform</b></td><td>Asana, monday.com, ClickUp</td><td>A bit of everything, pleasant for non-technical teams</td><td>In depth, none of it</td></tr><tr><td><b>Spreadsheet</b></td><td>Excel, Google Sheets</td><td>Everybody has it, everybody can use it</td><td>Several people, history, reminders</td></tr><tr><td><b>Wiki</b></td><td>Confluence, Notion</td><td>Knowledge, decisions, minutes</td><td>Tasks with a date</td></tr><tr><td><b>Wall</b></td><td>Paper, sticky notes</td><td>Seeing it all together, talking about it</td><td>Anyone who isn't in the room</td></tr></table></div>
<p>Names, prices and functions change every few months. The questions don't.</p>
`
    },
    {
      heading: 'Seven questions before you buy',
      html: `
<ol><li>Which three things do we have to see every day?</li><li>Who has to be able to use it who isn't technical?</li><li>What's it supposed to be connected to?</li><li>Where are the data stored, and is that allowed?</li><li>What does it cost for everybody, in two years?</li><li>How do we get our data out again?</li><li>Who looks after it?</li></ol>
<p>Then try it out for two weeks with a <i>real</i> small project. Not with "Test 1, Test 2".</p>
`,
      tip: 'The best tool is the one that\'s open on a Tuesday at eleven. If people keep their real list on a scrap of paper beside it, then the scrap of paper has won.'
    }
  ],
  exercises: [
    {
      id: 'choosing-a-tool-1',
      title: 'Tool number four',
      instructions: `<p>The team uses a board, a spreadsheet, a chat and a wiki. Lee: "I've found something that can do it all!" What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Good, let\'s introduce it on Monday."', why: 'In June you\'ll have five half-filled ones.' },
      { text: '"What does it cost?"', why: 'That\'s question 5.' },
      { text: '"What\'s going wrong at the moment that it would fix? And which two would we switch off for it?"', why: 'Otherwise it\'ll be number five.' },
      { text: '"Can it do dark mode?"', why: 'Kind of important. But no.' }
    ],
      answer: 2
    },
    {
      id: 'choosing-a-tool-2',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Board', 'Planner', 'Wiki'],
      items: [
      { text: 'What Mina\'s working on today', bucket: 'Board', why: '' },
      { text: 'Three cards are waiting for the test', bucket: 'Board', why: '' },
      { text: 'If the frame\'s late by a week, what gets later?', bucket: 'Planner', why: '' },
      { text: 'Lee\'s booked for two sites in week 14', bucket: 'Planner', why: '' },
      { text: 'Why we decided on oak', bucket: 'Wiki', why: '' },
      { text: 'How to set up the tablet', bucket: 'Wiki', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What comes first when choosing a tool?', options: ['The price', 'What others use', 'The question of what you have to see and do with it', 'The number of functions'], answer: 2, explain: 'Process first, tool second.' },
    { q: 'You\'ve got many tasks that depend on one another, with fixed dates. What fits best?', options: ['A wiki', 'A planner with links and a critical path', 'A chat', 'A board'], answer: 1, explain: 'Boards show flow, planners show dependencies.' },
    { q: 'How do you test a tool?', options: ['With made-up tasks', 'For two weeks with a real small project', 'By watching a video', 'You ask the salesperson'], answer: 1, explain: 'Only then do you notice what\'s annoying.' }
  ],
  project:
  {
    id: 'choosing-a-tool-p',
    title: 'Your tools',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which tools do you use for your tasks? Count honestly, including paper and the inbox', placeholder: '...', rows: 4 }, { label: '2. Which three things do you have to see every day?', placeholder: '...', rows: 4 }, { label: '3. Which one could you switch off?', placeholder: '...', rows: 4 }, { label: '4. How do you get your data out of the most important one?', placeholder: '...', rows: 4 }],
    checklist: ['I counted at least three', 'One\'s going', 'I tried out the export'],
    model: `<p><b>Tools:</b> calendar, sticky notes, notebook, starred e-mails, a list in the phone, a list on the fridge. Six.</p>
<p><b>Every day:</b> what's today, what am I waiting for, what must I not forget before Friday.</p>
<p><b>Switch off:</b> starred e-mails (there are 212). The list in the phone and the notebook become one.</p>
<p><b>Export:</b> the list can be saved as text. Tried it, 40 seconds. Good to know.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
