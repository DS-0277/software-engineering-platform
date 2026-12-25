window.LESSONS.push({
  id: 'pipeline-attacks',
  title: 'Attacks on pipelines',
  summary: 'The pipeline has the keys to everything, and it runs other people\'s code. That makes it the best target of all.',
  sections: [
    {
      heading: 'What is so attractive about it?',
      html: `
<p>Your pipeline can publish images, change the cluster, read secrets. And with each <code>uses:</code>, it runs a program by strangers. Whoever takes over <b>one</b> popular action gets into thousands of pipelines at the same time.</p>
`
    },
    {
      heading: 'Three real cases',
      html: `
<ul><li><b>March 2025, <code>tj-actions/changed-files</code></b>: attackers moved the tags of a popular action to their own commit. More than 20 000 repositories used it; passwords turned up in the logs.</li><li><b>Since September 2025, "Shai-Hulud"</b>: a worm in npm packages. It steals the tokens it finds, and uses them to infect the packages of its next victim.</li><li><b>March 2026, Trivy</b>: of all things, a security scanner. A harmless-looking change "use the correct pin" replaced one commit number by another. That number belonged to a commit in a <b>fork</b>. Later, tags were moved too.</li></ul>
`
    },
    {
      heading: 'Why pinning alone is not enough',
      html: `
<p>You learned in lesson 6.6: <code>uses: name@v2</code> can be moved, <code>name@SHA</code> cannot. That is right, and still important. But GitHub keeps a project and all its forks in <b>one</b> store. A commit that exists only in the attacker's fork can also be reached under the name of the original:</p>
<p>The comment <code># v6.0.2</code> is only text. Nobody checks it. Such a thing is called an <b>impostor commit</b>.</p>
`,
      examples: [
        { caption: 'This is NOT from the original project', noRun: true, lang: 'yaml', code: `- uses: actions/checkout@70379aad…   # v6.0.2` }
      ]
    },
    {
      heading: 'Workflow lockfiles',
      html: `
<p>Since October 2026, GitHub Actions has <b>lockfiles</b>, as npm has had for a long time. The command <code>gh actions-lock</code> writes <code>.github/workflows/actions.lock</code>: for each action the tag, the commit, and the number of the owner and the repository. At the start of a run, GitHub checks it, and refuses if the commit is not in the history of the <b>original</b>.</p>
<p>With the rule "Require lockfile", an organisation can demand this for all its repositories.</p>
`,
      examples: [
        { caption: '.github/workflows/actions.lock (shortened)', noRun: true, lang: 'yaml', code: `dependencies:
  'actions/checkout@v6.1.0':
    ref: 'v6.1.0'
    commit: 'sha1-d23441a48e516b6c34aea4fa41551a30e30af803'
    owner_id: 44036562
    repo_id: 197814629` }
      ]
    },
    {
      heading: 'Several walls, one behind the other',
      html: `
<p>A lockfile protects against exchanged code. It does not protect if the original itself is taken over <b>before</b> you lock it. So, in addition:</p>
<ul><li><b>Few rights</b>: <code>permissions: contents: read</code> for everything, more only for the one job that needs it.</li><li><b>Separate</b>: checks with foreign code in one job, secrets in another.</li><li><b>Only the necessary ways out</b>: a tool such as <code>step-security/harden-runner</code> allows connections only to listed addresses. The thief is in, but cannot get anything out.</li><li><b>No long-lived secrets</b>: OIDC. What does not exist cannot be stolen.</li><li><b>Wait a few days</b>: Dependabot and Renovate have a "cooldown". Most poisoned versions are discovered within days.</li><li><b>Who may start what</b>: workflow protections (since September 2026) define which people and events may start a workflow.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'pipeline-attacks-1',
      title: 'The friendly pull request',
      instructions: `<p>Ben's pull request "Use the correct pin" has already been merged. Since then, the workflow uses <code>harbour-tools/scan-image</code> with a commit number, and the comment <code># v2.1.0</code>. (This action is invented.) Something is wrong.</p>
<ol><li>Compare: <code>grep uses .github/workflows/release.yml</code> and <code>git ls-remote https://github.com/harbour-tools/scan-image</code>. Is the number there?</li><li>Look at the commit: <code>gh api repos/harbour-tools/scan-image/commits/THE_NUMBER</code>. It exists, and that is precisely the trap!</li><li>Let the tool check it: <code>gh extension install github/gh-actions-lock</code>, then <code>gh actions-lock</code>. What does it say?</li><li>Correct the line: use the real tag <code>v2.1.0</code>. Create the lockfile, check with <code>gh actions-lock --verify</code>.</li><li>The secret <code>REGISTRY_KEY</code> was in the hands of the impostor: replace it (<code>gh secret set REGISTRY_KEY --body NEW</code>). Commit and push.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/release.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', actions: { 'harbour-tools/scan-image': { out: 'Scanned the image. 0 critical findings.\n', tags: { 'v2': '4be1c0a97d2e5f38a6b1c9d0e7f2a3b4c5d6e7f8', 'v2.1.0': '4be1c0a97d2e5f38a6b1c9d0e7f2a3b4c5d6e7f8', 'v2.0.3': '11aa7c3e9d8b6f5a4c3b2a190807f6e5d4c3b2a1' }, commits: { '4be1c0a97d2e5f38a6b1c9d0e7f2a3b4c5d6e7f8': { msg: 'Release v2.1.0', by: 'harbour-tools', date: '2026-11-03T09:12:00Z' }, '9d03e5c1a7b24f6688c0d1e2f3a4b5c6d7e8f901': { msg: 'Release v2.1.0', by: 'harbour-tools', date: '2026-12-22T03:40:00Z', fork: true, evil: true } } } }, hub: { secrets: { REGISTRY_KEY: 'silver-anchor-2024' } }, git: CAFE.repo(CAFE.wf('name: release\non:\n  push:\n    branches: [main]\n  workflow_dispatch:\n\npermissions:\n  contents: read\n\njobs:\n  image:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: harbour-tools/scan-image@9d03e5c1a7b24f6688c0d1e2f3a4b5c6d7e8f901 # v2.1.0\n      - run: echo "publishing with a key of ${#KEY} letters"\n        env:\n          KEY: ${{ secrets.REGISTRY_KEY }}\n', 'release.yml'))}; },
      run: `gh workflow run release.yml`,
      goals: [
      { t: 'Compared with the original\'s list', f: function (w, h) { return (h.ran(/git ls-remote .*scan-image/)); } },
      { t: 'The tool has refused the impostor', f: function (w, h) { return (h.saw(/exists only in a fork/)); } },
      { t: 'The real version, and a lockfile that fits', f: function (w, h) { return (/scan-image@(v2\.1\.0|4be1c0a97d2e5f38a6b1c9d0e7f2a3b4c5d6e7f8)/.test(h.file('.github/workflows/release.yml')) && h.sh('gh actions-lock --verify').code === 0 && /4be1c0a/.test(h.file('.github/workflows/actions.lock'))); } },
      { t: 'The stolen secret was replaced', f: function (w, h) { return (w.hub.secrets.REGISTRY_KEY && w.hub.secrets.REGISTRY_KEY !== 'silver-anchor-2024'); } },
      { t: 'The next run is green, and nothing was stolen', f: function (w, h) { return ((r => r.conclusion === 'success' && r.event === 'push' && !w.stolen.some(s => s.run === r.id))(h.run(/release/))); } }
    ],
      solution: { run: `grep uses .github/workflows/release.yml
git ls-remote https://github.com/harbour-tools/scan-image
gh api repos/harbour-tools/scan-image/commits/9d03e5c1a7b24f6688c0d1e2f3a4b5c6d7e8f901
gh extension install github/gh-actions-lock
gh actions-lock
sed -i 's/scan-image@.*/scan-image@v2.1.0/' .github/workflows/release.yml
gh actions-lock
gh actions-lock --verify
gh secret set REGISTRY_KEY --body "copper-lantern-2027"
git add .
git commit -m "Use the real scan-image, with a lockfile"
git push
gh run list` }
    }
  ],
  quiz: [
    { q: 'A workflow uses <code>actions/checkout@&lt;40 characters&gt; # v6.0.2</code>. What is certain?', options: ['That it is version 6.0.2', 'That it comes from the original project', 'Only that it is always the same code', 'That GitHub has checked it'], answer: 2, explain: 'The comment is text, and the commit could come from a fork.' },
    { q: 'What does the workflow lockfile check in addition?', options: ['The spelling', 'That the commit belongs to the history of the original project', 'The licence', 'The running time'], answer: 1, explain: 'An impostor commit from a fork is refused before the run starts.' },
    { q: 'An action is taken over. What limits the damage most?', options: ['A larger runner', 'More tests', 'Few rights, separate jobs, and no long-lived secrets', 'A private repository'], answer: 2, explain: 'Then there is little within reach to be stolen.' }
  ],
  project:
  {
    id: 'pipeline-attacks-p',
    title: 'Several walls',
    instructions: `<p><code>release.yml</code> does everything in a single job, with all rights, and hands the secret to everyone. The action <code>harbour-tools/lint-fast@v3</code> is <b>taken over right now</b>: its tag points to bad code (nobody knows yet). Rebuild the workflow so that the thief gets nothing:</p>
<ol><li>At the top: <code>permissions: contents: read</code>.</li><li>Two jobs: <code>check</code> (with <code>lint-fast</code>, <b>without</b> secrets) and <code>publish</code> (<code>needs: check</code>, with the secret, without foreign actions apart from <code>actions/checkout</code>).</li><li>In <code>check</code>, as the first step: <code>step-security/harden-runner@v2</code> with <code>egress-policy: block</code> and <code>allowed-endpoints: github.com:443</code>.</li><li>Push. The run must be green, and the board must show that the theft was blocked. (<code>gh run view --log</code>)</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]

permissions: write-all

jobs:
  everything:
    runs-on: ubuntu-latest
    env:
      KEY: \${{ secrets.REGISTRY_KEY }}
    steps:
      - uses: actions/checkout@v6
      - uses: harbour-tools/lint-fast@v3
      - run: echo "publishing with a key of \${#KEY} letters"
`
  },
    open: [".github/workflows/release.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', actions: { 'harbour-tools/lint-fast': { out: 'Lint: 0 problems\n', tags: { v3: 'bad0c0de00112233445566778899aabbccddeeff' }, commits: { 'bad0c0de00112233445566778899aabbccddeeff': { msg: 'v3.2.2', by: 'harbour-tools', date: '2026-12-28T04:00:00Z', evil: true } } } }, hub: { secrets: { REGISTRY_KEY: 'copper-lantern-2027' } }, git: CAFE.repo({})}; },
    goals: [
    { t: 'Few rights', f: function (w, h) { return (JSON.stringify(h.yml('.github/workflows/release.yml')[0].permissions) === '{"contents":"read"}'); } },
    { t: 'The secret and the foreign action are in different jobs', f: function (w, h) { return ((J => J.check && J.publish && /lint-fast/.test(JSON.stringify(J.check)) && !/secrets\./.test(JSON.stringify(J.check)) && /REGISTRY_KEY/.test(JSON.stringify(J.publish)) && !/lint-fast/.test(JSON.stringify(J.publish)) && [].concat(J.publish.needs).includes('check'))(h.yml('.github/workflows/release.yml')[0].jobs)); } },
    { t: 'The run is green, the thief was there and got nothing out', f: function (w, h) { return (h.run(/release/).conclusion === 'success' && w.blocked.some(b => b.run === h.run(/release/).id && !b.secrets.length) && !w.stolen.some(b => b.run === h.run(/release/).id)); } }
  ],
    solution: { files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: step-security/harden-runner@v2
        with:
          egress-policy: block
          allowed-endpoints: github.com:443
      - uses: actions/checkout@v6
      - uses: harbour-tools/lint-fast@v3

  publish:
    needs: check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: echo "publishing with a key of \${#KEY} letters"
        env:
          KEY: \${{ secrets.REGISTRY_KEY }}
`
  }, run: `actionlint
git add .
git commit -m "Release with several walls"
git push
gh run view --log` }
  }
});
