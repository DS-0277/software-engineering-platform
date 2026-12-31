window.LESSONS.push({
  id: 'smart-defaults',
  title: 'Good starting values',
  summary: 'Defaults that help most people.',
  sections: [
    {
      heading: 'The most powerful decision nobody notices',
      html: `
<p>A <b>default</b> is what's set if nobody does anything. Most people leave it. Not out of laziness but because they assume that somebody has thought about it.</p>
<p>That makes defaults the strongest tool you have: a good starting value <b>answers a question</b> without asking it.</p>
<ul><li>Date: <b>today</b>.</li><li>From: <b>Saltmere</b>, if the phone's in Saltmere. (Ask for permission to use the location, or take the last journey.)</li><li>Number: <b>one adult</b>.</li><li>Next sailing: <b>the next one with places</b>.</li></ul>
`
    },
    {
      heading: 'When you shouldn\'t preset anything',
      html: `
<ol><li><b>If it's expensive or dangerous.</b> Always have people confirm the payment.</li><li><b>If you're guessing.</b> A wrong preset date is worse than an empty field, because people overlook it. "Is the last journey really the likeliest?" Look at the data.</li><li><b>If it's about consent or personal things.</b> Title, nationality, newsletter: no assumption.</li><li><b>If it only serves the company.</b> Insurance ticked beforehand is a <b>dark pattern</b>. More about that in Chapter 25.</li></ol>
<p>The test: would the person <b>thank</b> you if they knew about it?</p>
`
    },
    {
      heading: 'Make it visible',
      html: `
<p>A default must be <b>seen</b> and <b>easy to change</b>. "From Saltmere to Alder, today, 1 adult. <i>Change</i>" is one line that answers four questions and can be corrected at any time.</p>
`,
      tip: 'In figures, look at how often each default gets changed. Over half? Then it\'s the wrong one.'
    }
  ],
  exercises: [
    {
      id: 'smart-defaults-1',
      title: 'Set the defaults for Leila',
      instructions: `<p>Fill in what the app can know. Leave open what only Leila may decide.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Buy a ticket"
  t text "Your ferry" size=24 weight=700
  from field "From" value="" hint="Please choose"
  to field "To" value="" hint="Please choose"
  day field "Day" value="" hint="DD/MM/YYYY"
  who field "Passengers" value="" hint="Number"
  news check "Send me offers by email" kind=box on=yes
  buy button "Pay $12" kind=main w=fill`,
      can: { from: ['value', 'hint'], to: ['value', 'hint'], day: ['value', 'hint'], who: ['value', 'hint'], news: ['on'], buy: ['text'] },
      goals: [
      { t: 'From the hospital\'s town to Leila\'s island', f: function (s, h) { return (/saltmere/i.test(h.p('from', 'value')) && /alder/i.test(h.p('to', 'value'))); } },
      { t: 'Today is filled in as a word', f: function (s, h) { return (/today/i.test(h.p('day', 'value'))); } },
      { t: 'One adult', f: function (s, h) { return (/1|one/i.test(h.p('who', 'value')) && /adult/i.test(h.p('who', 'value'))); } },
      { t: 'The advertising isn\'t ticked', f: function (s, h) { return (!h.p('news', 'on') || h.p('news', 'on') === 'no'); } },
      { t: 'The button still says what it costs', f: function (s, h) { return (/12/.test(h.text('buy'))); }, keep: true }
    ],
      hint: 'Leila works in Saltmere and lives on Alder.',
      solution: `from value="Saltmere"
to value="Alder"
day value="Today"
who value="1 adult"
news on=no`
    },
    {
      id: 'smart-defaults-2',
      title: 'Set it or leave it open?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Set it', 'Leave it open'],
      items: [
      { text: 'The date is today', bucket: 'Set it', why: 'Right for 81 of 100.' },
      { text: '"I accept the conditions"', bucket: 'Leave it open', why: 'Consent has to be given actively.' },
      { text: 'The country code of the country you\'re in', bucket: 'Set it', why: 'Almost always right, easy to change.' },
      { text: 'Title (Mr, Mrs ...)', bucket: 'Leave it open', why: 'A wrong guess is hurtful. Best not to ask at all.' },
      { text: 'Large letters, if the phone is set to them', bucket: 'Set it', why: 'The person has already said so.' },
      { text: 'Donation of $2 to the lifeboat', bucket: 'Leave it open', why: 'A good cause doesn\'t make a trick any better.' }
    ]
    },
    {
      id: 'smart-defaults-3',
      title: 'Return journey ticked beforehand?',
      instructions: `<p>62 of 100 day trippers buy a return ticket. Should "Return" be preset?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, never set anything', why: '62 people have to click each time.' },
      { text: 'Yes for day trippers on their first visit, no for those who last bought a single, and always with the price visible', why: 'The right default depends on the person.' },
      { text: 'Yes, for everybody', why: 'Leila goes home, and needs only a single.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why are defaults so powerful?', options: ['Because they can\'t be changed', 'Because most people leave them as they are', 'Because the law requires that they be shown first in every form'], answer: 1, explain: 'That makes them a responsibility.' },
    { q: 'When is an empty field better than a default?', options: ['When you\'d only be guessing', 'When there\'s still room on the screen', 'Always, since people like to decide everything for themselves'], answer: 0, explain: 'A wrong value is easily overlooked.' },
    { q: 'How can you tell that a default is wrong?', options: ['Nobody mentions it', 'The managing director would have chosen a different one', 'More than half the people change it'], answer: 2, explain: 'The data show it.' }
  ],
  project:
  {
    id: 'smart-defaults-p',
    title: 'Hunt for defaults',
    instructions: `<p>Find five defaults: in an app, a device, a form, at home.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five defaults and where you found them', placeholder: '...', rows: 4 }, { label: 'Whom does each one help?', placeholder: '...', rows: 4 }, { label: 'Which one did you always change? What does that tell you?', placeholder: '...', rows: 4 }, { label: 'Which one helps only the company?', placeholder: '...', rows: 4 }, { label: 'A better default for one of them', placeholder: '...', rows: 4 }],
    checklist: ['At least one isn\'t on a screen'],
    model: `<p><b>1.</b> Alarm clock: 7:00. Helps many. <b>2.</b> Tip on the card reader: 15% marked. Helps the café. <b>3.</b> Washing machine: 40 degrees, though 30 would do. <b>4.</b> Printer: single-sided. <b>5.</b> Newsletter tick in the shoe shop.</p>
<p><b>I always change:</b> the printer. If everybody does that, it's set wrongly.</p>
<p><b>Only the company:</b> 5, and half of 2.</p>
<p><b>Better:</b> the washing machine starts with the programme I last used.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
