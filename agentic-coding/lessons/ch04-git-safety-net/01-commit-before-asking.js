window.LESSONS.push({
  id: 'commit-before-asking',
  title: 'Commit before you ask',
  summary: 'A clean start makes every change visible.',
  sections: [
    {
      heading: 'Two people at one desk',
      html: `
<p>Imagine you share a desk with somebody. You've got your papers lying around, half finished. The other one comes, works for ten minutes and leaves. What on this desk is from whom?</p>
<p>That's exactly what happens when you let an agent loose on uncommitted changes. Later, you see one big diff, and in it your own half-finished ideas are mixed with the agent's. If you undo its work, you undo yours too.</p>
`
    },
    {
      heading: 'The habit',
      html: `
<p><b>Before each task: commit.</b> Even if it's not beautiful. Even if it's only "Half-finished closing time, tests red". You can tidy up commits later, but you can't bring back what was never in there.</p>
<p><code>git status</code> before the first message, <code>git diff</code> after the last one. Between those two there's only the agent.</p>
`,
      examples: [
        { caption: 'The rhythm of a day', noRun: true, lang: 'console', code: `$ git status                 # clean? if not:
$ git add . && git commit -m "Before: sort the stalls"
  ... the agent works ...
$ git diff                   # this is all the agent's
$ npm test
$ git add . && git commit -m "Sort the stalls by name"` }
      ],
      tip: 'If you can\'t make up your mind about half-finished work: <code>git stash</code> puts it aside, and <code>git stash pop</code> brings it back. But don\'t leave it there for long. A stash is a drawer without a label.'
    }
  ],
  exercises: [
    {
      id: 'commit-before-asking-1',
      title: 'Send Ana away, with a clean desk',
      instructions: `<p>You've begun something yourself, and now an agent called Ana is to add a price list. Make sure that you can throw away her work without losing yours.</p>`,
      kind: 'git',
      task: '<p>In <code>src/stock.js</code> there\'s a new line of yours that hasn\'t been committed. Save it first. Then send Ana: <code>agent ana "add a price list"</code>. Look at what she changed. Her work isn\'t good: throw it away, <b>and yours has to survive</b>.</p>',
files: { 'src/stock.js': 'export function left(stock, sold) {\n  return stock - sold;\n}', 'test/stock.test.js': 'test(\'what is left\', () => {\n  expect(left(40, 31)).toBe(9);\n});' },
git: { log: [['Count the stock', null]] },
run: 'echo "// never below zero: ask Abel" >> src/stock.js',
agents: { ana: { dirty: true, files: { 'src/stock.js': function (t) { return t.replace('stock - sold', 'stock - sold - 1'); }, 'src/prices.js': 'export const prices = { rye: 999 };' }, say: 'I\'ve added the price list, and corrected the stock on the way.' } },
tips: ['git status', 'git add .', 'git commit -m "Note about the stock"', 'agent ana "add a price list"', 'git diff', 'git restore .', 'git clean -f'],
      goals: [
      { t: 'Your line is committed before Ana starts', f: function (s, h) { return (h.sent.length && /ask Abel/.test(h.at('HEAD', 'src/stock.js'))); } },
      { t: 'You looked at Ana\'s changes', f: function (s, h) { return (h.sent.length && h.w.log.some(function (l, i) { return /git (diff|status)/.test(l.line) && h.w.log.slice(0, i).some(function (x) { return /^agent /.test(x.line); }); })); } },
      { t: 'Her work is gone, yours is still there', f: function (s, h) { return (h.sent.length > 0 && h.clean && /ask Abel/.test(h.file('src/stock.js')) && !/- 1/.test(h.file('src/stock.js')) && !h.file('src/prices.js')); } }
    ],
      done: 'Two commands, and the desk is yours again.',
      hint: '<code>git restore .</code> brings back changed files. New files aren\'t known to Git yet; <code>git clean -f</code> removes them.',
      solution: `git status
git add .
git commit -m "Note about the stock"
agent ana "add a price list"
git status
git diff
git restore .
git clean -f`
    }
  ],
  quiz: [
    { q: 'Why commit before the agent begins?', options: ['So that its changes can be told apart from yours, and thrown away on their own', 'Because Git asks for it', 'So that the agent works faster, because it only reads the files changed since the last commit'], answer: 0, explain: 'One desk, one person at a time.' },
    { q: 'Your work is only half finished. May you commit it?', options: ['No, only finished work belongs in Git', 'Yes, on your branch, with an honest name', 'Only on Fridays'], answer: 1, explain: 'You can tidy up later. What was never saved can\'t be saved later.' },
    { q: 'After the agent has worked, <code>git status</code> shows new, unknown files. How do you get rid of them?', options: ['git restore ., which puts everything back the way it was', 'By hand, one by one', 'git clean -f, after you\'ve looked at what they are'], answer: 2, explain: 'Restore only knows files that Git already knows.' }
  ],
  project:
  {
    id: 'commit-before-asking-p',
    title: 'A day in your own rhythm',
    instructions: `<p>Go through one working day with an agent, or imagine one, and write down where you'd commit.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The tasks of the day', placeholder: '...', rows: 4 }, { label: '2. The commit before each one: what would it be called?', placeholder: '...', rows: 4 }, { label: '3. The commit after each one', placeholder: '...', rows: 4 }, { label: '4. Where would I have been tempted to skip it?', placeholder: '...', rows: 4 }, { label: '5. What would have happened then, at worst?', placeholder: '...', rows: 4 }],
    checklist: ['Every task has a point to which I can go back', 'The names say what changed, not when'],
    model: `<p><b>Tasks:</b> search on the page, repair the date, new photo.</p>
<p><b>Before:</b> "Before: search". It's not pretty, but it's honest.</p>
<p><b>After:</b> "Search by name", "Show the date in the right order", "New photo of the group".</p>
<p><b>Tempted:</b> with the photo. Only one file, after all!</p>
<p><b>At worst:</b> the agent "optimises" the photo, and the original is gone. It was only there.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
