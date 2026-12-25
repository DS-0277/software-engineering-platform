window.LESSONS.push({
  id: 'delivery-deployment',
  title: 'Delivery or deployment?',
  summary: 'One word of difference: who presses the button. Approval gates, change windows and the audit trail.',
  sections: [
    {
      heading: 'Two meanings of CD',
      html: `
<ul><li><b>Continuous delivery:</b> every green change <b>could</b> go to production at any time. A person decides when.</li><li><b>Continuous deployment:</b> every green change <b>does</b> go to production, without a question.</li></ul>
<p>The pipeline is the same in both cases. The difference is one button.</p>
`
    },
    {
      heading: 'When a person should press',
      html: `
<p>Good reasons for a gate: a law demands two pairs of eyes, a launch belongs to a date, or the automatic tests do not yet deserve your trust. A bad reason is fear. If every release needs a brave person, the releases are too large or too rare.</p>
<p>A gate must also be more than a habit. Someone who approves forty releases a week without looking at them is not a check, only a delay.</p>
`
    },
    {
      heading: 'Gates in GitHub',
      html: `
<p>An <b>environment</b> can ask for reviewers. The job then waits until one of them agrees. More rules: only certain branches, a waiting time, and nobody may approve their own change. In the log it stays visible who approved what and when. That is the <b>audit trail</b>, and it comes for free.</p>
`
    },
    {
      heading: 'Change windows',
      html: `
<p>"No releases on Friday afternoon" sounds wise. It is a sign, though: you do not trust your way back. Better are releases during working hours, when everybody is awake, small ones, watched for half an hour. Real freezes, for example for a shop in the last days before Christmas, make sense. But they need an emergency path.</p>
`
    }
  ],
  exercises: [
    {
      id: 'delivery-deployment-1',
      title: 'Two pairs of eyes',
      instructions: `<p>Releases to <code>production</code> need Kim's approval. You are Maya.</p>
<ol><li>Push the ready commit, and look at the waiting run.</li><li>See who may approve: <code>gh api repos/harbour/cafe/actions/runs/1/pending_deployments</code>.</li><li>Kim approves. This is the call: <code>as kim gh api -X POST repos/harbour/cafe/actions/runs/1/pending_deployments -f state=approved</code>.</li></ol>`,
      kind: 'ops',
      open: [".github/workflows/release.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: release\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n' + CAFE.setup + '      - run: npm test\n  production:\n    needs: test\n    runs-on: ubuntu-latest\n    environment:\n      name: production\n      url: https://cafe.example\n    steps:\n      - run: echo "the new version is live"\n', 'release.yml')), hub: { envs: { production: { reviewers: ['kim'], noSelf: true, branches: ['main'] } } }}; },
      goals: [
      { t: 'You saw the run waiting', f: function (w, h) { return (w.log.some(function (l) { return /gh (run|api)/.test(l.line) && /waiting|"environment"/.test(l.out); })); } },
      { t: 'Kim approved it', f: function (w, h) { return (h.run(/^release$/).approvedBy === 'kim' && (h.run(/^release$/).approved || {}).production === true); } },
      { t: 'The new version is live', f: function (w, h) { return (w.hub.deployments.some(function (d) { return d.env === 'production'; })); } }
    ],
      hint: 'The run has the number 1. You cannot approve it yourself: try it.',
      solution: { run: `git commit --allow-empty -m "Release the winter menu"
git push
gh run view
gh api repos/harbour/cafe/actions/runs/1/pending_deployments
gh api -X POST repos/harbour/cafe/actions/runs/1/pending_deployments -f state=approved
as kim gh api -X POST repos/harbour/cafe/actions/runs/1/pending_deployments -f state=approved
gh run view` }
    },
    {
      id: 'delivery-deployment-2',
      title: 'The approval that nobody reads',
      instructions: `<p>A team has an approval gate. In the last month 160 releases were approved, on average after four seconds, and none was refused. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An announcement that people should look more carefully', why: 'That works for a week.' },
      { text: 'Let automatic checks decide, with a canary and an automatic way back, and keep the gate only for risky changes', why: 'A gate must be able to say no. The rest is waiting time.' },
      { text: 'One release per month instead', why: 'Bigger releases are more dangerous, not less.' },
      { text: 'Two approvals instead of one', why: 'Two people would then click after four seconds.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the difference between continuous delivery and continuous deployment?', options: ['The size of the changes', 'The tool', 'In deployment, every green change goes live by itself, in delivery a person decides when', 'Delivery is only for apps'], answer: 2, explain: 'Everything before the button is the same.' },
    { q: 'What is a good reason for an approval gate?', options: ['"We have always done it like that"', 'Fear of the release', 'A rule that demands a second pair of eyes for payments', 'Tests are not needed then'], answer: 2, explain: 'And where such a rule exists, the pipeline can record who agreed.' },
    { q: 'A team never releases on Fridays. What does this often show?', options: ['Good planning', 'Fridays have less traffic', 'They do not trust their tests and their way back', 'The pipeline is too fast'], answer: 2, explain: 'The better question: what would have to be true for Friday to be as boring as Tuesday?' }
  ],
  project:
  {
    id: 'delivery-deployment-p',
    title: 'A gate only where it is needed',
    instructions: `<p>The café wants two paths. Change <code>release.yml</code>:</p>
<ol><li>Every push to <code>main</code> goes to <code>staging</code> without a question.</li><li>Production starts only by hand: <code>workflow_dispatch</code> with the required input <code>reason</code>. The job prints <code>because: </code> and the reason.</li><li>Production needs Kim's approval (the environment is set up already), and it runs only for <code>main</code>.</li></ol>
<p>Then start it with the reason <code>winter menu</code>, and let Kim approve it.</p>`,
    kind: 'ops',
    open: [".github/workflows/release.yml"],
    boards: ["hub"],
    world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: release\non: push\npermissions:\n  contents: read\njobs:\n  staging:\n    runs-on: ubuntu-latest\n    environment: staging\n    steps:\n      - run: echo "staging updated"\n', 'release.yml')), hub: { envs: { staging: {}, production: { reviewers: ['kim'], branches: ['main'] } } }}; },
    goals: [
    { t: 'A push reached staging and left production alone', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.event === 'push' && r.ref === 'main' && r.conclusion === 'success' && r.jobs.some(function (j) { return j.env === 'staging' && j.conclusion === 'success'; }) && !r.jobs.some(function (j) { return j.env === 'production' && j.conclusion !== 'skipped'; }); }) && w.hub.runs.some(function (r) { return r.event === 'workflow_dispatch'; })); } },
    { t: 'Production was started by hand, with a reason', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.event === 'workflow_dispatch' && r.jobs.some(function (j) { return j.env === 'production' && j.conclusion === 'success' && /\nbecause: winter menu/.test(j.steps.map(function (s) { return s.log; }).join('\n')); }); })); } },
    { t: 'Kim approved it', f: function (w, h) { return (w.hub.runs.some(function (r) { return r.approvedBy === 'kim'; })); } }
  ],
    hint: '<code>if: github.event_name == \'workflow_dispatch\'</code> on the job. Start: <code>gh workflow run release.yml -f reason="winter menu"</code>. Pass the reason through <code>env:</code>.',
    solution: { files: {
    '.github/workflows/release.yml': `name: release
on:
  push:
    branches: [main]
  workflow_dispatch:
    inputs:
      reason:
        type: string
        required: true
permissions:
  contents: read
jobs:
  staging:
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - run: echo "staging updated"
  production:
    if: github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - env:
          REASON: \${{ inputs.reason }}
        run: |
          echo "because: $REASON"
`
  }, run: `actionlint
git commit -am "Two paths: staging by itself, production by hand"
git push
gh run view 1
gh workflow run release.yml -f reason="winter menu"
gh run list
as kim gh api -X POST repos/harbour/cafe/actions/runs/2/pending_deployments -f state=approved
gh run view 2 --log` }
  }
});
