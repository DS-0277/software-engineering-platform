window.LESSONS.push({
  id: 'error-messages',
  title: 'Errors that help',
  summary: 'What happened, and what to do now.',
  sections: [
    {
      heading: '"Invalid input"',
      html: `
<p>Marek types "555 0142" into the phone field. "Invalid input." What's wrong with it? The space? The country code? Marek tries four times and gives up.</p>
<p>An error message is a moment in which somebody <b>needs help</b>. Many of them sound like a telling-off instead, and in a language that only Theo understands.</p>
`
    },
    {
      heading: 'Three parts, in this order',
      html: `
<ol><li><b>What happened,</b> in everyday words, without blame.</li><li><b>What to do now,</b> concretely.</li><li><b>How, if that doesn't work:</b> another way or a person.</li></ol>
<p>> The card number needs 16 digits. Yours has 15. <b>Please check it once more.</b></p>
<p>What doesn't belong in it: "error", "invalid", "illegal", codes on their own, exclamation marks, jokes. The code may stand at the bottom, small, for Theo: "If you call us, give the number 4417".</p>
`
    },
    {
      heading: 'The place and the moment',
      html: `
<ul><li><b>Beside the mistake,</b> not only at the top of the page. Right under the field.</li><li><b>After leaving the field,</b> not while typing. "Too short!" after the first letter is rude.</li><li><b>Don't delete anything.</b> What was right stays there.</li><li><b>Not only red.</b> An icon and words too, for people who can't distinguish colours.</li><li><b>With several mistakes:</b> at the top "2 things are still missing", with links to them.</li></ul>
`
    },
    {
      heading: 'The best message is none',
      html: `
<p>Before you write a message, ask: can we <b>prevent</b> the mistake or <b>put it right ourselves</b>?</p>
<ul><li>"555 0142", "5550142", "(555) 0142": accept all of them and tidy up yourself.</li><li>Days without ferries: can't be chosen.</li><li>"gmial.com": "Did you mean gmail.com?"</li></ul>
`,
      tip: 'Ask Theo for a list of all error messages in the app. At Lantern Ferries there are 74. Eleven of them say "Unknown error".'
    }
  ],
  exercises: [
    {
      id: 'error-messages-1',
      title: 'Two fields, two errors',
      instructions: `<p>Rewrite the messages, so that people know what to do. The card number has 15 of 16 digits. The phone number has a space in it, and that ought not to be a mistake at all.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Payment"
  t text "Payment" size=22 weight=700
  card field "Card number" value="4000 1234 5678 901" error="Invalid input!"
  tel field "Phone" value="555 0142" error="Illegal character at position 4"
  sum text "ERROR: form contains errors" size=16 color=red
  ok button "Pay $12" kind=main w=fill`,
      can: { card: ['error', 'hint'], tel: ['error', 'hint'], sum: ['text'] }, remove: true,
      goals: [
      { t: 'The card message says how many digits are missing', f: function (s, h) { return (/16|one digit|1 digit|missing/i.test(h.p('card', 'error') || '')); } },
      { t: 'It doesn\'t blame anybody', f: function (s, h) { return (!/invalid|error|illegal|wrong/i.test((h.p('card', 'error') || '') + (h.has('sum') ? h.text('sum') : ''))); } },
      { t: 'The space in the phone number is no longer a mistake', f: function (s, h) { return (!h.p('tel', 'error')); } },
      { t: 'The summary at the top or bottom says how many things are missing, or it\'s gone', f: function (s, h) { return (!h.has('sum') || /one|1/i.test(h.text('sum'))); } }
    ],
      hint: 'Empty the error of the phone field. Put into words what\'s missing on the card.',
      solution: `card error="One digit is missing. The number has 16."
tel.error -
sum "One thing is still missing"`
    },
    {
      id: 'error-messages-2',
      title: 'What does the message do wrong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['It blames', 'It doesn\'t help on', 'It speaks computer'],
      items: [
      { text: '"You have entered an incorrect number"', bucket: 'It blames', why: 'Better: "This number has 15 digits, 16 are needed."' },
      { text: '"Payment failed."', bucket: 'It doesn\'t help on', why: 'And now?' },
      { text: '"Timeout exception in module PAY"', bucket: 'It speaks computer', why: 'For Theo\'s log.' },
      { text: '"Illegal characters!"', bucket: 'It blames', why: 'As if somebody had committed a crime.' },
      { text: '"Something went wrong"', bucket: 'It doesn\'t help on', why: 'What, and how do I go on?' },
      { text: '"Null value not permitted"', bucket: 'It speaks computer', why: 'Meant is: "Please enter your name."' }
    ]
    },
    {
      id: 'error-messages-3',
      title: 'When does the message appear?',
      instructions: `<p>Henrik types an email address, slowly, letter by letter.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'After every letter', why: '"Invalid address" while Henrik is still typing.' },
      { text: 'After Henrik leaves the field, and it disappears as soon as it\'s right', why: 'Quiet while typing, quick when repaired.' },
      { text: 'Only after "Send"', why: 'Then Henrik has to scroll up and search.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which three parts does a good error message have?', options: ['What happened, what to do now, another way', 'Sorry, error code, telephone number', 'Greeting, a detailed explanation of the technical cause, farewell'], answer: 0, explain: 'In everyday words and without blame.' },
    { q: '"555 0142" is rejected because of a space. What\'s the best solution?', options: ['A better message', 'A note above the field on how phone numbers must be written', 'Accept it and tidy it up yourself'], answer: 2, explain: 'The best error message is none.' },
    { q: 'Where does the message stand?', options: ['In a window in the middle of the screen', 'Right beside the field it\'s about', 'At the top of the page, since people begin reading at the top anyway'], answer: 1, explain: 'And if there are several, an overview as well.' }
  ],
  project:
  {
    id: 'error-messages-p',
    title: 'Your own clinic',
    instructions: `<p>Collect three real error messages (cause them on purpose) and cure them.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three messages word for word, and where', placeholder: '...', rows: 4 }, { label: 'What do they do wrong?', placeholder: '...', rows: 4 }, { label: 'Your versions in three parts', placeholder: '...', rows: 4 }, { label: 'Which of them could be prevented altogether, and how?', placeholder: '...', rows: 4 }],
    checklist: ['No version contains "invalid" or "error"', 'Each one says what to do now'],
    model: `<p><b>1.</b> "Unknown error (−1)" on the scanner. Now: "The scanner can't find the phone. Switch it off and on again. If that doesn't help, use the cable."</p>
<p><b>2.</b> "Username already exists." Now: "Somebody already has this name. How about sam.k or sam27?"</p>
<p><b>3.</b> "File too large." Now: "The picture has 12 MB, we can take 5. We can make it smaller for you: Shrink it."</p>
<p><b>Preventable:</b> the third. The website could shrink it without a word.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
