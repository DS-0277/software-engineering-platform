/* Consoles inside the lessons of chapter 24 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.lab('leaked-key', {
    text: `<ol><li>Find it: <code>gitleaks git</code>. Which commit? Which key? (<code>harbour keys list</code>)</li><li>Switch off exactly this key: <code>harbour keys disable ID</code>.</li><li>What happened with it? <code>harbour audit --key ID</code>. Delete what does not belong to you (<code>harbour server list</code>, <code>harbour server delete NAME</code>).</li><li>Create a new key: <code>harbour keys create --name deploy-2</code>. Store its secret as <code>HARBOUR_SECRET</code> in GitHub (<code>gh secret set HARBOUR_SECRET --body …</code>), not in a file.</li><li>Remove the line from <code>deploy.env</code>, and commit.</li><li>Delete the old key for good.</li></ol>`,
    open: ["deploy.env"],
    boards: ["cloud","git"],
    world: function () { return {cwd: 'cafe', keys: [{ id: 'HBK7Q2ANN01', name: 'ann-laptop', made: '2026-06-02', used: 'yesterday' }, { id: 'HBK3F9DEP77', name: 'deploy', made: '2025-01-15', used: '4 minutes ago' }, { id: 'HBK8Z1BAK42', name: 'backup', made: '2026-02-11', used: '02:00 today' }], audit: ['18:02  HBK3F9DEP77  10.0.4.7       server list', '02:00  HBK8Z1BAK42  10.0.4.9       bucket upload cafe-backups', '03:14  HBK3F9DEP77  198.51.100.23  server list', '03:14  HBK3F9DEP77  198.51.100.23  bucket list', '03:15  HBK3F9DEP77  198.51.100.23  server create --name xmr-01 --size xlarge', '03:15  HBK3F9DEP77  198.51.100.23  server create --name xmr-02 --size xlarge', '08:56  HBK3F9DEP77  198.51.100.23  server list'], cloud: [{ type: 'harbour_server', id: 'srv-01', attrs: { name: 'web', size: 'small' } }, { type: 'harbour_server', id: 'srv-91', attrs: { name: 'xmr-01', size: 'xlarge' } }, { type: 'harbour_server', id: 'srv-92', attrs: { name: 'xmr-02', size: 'xlarge' } }], hub: {}, git: { user: 'maya', log: [['Start the café', { 'README.md': '# Harbour Cafe\n', 'deploy.sh': '#!/usr/bin/env bash\nsource deploy.env\nharbour server list\n' }], ['Make deploying easier', { 'deploy.env': 'REGION=north-1\nHARBOUR_KEY_ID=HBK3F9DEP77\nHARBOUR_SECRET=9f2c81d07ab44e5f8c33\n' }, 'ben'], ['Correct a typing error', { 'README.md': '# Harbour Café\n' }]] }}; },
    goals: [
      { t: 'Found: which commit, which key', f: function (w, h) { return (h.ran(/harbour keys/) && h.tried(/gitleaks git/)); } },
      { t: 'The leaked key is switched off or gone, the others still work', f: function (w, h) { return (w.keys.filter(k => k.id === 'HBK3F9DEP77' && k.active !== false).length === 0 && w.keys.filter(k => /ann-laptop|backup/.test(k.name) && k.active !== false).length === 2); } },
      { t: 'First switched off, then everything else', f: function (w, h) { return ((L => L.findIndex(l => /keys (disable|delete) (HBK3F9DEP77|deploy)\b/.test(l)) >= 0 && L.findIndex(l => /keys (disable|delete)/.test(l)) < L.findIndex(l => /server delete/.test(l)))(w.log.map(l => l.line))); } },
      { t: 'The strangers\' servers are gone, yours is still there', f: function (w, h) { return (h.cloud('harbour_server').map(s => s.name).join() === 'web' && h.ran(/harbour audit/)); } },
      { t: 'A new key, stored in GitHub and not in the file', f: function (w, h) { return (w.keys.some(k => k.at !== undefined && k.active && w.hub.secrets.HARBOUR_SECRET === k.secret) && !/HARBOUR_SECRET=\S/.test(h.file('deploy.env')) && h.sh('git status --porcelain').out.trim() === ''); } },
      { t: 'The old key is deleted', f: function (w, h) { return (!w.keys.some(k => k.id === 'HBK3F9DEP77')); } }
    ],
    solution: { run: `gitleaks git
harbour keys list
harbour keys disable HBK3F9DEP77
harbour audit --key HBK3F9DEP77
harbour server list
harbour server delete xmr-01
harbour server delete xmr-02
harbour keys create --name deploy-2 > /tmp/key
gh secret set HARBOUR_SECRET --body "$(grep '^secret' /tmp/key | cut -d' ' -f2)"
rm /tmp/key
sed -i '/HARBOUR_SECRET/d' deploy.env
git commit -am "Take the secret out of the file"
harbour keys delete HBK3F9DEP77` }
  });

  OPSUI.lab('triage-report', {
    text: `<p>(The findings here are invented; their numbers begin with <code>DEMO-</code>.)</p>
<ol><li>Build and look: <code>docker build -t api:1 .</code>, <code>trivy image api:1</code>. Count by severity.</li><li><code>exploited.txt</code> contains the findings that are already being used in attacks. Which <b>library of the program itself</b> is on it? (The last table of the report.) Update it with <code>npm install NAME@VERSION</code>.</li><li>Most of the rest comes from the base image: <code>node:24</code> contains compilers and image tools. Take <code>node:24-slim</code>. Build <code>api:2</code>, and scan again.</li><li>Three HIGH findings are left. The image's makers will rebuild it in the next few days. Put them into <code>.trivyignore</code>, with a reason and an <b>expiry date</b>: <code>DEMO-2026-1234 exp:2027-01-15</code>.</li><li>The gate must be satisfied: <code>trivy image --severity CRITICAL,HIGH --exit-code 1 api:2</code></li></ol>`,
    files: {
      '.trivyignore': `# FINDING  exp:YEAR-MONTH-DAY   and a reason above it

`
    },
    open: ["Dockerfile",".trivyignore","exploited.txt"],
    boards: ["docker"],
    world: function () { return {cwd: 'cafe', files: CAFE.api({ 'Dockerfile': 'FROM node:24\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY *.js ./\nUSER node\nCMD ["node", "server.js"]\n', 'package.json': JSON.stringify({ name: 'api', version: '1.4.0', dependencies: { express: '5.2.1', pg: '8.18.0', 'tiny-markdown': '2.1.3' } }, null, 2) + '\n', 'exploited.txt': 'DEMO-2026-0127\nDEMO-2026-4880\nDEMO-2025-3310\n' }), advisories: { 'tiny-markdown': { below: '2.1.5', fixed: '2.1.5', sev: 'high', title: 'a crafted text runs commands' } }}; },
    goals: [
      { t: 'You have seen the whole report', f: function (w, h) { return (w.log.some(l => /trivy image/.test(l.line) && /233 more|Total: 24\d/.test(l.out))); } },
      { t: 'The attacked library is repaired', f: function (w, h) { return (/"tiny-markdown":\s*"\^?2\.1\.([5-9]|\d\d)"/.test(h.file('package.json'))); } },
      { t: 'A smaller base image', f: function (w, h) { return (/^FROM node:24-(slim|alpine|trixie-slim)/m.test(h.file('Dockerfile')) && !!h.img('api:2')); } },
      { t: 'What is accepted has an expiry date and a reason', f: function (w, h) { return ((L => L.filter(l => /^DEMO/.test(l)).length > 0 && L.filter(l => /^DEMO/.test(l)).every(l => /exp:20\d\d-\d\d-\d\d/.test(l)) && L.filter(l => /^#/.test(l)).length > 1)(h.file('.trivyignore').split('\n'))); } },
      { t: 'The gate opens', f: function (w, h) { return (h.sh('trivy image --severity CRITICAL,HIGH --exit-code 1 api:2').code === 0); } }
    ],
    solution: { run: `docker build -q -t api:1 .
trivy image api:1
cat exploited.txt
npm install tiny-markdown@2.1.5
sed -i 's/^FROM node:24$/FROM node:24-slim/' Dockerfile
docker build -q -t api:2 .
trivy image --severity CRITICAL,HIGH api:2
printf '# waiting for the new base image, our program uses none of the three\\nDEMO-2026-7190 exp:2027-01-15\\nDEMO-2026-8964 exp:2027-01-15\\nDEMO-2026-6796 exp:2027-01-15\\n' >> .trivyignore
trivy image --severity CRITICAL,HIGH --exit-code 1 api:2` }
  });
})();
