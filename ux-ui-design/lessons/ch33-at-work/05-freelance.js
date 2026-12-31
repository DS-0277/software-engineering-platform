window.LESSONS.push({
  id: 'freelance',
  title: 'Time, price and freelance work',
  summary: 'Estimates, rounds of changes, files.',
  sections: [
    {
      heading: '"Just a small logo"',
      html: `
<p>The café on Tern asks you: "Ines Moreau here. Can you make us a small page? Nothing big. What does it cost?" You say "$500", because it sounds nice. After the seventh round of changes, you're earning $4 an hour, and Ines is disappointed as well, because the photos are missing. <b>Nobody was mean. Nobody had written anything down.</b></p>
`
    },
    {
      heading: 'Estimating time',
      html: `
<ol><li><b>Break it down</b> until every piece takes at most a day.</li><li><b>Three numbers per piece:</b> if everything goes well, normally, if it goes badly. Take (good + 4 × normal + bad) : 6.</li><li><b>Everything around it:</b> talks, emails, corrections, exporting. Usually another 30 to 50%.</li><li><b>Compare with last time.</b> That's why you should write down your hours from the first project on.</li></ol>
`
    },
    {
      heading: 'From time to price',
      html: `
<p>Calculate your hourly rate <b>from your life</b>, not from your stomach: what do you need in a year, plus tax, insurance, computer, holidays, illness? Divide by the hours that you can really <b>sell</b>. Of about 1,800 working hours, that's often only 1,000: the rest goes into offers, bookkeeping and learning.</p>
<p>Then three ways to charge:</p>
<ul><li><b>By the hour:</b> fair with an unclear task. The customer bears the risk.</li><li><b>Fixed price:</b> good with a clear task. You bear the risk, so with exact limits.</li><li><b>By value:</b> what's it worth to the customer? For later, with experience.</li></ul>
`
    },
    {
      heading: 'What always goes in',
      html: `
<p>Goal · what's included <b>and what isn't</b> · number of rounds of changes · what the customer delivers, and by when · dates · price and instalments · who gets which rights and files · what happens if it's stopped. (Contracts, NDAs and offers in detail: course <b>SDLC</b>, Chapter 7. And have your first contract checked locally; this isn't legal advice.)</p>
`,
      tip: '"Could you just quickly ..." has a friendly answer: "Gladly. That\'s outside our agreement, it takes about two hours. Shall I do it?" Half of these wishes then resolve themselves.'
    }
  ],
  exercises: [
    {
      id: 'freelance-1',
      title: 'Work out an offer',
      instructions: `<p>Estimate the hours for the café with three numbers, then work out the price.</p>`,
      kind: 'sheet',
      sheet: `# Offer
Part | Good | Normal | Bad | Expected
Talk and goal | 1 | 2 | 3 |
Sketches | 2 | 4 | 6 |
Design | 6 | 8 | 16 |
Building | 6 | 10 | 14 |
Sum | | | |
Around it, 30% | | | |
Price at $55 | | | |`,
      goals: [
      { t: 'Expected for "Talk": (good + 4 × normal + bad) : 6', f: function (s, h) { return (+h.v('E2') === 2); } },
      { t: 'All four parts', f: function (s, h) { return (+h.v('E3') === 4 && +h.v('E4') === 9 && +h.v('E5') === 10); } },
      { t: 'Sum, and 30% for everything around it', f: function (s, h) { return (+h.v('E6') === 25 && Math.abs(+h.v('E7') - 7.5) < 0.001); } },
      { t: 'The price: (sum + around it) × 55', f: function (s, h) { return (Math.abs(+h.v('E8') - 1787.5) < 0.01); } }
    ],
      hint: 'E2: <code>=(B2+4*C2+D2)/6</code>, E6: <code>=SUM(E2:E5)</code>, E7: <code>=E6*0.3</code>, E8: <code>=(E6+E7)*55</code>.',
      solution: `E2: =(B2+4*C2+D2)/6
fill E2 to E3:E5
E6: =SUM(E2:E5)
E7: =E6*0.3
E8: =(E6+E7)*55`
    },
    {
      id: 'freelance-2',
      title: 'Ines says: "Too expensive. Can you do it for half?"',
      instructions: `<p>You've calculated $1,900. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then not."', why: 'Possible. But ask first what\'s most important.' },
      { text: '"OK, for you."', why: 'Then the price was made up, or you\'re giving away a week.' },
      { text: '"For 950, I can do one page with times and menu, without a drawing and with one round. Would that be enough?"', why: 'Less money, less work.' }
    ],
      answer: 2
    },
    {
      id: 'freelance-3',
      title: 'Included or extra? (According to the offer "After")',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Included', 'Extra'],
      items: [
      { text: 'The second round of changes', bucket: 'Included', why: 'Two are agreed.' },
      { text: 'A Khmer version', bucket: 'Extra', why: 'Translation isn\'t included.' },
      { text: 'The page works on the phone', bucket: 'Included', why: 'It says so.' },
      { text: '"Could you also do our flyers?"', bucket: 'Extra', why: 'A new project.' },
      { text: 'The fifth round of changes', bucket: 'Extra', why: 'More than two.' },
      { text: 'The Figma file at the end', bucket: 'Included', why: 'It says so.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s most often missing in the first offers of beginners?', options: ['A beautiful cover sheet', 'What\'s not included, and how many rounds of changes there are', 'A list of all of the programs with which the drafts and the final files will be made'], answer: 1, explain: 'Otherwise "everything" is included.' },
    { q: 'How do you react to "Could you just quickly ..."?', options: ['Friendly, with the time it takes, and ask whether you should do it', 'Do it at once without a word', 'Pretend that you never got the message, and hope that the customer forgets about it'], answer: 0, explain: 'Half of the wishes then resolve themselves.' },
    { q: 'You can sell about 1,000 of 1,800 hours. What does that mean for the price?', options: ['You have to work faster', 'Nothing, since your customers pay for the other 800 hours as well without noticing it', 'The hourly rate has to pay for the other 800 as well'], answer: 2, explain: 'Offers, bookkeeping, learning, illness.' }
  ],
  project:
  {
    id: 'freelance-p',
    title: 'Your first offer',
    instructions: `<p>Write an offer for a small real or invented job.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Goal in one sentence, from the customer\'s point of view', placeholder: '...', rows: 4 }, { label: 'Included, and not included', placeholder: '...', rows: 4 }, { label: 'What does the customer deliver, by when?', placeholder: '...', rows: 4 }, { label: 'Hours, estimated and with a supplement, and the price', placeholder: '...', rows: 4 }, { label: 'Rounds, rights, files, what if it\'s stopped?', placeholder: '...', rows: 4 }],
    checklist: ['A stranger could tell from it when I\'m finished'],
    model: `<p><b>For the kiosk at the pier. Goal:</b> passengers see from the pier what's available and what it costs.</p>
<p><b>Included:</b> one price board (A1), one round for the prices, print file. <b>Not:</b> printing, photos.</p>
<p><b>From the kiosk by Monday:</b> list with prices.</p>
<p><b>Hours:</b> 1 + 3 + 1, plus 30% = 6.5, at $40: $260.</p>
<p><b>Stopped:</b> what's been worked so far gets paid.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
