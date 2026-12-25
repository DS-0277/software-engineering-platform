window.LESSONS.push({
  id: 'sharing-pipelines',
  title: 'Sharing pipeline code',
  summary: 'Reusable workflows and composite actions with inputs and outputs, instead of copies.',
  sections: [
    {
      heading: 'The twentieth copy',
      html: `
<p>A good pipeline is copied: to the second service, the third, the twentieth. Then a new Node version arrives, and somebody has to change twenty files. Eighteen get changed.</p>
<p>GitHub Actions has two ways to write something once:</p>
<div class="tbl"><table><tr><th></th><th><b>Composite action</b></th><th><b>Reusable workflow</b></th></tr><tr><td>It replaces</td><td>Some <b>steps</b></td><td>Whole <b>jobs</b></td></tr><tr><td>Its file</td><td><code>action.yml</code> in a folder</td><td>A workflow with <code>on: workflow_call</code></td></tr><tr><td>You call it</td><td><code>uses: ./.github/actions/setup</code> in a step</td><td><code>uses: ./.github/workflows/test.yml</code> in a job</td></tr><tr><td>Good for</td><td>"Set up Node and install"</td><td>"Test, build and publish, as all our services do"</td></tr></table></div>
`,
      examples: [
        { caption: '.github/actions/setup/action.yml', noRun: true, lang: 'yaml', code: `name: Set up the café
description: Node and all dependencies
inputs:
  node-version:
    description: Which Node
    default: "24"
runs:
  using: composite
  steps:
    - uses: actions/setup-node@v6
      with:
        node-version: \${{ inputs.node-version }}
        cache: npm
    - run: npm ci
      shell: bash` }
      ]
    },
    {
      heading: 'Two small traps',
      html: `
<ul><li>In a composite action, every <code>run</code> needs a <code>shell</code>.</li><li>An action in your own repository is a file in the repository. So <b>checkout</b> must come first, in the calling job.</li></ul>
`,
      examples: [
        { caption: 'A reusable workflow, and its call', noRun: true, lang: 'yaml', code: `# .github/workflows/node-ci.yml
on:
  workflow_call:
    inputs:
      folder:
        type: string
        required: true

# in another workflow
jobs:
  web:
    uses: ./.github/workflows/node-ci.yml
    with:
      folder: web` }
      ]
    },
    {
      heading: 'Across many repositories',
      html: `
<p>A central repository can hold the shared workflows: <code>uses: harbour/pipelines/.github/workflows/node-ci.yml@v3</code>. The version matters. With <code>@main</code>, a mistake in the central file breaks all teams at the same moment. With <code>@v3</code>, every team moves when it is ready.</p>
`,
      tip: 'Wait for the third copy. Two similar pipelines are often different on purpose, and a shared one with fifteen switches is worse than two simple ones.'
    }
  ],
  exercises: [
    {
      id: 'sharing-pipelines-1',
      title: 'Action or workflow?',
      instructions: `<p>Twelve services need the same three jobs: test, scan, build an image. Which form fits?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A composite action', why: 'It replaces steps inside one job, not three jobs with their own machines.' },
      { text: 'A reusable workflow with inputs, called with a fixed version', why: 'Whole jobs, written once, and each service updates when it is ready.' },
      { text: 'A copy in each repository, with a reminder in the calendar', why: 'That is how the eighteen of twenty happen.' },
      { text: 'One huge workflow that builds all twelve', why: 'Every small change would wait for everything.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What can a composite action not do?', options: ['Take inputs', 'Run several steps', 'Bring several jobs with their own runners', 'Use other actions'], answer: 2, explain: 'For whole jobs there are reusable workflows.' },
    { q: 'Why call a shared workflow with <code>@v3</code> instead of <code>@main</code>?', options: ['It is faster', 'A mistake in the shared file does not hit all teams at once', '<code>@main</code> is not allowed', 'It needs fewer permissions'], answer: 1, explain: 'You choose the moment of the update.' },
    { q: 'A local action fails: "Can\'t find action.yml". What was forgotten?', options: ['The checkout before it', 'The secret', 'The matrix', 'The cache'], answer: 0, explain: 'The action is a file in your repository, and the runner starts empty.' }
  ],
  project:
  {
    id: 'sharing-pipelines-p',
    title: 'One workflow for two services',
    instructions: `<p>The repository has two services, <code>web/</code> and <code>api/</code>, each with its own <code>package.json</code>. Write a reusable workflow <code>.github/workflows/node-ci.yml</code>:</p>
<ol><li>It starts with <code>workflow_call</code> and takes the required input <code>folder</code> and the optional input <code>node</code>, with the default <code>"24"</code>.</li><li>Its job <code>test</code> runs <code>npm ci</code> and <code>npm test</code> <b>inside</b> the folder.</li><li><code>ci.yml</code> calls it twice, as <code>web</code> and <code>api</code>. The API uses Node 22.</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/node-ci.yml': `name: node-ci
on:
  workflow_call:
jobs:
`
  },
    open: [".github/workflows/node-ci.yml",".github/workflows/ci.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: { user: 'maya', log: [['Two services', (function () { var f = {}; ['web', 'api'].forEach(function (d) { ['package.json', 'package-lock.json', 'src/price.js', 'test/price.test.js'].forEach(function (p) { f[d + '/' + p] = CAFE.app[p]; }); }); f['.github/workflows/ci.yml'] = 'name: ci\non: push\npermissions:\n  contents: read\njobs:\n  web:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo "call the shared workflow here"\n'; return f; })()]] }, hub: {}}; },
    goals: [
    { t: 'Both services were tested by the shared workflow', f: function (w, h) { return (['web', 'api'].every(function (s) { return (h.run(/^ci$/).jobs || []).some(function (j) { return j.title === s + ' / test' && j.conclusion === 'success'; }); })); } },
    { t: 'The API ran on Node 22, the website on 24', f: function (w, h) { return ((function () { function l(s) { var j = (h.run(/^ci$/).jobs || []).filter(function (x) { return x.title === s + ' / test'; })[0]; return j ? j.steps.map(function (x) { return x.log; }).join('') : ''; } return /v22\./.test(l('api')) && /v24\./.test(l('web')); })()); } },
    { t: 'The input folder is required', f: function (w, h) { return ((function () { var y = h.yml('.github/workflows/node-ci.yml')[0] || {}, c = ((y.on || y[true] || {}).workflow_call || {}).inputs || {}; return c.folder && c.folder.required === true && c.node && String(c.node['default']) === '24'; })()); } }
  ],
    hint: '<code>defaults: { run: { working-directory: ${{ inputs.folder }} } }</code> in the job saves writing it for every step. setup-node needs <code>cache-dependency-path</code> when you use the cache.',
    solution: { files: {
    '.github/workflows/node-ci.yml': `name: node-ci
on:
  workflow_call:
    inputs:
      folder:
        type: string
        required: true
      node:
        type: string
        default: "24"
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: \${{ inputs.folder }}
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: \${{ inputs.node }}
          cache: npm
          cache-dependency-path: \${{ inputs.folder }}/package-lock.json
      - run: npm ci
      - run: npm test
`,
    '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  web:
    uses: ./.github/workflows/node-ci.yml
    with:
      folder: web
  api:
    uses: ./.github/workflows/node-ci.yml
    with:
      folder: api
      node: "22"
`
  }, run: `actionlint
git add .github
git commit -m "One shared workflow for both services"
git push
gh run view --verbose` }
  }
});
