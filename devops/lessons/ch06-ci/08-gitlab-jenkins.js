window.LESSONS.push({
  id: 'gitlab-jenkins',
  title: 'GitLab CI and Jenkins',
  summary: 'The same pipeline in three systems, and how to read an old Jenkinsfile.',
  sections: [
    {
      heading: 'Different words, the same ideas',
      html: `
<p>You will not meet GitHub Actions everywhere. Fortunately all systems share the same ideas:</p>
<div class="tbl"><table><tr><th>Idea</th><th>GitHub Actions</th><th>GitLab CI</th><th>Jenkins</th></tr><tr><td>File</td><td><code>.github/workflows/*.yml</code></td><td><code>.gitlab-ci.yml</code></td><td><code>Jenkinsfile</code></td></tr><tr><td>Order</td><td><code>needs</code></td><td><code>stages</code>, <code>needs</code></td><td><code>stages</code>, one after the other</td></tr><tr><td>Machine</td><td><code>runs-on</code></td><td><code>image</code>, <code>tags</code></td><td><code>agent</code></td></tr><tr><td>Ready-made parts</td><td>Actions</td><td>Templates, components</td><td>Plugins</td></tr><tr><td>Secrets</td><td><code>secrets.X</code></td><td>Masked variables</td><td><code>credentials('x')</code></td></tr><tr><td>Condition</td><td><code>if:</code></td><td><code>rules:</code></td><td><code>when { }</code></td></tr><tr><td>Files between jobs</td><td>upload/download-artifact</td><td><code>artifacts:</code></td><td><code>stash</code> and <code>unstash</code></td></tr></table></div>
`,
      examples: [
        { caption: '.gitlab-ci.yml', noRun: true, lang: 'yaml', code: `stages: [check, build]

default:
  image: node:24
  cache:
    key:
      files: [package-lock.json]
    paths: [.npm/]

test:
  stage: check
  script:
    - npm ci --cache .npm
    - npm test

build:
  stage: build
  script:
    - npm ci --cache .npm
    - npm run build
  artifacts:
    paths: [dist/]
  rules:
    - if: $CI_COMMIT_BRANCH == "main"` }
      ]
    },
    {
      heading: 'What is different in GitLab',
      html: `
<ul><li>Jobs run in a <b>container</b> of your choice, not on a ready-made machine. So there is no setup step for Node: you take the image <code>node:24</code>.</li><li>The code is there from the start. No checkout.</li><li><b>Stages</b> run in a row, the jobs of one stage side by side. With <code>needs</code>, a job can start earlier.</li><li>Artifacts of earlier stages arrive by themselves.</li></ul>
`,
      examples: [
        { caption: 'Jenkinsfile', noRun: true, lang: 'console', code: `pipeline {
  agent { docker { image 'node:24' } }
  options { timeout(time: 20, unit: 'MINUTES') }
  stages {
    stage('Check') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      environment { TOKEN = credentials('cafe-deploy') }
      steps { sh './deploy.sh' }
    }
  }
  post { failure { mail to: 'team@cafe.example', subject: 'Red!' } }
}` }
      ]
    },
    {
      heading: 'Reading an old Jenkinsfile',
      html: `
<p>Jenkins is from 2011 and still runs in many companies, on servers that somebody has to look after. When you take one over, ask in this order: On which machine does it run (<code>agent</code>)? Which <b>plugins</b> does it need? Which <b>credentials</b> does it name? What stands outside the file, in the settings of the server? The last question usually hides the surprises.</p>
`,
      tip: 'When you move to a new system, do not translate line by line. First write down what the pipeline <b>does</b>, then build that with the means of the new one.'
    }
  ],
  exercises: [
    {
      id: 'gitlab-jenkins-1',
      title: 'Who says it?',
      instructions: `<p>Which system do these lines come from?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['GitHub Actions', 'GitLab CI', 'Jenkins'],
      items: [
      { text: 'runs-on: ubuntu-latest', bucket: 'GitHub Actions', why: 'The runner of a job.' },
      { text: 'uses: actions/checkout@v6', bucket: 'GitHub Actions', why: 'Ready-made steps.' },
      { text: 'rules: [{ if: $CI_COMMIT_TAG }]', bucket: 'GitLab CI', why: 'Variables that start with CI belong to GitLab.' },
      { text: 'stages: [check, build]', bucket: 'GitLab CI', why: 'The order of the stages, in YAML.' },
      { text: 'agent any', bucket: 'Jenkins', why: 'Jenkins has its own language, based on Groovy.' },
      { text: 'stash name: \'dist\'', bucket: 'Jenkins', why: 'Keeps files for a later stage.' }
    ]
    }
  ],
  quiz: [
    { q: 'In GitLab, why is there no checkout step?', options: ['The code has to be copied by hand', 'The runner fetches the code by itself before each job', 'GitLab does not need the code', 'It is hidden in <code>npm ci</code>'], answer: 1, explain: 'In GitHub Actions you decide it, in GitLab it is the default.' },
    { q: 'How do two jobs run side by side in GitLab CI?', options: ['With the word <code>parallel: true</code>', 'They are in the same stage', 'They have the same name', 'It is not possible'], answer: 1, explain: 'Stages run in a row, the jobs of a stage together.' },
    { q: 'You take over an old Jenkins. What is hardest to see in the Jenkinsfile?', options: ['The stages', 'The commands', 'What is set in the server itself: plugins, credentials, tools', 'The name of the branch'], answer: 2, explain: 'Write these down first. Without them, the file does not work anywhere else.' }
  ],
  project:
  {
    id: 'gitlab-jenkins-p',
    title: 'From Jenkins to GitHub',
    instructions: `<p>The café's old worker still has a <code>Jenkinsfile</code>. Write the same as <code>.github/workflows/worker.yml</code>, with the name <code>worker</code>, and push it:</p>
<ul><li>check for every push, on Node 24, with a limit of 20 minutes,</li><li>deploy only on <code>main</code>, only after the check, with the secret from the environment <code>production</code>,</li><li>when the check fails, a step prints <code>Red! Tell the team</code>.</li></ul>
<p>Then delete the <code>Jenkinsfile</code>.</p>`,
    kind: 'ops',
    files: {
    '.github/workflows/worker.yml': `name: worker
on: push
`
  },
    open: [".github/workflows/worker.yml","Jenkinsfile"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo({ 'deploy.sh': '#!/bin/bash\nset -euo pipefail\necho "deploying with a token of ${#TOKEN} letters"\n', 'Jenkinsfile': "pipeline {\n  agent { docker { image 'node:24' } }\n  options { timeout(time: 20, unit: 'MINUTES') }\n  stages {\n    stage('Check') {\n      steps {\n        sh 'npm ci'\n        sh 'npm test'\n      }\n    }\n    stage('Deploy') {\n      when { branch 'main' }\n      environment { TOKEN = credentials('cafe-deploy') }\n      steps { sh 'bash deploy.sh' }\n    }\n  }\n  post { failure { echo 'Red! Tell the team' } }\n}\n" }), hub: { envs: { production: { secrets: { DEPLOY_TOKEN: 'tok_12345678' } } } }}; },
    goals: [
    { t: 'On main, check and deploy are green', f: function (w, h) { return (h.run(/^worker$/).ref === 'main' && h.run(/^worker$/).conclusion === 'success' && (h.run(/^worker$/).jobs || []).some(function (j) { return /deploying with a token of 12 letters/.test(j.steps.map(function (s) { return s.log; }).join('')); })); } },
    { t: 'The limit and the condition are there', f: function (w, h) { return ((function () { var J = (h.yml('.github/workflows/worker.yml')[0] || {}).jobs || {}, L = Object.keys(J).map(function (k) { return J[k]; }); return L.some(function (j) { return j['timeout-minutes'] === 20; }) && L.some(function (j) { return j.needs && /main/.test(String(j['if'])) && j.environment; }); })()); } },
    { t: 'A failure is reported', f: function (w, h) { return (/if:\s*(\$\{\{\s*)?failure\(\)/.test(h.file('.github/workflows/worker.yml')) && /Red! Tell the team/.test(h.file('.github/workflows/worker.yml'))); } },
    { t: 'The Jenkinsfile is gone from main', f: function (w, h) { return (w.hub.repo.commits[w.hub.repo.refs.main].tree.Jenkinsfile === undefined); } }
  ],
    hint: '<code>environment: production</code> gives the job the secret <code>DEPLOY_TOKEN</code>. Pass it with <code>env: { TOKEN: ${{ secrets.DEPLOY_TOKEN }} }</code>.',
    solution: { files: {
    '.github/workflows/worker.yml': `name: worker
on: push
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
      - if: failure()
        run: echo "Red! Tell the team"
  deploy:
    needs: check
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v6
      - run: bash deploy.sh
        env:
          TOKEN: \${{ secrets.DEPLOY_TOKEN }}
`
  }, run: `actionlint
git rm Jenkinsfile
git add .github
git commit -m "Move the worker from Jenkins to GitHub Actions"
git push
gh run view --log --job deploy` }
  }
});
