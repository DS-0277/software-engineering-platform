window.LESSONS.push({
  id: 'codex',
  title: 'Codex',
  summary: 'OpenAI\'s agent: a sandbox first, and a strong cloud side.',
  sections: [
    {
      heading: 'What it is',
      html: `
<p><b>Codex</b> is OpenAI's coding agent. There's a command line tool, which is open source, extensions for editors, a desktop app, and Codex in the cloud, which you reach from ChatGPT as well.</p>
`
    },
    {
      heading: 'Two switches instead of one',
      html: `
<p>Codex splits "How much may it do?" into two questions.</p>
<p><b>The sandbox</b> says what a command <i>can</i> reach. It's enforced by the operating system:</p>
<ul><li><code>read-only</code>: only looking</li><li><code>workspace-write</code>: changing files in the project, nothing outside</li><li><code>danger-full-access</code>: everything. The name is the warning</li></ul>
<p><b>The approval policy</b> says when it <i>asks</i> you: <code>on-request</code>, or <code>never</code>, or finer rules of your own.</p>
<p>So "never ask, but only in this folder" is possible. That's a good thought to take along: what an agent <b>can</b> do and when it <b>asks</b> are two different things.</p>
`
    },
    {
      heading: 'The parts you\'ll meet',
      html: `
<ul><li><b>Instructions:</b> <code>AGENTS.md</code>, from the root of the project down to the folder you're in, together 32 KiB at most. What's closer counts more</li><li><b>Settings:</b> <code>~/.codex/config.toml</code></li><li><b>Skills:</b> in <code>.agents/skills/</code>, called with <code>$name</code></li><li><b>Helpers:</b> in <code>.codex/agents/</code></li><li><b>Without a conversation:</b> <code>codex exec "..."</code> for scripts</li></ul>
`,
      tip: 'You\'ll find most ideas of this course in both tools, sometimes under another name. When you change tools, take a list of <i>ideas</i> along and look for each one: instructions, permissions, checks, skills, helpers.'
    }
  ],
  exercises: [
    {
      id: 'codex-1',
      title: 'Can it, or does it ask?',
      instructions: `<p>Which switch decides?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sandbox', 'Approval policy'],
      items: [
      { text: 'A command tries to write into the folder above the project', bucket: 'Sandbox', why: 'The operating system stops it, whatever anybody has allowed' },
      { text: 'It wants to install a package and waits for your OK', bucket: 'Approval policy', why: 'It could, but it has to ask' },
      { text: 'In read-only mode, no file changes, even by accident', bucket: 'Sandbox', why: 'What isn\'t possible doesn\'t need a question' },
      { text: 'At night, it should go on without questions', bucket: 'Approval policy', why: '<code>never</code>, together with a tight sandbox' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>workspace-write</code> mean?', options: ['It can write anywhere', 'It can change files in the project, but nothing outside', 'It writes text and comments, but asks before it touches code'], answer: 1, explain: 'The operating system enforces it.' },
    { q: 'What\'s the difference between sandbox and approval?', options: ['The sandbox limits what\'s possible, the approval policy decides when you\'re asked', 'There is none', 'The sandbox is for beginners, and the approval policy replaces it once you know the tool well'], answer: 0, explain: '"Never ask, but only here" uses both.' },
    { q: 'Which file with instructions does Codex read?', options: ['instructions.docx', 'README.md only', 'AGENTS.md'], answer: 2, explain: 'From the root down to the current folder.' }
  ],
  project:
  {
    id: 'codex-p',
    title: 'A translation table',
    instructions: `<p>Make yourself a table with which you could change tools at any time.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Instructions for the project: file in Claude Code, file in Codex', placeholder: '...', rows: 4 }, { label: '2. Look only, change nothing: here and there', placeholder: '...', rows: 4 }, { label: '3. Settings: here and there', placeholder: '...', rows: 4 }, { label: '4. A single task from a script: here and there', placeholder: '...', rows: 4 }, { label: '5. What did I not find on one side?', placeholder: '...', rows: 4 }],
    checklist: ['Each row names a file or a command', 'I noted the month in which I looked it up'],
    model: `<p><b>December 2026.</b></p>
<p><b>Instructions:</b> CLAUDE.md or AGENTS.md / AGENTS.md. So: AGENTS.md for both.</p>
<p><b>Look only:</b> plan mode / sandbox <code>read-only</code>, and there's <code>/plan</code> too.</p>
<p><b>Settings:</b> .claude/settings.json / ~/.codex/config.toml.</p>
<p><b>Script:</b> <code>claude -p "..."</code> / <code>codex exec "..."</code>.</p>
<p><b>Not found:</b> nothing big. The names are different, the drawers are the same.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
