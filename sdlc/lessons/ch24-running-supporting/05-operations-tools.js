window.LESSONS.push({
  id: 'operations-tools',
  title: 'Choosing operations and support tools',
  summary: 'Watching, finding faults, waking people, answering.',
  sections: [
    {
      heading: 'Four drawers',
      html: `
<p>Drawer | Question | Examples <b>Is it there?</b> | A check from outside, every minute | UptimeRobot, Better Stack, a small script <i>somewhere else</i> <b>Faults</b> | What broke, for whom, in which version? | Sentry, GlitchTip, Bugsnag <b>Numbers, logs, traces</b> | How's it doing, and where's it stuck? | Grafana with Prometheus and Loki, Datadog, the host's own tools <b>Waking and answering</b> | Who's on call, who answers? | PagerDuty, incident.io; Zendesk, Help Scout, Zammad, a shared mailbox</p>
<p>You don't need everything on the first day. A small product begins with: <i>a check from outside, a tool for faults, and a mailbox that somebody really reads.</i></p>
`
    },
    {
      heading: 'Before you sign',
      html: `
<ul><li><b>Where are the data?</b> Fault reports quickly contain names and addresses. Filter them out before sending, and make a data processing agreement (Lesson 7.7)</li><li><b>What does a bad week cost?</b> Set an upper limit</li><li><b>How do you get out again?</b> Open formats such as OpenTelemetry help</li><li><b>Who gets the alarm?</b> An address that belongs to a team, not to a person who's on holiday</li></ul>
`,
      tip: 'Once a quarter: look at all the alarms of the last three months. For each one, ask: "What did somebody do because of it?" If the answer is "nothing", delete it or change it.'
    }
  ],
  exercises: [
    {
      id: 'operations-tools-1',
      title: '340 emails a day',
      instructions: `<p>The new tool sends an email for each fault. After a week, everybody has a rule that moves them to a folder.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Switch the tool off', why: 'Then you\'ll hear about it from Hana again.' },
      { text: 'Send them to Mira', why: 'Then she\'ll have a rule for the folder.' },
      { text: 'Good, it\'s tidy', why: 'On Saturday, the 341st is an important one.' },
      { text: 'Group them: one message per kind of fault, only for new ones and for sudden increases', why: 'From 340 to about 4 a day. Those get read.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What does a small product begin with?', options: ['With all four drawers at once', 'With a check from outside, a tool for faults, and a mailbox that somebody reads', 'With a wall full of screens'], answer: 1, explain: 'The rest comes when it\'s missed.' },
    { q: 'Why does the check have to come from another company?', options: ['If the host is down, its own watcher is down too', 'Because it\'s cheaper', 'Because that looks more professional'], answer: 0, explain: 'Nobody notices their own sleep.' },
    { q: 'What do you do with an alarm that never leads to anything?', options: ['Make it louder', 'Leave it on', 'Change it or delete it'], answer: 2, explain: 'It teaches people to look away.' }
  ],
  project:
  {
    id: 'operations-tools-p',
    title: 'Your operations stack sheet',
    instructions: `<p>Choose for your product what you'll really look after.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who checks from outside?', placeholder: '...', rows: 4 }, { label: '2. How do you learn about faults, with version and device?', placeholder: '...', rows: 4 }, { label: '3. Which numbers, kept for how long?', placeholder: '...', rows: 4 }, { label: '4. Where do questions arrive, and who reads them?', placeholder: '...', rows: 4 }, { label: '5. Cost per month, hours per month, end of the contract', placeholder: '...', rows: 4 }],
    checklist: ['The watcher isn\'t in the same house', 'Personal data are filtered out', 'Every alarm has somebody it belongs to'],
    model: `<p><b>From outside:</b> Ana, 9:00.</p>
<p><b>Faults:</b> a text file with the date, I read it on Mondays. The version's on the first line.</p>
<p><b>Numbers:</b> borrowings per day, kept for ever, no names.</p>
<p><b>Questions:</b> the blue notebook at the counter.</p>
<p><b>Cost:</b> $0, 15 minutes a week.</p>
<p>For a second library: Sentry's free plan or GlitchTip, because then I'd no longer be there every Monday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
