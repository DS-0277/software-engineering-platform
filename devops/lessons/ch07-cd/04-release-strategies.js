window.LESSONS.push({
  id: 'release-strategies',
  title: 'Release strategies in the pipeline',
  summary: 'Rolling, blue-green and canary releases, automated, with a brake that works by itself.',
  sections: [
    {
      heading: 'Never everybody at once',
      html: `
<p>The simplest release stops the old version and starts the new one. In between nobody can order, and if the new one is broken, it is broken for <b>everybody</b>. Three better ways:</p>
<div class="tbl"><table><tr><th>Strategy</th><th>How</th><th>Way back</th><th>Costs</th></tr><tr><td><b>Rolling</b></td><td>Replace the copies one after the other</td><td>Roll back, takes minutes</td><td>Almost nothing</td></tr><tr><td><b>Blue-green</b></td><td>Build a complete second copy, then switch</td><td>Switch back, takes seconds</td><td>Twice the machines for a while</td></tr><tr><td><b>Canary</b></td><td>Give the new version to a few percent first, then to more</td><td>Turn to 0 %, takes seconds</td><td>Needs good measurements</td></tr></table></div>
<p>The name <b>canary</b> comes from the birds that miners took along. They showed bad air before people noticed it.</p>
`
    },
    {
      heading: 'What the pipeline has to know',
      html: `
<p>Automation needs a clear question: <b>is the new version at least as good as the old one?</b> Compare both at the same time, not today with yesterday:</p>
<ul><li>the share of failed requests,</li><li>the response time of the slow requests,</li><li>one number of the business, for example orders per minute.</li></ul>
<p>Decide <b>before</b> the release which value stops it. During the release everybody wants it to work, and "3 % errors" suddenly looks harmless.</p>
`
    },
    {
      heading: 'The brake',
      html: `
<p>The most important part is what happens on red. The pipeline must turn back <b>by itself</b> and then call a person, not the other way round.</p>
`,
      examples: [
        { caption: 'The skeleton of a careful release', noRun: true, lang: 'yaml', code: `      - run: ./traffic.sh 10          # 10 percent
      - run: ./watch.sh 5m            # fails when errors rise
      - run: ./traffic.sh 50
      - run: ./watch.sh 5m
      - run: ./traffic.sh 100
      - if: failure()
        run: ./traffic.sh 0           # everybody back to the old version` }
      ],
      tip: 'Old and new run side by side in all three strategies. So both must be able to work with the same database and the same messages. The next lesson is about exactly that.'
    }
  ],
  exercises: [
    {
      id: 'release-strategies-1',
      title: 'A brake for the café',
      instructions: `<p>The script <code>node traffic.js PERCENT</code> sends that share of the guests to the new version and watches it for a while. It fails when more than 1 % of the requests fail. At the moment, the workflow goes straight to 100.</p>
<ol><li>Change the job: 10, then 50, then 100 percent, as three steps.</li><li>If one of them fails, a last step sends everybody back with <code>node traffic.js 0</code>.</li><li>Push. Version 2.1.0 is bad. Read the log.</li><li>Repair it by setting <code>version.txt</code> to <code>2.1.1</code>, and release again.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/release.yml","version.txt"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'version.txt': '2.1.0\n', 'traffic.js': "// sends a share of the guests to the new version and watches it\nconst fs = require('fs');\nconst share = Number(process.argv[2]);\nconst version = fs.readFileSync('version.txt').trim();\nconst broken = version === '2.1.0';\nif (share === 0) {\n  console.log('all guests are back on the old version');\n} else {\n  const errors = broken ? (share < 20 ? 6.2 : 7.9) : 0.2;\n  console.log(share + ' % of the guests use ' + version + ', ' + errors + ' % of their requests fail');\n  if (errors > 1) {\n    console.log('too many errors');\n    process.exit(1);\n  }\n}\n" }, CAFE.wf('name: release\non: push\npermissions:\n  contents: read\njobs:\n  release:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - run: node traffic.js 100\n', 'release.yml'))), hub: {}}; },
      goals: [
      { t: 'The bad version was stopped at 10 percent, and everybody went back', f: function (w, h) { return (w.hub.runs.some(function (r) { var t = r.jobs.map(function (j) { return j.steps.map(function (s) { return s.log; }).join('\n'); }).join('\n'); return r.conclusion === 'failure' && /\n10 % of the guests use 2\.1\.0/.test(t) && !/\n(50|100) % of/.test(t) && /all guests are back/.test(t); })); } },
      { t: 'The good version went from 10 over 50 to 100 percent', f: function (w, h) { return ((function () { var t = (h.run(/^release$/).jobs || []).map(function (j) { return j.steps.map(function (s) { return s.log; }).join('\n'); }).join('\n'); return h.run(/^release$/).conclusion === 'success' && /\n10 %[\s\S]*\n50 %[\s\S]*\n100 %/.test(t) && !/are back/.test(t); })()); } }
    ],
      hint: 'A step with <code>if: failure()</code> runs only when an earlier one has failed.',
      solution: { files: {
      '.github/workflows/release.yml': `name: release
on: push
permissions:
  contents: read
jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: node traffic.js 10
      - run: node traffic.js 50
      - run: node traffic.js 100
      - if: failure()
        run: node traffic.js 0
`
    }, run: `git commit -am "Release in three steps, with a brake"
git push
gh run view --log
echo 2.1.1 > version.txt
git commit -am "Repair the order form"
git push
gh run view --log` }
    },
    {
      id: 'release-strategies-2',
      title: 'Which strategy?',
      instructions: `<p>An old accounting system runs on two large servers. Both versions cannot work side by side, because they lock the whole database. A short break at night is allowed. What do you choose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Never release again', why: 'That only postpones the problem.' },
      { text: 'Canary with 5 %', why: 'Two versions would run at the same time, which is exactly what is impossible here.' },
      { text: 'Rolling', why: 'Also mixes both versions for a while.' },
      { text: 'Stop, change, start, in the allowed window, with a tested way back', why: 'Not elegant, but honest. Canary and rolling need versions that tolerate each other.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What is the main advantage of a canary release?', options: ['It needs no measurements', 'It is the fastest', 'A mistake hits only a few guests before it is noticed', 'It needs no second version'], answer: 2, explain: 'That is why it is worth nothing without good measurements.' },
    { q: 'How do you go back in a blue-green release?', options: ['Build the old version again', 'Switch the traffic back to the old copy, which is still running', 'Restore the database from a backup', 'Wait for the next release'], answer: 1, explain: 'Keep the old copy until you are sure.' },
    { q: 'When should the limit for stopping be fixed?', options: ['During the release, when the numbers are there', 'Before the release', 'After the first complaint', 'It is not necessary'], answer: 1, explain: 'Under pressure, people find reasons to go on.' }
  ],
  project:
  {
    id: 'release-strategies-p',
    title: 'Blue and green',
    instructions: `<p>Two copies of the café run on one machine: <code>blue</code> (port 3001, version 1) and <code>green</code> (port 3002, version 2, new). Nginx sends all guests to blue. Write <code>switch.sh</code>, which gets a colour as its argument:</p>
<ol><li>It asks the new copy on its own port for <code>/healthz</code>. If the answer is not 200, it stops with exit code 1 and changes nothing.</li><li>Then it sets the port in <code>/etc/nginx/sites-enabled/cafe</code>, tests the configuration and reloads Nginx.</li></ol>
<p>Switch to green. Then stop green (<code>systemctl stop green</code>), switch back to blue, and prove that the script refuses to switch to a copy that is dead.</p>`,
    kind: 'ops',
    files: {
    'switch.sh': `#!/bin/bash
# usage: bash switch.sh blue|green
set -euo pipefail
`,
    '/etc/nginx/sites-enabled/cafe': `server {
    listen 80;
    server_name cafe.example;
    location / {
        proxy_pass http://127.0.0.1:3001;
    }
}
`,
    '/etc/systemd/system/blue.service': `[Service]
ExecStart=/usr/bin/node /srv/blue.js
`,
    '/etc/systemd/system/green.service': `[Service]
ExecStart=/usr/bin/node /srv/green.js
`
  },
    open: ["switch.sh","/etc/nginx/sites-enabled/cafe"],
    boards: ["machine"],
    world: function () { return {cwd: '/root', home: '/root', user: 'root',
server: { name: 'harbour-1', ip: '10.0.0.11', nginx: true, dirs: ['/srv/blue', '/srv/green'], zone: { 'cafe.example': { A: '10.0.0.11' } }, start: ['blue', 'green'], programs: { '/srv/blue.js': { port: 3001, addr: '127.0.0.1', reply: function () { return { status: 200, headers: {}, body: 'version 1\n' }; } }, '/srv/green.js': { port: 3002, addr: '127.0.0.1', reply: function () { return { status: 200, headers: {}, body: 'version 2\n' }; } } } }}; },
    goals: [
    { t: 'The guests saw version 2', f: function (w, h) { return (w.log.some(function (l) { return /^curl/.test(l.line) && /version 2/.test(l.out) && !/3002/.test(l.line); })); } },
    { t: 'The script refuses a dead copy', f: function (w, h) { return (w.log.some(function (l) { return /switch\.sh green/.test(l.line) && l.code; })); } },
    { t: 'Now they are on blue again, and everything works', f: function (w, h) { return (h.unit('green').state !== 'active' && /version 1/.test(h.http('http://cafe.example/').body || '') && w.log.some(function (l) { return /switch\.sh blue/.test(l.line) && !l.code; })); } }
  ],
    hint: '<code>case</code> is not needed: <code>if [ "$1" = green ]; then port=3002; else port=3001; fi</code>. <code>curl -fs URL &gt; /dev/null</code> fails for every status from 400 on, and when nobody answers.',
    solution: { files: {
    'switch.sh': `#!/bin/bash
# usage: bash switch.sh blue|green
set -euo pipefail

if [ "$1" = green ]; then port=3002; else port=3001; fi

if ! curl -fs "http://127.0.0.1:$port/healthz" > /dev/null; then
  echo "$1 does not answer, nothing changed"
  exit 1
fi

sed -i "s/127.0.0.1:300[12]/127.0.0.1:$port/" /etc/nginx/sites-enabled/cafe
nginx -t
nginx -s reload
echo "guests are now on $1"
`
  }, run: `curl http://cafe.example/
bash switch.sh green
curl http://cafe.example/
bash switch.sh blue
systemctl stop green
bash switch.sh green
curl http://cafe.example/` }
  }
});
