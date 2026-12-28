window.LESSONS.push({
  id: 'where-requirements-live',
  title: 'Choosing where requirements live',
  summary: 'Tickets, documents, wikis, or files in Git.',
  sections: [
    {
      heading: 'Four kinds of homes',
      html: `
<div class="tbl"><table><tr><th>Home</th><th>Good at</th><th>Bad at</th></tr><tr><td>Tickets (Jira, Azure Boards, GitHub Issues, Linear)</td><td>Work: who, when, how far</td><td>Showing the whole picture</td></tr><tr><td>Document (Word, Google Docs)</td><td>Reading and signing with clients</td><td>Versions, and links to the work</td></tr><tr><td>Wiki (Confluence, Notion)</td><td>Knowledge that many people look up</td><td>Getting out of date without anybody noticing</td></tr><tr><td>Text files in Git (Markdown)</td><td>Changing together with the code, history</td><td>People who don't use Git</td></tr></table></div>
<p>For products that need proof there are special tools, such as IBM DOORS, Jama or Polarion.</p>
<p>The most expensive answer is <b>"everywhere"</b>. If the same rule stands in the ticket, the wiki and the document, it says something different in each one by summer.</p>
`
    },
    {
      heading: 'One place for the truth',
      html: `
<p>Whatever you choose, agree on three things:</p>
<ol><li><b>What stands only here?</b> "Rules live on the page. Tickets link to them and don't copy them."</li><li><b>Who looks after it?</b> A name, not "everybody".</li><li><b>How does somebody notice that something has changed?</b> A list of changes, or a message.</li></ol>
<p>A page with rules and a list of tickets sounds simple. That's what's good about it.</p>
`,
      tip: 'Write the date of the last check under every page. A page without a date is believed too long.'
    }
  ],
  exercises: [
    {
      id: 'where-requirements-live-1',
      title: 'Three versions of the truth',
      instructions: `<p>Three places tell three different prices for a late visit. Which one do you correct?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask Rosa what\'s right, keep it in one place, and turn the other two into links', why: 'So there\'s only one that can be wrong.' },
      { text: 'The one that people read most', why: 'And the other two?' },
      { text: 'The oldest, that\'s the original', why: 'It may be outdated.' },
      { text: 'All three', why: 'Then in three months they\'ll differ again.' }
    ],
      answer: 0,
      explain: 'Copies grow apart. Links can\'t.'
    },
    {
      id: 'where-requirements-live-2',
      title: 'Where does it belong?',
      instructions: `<p>Little Oak has chosen "one page and tickets".</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Page', 'Ticket'],
      items: [
      { text: 'Cancelling is free, 24 hours or more before', bucket: 'Page', why: 'A rule that stays.' },
      { text: 'Priya builds cancelling, until Thursday', bucket: 'Ticket', why: 'Work with a name and a date.' },
      { text: 'List of what isn\'t part of the first version', bucket: 'Page', why: 'The whole picture.' },
      { text: 'The label prints upside down', bucket: 'Ticket', why: 'Something to do.' },
      { text: 'What "answered" means for a photo', bucket: 'Page', why: 'A word that everybody uses.' },
      { text: 'Try out how the printer behaves with long names', bucket: 'Ticket', why: 'A task with an end.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the greatest danger with requirements in several places?', options: ['They need too much storage', 'They grow apart until nobody knows which one is right', 'Too many people read them'], answer: 1, explain: 'One place, and links from everywhere else.' },
    { q: 'When are Markdown files in Git a good home?', options: ['When everybody who has to read them uses Git, and they should change together with the code', 'When the client is a plant shop', 'Never'], answer: 0, explain: 'Then the history comes for free.' },
    { q: 'What do tickets do badly?', options: ['Showing who does what', 'Showing how far something is', 'Showing the whole picture'], answer: 2, explain: '80 tickets don\'t make a readable description.' }
  ],
  project:
  {
    id: 'where-requirements-live-p',
    title: 'Your stack sheet: requirements',
    instructions: `<p>Fill in the line "Analysis: requirements".</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where do rules live, and where does the work live?', placeholder: '...', rows: 4 }, { label: '2. Because ..., and we give up ...', placeholder: '...', rows: 4 }, { label: '3. Who looks after it?', placeholder: '...', rows: 4 }, { label: '4. How do you notice that something has changed?', placeholder: '...', rows: 4 }],
    checklist: ['Everything has exactly one place', 'The client can read it', 'There\'s a name on it'],
    model: `<p><b>Rules:</b> one shared page, with numbers. <b>Work:</b> tickets in the tool in which the code also lives.</p>
<p><b>Because</b> Rosa reads the page and nobody has to look in two tools for the work. We give up the direct link between the text and the code.</p>
<p><b>Looks after it:</b> Noor. On the first Monday of the month, half an hour.</p>
<p><b>Changes:</b> the list at the top of the page: date, what, why.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
