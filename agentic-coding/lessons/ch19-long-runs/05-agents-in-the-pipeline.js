window.LESSONS.push({
  id: 'agents-in-the-pipeline',
  title: 'Agents in the pipeline',
  summary: 'Reviews, triage, small repairs.',
  sections: [
    {
      heading: 'When something happens',
      html: `
<p>In the pipeline (the machine that checks each change), an agent can join in: when a pull request is opened, when an issue comes in, when the check is red at night.</p>
<div class="tbl"><table><tr><th>Good</th><th>Careful</th><th>Better not</th></tr><tr><td>review as a comment</td><td>repair small things on a branch</td><td>merge by itself</td></tr><tr><td>sort and label issues</td><td>write the release notes, as a draft</td><td>write to the outside in your name</td></tr><tr><td>explain why the check is red</td><td>update packages, as a pull request</td><td>anything with production keys</td></tr></table></div>
`,
      examples: [
        { caption: 'A review for each pull request (GitHub Actions, shortened)', noRun: true, lang: 'yaml', code: `on: pull_request
permissions:
  contents: read
  pull-requests: write
jobs:
  review:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v5
      - uses: anthropics/claude-code-action@v1
        with:
          prompt: Review this change. At most five findings, with file and line.` }
      ]
    },
    {
      heading: 'Two things that are different here',
      html: `
<ol><li><b>Strangers write along.</b> An issue in an open project can contain instructions (Lesson 13.1). An agent that reads issues must have no secrets and no write access. This has gone wrong for real projects in 2025 and 2026</li><li><b>It costs money each time.</b> Forty pull requests, each pushed five times: that's 200 reviews. So: only when it's opened, only for certain folders, with a time limit</li></ol>
`,
      tip: 'A review by an agent is <b>never a required check</b>. It varies, and sometimes it\'s wrong. The tests are the gate, the agent is a colleague\'s remark.'
    }
  ],
  exercises: [
    {
      id: 'agents-in-the-pipeline-1',
      title: 'May the agent do that in the pipeline?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'Only as a draft', 'No'],
      items: [
      { text: 'Comment on a pull request with up to five findings', bucket: 'Yes', why: 'You decide what comes of it' },
      { text: 'Suggest a label for new issues', bucket: 'Yes', why: 'Small damage if it\'s wrong' },
      { text: 'Write the notes for the release', bucket: 'Only as a draft', why: 'Somebody reads them before they go out' },
      { text: 'Repair a red check at night', bucket: 'Only as a draft', why: 'As a pull request, for the morning' },
      { text: 'Merge when all\'s green', bucket: 'No', why: 'The last decision stays with a person' },
      { text: 'Read strangers\' issues with the key for the server', bucket: 'No', why: 'Both together is the dangerous thing' }
    ]
    }
  ],
  quiz: [
    { q: 'May a review by an agent be a required check?', options: ['Yes, that\'s the safest thing, because an agent never overlooks what people overlook', 'Better not. It varies. The tests are the gate, the agent makes remarks', 'Only on Mondays'], answer: 1, explain: 'A gate has to give the same answer each time.' },
    { q: 'What\'s dangerous about an agent that reads issues by strangers?', options: ['The text can contain instructions, and it could follow them', 'It could get bored', 'Issues are often long, so the shelf is full before it gets to the code'], answer: 0, explain: 'No secrets and no write access for it.' },
    { q: 'How do you keep the costs in check?', options: ['With shorter variable names, fewer comments and smaller files in the project', 'Not at all', 'Only with certain triggers and folders, and with a time limit'], answer: 2, explain: '200 reviews a month add up.' }
  ],
  project:
  {
    id: 'agents-in-the-pipeline-p',
    title: 'An agent in your pipeline',
    instructions: `<p>Design one use of it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The trigger', placeholder: '...', rows: 4 }, { label: '2. The task, and what comes out of it', placeholder: '...', rows: 4 }, { label: '3. Rights and secrets', placeholder: '...', rows: 4 }, { label: '4. Can strangers write something that it reads? What then?', placeholder: '...', rows: 4 }, { label: '5. Costs per month, roughly', placeholder: '...', rows: 4 }],
    checklist: ['It can\'t merge or publish anything', 'There\'s a time limit'],
    model: `<p><b>Trigger:</b> new pull request, only when opened.</p>
<p><b>Task:</b> looks for errors in dates. A comment, at most three points.</p>
<p><b>Rights:</b> reading, writing comments. No secrets, except for its own key.</p>
<p><b>Strangers:</b> no, only the three of us.</p>
<p><b>Costs:</b> 10 times $0.15 a month.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
