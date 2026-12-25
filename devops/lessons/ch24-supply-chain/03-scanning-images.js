window.LESSONS.push({
  id: 'scanning-images',
  title: 'Scanning images',
  summary: '246 findings. Three of them matter. How to tell them apart, and how the pile gets smaller by itself.',
  sections: [
    {
      heading: 'What the scanner does, and does not',
      html: `
<p>A scanner lists the packages in the image and compares them with a database of known holes (<b>CVEs</b>). It does <b>not</b> know whether your program uses the package at all, or whether anybody can reach it. So it finds too much, and never everything.</p>
`
    },
    {
      heading: 'Sort in four questions',
      html: `
<ol><li><b>Is there a repair?</b> Without one, you can only wait or remove the package.</li><li><b>Is it already being exploited?</b> The US agency CISA keeps a list, the <b>KEV</b>. The <b>EPSS</b> value estimates the probability for the next 30 days.</li><li><b>Can anybody reach it?</b> The web framework: yes. ImageMagick in an API that never touches pictures: no.</li><li><b>How bad would it be?</b> This is the CVSS value from 0 to 10. It is only the fourth question, although everybody looks at it first.</li></ol>
`
    },
    {
      heading: 'An image ages while standing still',
      html: `
<p>You change nothing, and in a month the same image has 20 more holes: not because it got worse, but because more is known. So:</p>
<ul><li><b>Rebuild regularly</b>, for example each week, even without changes. Renovate or Dependabot suggest new base images as pull requests.</li><li><b>Scan what is running</b>, not only what is being built. A tool in the cluster (Trivy Operator) or in the registry does this every day.</li><li><b>Fewer packages</b>: a distroless image has hardly anything that could have a hole.</li></ul>
`,
      tip: 'With a <b>VEX</b> file, you can state in a machine-readable form: "contained, but not affected, because…". Scanners read it, and your customers need not ask the same question again.'
    }
  ],
  exercises: [
    {
      id: 'scanning-images-1',
      title: 'What is running, and how bad is it?',
      instructions: `<p>Four images are running. Which one needs attention first? For each one, count the CRITICAL findings <b>with a repair</b>.</p>
<p><code>trivy image --severity CRITICAL --ignore-unfixed --format json IMAGE | jq '[.Results[].Vulnerabilities[]] | length'</code></p>
<ol><li>Write <code>scan-all.sh</code>: it goes through <code>images.txt</code>, and prints <code>NUMBER IMAGE</code> for each one, the worst first.</li><li>Write the worst one into <code>first.txt</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'images.txt': `ghcr.io/harbour/web:2.0.0
ghcr.io/harbour/api:1.5.0
ghcr.io/harbour/worker:1.4.0
ghcr.io/harbour/report:0.9.0
`,
      'scan-all.sh': `#!/usr/bin/env bash

`
    },
      open: ["scan-all.sh","images.txt"],
      boards: [],
      world: function () { return {cwd: 'cafe', registry: { 'ghcr.io/harbour/web:2.0.0': { like: 'nginx:1.31', vulns: [1, 4, 11, 60] }, 'ghcr.io/harbour/api:1.5.0': { like: 'node:24-slim', vulns: [2, 6, 9, 30] }, 'ghcr.io/harbour/worker:1.4.0': { like: 'node:18', vulns: [11, 48, 130, 220] }, 'ghcr.io/harbour/report:0.9.0': { like: 'node:24-slim', vulns: [0, 1, 3, 9] } }}; },
      goals: [
      { t: 'The script prints four lines, the worst first', f: function (w, h) { return ((L => L.length === 4 && L.every(l => /^\s*\d+\s+ghcr\.io/.test(l)) && /worker/.test(L[0]) && /report/.test(L[3]) && L.every((l, i) => !i || parseInt(l) <= parseInt(L[i - 1])))(h.sh('bash scan-all.sh').out.trim().split('\n'))); } },
      { t: 'It reads the list, so that new images join in automatically', f: function (w, h) { return (/images\.txt/.test(h.file('scan-all.sh')) && !/worker/.test(h.file('scan-all.sh'))); } },
      { t: 'The first one to be repaired', f: function (w, h) { return (/worker/.test(h.file('first.txt'))); } }
    ],
      solution: { files: {
      'scan-all.sh': `#!/usr/bin/env bash

while read -r image; do
  n=$(trivy image --severity CRITICAL --ignore-unfixed --format json "$image" | jq '[.Results[].Vulnerabilities[]] | length')
  echo "$n $image"
done < images.txt | sort -rn
`
    }, run: `bash scan-all.sh
bash scan-all.sh | head -1 > first.txt` }
    }
  ],
  quiz: [
    { q: 'Which of these findings do you repair first?', options: ['CVSS 9.8 in a package that your program never uses', 'CVSS 7.5 in the web framework, on the list of attacked holes', 'CVSS 9.0 without any repair', 'The oldest one'], answer: 1, explain: 'Reachable and already being exploited beats a higher number.' },
    { q: 'Nothing was changed for a month, and still the scanner finds 20 more holes. Why?', options: ['The image was manipulated', 'The scanner is broken', 'New holes became known; the packages in the image are the same', 'The registry adds packages'], answer: 2, explain: 'That is why one also scans what is running, and rebuilds regularly.' },
    { q: 'Why does an exception need an expiry date?', options: ['Because Trivy requires it', 'Otherwise it stays for ever, and nobody remembers why', 'So that the file does not get too long', 'For the auditors\' colours'], answer: 1, explain: 'After the date, the finding comes back by itself, and somebody looks again.' }
  ],
  project:
  {
    id: 'scanning-images-p',
    title: 'The nightly look',
    instructions: `<p>Write the workflow <code>.github/workflows/nightly-scan.yml</code>:</p>
<ol><li>Every night (<code>schedule</code>, <code>cron: '0 3 * * *'</code>) and by hand (<code>workflow_dispatch</code>).</li><li>Permission: only <code>contents: read</code>.</li><li>It scans the published image <code>ghcr.io/harbour/api:1.5.0</code> for CRITICAL and HIGH with a repair, and fails if there is something: <code>trivy image … --exit-code 1</code>.</li><li>A second job <code>tell</code> runs <b>only if the scan has failed</b> (<code>if: failure()</code>), and prints a sentence.</li></ol>
<p>Check with <code>actionlint</code>. Commit, push, and start it: <code>gh workflow run nightly-scan.yml</code>.</p>`,
    kind: 'ops',
    files: {
    '.github/workflows/nightly-scan.yml': `name: nightly-scan
on:
`
  },
    open: [".github/workflows/nightly-scan.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', hub: {}, git: CAFE.repo({}), registry: { 'ghcr.io/harbour/api:1.5.0': { like: 'node:24-slim', vulns: [2, 6, 9, 30] } }}; },
    goals: [
    { t: 'Every night and by hand, with little permission', f: function (w, h) { return ((y => (y.on || y[true]).schedule[0].cron === '0 3 * * *' && 'workflow_dispatch' in (y.on || y[true]) && JSON.stringify(y.permissions) === '{"contents":"read"}')(h.yml('.github/workflows/nightly-scan.yml')[0])); } },
    { t: 'The scan has run, and rang the alarm', f: function (w, h) { return (h.run(/nightly/).conclusion === 'failure' && h.run(/nightly/).jobs.some(j => j.conclusion === 'failure' && j.steps.some(s => /DEMO-/.test(s.log)))); } },
    { t: '"tell" ran because of it', f: function (w, h) { return ((h.job(h.run(/nightly/), 'tell') || {}).conclusion === 'success' && /failure\(\)/.test(h.file('.github/workflows/nightly-scan.yml'))); } }
  ],
    solution: { files: {
    '.github/workflows/nightly-scan.yml': `name: nightly-scan
on:
  schedule:
    - cron: '0 3 * * *'
  workflow_dispatch:

permissions:
  contents: read

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - run: trivy image --severity CRITICAL,HIGH --ignore-unfixed --exit-code 1 ghcr.io/harbour/api:1.5.0

  tell:
    needs: scan
    if: failure()
    runs-on: ubuntu-latest
    steps:
      - run: echo "The published image has holes that can be repaired. Please rebuild it."
`
  }, run: `actionlint
git add .
git commit -m "Scan the published image every night"
git push
gh workflow run nightly-scan.yml
gh run view --log-failed` }
  }
});
