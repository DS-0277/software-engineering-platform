window.LESSONS.push({
  id: 'three-platforms',
  title: 'One product on web, phone and desktop',
  summary: 'What to share, and what each platform needs.',
  sections: [
    {
      heading: 'Three doors, one house',
      html: `
<p>Plant Clinic has three doors: the web page for customers, the phone app for the camera, the front desk for Paul. <b>Behind the doors it's one house.</b> What do you build once, and what three times?</p>
<div class="tbl"><table><tr><th>Build once</th><th>Build for each door</th></tr><tr><td>Rules: when is cancelling free?</td><td>Navigation and how it feels</td></tr><tr><td>Contract with the server</td><td>Camera, printer, files</td></tr><tr><td>Colours, sizes, texts (tokens)</td><td>Notifications</td></tr><tr><td>Calculations and checks</td><td>What happens without internet</td></tr><tr><td>Tests for all of this</td><td>Tests on real devices</td></tr></table></div>
<p>The mistake in one direction: writing everything three times. Then cancelling is free until 24 hours before on the web, and until 25 hours before on the phone. The mistake in the other direction: forcing the <b>same</b> thing on all three. Then Paul needs a mouse, although he has a queue and a keyboard.</p>
`
    },
    {
      heading: 'Without internet',
      html: `
<p>At the front desk the internet may be gone for an hour. For Paul's program, that means:</p>
<ol><li><b>Read:</b> the visits for today and tomorrow are on the computer (SQLite)</li><li><b>Write:</b> new entries go into an <b>outbox</b> and get a number of their own</li><li><b>Later:</b> when the internet is back, the outbox is emptied, one after the other</li><li><b>Conflict:</b> if both sides have changed the same thing, a person decides. Paul sees both versions.</li></ol>
<p>Phones need this too, in a small way: in the tunnel, the photo waits, and goes out later by itself.</p>
`
    },
    {
      heading: 'Notifications, files, permissions',
      html: `
<ul><li><b>Ask when it makes sense.</b> "May we remind you?" right after booking, not when the app is first opened. Whoever has said no once is rarely asked by the system again.</li><li><b>It has to work without them as well.</b> If you say no to notifications, you get an email.</li><li><b>Every platform has its own rules</b> for storing files, for work in the background, for the back button. Read the makers' guidelines before you invent something.</li></ul>
`,
      tip: 'Once a week, everybody on the team uses the door they don\'t build. Jonas books on the web, Priya does the front desk.'
    }
  ],
  exercises: [
    {
      id: 'three-platforms-1',
      title: 'Once or for each door?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Once', 'Each door'],
      items: [
      { text: 'Is this visit free to cancel?', bucket: 'Once', why: 'A rule. In <code>packages/rules</code>.' },
      { text: 'Printing a label', bucket: 'Each door', why: 'Only the front desk has the printer.' },
      { text: 'The text "Your visit is booked"', bucket: 'Once', why: 'The same words everywhere.' },
      { text: 'Swiping back from the edge', bucket: 'Each door', why: 'Different on every phone.' },
      { text: 'Checking whether a photo is too large', bucket: 'Once', why: 'The same limit everywhere.' },
      { text: 'Working only with the keyboard', bucket: 'Each door', why: 'For everybody, but Paul has his own shortcuts.' }
    ]
    },
    {
      id: 'three-platforms-2',
      title: 'A different rule on the phone',
      instructions: `<p>Hana reports: "The app says cancelling costs money, the web page says it's free." What's the right repair?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Correct the number in the app', why: 'Until next time.' },
      { text: 'Take both out, put the rule into packages/rules with tests, and let both ask there', why: 'The fault is that it exists twice.' },
      { text: 'Tell customers to use the web page', why: 'You can\'t be serious.' },
      { text: 'Have the rule checked only on the server', why: 'The server has to check it in any case. But the pages want to show it beforehand.' }
    ],
      answer: 1,
      explain: 'When the same thing says two different things in two places, it isn\'t the number that\'s wrong, but the number of places.'
    }
  ],
  quiz: [
    { q: 'What is built only once for all platforms?', options: ['Navigation', 'Rules, contract, texts and calculations', 'Access to the printer'], answer: 1, explain: 'What\'s written down twice will be different one day.' },
    { q: 'What is an outbox for?', options: ['Entries without internet are collected and sent later', 'For deleted emails', 'For advertising'], answer: 0, explain: 'One after the other, as soon as the connection is back.' },
    { q: 'When should an app ask about notifications?', options: ['When it\'s first opened', 'Never', 'When the use of it is clear, for example after booking'], answer: 2, explain: 'And it has to work with a no as well.' }
  ],
  project:
  {
    id: 'three-platforms-p',
    title: 'Three doors',
    instructions: `<p>For your project or the tool library: which doors would there be?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which doors, for whom? Really all of them?', placeholder: '...', rows: 4 }, { label: '2. What\'s built once?', placeholder: '...', rows: 4 }, { label: '3. What does each door need for itself?', placeholder: '...', rows: 4 }, { label: '4. Where may the internet be gone, and what then?', placeholder: '...', rows: 4 }, { label: '5. When do you ask for permissions?', placeholder: '...', rows: 4 }],
    checklist: ['Every rule exists exactly once', 'I\'ve left out a door that nobody needs yet', 'There\'s an answer for "no internet" and for "no"'],
    model: `<p><b>Doors:</b> web page for members, a tablet at the counter. No app: nobody has asked for it.</p>
<p><b>Once:</b> is it overdue? What does it cost? All texts.</p>
<p><b>Tablet:</b> large buttons, reads barcodes with the camera.</p>
<p><b>Without internet:</b> the tablet writes loans down and sends them later. Conflict: the counter wins, the tool has gone after all.</p>
<p><b>Permission:</b> camera, when "Scan" is first pressed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
