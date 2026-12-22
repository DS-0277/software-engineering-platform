// Frameworks, Libraries & Tools · Chapter 3 · Git and GitHub
window.LESSONS.push({
  id: 'gitmodel',
  title: 'How Git thinks: working tree, staging area, commits',
  summary: 'The mental model that makes every Git command make sense: three areas, commits as snapshots that point to parents, branches as movable labels, and HEAD as "where you are".',
  sections: [
    { heading: 'The problem', html: `<p>Most people learn Git as a list of magic commands: add, commit, push, and pray. Then one day <code>git status</code> shows something strange, a commit is "missing" on a teammate's machine, or a merge produces a mess, and the magic stops working. Git is actually a small, consistent model. Once you see it, the commands are just ways to move things between its parts.</p>` },
    { heading: 'How it works', html: `<ul><li>The <b>working tree</b> is the files on your disk that you edit.</li><li>The <b>staging area</b> (also called the <b>index</b>) is the next commit being prepared. <code>git add file</code> copies the file's current content into it.</li><li>The <b>local repository</b> (the hidden <code>.git</code> folder) stores <b>commits</b>. <code>git commit</code> turns the staging area into a permanent snapshot.</li><li>A <b>remote</b> such as GitHub (<code>origin</code>) is another copy of the repository. <code>git push</code> sends your commits there; <code>git pull</code> fetches others' commits and merges them.</li></ul><p>A commit is a full <b>snapshot</b> of the project plus a message, an author and a pointer to its <b>parent</b> commit(s). Commits form a chain (really a graph). A <b>branch</b> is just a named label pointing at one commit, and <b>HEAD</b> says which branch you are on. The 3D lab shows a change travelling through the areas to GitHub, CI and a teammate, and what happens when one file is left behind.</p>` },
    { heading: 'Under the hood', html: `<p>Git stores everything as <b>objects</b> named by a hash of their content: <b>blobs</b> (file contents), <b>trees</b> (folders listing blobs and other trees) and <b>commits</b> (a tree plus parents, author and message). Unchanged files are shared between snapshots, so snapshots are cheap. Because a commit's id is a hash of its content and its parent's id, changing any old commit changes every id after it: history is tamper-evident, and "rewriting history" really means creating new commits.</p><p>A branch is a tiny file in <code>.git/refs/heads/</code> containing one commit id. Committing moves the current branch label forward. <code>git status</code> compares three things: HEAD's snapshot vs the staging area ("changes to be committed") and the staging area vs the working tree ("changes not staged").</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git status
Changes not staged for commit:  modified: cart.js
Untracked files:                tax.js

$ git add cart.js tax.js      # copy both into the staging area
$ git status
Changes to be committed:        modified: cart.js
                                new file: tax.js
$ git commit -m "Add VAT to the cart total"
[main 4f1c2ab] Add VAT to the cart total
$ git push                    # send the commit to origin</code></pre><p>If you edit <code>cart.js</code> again after <code>git add</code>, the staged copy is the old one: <code>git status</code> shows the file in both lists. Add it again to stage the newest version.</p>` },
    { heading: 'In real tools', html: `<p>Git is the standard. GitHub, GitLab, Bitbucket and Azure Repos host remotes and add pull requests, CI and issues. VS Code's Source Control panel, JetBrains' Git tool window, GitHub Desktop and Xcode's and Android Studio's Git menus are all front ends to the same model: the "Changes" list is the working tree, "Staged Changes" is the index.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Forgetting to <code>git add</code> a new file, so the commit builds on your machine and fails everywhere else.</li><li>Thinking a commit is on GitHub before you push.</li><li>Thinking branches are copies of files. They are labels; switching rewrites the working tree.</li><li>Huge commits mixing unrelated changes, which are hard to review or undo.</li><li>Committing generated folders (<code>node_modules</code>, build output) or secrets: use <code>.gitignore</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Run <code>git status</code> before and after every add and commit.</li><li>Make small commits that do one thing, with a message saying why.</li><li>Use <code>git add -p</code> to stage parts of a file.</li><li>Add a <code>.gitignore</code> on day one.</li><li>Push often, so your work is backed up and visible.</li></ol>` }
  ],
  recap: [
    'Three local areas: working tree, staging area (index), repository.',
    'A commit is a snapshot with a parent pointer; ids are content hashes.',
    'A branch is a label on a commit; HEAD is where you are.',
    'Commits reach GitHub only when you push.',
    'git status compares HEAD, the index and the working tree.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'gitmodel-sort', title: 'Where is the change now?',
      instructions: '<p>For each moment, say where the newest version of the change lives.</p>',
      buckets: ['Working tree only', 'Staging area', 'Local commit, not pushed', 'On GitHub'],
      items: [
        { text: 'You saved cart.js in the editor', bucket: 'Working tree only', why: 'Not added yet.' },
        { text: 'You ran git add cart.js', bucket: 'Staging area', why: 'Ready for the next commit.' },
        { text: 'You ran git commit -m "..."', bucket: 'Local commit, not pushed', why: 'Only in your .git.' },
        { text: 'You ran git push and it succeeded', bucket: 'On GitHub', why: 'Sent to origin.' },
        { text: 'You created tax.js and committed without adding it', bucket: 'Working tree only', why: 'Untracked files are not in commits.' }
      ],
      hint: 'add → index, commit → .git, push → remote.'
    },
    {
      id: 'gitmodel-code', title: 'Compute git status',
      instructions: '<p>Write <code>gitStatus(head, index, work)</code>. Each argument maps file names to contents (<code>head</code> is the last commit\'s snapshot). Return <code>{ staged, unstaged, untracked }</code>, each a sorted array of file names: <b>staged</b> where index differs from head; <b>untracked</b> where a file is in work but not in index; <b>unstaged</b> where a file is in index and its work content differs (or it was deleted from work).</p>',
      starter: `function gitStatus(head, index, work) {

}

console.log(gitStatus({ 'a.js': '1' }, { 'a.js': '2' }, { 'a.js': '3', 'b.js': 'x' }));`,
      solution: `function gitStatus(head, index, work) {
  const names = [...new Set([...Object.keys(head), ...Object.keys(index), ...Object.keys(work)])].sort();
  const out = { staged: [], unstaged: [], untracked: [] };
  for (const f of names) {
    if (index[f] !== head[f]) out.staged.push(f);
    if (!(f in index) && f in work) out.untracked.push(f);
    else if (f in index && work[f] !== index[f]) out.unstaged.push(f);
  }
  return out;
}

console.log(gitStatus({ 'a.js': '1' }, { 'a.js': '2' }, { 'a.js': '3', 'b.js': 'x' }));`,
      tests: `
        test('clean', () => assertEqual(gitStatus({ a: '1' }, { a: '1' }, { a: '1' }), { staged: [], unstaged: [], untracked: [] }));
        test('both lists', () => assertEqual(gitStatus({ 'a.js': '1' }, { 'a.js': '2' }, { 'a.js': '3', 'b.js': 'x' }), { staged: ['a.js'], unstaged: ['a.js'], untracked: ['b.js'] }));
        test('new staged file', () => assertEqual(gitStatus({}, { n: 'x' }, { n: 'x' }), { staged: ['n'], unstaged: [], untracked: [] }));
        test('deleted from disk', () => assertEqual(gitStatus({ a: '1' }, { a: '1' }, {}), { staged: [], unstaged: ['a'], untracked: [] }));
      `,
      hint: 'Collect every name from the three objects, then apply the three comparisons.'
    }
  ],
  quiz: [
    { q: 'What does git add do?', options: ['Sends to GitHub', 'Copies the file\'s current content into the staging area', 'Creates a branch'], answer: 1, explain: 'It prepares the next commit.' },
    { q: 'A branch is:', options: ['A copy of all files', 'A label pointing at a commit', 'A remote server'], answer: 1, explain: 'Committing moves the label.' },
    { q: 'Why does changing an old commit change every later commit id?', options: ['Ids include the parent id in the hash', 'Git renumbers commits', 'It doesn\'t'], answer: 0, explain: 'Content-addressed history.' },
    { q: 'Your teammate can\'t see your commit. Most likely?', options: ['You did not push', 'GitHub is down', 'Commits are private'], answer: 0, explain: 'Commits are local until pushed.' },
    { q: 'HEAD is:', options: ['The newest commit on GitHub', 'Where you are: usually the current branch', 'The first commit'], answer: 1, explain: 'It points at a branch (or a commit when detached).' }
  ],
  project: {
    id: 'gitmodel-project', title: 'Explain Git to a new teammate', kind: 'decision',
    instructions: '<p>A designer joining your team will edit copy and images in the repo. Write a short explanation of the Git model and a safe daily routine for them.</p>',
    prompts: [{ label: 'The model in plain words.', rows: 4 }, { label: 'Their daily routine, step by step.', rows: 4 }],
    checklist: ['Explains working tree, staging and commits.', 'Explains push and pull with the remote.', 'Includes git status as a habit.', 'Small commits with clear messages.', 'Works on a branch, not main.'],
    model: '<p>Your folder is your workbench (working tree). <code>git add</code> puts chosen changes in a box ready to ship (staging). <code>git commit</code> seals the box with a label and keeps it in your local archive. <code>git push</code> ships sealed boxes to GitHub, where others can see them. Routine: <code>git switch main</code>, <code>git pull</code>, <code>git switch -c copy/pricing-page</code>; edit; <code>git status</code>; <code>git add</code> the files you meant; <code>git commit -m "Update pricing copy"</code>; <code>git push -u origin HEAD</code>; open a pull request.</p>',
    hint: 'Workbench, box, archive, delivery.'
  }
});

window.LESSONS.push({
  id: 'gitdaily',
  title: 'Everyday Git: init, status, add, commit, log and diff',
  summary: 'The commands you use dozens of times a day, writing good commit messages, reading diffs and history, and ignoring files with .gitignore.',
  sections: [
    { heading: 'The problem', html: `<p>You start a project, write code for a week, and break something. Without commits there is no "last working version" to compare with or return to. With messy commits ("wip", "fix", "stuff") there is history, but nobody can read it. Daily Git is about building a history that helps future you.</p>` },
    { heading: 'How it works', html: `<ul><li><code>git init</code> creates <code>.git</code> in the current folder. <code>git clone URL</code> copies an existing repository instead.</li><li><code>git status</code> shows what changed and what is staged.</li><li><code>git diff</code> shows unstaged changes line by line; <code>git diff --staged</code> shows what the next commit contains.</li><li><code>git add file</code>, <code>git add .</code> (everything) or <code>git add -p</code> (choose pieces).</li><li><code>git commit -m "message"</code> records the snapshot.</li><li><code>git log --oneline</code> lists history; <code>git show id</code> shows one commit; <code>git blame file</code> shows who last changed each line.</li></ul><p>Practise the whole loop in the terminal lab; the panel shows the files and the commit graph growing.</p>` },
    { heading: 'Under the hood', html: `<p>A diff is computed, not stored: Git stores snapshots and compares them on demand using a line-matching algorithm (Myers by default), which is why moving a function shows up as a deletion plus an addition. Lines starting with <code>-</code> were removed, <code>+</code> added, and <code>@@ -12,7 +12,9 @@</code> says where. <code>.gitignore</code> patterns stop untracked files from appearing in <code>git status</code> and <code>git add .</code>; they do not affect files that are already tracked (use <code>git rm --cached</code> for those).</p><p>A good commit message has a short summary line (about 50 characters, imperative mood: "Add", "Fix", not "Added") and, when needed, a body explaining <i>why</i>. Many teams use <b>Conventional Commits</b> (<code>feat:</code>, <code>fix:</code>, <code>chore:</code>), which tools turn into changelogs and version bumps.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git init
$ printf "node_modules/\\n.env\\ndist/\\n" &gt; .gitignore
$ git add .
$ git commit -m "Create shop skeleton"
$ # ...edit app.js...
$ git diff
@@ -1,3 +1,4 @@
 const app = createApp();
+app.use(logger());
$ git commit -am "Log every request"     # -a stages tracked files
$ git log --oneline
b71e0d2 (HEAD -&gt; main) Log every request
41aa9c3 Create shop skeleton</code></pre>` },
    { heading: 'In real tools', html: `<p>GitHub's gitignore templates (Node, Python, Swift, Android) are a good start; <code>npx gitignore node</code> fetches one. <code>git config --global user.name</code> and <code>user.email</code> set your identity. Delta and difftastic make diffs easier to read; VS Code's GitLens shows blame inline. Commitlint enforces message formats in CI.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>"wip" and "fix" messages that say nothing.</li><li><code>git add .</code> without looking, committing secrets or huge files.</li><li>Adding <code>node_modules</code> to <code>.gitignore</code> after it was already committed, and wondering why it is still tracked.</li><li>Never reading <code>git diff --staged</code> before committing.</li><li>One commit per day that mixes five topics.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Status, diff, add, diff --staged, commit: make it a rhythm.</li><li>Write the summary as "If applied, this commit will …".</li><li>Commit whenever the code works and one idea is done.</li><li>Start every repo with a .gitignore and a README.</li><li>Set your name and email once on each machine.</li></ol>` }
  ],
  recap: [
    'init or clone, then status, diff, add, commit, log.',
    'git diff --staged shows exactly what you are about to commit.',
    '.gitignore only affects untracked files.',
    'Good messages: short imperative summary, body for why.',
    'Small, frequent commits make history useful.'
  ],
  exercises: [
    {
      id: 'gitdaily-msg', title: 'Lint a commit message',
      instructions: '<p>Write <code>lintCommit(msg)</code> returning an array of problems (empty if fine). Rules: the first line must not be empty (<code>"empty summary"</code>); at most 50 characters (<code>"summary too long"</code>); must not end with a period (<code>"summary ends with a period"</code>); must start with a capital letter or a Conventional Commits type such as <code>feat:</code> / <code>fix(cart):</code> (<code>"summary should start with a capital or a type"</code>); if there is a body, line 2 must be blank (<code>"blank line needed after summary"</code>).</p>',
      starter: `function lintCommit(msg) {
  const problems = [];

  return problems;
}

console.log(lintCommit('fixed stuff.'));`,
      solution: `function lintCommit(msg) {
  const problems = [];
  const lines = msg.split('\\n');
  const s = lines[0].trim();
  if (!s) return ['empty summary'];
  if (s.length > 50) problems.push('summary too long');
  if (s.endsWith('.')) problems.push('summary ends with a period');
  if (!/^[A-Z]/.test(s) && !/^[a-z]+(\\([\\w-]+\\))?!?: /.test(s)) problems.push('summary should start with a capital or a type');
  if (lines.length > 1 && lines[1].trim() !== '') problems.push('blank line needed after summary');
  return problems;
}

console.log(lintCommit('fixed stuff.'));`,
      tests: `
        test('good', () => assertEqual(lintCommit('Add VAT to cart total'), []));
        test('conventional', () => assertEqual(lintCommit('fix(cart): round totals'), []));
        test('bad', () => assertEqual(lintCommit('fixed stuff.'), ['summary ends with a period', 'summary should start with a capital or a type']));
        test('long', () => assertEqual(lintCommit('Add a very long summary line that goes on and on and on'), ['summary too long']));
        test('body', () => assertEqual(lintCommit('Add tax\\nBecause law'), ['blank line needed after summary']));
        test('empty', () => assertEqual(lintCommit(''), ['empty summary']));
      `,
      hint: 'Split on newlines; check line 0 and line 1.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'gitdaily-ignore', title: 'Still tracked',
      instructions: '<p>You added <code>dist/</code> to <code>.gitignore</code>, but <code>git status</code> still shows changes in <code>dist/app.js</code>. Why?</p>',
      options: [
        { text: 'dist/ was committed earlier; ignore rules only affect untracked files. Run git rm -r --cached dist and commit.', why: 'Correct: tracked files stay tracked.' },
        { text: '.gitignore needs a restart of Git.', why: 'There is nothing to restart.' },
        { text: 'The pattern must be **/dist/**/*.', why: 'dist/ is a fine pattern.' }
      ],
      answer: 0, hint: 'Tracked vs untracked.'
    }
  ],
  quiz: [
    { q: 'What does git diff --staged show?', options: ['Unstaged changes', 'What the next commit will contain', 'Remote changes'], answer: 1, explain: 'Index vs HEAD.' },
    { q: 'Best summary line?', options: ['fixed bug', 'Fix rounding of VAT in cart total', 'Changes.'], answer: 1, explain: 'Imperative, specific, no period.' },
    { q: 'git commit -am does what extra?', options: ['Stages modified tracked files first', 'Adds untracked files', 'Amends'], answer: 0, explain: 'New files still need git add.' },
    { q: 'Where does Git store diffs?', options: ['In .git/diffs', 'Nowhere: it stores snapshots and computes diffs', 'On GitHub'], answer: 1, explain: 'Snapshots, compared on demand.' },
    { q: 'git blame shows:', options: ['Who last changed each line, and in which commit', 'Who broke the build', 'Merge conflicts'], answer: 0, explain: 'Useful for finding the "why".' }
  ],
  project: {
    id: 'gitdaily-project', title: 'Rescue a messy history', kind: 'decision',
    instructions: '<p>A repo has 300 commits named "update", node_modules committed, and a .env with keys in history. Write the plan to clean up going forward (without rewriting shared history).</p>',
    prompts: [{ label: 'Immediate actions.', rows: 4 }, { label: 'Rules and tooling for the future.', rows: 4 }],
    checklist: ['Rotates the leaked keys first.', 'Untracks node_modules with git rm --cached and adds .gitignore.', 'Adds .env to .gitignore and .env.example.', 'Introduces a message convention and a linter.', 'Small focused commits and reviews.'],
    model: '<p>Today: rotate every key that was in .env (history keeps it). Add <code>.gitignore</code> (node_modules, .env, dist), run <code>git rm -r --cached node_modules .env</code>, commit "Stop tracking generated files and secrets". Add <code>.env.example</code>. Future: Conventional Commits enforced by commitlint in a pre-commit hook and CI; a secret scanner (gitleaks, GitHub push protection); pull requests with one purpose each. Rewriting history to purge the old secret is optional and needs the whole team to re-clone, so rotation is the real fix.</p>',
    hint: 'Rotate, untrack, ignore, enforce.'
  }
});

window.LESSONS.push({
  id: 'branches',
  title: 'Branches, switching and merging',
  summary: 'Why branches are cheap, how switch and merge really work, fast-forward vs merge commits, rebase as an alternative, and branch naming that teams can follow.',
  sections: [
    { heading: 'The problem', html: `<p>You are halfway through a coupon feature when an urgent bug arrives. If everything happens on <code>main</code>, your half-finished coupon code ships with the bug fix. Branches let several lines of work exist at once and come together only when each is ready.</p>` },
    { heading: 'How it works', html: `<ul><li><code>git switch -c feature/coupon</code> creates a branch label at your current commit and moves HEAD to it.</li><li>New commits move only the current branch label forward.</li><li><code>git switch main</code> moves HEAD back and rewrites the working tree to main's snapshot (Git refuses if uncommitted changes would be lost).</li><li><code>git merge feature/coupon</code> (while on main) brings that branch's commits in. If main has not moved since the branch started, Git simply slides the label forward: a <b>fast-forward</b>. If both moved, Git creates a <b>merge commit</b> with two parents.</li><li><code>git branch -d feature/coupon</code> deletes the label once merged; the commits stay.</li></ul><p>Build the coupon branch in the terminal lab and watch the graph.</p>` },
    { heading: 'Under the hood', html: `<p>Creating a branch writes 41 bytes (a commit id), so branches are nearly free. A three-way merge finds the <b>merge base</b> (the newest commit both branches share) and compares each side to it: a file changed on only one side takes that side's version; changed identically on both is fine; changed differently on both is a <b>conflict</b> (next lesson).</p><p><b>Rebase</b> is the alternative: <code>git rebase main</code> on your feature branch replays your commits on top of main's newest commit, creating <i>new</i> commits with new ids. History becomes a straight line, but rebasing commits that others already have rewrites shared history. Rule: rebase your own unpushed or private branch; merge shared ones.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git switch -c feature/coupon
$ # edit, add, commit twice
$ git switch main
$ git pull                       # main got a teammate's commit
$ git merge feature/coupon
Merge made by the 'ort' strategy.
$ git log --oneline --graph
*   9e1f (HEAD -&gt; main) Merge branch 'feature/coupon'
|\\
| * 77ab Apply coupon at checkout
| * 31cd Add coupon model
* | 52ef Fix footer link
|/
* 41aa Create shop skeleton</code></pre>` },
    { heading: 'In real tools', html: `<p>Naming conventions: <code>feature/…</code>, <code>fix/…</code>, <code>chore/…</code>, often with a ticket id (<code>feat/SHOP-142-coupons</code>). GitHub and GitLab show branch graphs; VS Code's status bar shows and switches branches. Older docs use <code>git checkout -b</code>, which does the same as <code>git switch -c</code>. Workflows: trunk-based development (short branches merged daily), GitHub flow (next lessons), Git flow (long-lived develop and release branches, now less common).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Working directly on main.</li><li>Branches that live for weeks and drift far from main, so merging is painful.</li><li>Rebasing a branch that teammates have already pulled.</li><li>Forgetting to switch back to main and pull before starting the next branch.</li><li>Thinking deleting a branch deletes its commits.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One branch per change, named for what it does.</li><li>Keep branches short-lived: merge within days.</li><li>Update from main often (merge or rebase your private branch).</li><li>Start new work from an up-to-date main.</li><li>Delete merged branches.</li></ol>` }
  ],
  recap: [
    'A branch is a cheap label; committing moves the current one.',
    'switch moves HEAD and rewrites the working tree.',
    'Fast-forward slides a label; otherwise merge makes a two-parent commit.',
    'Rebase replays commits as new ones: only on private branches.',
    'Short-lived, well-named branches keep merges easy.'
  ],
  exercises: [
    {
      id: 'branches-ff', title: 'Can it fast-forward?',
      instructions: '<p>Commits are given as <code>{ id: [parentIds] }</code>. Write <code>isAncestor(commits, a, b)</code> (true when <code>a</code> is <code>b</code> or reachable by following parents from <code>b</code>) and <code>mergeKind(commits, current, other)</code> returning <code>"up to date"</code> if other is an ancestor of current, <code>"fast-forward"</code> if current is an ancestor of other, else <code>"merge commit"</code>.</p>',
      starter: `function isAncestor(commits, a, b) {

}
function mergeKind(commits, current, other) {

}

const C = { c1: [], c2: ['c1'], c3: ['c2'], c4: ['c2'] };
console.log(mergeKind(C, 'c3', 'c4'));`,
      solution: `function isAncestor(commits, a, b) {
  const stack = [b], seen = new Set();
  while (stack.length) {
    const c = stack.pop();
    if (c === a) return true;
    if (seen.has(c)) continue;
    seen.add(c);
    stack.push(...(commits[c] || []));
  }
  return false;
}
function mergeKind(commits, current, other) {
  if (isAncestor(commits, other, current)) return 'up to date';
  if (isAncestor(commits, current, other)) return 'fast-forward';
  return 'merge commit';
}

const C = { c1: [], c2: ['c1'], c3: ['c2'], c4: ['c2'] };
console.log(mergeKind(C, 'c3', 'c4'));`,
      tests: `
        const C = { c1: [], c2: ['c1'], c3: ['c2'], c4: ['c2'], c5: ['c3', 'c4'] };
        test('ancestor', () => assertEqual(isAncestor(C, 'c1', 'c3'), true));
        test('not ancestor', () => assertEqual(isAncestor(C, 'c4', 'c3'), false));
        test('diverged', () => assertEqual(mergeKind(C, 'c3', 'c4'), 'merge commit'));
        test('ff', () => assertEqual(mergeKind(C, 'c2', 'c3'), 'fast-forward'));
        test('up to date', () => assertEqual(mergeKind(C, 'c5', 'c4'), 'up to date'));
      `,
      hint: 'Walk parents with a stack until you find a or run out.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'branches-rebase', title: 'Merge or rebase?',
      instructions: '<p>Your branch <code>feature/search</code> has 4 commits that only you have, not pushed. main moved on. You want a clean, straight history before opening a pull request.</p>',
      options: [
        { text: 'git rebase main on your branch.', why: 'Correct: the commits are private, so rewriting them is safe.' },
        { text: 'git rebase feature/search while on main.', why: 'That rewrites main, which everyone shares.' },
        { text: 'Delete the branch and start again.', why: 'Unnecessary.' }
      ],
      answer: 0, hint: 'Rewrite only what nobody else has.'
    }
  ],
  quiz: [
    { q: 'What does creating a branch copy?', options: ['Every file', 'Nothing but a commit id', 'The remote'], answer: 1, explain: 'It is a label.' },
    { q: 'When is a merge a fast-forward?', options: ['When the current branch has not moved since the other branched off', 'Always', 'When there are conflicts'], answer: 0, explain: 'The label just slides forward.' },
    { q: 'A merge commit has:', options: ['No parents', 'Two parents', 'Three parents'], answer: 1, explain: 'One from each side.' },
    { q: 'Golden rule of rebase:', options: ['Always rebase main', 'Do not rebase commits others already have', 'Rebase only on Fridays'], answer: 1, explain: 'It creates new commits.' },
    { q: 'git switch main refuses. Why?', options: ['Uncommitted changes would be overwritten', 'main is protected', 'Branches are full'], answer: 0, explain: 'Commit or stash first.' }
  ],
  project: {
    id: 'branches-project', title: 'Choose a branching strategy', kind: 'decision',
    instructions: '<p>A team of six ships a web app several times a day and a mobile app every two weeks through app review. Recommend a branching strategy for each.</p>',
    prompts: [{ label: 'Web strategy and branch rules.', rows: 4 }, { label: 'Mobile strategy, releases and hotfixes.', rows: 4 }],
    checklist: ['Short-lived feature branches merged into main.', 'Protected main with required checks.', 'Release branches or tags for mobile.', 'A hotfix path.', 'Feature flags for unfinished work.'],
    model: '<p>Web: trunk-based / GitHub flow. Branches live under two days, merged via pull request into a protected main; main deploys automatically; unfinished features hide behind flags. Mobile: same main, plus a <code>release/2.14</code> branch cut every two weeks for store review; only fixes go there, cherry-picked from main. Tag each store build (<code>v2.14.0</code>). Hotfix: branch from the release tag, fix, release, then merge back to main.</p>',
    hint: 'Continuous web vs reviewed mobile releases.'
  }
});

window.LESSONS.push({
  id: 'conflicts',
  title: 'Merge conflicts without fear',
  summary: 'Why conflicts happen, how to read conflict markers, resolving with your editor or ours/theirs, aborting safely, and habits that make conflicts rare.',
  sections: [
    { heading: 'The problem', html: `<p>You merge and Git prints <code>CONFLICT (content): Merge conflict in price.js</code>. The file now contains strange <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> lines and the app does not start. Many developers panic and delete the folder. A conflict is just Git saying: "two people changed the same lines differently; you decide".</p>` },
    { heading: 'How it works', html: `<p>During a three-way merge, Git compares both sides with the merge base. When the same lines changed on both sides, Git cannot choose, so it writes both versions into the file between markers:</p><pre><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
price = 12        // your branch (ours)
=======
price = 8         // the branch being merged (theirs)
&gt;&gt;&gt;&gt;&gt;&gt;&gt; sale</code></pre><p>To resolve: edit the file to the correct final content (maybe a mix), remove all markers, <code>git add</code> it, then <code>git commit</code> to finish the merge. <code>git checkout --ours file</code> or <code>--theirs file</code> picks one side completely. <code>git merge --abort</code> returns to before the merge. Try it in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>Git merges line by line in "hunks". Changes to different parts of a file merge cleanly; only overlapping hunks conflict. Rename detection, whitespace options and merge strategies (the default is <code>ort</code>) change the details. During a conflict, the index holds three versions of the file (stages 1 base, 2 ours, 3 theirs), which is what editors use to show a three-pane merge view. In a rebase, "ours" and "theirs" are swapped, because you are replaying your commits onto main: careful.</p><p>Lockfiles (<code>package-lock.json</code>) conflict often. Do not hand-merge them: take main's version and re-run <code>npm install</code> to regenerate.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git merge sale
CONFLICT (content): Merge conflict in price.js
$ git status
Unmerged paths:  both modified: price.js
$ # decide: the sale price wins during the sale
$ echo "price = 8" &gt; price.js     # or edit in VS Code: "Accept Incoming"
$ git add price.js
$ git commit -m "Merge sale: use the sale price"</code></pre>` },
    { heading: 'In real tools', html: `<p>VS Code shows "Accept Current / Incoming / Both" buttons above each conflict and a three-way merge editor; JetBrains IDEs have a strong merge tool; GitHub can resolve simple conflicts in the browser. <code>git config --global merge.conflictstyle zdiff3</code> also shows the base version between markers, which makes decisions much easier. <code>git rerere</code> remembers resolutions you made before.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Committing files that still contain conflict markers (CI or a pre-commit hook should catch this).</li><li>Choosing "ours" for everything to make the error go away, silently dropping a teammate's work.</li><li>Hand-editing lockfiles.</li><li>Not running the tests after resolving.</li><li>Panic: deleting the repo instead of <code>git merge --abort</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pull or rebase from main often so conflicts are small.</li><li>Understand both changes before choosing; ask the other author if unsure.</li><li>Use the zdiff3 conflict style.</li><li>Run tests after resolving, before committing.</li><li>Keep formatting automatic (Prettier) so whitespace never conflicts.</li></ol>` }
  ],
  recap: [
    'Conflicts happen when both sides changed the same lines differently.',
    'Markers show ours (HEAD) and theirs; you write the final version.',
    'Resolve, git add, git commit; or git merge --abort.',
    'Regenerate lockfiles instead of hand-merging them.',
    'Frequent small merges mean small conflicts.'
  ],
  exercises: [
    {
      id: 'conflicts-merge3', title: 'A three-way merge of settings',
      instructions: '<p>Write <code>merge3(base, ours, theirs)</code> for flat objects of settings. For each key in any of them: if ours and theirs agree, use that; if only one side changed it from base, use that side; otherwise it is a conflict. A missing key counts as <code>undefined</code> (deletions are changes). Return <code>{ result, conflicts }</code>: <code>result</code> has the merged keys (omit undefined, and leave conflicting keys at ours), <code>conflicts</code> a sorted array of keys.</p>',
      starter: `function merge3(base, ours, theirs) {

}

console.log(merge3({ price: 10, tax: 0.2 }, { price: 12, tax: 0.2 }, { price: 8, tax: 0.21 }));`,
      solution: `function merge3(base, ours, theirs) {
  const keys = [...new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])].sort();
  const result = {}, conflicts = [];
  for (const k of keys) {
    const b = base[k], o = ours[k], t = theirs[k];
    let v;
    if (o === t) v = o;
    else if (o === b) v = t;
    else if (t === b) v = o;
    else { conflicts.push(k); v = o; }
    if (v !== undefined) result[k] = v;
  }
  return { result, conflicts };
}

console.log(merge3({ price: 10, tax: 0.2 }, { price: 12, tax: 0.2 }, { price: 8, tax: 0.21 }));`,
      tests: `
        test('conflict and clean', () => assertEqual(merge3({ price: 10, tax: 0.2 }, { price: 12, tax: 0.2 }, { price: 8, tax: 0.21 }), { result: { price: 12, tax: 0.21 }, conflicts: ['price'] }));
        test('same change', () => assertEqual(merge3({ a: 1 }, { a: 2 }, { a: 2 }), { result: { a: 2 }, conflicts: [] }));
        test('deletion', () => assertEqual(merge3({ a: 1, b: 2 }, { a: 1 }, { a: 1, b: 2 }), { result: { a: 1 }, conflicts: [] }));
        test('both added differently', () => assertEqual(merge3({}, { c: 1 }, { c: 2 }), { result: { c: 1 }, conflicts: ['c'] }));
      `,
      hint: 'Compare each side with base, not with each other.'
    },
    {
      kind: 'scenario', type: 'order', id: 'conflicts-order', title: 'Resolve in order',
      instructions: '<p>Put the steps to resolve a merge conflict in order.</p>',
      items: ['Run git status to see the unmerged files', 'Open each file and read both sides', 'Write the correct final content and remove the markers', 'Run the tests', 'git add the resolved files', 'git commit to finish the merge'],
      hint: 'Understand, edit, verify, stage, commit.'
    }
  ],
  quiz: [
    { q: 'Between <<<<<<< HEAD and ======= you see:', options: ['Their version', 'Your current branch\'s version', 'The base'], answer: 1, explain: 'HEAD is ours.' },
    { q: 'How do you cancel a merge in progress?', options: ['git merge --abort', 'Delete .git', 'git push --force'], answer: 0, explain: 'Back to before the merge.' },
    { q: 'package-lock.json conflicts. Best fix?', options: ['Hand-edit it', 'Take one version and regenerate with npm install', 'Delete it forever'], answer: 1, explain: 'Let the tool rebuild it.' },
    { q: 'During a rebase, "ours" means:', options: ['Your feature commits', 'The branch you are rebasing onto', 'The base'], answer: 1, explain: 'Swapped compared with merge.' },
    { q: 'Which setting shows the base version inside conflict markers?', options: ['merge.conflictstyle zdiff3', 'core.editor', 'pull.rebase'], answer: 0, explain: 'Three versions make the choice clear.' }
  ],
  project: {
    id: 'conflicts-project', title: 'The two-pricing-rules conflict', kind: 'decision',
    instructions: '<p>Your branch changed <code>calculateShipping</code> to free shipping over €50. A teammate\'s merged branch changed the same function to add a €2 surcharge for remote areas. You get a conflict. Describe how you resolve it.</p>',
    prompts: [{ label: 'How you decide the final code.', rows: 4 }, { label: 'How you make sure nothing broke.', rows: 3 }],
    checklist: ['Reads both intents, not just the code.', 'Combines both rules rather than picking a side.', 'Talks to the teammate if unclear.', 'Adds or updates tests for both rules.', 'Runs tests before committing the merge.'],
    model: '<p>Both changes are wanted, so the result combines them: free shipping over €50 except the remote surcharge still applies (confirm with the teammate or product owner which rule wins when both apply). Write the merged function by hand, remove markers, add tests for: order of €60 normal area (0), €60 remote (2), €30 remote (base + 2). Run the whole test suite, then <code>git add</code> and commit "Merge main: combine free shipping and remote surcharge".</p>',
    hint: 'Conflicts are about intent.'
  }
});

window.LESSONS.push({
  id: 'githubflow',
  title: 'GitHub flow: remotes, pull requests, reviews and CI',
  summary: 'Remotes, push and pull, forks, pull requests, code review, CI checks, branch protection and squash merging: how teams actually ship changes together.',
  sections: [
    { heading: 'The problem', html: `<p>Five developers push straight to main. Someone pushes code that does not compile on Friday evening; someone else overwrites a teammate's work with a force push; nobody reviewed the payment change. Git alone is not enough: teams need a shared process around it.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>remote</b> is a named URL of another copy (<code>origin</code>). <code>git fetch</code> downloads new commits without changing your branches; <code>git pull</code> is fetch plus merge (or rebase); <code>git push</code> uploads your branch.</li><li><b>Remote-tracking branches</b> like <code>origin/main</code> show where the remote was when you last fetched.</li><li>A <b>pull request</b> (PR; GitLab calls it a merge request) asks to merge your branch into main. It shows the diff, runs <b>CI checks</b> (tests, lint, build) and collects <b>reviews</b>.</li><li><b>Branch protection</b> on main requires passing checks and approvals, and forbids force pushes.</li><li>Merging options: merge commit, <b>squash</b> (all PR commits become one), or rebase.</li><li>Open-source contributors use a <b>fork</b> (their own copy on GitHub) and open PRs from it.</li></ul><p>Step through the GitHub flow below.</p>` },
    { heading: 'Under the hood', html: `<p>A push succeeds only if it is a fast-forward of the remote branch; otherwise Git says "rejected: fetch first", because accepting it would drop commits. <code>git push --force</code> overrides that and deletes the remote's extra commits; <code>--force-with-lease</code> only forces if the remote is still where you last saw it, which is much safer. CI runs on GitHub Actions, GitLab CI or similar: a workflow file in the repo describes the jobs, which run on a fresh machine for every push. Required status checks block the merge button until they pass.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git switch -c fix/vat-rounding
$ # commit the fix and a test
$ git push -u origin fix/vat-rounding     # -u remembers the upstream
# GitHub: "Compare &amp; pull request" → describe what and why, link the issue
# CI: ✓ lint ✓ test ✓ build     Review: approved by Mina
# Squash and merge → one commit on main: "Fix VAT rounding (#142)"
$ git switch main &amp;&amp; git pull
$ git branch -d fix/vat-rounding</code></pre>` },
    { heading: 'In real tools', html: `<p>GitHub (pull requests, Actions, CODEOWNERS for required reviewers, Dependabot), GitLab (merge requests, GitLab CI), Bitbucket, Azure DevOps. The <code>gh</code> CLI creates and checks PRs from the terminal. PR templates (<code>.github/pull_request_template.md</code>) prompt for a description and testing notes. Preview deployments (Vercel, Netlify) give each PR a live URL.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Giant PRs nobody can review properly.</li><li><code>git push --force</code> on a shared branch.</li><li>Reviews that only comment on style a formatter should handle.</li><li>Merging with failing or skipped checks "just this once".</li><li>Pulling with merge every time, creating noisy merge commits on your own branch (consider <code>pull.rebase=true</code> for private branches).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Protect main: required checks, one approval, no force pushes.</li><li>Small PRs (under ~400 lines) with a clear description and screenshots for UI.</li><li>Automate style; review for correctness, design and tests.</li><li>Use <code>--force-with-lease</code> if you must force on your own branch.</li><li>Squash merge for tidy history, unless the team values every commit.</li></ol>` }
  ],
  recap: [
    'fetch downloads; pull = fetch + merge/rebase; push uploads.',
    'Pushes must fast-forward the remote unless forced.',
    'Pull requests combine diff, CI checks and review.',
    'Branch protection keeps main green and reviewed.',
    'Prefer --force-with-lease over --force.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'order', id: 'flow-order', title: 'Ship a fix the GitHub way',
      instructions: '<p>Put the steps in order.</p>',
      items: ['Pull the latest main', 'Create a branch for the fix', 'Commit the fix with a test', 'Push the branch to origin', 'Open a pull request', 'CI checks pass and a reviewer approves', 'Squash and merge into main', 'Delete the branch'],
      hint: 'Start fresh, end clean.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'flow-rejected', title: 'Push rejected',
      instructions: '<p><code>git push</code> says: <code>! [rejected] main -> main (fetch first)</code>. What do you do?</p>',
      options: [
        { text: 'git pull (or pull --rebase), resolve anything, run tests, then push.', why: 'Correct: integrate the remote commits first.' },
        { text: 'git push --force.', why: 'That deletes your teammates\' commits from the remote.' },
        { text: 'Clone the repo again.', why: 'Unnecessary and loses local work.' }
      ],
      answer: 0, hint: 'The remote has commits you do not.'
    },
    {
      id: 'flow-code', title: 'Ahead and behind',
      instructions: '<p>Write <code>aheadBehind(local, remote)</code>, where each is an array of commit ids from oldest to newest on that branch (they share a common start). Return <code>{ ahead, behind }</code>: how many commits local has that remote does not, and the reverse. This is what <code>git status</code> reports as "ahead 2, behind 1".</p>',
      starter: `function aheadBehind(local, remote) {

}

console.log(aheadBehind(['a', 'b', 'c', 'd'], ['a', 'b', 'x']));`,
      solution: `function aheadBehind(local, remote) {
  const r = new Set(remote), l = new Set(local);
  return { ahead: local.filter((c) => !r.has(c)).length, behind: remote.filter((c) => !l.has(c)).length };
}

console.log(aheadBehind(['a', 'b', 'c', 'd'], ['a', 'b', 'x']));`,
      tests: `
        test('diverged', () => assertEqual(aheadBehind(['a', 'b', 'c', 'd'], ['a', 'b', 'x']), { ahead: 2, behind: 1 }));
        test('in sync', () => assertEqual(aheadBehind(['a'], ['a']), { ahead: 0, behind: 0 }));
        test('only behind', () => assertEqual(aheadBehind(['a'], ['a', 'b', 'c']), { ahead: 0, behind: 2 }));
      `,
      hint: 'A Set of the other side makes "not in" quick.'
    }
  ],
  quiz: [
    { q: 'git fetch:', options: ['Downloads commits and updates origin/* without changing your branches', 'Merges into your branch', 'Uploads'], answer: 0, explain: 'pull adds the merge.' },
    { q: 'Why prefer --force-with-lease?', options: ['It is faster', 'It refuses if the remote changed since you last saw it', 'It merges automatically'], answer: 1, explain: 'It protects others\' commits.' },
    { q: 'Squash merge does what?', options: ['Combines the PR\'s commits into one commit on main', 'Deletes the PR', 'Rebases main'], answer: 0, explain: 'Tidy history.' },
    { q: 'What does branch protection typically require?', options: ['Passing checks and approval before merge', 'Daily commits', 'Signed emails'], answer: 0, explain: 'And forbids force pushes.' },
    { q: 'An outside contributor without write access proposes a change by:', options: ['Pushing to main', 'Forking and opening a PR from the fork', 'Emailing a zip'], answer: 1, explain: 'Forks are their own copies.' }
  ],
  project: {
    id: 'flow-project', title: 'Set up a repo for a new team', kind: 'decision',
    instructions: '<p>You create the GitHub repo for a new team of five building an API. Write the settings and conventions you will configure before the first feature.</p>',
    prompts: [{ label: 'Repository settings.', rows: 4 }, { label: 'Pull request conventions.', rows: 4 }],
    checklist: ['Protected main with required CI checks.', 'At least one required approval, CODEOWNERS for sensitive areas.', 'No force pushes to main.', 'PR template and size guidance.', 'Merge strategy chosen and explained.'],
    model: '<p>Settings: protect main (require PR, 1 approval, CODEOWNERS approval for <code>/payments</code>, required checks lint/test/build, no force push, linear history). Enable squash merge only, auto-delete merged branches, Dependabot alerts and secret scanning with push protection. Conventions: branch names <code>type/short-description</code>, Conventional Commit PR titles (they become the squash commit), template with What / Why / How tested / Screenshots, PRs under 400 lines, reviewers respond within one working day.</p>',
    hint: 'Protect main, automate checks, standardise PRs.'
  }
});

window.LESSONS.push({
  id: 'gitundo',
  title: 'Undoing things: restore, reset, revert, stash and reflog',
  summary: 'The right undo for every situation: throwing away an edit, unstaging, fixing the last commit, undoing a pushed commit safely, parking work, and finding "lost" commits with the reflog.',
  sections: [
    { heading: 'The problem', html: `<p>"I committed the wrong file." "I need to undo yesterday's commit, but it's already on GitHub." "I ran reset and my work is gone." Git can undo almost anything, but each undo command works on a different area, and the wrong one can rewrite shared history or discard work. Knowing which to reach for is a core professional skill.</p>` },
    { heading: 'How it works', html: `<table><tr><th>Situation</th><th>Command</th></tr><tr><td>Discard unsaved edits to a file</td><td><code>git restore file</code></td></tr><tr><td>Unstage a file (keep the edits)</td><td><code>git restore --staged file</code></td></tr><tr><td>Fix the last commit's message or add a forgotten file (not pushed)</td><td><code>git commit --amend</code></td></tr><tr><td>Undo local commits, keep the changes</td><td><code>git reset --soft HEAD~1</code></td></tr><tr><td>Throw away local commits and changes</td><td><code>git reset --hard HEAD~1</code> (dangerous)</td></tr><tr><td>Undo a commit that is already pushed</td><td><code>git revert &lt;id&gt;</code></td></tr><tr><td>Park unfinished work to switch branches</td><td><code>git stash</code> / <code>git stash pop</code></td></tr><tr><td>Find a commit you "lost"</td><td><code>git reflog</code></td></tr></table><p>Practise the safe ones in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p><b>reset</b> moves the current branch label to another commit. <code>--soft</code> leaves the index and files alone, <code>--mixed</code> (default) also resets the index, <code>--hard</code> also overwrites your files. The old commits still exist; they are just no longer on a branch. <b>revert</b> creates a <i>new</i> commit whose changes are the opposite of an old one, so history only grows: safe for shared branches. <b>amend</b> replaces the last commit with a new one (new id), which is rewriting history.</p><p>The <b>reflog</b> records every position HEAD has had on your machine (for about 90 days). After a bad reset, <code>git reflog</code> shows the old commit id and <code>git reset --hard &lt;id&gt;</code> brings it back. Uncommitted changes discarded with <code>restore</code> or <code>reset --hard</code> are truly gone, which is another reason to commit often.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ git log --oneline
c3 (HEAD -&gt; main, origin/main) Add debug logs everywhere
c2 Add tax
$ git revert HEAD
[main c4] Revert "Add debug logs everywhere"
$ git push              # history: c2, c3, c4 — nobody's clone breaks

$ git reset --hard HEAD~2      # oops, on a private branch
$ git reflog
c2 HEAD@{0}: reset: moving to HEAD~2
c4 HEAD@{1}: revert: ...
$ git reset --hard c4           # back again</code></pre>` },
    { heading: 'In real tools', html: `<p>VS Code: "Discard Changes" is restore, "Unstage" is restore --staged, "Undo Last Commit" is reset --soft. GitHub has a "Revert" button on merged pull requests. JetBrains "Local History" keeps file versions even without commits. <code>git stash -u</code> includes untracked files; <code>git stash list</code> shows stashes.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>reset --hard</code> or amend on commits already pushed and shared.</li><li>Using <code>reset --hard</code> when <code>restore</code> on one file was enough.</li><li>Forgetting stashes for weeks.</li><li>Believing work is lost forever without checking the reflog.</li><li>Reverting a merge commit without understanding <code>-m 1</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pushed? Use revert. Not pushed? reset or amend are fine.</li><li>Prefer the smallest undo: one file before the whole tree.</li><li>Commit before experimenting; a commit is a save point.</li><li>Check <code>git status</code> and <code>git log</code> before and after any reset.</li><li>Remember the reflog when something seems lost.</li></ol>` }
  ],
  recap: [
    'restore: files and the index. reset: moves the branch label.',
    'revert adds an opposite commit: safe on shared branches.',
    'amend and reset rewrite history: only for unpushed commits.',
    'stash parks work temporarily.',
    'reflog finds commits that are no longer on a branch.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'undo-sort', title: 'Pick the undo',
      instructions: '<p>Sort each situation by the best command.</p>',
      buckets: ['git restore', 'git commit --amend', 'git revert', 'git stash'],
      items: [
        { text: 'You broke config.js while experimenting and want the committed version back', bucket: 'git restore', why: 'Discard working-tree changes.' },
        { text: 'Typo in the last commit message, not pushed yet', bucket: 'git commit --amend', why: 'Rewrite the unpushed commit.' },
        { text: 'A commit merged to main last week causes a bug', bucket: 'git revert', why: 'Shared history: add an opposite commit.' },
        { text: 'Urgent bug on main while your feature is half done', bucket: 'git stash', why: 'Park the work, switch, come back.' },
        { text: 'You forgot to add tax.js to the commit you just made (not pushed)', bucket: 'git commit --amend', why: 'git add tax.js, then amend.' },
        { text: 'You staged secrets.txt by mistake', bucket: 'git restore', why: 'git restore --staged secrets.txt.' }
      ],
      hint: 'Was it committed? Was it pushed?'
    },
    {
      kind: 'scenario', type: 'choice', id: 'undo-lost', title: 'My commits vanished',
      instructions: '<p>You ran <code>git reset --hard HEAD~3</code> on your private branch and realise you needed those three commits.</p>',
      options: [
        { text: 'git reflog, find the commit before the reset, git reset --hard <that id>.', why: 'Correct: the commits still exist.' },
        { text: 'They are gone; rewrite them.', why: 'The reflog still has them.' },
        { text: 'git revert HEAD~3.', why: 'That creates an opposite commit of something else.' }
      ],
      answer: 0, hint: 'Git remembers where HEAD has been.'
    }
  ],
  quiz: [
    { q: 'Safest way to undo a pushed commit on main:', options: ['git reset --hard', 'git revert', 'git commit --amend'], answer: 1, explain: 'History only grows.' },
    { q: 'git reset --soft HEAD~1:', options: ['Deletes your changes', 'Moves the branch back one commit and keeps the changes staged', 'Pushes'], answer: 1, explain: 'Undo the commit, keep the work.' },
    { q: 'git restore --staged file:', options: ['Unstages it, keeping your edits', 'Discards the edits', 'Deletes the file'], answer: 0, explain: 'Only the index changes.' },
    { q: 'What can the reflog NOT recover?', options: ['A commit removed by reset', 'Uncommitted changes discarded by restore', 'A deleted branch\'s commits'], answer: 1, explain: 'Never committed, never recorded.' },
    { q: 'git stash pop:', options: ['Re-applies the newest stash and removes it from the list', 'Deletes all stashes', 'Pushes the stash'], answer: 0, explain: 'apply keeps it in the list.' }
  ],
  project: {
    id: 'undo-project', title: 'Write the team\'s "oops" guide', kind: 'decision',
    instructions: '<p>Write a one-page guide for juniors: five common Git accidents and the exact safe fix for each.</p>',
    prompts: [{ label: 'The five accidents and fixes.', rows: 6 }, { label: 'Rules that prevent the worst accidents.', rows: 3 }],
    checklist: ['Distinguishes pushed vs not pushed.', 'Uses revert for shared history.', 'Mentions reflog.', 'Mentions leaked secrets need rotation.', 'Recommends branch protection.'],
    model: '<p>1) Wrong file staged: <code>git restore --staged f</code>. 2) Bad last commit, not pushed: fix and <code>git commit --amend</code>. 3) Bad commit already on main: <code>git revert id</code> in a PR. 4) Committed a secret: rotate the key now, then remove it; history rewriting is optional. 5) Lost commits after reset: <code>git reflog</code>, then reset to the id. Prevention: protected main (no force push), commit often, never reset shared branches, secret scanning with push protection.</p>',
    hint: 'Pushed vs not pushed is the main fork in the road.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'You committed but your teammate can\'t see it. Why?', options: ['You haven\'t pushed', 'They need a new laptop', 'Commits expire'], answer: 0, explain: 'Commits are local until pushed.' },
  { q: 'A merge where main never moved since the branch started is:', options: ['A fast-forward', 'A conflict', 'A rebase'], answer: 0, explain: 'The label slides forward.' },
  { q: 'To finish a merge after fixing conflict markers you:', options: ['git add the files, then git commit', 'git push --force', 'git reset --hard'], answer: 0, explain: 'Stage, then commit.' },
  { q: 'Which is safest on a shared branch?', options: ['git revert', 'git reset --hard', 'git push --force'], answer: 0, explain: 'History only grows.' },
  { q: 'What does a pull request add on top of Git?', options: ['Review, discussion and CI checks before merging', 'Faster commits', 'A new branch type'], answer: 0, explain: 'A shared process.' }
);
