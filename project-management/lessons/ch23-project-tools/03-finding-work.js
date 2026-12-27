window.LESSONS.push({
  id: 'finding-work',
  title: 'Finding work',
  summary: 'Filters and JQL-style queries.',
  sections: [
    {
      heading: 'Asking the board',
      html: `
<p>With 40 cards, you can look. With 4,000, you have to be able to ask. Jira has its own small language for this, <b>JQL</b> (<i>Jira Query Language</i>). It reads almost like English:</p>
<p>> <code>type = Bug AND status != Done ORDER BY priority DESC</code></p>
<p><b>field, operator, value</b>, connected by <code>AND</code>, <code>OR</code>, <code>NOT</code>. Our board understands the most important part of it. The field names are a bit simpler here: <code>who</code> instead of <code>assignee</code>, <code>points</code> instead of <code>"Story Points"</code>.</p>
<div class="tbl"><table><tr><th>Operator</th><th>Example</th><th>Finds</th></tr><tr><td><code>=</code> <code>!=</code></td><td><code>who = Mina</code></td><td>exactly equal, not equal</td></tr><tr><td><code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code></td><td><code>points &gt; 3</code></td><td>larger, smaller</td></tr><tr><td><code>~</code></td><td><code>title ~ order</code></td><td>contains the word</td></tr><tr><td><code>IN</code></td><td><code>status IN (Doing, Test)</code></td><td>one of several</td></tr><tr><td><code>IS EMPTY</code></td><td><code>who IS EMPTY</code></td><td>nobody's down for it</td></tr><tr><td><code>ORDER BY</code></td><td><code>ORDER BY points DESC</code></td><td>sorted, largest first</td></tr></table></div>
<p>A value with a space needs quotation marks: <code>status = "To do"</code>.</p>
`
    },
    {
      heading: 'In real life',
      html: `
<p>In Jira there are functions such as <code>currentUser()</code>, <code>openSprints()</code>, and times such as <code>updated &lt;= -7d</code> (not touched for seven days). Three filters worth saving:</p>
<ul><li><code>assignee = currentUser() AND statusCategory != Done ORDER BY priority DESC</code>: my list.</li><li><code>sprint IN openSprints() AND status = "In Progress" AND updated &lt;= -3d</code>: stuck.</li><li><code>type = Bug AND created &gt;= -7d</code>: new this week.</li></ul>
<p>A saved filter can feed a board, a dashboard or an e-mail on Monday morning.</p>
`,
      tip: 'A classic trap: <code>AND</code> binds more tightly than <code>OR</code>. <code>type = bug OR type = task AND who = Lee</code> finds <b>all</b> bugs and Lee\'s tasks. If you mean something else, use brackets.'
    }
  ],
  exercises: [
    {
      id: 'finding-work-1',
      title: 'The brackets',
      instructions: `<p>You want all bugs and all tasks that belong to Lee. Which search is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'type = bug AND type = task AND who = Lee', why: 'Nothing can be both at the same time.' },
      { text: 'who = Lee OR bug OR task', why: 'It doesn\'t know what "bug" is without a field.' },
      { text: 'type = bug OR type = task AND who = Lee', why: 'Finds everybody\'s bugs.' },
      { text: '(type = bug OR type = task) AND who = Lee', why: 'Or shorter: <code>type IN (bug, task) AND who = Lee</code>.' }
    ],
      answer: 3
    },
    {
      id: 'finding-work-2',
      title: 'What does it find?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Needs help today', 'For planning', 'For looking back'],
      items: [
      { text: 'status = Doing AND age > 7', bucket: 'Needs help today', why: '' },
      { text: 'status = Test AND who IS EMPTY', bucket: 'Needs help today', why: '' },
      { text: 'type = story AND points IS EMPTY', bucket: 'For planning', why: '' },
      { text: 'status = "To do" ORDER BY points', bucket: 'For planning', why: '' },
      { text: 'status = Done AND age <= 3', bucket: 'For looking back', why: '' },
      { text: 'type = bug AND status = Done', bucket: 'For looking back', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>status IN (Doing, Test) AND age &gt; 5</code> find?', options: ['Everything older than five days', 'Everything in Doing or Test that\'s older than five days', 'Five cards in Doing', 'Finished cards'], answer: 1, explain: 'Cards that need help.' },
    { q: 'How do you find entries that nobody\'s down for?', options: ['<code>who = nobody</code>', '<code>who = 0</code>', '<code>who IS EMPTY</code>', '<code>NOT who</code>'], answer: 2, explain: 'In Jira: <code>assignee IS EMPTY</code>.' },
    { q: 'What has to be said with quotation marks?', options: ['Numbers', 'Values with a space, such as "To do"', 'Field names, always', 'Everything'], answer: 1, explain: 'Otherwise the search takes the second word for something else.' }
  ],
  project:
  {
    id: 'finding-work-p',
    title: 'Three filters for you',
    instructions: `<p>Think up three searches for your work or your mailbox.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you want to know every morning?', placeholder: '...', rows: 4 }, { label: '2. Write it as a search: field, operator, value', placeholder: '...', rows: 4 }, { label: '3. What do you do when it finds something?', placeholder: '...', rows: 4 }, { label: '4. A search for things that are missing (IS EMPTY)', placeholder: '...', rows: 4 }],
    checklist: ['Every search leads to an action', 'One looks for something that isn\'t there', 'I tried at least one in a real tool'],
    model: `<p><b>Mailbox:</b> <code>from = school AND read = no</code>: read straight away, there's always something to sign in it.</p>
<p><b>Waiting:</b> <code>folder = sent AND answer IS EMPTY AND age &gt; 5</code>: ring up.</p>
<p><b>Rubbish:</b> <code>from ~ newsletter AND age &gt; 30</code>: delete, all of it. Found 412.</p>
<p><b>Missing:</b> calendar: <code>event AND place IS EMPTY</code>. On Friday I stood outside the wrong dentist.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
