window.LESSONS.push({
  id: 'make-or-buy',
  title: 'Make or buy',
  summary: 'Cost, control, skill and time.',
  sections: [
    {
      heading: 'Everything can be done by yourself. But should it?',
      html: `
<p>The app needs a payment page. Mina could build it: "Three weeks, I'd like that." Or you take a payment service for 2% of each payment. Or you hire an agency.</p>
<p>It's tempting to look only at the price. But four questions count:</p>
<ul><li><b>Cost:</b> What does it cost altogether, over years, with maintenance?</li><li><b>Skill:</b> Do we know how? If we make a mistake, how bad is it?</li><li><b>Control:</b> Is it something that makes <i>us</i> special? Or does everybody need the same?</li><li><b>Time:</b> What does Mina not do in these three weeks?</li></ul>
<p>A useful rule: <b>Build what makes you different. Buy what everybody needs.</b> Nobody comes to Fern & Field because of the payment page. But perhaps because of the plant list with the care tips.</p>
`
    },
    {
      heading: 'The forgotten costs of both sides',
      html: `
<p><b>Building it yourself:</b> repairs, updates, rules that change, and the day on which Mina leaves.</p>
<p><b>Buying:</b> choosing and negotiating, adapting to it, connecting it, checking the bills, and at some point <b>getting out again</b>.</p>
<p>Work out the point at which the two are equal (<b>break-even</b>). Below it one is cheaper, above it the other. And then ask how certain your number of customers is.</p>
`,
      tip: 'Ask of everything you want to build yourself: "Would we also be proud of it in three years, when it needs a repair on a Sunday?"'
    }
  ],
  exercises: [
    {
      id: 'make-or-buy-1',
      title: 'Make or buy?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Rather make', 'Rather buy'],
      items: [
      { text: 'The care tips for our 640 plants', bucket: 'Rather make', why: '' },
      { text: 'Advice for customers in the shop', bucket: 'Rather make', why: '' },
      { text: 'Card payments', bucket: 'Rather buy', why: '' },
      { text: 'The accounting program', bucket: 'Rather buy', why: '' },
      { text: 'Sending text messages', bucket: 'Rather buy', why: '' },
      { text: 'The way we pack fragile plants so that they arrive whole', bucket: 'Rather make', why: '' }
    ]
    },
    {
      id: 'make-or-buy-2',
      title: '"I\'d like that"',
      instructions: `<p>Mina would love to build the payment page: "I'd learn a lot." The bank points out that card data has strict rules. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No."', why: 'The right answer, badly packed.' },
      { text: '"Do it in your free time."', why: 'Then it\'s still on your website.' },
      { text: '"Of course, motivation is important."', why: 'It is. But a mistake here costs trust, and perhaps a lot of money.' },
      { text: '"For payments we take a service. But the care tips with photo recognition, nobody can sell us those. Would you like that?"', why: 'Her energy goes to where it makes a difference.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What do you rather build yourself?', options: ['Whatever is cheapest', 'What makes you different from others', 'What everybody needs', 'What\'s most fun'], answer: 1, explain: 'What everybody needs, somebody sells already.' },
    { q: 'What\'s forgotten most often when building it yourself?', options: ['The first idea', 'Maintenance, updates, and what happens when the person who built it leaves', 'The price of the computer', 'The name'], answer: 1, explain: 'The building is only the beginning.' },
    { q: 'What does break-even mean here?', options: ['No profit in the first year', 'The number at which both options cost the same', 'The end of the contract', 'The lowest price'], answer: 1, explain: 'On which side you\'ll be is an estimate. So ask how certain it is.' }
  ],
  project:
  {
    id: 'make-or-buy-p',
    title: 'Your make or buy',
    instructions: `<p>Choose something in your project (or life) that you could do yourself or buy.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does each option cost, one-time and running?', placeholder: '...', rows: 4 }, { label: '2. Skill: what happens if we do it badly?', placeholder: '...', rows: 4 }, { label: '3. Does it make us special?', placeholder: '...', rows: 4 }, { label: '4. What would be left undone in the meantime?', placeholder: '...', rows: 4 }, { label: '5. Your decision, and at which point would it turn?', placeholder: '...', rows: 4 }],
    checklist: ['My own time has a price', 'Getting out again is thought of', 'I know when I\'d decide differently'],
    model: `<p><b>Tax return:</b> myself or adviser?</p>
<p><b>Cost:</b> myself 12 hours and $30 for a program. Adviser $320 a year.</p>
<p><b>Skill:</b> badly done means: too much paid, nobody notices.</p>
<p><b>Special?</b> No.</p>
<p><b>Left undone:</b> two Sundays with the children.</p>
<p><b>Decision:</b> adviser this year, because of the sale of the flat. <b>Turns</b> when there's only my salary again: then the program is enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
