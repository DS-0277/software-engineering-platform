window.LESSONS.push({
  id: 'worktrees',
  title: 'Worktrees',
  summary: 'One copy of the project for each agent.',
  sections: [
    {
      heading: 'Two agents in one folder',
      html: `
<p>Ana's building the cheese page and Bo's repairing the phone number, in the same folder. Ana runs the tests: red. Because of Bo, who's just in the middle of something. Ana starts to "repair" that. Bo's surprised. Then somebody switches the branch, and both are standing somewhere else.</p>
<p><b>One folder per agent.</b> You could copy the project. Git has something better: a <b>worktree</b>. A second folder with a branch of its own that shares the same history.</p>
<p>Commits from one folder can be seen at once in all the others. And when you're done: <code>git worktree remove ../market-cheese</code>.</p>
`,
      examples: [
        { caption: 'A folder for each', noRun: true, lang: 'console', code: `$ git worktree add ../market-cheese -b cheese
$ git worktree add ../market-phone -b phone-zero
$ git worktree list
  ~/market-day      [main]
  ~/market-cheese   [cheese]
  ~/market-phone    [phone-zero]` }
      ]
    },
    {
      heading: 'What a new folder lacks',
      html: `
<p>A worktree contains only what's in Git. Not in it: <code>node_modules</code>, <code>.env</code>, the practice database. So each one needs a short set-up. One command for it, and the agent can do it itself: <code>npm run setup</code>.</p>
<p>And something that likes to be forgotten: <b>the port and the database</b>. Two servers on port 3000, or two agents emptying the same practice database, that's the shared folder again by the back door.</p>
<p>The tools help: <code>claude --worktree cheese</code> creates the folder and starts in it. Codex and Grok Build know <code>--worktree</code> as well, and in their apps, there's a tick for it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'worktrees-1',
      title: 'Agent yard: the first two agents',
      instructions: `<p>Cheese by weight and the zero in phone numbers, at the same time. Give Ana and Bo a folder each.</p>`,
      kind: 'git',
      task: '<p>Create the worktree <code>../market-cheese</code> with the branch <code>cheese</code> and <code>../market-phone</code> with the branch <code>phone-zero</code>. Go into each folder (<code>cd</code>), send the agent (<code>agent ana "cheese by weight"</code>, <code>agent bo "keep the zero"</code>) and run <code>npm test</code> there. In your own folder, nothing is to change.</p>',
files: { 'src/price.js': 'export function weightPrice(centsPerKilo, grams) {\n  return 0;\n}', 'src/phone.js': 'export function cleanPhone(text) {\n  return String(Number(text.replace(/\\D/g, \'\')));\n}', 'test/shop.test.js': 'test(\'nothing weighs nothing\', () => {\n  expect(weightPrice(2400, 0)).toBe(0);\n});' },
git: { log: [['Market Day 2.8', null]] },
agents: { ana: { on: /cheese|weight/i, help: 'I can do "cheese by weight".', files: { 'src/price.js': 'export function weightPrice(centsPerKilo, grams) {\n  return Math.round((centsPerKilo * grams) / 1000);\n}', 'test/price.test.js': 'test(\'350 g cost 840 cents\', () => {\n  expect(weightPrice(2400, 350)).toBe(840);\n});' }, msg: 'Cheese by weight' }, bo: { on: /zero|phone/i, help: 'I can do "keep the zero".', files: { 'src/phone.js': 'export function cleanPhone(text) {\n  return text.replace(/\\D/g, \'\');\n}', 'test/phone.test.js': 'test(\'the zero stays\', () => {\n  expect(cleanPhone(\'0170 555 01\')).toBe(\'017055501\');\n});' }, msg: 'Keep the zero in phone numbers' } },
tips: ['git worktree add ../market-cheese -b cheese', 'cd ../market-cheese', 'agent ana "cheese by weight"', 'npm test', 'git worktree list', 'cd ../market-day'],
      goals: [
      { t: 'There are two more folders, each with its own branch', f: function (s, h) { return (h.trees.some(function (t) { return t.branch === 'cheese'; }) && h.trees.some(function (t) { return t.branch === 'phone-zero'; })); } },
      { t: 'Ana worked in the one, Bo in the other', f: function (s, h) { return (h.sent.some(function (s) { return s.who === 'ana' && s.branch === 'cheese'; }) && h.sent.some(function (s) { return s.who === 'bo' && s.branch === 'phone-zero'; })); } },
      { t: 'The tests are green in both folders, and main is untouched', f: function (s, h) { return (h.passed('market-cheese') && h.passed('market-phone') && h.msgs('main').length === 1); } }
    ],
      done: 'Two agents, two folders, no quarrel. In your own folder, you could have carried on working all along.',
      hint: 'First both <code>git worktree add</code>, then <code>cd ../market-cheese</code>, send Ana, test. Then <code>cd ../market-phone</code>.',
      solution: `git worktree add ../market-cheese -b cheese
git worktree add ../market-phone -b phone-zero
cd ../market-cheese
agent ana "cheese by weight"
npm test
cd ../market-phone
agent bo "keep the zero"
npm test
cd ../market-day
git worktree list`
    }
  ],
  quiz: [
    { q: 'What\'s a worktree?', options: ['A copy of the whole project with its own history', 'A second folder with its own branch that shares the same history', 'A backup'], answer: 1, explain: 'Commits are visible in all the folders at once.' },
    { q: 'Your new worktree doesn\'t start. What\'s probably missing?', options: ['Whatever isn\'t in Git: packages, .env, the practice database', 'The branch, which only gets created after the first start of the app', 'Git'], answer: 0, explain: 'So: one command that sets everything up.' },
    { q: 'Two agents in two folders, and still one spoils the other\'s tests. What do you check?', options: ['Their names', 'Whether both use the same port or the same practice database', 'Whether they\'re the same model, because the same models make the same mistakes'], answer: 1, explain: 'The shared folder by the back door.' }
  ],
  project:
  {
    id: 'worktrees-p',
    title: 'Your second place',
    instructions: `<p>Set up a worktree for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The commands to create and remove it', placeholder: '...', rows: 4 }, { label: '2. What\'s missing in the new folder?', placeholder: '...', rows: 4 }, { label: '3. The one command that sets everything up', placeholder: '...', rows: 4 }, { label: '4. Port and database: how do two get out of each other\'s way?', placeholder: '...', rows: 4 }],
    checklist: ['The tests are green in the new folder', 'Both folders can run at the same time'],
    model: `<p><b>Commands:</b> <code>git worktree add ../choir-archive -b archive</code>, later <code>git worktree remove ../choir-archive</code>.</p>
<p><b>Missing:</b> node_modules, the photos (too large for Git).</p>
<p><b>One command:</b> <code>npm run setup</code> installs and links the photo folder, for reading only.</p>
<p><b>Port:</b> 3000 plus the number of the folder. No database.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
