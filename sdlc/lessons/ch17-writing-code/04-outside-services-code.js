window.LESSONS.push({
  id: 'outside-services-code',
  title: 'Connecting to outside services',
  summary: 'Keys, test accounts, retries, webhooks, limits and version changes.',
  sections: [
    {
      heading: 'Strangers on the line',
      html: `
<p>The payment service, the email service, the storage for photos: other people's computers. They're usually there. Usually. Five rules for the conversation:</p>
<ol><li><b>Always set a time limit.</b> Without one, your page hangs as long as the other side does.</li><li><b>Try again, but wisely:</b> three times, with growing pauses (1, 2, 4 seconds). Not 1,000 times a second.</li><li><b>Trying twice must not pay twice.</b> Send a number with it that stays the same for this one order (an <b>idempotency key</b>). The service recognises it: "I've already done that."</li><li><b>Check who's calling.</b> Webhooks have a signature. Without a check, anybody can tell you "paid!"</li><li><b>One door per service</b> (Lesson 14.6). All the rules above are in there, once.</li></ol>
`
    },
    {
      heading: 'Keys, limits and new versions',
      html: `
<ul><li><b>Test and live are two worlds.</b> Every good service has a test key and test cards. On your laptop there's <b>only</b> the test key.</li><li><b>Limits:</b> "100 requests a minute." If you get 429, wait as long as the answer says.</li><li><b>New versions:</b> services change. Fix the version you use, read the emails about changes, and put the end date in the calendar.</li><li><b>Their status page</b> belongs in your monitoring. Then you know at once: is it us or them?</li></ul>
`,
      tip: 'Build in a way to play dead: a switch that lets the service "fail". Then you can see what your product does, before it really happens.'
    }
  ],
  exercises: [
    {
      id: 'outside-services-code-1',
      title: 'Try again or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Try again', 'Don\'t'],
      items: [
      { text: 'Timeout, no answer', bucket: 'Try again', why: 'With the same key.' },
      { text: '"The card has expired"', bucket: 'Don\'t', why: 'It won\'t be any fresher in two seconds.' },
      { text: '503, currently overloaded', bucket: 'Try again', why: 'With growing pauses.' },
      { text: '401, wrong key', bucket: 'Don\'t', why: 'A wrong key stays wrong. Tell Kofi.' },
      { text: '429, too many requests', bucket: 'Try again', why: 'After the time given.' },
      { text: '422, the address is missing', bucket: 'Don\'t', why: 'Correct it first.' }
    ]
    },
    {
      id: 'outside-services-code-2',
      title: 'The email service is down',
      instructions: `<p>A customer books. The booking is saved, but the email can't be sent. What should happen?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until the email service is back', why: 'The customer looks at a circle.' },
      { text: 'Do nothing', why: 'Then the confirmation never arrives.' },
      { text: 'Cancel the booking', why: 'Because of an email?' },
      { text: 'The booking is valid. The email goes in the queue and is sent later. The page shows the time immediately', why: 'The important part succeeds, the unimportant part follows.' }
    ],
      answer: 3,
      explain: 'What has to be right at once, and what may come later? That\'s the most important question for every connection.'
    }
  ],
  quiz: [
    { q: 'What is an idempotency key for?', options: ['It encrypts the payment', 'If the same request comes twice, it only takes effect once', 'It makes the payment faster'], answer: 1, explain: 'The service recognises: "I\'ve already done that."' },
    { q: 'When is trying again pointless?', options: ['After a timeout', 'When the service is overloaded', 'When the card has expired or the key is wrong'], answer: 2, explain: 'Only trouble that passes by itself is worth another try.' },
    { q: 'Why do you check the signature of a webhook?', options: ['Because otherwise anybody could claim that something has been paid', 'Because it looks nicer', 'It isn\'t necessary'], answer: 0, explain: 'The address is open to the whole internet.' }
  ],
  project:
  {
    id: 'outside-services-code-p',
    title: 'A door to a stranger',
    instructions: `<p>Plan the connection to an outside service for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which service, and for what?', placeholder: '...', rows: 4 }, { label: '2. Which two or three functions does our door have?', placeholder: '...', rows: 4 }, { label: '3. What happens if it\'s slow, down or answers twice?', placeholder: '...', rows: 4 }, { label: '4. How do you test without real money or real emails?', placeholder: '...', rows: 4 }, { label: '5. Limits, version, status page', placeholder: '...', rows: 4 }],
    checklist: ['The limits are looked up', 'It has a time limit', 'Doing it twice does no harm'],
    model: `<p><b>Service:</b> email, for reminders.</p>
<p><b>Door:</b> <code>send(to, kind, data)</code> and <code>wasSent(key)</code>.</p>
<p><b>Slow or down:</b> 5 seconds, then queue, five attempts in a day. <b>Twice:</b> key = loan + day.</p>
<p><b>Tests:</b> a mail catcher in a container shows the emails in the browser, nothing leaves the building.</p>
<p><b>Limits:</b> 100 a day on the free plan. We need 5.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
