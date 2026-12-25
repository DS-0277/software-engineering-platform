window.LESSONS.push({
  id: 'protected-branches',
  title: 'Protected branches and reviews',
  summary: 'Required checks, code owners and merge queues, so that main always works.',
  sections: [
    {
      heading: 'main must always work',
      html: `
<p>If every release starts from <code>main</code>, a broken <code>main</code> stops everybody. So teams let the server enforce the rules instead of hoping that everybody remembers them. On GitHub this is a <b>ruleset</b> (older repositories call it branch protection).</p>
<div class="tbl"><table><tr><th>Rule</th><th>What it prevents</th></tr><tr><td>Require a pull request</td><td>Direct pushes to <code>main</code></td></tr><tr><td>Require approvals</td><td>Changes that only one person has seen</td></tr><tr><td>Require status checks</td><td>Merging while the tests are red</td></tr><tr><td>Require branches to be up to date</td><td>Two good changes that break each other</td></tr><tr><td>Dismiss old approvals</td><td>A change that grew after the approval</td></tr><tr><td>Block force pushes</td><td>Rewritten history</td></tr></table></div>
`
    },
    {
      heading: 'Reviews that help',
      html: `
<p>A review is not an exam. It is a second pair of eyes and a way to spread knowledge. Three habits make it work:</p>
<ul><li><b>Small pull requests.</b> 80 changed lines get useful comments. 2,000 lines get "looks good to me".</li><li><b>Quick answers.</b> A review that waits two days is the longest part of the lead time.</li><li><b>Machines do the boring part.</b> Style and typing mistakes are for linters. People look at the idea, at missing cases, at names.</li></ul>
`
    },
    {
      heading: 'Code owners',
      html: `
<p>A file called <code>.github/CODEOWNERS</code> says who must approve changes to certain paths:</p>
`,
      examples: [
        { caption: '.github/CODEOWNERS', noRun: true, lang: 'console', code: `# the last matching line wins
*                 @harbour/devs
/infra/           @harbour/platform
/.github/         @harbour/platform
/payments/        @kim` }
      ]
    },
    {
      heading: 'What the file does',
      html: `
<p>A change in <code>payments/</code> now needs Kim's approval. Note the line for <code>.github/</code>: whoever can change the pipeline can change what is released, so this folder deserves an owner too.</p>
`
    },
    {
      heading: 'The merge queue',
      html: `
<p>In a busy team, ten pull requests are ready at the same time. Each is tested against <code>main</code> as it was <b>before</b> the others. A <b>merge queue</b> puts them in line, tests each one together with those in front of it, and merges only what still works. Without it, everybody keeps pressing "update branch" and waits again.</p>
`,
      tip: 'Do not give administrators a way around the rules "just in case". The case will come every Friday. Make an emergency path that leaves a trace instead.'
    }
  ],
  exercises: [
    {
      id: 'protected-branches-1',
      title: 'Through the review',
      instructions: `<p>The rules are active now: one approval and the green check <code>test</code>. Your branch <code>add-soup</code> is pushed.</p>
<ol><li>Open a pull request and look at why it cannot be merged.</li><li>Sam reviews it: <code>as sam gh pr review 1 --approve</code> runs a command as Sam.</li><li>Merge it.</li></ol>`,
      kind: 'ops',
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Add the menu and a test', { 'menu.txt': 'bun 3.20\n', '.github/workflows/test.yml': 'name: test\non: [push, pull_request]\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - run: grep -q bun menu.txt\n' }]], branches: { 'add-soup': [['Add soup', { 'menu.txt': 'bun 3.20\nsoup 7.50\n' }]] }, on: 'add-soup' }, hub: { protect: { main: { reviews: 1, checks: ['test'] } } }}; },
      goals: [
      { t: 'The pull request is open or merged', f: function (w, h) { return (w.hub.prs.length > 0); } },
      { t: 'Sam approved it', f: function (w, h) { return (w.hub.prs.some(function (p) { return p.reviews.some(function (r) { return r.by === 'sam' && r.state === 'approved'; }); })); } },
      { t: 'It is merged', f: function (w, h) { return (w.hub.prs.some(function (p) { return p.state === 'merged'; })); } }
    ],
      hint: '<code>gh pr view 1</code> lists what blocks the merge, <code>gh pr checks</code> shows the tests.',
      solution: { run: `git push -u origin add-soup
gh pr create --fill
gh pr view 1
gh pr merge 1 --squash
as sam gh pr review 1 --approve
gh pr checks 1
gh pr merge 1 --squash` }
    },
    {
      id: 'protected-branches-2',
      title: 'Two green branches, one red main',
      instructions: `<p>Kim renames a function. Lee, on another branch, adds a new call with the old name. Both pull requests are green and approved, and both are merged within a minute. <code>main</code> is broken. Which rule would have prevented it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Two approvals instead of one', why: 'Both reviewers would have seen a perfectly good change.' },
      { text: 'Dismiss old approvals', why: 'No change grew after its approval.' },
      { text: 'Require branches to be up to date, or use a merge queue', why: 'Then the second change is tested together with the first before it goes in.' },
      { text: 'Block force pushes', why: 'Nobody rewrote history.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why should <code>main</code> be protected by the server and not only by an agreement?', options: ['Agreements are illegal', 'The rule also holds when someone is tired, new or in a hurry', 'It makes Git faster', 'Then no reviews are needed'], answer: 1, explain: 'A rule that a machine enforces needs no reminders and no blame.' },
    { q: 'What does CODEOWNERS do?', options: ['It lists who wrote the code', 'It says whose approval is needed for changes to certain paths', 'It hides files from other teams', 'It pays the authors'], answer: 1, explain: 'And when several lines match, the last one wins.' },
    { q: 'What does a merge queue add?', options: ['It merges without tests', 'It tests each change together with the ones ahead of it', 'It sorts pull requests by size', 'It asks two more people'], answer: 1, explain: 'So the state that lands on <code>main</code> is exactly the state that was tested.' }
  ],
  project:
  {
    id: 'protected-branches-p',
    title: 'Protect the payments',
    instructions: `<p>The café's payments code needs special care. Set up the repository so that</p>
<ol><li>a merge into <code>main</code> needs one approval <b>and</b> the approval of the code owners,</li><li>everything in <code>/payments/</code> belongs to <code>@kim</code>, everything else to <code>@sam</code>,</li><li>approvals are thrown away when new commits arrive.</li></ol>
<p>Write <code>.github/CODEOWNERS</code>, commit and push it to <code>main</code> <b>first</b>, then complete and send <code>ruleset.json</code>. Finally, open a pull request for the ready-made branch <code>fee</code> and merge it with the approvals that are needed.</p>`,
    kind: 'ops',
    open: ["ruleset.json"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', lite: true, git: { user: 'maya', log: [['Start', { 'payments/fee.txt': 'fee 1.5\n', 'menu.txt': 'bun 3.20\n' }]], branches: { fee: [['Lower the card fee', { 'payments/fee.txt': 'fee 1.2\n' }]] }, on: 'main' }, hub: {}, files: { 'ruleset.json': '{\n  "name": "main is protected",\n  "target": "branch",\n  "enforcement": "active",\n  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },\n  "rules": [\n    { "type": "pull_request", "parameters": {\n        "required_approving_review_count": 0,\n        "require_code_owner_review": false,\n        "dismiss_stale_reviews_on_push": false } }\n  ]\n}\n' }}; },
    goals: [
    { t: 'CODEOWNERS is on main, with kim for payments and sam for the rest', f: function (w, h) { return ((function () { var t = (w.hub.repo.commits[w.hub.repo.refs.main].tree || {})['.github/CODEOWNERS'] || ''; return /^\*\s+@sam/m.test(t) && /^\/?payments\/\s+@kim/m.test(t) && t.search(/^\*/m) < t.search(/payments/); })()); } },
    { t: 'The ruleset asks for owners and dismisses old approvals', f: function (w, h) { return ((w.hub.rules.main || {}).owners && (w.hub.rules.main || {}).dismiss && (w.hub.rules.main || {}).reviews >= 1); } },
    { t: 'The branch fee was merged with Kim\'s approval', f: function (w, h) { return (w.hub.prs.some(function (p) { return p.head === 'fee' && p.state === 'merged' && p.reviews.some(function (r) { return r.by === 'kim'; }); })); } }
  ],
    hint: 'The last matching line wins, so the line with <code>*</code> comes first. The branch <code>fee</code> still has to be pushed: <code>git push -u origin fee</code>.',
    solution: { files: {
    'ruleset.json': `{
  "name": "main is protected",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "require_code_owner_review": true,
        "dismiss_stale_reviews_on_push": true } }
  ]
}
`
  }, run: `mkdir -p .github
printf '* @sam\\n/payments/ @kim\\n' > .github/CODEOWNERS
git add .github/CODEOWNERS
git commit -m "Add code owners"
git push
gh api -X POST repos/harbour/cafe/rulesets --input ruleset.json
git switch fee
git push -u origin fee
gh pr create --fill
as sam gh pr review 1 --approve
gh pr merge 1 --squash
as kim gh pr review 1 --approve
gh pr merge 1 --squash` }
  }
});
