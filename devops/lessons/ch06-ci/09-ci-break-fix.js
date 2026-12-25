window.LESSONS.push({
  id: 'ci-break-fix',
  title: 'Break-fix: five red pipelines',
  summary: 'Five pipelines that fail for five different reasons. Read the log, find the reason, turn them green.',
  sections: [
    {
      heading: 'A method for red pipelines',
      html: `
<p>Do not guess and do not change three things at once. Every time, go the same way:</p>
<ol><li><b>Which job, which step?</b> <code>gh run view</code></li><li><b>What does the first error say?</b> <code>gh run view --log-failed</code></li><li><b>What is different from the last green run?</b> A change, a new version, an expired secret?</li><li><b>One change, one push.</b> Otherwise you do not know what helped.</li></ol>
`
    },
    {
      heading: 'What to remember from 1',
      html: `
<p>An invalid file makes no red job. It makes <b>no</b> job. If a required check never arrives, look for a file error first. A linter in the editor or before the commit finds this in a second.</p>
`,
      tip: 'Now and then, break something on purpose and watch whether the pipeline turns red. An alarm that you never heard may not exist.'
    }
  ],
  exercises: [
    {
      id: 'ci-break-fix-1',
      title: 'Pipeline 2: it works on my machine',
      instructions: `<p>"The tests pass on my laptop!" In the pipeline, the installation fails already. Read the log and repair it, without replacing <code>npm ci</code>.</p>`,
      kind: 'ops',
      open: ["package.json",".github/workflows/ci.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'package.json': CAFE.app['package.json'].replace('"express": "^5.1.0"', '"express": "^5.1.0",\n    "dayjs": "^1.11.13"') }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n'))), hub: {}}; },
      run: `git commit --allow-empty -m "Start"
git push`,
      goals: [
      { t: 'The run is green, still with npm ci', f: function (w, h) { return (h.run().conclusion === 'success' && /npm ci/.test(h.file('.github/workflows/ci.yml'))); } },
      { t: 'The lock file knows the new package', f: function (w, h) { return (/dayjs/.test(w.hub.repo.commits[w.hub.repo.refs.main].tree['package-lock.json'])); } }
    ],
      hint: '<code>package.json</code> and <code>package-lock.json</code> do not fit together. <code>npm install</code> brings the lock file up to date. Commit it.',
      solution: { run: `gh run view --log-failed
npm install
git status
git add package-lock.json
git commit -m "Update the lock file"
git push
gh run watch` }
    },
    {
      id: 'ci-break-fix-2',
      title: 'Pipeline 3: denied',
      instructions: `<p>The job <code>publish</code> builds an image and wants to store it in GitHub's registry. It is refused. Give the job what it lacks, and not more than that.</p>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ Dockerfile: 'FROM node:24-alpine\nWORKDIR /app\nCOPY src src\nUSER node\nCMD ["node", "src/server.js"]\n' }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n  publish:\n    needs: test\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: docker/login-action@v4\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.GITHUB_TOKEN }}\n      - uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: true\n          tags: ghcr.io/harbour/cafe:${{ github.sha }}\n'))), hub: {}}; },
      run: `git commit --allow-empty -m "Start"
git push`,
      goals: [
      { t: 'The image was published', f: function (w, h) { return (h.run().conclusion === 'success' && h.job(h.run(), 'publish').conclusion === 'success'); } },
      { t: 'Only publish may write packages, and nothing else', f: function (w, h) { return ((function () { var p = h.job(h.run(), 'publish').perms || {}, t = h.job(h.run(), 'test').perms || {}; return p.packages === 'write' && t.packages !== 'write' && Object.keys(p).filter(function (k) { return p[k] === 'write'; }).length === 1; })()); } }
    ],
      hint: 'A <code>permissions</code> block inside the job <code>publish</code>, with <code>contents: read</code> and <code>packages: write</code>.',
      solution: { run: `gh run view --log-failed
sed -i 's/^  publish:/  publish:\\n    permissions:\\n      contents: read\\n      packages: write/' .github/workflows/ci.yml
git commit -am "Allow publish to write packages"
git push
gh run watch` }
    },
    {
      id: 'ci-break-fix-3',
      title: 'Pipeline 4: green for months, red today',
      instructions: `<p>Nobody changed the code. Since this morning, the job <code>test</code> hangs until it is stopped. Find out what it waits for. The setting is in the workflow.</p>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml","wait-for-db.sh"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'package.json': CAFE.app['package.json'].replace('"node --test"', '"node --test test"') , 'wait-for-db.sh': '#!/bin/bash\n# waits until the test database answers\nfor i in $(seq 1 60); do\n  if [ "$DB_PORT" = "5432" ]; then\n    echo "database ready"\n    exit 0\n  fi\n  sleep 30\ndone\necho "no database at port $DB_PORT after 30 minutes"\nexit 1\n' }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    services:\n      db:\n        image: postgres:18\n        env:\n          POSTGRES_PASSWORD: test\n        ports: ["5432:5432"]\n        options: --health-cmd pg_isready\n    steps:\n' + CAFE.setup + '      - run: bash wait-for-db.sh\n        env:\n          DB_PORT: ${{ vars.DB_PORT }}\n      - run: npm test\n'))), hub: { vars: { DB_PORT: '5433' } }}; },
      run: `git commit --allow-empty -m "Start"
git push`,
      goals: [
      { t: 'The run is green', f: function (w, h) { return (h.run().conclusion === 'success'); } },
      { t: 'A job that hangs is stopped after 10 minutes from now on', f: function (w, h) { return ((((h.yml('.github/workflows/ci.yml')[0] || {}).jobs || {}).test || {})['timeout-minutes'] <= 10 && h.run().conclusion === 'success'); } }
    ],
      hint: 'The port comes from a variable in the settings of the repository, not from the code: <code>gh variable list</code>, <code>gh variable set DB_PORT --body 5432</code>. Add <code>timeout-minutes</code> to the job as well.',
      solution: { run: `gh run view --log-failed
gh variable list
gh variable set DB_PORT --body 5432
sed -i 's/^  test:/  test:\\n    timeout-minutes: 10/' .github/workflows/ci.yml
git commit -am "Stop a hanging job after ten minutes"
git push
gh run watch` }
    },
    {
      id: 'ci-break-fix-4',
      title: 'Pipeline 5: green, and still wrong',
      instructions: `<p>This one is mean: the pipeline is <b>green</b>, but the tests fail. Look closely at the log of the green run. Make the pipeline honest first, then repair the code in <code>src/price.js</code>: from five pieces on, ten percent off.</p>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml","src/price.js"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'src/price.js': CAFE.app['src/price.js'].replace('>= 5', '> 5') }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test | tee test.log\n'))), hub: {}}; },
      run: `git commit --allow-empty -m "Start"
git push`,
      goals: [
      { t: 'The pipeline once told the truth: a red run', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.conclusion === 'failure'; })); } },
      { t: 'Now it is green, and all tests pass', f: function (w, h) { return (h.run().conclusion === 'success' && w.hub.runs.some(function (r) { return r.conclusion === 'failure'; }) && /ℹ fail 0/.test((h.job(h.run(), 'test').steps || []).map(function (s) { return s.log; }).join(''))); } }
    ],
      hint: 'In a pipe, only the last command counts, and <code>tee</code> always succeeds. Remember <code>set -o pipefail</code> from Chapter 3.',
      solution: { run: `gh run view --log
sed -i 's/      - run: npm test . tee test.log/      - run: |\\n          set -o pipefail\\n          npm test | tee test.log/' .github/workflows/ci.yml
git commit -am "Let a failing test stop the pipeline"
git push
gh run view --log-failed
sed -i 's/count > 5/count >= 5/' src/price.js
git commit -am "Discount from five pieces on"
git push
gh run watch` }
    }
  ],
  quiz: [
    { q: 'A pull request waits for the check <code>test</code>, which never appears. What do you suspect first?', options: ['The test is very slow', 'The workflow file is invalid or its filters do not match, so nothing started', 'The reviewer is on holiday', 'The branch has too many commits'], answer: 1, explain: 'No job at all is a different problem from a red job.' },
    { q: '"Resource not accessible by integration" or "denied" in a job usually means:', options: ['The internet is down', 'The job\'s token lacks a permission', 'The test failed', 'The runner is too small'], answer: 1, explain: 'Give this one job the one permission it needs.' },
    { q: 'The code is unchanged, yet the pipeline is red since today. What could have changed?', options: ['Nothing, so it must be a mistake in GitHub', 'Settings, variables, expired secrets, or a version that was not pinned', 'The name of the branch', 'The tests changed by themselves'], answer: 1, explain: 'Everything that is not fixed in the repository can change behind your back.' }
  ],
  project:
  {
    id: 'ci-break-fix-p',
    title: 'The whole line, green and honest',
    instructions: `<p>A colleague wrote this pipeline late at night. It has <b>four</b> faults. Repair them all, and end with a green run on <code>main</code> in which</p>
<ol><li>the tests really decide,</li><li><code>build</code> runs after <code>test</code>,</li><li>the website lies in the artifact <code>website</code>,</li><li>no job may write anything.</li></ol>`,
    kind: 'ops',
    open: [".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: ci\non: push\npermissions: write-all\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n        continue-on-error: true\n  build:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run build\n      - uses: actions/upload-artifact@v5\n        with:\n          name: website\n          path: build\n')), hub: {}}; },
    run: `git commit --allow-empty -m "Start"
git push`,
    goals: [
    { t: 'A failing test would stop the run', f: function (w, h) { return (!/continue-on-error/.test(h.file('.github/workflows/ci.yml')) && h.run().conclusion === 'success' && w.hub.runs.length > 1); } },
    { t: 'build waits for test', f: function (w, h) { return ((h.job(h.run(), 'build').needs || []).indexOf('test') >= 0); } },
    { t: 'The artifact holds the website', f: function (w, h) { return (!!((h.run().arts || {}).website || { files: {} }).files['index.html']); } },
    { t: 'No job may write', f: function (w, h) { return ((h.run().jobs || []).length === 2 && h.run().jobs.every(function (j) { return !Object.keys(j.perms || {}).some(function (k) { return j.perms[k] === 'write'; }); })); } }
  ],
    hint: '<code>continue-on-error</code>, <code>needs</code>, the folder of the artifact (look what the build creates), and <code>permissions</code>.',
    solution: { run: `gh run view --log
sed -i '/continue-on-error/d; s/write-all/{ contents: read }/; s/path: build/path: dist/; s/^  build:/  build:\\n    needs: test/' .github/workflows/ci.yml
actionlint
git commit -am "Repair the pipeline"
git push
gh run view --verbose` }
  }
});
