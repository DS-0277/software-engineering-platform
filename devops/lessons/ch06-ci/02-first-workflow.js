window.LESSONS.push({
  id: 'first-workflow',
  title: 'Your first workflow',
  summary: 'Events, jobs, steps and runners: write a workflow file and watch it run.',
  sections: [
    {
      heading: 'Four words',
      html: `
<p>GitHub Actions reads files in the folder <code>.github/workflows/</code>. Each file is a <b>workflow</b>.</p>
<div class="tbl"><table><tr><th>Word</th><th>Meaning</th></tr><tr><td><b>Event</b> (<code>on:</code>)</td><td>What starts the workflow: a push, a pull request, a time, a button</td></tr><tr><td><b>Job</b></td><td>A group of steps on one machine. Jobs run side by side unless one <code>needs</code> another</td></tr><tr><td><b>Step</b></td><td>One command (<code>run:</code>) or one ready-made building block (<code>uses:</code>)</td></tr><tr><td><b>Runner</b> (<code>runs-on:</code>)</td><td>The machine that does the job, fresh every time</td></tr></table></div>
`,
      examples: [
        { caption: '.github/workflows/ci.yml', noRun: true, lang: 'yaml', code: `name: ci
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test` }
      ]
    },
    {
      heading: 'Reading it line by line',
      html: `
<ul><li><code>on:</code> says: for pushes to <code>main</code>, and for every pull request.</li><li><code>permissions:</code> limits what the workflow may do. It only needs to read the code.</li><li><code>actions/checkout@v6</code> fetches your code. Without it, the machine is empty. That is the most common beginner's mistake.</li><li><code>npm ci</code> installs exactly what the lock file says. <code>npm install</code> might take newer versions.</li><li>If a step ends with an exit code other than 0, the job stops and is red. You know this from Chapter 3.</li></ul>
`
    },
    {
      heading: 'Jobs know nothing of each other',
      html: `
<p>Every job gets its <b>own</b> fresh machine. What one job installs or builds is not there in the next one. If you need something from it, pass it on as an <b>artifact</b> (a file) or an <b>output</b> (a short text). And <code>needs: test</code> makes a job wait for another.</p>
`
    },
    {
      heading: 'Values, conditions, context',
      html: `
<p>Between <code>\${{ }}</code> stands an expression. GitHub fills it in before the step runs:</p>
<div class="tbl"><table><tr><th>Expression</th><th>Gives</th></tr><tr><td><code>\${{ github.sha }}</code></td><td>The commit id</td></tr><tr><td><code>\${{ github.ref_name }}</code></td><td>The branch or the tag</td></tr><tr><td><code>\${{ secrets.API_KEY }}</code></td><td>A stored secret</td></tr><tr><td><code>\${{ needs.build.outputs.version }}</code></td><td>A text from another job</td></tr></table></div>
<p>With <code>if:</code> a step or job runs only in certain cases, for example <code>if: github.ref == 'refs/heads/main'</code>. And <code>if: failure()</code> runs only when something went wrong before.</p>
<div class="home-box"><b>Watch a real run</b><p>Create a small repository on GitHub and add the workflow from this lesson. Then: $ git push $ gh run watch $ gh run view --log-failed Actions are free for public repositories, and private ones get a number of free minutes per month.</p></div>
`
    }
  ],
  exercises: [
    {
      id: 'first-workflow-1',
      title: 'Two jobs and a baton',
      instructions: `<p>Add a second job <code>report</code> to the workflow. It waits for <code>test</code> and prints the line <code>tested version 1.4.0</code>, where the version must come from the first job:</p>
<ol><li>In <code>test</code>, a step with the id <code>v</code> writes <code>version=$(npm pkg get version)</code>, without the quotation marks, to <code>$GITHUB_OUTPUT</code>.</li><li>The job <code>test</code> declares an output <code>version</code>.</li><li>The job <code>report</code> needs <code>test</code> and prints the text.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n      - id: v\n        run: echo "version=$(npm pkg get version | tr -d \'"\')"\n')), hub: {}}; },
      goals: [
      { t: 'The job report ran after test', f: function (w, h) { return ((h.job(h.run(), 'report').needs || []).indexOf('test') >= 0 && h.job(h.run(), 'report').conclusion === 'success'); } },
      { t: 'It printed the version', f: function (w, h) { return (/tested version 1\.4\.0\n/.test((h.job(h.run(), 'report').steps || []).map(function (s) { return s.log.split('\n').slice(-3).join('\n'); }).join('\n'))); } },
      { t: 'The number is not written into the file', f: function (w, h) { return (/tested version/.test(h.file('.github/workflows/ci.yml')) && !/1\.4\.0/.test(h.file('.github/workflows/ci.yml'))); } }
    ],
      hint: '<code>&gt;&gt; "$GITHUB_OUTPUT"</code> at the end of the echo, <code>outputs:</code> with <code>version: ${{ steps.v.outputs.version }}</code> in the job, and <code>${{ needs.test.outputs.version }}</code> in the other one.',
      solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    outputs:
      version: \${{ steps.v.outputs.version }}
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - id: v
        run: echo "version=$(npm pkg get version | tr -d '"')" >> "$GITHUB_OUTPUT"
  report:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - run: echo "tested version \${{ needs.test.outputs.version }}"
`
    }, run: `actionlint
git commit -am "Report the tested version"
git push
gh run view --log --job report` }
    }
  ],
  quiz: [
    { q: 'A step says <code>npm: command not found</code> or "package.json not found". What is most likely missing?', options: ['A faster runner', 'The checkout or the setup-node step', 'A secret', 'The word <code>needs</code>'], answer: 1, explain: 'The runner starts empty. You bring everything it needs.' },
    { q: 'Two jobs have no <code>needs</code>. How do they run?', options: ['One after the other, from top to bottom', 'Side by side, on two different machines', 'Only the first one runs', 'On the same machine, sharing files'], answer: 1, explain: 'Order comes only from <code>needs</code>.' },
    { q: 'What does <code>npm ci</code> do differently from <code>npm install</code>?', options: ['It installs only tests', 'It installs exactly the versions of the lock file, or fails', 'It is an older name', 'It installs without internet'], answer: 1, explain: 'In a pipeline you want the same result every time.' }
  ],
  project:
  {
    id: 'first-workflow-p',
    title: 'CI for pull requests',
    instructions: `<p>Set up the café properly:</p>
<ol><li>The workflow <code>ci</code> runs for pull requests, and for pushes to <code>main</code> only.</li><li>It has two jobs that run side by side: <code>lint</code> and <code>test</code>.</li><li>A third job, <code>build</code>, waits for both, runs <code>npm run build</code> and uploads the folder <code>dist</code> as the artifact <code>website</code>.</li><li>Put it on a branch <code>add-ci</code>, open a pull request, and merge it when it is green.</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/ci.yml': `name: ci
on:
  push:
jobs:
`
  },
    open: [".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(), hub: {}}; },
    goals: [
    { t: 'The pull request was checked before the merge', f: function (w, h) { return (w.hub.prs.some(function (p) { return p.state === 'merged'; }) && w.hub.runs.some(function (r) { return r.event === 'pull_request' && r.conclusion === 'success'; })); } },
    { t: 'lint and test run side by side, build waits for both', f: function (w, h) { return ((function () { var j = (h.yml('.github/workflows/ci.yml')[0] || {}).jobs || {}; return j.lint && !j.lint.needs && j.test && !j.test.needs && [].concat((j.build || {}).needs || []).sort().join() === 'lint,test'; })()); } },
    { t: 'The website is stored as an artifact', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.conclusion === 'success' && r.arts.website && r.arts.website.files['index.html']; })); } },
    { t: 'A push to another branch starts nothing', f: function (w, h) { return (!w.hub.runs.some(function (r) { return r.event === 'push' && r.ref !== 'main'; }) && w.hub.runs.some(function (r) { return r.event === 'push' && r.ref === 'main'; })); } }
  ],
    hint: '<code>needs: [lint, test]</code>, and <code>actions/upload-artifact@v5</code> with <code>name: website</code> and <code>path: dist</code>.',
    solution: { files: {
    '.github/workflows/ci.yml': `name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run lint
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm test
  build:
    needs: [lint, test]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v5
        with: { name: website, path: dist }
`
  }, run: `git switch -c add-ci
actionlint
git add .github
git commit -m "Add CI for pull requests"
git push -u origin add-ci
gh pr create --fill
gh pr checks
gh pr merge --squash
gh run list` }
  }
});
