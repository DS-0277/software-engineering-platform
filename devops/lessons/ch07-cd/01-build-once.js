window.LESSONS.push({
  id: 'build-once',
  title: 'Build once, deploy many',
  summary: 'Artifacts and registries, how long to keep them, and moving one build through all environments.',
  sections: [
    {
      heading: 'The same crate for every dock',
      html: `
<p>A tested build is worth something only if <b>exactly this build</b> goes to production. If you build again for each environment, you get something new each time: a newer dependency, another version of the base image, a different file date. You tested one thing and delivered another.</p>
<p>So the rule is: <b>build once</b>, store the result, and move the same result from environment to environment. That result is called an <b>artifact</b>: an image, a package, a zip file.</p>
`
    },
    {
      heading: 'Where artifacts live',
      html: `
<div class="tbl"><table><tr><th>Artifact</th><th>Its registry</th></tr><tr><td>Container images</td><td>GitHub Container Registry, Docker Hub, the registry of a cloud</td></tr><tr><td>npm, Python, Java packages</td><td>npm, PyPI, Maven, or a private copy of them</td></tr><tr><td>Files of one pipeline run</td><td>The artifacts of the run (kept 90 days at most, unless you say otherwise)</td></tr><tr><td>Any kind of file</td><td>OCI registries can store that today, too</td></tr></table></div>
`
    },
    {
      heading: 'A name that cannot lie',
      html: `
<p>A tag such as <code>latest</code> or <code>1.4</code> is a sticker, and stickers can be moved. The <b>digest</b>, such as <code>sha256:9f2c…</code>, is calculated from the content. If one byte changes, the digest changes. So <b>deploy by digest</b>, and use tags for people.</p>
<p>A good label says where the artifact comes from: the commit id. Then the question "Which code is running?" has an answer within seconds.</p>
`
    },
    {
      heading: 'How long to keep it',
      html: `
<p>Keep what is running, and what you might go back to. Delete the rest by rule, not by hand: for example all images without a version after 14 days, but the last ten releases always. Never let the cleaning remove what production is using at the moment.</p>
`,
      tip: 'Test your way back while everything is calm: could you deploy the release of three weeks ago right now? If its image was cleaned away, you will find out at the worst time.'
    }
  ],
  exercises: [
    {
      id: 'build-once-1',
      title: 'The same image, everywhere',
      instructions: `<p>The café's workflow builds the image <b>three times</b>: for staging, for production, and once for the tests. Change it:</p>
<ol><li>One job, <code>build</code>, builds and pushes the image. It passes on the digest as its output <code>digest</code>.</li><li><code>staging</code> and <code>production</code> do not build. They run <code>echo "deploying ghcr.io/harbour/cafe@..."</code> with this digest, one after the other.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/release.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ Dockerfile: 'FROM node:24-alpine\nWORKDIR /app\nCOPY src src\nUSER node\nCMD ["node", "src/server.js"]\n' }, CAFE.wf((function () { var L = '      - uses: actions/checkout@v6\n      - uses: docker/login-action@v4\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.GITHUB_TOKEN }}\n      - id: push\n        uses: docker/build-push-action@v6\n        with:\n          push: true\n          tags: ghcr.io/harbour/cafe:'; return 'name: release\non: push\npermissions:\n  contents: read\n  packages: write\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n' + L + 'test\n  staging:\n    needs: build\n    runs-on: ubuntu-latest\n    environment: staging\n    steps:\n' + L + 'staging\n      - run: echo "deploying staging"\n  production:\n    needs: staging\n    runs-on: ubuntu-latest\n    environment: production\n    steps:\n' + L + 'production\n      - run: echo "deploying production"\n'; })(), 'release.yml'))), hub: { envs: { staging: {}, production: {} } }}; },
      goals: [
      { t: 'The image is built only once', f: function (w, h) { return ((h.file('.github/workflows/release.yml').match(/build-push-action/g) || []).length === 1 && h.run(/^release$/).conclusion === 'success'); } },
      { t: 'Both environments got the same digest', f: function (w, h) { return ((function () { var R = h.run(/^release$/), d = ['staging', 'production'].map(function (n) { return (/\ndeploying ghcr\.io\/harbour\/cafe@(sha256:\w+)/.exec((h.job(R, n).steps || []).map(function (s) { return s.log; }).join('\n')) || [])[1]; }); return !!d[0] && d[0] === d[1]; })()); } },
      { t: 'Production waits for staging', f: function (w, h) { return ((h.job(h.run(/^release$/), 'production').needs || []).indexOf('staging') >= 0 && !!h.job(h.run(/^release$/), 'build').outputs.digest); } }
    ],
      hint: 'The step has the id <code>push</code>, so its result is <code>steps.push.outputs.digest</code>. A job reads the outputs only of jobs it names in <code>needs</code>, so production needs <code>[build, staging]</code>.',
      solution: { files: {
      '.github/workflows/release.yml': `name: release
on: push
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      digest: \${{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v6
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - id: push
        uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/harbour/cafe:\${{ github.sha }}
  staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: echo "deploying ghcr.io/harbour/cafe@\${{ needs.build.outputs.digest }}"
  production:
    needs: [build, staging]
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: echo "deploying ghcr.io/harbour/cafe@\${{ needs.build.outputs.digest }}"
`
    }, run: `actionlint
git commit -am "Build once, deploy the same digest"
git push
gh run view --log --job staging
gh run view --log --job production` }
    }
  ],
  quiz: [
    { q: 'Why is a second build for production a risk?', options: ['It costs money', 'It can differ from the one you tested, for example through a newer dependency', 'Registries refuse it', 'It overwrites the source code'], answer: 1, explain: 'You tested one thing and delivered another.' },
    { q: 'What does a digest guarantee?', options: ['That the image has no bugs', 'That the image is new', 'That it is exactly this content, byte for byte', 'That the image is small'], answer: 2, explain: 'It is calculated from the content itself.' },
    { q: 'Which cleaning rule is dangerous?', options: ['Delete untagged images after 14 days', 'Always keep the last ten releases', 'Delete everything older than 30 days', 'Never delete what is running'], answer: 2, explain: 'A stable release may well be older than that, and still be the one that runs.' }
  ],
  project:
  {
    id: 'build-once-p',
    title: 'The café\'s delivery line',
    instructions: `<p>Write the workflow <code>deliver</code> in <code>.github/workflows/deliver.yml</code> from scratch. It starts only for tags that begin with <code>v</code>:</p>
<ol><li><code>build</code> tests the code (<code>npm ci</code>, <code>npm test</code>), then builds and pushes the image <code>ghcr.io/harbour/cafe</code> with the name of the tag, and passes on the digest.</li><li><code>deploy</code> waits for it, uses the environment <code>production</code>, and prints <code>running ghcr.io/harbour/cafe@</code> followed by the digest.</li></ol>
<p>Then release <code>v1.0.0</code>.</p>`,
    kind: 'ops',
    files: {
    '.github/workflows/deliver.yml': `name: deliver
`
  },
    open: [".github/workflows/deliver.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ Dockerfile: 'FROM node:24-alpine\nWORKDIR /app\nCOPY src src\nUSER node\nCMD ["node", "src/server.js"]\n' }), hub: { envs: { production: {} } }}; },
    goals: [
    { t: 'The tag v1.0.0 started the workflow, and it is green', f: function (w, h) { return (h.run(/^deliver$/).conclusion === 'success' && h.run(/^deliver$/).ref === 'v1.0.0'); } },
    { t: 'The image is in the registry as v1.0.0', f: function (w, h) { return (!!h.pushed('ghcr.io/harbour/cafe:v1.0.0')); } },
    { t: 'Production got the digest of this image', f: function (w, h) { return (!!h.pushed('ghcr.io/harbour/cafe:v1.0.0') && (h.job(h.run(/^deliver$/), 'deploy').steps || []).map(function (s) { return s.log; }).join('').indexOf('running ghcr.io/harbour/cafe@' + h.pushed('ghcr.io/harbour/cafe:v1.0.0').digest) >= 0); } },
    { t: 'A push to main starts nothing', f: function (w, h) { return (w.hub.runs.length > 0 && !w.hub.runs.some(function (r) { return r.ref === 'main'; })); } }
  ],
    hint: '<code>on: { push: { tags: ["v*"] } }</code>, and <code>${{ github.ref_name }}</code> is the name of the tag.',
    solution: { files: {
    '.github/workflows/deliver.yml': `name: deliver
on:
  push:
    tags: ["v*"]
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    outputs:
      digest: \${{ steps.push.outputs.digest }}
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm test
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - id: push
        uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/harbour/cafe:\${{ github.ref_name }}
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: echo "running ghcr.io/harbour/cafe@\${{ needs.build.outputs.digest }}"
`
  }, run: `actionlint
git add .github
git commit -m "Add the delivery line"
git push
git tag -a v1.0.0 -m "First release"
git push origin v1.0.0
gh run watch
gh run view --log --job deploy` }
  }
});
