window.LESSONS.push({
  id: 'mcp-in-use',
  title: 'MCP servers in use',
  summary: 'Adding one, signing in, choosing the scope.',
  sections: [
    {
      heading: 'One plug for everything',
      html: `
<p>Not everything has a command line: your calendar, a design file, the company's wiki. For that, there's <b>MCP</b> (Model Context Protocol), an open standard for connecting tools to agents. One plug that fits all the big coding tools. How it works inside is explained in the <a href="../ai-engineering/index.html">AI Engineering course</a>; here, it's about using it.</p>
<p>An <b>MCP server</b> offers tools: <code>search_issues</code>, <code>get_design</code>, <code>create_event</code>. The agent sees their names and descriptions, and calls them like its own.</p>
`
    },
    {
      heading: 'Adding one',
      html: `
<ul><li><b>Local:</b> a program on your computer. <code>claude mcp add scales -- node tools/scales-server.js</code></li><li><b>Remote:</b> an address. <code>claude mcp add --transport http designs https://mcp.example.com</code>, and then you sign in through the browser</li><li><b>For whom?</b> Only for you, for this project (<code>.mcp.json</code>, in Git, for everybody), or for you everywhere</li></ul>
<p><code>/mcp</code> shows what's connected. In Codex, it's <code>codex mcp add</code> or the <code>config.toml</code>; in Grok Build <code>grok mcp add</code>.</p>
`
    },
    {
      heading: 'Before you add it',
      html: `
<p>The five questions from Lesson 13.6. And two more: <b>do I need write access?</b> Most of the time, reading is enough. And: <b>does it need to be on all the time?</b> A server that you use once a week can be switched on for that.</p>
`
    }
  ],
  exercises: [
    {
      id: 'mcp-in-use-1',
      title: 'The right order',
      instructions: `<p>You want to connect the design file.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Check whether there\'s already a command for it', 'See who offers the server, and what it can do', 'Add it, for this project only, with reading rights only', 'Sign in with your own account, in the browser', 'Try one question and look at the answer', 'Write one line into the instructions: when should it be used?']
    },
    {
      id: 'mcp-in-use-2',
      title: 'Which scope?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Project', 'Only me', 'Not at all'],
      items: [
      { text: 'The server for the design file that everybody works with', bucket: 'Project', why: 'In .mcp.json. Everybody has the same' },
      { text: 'Your private calendar', bucket: 'Only me', why: 'It\'s nobody else\'s business' },
      { text: 'A server for the weather, because it\'s fun', bucket: 'Not at all', why: 'It lies on the shelf in every session' },
      { text: 'The team\'s error reports, reading only', bucket: 'Project', why: 'And each person signs in with their own account' },
      { text: 'A server that you\'re just trying out', bucket: 'Only me', why: 'First you, then the others' }
    ]
    }
  ],
  quiz: [
    { q: 'What is MCP?', options: ['A model that was made for working with tools and files', 'An editor', 'An open standard for connecting tools to agents'], answer: 2, explain: 'One plug that fits all the big tools.' },
    { q: 'Everybody in the team needs the server. Where does the configuration go?', options: ['Into the project\'s <code>.mcp.json</code>, in Git. Each person signs in themselves', 'Into everybody\'s own settings, copied by hand, so that each person has a file of their own', 'Into a chat message with the key'], answer: 0, explain: 'The connection is shared, the sign-in isn\'t.' },
    { q: 'You only want to have issues read. Which rights?', options: ['All of them, just in case', 'Only reading', 'Those of the administrator'], answer: 1, explain: 'The rest is only a danger, not a benefit.' }
  ],
  project:
  {
    id: 'mcp-in-use-p',
    title: 'One connection, carefully chosen',
    instructions: `<p>Choose one service that you'd like to connect, and go through the steps on paper or for real.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which service, and which question should be answered by it?', placeholder: '...', rows: 4 }, { label: '2. Is there a command line instead?', placeholder: '...', rows: 4 }, { label: '3. Who offers the server? Which tools does it have?', placeholder: '...', rows: 4 }, { label: '4. Scope and rights', placeholder: '...', rows: 4 }, { label: '5. How did the first question go?', placeholder: '...', rows: 4 }],
    checklist: ['Only the rights that the question needs', 'I know how to switch it off again'],
    model: `<p><b>Service:</b> the choir's calendar. "When's the next free Saturday?"</p>
<p><b>Command line:</b> no.</p>
<p><b>Offered by:</b> the maker of the calendar. 6 tools, 2 of them write.</p>
<p><b>Scope:</b> only me, reading only.</p>
<p><b>First question:</b> right answer, 900 tokens. I'm going to keep it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
