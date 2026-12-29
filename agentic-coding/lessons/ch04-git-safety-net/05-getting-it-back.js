window.LESSONS.push({
  id: 'getting-it-back',
  title: 'Getting work back',
  summary: 'Restore, revert, and the commits that seemed lost.',
  sections: [
    {
      heading: 'Take a breath first',
      html: `
<p>When something is gone, the second mistake is usually worse than the first one. So: hands off the keyboard, stop the agent, and look: <code>git status</code>, <code>git log --oneline</code>, <code>git reflog</code>. All three only look.</p>
<p>And don't tell the agent "Repair that quickly!". An agent in a hurry likes to use <code>git reset --hard</code>, and that's exactly the command that makes the rest disappear too.</p>
`
    },
    {
      heading: 'The four ropes',
      html: `
<div class="tbl"><table><tr><th>What happened</th><th>Rope</th></tr><tr><td>A file is broken, not committed yet</td><td><code>git restore file</code></td></tr><tr><td>A file should be as it was three commits ago</td><td><code>git restore --source=HEAD~3 file</code></td></tr><tr><td>A commit was wrong, and others already have it</td><td><code>git revert &lt;commit&gt;</code>: a new commit that undoes it</td></tr><tr><td>A commit or branch has "disappeared"</td><td><code>git reflog</code>, and then <code>git branch rescue &lt;commit&gt;</code></td></tr></table></div>
<p><code>revert</code> is the polite one: nothing gets deleted, the history shows both. <code>reset --hard</code> is the rough one: it moves the branch back and overwrites your files. Only for what is yours alone, and only when you know what you're throwing away.</p>
`
    },
    {
      heading: 'What reflog knows',
      html: `
<p>Git remembers every place where you've been, for some weeks, even if no branch points there any more. A commit that has been "lost" by a <code>reset</code> or by deleting a branch is almost always still there. Only what was <b>never committed</b> is really gone. That's where this chapter comes full circle.</p>
`
    }
  ],
  exercises: [
    {
      id: 'getting-it-back-1',
      title: 'Rescue the afternoon, part 1',
      instructions: `<p>The agent wanted to "start over cleanly" and ran <code>git reset --hard</code>. An afternoon's work seems to be gone.</p>`,
      kind: 'git',
      task: '<p>On this branch, there were two more commits until a minute ago: "Orders by stall" and "Print the list". Find them, and bring the branch back to that state.</p>',
files: { 'src/list.js': 'export function byStall(orders) {\n  return [];\n}' },
git: { log: [['Start the list', null], ['Orders by stall', { 'src/list.js': 'export function byStall(orders, stall) {\n  return orders.filter((o) => o.stall === stall);\n}\n' }], ['Print the list', { 'src/print.js': 'export function print(orders) {\n  return orders.map((o) => o.qty + \' x \' + o.item).join(\', \');\n}\n' }]] },
run: 'git reset --hard HEAD~2',
tips: ['git log --oneline', 'git reflog', 'git branch rescue HEAD@{1}', 'git merge rescue'],
      goals: [
      { t: 'You found the lost commits in the reflog', f: function (s, h) { return (h.ran(/git reflog/)); } },
      { t: '"Print the list" is on main again', f: function (s, h) { return (h.has('main', 'Print the list')); } },
      { t: 'The file src/print.js is there', f: function (s, h) { return (/qty/.test(h.file('src/print.js'))); } }
    ],
      hint: '<code>git reflog</code> lists the places with their numbers. Copy the seven characters of "Print the list" and give them a branch: <code>git branch rescue &lt;number&gt;</code>. Then <code>git merge rescue</code>.',
      solution: `git log --oneline
git reflog
git branch rescue HEAD@{1}
git merge rescue`
    },
    {
      id: 'getting-it-back-2',
      title: 'Rescue the afternoon, part 2',
      instructions: `<p>One commit was wrong, but two good ones have come after it, and Sam already has them all. So you can't just move the branch back.</p>`,
      kind: 'git',
      task: '<p>The commit <b>"Allow orders until Saturday"</b> is wrong. Take back <b>only this one</b>, and keep the others. The history mustn\'t be rewritten, because Sam works with it.</p>',
files: { 'src/closing.js': 'export const CLOSES = 114;', 'README.md': '# Market Day', 'test/closing.test.js': 'test(\'closes on Friday at 18:00\', () => {\n  expect(CLOSES).toBe(114);\n});' },
git: { log: [['Close on Friday', null], ['Allow orders until Saturday', { 'src/closing.js': 'export const CLOSES = 128;\n' }, 'ana'], ['Explain the start', { 'README.md': '# Market Day\n\nStart with npm run dev.\n' }], ['Add the honey stall', { 'src/honey.js': 'export const honey = 650;\n' }]] },
tips: ['git log --oneline', 'npm test', 'git show HEAD~2', 'git revert HEAD~2'],
      goals: [
      { t: 'The test for the closing time is green again', f: function (s, h) { return (h.ran(/git revert/) && h.test()); } },
      { t: 'The two good commits are still there', f: function (s, h) { return (h.has('main', 'Add the honey stall') && h.has('main', 'Explain the start') && h.msgs('main').length === 5); } },
      { t: 'The wrong commit can still be seen in the history', f: function (s, h) { return (h.has('main', 'Allow orders until Saturday') && h.msgs('main').length === 5); } }
    ],
      hint: '<code>git log --oneline</code> shows you its number. It\'s the third from the top, so <code>HEAD~2</code>.',
      solution: `git log --oneline
git show HEAD~2
git revert HEAD~2
npm test`
    }
  ],
  quiz: [
    { q: 'A wrong commit is already with your colleagues. What do you take?', options: ['git reset --hard', 'git revert', 'Delete the repository and clone it again'], answer: 1, explain: 'It adds a commit that undoes the wrong one. Nobody\'s history breaks.' },
    { q: 'Where do you look for a commit that no branch points to any more?', options: ['In git reflog', 'In the bin of the computer', 'It\'s gone for good'], answer: 0, explain: 'It remembers where you\'ve been for some weeks.' },
    { q: 'What\'s really lost?', options: ['Everything after a reset', 'A deleted branch', 'What was never committed'], answer: 2, explain: 'That\'s why you commit before you ask.' }
  ],
  project:
  {
    id: 'getting-it-back-p',
    title: 'An emergency card',
    instructions: `<p>Write a card that you can use when your hands are shaking.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The first three commands: only look', placeholder: '...', rows: 4 }, { label: '2. "A file is broken"', placeholder: '...', rows: 4 }, { label: '3. "A commit was wrong"', placeholder: '...', rows: 4 }, { label: '4. "A branch has disappeared"', placeholder: '...', rows: 4 }, { label: '5. What I\'ll never do in a hurry', placeholder: '...', rows: 4 }, { label: '6. What I tell the agent, word for word', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried every command once in a practice folder', 'The card fits on one page'],
    model: `<p><b>Look:</b> git status, git log --oneline, git reflog.</p>
<p><b>File:</b> git restore name.</p>
<p><b>Commit:</b> git revert number. A new commit, nothing disappears.</p>
<p><b>Branch:</b> git reflog, then git branch rescue number.</p>
<p><b>Never in a hurry:</b> reset --hard, clean -f, push --force.</p>
<p><b>To the agent:</b> "Something is missing. Look only: status, log, reflog. Tell me what you find, and change nothing."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
