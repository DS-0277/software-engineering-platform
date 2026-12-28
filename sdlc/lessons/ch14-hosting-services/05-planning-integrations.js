window.LESSONS.push({
  id: 'planning-integrations',
  title: 'Planning the integrations',
  summary: 'APIs, webhooks, file exchange and ready-made connectors.',
  sections: [
    {
      heading: 'Your system isn\'t alone',
      html: `
<p>Plant Clinic talks to a payment service, an email service, the storage for photos, the till in the shop and the bookkeeper's program. Each connection is an <b>integration</b>, and each one can break without you having changed anything.</p>
<p>Four ways:</p>
<ol><li><b>You ask:</b> their API. <code>GET /payments/77</code></li><li><b>They call you:</b> a <b>webhook</b>. "Payment 77 has arrived." You don't have to keep asking.</li><li><b>A file:</b> every night at 2, a list is picked up. Old, simple, and still very common with banks, authorities and large companies.</li><li><b>A ready-made connector:</b> Zapier, Make, n8n. "When a booking comes, write a line in the table." No code, good for small helpers.</li></ol>
`
    },
    {
      heading: 'Three rules that help against nearly everything',
      html: `
<p><b>1. It can arrive twice.</b> The payment service sends "Payment 77" again if it wasn't sure that you heard it. So remember the number, and do nothing the second time (Lesson 17.4).</p>
<p><b>2. It can fail to arrive.</b> So ask once a day: "What payments were there yesterday?", and compare. This <b>comparison</b> has saved more companies than any clever technology.</p>
<p><b>3. Anybody can call.</b> A webhook is a public address. So check the <b>signature</b> of each message: does it really come from the payment service?</p>
`,
      tip: 'Make a list of all integrations on one page: partner, way, which data, who to call there, what happens if it\'s gone. On the bad day, this page is worth more than the code.'
    }
  ],
  exercises: [
    {
      id: 'planning-integrations-1',
      title: 'Which way?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Webhook', 'File', 'Their API', 'Ready-made connector'],
      items: [
      { text: 'Tell us at once when a payment has been refused', bucket: 'Webhook', why: 'They call.' },
      { text: 'A supplier\'s price list with 40,000 plants, every night', bucket: 'File', why: 'One large package.' },
      { text: 'What\'s the status of payment 77, right now?', bucket: 'Their API', why: 'You ask.' },
      { text: 'A message in the team chat when somebody fills in the contact form', bucket: 'Ready-made connector', why: 'Ten minutes of work.' },
      { text: 'The tax office accepts data only in a fixed format, four times a year', bucket: 'File', why: 'That\'s how it is.' },
      { text: 'Give the money for payment 77 back', bucket: 'Their API', why: 'You want something from them.' }
    ]
    },
    {
      id: 'planning-integrations-2',
      title: 'The silent Tuesday',
      instructions: `<p>On Tuesday, no payments arrive. Nobody notices until Friday: the payment service had changed the address of its webhooks. What would have helped?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'More staff', why: 'Who look at what?' },
      { text: 'Calling the payment service every day', why: 'Every day, for ever?' },
      { text: 'Never using webhooks', why: 'Then you\'d have the same with something else.' },
      { text: 'An alarm "No payment for four hours, although it\'s open", and the daily comparison', why: 'Silence is a signal, too. You have to measure it.' }
    ],
      answer: 3,
      explain: 'Not only errors need an alarm. So does the absence of what should be there.'
    }
  ],
  quiz: [
    { q: 'What is a webhook?', options: ['The other side calls you when something has happened', 'A tool for fishing', 'A file every night'], answer: 0, explain: 'You don\'t have to keep asking.' },
    { q: 'A webhook arrives twice. What\'s right?', options: ['Book the payment twice', 'Report an error', 'Recognise the number, and do nothing the second time'], answer: 2, explain: 'That will happen, and it isn\'t a mistake.' },
    { q: 'Why do you compare payments once a day?', options: ['Because the law demands it everywhere', 'Because messages can get lost without anybody noticing', 'To pass the time'], answer: 1, explain: 'The comparison finds what never arrived.' }
  ],
  project:
  {
    id: 'planning-integrations-p',
    title: 'Your page of integrations',
    instructions: `<p>Make the list for Plant Clinic or a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Each partner: what for, which way?', placeholder: '...', rows: 4 }, { label: '2. What if it arrives twice? What if it doesn\'t arrive?', placeholder: '...', rows: 4 }, { label: '3. Which data go there? Is there an agreement?', placeholder: '...', rows: 4 }, { label: '4. What still works if this partner is gone for a day?', placeholder: '...', rows: 4 }, { label: '5. Who do you call there?', placeholder: '...', rows: 4 }],
    checklist: ['Each line has an answer for "twice" and "never"', 'The daily comparison is there for money', 'There\'s a name or a number for each one'],
    model: `<p><b>Payments:</b> webhook, plus a comparison every night. Twice: remember the number. Gone for a day: payment at the desk.</p>
<p><b>Email:</b> their API, out of our queue. Never: try again for 24 hours. Gone: Paul sees the list of messages that haven't been sent.</p>
<p><b>Bookkeeper:</b> a file on the first of the month, sum in the last line. Gone: a day later.</p>
<p><b>Till in the shop:</b> API. Gone: labels still print, the price is typed in.</p>
<p><b>Data:</b> name and email go to two of them. Agreements: both signed, in the folder.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
