window.LESSONS.push({
  id: 'faster-pipelines',
  title: 'Faster pipelines',
  summary: 'Caching, parallel jobs, matrices, and running only what a change needs.',
  sections: [
    {
      heading: 'Why minutes matter',
      html: `
<p>A pipeline of 24 minutes costs more than machine time. The developer starts something else, comes back late, sees a red cross, and has to think their way in again. Two such rounds, and half a day is gone. So a pipeline is worth tuning like any other program: <b>measure first</b>, then change the slowest part.</p>
`
    },
    {
      heading: 'Four levers',
      html: `
<div class="tbl"><table><tr><th>Lever</th><th>How</th><th>Typical gain</th></tr><tr><td><b>Cache</b> what is always the same</td><td><code>cache: npm</code> in setup-node, <code>actions/cache</code> for the rest</td><td>Minutes per job</td></tr><tr><td><b>Side by side</b> instead of in a row</td><td>Several jobs without <code>needs</code></td><td>Down to the slowest job</td></tr><tr><td><b>Split</b> a large test suite</td><td>A matrix with <code>--test-shard=1/4</code></td><td>Nearly divided by the number of parts</td></tr><tr><td><b>Leave out</b> what is not needed</td><td><code>paths:</code> filters, cancelling outdated runs</td><td>Whole runs</td></tr></table></div>
`
    },
    {
      heading: 'Cache',
      html: `
<p>The key of a cache should contain everything that decides the content. For dependencies that is the <b>lock file</b>:</p>
`,
      examples: [
        { caption: 'A cache of your own', noRun: true, lang: 'yaml', code: `      - uses: actions/cache@v5
        with:
          path: ~/.cache/playwright
          key: playwright-\${{ runner.os }}-\${{ hashFiles('package-lock.json') }}
          restore-keys: playwright-\${{ runner.os }}-` }
      ]
    },
    {
      heading: 'What a cache is not',
      html: `
<p>It is only an <b>accelerator</b>. The pipeline must work without it as well, only slower. Whatever has to arrive for certain is an artifact.</p>
`
    },
    {
      heading: 'Matrix',
      html: `
<p>A <b>matrix</b> starts one job for each value:</p>
`,
      examples: [
        { caption: 'Three versions, one description', noRun: true, lang: 'yaml', code: `    strategy:
      fail-fast: false
      matrix:
        node: [22, 24, 26]
    steps:
      - uses: actions/setup-node@v6
        with:
          node-version: \${{ matrix.node }}` }
      ]
    },
    {
      heading: 'Reading the matrix',
      html: `
<p>Three jobs run side by side. With <code>fail-fast: false</code> the others go on when one fails, so you see at once whether only one version is affected. Mind the multiplication: 3 versions times 3 systems times 4 parts is 36 machines.</p>
`
    },
    {
      heading: 'Cancel what is outdated',
      html: `
<p>You push, notice a typing mistake, and push again. The first run is useless now. With <code>concurrency</code>, GitHub stops it:</p>
`,
      examples: [
        { caption: 'At the top of the workflow', noRun: true, lang: 'yaml', code: `concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true` }
      ]
    },
    {
      heading: 'One exception',
      html: `
<p>Never do this with a workflow that <b>deploys</b>. A release that is cut off in the middle is worse than one that waits.</p>
`
    }
  ],
  exercises: [
    {
      id: 'faster-pipelines-1',
      title: 'The cache that never fits',
      instructions: `<p>A team uses <code>key: deps-\${{ github.sha }}</code>. The cache is never hit. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'github.sha is a secret', why: 'It is the public id of a commit.' },
      { text: 'The cache is too small', why: 'The size is not the point here.' },
      { text: 'The key contains the commit id, so it is new in every run', why: 'The key must change only when the content changes: use the hash of the lock file.' },
      { text: 'Caches work only on weekends', why: 'They work at any time.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'You want to speed up a pipeline. What do you do first?', options: ['Rent the largest machine', 'Measure which job and which step take longest', 'Delete half of the tests', 'Put everything into one job'], answer: 1, explain: 'Speeding up a step of 5 seconds does not help a run of 20 minutes.' },
    { q: 'What belongs in the key of a dependency cache?', options: ['The date', 'The name of the author', 'A hash of the lock file', 'The commit id'], answer: 2, explain: 'Same lock file, same dependencies. New lock file, new cache.' },
    { q: 'Where is <code>cancel-in-progress: true</code> dangerous?', options: ['In a workflow that checks pull requests', 'In a workflow that deploys to production', 'In a workflow with a matrix', 'Nowhere'], answer: 1, explain: 'A half finished release can leave the system in a state that nobody tested.' }
  ],
  project:
  {
    id: 'faster-pipelines-p',
    title: 'Three versions, no waste',
    instructions: `<p>The café's price module becomes a small library. Its workflow must</p>
<ol><li>test on Node <b>22, 24 and 26</b> with a matrix, and go on when one of them fails,</li><li>use the npm cache,</li><li>cancel outdated runs of the same branch,</li><li>not run at all when only files ending in <code>.md</code> changed.</li></ol>
<p>Prove the last point: push the workflow, then a change to <code>README.md</code> alone.</p>`,
    kind: 'ops',
    open: [".github/workflows/ci.yml","README.md"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'README.md': '# Prices\n' }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n'))), hub: {}}; },
    goals: [
    { t: 'Three jobs, one for each version', f: function (w, h) { return (['22', '24', '26'].every(function (v) { return (h.run().jobs || []).some(function (j) { return j.title.indexOf(v) >= 0 && j.conclusion === 'success'; }); })); } },
    { t: 'One failure does not stop the others, and outdated runs are cancelled', f: function (w, h) { return ((function () { var y = h.yml('.github/workflows/ci.yml')[0] || {}, s = ((y.jobs || {}).test || {}).strategy || {}; return s['fail-fast'] === false && (y.concurrency || {})['cancel-in-progress'] === true && /github\.ref/.test((y.concurrency || {}).group || ''); })()); } },
    { t: 'A change to README.md alone starts no run', f: function (w, h) { return ((function () { var R = w.hub.repo, L = R.chain(R.refs.main); return !!L[1] && L.some(function (c, i) { return L[i + 1] && Object.keys(c.tree).filter(function (f) { return c.tree[f] !== L[i + 1].tree[f]; }).join() === 'README.md' && !w.hub.runs.some(function (r) { return r.sha === c.id; }); }) && w.hub.runs.length > 0; })()); } }
  ],
    hint: '<code>paths-ignore: ["**.md"]</code> below <code>push:</code>.',
    solution: { files: {
    '.github/workflows/ci.yml': `name: ci
on:
  push:
    paths-ignore: ["**.md"]
permissions:
  contents: read
concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        node: [22, 24, 26]
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: \${{ matrix.node }}
          cache: npm
      - run: npm ci
      - run: npm test
`
  }, run: `git commit -am "Test on three versions"
git push
echo "More to come." >> README.md
git commit -am "Extend the README"
git push
gh run list` }
  }
});
