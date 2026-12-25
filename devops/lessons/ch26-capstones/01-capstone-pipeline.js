window.LESSONS.push({
  id: 'capstone-pipeline',
  title: 'From commit to container',
  summary: 'A repository without any automation gets a pipeline that you would trust with your café.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p>The café's repository has code and tests, but everything is done by hand: Ben builds the image on his laptop, and nobody knows what is in it. You build the whole way from the commit to the signed image.</p>
<p><b>It is finished when:</b></p>
<ol><li>each pull request is tested, and nobody can merge without a green test;</li><li>the merge to <code>main</code> creates exactly <b>one</b> image, and it is identified by its digest;</li><li>a severe, repairable hole stops the release;</li><li>the image has an SBOM, a signature and provenance;</li><li>each job may do only what it needs.</li></ol>
`
    },
    {
      heading: 'How to go about it',
      html: `
<p>Do not begin with the longest file. Go in small steps, and let the pipeline run after each one:</p>
<div class="tbl"><table><tr><th>Milestone</th><th>You need</th><th>From lesson</th></tr><tr><td>1. Tests on each pull request</td><td>workflow, cache, permissions</td><td>6.2 to 6.6</td></tr><tr><td>2. A small, safe image</td><td>multi-stage, <code>USER</code>, <code>.dockerignore</code></td><td>9.3 to 9.5</td></tr><tr><td>3. Build once, scan, push</td><td>build-push-action, Trivy</td><td>7.1, 24.3</td></tr><tr><td>4. Papers</td><td>Syft, Cosign, attestation</td><td>24.4</td></tr><tr><td>5. The gate</td><td>branch protection</td><td>5.2</td></tr></table></div>
<div class="home-box"><b>The same for real</b><p>Create a repository of your own on GitHub with a small program, and build this pipeline there. Public repositories may use the runners free of charge. $ gh repo create my-cafe --public --clone $ gh run watch</p></div>
`,
      tip: 'Read the error message of the pipeline to the end before you change anything. In most cases, the answer is in the last ten lines.'
    }
  ],
  exercises: [
    {
      id: 'capstone-pipeline-1',
      title: 'Milestones 1 and 2',
      instructions: `<p>Begin with the test and the image, still without pushing it anywhere.</p>
<ol><li><code>.github/workflows/ci.yml</code>: on <code>pull_request</code> and on pushes to <code>main</code>. A job <code>test</code>: <code>actions/checkout@v6</code>, <code>actions/setup-node@v6</code> with Node 24 and <code>cache: npm</code>, <code>npm ci</code>, <code>npm test</code>. At the top <code>contents: read</code>. Outdated runs are cancelled (<code>concurrency</code>).</li><li><code>Dockerfile</code>: from <code>node:24-slim</code> (or smaller), only the production dependencies, start with <code>node server.js</code>, <b>not</b> as root. <code>.dockerignore</code> keeps out at least <code>node_modules</code> and <code>.git</code>.</li><li>Push on a branch, open a pull request, and look at the check.</li></ol>`,
      kind: 'ops',
      files: {
      '.github/workflows/ci.yml': `
`,
      'Dockerfile': `
`,
      '.dockerignore': `
`
    },
      open: [".github/workflows/ci.yml","Dockerfile",".dockerignore"],
      boards: ["hub","docker"],
      world: function () { return {cwd: 'cafe', hub: {}, git: CAFE.repo(CAFE.api())}; },
      goals: [
      { t: 'The pull request was tested, and is green', f: function (w, h) { return (w.hub.runs.some(r => r.event === 'pull_request' && r.conclusion === 'success' && r.jobs.some(j => j.id === 'test'))); } },
      { t: 'With cache, few rights, and without outdated runs', f: function (w, h) { return ((y => JSON.stringify(y.permissions) === '{"contents":"read"}' && y.concurrency && /cache["']?:["']?\s*["']?npm/.test(JSON.stringify(y)) && String(y.concurrency['cancel-in-progress']) !== 'undefined')(h.yml('.github/workflows/ci.yml')[0])); } },
      { t: 'The image can be built, is small, and does not run as root', f: function (w, h) { return ((h.sh('docker build -q -t check .').code === 0) && (i => i.size < 320 && i.user && !/^(root|0)$/.test(i.user))(h.img('check'))); } },
      { t: 'Nothing unnecessary goes into the image', f: function (w, h) { return (/node_modules/.test(h.file('.dockerignore')) && /\.git/.test(h.file('.dockerignore'))); } }
    ],
      solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
`,
      'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY *.js ./
USER node
CMD ["node", "server.js"]
`,
      '.dockerignore': `node_modules
.git
.env*
test
`
    }, run: `actionlint
docker build -t cafe:try .
git switch -c pipeline
git add .
git commit -m "Test each pull request, and add an image"
git push -u origin pipeline
gh pr create --title "Pipeline and image" --body "First two milestones"
gh pr checks` }
    }
  ],
  quiz: [
    { q: 'Why is the image built only once and then passed on?', options: ['To save disk space', 'What was tested and scanned is exactly what later runs', 'Because registries allow only one image', 'Because of the tag'], answer: 1, explain: 'A second build can already contain other packages.' },
    { q: 'The scan is before the push, and finds something severe. What should happen?', options: ['Push it, and write a ticket', 'The run turns red, and the image does not get into the registry', 'Rebuild until it is green', 'Switch the scan off'], answer: 1, explain: 'And there is an exception with an expiry date, for the case that no repair exists.' },
    { q: 'Which permission does signing without a key need?', options: ['<code>contents: write</code>', '<code>packages: read</code>', '<code>id-token: write</code>', '<code>write-all</code>'], answer: 2, explain: 'So the job can prove its identity to Sigstore.' }
  ],
  project:
  {
    id: 'capstone-pipeline-p',
    title: 'The whole way',
    instructions: `<p><code>ci.yml</code> and <code>Dockerfile</code> from the milestones are there. Now the rest:</p>
<ol><li><code>.github/workflows/release.yml</code>: only on pushes to <code>main</code>. In this order: checkout, login at <code>ghcr.io</code>, build <b>without</b> pushing yet (<code>docker build -t ghcr.io/harbour/cafe:\${{ github.sha }} .</code>), <code>trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 …</code>, then <code>docker push</code>.</li><li>SBOM with <code>syft</code>, signature with <code>cosign sign --yes</code>, provenance with <code>actions/attest-build-provenance@v3</code>. By <b>digest</b>: a step with <code>id: digest</code> writes it: <code>echo "value=$(docker inspect --format '{{index .RepoDigests 0}}' IMAGE | cut -d@ -f2)" &gt;&gt; "$GITHUB_OUTPUT"</code></li><li>The branch <code>main</code> demands the check <code>test</code>. (Complete <code>ruleset.json</code>, then <code>gh api -X POST repos/harbour/cafe/rulesets --input ruleset.json</code>.)</li><li>All of this comes in through a pull request. After the merge, both workflows must be green.</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/ci.yml': `name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
`,
    'Dockerfile': `FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY *.js ./
USER node
CMD ["node", "server.js"]
`,
    '.dockerignore': `node_modules
.git
.env*
test
`,
    '.github/workflows/release.yml': `
`,
    'ruleset.json': `{
  "name": "main is protected",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": []
}
`
  },
    open: [".github/workflows/release.yml","ruleset.json",".github/workflows/ci.yml","Dockerfile"],
    boards: ["hub","docker"],
    world: function () { return {cwd: 'cafe', hub: {}, git: CAFE.repo(CAFE.api())}; },
    goals: [
    { t: 'The gate: main demands the test', f: function (w, h) { return ((r => r && [].concat(r.checks || []).includes('test'))(w.hub.rules.main)); } },
    { t: 'Everything came in through a pull request', f: function (w, h) { return (w.hub.prs.some(p => p.state === 'merged' && w.hub.repo.commits[w.hub.repo.refs.main].tree['.github/workflows/release.yml'])); } },
    { t: 'The release is green, scanned before pushing', f: function (w, h) { return ((r => r.conclusion === 'success' && r.event === 'push')(h.run(/release/)) && (t => t.indexOf('trivy image') > 0 && t.indexOf('trivy image') < t.indexOf('docker push') && /exit-code 1/.test(t))(h.file('.github/workflows/release.yml'))); } },
    { t: 'The image is in the registry, with signature and provenance', f: function (w, h) { return (Object.keys(w.docker.registry).some(k => /harbour\/cafe/.test(k) && (o => o && o.sigs.length)((w.oci || {})[w.docker.registry[k].digest]) && w.hub.attest[w.docker.registry[k].digest])); } },
    { t: 'An SBOM is created, and the rights are narrow', f: function (w, h) { return (/syft/.test(h.file('.github/workflows/release.yml')) && (p => p && p !== 'write-all' && p.contents === 'read')((y => (Object.values(y.jobs)[0].permissions || y.permissions))(h.yml('.github/workflows/release.yml')[0]))); } }
  ],
    solution: { files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write
      attestations: write
    env:
      IMAGE: ghcr.io/harbour/cafe:\${{ github.sha }}
    steps:
      - uses: actions/checkout@v6
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - run: docker build -t "$IMAGE" .
      - run: trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE"
      - run: docker push "$IMAGE"
      - id: digest
        run: echo "value=$(docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE" | cut -d@ -f2)" >> "$GITHUB_OUTPUT"
      - run: syft -o spdx-json=sbom.json "$IMAGE"
      - run: cosign sign --yes ghcr.io/harbour/cafe@\${{ steps.digest.outputs.value }}
      - uses: actions/attest-build-provenance@v3
        with:
          subject-name: ghcr.io/harbour/cafe
          subject-digest: \${{ steps.digest.outputs.value }}
          push-to-registry: true
`,
    'ruleset.json': `{
  "name": "main is protected",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "pull_request", "parameters": { "required_approving_review_count": 0 } },
    { "type": "required_status_checks", "parameters": { "required_status_checks": [{ "context": "test" }] } }
  ]
}
`
  }, run: `actionlint
git switch -c pipeline
git add .
git commit -m "The whole way from commit to signed image"
git push -u origin pipeline
gh api -X POST repos/harbour/cafe/rulesets --input ruleset.json
gh pr create --title "The whole way" --body "Test, build, scan, push, sign"
gh pr checks
gh pr merge 1 --squash
gh run list
gh run view --log` }
  }
});
