window.LESSONS.push({
  id: 'what-is-ci',
  title: 'What continuous integration is',
  summary: 'Merging small changes often, checking each one automatically, and keeping main green.',
  sections: [
    {
      heading: 'The two letters',
      html: `
<p><b>Continuous integration</b> (CI) means: everybody brings their work together in one place, at least once a day, and a machine checks every time whether it still fits. The second half, <b>CD</b>, delivers the result. It follows in the next chapter. Together they form the <b>CI/CD pipeline</b>, the conveyor belt of DevOps.</p>
<p>A tool alone is not CI. A team with a fine pipeline and branches that live for a month has a build server, but no continuous integration.</p>
`
    },
    {
      heading: 'What the machine does for each change',
      html: `
<ol><li>It fetches the code on a <b>fresh</b> machine. Nothing is left over from yesterday.</li><li>It installs the dependencies exactly as the lock file says.</li><li>It runs the checks: formatting, tests, security.</li><li>It builds the result.</li><li>It reports green or red to the pull request, within minutes.</li></ol>
<p>The fresh machine is the point. "It works on my laptop" often means that something is installed there which nobody remembers.</p>
`
    },
    {
      heading: 'The rule of the red light',
      html: `
<p>When <code>main</code> is red, repairing it comes before all other work. There are two ways: a quick repair, or <b>taking the change back</b>. Taking back is no shame. It makes everybody else free again, and you can look for the mistake in peace.</p>
<p>A pipeline that is red for days teaches people to ignore it. Then you have the cost of CI without the benefit.</p>
`
    },
    {
      heading: 'Three numbers of a healthy pipeline',
      html: `
<div class="tbl"><table><tr><th>Number</th><th>Goal</th><th>Why</th></tr><tr><td>Time until the answer</td><td>Under 10 minutes</td><td>Longer, and people begin something else</td></tr><tr><td>Share of green runs on main</td><td>Over 95 %</td><td>Otherwise nobody trusts it</td></tr><tr><td>Time to repair main</td><td>Under an hour</td><td>A red main stops the team</td></tr></table></div>
`,
      tip: 'Try it before you push: the same commands that the pipeline runs should work on your laptop, for example <code>npm test</code>.'
    }
  ],
  exercises: [
    {
      id: 'what-is-ci-1',
      title: 'A red main',
      instructions: `<p>Someone merged a change, and the last run on <code>main</code> is red. Find the change that did it and take it back with <code>git revert</code>, so that <code>main</code> is green again. Do not repair the code itself: it is Friday, and the author is on the train.</p>`,
      kind: 'ops',
      open: ["src/price.js"],
      boards: ["hub","git"],
      world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Start the café', CAFE.files(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n'))], ['Give a bigger discount', { 'src/price.js': 'function total(price, count) {\n  const sum = price * count;\n  return count >= 5 ? sum * 9 : sum;\n}\n\nmodule.exports = { total };\n' }], ['Describe the café', { 'README.md': '# Harbour Cafe\n' }]] }, hub: {}}; },
      run: `gh workflow list
git commit --allow-empty -m "Start the checks"
git push`,
      goals: [
      { t: 'You read why the run failed', f: function (w, h) { return (w.log.some(function (l) { return /gh run view/.test(l.line) && /five pieces/.test(l.out); })); } },
      { t: 'The change was taken back with a revert', f: function (w, h) { return (w.git.repo.chain(w.git.repo.refs.main).some(function (c) { return /^Revert "Give a bigger discount"/.test(c.msg); })); } },
      { t: 'main on GitHub is green', f: function (w, h) { return (h.run().conclusion === 'success' && h.run().ref === 'main'); } }
    ],
      hint: '<code>gh run view --log-failed</code> shows the failing test. <code>git log --oneline</code> shows which commit touched the discount. <code>git revert --no-edit ID</code> makes the opposite commit.',
      solution: { run: `gh run list
gh run view --log-failed
git log --oneline
git revert --no-edit HEAD~2
git push
gh run watch` }
    }
  ],
  quiz: [
    { q: 'Which team does continuous integration?', options: ['The one with the newest build server', 'The one that merges small changes daily and has each checked automatically', 'The one that tests everything before the yearly release', 'The one that never uses branches'], answer: 1, explain: 'CI is a habit first and a tool second.' },
    { q: 'Why does each run start on a fresh machine?', options: ['It is faster', 'So that nothing depends on leftovers or on somebody\'s own setup', 'Old machines are not allowed', 'To save disk space'], answer: 1, explain: 'What works on an empty machine works everywhere.' },
    { q: '<code>main</code> is red, and the author is not there. What is the best first step?', options: ['Wait for the author', 'Switch the failing test off', 'Take the change back, so that everybody can work again', 'Tell everyone to stop using main'], answer: 2, explain: 'The change is not lost. It comes back once it is repaired.' }
  ],
  project:
  {
    id: 'what-is-ci-p',
    title: 'A pipeline for your own project',
    instructions: `<p>Think of a project you know, your own or one from work. Plan its CI on one page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What should be checked for every change?', placeholder: 'Name three to five checks', rows: 4 }, { label: 'In which order, and why?', placeholder: 'The fastest first', rows: 4 }, { label: 'How long may it take?', placeholder: 'A number in minutes', rows: 4 }, { label: 'What happens when main is red?', placeholder: 'Who does what, within which time?', rows: 4 }],
    checklist: ['Every check could run on an empty machine', 'The most frequent mistake is found first', 'There is a clear rule for a red main'],
    model: `<p><b>Checks:</b> formatting and linter, unit tests, one test with a real database, build of the website, search for passwords in the code.</p>
<p><b>Order:</b> linter and password search first (20 seconds), then unit tests (1 minute), then database test and build side by side (3 minutes).</p>
<p><b>Time:</b> an answer within 5 minutes.</p>
<p><b>Red main:</b> whoever merged last looks at it within 15 minutes. If the reason is not clear by then, the change is taken back. Anybody may do that without asking.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
