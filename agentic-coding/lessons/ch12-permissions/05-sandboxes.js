window.LESSONS.push({
  id: 'sandboxes',
  title: 'Sandboxes',
  summary: 'Limits on files and network, drawn by the operating system.',
  sections: [
    {
      heading: 'A room with doors',
      html: `
<p>Permissions check what the agent <b>wants to call</b>. But what does the called program do? <code>npm test</code> starts a thousand lines of foreign code. It can read files and open connections, and no rule sees it.</p>
<p>A <b>sandbox</b> starts one level deeper: the operating system locks the process in. It may write only here, and reach only those addresses. No matter what the command is called.</p>
<ul><li><b>Files:</b> write only in the project (and the temporary folder)</li><li><b>Network:</b> nothing, or only a list: <code>registry.npmjs.org</code>, <code>github.com</code></li></ul>
`
    },
    {
      heading: 'In the tools, December 2026',
      html: `
<ul><li><b>Claude Code:</b> a sandbox for commands, off until you switch it on with <code>/sandbox</code>. The makers write themselves that it reduces risks but isn't a complete security boundary</li><li><b>Codex:</b> on from the start. <code>read-only</code>, <code>workspace-write</code> or <code>danger-full-access</code>; the network is off by default when working in the project</li><li><b>Grok Build:</b> commands run in a sandbox; what may go out is listed</li></ul>
<p>A pleasant side effect: in a sandbox, you're asked <b>less</b>, because less can go wrong. That helps against approval fatigue (Lesson 10.7).</p>
`,
      tip: 'Even in a room, there\'s a rule: two doors together are dangerous. If something can read your secrets <b>and</b> go out into the network, then the secrets can leave as well. That\'s the theme of Lesson 13.2.'
    }
  ],
  exercises: [
    {
      id: 'sandboxes-1',
      title: 'Would the sandbox have stopped it?',
      instructions: `<p>It may write only in the project, and reach only npm and GitHub.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Stopped', 'Not stopped'],
      items: [
      { text: 'rm -rf ~/Photos', bucket: 'Stopped', why: 'Outside the project' },
      { text: 'A package sends data to an unknown address', bucket: 'Stopped', why: 'Not on the list' },
      { text: 'It deletes the folder src', bucket: 'Not stopped', why: 'Inside the project. That\'s what Git is for' },
      { text: 'It pushes to main', bucket: 'Not stopped', why: 'GitHub is on the list. That\'s what branch protection is for' },
      { text: 'A test writes a file into the start folder of your computer', bucket: 'Stopped', why: 'Outside' },
      { text: 'The price is calculated wrongly', bucket: 'Not stopped', why: 'No room in the world helps against that. That\'s what tests are for' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a sandbox check?', options: ['The wording of the command: whether a forbidden word appears in it', 'What the process really does: which files, which addresses', 'Whether the code is beautiful'], answer: 1, explain: 'No matter what the command is called.' },
    { q: 'Why aren\'t permissions enough?', options: ['They\'re too strict, so that people switch them off after the first few days', 'They only apply on Mondays', 'They only see the call <code>npm test</code>, not what the program does in it'], answer: 2, explain: 'A thousand lines of foreign code run behind three words.' },
    { q: 'What doesn\'t a sandbox help against?', options: ['Wrong prices and deleted files inside the project', 'Access to your photos', 'Connections to unknown addresses'], answer: 0, explain: 'For that, there are tests and Git.' }
  ],
  project:
  {
    id: 'sandboxes-p',
    title: 'Your room',
    instructions: `<p>Set up a sandbox, or describe what it would have to look like.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where may it write?', placeholder: '...', rows: 4 }, { label: '2. Which addresses does it need? How do you know?', placeholder: '...', rows: 4 }, { label: '3. What stopped working at first?', placeholder: '...', rows: 4 }, { label: '4. What does the sandbox NOT protect against, in your case?', placeholder: '...', rows: 4 }],
    checklist: ['The list of addresses is short, and there\'s a reason for each one', 'I\'ve tried whether writing outside is really refused'],
    model: `<p><b>Write:</b> only ~/projects/birds.</p>
<p><b>Addresses:</b> registry.npmjs.org. GitHub I do by hand.</p>
<p><b>Stopped working:</b> the map in the test, it loads pictures from a server. Now there are three pictures in the project.</p>
<p><b>Not against:</b> nonsense in the project itself. Git is there for that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
