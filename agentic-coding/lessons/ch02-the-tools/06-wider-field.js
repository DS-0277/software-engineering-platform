window.LESSONS.push({
  id: 'wider-field',
  title: 'The wider field',
  summary: 'Antigravity, Devin, Kiro, OpenCode, app builders: a map instead of a list.',
  sections: [
    {
      heading: 'Four kinds',
      html: `
<p>New names appear every month. It's easier when you ask what <i>kind</i> of tool it is.</p>
<ol><li><b>Terminal agents:</b> Claude Code, Codex CLI, Google's Antigravity CLI, OpenCode</li><li><b>Editors with agents:</b> Grok Build, Antigravity, Kiro, Devin Desktop (formerly Windsurf), VS Code with Copilot</li><li><b>Agents that work elsewhere:</b> Copilot's cloud agent, Codex in the cloud, Claude Code on the web, Devin</li><li><b>App builders:</b> Lovable, Bolt, Replit and others. You describe an app in the browser and see it at once. Hosting is often included</li></ol>
`
    },
    {
      heading: 'App builders: what they\'re good at and where they end',
      html: `
<p>An app builder shows Mara a clickable first version within an hour. For finding out what she wants, that's worth a lot.</p>
<p>The questions come later. Can I take the code with me? Where's the database, and who can see into it? What happens in month four, when a change breaks two others? Many people start in an app builder and move to a repository and an agent when it gets serious. That works best if you plan it: check <b>on the first day</b> whether the export really runs somewhere else.</p>
`
    },
    {
      heading: 'Open source, and your own model',
      html: `
<p><b>OpenCode</b> and some others are open source and work with many models, even with one that runs on your own computer. That's attractive if code mustn't leave the building, or if you don't want to depend on one maker. The price: you put more of it together yourself, and smaller models need smaller, clearer tasks.</p>
`,
      tip: 'Lists such as "The 10 best coding agents" are often out of date after a quarter, and sometimes paid for. The date and the author first, then the ranking.'
    }
  ],
  exercises: [
    {
      id: 'wider-field-1',
      title: 'Which kind of tool?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['App builder', 'Open source with your own model', 'Agent elsewhere', 'Terminal agent'],
      items: [
      { text: 'Mara should be able to click through an idea tomorrow', bucket: 'App builder', why: 'Quick to see, nothing to install' },
      { text: 'A hospital: not a line of code may leave the building', bucket: 'Open source with your own model', why: 'The model can run inside the house' },
      { text: 'Ten small tickets that should be done by the evening', bucket: 'Agent elsewhere', why: 'Each one gets its own machine and pull request' },
      { text: 'You work on a server, and in three different editors', bucket: 'Terminal agent', why: 'It runs wherever there\'s a command line' },
      { text: 'A form for the summer party, needed for two weeks', bucket: 'App builder', why: 'Short life, small damage' },
      { text: 'The agent should become part of a script', bucket: 'Terminal agent', why: 'Commands can be combined with other commands' }
    ]
    }
  ],
  quiz: [
    { q: 'What helps more than a list of names?', options: ['Asking which kind of tool it is and where the work runs', 'Learning the first five by heart, with their prices and makers', 'The colour of the logo'], answer: 0, explain: 'Names change, the kinds stay for longer.' },
    { q: 'When should you check whether you can export from an app builder?', options: ['When you\'re leaving', 'Never', 'On the first day'], answer: 2, explain: 'Later, it\'s no longer a test but an emergency.' },
    { q: 'What\'s an advantage of open source agents?', options: ['They make fewer mistakes, because many people have read their code', 'You can choose the model, even one that runs in your own house', 'They need no brief'], answer: 1, explain: 'In return, you put more together yourself.' }
  ],
  project:
  {
    id: 'wider-field-p',
    title: 'One tool under the magnifying glass',
    instructions: `<p>Pick a tool that isn't covered in this course, and find out in 20 minutes what it is.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Name, maker, kind, the date of the newest version', placeholder: '...', rows: 4 }, { label: '2. Where does the work run? Which model?', placeholder: '...', rows: 4 }, { label: '3. Which file with instructions does it read?', placeholder: '...', rows: 4 }, { label: '4. How do I get my things out again?', placeholder: '...', rows: 4 }, { label: '5. Two sources, one of them not from the maker', placeholder: '...', rows: 4 }, { label: '6. In one sentence: for whom?', placeholder: '...', rows: 4 }],
    checklist: ['The facts have a date', 'One source has nothing to sell'],
    model: `<p><b>Name:</b> Kiro, from Amazon. An editor with agents. December 2026.</p>
<p><b>Runs:</b> on my computer, with models from the cloud.</p>
<p><b>Instructions:</b> its own "steering" files, and AGENTS.md.</p>
<p><b>Out again:</b> it's an ordinary folder with code. The specs are Markdown.</p>
<p><b>Sources:</b> the documentation, and a report on a security hole from July 2026, closed since.</p>
<p><b>For whom:</b> people who like to write a specification first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
