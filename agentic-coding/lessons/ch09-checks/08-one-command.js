window.LESSONS.push({
  id: 'one-command',
  title: 'One command for everything',
  summary: 'A single check, on your computer and in the pipeline.',
  sections: [
    {
      heading: '"Is it finished?"',
      html: `
<p>This question should have exactly <b>one</b> answer: <code>npm run check</code>. One command that starts all the sieves. You run it, the agent runs it, and the server runs it with every pull request. If it's green in all three places, then it's green.</p>
<p>If there are five commands instead, somebody forgets one. The agent tests, but doesn't lint. You lint, but don't build. And on the server it's red.</p>
`
    },
    {
      heading: 'What makes it good',
      html: `
<ul><li><b>Quick enough to be run often.</b> Under a minute. What takes longer goes into a second one: <code>check:all</code>, only on the server</li><li><b>The same everywhere.</b> The server calls the same command, not a similar one</li><li><b>Quiet when it passes,</b> clear when it fails</li><li><b>No flickering.</b> A test that fails now and then without a reason teaches everybody (and every agent!) to simply run it again. Repair it or throw it out</li><li><b>Written on the note on the door:</b> "Before you say 'finished': npm run check"</li></ul>
<p>How such pipelines work is taught in the <a href="../devops/index.html">DevOps course</a>. For us, the last line is what counts: it's the same command.</p>
`,
      examples: [
        { caption: '.github/workflows/check.yml', noRun: true, lang: 'yaml', code: `on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 26 }
      - run: npm ci
      - run: npm run check` }
      ]
    }
  ],
  exercises: [
    {
      id: 'one-command-1',
      title: 'The same check for everybody',
      instructions: `<p>Three agents have delivered something. Before anything gets merged, the same check has to run on each branch.</p>`,
      kind: 'git',
      task: '<p>On the branches <code>ines</code>, <code>bea</code> and <code>tomas</code> there\'s one commit each. Check each one with <code>npm test</code>, merge only the green ones into <code>main</code>, and check once more at the end.</p>',
files: { 'src/a.js': 'export const market = \'Linden Square\';', 'test/base.test.js': 'test(\'the square\', () => {\n  expect(market).toBe(\'Linden Square\');\n});' },
git: { log: [['Start', null]], branches: { ines: [['Apples by the bag', { 'src/ines.js': 'export const bag = 400;\n', 'test/ines.test.js': 'test(\'a bag\', () => {\n  expect(bag).toBe(400);\n});\n' }]], bea: [['Jam', { 'src/bea.js': 'export const jar = 6.5;\n', 'test/bea.test.js': 'test(\'whole cents\', () => {\n  expect(Number.isInteger(jar)).toBe(true);\n});\n' }]], tomas: [['Cheese', { 'src/tomas.js': 'export const kilo = 2400;\n', 'test/tomas.test.js': 'test(\'a kilo\', () => {\n  expect(kilo).toBe(2400);\n});\n' }]] } },
tips: ['git branch', 'git switch ines', 'npm test', 'git switch main', 'git merge ines', 'git log --oneline'],
      goals: [
      { t: 'All three branches were tested', f: function (s, h) { return (h.w.tested.length >= 3); } },
      { t: 'The green ones are on main, the red one isn\'t', f: function (s, h) { return (h.has('main', 'Apples by the bag') && h.has('main', 'Cheese') && !h.has('main', 'Jam')); } },
      { t: 'main was tested at the end, and it\'s green', f: function (s, h) { return (h.on === 'main' && h.w.tested.length >= 4 && h.test()); } }
    ],
      hint: '<code>git switch</code> to each branch, <code>npm test</code>. A second merge may ask for a commit of its own; that\'s normal.',
      solution: `git switch ines
npm test
git switch bea
! npm test
git switch tomas
npm test
git switch main
git merge ines
git merge tomas
npm test`
    }
  ],
  quiz: [
    { q: 'Why one command and not five?', options: ['So that nobody forgets one, and so that it means the same everywhere', 'Because five commands are too expensive', 'Because the server can only do one'], answer: 0, explain: '"Is it finished?" then has exactly one answer.' },
    { q: 'A test fails about every tenth time, without a reason. What happens if you leave it?', options: ['Nothing', 'Everybody learns to ignore red, the agent too', 'It repairs itself as soon as enough other tests are added'], answer: 1, explain: 'Repair it or throw it out. Red has to mean something.' },
    { q: 'The whole check takes twelve minutes. What do you do?', options: ['Run it only on Fridays', 'Leave out the slowest tests for good, since they rarely find anything', 'A quick part for every change, the complete one on the server'], answer: 2, explain: 'What takes too long doesn\'t get run.' }
  ],
  project:
  {
    id: 'one-command-p',
    title: 'Your one command',
    instructions: `<p>Set up one command in your project that checks everything.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s in it, in which order?', placeholder: '...', rows: 4 }, { label: '2. How long does it take?', placeholder: '...', rows: 4 }, { label: '3. What did you leave out, and where does it run instead?', placeholder: '...', rows: 4 }, { label: '4. Where does it say that it has to be run?', placeholder: '...', rows: 4 }, { label: '5. A test that flickers: what will become of it?', placeholder: '...', rows: 4 }],
    checklist: ['The server calls exactly the same command', 'It takes less than a minute'],
    model: `<p><b>In it:</b> formatter, linter, tests, build.</p>
<p><b>Takes:</b> 14 seconds.</p>
<p><b>Left out:</b> the pictures of the pages. They run on the server, only on pull requests.</p>
<p><b>Says so:</b> first line in AGENTS.md.</p>
<p><b>Flickers:</b> "upload" failed when the network was slow. Now with a file from the disk.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
