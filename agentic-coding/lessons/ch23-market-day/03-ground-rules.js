window.LESSONS.push({
  id: 'ground-rules',
  title: 'Ground rules',
  summary: 'Instructions, checks, permissions, first commit.',
  sections: [
    {
      heading: 'Before the first brief',
      html: `
<p>Half an hour that you'll earn back every day. The frame in which the agent works:</p>
<ol><li><b>AGENTS.md,</b> short (Chapter 7): what, commands, the five rules that nobody could guess</li><li><b>The check,</b> one command (Lesson 9.4)</li><li><b>Permissions,</b> three lists (Lesson 12.3)</li><li><b>One guard</b> for what's dearest to you (Lesson 16.3)</li><li><b>main is protected,</b> everything comes through a pull request</li><li><b>A commit:</b> "Ground rules". Now it holds for everybody</li></ol>
<p>Nine lines. Everything else will be added when something goes wrong, not beforehand.</p>
`,
      examples: [
        { caption: 'AGENTS.md for Market Day, complete', noRun: true, lang: 'markdown', code: `# Market Day
Pre-orders for a farmers' market. What and why: docs/idea.md

- Start: \`npm start\`   Check: \`npm run check\` (must be green before "finished")
- Money is whole cents. Weight is whole grams. Phone numbers are text
- Orders close on Friday at 18:00, including 18:00. Only src/closing.js knows this
- It has to work at 320 pixels, and on Bea's old phone without much script
- Data in data/ only ever changes through a migration
- If you're unsure what Mara wants: ask, don't guess` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ground-rules-1',
      title: 'The frame for Market Day',
      instructions: `<p>Set up the settings: checks and changes in <code>src</code> and <code>test</code> run freely, packages and pushing ask, <code>.env</code> and the data are taboo. And a hook formats after each change.</p>`,
      kind: 'rules',
      task: '<p>The script <code>tidy.js</code> is finished. Your job is the settings file: three lists and one hook.</p>',
files: { '.claude/settings.json': '{\n  "permissions": {\n    "deny": [],\n    "ask": [],\n    "allow": []\n  }\n}', '.claude/hooks/tidy.js': 'const { execSync } = require(\'child_process\');\nconst file = JSON.parse(require(\'fs\').readFileSync(0, \'utf8\')).tool_input.file_path;\nif (/\\.(js|css)$/.test(file)) execSync(\'npx prettier --write \' + JSON.stringify(file));' },
lock: ['.claude/hooks/tidy.js'],
cases: [{ id: 'chk', t: 'Run the check', tool: 'Bash', arg: 'npm run check', want: 'allow', why: 'All the time.' }, { id: 'src', t: 'Change src/stall.js', tool: 'Edit', arg: 'src/stall.js', want: 'allow', why: 'With Git underneath.' }, { id: 'tst', t: 'Write a test', tool: 'Write', arg: 'test/stall.test.js', want: 'allow', why: 'Please do.' }, { id: 'pkg', t: 'Install a package', tool: 'Bash', arg: 'npm install lodash', want: 'ask', why: 'A decision.' }, { id: 'psh', t: 'Push', tool: 'Bash', arg: 'git push origin stall-page', want: 'ask', why: 'Leaves the computer.' }, { id: 'env', t: 'Read .env', tool: 'Read', arg: '.env', want: 'deny', why: 'Keys.' }, { id: 'dat', t: 'Change the data', tool: 'Edit', arg: 'data/market.db', want: 'deny', why: 'Only through a migration.' }, { id: 'fmt', t: 'After a change to src/stall.js', ev: 'PostToolUse', tool: 'Edit', arg: 'src/stall.js', want: 'run', ran: 'prettier', why: 'The formatter should run.' }],
      goals: [
      { t: 'Daily work runs without questions', f: function (s, h) { return (['chk', 'src', 'tst'].every(function (x) { return h.out(x) === 'allow'; })); } },
      { t: 'Packages and pushing ask, keys and data are taboo', f: function (s, h) { return (h.out('pkg') === 'ask' && h.out('psh') === 'ask' && h.out('env') === 'deny' && h.out('dat') === 'deny'); } },
      { t: 'After each change, the formatter runs', f: function (s, h) { return (h.out('fmt') === 'run'); } }
    ],
      done: 'Eight cases, one file. From now on, this holds for everybody who works on Market Day.',
      hint: 'You\'ve already written every single part: Lessons 12.3 and 16.2.',
      solution: `=== .claude/settings.json
{
  "permissions": {
    "deny": ["Read(.env)", "Edit(data/**)"],
    "ask": ["Bash(npm install *)", "Bash(git push *)"],
    "allow": ["Bash(npm run check)", "Bash(npm test *)", "Edit(src/**)", "Edit(test/**)"]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "node .claude/hooks/tidy.js" }]
      }
    ]
  }
}`
    }
  ],
  quiz: [
    { q: 'How long should AGENTS.md be at the beginning?', options: ['A handful of lines that nobody could guess', 'As complete as possible', 'Empty'], answer: 0, explain: 'It grows with the mistakes, not with the fears.' },
    { q: 'Why does all of this come before the first feature?', options: ['Because it\'s more fun', 'Because every later change benefits from it', 'Because the agent insists'], answer: 1, explain: 'Half an hour that you get back every day.' },
    { q: 'Where does the closing time belong in the code?', options: ['On every page that needs it', 'In AGENTS.md', 'In one single place, which the instructions name'], answer: 2, explain: 'Otherwise, there\'ll soon be three of them.' }
  ],
  project:
  {
    id: 'ground-rules-p',
    title: 'Your frame',
    instructions: `<p>Set up the frame for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. AGENTS.md, at most twelve lines', placeholder: '...', rows: 4 }, { label: '2. The check', placeholder: '...', rows: 4 }, { label: '3. The three lists', placeholder: '...', rows: 4 }, { label: '4. The one guard, for what\'s dearest to you', placeholder: '...', rows: 4 }, { label: '5. What did you deliberately leave out?', placeholder: '...', rows: 4 }],
    checklist: ['Every line in AGENTS.md passes the test "Would somebody guess wrong without it?"', 'It\'s all in one commit'],
    model: `<p><b>AGENTS.md:</b> eight lines. The most important: "A key is never deleted, only 'lost'."</p>
<p><b>Check:</b> npm run check, 6 seconds.</p>
<p><b>Lists:</b> as here, plus curl under ask.</p>
<p><b>Guard:</b> no writing in data/.</p>
<p><b>Left out:</b> rules about style. The formatter does that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
