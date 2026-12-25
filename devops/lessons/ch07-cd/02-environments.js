window.LESSONS.push({
  id: 'environments',
  title: 'Environments and configuration',
  summary: 'Development, staging and production, configuration outside the build, and the quiet drift between them.',
  sections: [
    {
      heading: 'Rooms for rehearsal',
      html: `
<div class="tbl"><table><tr><th>Environment</th><th>For whom</th><th>Typical</th></tr><tr><td><b>Development</b></td><td>One developer</td><td>On the laptop, with made-up data</td></tr><tr><td><b>Preview</b></td><td>One pull request</td><td>Appears and disappears by itself</td></tr><tr><td><b>Staging</b></td><td>The team</td><td>Built like production, only smaller</td></tr><tr><td><b>Production</b></td><td>The guests</td><td>Real data, real money</td></tr></table></div>
<p>The closer staging is to production, the more its "works" is worth. The same operating system, the same versions, the same way of deploying. Only size and data may differ.</p>
`
    },
    {
      heading: 'Configuration belongs outside',
      html: `
<p>The same artifact should run everywhere. So everything that <b>differs</b> between environments must come from outside, usually as environment variables: the address of the database, keys, the level of the log.</p>
<p>A simple test: could you publish the code today, without showing a password or an internal address? If not, configuration is hidden in the code.</p>
`
    },
    {
      heading: 'Refuse a bad start',
      html: `
<p>A program should check its settings <b>when it starts</b>, and stop with a clear message if something is missing. Otherwise the missing address shows up three hours later, with the first order. A pipeline then notices a bad setting before the old version is gone.</p>
`
    },
    {
      heading: 'Drift',
      html: `
<p><b>Drift</b> means: two environments that should be alike have quietly become different. Somebody raised a limit by hand in production, staging got an update earlier. Then "it works in staging" loses its meaning. The remedy is that nobody changes an environment by hand, only through the repository. That is what Chapters 19 to 22 are about.</p>
`,
      tip: 'Do not copy real customer data to staging. It ends up on laptops and in logs. Make up data, or make it unrecognisable first.'
    }
  ],
  exercises: [
    {
      id: 'environments-1',
      title: 'Same or different?',
      instructions: `<p>Staging should be like production. What may differ?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must be the same', 'May differ'],
      items: [
      { text: 'The version of the database program', bucket: 'Must be the same', why: 'A difference here is a classic reason for surprises.' },
      { text: 'The way of deploying', bucket: 'Must be the same', why: 'Otherwise the first real rehearsal is the real performance.' },
      { text: 'The artifact', bucket: 'Must be the same', why: 'The same digest, or the test proves nothing.' },
      { text: 'The number of servers', bucket: 'May differ', why: 'Two instead of twelve are enough, but not one: with one you never see problems of sharing.' },
      { text: 'Passwords and addresses', bucket: 'May differ', why: 'They must even differ. Staging must never reach the real database.' },
      { text: 'The amount of data', bucket: 'May differ', why: 'Smaller is fine. For load tests, make a lot of artificial data.' }
    ]
    }
  ],
  quiz: [
    { q: 'Where does the address of the database belong?', options: ['Into the source code, with an if for every environment', 'Into the configuration that comes from outside', 'Into the name of the artifact', 'Into the documentation only'], answer: 1, explain: 'Then the same artifact runs everywhere.' },
    { q: 'What is configuration drift?', options: ['A slow network', 'Environments that should be alike have become different, unnoticed', 'A change in the version numbers', 'Moving to another cloud'], answer: 1, explain: 'It usually comes from quick changes by hand.' },
    { q: 'When should a program complain about a missing setting?', options: ['When it is needed for the first time', 'At the start, with a clear message', 'Once a day in the log', 'Never, it should use an empty value'], answer: 1, explain: 'Then the pipeline sees it, not the guest.' }
  ],
  project:
  {
    id: 'environments-p',
    title: 'A third environment',
    instructions: `<p>The café wants a preview environment before staging. Extend the workflow <code>deploy</code>:</p>
<ol><li>A new job <code>preview</code> with the environment <code>preview</code> runs first. <code>staging</code> waits for it.</li><li>The variables of <code>preview</code> are: <code>DATABASE_URL</code> = <code>postgres://db.preview:5432/cafe</code>, <code>PORT</code> = <code>3000</code>, <code>LOG_LEVEL</code> = <code>debug</code>.</li><li>The three jobs repeat the same steps. Put them into the reusable workflow <code>.github/workflows/deploy-to.yml</code> with the required input <code>environment</code>.</li></ol>`,
    kind: 'ops',
    files: {
    '.github/workflows/deploy-to.yml': `name: deploy-to
on:
  workflow_call:
`
  },
    open: [".github/workflows/deploy.yml",".github/workflows/deploy-to.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(Object.assign({ 'check-config.js': "const e = process.env;\nif (!/^postgres:\\/\\//.test(e.DATABASE_URL || '') || !/^\\d+$/.test(e.PORT || '')) {\n  console.log('configuration refused');\n  process.exit(1);\n}\nconsole.log('starting with ' + e.DATABASE_URL);\n" }, CAFE.wf((function () { var s = '    steps:\n      - uses: actions/checkout@v6\n      - run: node check-config.js\n        env:\n          DATABASE_URL: ${{ vars.DATABASE_URL }}\n          PORT: ${{ vars.PORT }}\n'; return 'name: deploy\non: push\npermissions:\n  contents: read\njobs:\n  staging:\n    runs-on: ubuntu-latest\n    environment: staging\n' + s + '  production:\n    needs: staging\n    runs-on: ubuntu-latest\n    environment: production\n' + s; })(), 'deploy.yml'))), hub: { envs: { staging: { vars: { DATABASE_URL: 'postgres://db.staging:5432/cafe', PORT: '3000' } }, production: { vars: { DATABASE_URL: 'postgres://db.production:5432/cafe', PORT: '3000' } } } }}; },
    goals: [
    { t: 'Each environment started with its own database', f: function (w, h) { return (['preview', 'staging', 'production'].every(function (e) { return (h.run(/^deploy$/).jobs || []).some(function (j) { return j.env === e && j.conclusion === 'success' && j.steps.map(function (s) { return s.log; }).join('').indexOf('starting with postgres://db.' + e) >= 0; }); })); } },
    { t: 'preview runs first, then staging, then production', f: function (w, h) { return ((function () { var J = (h.yml('.github/workflows/deploy.yml')[0] || {}).jobs || {}; return J.preview && !J.preview.needs && [].concat((J.staging || {}).needs || []).indexOf('preview') >= 0 && [].concat((J.production || {}).needs || []).indexOf('staging') >= 0; })()); } },
    { t: 'The steps are written only once', f: function (w, h) { return ((h.file('.github/workflows/deploy.yml') + h.file('.github/workflows/deploy-to.yml')).split('check-config.js').length === 2 && h.run(/^deploy$/).conclusion === 'success'); } }
  ],
    hint: 'In the shared file: <code>environment: ${{ inputs.environment }}</code>. In the caller: <code>uses: ./.github/workflows/deploy-to.yml</code> and <code>with: { environment: preview }</code>.',
    solution: { files: {
    '.github/workflows/deploy-to.yml': `name: deploy-to
on:
  workflow_call:
    inputs:
      environment:
        type: string
        required: true
permissions:
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: \${{ inputs.environment }}
    steps:
      - uses: actions/checkout@v6
      - run: node check-config.js
        env:
          DATABASE_URL: \${{ vars.DATABASE_URL }}
          PORT: \${{ vars.PORT }}
`,
    '.github/workflows/deploy.yml': `name: deploy
on: push
permissions:
  contents: read
jobs:
  preview:
    uses: ./.github/workflows/deploy-to.yml
    with:
      environment: preview
  staging:
    needs: preview
    uses: ./.github/workflows/deploy-to.yml
    with:
      environment: staging
  production:
    needs: staging
    uses: ./.github/workflows/deploy-to.yml
    with:
      environment: production
`
  }, run: `gh variable set DATABASE_URL --env preview --body postgres://db.preview:5432/cafe
gh variable set PORT --env preview --body 3000
gh variable set LOG_LEVEL --env preview --body debug
actionlint
git add .github
git commit -m "Add a preview environment"
git push
gh run view` }
  }
});
