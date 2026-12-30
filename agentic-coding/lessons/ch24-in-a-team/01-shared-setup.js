window.LESSONS.push({
  id: 'shared-setup',
  title: 'Shared set-up',
  summary: 'Rules, skills and permissions in the repository.',
  sections: [
    {
      heading: 'Market Day becomes four people',
      html: `
<p>Mara has told the neighbouring town about it. Now there's a second market, and with it a team: you, Ana, Bo and Cleo. Four people, four agents, and in the first week: four ways of writing a price, two formatters that undo each other's work, and Bo's agent was allowed to push.</p>
<p>What helped you alone was in <b>your</b> settings. A team needs it <b>in the repository</b>: whoever clones the project gets the same frame.</p>
`
    },
    {
      heading: 'What belongs where',
      html: `
<div class="tbl"><table><tr><th>Place</th><th>What</th><th>Who changes it</th></tr><tr><td>In the repository</td><td>AGENTS.md, rules, skills, checks, hooks, shared permissions</td><td>everybody, by pull request</td></tr><tr><td>Only for you, not in Git</td><td>"Answer in short sentences", your own shortcuts</td><td>you</td></tr><tr><td>Set by the organisation</td><td>bans nobody may lift, allowed servers</td><td>whoever's responsible</td></tr></table></div>
<p>In Claude Code, <code>.claude/settings.json</code> is the shared file and <code>.claude/settings.local.json</code> your own. Organisations can set <b>managed settings</b> that win over both. Codex and Grok Build have the same division into project and personal, only with other file names.</p>
`,
      tip: 'A change to AGENTS.md affects every session of every colleague. Treat it like code: a pull request, a reason, a second pair of eyes.'
    }
  ],
  exercises: [
    {
      id: 'shared-setup-1',
      title: 'Repository, only me, or organisation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Repository', 'Only me', 'Organisation'],
      items: [
      { text: '"Money is whole cents"', bucket: 'Repository', why: 'Holds for everybody' },
      { text: 'The skill for a new migration', bucket: 'Repository', why: 'So that everybody does it the same way' },
      { text: '"Explain things to me in Khmer"', bucket: 'Only me', why: 'Your taste, your language' },
      { text: 'Nobody may use bypass mode', bucket: 'Organisation', why: 'A single project shouldn\'t be able to lift that' },
      { text: 'A notification sound', bucket: 'Only me', why: 'Please not for everybody' },
      { text: 'The hook that runs the formatter', bucket: 'Repository', why: 'Otherwise, there\'ll be two again' },
      { text: 'The list of allowed MCP servers', bucket: 'Organisation', why: 'It concerns all projects' }
    ]
    },
    {
      id: 'shared-setup-2',
      title: 'Ana wants a different rule',
      instructions: `<p>In AGENTS.md, it says "no default exports". Ana thinks that's outdated. What's the best way?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'She deletes the line on her computer', why: 'Then her agent writes differently from the three others.' },
      { text: 'She ignores it', why: 'Her agent doesn\'t. It reads the file every time.' },
      { text: 'A small pull request with one line and one reason', why: 'Five minutes, and afterwards it holds for everybody. Or not.' },
      { text: 'Collect it for the big meeting in the autumn and discuss it there', why: 'Four people, 40 minutes, one line.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Where do the team\'s permissions belong?', options: ['In the shared settings file in the repository', 'In a chat message', 'On each computer, individually'], answer: 0, explain: 'Whoever clones it gets the frame.' },
    { q: '"Answer in short sentences." Where does that belong?', options: ['In AGENTS.md of the team', 'In your own settings', 'In the managed settings'], answer: 1, explain: 'Taste is personal.' },
    { q: 'How do you change a shared rule?', options: ['Quietly', 'Once a year, in a meeting with everybody', 'Like code: a pull request with a reason'], answer: 2, explain: 'It affects every session of all your colleagues.' }
  ],
  project:
  {
    id: 'shared-setup-p',
    title: 'Your shared set-up',
    instructions: `<p>Look at a project with several people (or imagine a colleague is joining tomorrow).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s in the repository today that agents read?', placeholder: '...', rows: 4 }, { label: '2. What\'s only on your computer, but everybody would need it?', placeholder: '...', rows: 4 }, { label: '3. What\'s in the repository, but is only your taste?', placeholder: '...', rows: 4 }, { label: '4. Who may change it, and how?', placeholder: '...', rows: 4 }, { label: '5. Which ban should nobody be able to lift?', placeholder: '...', rows: 4 }],
    checklist: ['A new person gets everything with one clone', 'Nothing personal is in the shared file'],
    model: `<p><b>There today:</b> AGENTS.md, 11 lines.</p>
<p><b>Only mine:</b> the permissions. Karl's agent asks about every test run, mine doesn't.</p>
<p><b>Only my taste:</b> "short answers". Moved to my own file.</p>
<p><b>Changing:</b> pull request, one other person says yes.</p>
<p><b>Not to be lifted:</b> no reading of .env.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
