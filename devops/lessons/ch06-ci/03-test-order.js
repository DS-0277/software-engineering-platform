window.LESSONS.push({
  id: 'test-order',
  title: 'Which tests, and in what order',
  summary: 'Fast checks first, flaky tests, and failure messages that help.',
  sections: [
    {
      heading: 'A pyramid of checks',
      html: `
<p>Tests differ in speed and in how much they cover:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Example</th><th>Time each</th><th>How many</th></tr><tr><td><b>Static checks</b></td><td>Linter, types, search for passwords</td><td>Seconds for everything</td><td>All</td></tr><tr><td><b>Unit tests</b></td><td>One function, no network</td><td>Milliseconds</td><td>Hundreds</td></tr><tr><td><b>Integration tests</b></td><td>API together with a real database</td><td>Seconds</td><td>Dozens</td></tr><tr><td><b>End-to-end tests</b></td><td>A robot orders a bun in a real browser</td><td>Half a minute</td><td>A handful</td></tr></table></div>
<p>Many cheap ones at the bottom, few expensive ones at the top. That is the <b>test pyramid</b>.</p>
`
    },
    {
      heading: 'Fail fast',
      html: `
<p>Put the check first that is <b>quick</b> and finds <b>many</b> mistakes. If the linter complains after ten seconds, nobody has to wait twelve minutes for the browser tests. In GitHub Actions this is what <code>needs</code> is for: the expensive job starts only when the cheap one is green.</p>
<p>But do not put everything in one long row either. What does not depend on each other runs side by side.</p>
`
    },
    {
      heading: 'Flaky tests',
      html: `
<p>A <b>flaky</b> test is sometimes green and sometimes red although nobody changed anything. The usual reasons are waiting for a fixed time, a dependence on the order, the clock, or a real network.</p>
<p>They are poison. After the third false alarm, people press "run again" without reading, and one day the alarm was real. So: <b>quarantine</b> at once (out of the blocking checks, into a list with an owner), then repair or delete it within a week.</p>
`
    },
    {
      heading: 'Messages that help',
      html: `
<p>A red cross costs time when nobody knows why. A good failure says <b>what</b> was expected, <b>what</b> came instead, and <b>where</b> to look. Keep the evidence, too: upload logs, screenshots and reports with <code>if: failure()</code>.</p>
`,
      tip: 'Read the log from the <b>first</b> error down, not from the end up. The last lines are often only the echo of the first one.'
    }
  ],
  exercises: [
    {
      id: 'test-order-1',
      title: 'Fail fast, keep the evidence',
      instructions: `<p>The café's pipeline starts everything at once, even the slow browser tests (<code>npm run e2e</code>), and when they fail nothing remains to look at.</p>
<ol><li>Let <code>e2e</code> wait for <code>quick</code>.</li><li>When <code>e2e</code> fails, upload the folder <code>report</code> as the artifact <code>e2e-report</code>, and only then.</li><li>Push. The browser test fails, because there is a real mistake. Read it and repair <code>src/menu.js</code>. Push again.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml","src/menu.js"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'package.json': CAFE.app['package.json'].replace('"build"', '"e2e": "node e2e/run.js",\n    "build"'), 'src/menu.js': "// the text on the order button\nmodule.exports = { button: 'Oder now' };\n", 'e2e/run.js': "const fs = require('fs');\nconst { button } = require('../src/menu');\nif (button !== 'Order now') {\n  fs.writeFileSync('report/order.txt', 'Looked for a button \"Order now\", found \"' + button + '\"');\n  console.log('FAILED order a bun: no button \"Order now\". See report/order.txt');\n  process.exit(1);\n}\nconsole.log('ok order a bun');\n" }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  quick:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run lint\n      - run: npm test\n  e2e:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run e2e\n'))), hub: {}}; },
      goals: [
      { t: 'e2e waits for quick', f: function (w, h) { return ([].concat(((h.yml('.github/workflows/ci.yml')[0].jobs || {}).e2e || {}).needs || []).indexOf('quick') >= 0); } },
      { t: 'A failed run kept its report', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.conclusion === 'failure' && r.arts['e2e-report']; })); } },
      { t: 'Now everything is green, without an upload', f: function (w, h) { return (h.run().conclusion === 'success' && !h.run().arts['e2e-report'] && h.job(h.run(), 'e2e').conclusion === 'success'); } }
    ],
      hint: 'The step after <code>npm run e2e</code> has <code>if: failure()</code> and <code>uses: actions/upload-artifact@v5</code>. The report says which text was found on the button.',
      solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  quick:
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
  e2e:
    needs: quick
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run e2e
      - if: failure()
        uses: actions/upload-artifact@v5
        with:
          name: e2e-report
          path: report
`
    }, run: `git commit -am "Quick checks first, keep the report"
git push
gh run view --log-failed
sed -i 's/Oder now/Order now/' src/menu.js
git commit -am "Correct the text on the button"
git push
gh run watch` }
    },
    {
      id: 'test-order-2',
      title: 'Where does it belong?',
      instructions: `<p>Sort the checks into the right place in the pipeline.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['First, within seconds', 'In the middle', 'At the end', 'Not in every run'],
      items: [
      { text: 'The linter finds an unused variable', bucket: 'First, within seconds', why: 'Cheap and quick, so it goes first.' },
      { text: 'A search for passwords in the changed files', bucket: 'First, within seconds', why: 'The sooner it stops, the fewer people saw the password.' },
      { text: 'The API saves an order in a real PostgreSQL', bucket: 'In the middle', why: 'Needs a database, takes some seconds.' },
      { text: 'Two hundred unit tests of the price rules', bucket: 'In the middle', why: 'Quick enough to run before anything expensive.' },
      { text: 'A robot orders a bun in three browsers', bucket: 'At the end', why: 'Slow and valuable. Only a few of them.' },
      { text: 'A load test with a thousand guests', bucket: 'Not in every run', why: 'At night or before a big release, against a separate environment.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do fast checks come first?', options: ['Slow checks are less important', 'Most mistakes are found within seconds, and the expensive machines are not started at all', 'They need no code', 'GitHub requires it'], answer: 1, explain: 'It saves waiting time and money.' },
    { q: 'A test is red once a week without any reason. What do you do?', options: ['Press "run again" whenever it happens', 'Remove all tests of this kind', 'Take it out of the blocking checks at once, give it an owner, and repair it soon', 'Raise its time limit to an hour'], answer: 2, explain: 'A test that lies makes people ignore the ones that do not.' },
    { q: 'Which test suite has a healthy shape?', options: ['300 browser tests, 10 unit tests', '400 unit tests, 40 with a database, 6 in a browser', 'Only a person who clicks through everything', '50 of each kind'], answer: 1, explain: 'Wide at the bottom, narrow at the top.' }
  ],
  project:
  {
    id: 'test-order-p',
    title: 'With a real database',
    instructions: `<p>The café's API has a test that needs PostgreSQL. Extend the workflow:</p>
<ol><li>The job <code>integration</code> waits for <code>quick</code>.</li><li>It starts a <b>service container</b> <code>postgres:18</code> with the password <code>test</code>, the port 5432, and a health check (<code>--health-cmd pg_isready</code>).</li><li>It runs <code>npm run test:db</code> with the variable <code>DATABASE_URL</code> set to <code>postgres://postgres:test@localhost:5432/postgres</code>.</li></ol>`,
    kind: 'ops',
    open: [".github/workflows/ci.yml","dbtest/order.test.js"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'package.json': CAFE.app['package.json'].replace('"node --test"', '"node --test test"').replace('"build"', '"test:db": "node --test dbtest",\n    "build"'), 'dbtest/order.test.js': "const test = require('node:test');\nconst assert = require('node:assert');\nconst { Pool } = require('pg');\n\ntest('an order is saved', async () => {\n  const db = new Pool({ connectionString: process.env.DATABASE_URL });\n  await db.query('CREATE TABLE orders (id int, dish text)');\n  await db.query('INSERT INTO orders VALUES ($1, $2)', [1, 'bun']);\n  const r = await db.query('SELECT * FROM orders');\n  assert.equal(r.rows[0].dish, 'bun');\n});\n" }, CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  quick:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm run lint\n      - run: npm test\n'))), hub: {}}; },
    goals: [
    { t: 'integration waits for quick and is green', f: function (w, h) { return (h.job(h.run(), 'integration').conclusion === 'success' && h.job(h.run(), 'integration').needs.indexOf('quick') >= 0); } },
    { t: 'The test really ran against PostgreSQL', f: function (w, h) { return (/an order is saved/.test((h.job(h.run(), 'integration').steps || []).map(function (s) { return s.log; }).join('')) && /postgres:18/.test(h.file('.github/workflows/ci.yml'))); } },
    { t: 'There is a health check', f: function (w, h) { return (/health-cmd/.test(h.file('.github/workflows/ci.yml')) && h.job(h.run(), 'integration').conclusion === 'success'); } }
  ],
    hint: '<code>services:</code> stands beside <code>steps:</code>. Inside: <code>db:</code> with <code>image</code>, <code>env</code>, <code>ports</code> and <code>options</code>.',
    solution: { files: {
    '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  quick:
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
  integration:
    needs: quick
    runs-on: ubuntu-latest
    services:
      db:
        image: postgres:18
        env:
          POSTGRES_PASSWORD: test
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready
          --health-interval 5s
          --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:test@localhost:5432/postgres
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run test:db
`
  }, run: `actionlint
git commit -am "Test with a real database"
git push
gh run view --log --job integration` }
  }
});
