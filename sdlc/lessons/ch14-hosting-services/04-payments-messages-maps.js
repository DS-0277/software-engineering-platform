window.LESSONS.push({
  id: 'payments-messages-maps',
  title: 'Payments, messages and maps',
  summary: 'Questions to ask each supplier.',
  sections: [
    {
      heading: 'Bought, but not carefree',
      html: `
<p>In Lesson 3.4 we decided to <b>buy</b> payment, email and text messages. Now you have to find somebody. The start page of each supplier says "simple", "secure" and "loved by developers". So bring your own questions along.</p>
`
    },
    {
      heading: 'Ten questions for every supplier',
      html: `
<ol><li><b>What does it cost</b> for us, today and with ten times as much? Are there minimum sums?</li><li><b>What happens when they fail?</b> Is there a page with their faults of the last year?</li><li><b>Which data</b> do they get? Where are they? Is there a data agreement?</li><li><b>How do I try it out</b> without real money or real messages? (a "sandbox")</li><li><b>How do I hear</b> about it when something happens? (webhooks, Lesson 14.5)</li><li><b>What if a message arrives twice</b>, or never?</li><li>How do I <b>get my data out</b>?</li><li><b>Who answers</b> at 11 in the morning, and who at 11 at night?</li><li>How long do old versions of their API go on working?</li><li><b>Could we exchange them?</b> What would we have to change?</li></ol>
`
    },
    {
      heading: 'A thin layer of your own',
      html: `
<p>Never call the service from 40 places in your code. Build <b>one</b> small module: <code>charge</code>, <code>refund</code>. Behind it, the supplier can be exchanged (Lessons 3.7 and 10.6). In your tests, an invented supplier stands behind it.</p>
<p>And maps? For "Here are our three shops", a picture with a link is enough. A map that can be moved loads a lot, costs money per view and tells the supplier who your visitors are.</p>
`,
      tip: 'Look at the supplier\'s fault page before you look at the start page. A company that writes honestly about its faults will also tell you when something\'s wrong.'
    }
  ],
  exercises: [
    {
      id: 'payments-messages-maps-1',
      title: 'Good sign or bad sign?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'A page with all faults of the last twelve months', bucket: 'Good', why: 'Honest, and helpful at night.' },
      { text: '"Please call us for a price"', bucket: 'Bad', why: 'For a small clinic, it means: too expensive.' },
      { text: 'A test system that works five minutes after signing up', bucket: 'Good', why: 'They think of developers.' },
      { text: 'You can\'t find out how to get your data out', bucket: 'Bad', why: 'Then you can\'t.' },
      { text: 'Old versions of the API go on working for at least two years', bucket: 'Good', why: 'Your app stays in pockets for years.' },
      { text: 'The last entry in the documentation is four years old', bucket: 'Bad', why: 'Is anybody still there?' }
    ]
    },
    {
      id: 'payments-messages-maps-2',
      title: '40 places',
      instructions: `<p>The email service gets four times as expensive. In the code, it's called in 40 places. What would have helped?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One module of our own with sendMessage. Then there would be one place', why: 'Changing it would take a day.' },
      { text: 'Not sending any emails', why: 'Then nobody comes on Tuesday.' },
      { text: 'Two email services from the start', why: 'Then there would be 80 places.' },
      { text: 'A better contract', why: 'It wouldn\'t have lasted for ever either.' }
    ],
      answer: 0,
      explain: 'The service isn\'t the problem. The 40 places are.'
    }
  ],
  quiz: [
    { q: 'Which page of a supplier do you look at first?', options: ['The page with their customers', 'The page with their faults', 'The blog'], answer: 1, explain: 'Everybody has faults. What counts is whether they say so.' },
    { q: 'What is a sandbox?', options: ['A test system in which no real money flows and no real messages are sent', 'A place for children', 'The cheapest price'], answer: 0, explain: 'Without one, you can\'t test properly.' },
    { q: 'How do you stay free to change the supplier?', options: ['With a long contract', 'With two suppliers for everything', 'With one small module of your own in front of it'], answer: 2, explain: 'One place instead of 40.' }
  ],
  project:
  {
    id: 'payments-messages-maps-p',
    title: 'Ten questions, one supplier',
    instructions: `<p>Choose a real supplier for payments, email or text messages. Answer the ten questions from their web page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who, and what for?', placeholder: '...', rows: 4 }, { label: '2. Which questions could you answer in 20 minutes? What did you find?', placeholder: '...', rows: 4 }, { label: '3. Which ones not?', placeholder: '...', rows: 4 }, { label: '4. What would it cost you, worked out with your numbers?', placeholder: '...', rows: 4 }, { label: '5. Your verdict', placeholder: '...', rows: 4 }],
    checklist: ['I worked with my own amounts', 'I looked at the fault page', 'The open questions are there'],
    model: `<p><b>Who:</b> an email service for 300 messages a month.</p>
<p><b>Found:</b> price: free up to 3,000 a month. Fault page: yes, five small ones. Test: a mode that sends nothing. Data: EU can be chosen. API: old versions 18 months.</p>
<p><b>Not found:</b> what happens if a message arrives twice. How to get out the list of addresses that didn't work.</p>
<p><b>Costs:</b> $0, at ten times as much still $0.</p>
<p><b>Verdict:</b> good for us. Ask about the open two before we begin.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
