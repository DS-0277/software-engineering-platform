/* Consoles inside the lessons of chapter 6 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('workflow-runner', {
    text: `<p>The café has tests, but nobody runs them. Write <code>.github/workflows/ci.yml</code> with the name <code>ci</code>. It runs for every push, and its job <code>test</code> installs the dependencies and runs the linter and the tests. Then commit and push, and look at the run with <code>gh run view</code>.</p>
<p><code>actionlint</code> checks the file before you push. It is the real program.</p>`,
    files: {
      '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo "the machine is empty"
      - run: ls
`
    },
    open: [".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(), hub: {}}; },
    goals: [
      { t: 'A run of "ci" is green', f: function (w, h) { return (h.run(/^ci$/).conclusion === 'success'); } },
      { t: 'It ran the linter and the tests', f: function (w, h) { return ((function () { var s = (h.job(h.run(/^ci$/), 'test').steps || []).map(function (x) { return x.log; }).join(''); return h.run(/^ci$/).conclusion === 'success' && /eslint/.test(s) && /# ?pass|ℹ pass [1-9]/.test(s); })()); } },
      { t: 'The workflow installs with npm ci', f: function (w, h) { return (/npm ci\b/.test(h.file('.github/workflows/ci.yml')) && h.run(/^ci$/).conclusion === 'success'); } }
    ],
    hint: 'Four things before the tests: checkout, setup-node, <code>npm ci</code>, and then <code>npm run lint</code> and <code>npm test</code>.',
    solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on: push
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
      - run: npm test
`
    }, run: `actionlint
git add .github
git commit -m "Add CI"
git push
gh run watch
gh run view --verbose` }
  });

  OPSUI.lab('shorten-pipeline', {
    text: `<p>The pipeline below takes far too long. <code>gh run view --verbose</code> shows the time of every job, and the board shows them as bars. Bring the whole run <b>under 9 minutes</b> without leaving out any check:</p>
<ul><li>The test suite has four files. <code>node --test --test-shard=1/4</code> runs the first quarter.</li><li>The linter, the tests and the browser tests do not depend on each other.</li><li>Dependencies are downloaded again and again.</li></ul>`,
    open: [".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'package.json': CAFE.app['package.json'].replace('"build"', '"e2e": "node --test e2e",\n    "build"').replace('"node --test"', '"node --test test"'), 'test/price.test.js': CAFE.app['test/price.test.js'].replace('#secs 12', '#secs 210') }, ['orders', 'menu', 'users'].reduce(function (o, n) { o['test/' + n + '.test.js'] = "// #secs 200\nconst test = require('node:test');\ntest('" + n + " work', () => {});\n"; return o; }, {}), { 'e2e/shop.test.js': "// #secs 320\nconst test = require('node:test');\ntest('order a bun in the browser', () => {});\n" }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  lint:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n      - run: npm ci\n      - run: npm run lint\n  test:\n    needs: lint\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n      - run: npm ci\n      - run: npm test\n  e2e:\n    needs: test\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-node@v6\n        with:\n          node-version: 24\n      - run: npm ci\n      - run: npm run e2e\n'))), hub: {}}; },
    run: `git commit --allow-empty -m "Measure the pipeline"
git push`,
    goals: [
      { t: 'The run takes under 9 minutes and is green', f: function (w, h) { return (h.run().conclusion === 'success' && h.run().secs < 540); } },
      { t: 'All four test files and the browser test still ran', f: function (w, h) { return ((function () { var t = (h.run().jobs || []).map(function (j) { return j.steps.map(function (s) { return s.log; }).join(''); }).join(''); return h.run().secs < 540 && ['price|pieces', 'orders work', 'menu work', 'users work', 'order a bun'].every(function (n) { return new RegExp(n).test(t); }); })()); } },
      { t: 'Dependencies come from the cache', f: function (w, h) { return (h.run().secs < 540 && (h.run().jobs || []).filter(function (j) { return /Cache hit/.test(j.steps.map(function (s) { return s.log; }).join('')); }).length >= 2); } }
    ],
    hint: 'A matrix <code>shard: [1, 2, 3, 4]</code> and <code>node --test --test-shard=${{ matrix.shard }}/4 test</code>. The cache is empty in the first run, so push twice, or use <code>gh run rerun</code>.',
    solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on: push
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
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: node --test --test-shard=\${{ matrix.shard }}/4 test
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run e2e
`
    }, run: `gh run view
actionlint
git commit -am "Side by side, in parts, with a cache"
git push
gh run watch
gh run rerun
gh run watch` }
  });

  OPSUI.lab('dry-lab', {
    text: `<p>The workflow repeats the same preparation three times. Move it into the composite action <code>.github/actions/setup/action.yml</code>, and use it in all three jobs. Everything must stay green.</p>`,
    files: {
      '.github/actions/setup/action.yml': `name: Set up the café
description: Node and all dependencies
runs:
  using: composite
  steps:
    - run: echo "nothing here yet"
      shell: bash
`
    },
    open: [".github/workflows/ci.yml",".github/actions/setup/action.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  lint:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run lint\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n  build:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run build\n')), hub: {}}; },
    goals: [
      { t: 'All three jobs use the action and are green', f: function (w, h) { return (h.run().conclusion === 'success' && ['lint', 'test', 'build'].every(function (j) { return (h.job(h.run(), j).steps || []).some(function (s) { return /\.github\/actions\/setup/.test(s.uses || ''); }); })); } },
      { t: 'setup-node and npm ci are written only once', f: function (w, h) { return ((h.file('.github/workflows/ci.yml') + h.file('.github/actions/setup/action.yml')).split('npm ci').length === 2 && (h.file('.github/workflows/ci.yml') + h.file('.github/actions/setup/action.yml')).split('setup-node').length === 2 && h.run().conclusion === 'success'); } }
    ],
    hint: 'Checkout stays in each job, everything else moves. Do not forget <code>shell: bash</code>.',
    solution: { files: {
      '.github/actions/setup/action.yml': `name: Set up the café
description: Node and all dependencies
runs:
  using: composite
  steps:
    - uses: actions/setup-node@v6
      with:
        node-version: 24
        cache: npm
    - run: npm ci
      shell: bash
`,
      '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: ./.github/actions/setup
      - run: npm run lint
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: ./.github/actions/setup
      - run: npm test
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: ./.github/actions/setup
      - run: npm run build
`
    }, run: `git add .github
git commit -m "Write the preparation only once"
git push
gh run watch` }
  });

  OPSUI.lab('translate-lab', {
    text: `<p>Left is the café's GitHub workflow. Write the same pipeline as <code>.gitlab-ci.yml</code>:</p>
<ul><li>stage <code>check</code> with the jobs <code>lint</code> and <code>test</code>, side by side,</li><li>stage <code>build</code> with the job <code>website</code>, only on <code>main</code>, which keeps <code>dist/</code> as an artifact.</li></ul>
<p><code>glab ci lint</code> checks the file, <code>glab ci run</code> starts it, <code>glab ci run --branch idea</code> runs it for another branch.</p>`,
    files: {
      '.gitlab-ci.yml': `stages: [check, build]

default:
  image: node:24

lint:
  stage: check
  script:
    - echo "replace me"
`
    },
    open: [".gitlab-ci.yml",".github/workflows/ci.yml"],
    boards: ["gitlab"],
    world: function () { return {cwd: 'cafe', files: CAFE.files(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  lint:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run lint\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n  website:\n    if: github.ref == \'refs/heads/main\'\n    needs: [lint, test]\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run build\n      - uses: actions/upload-artifact@v5\n        with:\n          name: website\n          path: dist\n'))}; },
    goals: [
      { t: 'On main, all three jobs are green', f: function (w, h) { return ((w.gl || { runs: [] }).runs.some(function (r) { return r.V.CI_COMMIT_BRANCH === 'main' && r.status === 'success' && ['lint', 'test', 'website'].every(function (n) { return r.jobs.some(function (j) { return j.name === n && j.status === 'success'; }); }); })); } },
      { t: 'On another branch, the website is not built', f: function (w, h) { return ((w.gl || { runs: [] }).runs.some(function (r) { return r.V.CI_COMMIT_BRANCH && r.V.CI_COMMIT_BRANCH !== 'main' && r.status === 'success' && r.jobs.length === 2 && !r.jobs.some(function (j) { return j.name === 'website'; }); })); } },
      { t: 'The website is kept as an artifact', f: function (w, h) { return ((w.gl || { runs: [] }).runs.some(function (r) { return r.arts.website && r.arts.website[Object.keys(r.arts.website).filter(function (f) { return /dist\/index\.html/.test(f); })[0]]; })); } }
    ],
    hint: '<code>script:</code> is a list of commands. <code>rules: [{ if: \'$CI_COMMIT_BRANCH == "main"\' }]</code> limits a job, <code>artifacts: { paths: [dist/] }</code> keeps files.',
    solution: { files: {
      '.gitlab-ci.yml': `stages: [check, build]

default:
  image: node:24
  before_script:
    - npm ci

lint:
  stage: check
  script:
    - npm run lint

test:
  stage: check
  script:
    - npm test

website:
  stage: build
  script:
    - npm run build
  artifacts:
    paths: [dist/]
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
`
    }, run: `glab ci lint
glab ci run
glab ci run --branch idea` }
  });

  OPSUI.lab('red-1', {
    text: `<p>The newest push started nothing. GitHub says that the workflow file is invalid. Repair it. <code>actionlint</code> names the line.</p>`,
    open: [".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n  build:\n    needs: tests\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run build\n')), hub: {}}; },
    run: `git commit --allow-empty -m "Start"
git push`,
    goals: [
      { t: 'Both jobs are green', f: function (w, h) { return (h.run().conclusion === 'success' && h.job(h.run(), 'build').conclusion === 'success' && h.job(h.run(), 'build').needs.indexOf('test') >= 0); } }
    ],
    hint: 'Read which job "build" waits for.',
    solution: { run: `gh run view
actionlint
sed -i 's/needs: tests/needs: test/' .github/workflows/ci.yml
git commit -am "Wait for the right job"
git push
gh run view` }
  });
})();
