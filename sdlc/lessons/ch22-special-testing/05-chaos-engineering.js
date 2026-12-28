window.LESSONS.push({
  id: 'chaos-engineering',
  title: 'Chaos engineering',
  summary: 'Break something on purpose, on a small scale, while everybody\'s awake.',
  sections: [
    {
      heading: 'Better on Tuesday than on Saturday',
      html: `
<p>Everything breaks sometime: a disk, a network, a service. The question is only whether you're there when it happens. <b>Chaos engineering</b> makes a small, planned failure in a running system, to see whether it copes. It became known through Netflix, whose <i>Chaos Monkey</i> switches off machines at random during working hours.</p>
<p>It isn't chaos at all. It's an experiment with five steps:</p>
<ol><li><b>Say what's normal</b>, as a number: "98 of 100 bookings go through"</li><li><b>Make a guess:</b> "If the email service fails, that stays the same"</li><li><b>Limit the damage:</b> only a few customers, a short time, and a button for stopping</li><li><b>Break one thing</b>, and look at the number</li><li><b>Learn:</b> repair it, and repeat the experiment</li></ol>
`
    },
    {
      heading: 'Is it for us?',
      html: `
<p>Reliability tests (Lesson 21.9) take place on the test system: "Does the restore work?" Chaos engineering goes one step further, into the <b>real</b> system, because only there do you have real load, real data and real surprises.</p>
<p>For a small team such as Little Oak, that's rarely necessary. What's always worth it is a <b>game day</b>: two hours, everybody at the table, on the test system. Kofi switches something off, the others don't know what. Who notices? How? Where's the telephone number of the host?</p>
<p>You need this first: monitoring (you can see the number), a way back, and permission from the client. Without them, it's not an experiment, just an accident with an announcement.</p>
<p>Tools: <b>Toxiproxy</b> makes connections slow or cuts them. <b>Chaos Mesh</b> and <b>LitmusChaos</b> work in Kubernetes. The big clouds have their own services, such as <b>AWS Fault Injection Service</b>.</p>
`,
      tip: 'Slow is worse than broken. If the email service is gone, you get an error at once. If it needs 40 seconds, everybody waits, and in the end everything stands still. So always try "slow" too.'
    }
  ],
  exercises: [
    {
      id: 'chaos-engineering-1',
      title: 'An experiment, step by step',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Say what\'s normal, with a number', 'Write down a guess about what will happen', 'Limit it to a few customers and test the stop button', 'Slow down one single service', 'Compare the number with the guess', 'Repair what you\'ve found, and repeat the experiment']
    },
    {
      id: 'chaos-engineering-2',
      title: 'Jonas is excited: "Let\'s pull a plug on Saturday at 10!"',
      instructions: `<p>The live system, the busiest hour, without telling anybody.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'On Tuesday, on the test system, with everybody at the table. If that goes well, we\'ll talk to Rosa about the next step', why: 'Small, planned, with permission.' },
      { text: 'Never, far too dangerous', why: 'The plug gets pulled sometime anyway. Just without you.' },
      { text: 'Do it and tell nobody, so that it\'s real', why: 'That\'s not an experiment, that\'s sabotage.' },
      { text: 'Great, that\'s when it counts', why: 'And Paul stands there with eleven people and no computer.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What comes first in a chaos experiment?', options: ['Pulling the plug', 'Saying what\'s normal, with a number', 'Buying a tool'], answer: 1, explain: 'Otherwise you won\'t notice whether something has changed.' },
    { q: 'Why do you begin with a few customers?', options: ['So that a surprise hurts few people', 'Because it\'s cheaper', 'Because the others are asleep'], answer: 0, explain: 'It\'s called limiting the blast radius.' },
    { q: 'What does Little Oak do instead of chaos in the live system?', options: ['Nothing', 'Pull plugs at Paul\'s', 'A game day on the test system'], answer: 2, explain: 'Two hours, and everybody knows afterwards where the telephone number is.' }
  ],
  project:
  {
    id: 'chaos-engineering-p',
    title: 'Your game day',
    instructions: `<p>Plan two hours with your team, on the test system.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s normal? One number', placeholder: '...', rows: 4 }, { label: '2. Which three failures will you try? One of them "slow"', placeholder: '...', rows: 4 }, { label: '3. Your guess for each', placeholder: '...', rows: 4 }, { label: '4. How do you stop it?', placeholder: '...', rows: 4 }, { label: '5. What happened, and what will you repair?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a number, not a feeling', 'Stopping takes less than a minute', 'Whoever runs the business knows about it'],
    model: `<p><b>Normal:</b> the list opens in under a second.</p>
<p><b>Failures:</b> the internet's gone. The disk is full. The program for emails needs 30 seconds.</p>
<p><b>Guess:</b> without internet, everything carries on. Full disk: no idea.</p>
<p><b>Stop:</b> I plug the cable back in and delete the big file.</p>
<p><b>Happened:</b> with a full disk, it said "Saved", and nothing was saved. I'm repairing that at once. And with slow emails, the whole counter waits.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
