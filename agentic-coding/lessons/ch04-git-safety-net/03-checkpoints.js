window.LESSONS.push({
  id: 'checkpoints',
  title: 'Checkpoints are not commits',
  summary: 'What a tool\'s undo covers, and what it misses.',
  sections: [
    {
      heading: 'Two safety nets',
      html: `
<p>Most tools have a way back built in. In Claude Code, it's <code>/rewind</code>: before each of your messages, the tool remembers what the files look like, and you can go back to that. That's wonderful for the last ten minutes.</p>
<p>But it's a <b>thin</b> net. In Claude Code (December 2026), it catches only what the agent has changed <b>with its editing tool</b>. It doesn't catch:</p>
<ul><li>Files that a <b>command</b> has changed or deleted, such as <code>rm</code> or a generator</li><li>Most changes made by <b>helpers</b> (Chapter 17)</li><li>What happened <b>outside</b>: a sent email, a changed database, a push</li><li>Your own changes in the editor, except by accident</li></ul>
`
    },
    {
      heading: 'Git is the thick net',
      html: `
<div class="tbl"><table><tr><th></th><th>Checkpoint</th><th>Commit</th></tr><tr><td>Made</td><td>by itself, before each message</td><td>by you</td></tr><tr><td>Covers</td><td>the agent's edits</td><td>everything in the folder that you've added</td></tr><tr><td>Lasts</td><td>some weeks, on this computer</td><td>as long as the repository lives</td></tr><tr><td>Seen by</td><td>you, in this session</td><td>everyone</td></tr><tr><td>Good for</td><td>"Undo the last message"</td><td>"Undo yesterday"</td></tr></table></div>
<p>Use both: the checkpoint for the small step back, the commit for every state that you'd miss.</p>
`,
      tip: 'Neither net catches what leaves the computer. For that, you need a person in front of the button (Lesson 12.7).'
    }
  ],
  exercises: [
    {
      id: 'checkpoints-1',
      title: 'Which net catches it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Checkpoint is enough', 'You need a commit', 'Nothing brings it back'],
      items: [
      { text: 'The last message made three functions worse', bucket: 'Checkpoint is enough', why: 'Edited by the agent, a minute ago' },
      { text: 'The agent ran a script that rewrote 60 files', bucket: 'You need a commit', why: 'A command did it, not the editing tool' },
      { text: 'On Thursday, you want Tuesday\'s version back', bucket: 'You need a commit', why: 'Days, not minutes' },
      { text: 'A test mail went to 300 real customers', bucket: 'Nothing brings it back', why: 'It\'s outside, and it\'s read' },
      { text: 'rm -r src/pages ran by mistake', bucket: 'You need a commit', why: 'Deleted by a command' },
      { text: 'Orders were deleted in the live database, and there\'s no backup', bucket: 'Nothing brings it back', why: 'Neither net reaches that far' }
    ]
    },
    {
      id: 'checkpoints-2',
      title: 'What the undo didn\'t see',
      instructions: `<p>Your agent ran a "tidy-up command". <code>/rewind</code> in the tool says that nothing has been changed, but a file is missing. Get it back.</p>`,
      kind: 'git',
      task: '<p>The tool\'s undo found nothing to undo. But the page with the opening times is gone. Find out what\'s missing and bring it back, <b>without</b> losing the other change: the agent\'s new line in <code>README.md</code> is good.</p>',
files: { 'src/pages/hours.js': 'export const hours = \'Saturday, 8 to 12\';', 'src/stalls.js': 'export const stalls = [];', 'README.md': '# Market Day' },
git: { log: [['Page with the opening times', null]] },
run: 'rm src/pages/hours.js\necho "Tests: npm test" >> README.md',
tips: ['git status', 'git diff README.md', 'git restore src/pages/hours.js', 'git commit -am "Say how to test"'],
      goals: [
      { t: 'You\'ve found out what is missing', f: function (s, h) { return (h.ran(/git (status|diff)/)); } },
      { t: 'The page is back', f: function (s, h) { return (/8 to 12/.test(h.file('src/pages/hours.js'))); } },
      { t: 'The good line in the README is committed', f: function (s, h) { return (/npm test/.test(h.at('HEAD', 'README.md')) && /8 to 12/.test(h.at('HEAD', 'src/pages/hours.js')) && h.clean); } }
    ],
      hint: '<code>git restore</code> with the name of the file, not with a dot. The dot would take the README with it.',
      solution: `git status
git restore src/pages/hours.js
git diff
git commit -am "Say how to run the tests"`
    }
  ],
  quiz: [
    { q: 'What does a tool\'s checkpoint typically NOT bring back?', options: ['The last edit by the agent', 'A file that was deleted by a command', 'The last conversation'], answer: 1, explain: 'It only knows about changes made with the tool\'s own editing.' },
    { q: 'What\'s the commit better at?', options: ['It covers everything in the project and lasts', 'It\'s made by itself', 'It also brings back sent emails'], answer: 0, explain: 'Neither of the two reaches outside.' },
    { q: 'What do you use for "undo the last message"?', options: ['A new repository', 'A backup from last week', 'The checkpoint, it\'s made for exactly that'], answer: 2, explain: 'Small step, small net.' }
  ],
  project:
  {
    id: 'checkpoints-p',
    title: 'Test your nets',
    instructions: `<p>Try out, in a practice folder, what your tool really brings back.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Have the agent change a file. Go back. Is it back?', placeholder: '...', rows: 4 }, { label: '2. Have a file deleted by a command. Go back. Is it back?', placeholder: '...', rows: 4 }, { label: '3. Change a file yourself. Go back. What happens?', placeholder: '...', rows: 4 }, { label: '4. How long are the checkpoints kept? Where did I look that up?', placeholder: '...', rows: 4 }, { label: '5. My rule: when do I commit?', placeholder: '...', rows: 4 }],
    checklist: ['I tried it, I didn\'t only read about it', 'It was a practice folder'],
    model: `<p><b>1:</b> Yes, at once.</p>
<p><b>2:</b> No. The tool even warned about it.</p>
<p><b>3:</b> My change stayed. If I'd changed the same file as the agent, I'd have had to look closely.</p>
<p><b>4:</b> Looked up in the documentation, December 2026: the last 100 of a session.</p>
<p><b>5:</b> Before each task, and before each command whose name I have to look up.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
