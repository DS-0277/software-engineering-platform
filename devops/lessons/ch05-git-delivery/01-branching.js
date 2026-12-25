window.LESSONS.push({
  id: 'branching',
  title: 'Branching strategies',
  summary: 'Trunk-based work, GitHub flow and release branches, and why long-lived branches hurt.',
  sections: [
    {
      heading: 'Git is where delivery begins',
      html: `
<p>Every release in this course starts with a commit. How a team uses branches therefore decides how fast it can deliver. If commits, branches and merges are new to you, start with the Git chapter of <a href="../frameworks-libraries-tools/index.html">Frameworks, Libraries & Tools</a>. Here the question is a different one: <b>which rules does a team need</b>?</p>
`
    },
    {
      heading: 'Three ways to work',
      html: `
<div class="tbl"><table><tr><th>Strategy</th><th>How it works</th><th>Fits</th></tr><tr><td><b>Trunk-based</b></td><td>Everybody merges into <code>main</code> at least once a day, in tiny branches or directly. Unfinished work hides behind a switch</td><td>Teams with good automatic tests</td></tr><tr><td><b>GitHub flow</b></td><td>A short branch for each change, a pull request, a review, merge into <code>main</code>, release from <code>main</code></td><td>Most teams. This course uses it</td></tr><tr><td><b>Release branches</b></td><td>A branch such as <code>release/2.4</code> is kept alive for customers who stay on that version</td><td>Apps installed at customers, libraries</td></tr></table></div>
<p>An older recipe called Gitflow, with <code>develop</code>, <code>release</code>, <code>hotfix</code> and <code>feature</code> branches, still lives in many companies. It was made for software that ships a few times a year. For a website it adds waiting without any gain.</p>
`
    },
    {
      heading: 'Why long branches hurt',
      html: `
<p>While you work on your branch, <code>main</code> moves on. The longer you wait, the more both sides change in the same places, and the bigger the <b>merge conflict</b>. Two developers who merge every day meet small, easy conflicts. Two who merge after six weeks meet each other's whole month.</p>
<p>There is also a hidden conflict that Git cannot see: you rename a function, your colleague uses the old name in a new place. Both branches are fine alone, broken together. Only merging early and testing the result finds that.</p>
`
    },
    {
      heading: 'How to merge unfinished work',
      html: `
<p>"But my feature takes three weeks!" Then merge it in pieces. Put the new code behind a <b>feature flag</b>: a switch that is off for everybody until the feature is ready. The code is in <code>main</code>, tested and deployed, but nobody sees it. You will build this in Chapter 19.</p>
`,
      tip: 'Look at the age of your open branches: <code>git branch --sort=committerdate -v</code>. Everything older than a few days is a risk that grows.'
    }
  ],
  exercises: [
    {
      id: 'branching-1',
      title: 'One change, the GitHub way',
      instructions: `<p>Raise the price of the bun from 3.20 to 3.40, using GitHub flow:</p>
<ol><li>Create the branch <code>bun-price</code> from <code>main</code>.</li><li>Change <code>menu.txt</code>, commit, and push the branch.</li><li>Open a pull request and merge it with a squash merge.</li></ol>`,
      kind: 'ops',
      open: ["menu.txt"],
      boards: ["hub","git"],
      world: function () { return {cwd: 'cafe', lite: true, git: { user: 'maya', log: [['Add the menu', { 'menu.txt': 'bun 3.20\ntea 2.90\n' }]] }, hub: {}}; },
      goals: [
      { t: 'A branch bun-price was pushed', f: function (w, h) { return (w.log.some(function (l) { return /git push/.test(l.line) && !l.code && /bun-price/.test(l.out); })); } },
      { t: 'A pull request was merged', f: function (w, h) { return (w.hub.prs.some(function (p) { return p.head === 'bun-price' && p.state === 'merged'; })); } },
      { t: 'main on GitHub has the new price', f: function (w, h) { return (/bun 3\.40/.test((w.hub.repo.commits[w.hub.repo.refs.main].tree || {})['menu.txt'] || '')); } }
    ],
      hint: '<code>git switch -c bun-price</code>, edit, <code>git commit -am "Raise the bun price"</code>, <code>git push -u origin bun-price</code>, <code>gh pr create --fill</code>, <code>gh pr merge --squash</code>.',
      solution: { run: `git switch -c bun-price
sed -i 's/bun 3.20/bun 3.40/' menu.txt
git commit -am "Raise the bun price"
git push -u origin bun-price
gh pr create --fill
gh pr merge --squash --delete-branch
git log --oneline` }
    },
    {
      id: 'branching-2',
      title: 'Solve the conflict',
      instructions: `<p>Your branch <code>summer-menu</code> has waited for two weeks. Meanwhile Sam changed the same line in <code>main</code>. Bring <code>main</code> into your branch, solve the conflict, and push.</p>
<p>Decision of the kitchen: the bun costs <b>3.40</b>, and it is called <b>cinnamon bun</b>.</p>`,
      kind: 'ops',
      open: ["menu.txt"],
      boards: ["git"],
      world: function () { return {cwd: 'cafe', lite: true, git: { user: 'maya', log: [['Add the menu', { 'menu.txt': 'bun 3.20\ntea 2.90\n' }], ['Raise the bun price', { 'menu.txt': 'bun 3.40\ntea 2.90\n' }]], branches: { 'summer-menu': [['Rename the bun', { 'menu.txt': 'cinnamon bun 3.20\ntea 2.90\n' }], 0] }, on: 'summer-menu' }, hub: {}}; },
      goals: [
      { t: 'The conflict is solved as the kitchen wants', f: function (w, h) { return (/^cinnamon bun 3\.40$/m.test(h.file('menu.txt')) && !/[<>=]{7}/.test(h.file('menu.txt'))); } },
      { t: 'main is part of your branch now, and nothing is left open', f: function (w, h) { return ((function () { var R = w.git.repo; return R.has(R.refs['summer-menu'], R.refs.main) && !w.git.merging; })()); } }
    ],
      hint: '<code>git merge main</code> reports the conflict. The file then shows both versions between the marks. Write the line you want, delete the marks, then <code>git add</code> and <code>git commit</code>.',
      solution: { run: `git merge main
cat menu.txt
printf 'cinnamon bun 3.40\\ntea 2.90\\n' > menu.txt
git add menu.txt
git commit -m "Merge main, keep the new name and price"
git log --oneline --graph` }
    }
  ],
  quiz: [
    { q: 'What is the main risk of a branch that lives for six weeks?', options: ['Git deletes it', 'Both sides change a lot, and joining them becomes hard and dangerous', 'It uses too much disk space', 'Nobody may commit to it'], answer: 1, explain: 'Merge pain grows faster than time. Small and often is cheaper.' },
    { q: 'In trunk-based development, how do you handle a feature that takes three weeks?', options: ['Keep it on your laptop until it is done', 'Stop all other work', 'Merge it in small pieces, hidden behind a feature flag', 'Create a second repository'], answer: 2, explain: 'Merging and showing to users are two different decisions.' },
    { q: 'When are long-lived release branches the right choice?', options: ['For every website', 'When customers keep using old versions that you must still repair', 'When a team has only one developer', 'When there are no tests'], answer: 1, explain: 'A phone app or a library has many versions in use. A website has one.' }
  ],
  project:
  {
    id: 'branching-p',
    title: 'Choose the rules for the café',
    instructions: `<p>Three developers work on Harbour Café. Today everybody has a private branch that is merged "when it is ready", usually after a month. Merging takes a full day, and something always breaks.</p>
<p>Write the team's new branch rules.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The strategy you choose, and why', placeholder: 'Name one of the three', rows: 4 }, { label: 'How long a branch may live', placeholder: 'A number, and what happens when it is too short', rows: 4 }, { label: 'What must be true before a merge', placeholder: 'Tests, review', rows: 4 }, { label: 'What happens to features that take longer', placeholder: 'How do they get into main unfinished?', rows: 4 }],
    checklist: ['The rules fit on half a page', 'A branch lives for days, not weeks', 'Unfinished work has a way into main'],
    model: `<p><b>Strategy:</b> GitHub flow. The café is a website with one version in use, so release branches would only cost time.</p>
<p><b>Lifetime:</b> a branch lives for two days at most. If a task does not fit, we cut it into smaller pieces before we start.</p>
<p><b>Before a merge:</b> the automatic tests are green, one other person has read the change, and the branch is up to date with <code>main</code>.</p>
<p><b>Larger features:</b> they go into <code>main</code> piece by piece behind a feature flag that is off for guests. On the day the feature is ready, we switch the flag on. That is not a release, only a setting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
