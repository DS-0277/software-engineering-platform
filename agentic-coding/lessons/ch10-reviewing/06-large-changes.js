window.LESSONS.push({
  id: 'large-changes',
  title: 'Large changes',
  summary: 'Splitting them up, risk levels, and what needs every line.',
  sections: [
    {
      heading: '1,400 lines',
      html: `
<p>Nobody reviews 1,400 lines properly. After 200 to 400 lines, attention drops, that has been known for a long time. After that, you're only scrolling. "Looks good to me" under 1,400 lines means: I was tired.</p>
<p>The first answer is therefore: <b>don't let it get that far.</b> Slices (5.2), small commits (4.4), a plan with stops (8.5). If it's already there, have it split up: "Divide this into parts that can be reviewed on their own. Rename separately from behaviour."</p>
`
    },
    {
      heading: 'Not every line is worth the same',
      html: `
<div class="tbl"><table><tr><th>Level</th><th>What</th><th>How to read</th></tr><tr><td>Red</td><td>Money, access, deletion, private data, migrations</td><td>Every line. Better two people</td></tr><tr><td>Yellow</td><td>Rules, interfaces between parts</td><td>The heart line by line, plus the tests</td></tr><tr><td>Green</td><td>Texts, layout, internal tools</td><td>Look at the result, skim the code</td></tr><tr><td>Grey</td><td>Generated files, lock files, renames</td><td>Check how it was made, not every line</td></tr></table></div>
<p>That's no licence for sloppiness. It's an honest answer to the fact that your attention is limited. <b>Spend it where a mistake is expensive.</b></p>
`,
      tip: 'Ask the author, that is the agent: "Sort your changes by risk, and tell me in which three places a mistake would be most expensive." You\'ll check the list, but it\'s a good beginning.'
    }
  ],
  exercises: [
    {
      id: 'large-changes-1',
      title: 'Which level?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Red', 'Yellow', 'Green', 'Grey'],
      items: [
      { text: 'A migration that merges two columns with phone numbers', bucket: 'Red', why: 'Can\'t simply be undone' },
      { text: 'Who is allowed to see the orders of a stall', bucket: 'Red', why: 'Private data' },
      { text: 'The discount from 5 bags on', bucket: 'Yellow', why: 'Money, but small and well testable' },
      { text: 'New texts on the start page', bucket: 'Green', why: 'You\'ll see them on the page' },
      { text: '3,000 lines in package-lock.json', bucket: 'Grey', why: 'Look at which packages were added, not at every line' },
      { text: 'vendor was renamed to stall in 60 files', bucket: 'Grey', why: 'Check the command, a few samples and the tests' }
    ]
    },
    {
      id: 'large-changes-2',
      title: 'Split the lump into three',
      instructions: `<p>On the branch <code>big</code> there's one single commit with three things: the rename, the rule and a new page. Make three commits out of it.</p>`,
      kind: 'git',
      task: '<p>You\'re on <code>big</code>. The last commit "Everything" has to be split up: <code>git reset HEAD~1</code> takes the commit back but leaves the files as they are. Then three commits: the names (<code>src/names.js</code>), the rule with its test (<code>src/rule.js</code>, <code>test/rule.test.js</code>), the page (<code>src/pages/bags.js</code>).</p>',
files: { 'src/names.js': 'export const vendor = 1;' },
git: { log: [['Start', null]], branches: { big: [['Everything', { 'src/names.js': 'export const stall = 1;\n', 'src/rule.js': 'export const from = 5;\n', 'test/rule.test.js': 'test(\'from 5 on\', () => {\n  expect(from).toBe(5);\n});\n', 'src/pages/bags.js': 'export const title = \'Bags\';\n' }]] } },
run: 'git switch big',
tips: ['git log --oneline', 'git reset HEAD~1', 'git status', 'git add src/names.js', 'git commit -m "Say stall instead of vendor"'],
      goals: [
      { t: '"Everything" no longer exists on the branch', f: function (s, h) { return (h.on === 'big' && !h.has('big', 'Everything')); } },
      { t: 'There are three commits instead, and nothing is left over', f: function (s, h) { return (h.msgs('big').length === 4 && h.clean); } },
      { t: 'The rule and its test are in one commit', f: function (s, h) { return ((function () { var R = h.w.git.repo, L = R.chain(h.head('big')); return L.some(function (c) { var p = c.parents[0] ? R.commits[c.parents[0]].tree : null; return p && Object.keys(c.tree).filter(function (f) { return p[f] !== c.tree[f]; }).sort().join() === 'src/rule.js,test/rule.test.js'; }); })()); } }
    ],
      hint: 'After <code>git reset HEAD~1</code>, <code>git status</code> shows all four files. Then <code>git add</code> with names, three times.',
      solution: `git reset HEAD~1
git add src/names.js
git commit -m "Say stall instead of vendor"
git add src/rule.js test/rule.test.js
git commit -m "Discount from 5 bags on"
git add src/pages/bags.js
git commit -m "Page for bags"`
    }
  ],
  quiz: [
    { q: 'How many lines can be reviewed attentively in one go?', options: ['Around 5,000', 'A few hundred', 'As many as you like, if you\'ve had coffee'], answer: 1, explain: 'After that, you\'re only scrolling.' },
    { q: 'What do you do with a rename in 60 files?', options: ['Read every line, because the mistake could be in the very last file', 'Refuse it', 'Check how it was done, look at a few samples, run the tests'], answer: 2, explain: 'Your eyes are needed at the red places.' },
    { q: 'What belongs in "red"?', options: ['Everything that involves money, access or deletion, or that can\'t be undone', 'Everything that\'s written in a new language', 'Long files'], answer: 0, explain: 'That\'s where a mistake is expensive. So that\'s where your minutes go.' }
  ],
  project:
  {
    id: 'large-changes-p',
    title: 'Your risk levels',
    instructions: `<p>Assign levels to the parts of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Red: which files or folders?', placeholder: '...', rows: 4 }, { label: '2. Yellow', placeholder: '...', rows: 4 }, { label: '3. Green', placeholder: '...', rows: 4 }, { label: '4. Grey', placeholder: '...', rows: 4 }, { label: '5. How do you make sure that nothing red gets through unread?', placeholder: '...', rows: 4 }],
    checklist: ['Everything that can\'t be undone is red', 'The levels are noted down in the project'],
    model: `<p><b>Red:</b> login, the export of addresses, migrations.</p>
<p><b>Yellow:</b> the rules for answers, the import.</p>
<p><b>Green:</b> texts, colours, my own evaluation.</p>
<p><b>Grey:</b> package-lock.json, pictures.</p>
<p><b>Make sure:</b> on GitHub, a CODEOWNERS file asks for my review of the red folders.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
