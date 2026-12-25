window.LESSONS.push({
  id: 'runners',
  title: 'Runners',
  summary: 'Hosted or your own, how they grow with demand, and why they must be isolated.',
  sections: [
    {
      heading: 'Who does the work?',
      html: `
<p>Every job needs a machine. GitHub rents you one by the minute (a <b>hosted runner</b>), or you bring your own (a <b>self-hosted runner</b>), a small program that asks GitHub for work.</p>
`
    },
    {
      heading: 'When your own is worth it',
      html: `
<ul><li>The job must reach something inside your network, such as a test database that is not on the internet.</li><li>You need special hardware: a graphics card, a phone, a very large machine.</li><li>You have so many minutes that renting becomes more expensive than owning <b>including the work</b> of looking after it.</li><li>Rules say that the code must not leave the house.</li></ul>
<p>"We have an old server standing around" is not a good reason. It needs updates, disk space, monitoring and somebody who feels responsible.</p>
`
    },
    {
      heading: 'The danger of a machine that remembers',
      html: `
<p>A hosted runner is thrown away after each job. Your own one stays, and with it everything the last job left behind: files, containers, signed-in accounts. Two rules follow:</p>
<ol><li><b>Never</b> use a self-hosted runner for a <b>public</b> repository. Anybody could run their code in your network with a pull request.</li><li>Make runners <b>ephemeral</b>: one job, then away. With Kubernetes, the Actions Runner Controller (ARC) does this. It starts a fresh pod for each job and removes it afterwards, and with many waiting jobs it starts more.</li></ol>
`,
      tip: 'Look at the queue, not at the processor. If jobs wait three minutes for a free runner, that is three minutes on every single change.'
    }
  ],
  exercises: [
    {
      id: 'runners-1',
      title: 'Send the job to the right machine',
      instructions: `<p>The test of the till needs a card reader, which hangs on a machine in the office. That runner has the labels <code>self-hosted</code> and <code>card-reader</code>. All other jobs should stay on hosted machines.</p>
<p>Repair the workflow so that both jobs find a runner, and give the job in the office a limit of 10 minutes.</p>`,
      kind: 'ops',
      open: [".github/workflows/ci.yml"],
      boards: ["hub"],
      world: function () { return {cwd: 'cafe', git: CAFE.repo(CAFE.wf('name: ci\non: push\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu\n    steps:\n' + CAFE.setup + '      - run: npm test\n  till:\n    runs-on: card-reader-office\n    steps:\n      - uses: actions/checkout@v6\n      - run: echo "paid 3.20"\n')), hub: { runners: [{ name: 'office-1', labels: ['self-hosted', 'linux', 'x64', 'card-reader'] }] }}; },
      goals: [
      { t: 'Both jobs are green', f: function (w, h) { return (h.run().conclusion === 'success' && h.job(h.run(), 'till').conclusion === 'success'); } },
      { t: 'till ran in the office, test on a hosted machine', f: function (w, h) { return (/self-hosted/.test(h.job(h.run(), 'till').on || '') && /card-reader/.test(h.job(h.run(), 'till').on || '') && /^ubuntu-/.test(h.job(h.run(), 'test').on || '')); } },
      { t: 'The office job has a time limit', f: function (w, h) { return ((((h.yml('.github/workflows/ci.yml')[0] || {}).jobs || {}).till || {})['timeout-minutes'] === 10); } }
    ],
      hint: '<code>runs-on: [self-hosted, card-reader]</code> asks for a runner that has <b>both</b> labels.',
      solution: { files: {
      '.github/workflows/ci.yml': `name: ci
on: push
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
  till:
    runs-on: [self-hosted, card-reader]
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v6
      - run: echo "paid 3.20"
`
    }, run: `actionlint
git commit -am "Name the right runners"
git push
gh run view --verbose` }
    },
    {
      id: 'runners-2',
      title: 'The machine under the desk',
      instructions: `<p>A team with a <b>public</b> project wants to use a fast computer in the office as a self-hosted runner. What is the biggest problem?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It is slower than a hosted one', why: 'It may well be faster.' },
      { text: 'Anybody on the internet could send a pull request whose code then runs inside the office network', why: 'For public repositories, use hosted runners. GitHub\'s own documentation warns about exactly this.' },
      { text: 'GitHub does not allow it', why: 'It does allow it, which makes the trap so easy to fall into.' },
      { text: 'It uses electricity', why: 'True, but not the biggest problem.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does "ephemeral" mean for a runner?', options: ['It is very fast', 'It does one job and is then thrown away', 'It belongs to GitHub', 'It works only at night'], answer: 1, explain: 'So nothing of one job can influence the next.' },
    { q: 'Which is a good reason for a self-hosted runner?', options: ['Hosted runners are not safe', 'The job must reach a system that is not on the internet', 'It needs no care', 'The workflow becomes shorter'], answer: 1, explain: 'You pay for it with updates, monitoring and isolation.' },
    { q: 'Jobs often wait minutes before they start. What do you look at?', options: ['The size of the repository', 'The number of tests', 'The number of free runners at busy times', 'The color of the logo'], answer: 2, explain: 'Waiting in a queue is invisible in the duration of the job, but not for the person who waits.' }
  ],
  project:
  {
    id: 'runners-p',
    title: 'Hosted or your own?',
    instructions: `<p>Harbour Café has 12 developers. They use 60,000 minutes of hosted Linux runners a month. Somebody suggests three servers of your own to save money. Write a recommendation.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does it cost today?', placeholder: 'Look up the price per minute, or assume 0.006 dollars', rows: 4 }, { label: 'What would your own servers cost?', placeholder: 'Machines and hours of work per month', rows: 4 }, { label: 'What are the risks?', placeholder: 'Isolation, updates, a machine that breaks', rows: 4 }, { label: 'Your recommendation', placeholder: 'And the number at which you would decide differently', rows: 4 }],
    checklist: ['I counted working hours, not only machines', 'I named what happens when a server fails', 'I looked at making the pipeline faster as a third way'],
    model: `<p><b>Today:</b> 60,000 minutes at 0.006 dollars are about 360 dollars a month.</p>
<p><b>Three servers of our own:</b> about 200 dollars rent a month, and at least six hours of care: updates, full disks, restarts. That alone costs more than we save.</p>
<p><b>Risks:</b> leftovers between jobs, and when a server fails, twelve people wait.</p>
<p><b>Recommendation:</b> we stay with hosted runners and make the pipeline faster instead. A cache and paths filters could save a third of the minutes. We look again when we pass 300,000 minutes a month, or when a job must reach something inside our own network. Then we would use throwaway runners in Kubernetes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
