window.LESSONS.push({
  id: 'small-commits',
  title: 'Small commits that explain',
  summary: 'Splitting an agent\'s work into steps that a person can read.',
  sections: [
    {
      heading: 'One big lump',
      html: `
<p>"Add the closing time" is what it says. Inside: the rule for the closing time, a new page for Mara, 14 renamed variables, and a library in a new version. Four things in one commit.</p>
<p>Whoever reviews this has to hold all four in their head. And if the library causes trouble on Friday, you can't take back the library alone. You take back everything, the closing time too.</p>
`
    },
    {
      heading: 'One reason, one commit',
      html: `
<p>A good commit has <b>one reason</b>. The test for it: can you describe it in a sentence without "and"?</p>
<ul><li>"Close orders on Friday at 18:00" is one</li><li>"Close orders and rename variables and update the library" is three</li></ul>
<p>And it says <b>why</b>, not only what. What changed is in the diff. Why isn't written anywhere else:</p>
`,
      examples: [
        { caption: 'A message that still helps in a year', noRun: true, lang: 'text', code: `Close orders on Friday at 18:00

Abel starts baking at 19:00 and needs an hour for the list.
Exactly 18:00 still counts as in time: Mara, 14 January.` }
      ]
    },
    {
      heading: 'Let the agent do the splitting',
      html: `
<p>You don't have to do this by hand. Say so at the beginning: "Make one commit per step, each with green tests." Or at the end: "Split this change into commits, one reason each, and show me the list first." Agents are good at that. You only decide on the list.</p>
`,
      tip: 'Renaming and formatting always go into a commit of their own. They touch many lines and mean little. Mixed with a real change, they hide it.'
    }
  ],
  exercises: [
    {
      id: 'small-commits-1',
      title: 'Three commits out of one lump',
      instructions: `<p>The agent has done three things and committed nothing. Turn it into three commits, each with one reason.</p>`,
      kind: 'git',
      task: '<p>Look with <code>git status</code>. Three things belong together: <code>src/closing.js</code> with its test (the closing time), <code>src/pages/mara.js</code> (a page for Mara), and <code>README.md</code> (a note). Make three commits out of them, with messages that say what it\'s about.</p>',
files: { 'src/stalls.js': 'export const stalls = [];', 'README.md': '# Market Day' },
git: { log: [['Start', null]] },
run: 'printf "export function closed(hour) {\\n  return hour > 114;\\n}\\n" > src/closing.js\nmkdir -p test src/pages\nprintf "test(\'friday 18:00 is in time\', () => {\\n  expect(closed(114)).toBe(false);\\n});\\n" > test/closing.test.js\nprintf "export const title = \'Orders of the week\';\\n" > src/pages/mara.js\necho "Orders close on Friday at 18:00." >> README.md',
tips: ['git status', 'git add src/closing.js test/closing.test.js', 'git commit -m "Close orders on Friday at 18:00"', 'git add src/pages/mara.js', 'git log --oneline'],
      goals: [
      { t: 'The closing time and its test are together in one commit', f: function (s, h) { return ((function () { var R = h.w.git.repo, L = R.chain(h.head('main')); return L.some(function (c) { var p = c.parents[0] ? R.commits[c.parents[0]].tree : null; if (!p) return false; var n = Object.keys(c.tree).filter(function (f) { return p[f] !== c.tree[f]; }).sort().join(); return n === 'src/closing.js,test/closing.test.js'; }); })()); } },
      { t: 'Three commits have been added, each with only its own files', f: function (s, h) { return ((function () { var R = h.w.git.repo, L = R.chain(h.head('main')); return L.length === 4 && L.slice(0, 3).every(function (c) { var p = R.commits[c.parents[0]].tree; return Object.keys(c.tree).filter(function (f) { return p[f] !== c.tree[f]; }).length <= 2; }); })()); } },
      { t: 'Nothing is left over', f: function (s, h) { return (h.msgs('HEAD').length > 1 && h.clean); } }
    ],
      hint: '<code>git add</code> with names of files, not with a dot.',
      solution: `git status
git add src/closing.js test/closing.test.js
git commit -m "Close orders on Friday at 18:00"
git add src/pages/mara.js
git commit -m "Add a page with the orders of the week"
git add README.md
git commit -m "Say in the README when orders close"
git log --oneline`
    }
  ],
  quiz: [
    { q: 'How do you notice that a commit is too big?', options: ['It has more than ten lines', 'The description needs an "and"', 'It was made in the afternoon'], answer: 1, explain: 'One reason, one commit.' },
    { q: 'Why does renaming go into a commit of its own?', options: ['It touches many lines and would hide the real change', 'Because Git can\'t do it otherwise', 'So that there are more commits'], answer: 0, explain: 'Whoever reviews then knows: in this one, nothing happens.' },
    { q: 'What belongs in the message that can\'t be seen in the diff?', options: ['The names of the files', 'The number of lines', 'Why'], answer: 2, explain: 'In a year, that\'s the only thing you\'ll look for.' }
  ],
  project:
  {
    id: 'small-commits-p',
    title: 'Rewrite five messages',
    instructions: `<p>Take the last five commit messages from one of your projects, or from a project on the internet.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The five, as they are', placeholder: '...', rows: 4 }, { label: '2. Which ones need an "and"? How would you split them?', placeholder: '...', rows: 4 }, { label: '3. Two of them rewritten, with the reason', placeholder: '...', rows: 4 }, { label: '4. What would you ask an agent for, so that it does that by itself?', placeholder: '...', rows: 4 }],
    checklist: ['The rewritten ones say why', 'The sentence for the agent is short enough for the project\'s rules'],
    model: `<p><b>Five:</b> "fix", "fix 2", "new design and fixes", "wip", "final".</p>
<p><b>And:</b> the third. A commit for the design, one per repair.</p>
<p><b>New:</b> "Show names with umlauts correctly. The file was read as Latin-1, ever since the import from the old list." And: "Bigger buttons: Karl always hit the wrong one."</p>
<p><b>For the agent:</b> "One reason per commit. First line: what. Then: why. Renaming and formatting go separately."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
