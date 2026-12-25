/* Consoles inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('works-in-staging', {
    text: `<p>The workflow <code>deploy</code> sends the same version to staging and to production. Staging is fine, production fails. Find out what differs. The settings are variables of the environments: <code>gh variable list --env staging</code> and <code>gh variable list --env production</code>.</p>
<p>Repair production, then start the failed job again with <code>gh run rerun --failed</code>.</p>`,
    open: ["check-config.js",".github/workflows/deploy.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'check-config.js': "// stops the deployment when a setting is missing or makes no sense\nconst e = process.env;\nconst wrong = [];\nif (!/^postgres:\\/\\//.test(e.DATABASE_URL || '')) wrong.push('DATABASE_URL must start with postgres://');\nif (!/^\\d+$/.test(e.PORT || '')) wrong.push('PORT must be a number');\nif (!['debug', 'info', 'warn', 'error'].includes(e.LOG_LEVEL)) wrong.push('LOG_LEVEL must be debug, info, warn or error');\nif (wrong.length) {\n  console.log('configuration refused:');\n  wrong.forEach((w) => console.log('  - ' + w));\n  process.exit(1);\n}\nconsole.log('configuration accepted, starting on port ' + e.PORT);\n" }, CAFE.wf((function () { var s = '    steps:\n      - uses: actions/checkout@v6\n      - run: node check-config.js\n        env:\n          DATABASE_URL: ${{ vars.DATABASE_URL }}\n          PORT: ${{ vars.PORT }}\n          LOG_LEVEL: ${{ vars.LOG_LEVEL }}\n'; return 'name: deploy\non: push\npermissions:\n  contents: read\njobs:\n  staging:\n    runs-on: ubuntu-latest\n    environment: staging\n' + s + '  production:\n    needs: staging\n    runs-on: ubuntu-latest\n    environment: production\n' + s; })(), 'deploy.yml'))), hub: { envs: { staging: { vars: { DATABASE_URL: 'postgres://db.staging:5432/cafe', PORT: '3000', LOG_LEVEL: 'debug' } }, production: { vars: { DATABASE_URL: 'db.production:5432/cafe', LOG_LEVEL: 'INFO', PORT: '3000' } } } }}; },
    run: `git commit --allow-empty -m "Release 1.4.0"
git push`,
    goals: [
      { t: 'You compared the settings of both environments', f: function (w, h) { return (h.ran(/variable list.*staging/) && h.ran(/variable list.*production/)); } },
      { t: 'Production accepted its configuration', f: function (w, h) { return (h.job(h.run(/^deploy$/), 'production').conclusion === 'success'); } },
      { t: 'The code was not changed', f: function (w, h) { return (h.run(/^deploy$/).sha === w.git.repo.refs.main && h.job(h.run(/^deploy$/), 'production').conclusion === 'success' && w.hub.runs.length === 1); } }
    ],
    hint: 'The log names two settings. <code>gh variable set NAME --env production --body VALUE</code>.',
    solution: { run: `gh run view --log-failed
gh variable list --env staging
gh variable list --env production
gh variable set DATABASE_URL --env production --body postgres://db.production:5432/cafe
gh variable set LOG_LEVEL --env production --body info
gh run rerun --failed
gh run view` }
  });

  OPSUI.lab('rename-live', {
    text: `<p>The database runs in a container. <code>node old.js</code> is the version the guests use now: it reads and writes <code>name</code>. <code>node new.js</code> is the next one: it reads and writes <code>full_name</code>. While the release is running, <b>both must work</b>.</p>
<ol><li>Expand: add <code>full_name</code> (type text), and copy the old values into it.</li><li>Prove that both programs work, one after the other.</li><li>The guest written by the old program has no <code>full_name</code> yet. Copy again.</li><li>Contract: drop <code>name</code>. Afterwards the new program must still work.</li></ol>
<p>SQL goes like this: <code>docker exec db psql -U postgres -c "SELECT * FROM guests"</code></p>`,
    files: {
      'old.js': `const { Pool } = require('pg');
const db = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  await db.query("INSERT INTO guests (name) VALUES ('Olga Old')");
  const r = await db.query('SELECT id, name FROM guests');
  console.log('old version works, ' + r.rows.length + ' guests');
})();
`,
      'new.js': `const { Pool } = require('pg');
const db = new Pool({ connectionString: process.env.DATABASE_URL });
(async () => {
  await db.query("INSERT INTO guests (full_name) VALUES ('Nils New')");
  const r = await db.query('SELECT id, full_name FROM guests');
  const empty = r.rows.filter((g) => !g.full_name).length;
  console.log('new version works, ' + r.rows.length + ' guests, ' + empty + ' without a name');
})();
`
    },
    open: ["old.js","new.js"],
    boards: [],
    world: function () { return {cwd: 'cafe', env: { DATABASE_URL: 'postgres://postgres:test@localhost:5432/postgres' }}; },
    run: `docker run -d --name db -p 5432:5432 -e POSTGRES_PASSWORD=test postgres:18
sleep 8
docker exec db psql -U postgres -c "CREATE TABLE guests (id serial PRIMARY KEY, name text); INSERT INTO guests (name) VALUES ('Ada Lind'), ('Bo Berg'), ('Cy Dahl')"`,
    goals: [
      { t: 'Both columns exist, and both versions work', f: function (w, h) { return (w.log.some(function (l) { return /node old\.js/.test(l.line) && /old version works/.test(l.out); }) && w.log.some(function (l) { return /node new\.js/.test(l.line) && /new version works/.test(l.out); })); } },
      { t: 'The old column is gone, and nobody lost a name', f: function (w, h) { return ((function () { var t = (h.ctr('db').proc.tables || {}).guests; return t.cols.indexOf('name') < 0 && t.cols.indexOf('full_name') >= 0 && t.length >= 5 && t.every(function (g) { return !!g.full_name; }) && t.some(function (g) { return g.full_name === 'Ada Lind'; }) && t.some(function (g) { return g.full_name === 'Olga Old'; }); })()); } },
      { t: 'The new version works after the last step', f: function (w, h) { return ((function () { var L = w.log.map(function (l) { return l; }), i = L.map(function (l) { return /drop\s+(column\s+)?name/i.test(l.line) && !l.code; }).lastIndexOf(true); return i >= 0 && L.slice(i).some(function (l) { return /node new\.js/.test(l.line) && /new version works/.test(l.out); }); })()); } }
    ],
    hint: '<code>ALTER TABLE guests ADD COLUMN full_name text</code>, <code>UPDATE guests SET full_name = name WHERE full_name IS NULL</code>, <code>ALTER TABLE guests DROP COLUMN name</code>.',
    solution: { run: `docker exec db psql -U postgres -c "SELECT * FROM guests"
docker exec db psql -U postgres -c "ALTER TABLE guests ADD COLUMN full_name text"
docker exec db psql -U postgres -c "UPDATE guests SET full_name = name WHERE full_name IS NULL"
node old.js
node new.js
docker exec db psql -U postgres -c "SELECT * FROM guests"
docker exec db psql -U postgres -c "UPDATE guests SET full_name = name WHERE full_name IS NULL"
docker exec db psql -U postgres -c "ALTER TABLE guests DROP COLUMN name"
node new.js` }
  });

  OPSUI.lab('flag-room', {
    text: `<p>The café keeps its flags in <code>flags.json</code>. <code>node guests.js</code> shows what 1,000 guests see and how many of their requests fail. Do three things:</p>
<ol><li>The gift cards are finished. Give them first to 10 percent of the guests, look at the result, then give them to everybody.</li><li>Meanwhile the new search makes trouble. Switch it off.</li><li>The team (<code>staff</code>) may see the loyalty points already, everybody else may not.</li></ol>`,
    files: {
      'flags.json': `{
  "gift-cards": { "percent": 0 },
  "new-search": { "percent": 100 },
  "loyalty-points": { "percent": 0, "groups": [] }
}
`,
      'guests.js': `// which guest sees what? The same guest always gets the same answer.
const flags = JSON.parse(require('fs').readFileSync('flags.json'));

function bucket(guest, flag) {          // a stable number from 0 to 99
  let h = 7;
  for (const c of flag + ':' + guest) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return h % 100;
}
function isOn(flag, guest) {
  const f = flags[flag] || { percent: 0 };
  if ((f.groups || []).includes(guest.group)) return true;
  return bucket(guest.id, flag) < f.percent;
}

const seen = {};
let failed = 0;
for (let id = 1; id <= 1000; id++) {
  const guest = { id: id, group: id <= 20 ? 'staff' : 'guest' };
  for (const flag of Object.keys(flags)) if (isOn(flag, guest)) seen[flag] = (seen[flag] || 0) + 1;
  if (isOn('new-search', guest) && id % 12 === 0) failed++;
}
for (const flag of Object.keys(flags)) console.log(flag + ': ' + (seen[flag] || 0) + ' of 1000 guests');
console.log('failed requests: ' + failed / 10 + ' %');
`
    },
    open: ["flags.json","guests.js"],
    boards: [],
    world: function () { return {cwd: 'cafe', lite: true}; },
    goals: [
      { t: 'The gift cards went out in two steps', f: function (w, h) { return ((function () { var L = w.log.filter(function (l) { return /node guests\.js/.test(l.line); }).map(function (l) { return +(/gift-cards: (\d+)/.exec(l.out) || [])[1]; }); return L.some(function (n, i) { return n > 50 && n < 200 && L.slice(i + 1).indexOf(1000) >= 0; }); })()); } },
      { t: 'The new search is off, nothing fails any more', f: function (w, h) { return (w.log.some(function (l) { return /new-search: 0 /.test(l.out) && /failed requests: 0 %/.test(l.out); })); } },
      { t: 'Only the team sees the loyalty points', f: function (w, h) { return (w.log.some(function (l) { return /loyalty-points: 20 of/.test(l.out); }) && JSON.parse(h.file('flags.json'))['loyalty-points'].percent === 0); } }
    ],
    hint: '<code>"groups": ["staff"]</code>. Run <code>node guests.js</code> after every change.',
    solution: { run: `node guests.js
sed -i 's/"gift-cards": { "percent": 0/"gift-cards": { "percent": 10/; s/"new-search": { "percent": 100/"new-search": { "percent": 0/' flags.json
node guests.js
sed -i 's/"gift-cards": { "percent": 10/"gift-cards": { "percent": 100/; s/"groups": \\[\\]/"groups": ["staff"]/' flags.json
node guests.js` }
  });

  OPSUI.lab('ten-minutes', {
    text: ``,
    
  });
})();
