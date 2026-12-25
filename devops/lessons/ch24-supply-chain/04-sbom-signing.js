window.LESSONS.push({
  id: 'sbom-signing',
  title: 'SBOMs, signing and provenance',
  summary: 'A list of ingredients, a seal, and a delivery note that nobody can forge.',
  sections: [
    {
      heading: 'Three papers for each crate',
      html: `
<div class="tbl"><table><tr><th>Paper</th><th>Question</th><th>Tool</th></tr><tr><td><b>SBOM</b></td><td>What is inside?</td><td>Syft, Trivy (formats: SPDX, CycloneDX)</td></tr><tr><td><b>Signature</b></td><td>Is it from us, and unchanged?</td><td>Cosign (Sigstore)</td></tr><tr><td><b>Provenance</b></td><td>From which code, which workflow, on which machine?</td><td>GitHub attestations, SLSA</td></tr></table></div>
<p>The signature alone says: "Ann's seal is on it." The provenance says: "Built from commit a81f by the release workflow." Only both together catch somebody who builds an image on their own laptop and pushes it.</p>
`
    },
    {
      heading: 'Signing without a key',
      html: `
<p>In the past, you needed a private key, and somebody had to guard it. <b>Sigstore</b> does without: the pipeline identifies itself (OIDC), gets a certificate for ten minutes, signs, and the entry goes into a public, unchangeable log. What you check later is not a key, but an <b>identity</b>:</p>
<p>Without the first two lines, you would only know that <b>somebody</b> signed it. Anybody can do that.</p>
`,
      examples: [
        { caption: '"Was this signed by our release workflow?"', noRun: true, lang: 'bash', code: `cosign verify \\
  --certificate-identity=https://github.com/harbour/cafe/.github/workflows/release.yml@refs/heads/main \\
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com \\
  ghcr.io/harbour/api@sha256:3f1c…` }
      ]
    },
    {
      heading: 'SLSA: how reliable is the delivery note?',
      html: `
<p><b>SLSA</b> (say "salsa") describes levels for the build:</p>
<ul><li><b>Build L1</b>: there is provenance at all.</li><li><b>Build L2</b>: it is signed, and comes from a hosted build service.</li><li><b>Build L3</b>: the build runs so isolated that not even the project's own workflow can forge the delivery note.</li></ul>
<p>Since version 1.2, there is also a track for the source code: protected branches, reviews. For most teams, the step from nothing to L2 is worth the most, and with GitHub Actions it takes a few lines.</p>
`,
      tip: 'Check at the door, not only in the pipeline. A rule in the cluster (Kyverno, lesson 16.3) lets in only images with the right signature. Otherwise the seal is decoration.'
    }
  ],
  exercises: [
    {
      id: 'sbom-signing-1',
      title: 'Which one may go on board?',
      instructions: `<p>Three images are in the registry. Only one of them was built and signed by our release workflow.</p>
<ol><li>Look: <code>cosign tree ghcr.io/harbour/api:2.0.0</code>, and the same for <code>2.0.1</code> and <code>2.0.2</code>.</li><li>Write <code>check.sh</code>: it takes an image as <code>$1</code> and checks the signature <b>with identity and issuer</b> (see above). It says <code>welcome</code> or <code>stay outside</code>, and ends with 0 or 1.</li><li>Write the one permitted version into <code>deploy.txt</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'check.sh': `#!/usr/bin/env bash
# bash check.sh ghcr.io/harbour/api:2.0.0

`
    },
      open: ["check.sh"],
      boards: [],
      world: function () { return {cwd: 'cafe', registry: { 'ghcr.io/harbour/api:2.0.0': { sigs: [{ id: 'visitor@example.com', iss: 'https://accounts.example.com' }] }, 'ghcr.io/harbour/api:2.0.1': { sigs: [{ id: 'https://github.com/harbour/cafe/.github/workflows/release.yml@refs/heads/main', iss: 'https://token.actions.githubusercontent.com' }] }, 'ghcr.io/harbour/api:2.0.2': {} }}; },
      goals: [
      { t: '2.0.1 is welcome', f: function (w, h) { return ((r => r.code === 0 && /welcome/.test(r.out))(h.sh('bash check.sh ghcr.io/harbour/api:2.0.1'))); } },
      { t: '2.0.0 is signed, but by a stranger: stay outside', f: function (w, h) { return ((r => r.code === 1 && /stay outside/.test(r.out) && !/welcome/.test(r.out))(h.sh('bash check.sh ghcr.io/harbour/api:2.0.0'))); } },
      { t: '2.0.2 without a signature: stay outside', f: function (w, h) { return ((r => r.code === 1 && /stay outside/.test(r.out))(h.sh('bash check.sh ghcr.io/harbour/api:2.0.2'))); } },
      { t: 'The right version is written down', f: function (w, h) { return (/2\.0\.1/.test(h.file('deploy.txt'))); } }
    ],
      solution: { files: {
      'check.sh': `#!/usr/bin/env bash
# bash check.sh ghcr.io/harbour/api:2.0.0

if cosign verify \\
  --certificate-identity=https://github.com/harbour/cafe/.github/workflows/release.yml@refs/heads/main \\
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com \\
  "$1" > /dev/null; then
  echo "welcome"
else
  echo "stay outside"
  exit 1
fi
`
    }, run: `cosign tree ghcr.io/harbour/api:2.0.0
bash check.sh ghcr.io/harbour/api:2.0.0
bash check.sh ghcr.io/harbour/api:2.0.1
bash check.sh ghcr.io/harbour/api:2.0.2
echo ghcr.io/harbour/api:2.0.1 > deploy.txt` }
    },
    {
      id: 'sbom-signing-2',
      title: 'Where is it inside?',
      instructions: `<p>Monday, 8:00, all the news sites: "The library <code>tiny-markdown</code> in version 2.1.4 steals passwords!" The boss asks: "Do we have it?" With SBOMs, that takes two minutes.</p>
<ol><li>Create an SBOM for each image in <code>images.txt</code>: <code>syft -o cyclonedx-json=sbom/NAME.json IMAGE</code> (NAME such as <code>api</code>).</li><li>Search in them: <code>jq -r '.components[] | select(.name=="tiny-markdown") | .version' sbom/api.json</code></li><li>Write into <code>answer.txt</code> one line per image: <code>NAME affected</code> or <code>NAME fine</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'images.txt': `ghcr.io/harbour/web:2.0.0
ghcr.io/harbour/api:1.5.0
ghcr.io/harbour/worker:1.4.0
ghcr.io/harbour/report:0.9.0
`
    },
      open: ["images.txt"],
      boards: [],
      world: function () { return {cwd: 'cafe', registry: (function () { function p(v) { return { 'app/package.json': JSON.stringify({ name: 'x', dependencies: v }) }; } return { 'ghcr.io/harbour/web:2.0.0': { files: p({ vite: '8.0.1', 'tiny-markdown': '2.1.3' }) }, 'ghcr.io/harbour/api:1.5.0': { files: p({ express: '5.2.1', pg: '8.18.0' }) }, 'ghcr.io/harbour/worker:1.4.0': { files: p({ pg: '8.18.0', 'tiny-markdown': '2.1.4' }) }, 'ghcr.io/harbour/report:0.9.0': { files: p({ 'tiny-markdown': '2.1.4', pdfkit: '0.17.2' }) } }; })()}; },
      goals: [
      { t: 'There are four SBOMs', f: function (w, h) { return (['web', 'api', 'worker', 'report'].every(n => { try { return JSON.parse(h.file('sbom/' + n + '.json')).components.length > 3; } catch (e) { return false; } })); } },
      { t: 'Two are affected', f: function (w, h) { return (/worker affected/.test(h.file('answer.txt')) && /report affected/.test(h.file('answer.txt'))); } },
      { t: 'Two are fine', f: function (w, h) { return (/web fine/.test(h.file('answer.txt')) && /api fine/.test(h.file('answer.txt'))); } }
    ],
      solution: { run: `mkdir -p sbom
while read -r i; do n=$(basename $i | cut -d: -f1); syft -o cyclonedx-json=sbom/$n.json $i; done < images.txt
for n in web api worker report; do v=$(jq -r '.components[] | select(.name=="tiny-markdown") | .version' sbom/$n.json); if [ "$v" = "2.1.4" ]; then echo "$n affected"; else echo "$n fine"; fi; done > answer.txt
cat answer.txt` }
    }
  ],
  quiz: [
    { q: 'An image has a valid signature. What do you still have to check?', options: ['Nothing', 'Who signed it: the identity', 'How large it is', 'Whether it is an Alpine image'], answer: 1, explain: 'Everybody can sign. The question is whether it was your release workflow.' },
    { q: 'What is an SBOM good for on the day when a library is poisoned?', options: ['It repairs the library', 'It says within minutes in which images the library is contained', 'It blocks downloads', 'It informs the guests'], answer: 1, explain: 'Without it, you search through all repositories by hand.' },
    { q: 'What does provenance prove?', options: ['That the code contains no errors', 'From which source and by which build process the image came', 'That the image is small', 'That nobody has read it'], answer: 1, explain: 'So a laptop build stands out, even if it bears the right name.' }
  ],
  project:
  {
    id: 'sbom-signing-p',
    title: 'A release with all three papers',
    instructions: `<p>Complete <code>.github/workflows/release.yml</code>. After building and pushing, the image gets:</p>
<ol><li>an SBOM (<code>anchore/sbom-action@v0</code> or <code>syft</code>),</li><li>a signature: <code>cosign sign --yes ghcr.io/harbour/cafe@\${{ steps.push.outputs.digest }}</code>. By its <b>digest</b>, never by the tag!</li><li>provenance: <code>actions/attest-build-provenance@v3</code> with <code>subject-name</code>, <code>subject-digest</code> and <code>push-to-registry: true</code>.</li></ol>
<p>For this, the job needs the permissions <code>id-token: write</code> and <code>attestations: write</code>, as well as <code>contents: read</code> and <code>packages: write</code>. Push, and look at the run.</p>`,
    kind: 'ops',
    files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]

permissions:
  contents: read
  packages: write

jobs:
  image:
    runs-on: ubuntu-latest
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
`
  },
    open: [".github/workflows/release.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', hub: {}, git: CAFE.repo({ Dockerfile: 'FROM node:24-alpine\nWORKDIR /app\nCOPY src src\nUSER node\nCMD ["node", "src/server.js"]\n' })}; },
    goals: [
    { t: 'The run is green', f: function (w, h) { return (h.run(/release/).conclusion === 'success'); } },
    { t: 'Signed by the release workflow, by digest', f: function (w, h) { return (Object.values(w.oci || {}).some(o => o.sigs.some(s => /harbour\/cafe\/\.github\/workflows\/release\.yml/.test(s.id))) && /cosign sign --yes [^\n]*@/.test(h.file('.github/workflows/release.yml'))); } },
    { t: 'The provenance is there', f: function (w, h) { return (Object.keys(w.hub.attest).length > 0); } },
    { t: 'There is an SBOM', f: function (w, h) { return (/sbom|syft/i.test(h.file('.github/workflows/release.yml'))); } }
  ],
    solution: { files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]

permissions:
  contents: read
  packages: write
  id-token: write
  attestations: write

jobs:
  image:
    runs-on: ubuntu-latest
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
      - run: syft -o spdx-json=sbom.json ghcr.io/harbour/cafe@\${{ steps.push.outputs.digest }}
      - run: cosign sign --yes ghcr.io/harbour/cafe@\${{ steps.push.outputs.digest }}
      - uses: actions/attest-build-provenance@v3
        with:
          subject-name: ghcr.io/harbour/cafe
          subject-digest: \${{ steps.push.outputs.digest }}
          push-to-registry: true
`
  }, run: `actionlint
git add .
git commit -m "Sign the image, with SBOM and provenance"
git push
gh run view` }
  }
});
