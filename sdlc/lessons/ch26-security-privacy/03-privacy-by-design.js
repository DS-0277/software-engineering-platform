window.LESSONS.push({
  id: 'privacy-by-design',
  title: 'Privacy by design',
  summary: 'Collect less, explain it honestly, delete it on time.',
  sections: [
    {
      heading: 'The safest drawer is an empty one',
      html: `
<p>The form for the first visit was supposed to have eleven fields: name, first name, birthday, address, telephone, "How did you hear about us?" ... Lena needs three things: a photo, a way to reach you, and what to call you.</p>
<p>What you don't have can't be stolen, doesn't have to be protected, shown, corrected or deleted. That's called <b>data minimisation</b>, and in Europe it's not a tip, it's the law (GDPR, Article 5). Article 25 demands <b>privacy by design and by default</b>: the most private setting is the one that's on from the beginning.</p>
`
    },
    {
      heading: 'For each thing you keep',
      html: `
<ul><li><b>What for?</b> One sentence that Mrs. Yilmaz understands</li><li><b>On what basis?</b> An agreement (the visit), a law (invoices), or <b>consent</b> (the newsletter)</li><li><b>How long?</b> Photos 12 months, invoices as long as the tax office wants</li><li><b>Who sees it?</b> Lena: photos. Paul: name and time. Omar: neither</li><li><b>Where is it?</b> Which countries, which companies?</li></ul>
<p><b>Consent</b> only counts if saying no is just as easy as saying yes, nothing's ticked beforehand, and it can be taken back later. "By using this page, you agree" isn't consent.</p>
`
    },
    {
      heading: 'The rights of people',
      html: `
<p>Mrs. Yilmaz may ask: What do you have about me? Correct it. Delete it. Give it to me as a file. Usually, you have one month for that. If you've thought of it while designing, it's a button. If not, Priya will search in seven places for two days.</p>
<p>Deleting is harder than it sounds: backups, logs, the statistics, the newsletter tool, Paul's desk, which is offline at the moment. So write down <b>all</b> the places where a name can turn up.</p>
<p>This isn't legal advice. For health data, children or many people at once, ask a lawyer or a data protection officer.</p>
`,
      tip: 'Look at your last ten logs in the live system. You\'ll be surprised how many email addresses are in there.'
    }
  ],
  exercises: [
    {
      id: 'privacy-by-design-1',
      title: 'Which basis fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Agreement', 'Law', 'Consent'],
      items: [
      { text: 'The telephone number, so that Paul can call if Lena\'s ill', bucket: 'Agreement', why: 'Without it, the visit wouldn\'t work' },
      { text: 'The invoice of a visit, for ten years in this country', bucket: 'Law', why: 'The tax office wants it' },
      { text: 'A letter with plant tips once a month', bucket: 'Consent', why: 'Has nothing to do with the visit' },
      { text: 'The photo of the fern', bucket: 'Agreement', why: 'It\'s what they sent it for' },
      { text: 'Show the photo on the shop\'s page as an example', bucket: 'Consent', why: 'Nobody expects that' },
      { text: 'Proof that a refund was paid', bucket: 'Law', why: 'Bookkeeping' }
    ]
    },
    {
      id: 'privacy-by-design-2',
      title: 'Omar would like to have the birthdays',
      instructions: `<p>"Then we can send everybody a cactus on their birthday!"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take the birthday from the payment service', why: 'They won\'t tell you, and rightly so.' },
      { text: 'Collect it now, decide later', why: '"Later" isn\'t a purpose.' },
      { text: 'Add the field and make it required', why: '60 people a week give you something that Lena doesn\'t need.' },
      { text: 'Ask what he really wants. A voucher after the fifth visit does the same, without any birthday', why: 'Often there\'s a way without new data.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What\'s the best protection for data?', options: ['A long password', 'Not collecting them in the first place', 'A locked cellar'], answer: 1, explain: 'An empty drawer can\'t be robbed.' },
    { q: 'When does consent count?', options: ['When it\'s in the small print', 'When the box was already ticked', 'When saying no is just as easy, and it can be taken back'], answer: 2, explain: 'Freely given, and for one clear purpose.' },
    { q: 'Why is deleting harder than it sounds?', options: ['Names are in backups, logs, other services and offline devices too', 'Because computers never forget', 'Because it costs $25'], answer: 0, explain: 'So write down the places beforehand.' }
  ],
  project:
  {
    id: 'privacy-by-design-p',
    title: 'Your data list',
    instructions: `<p>List what your product knows about people.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Each kind of data: what for, on what basis?', placeholder: '...', rows: 4 }, { label: '2. How long, and who deletes it?', placeholder: '...', rows: 4 }, { label: '3. All the places where a name can turn up, including logs and backups', placeholder: '...', rows: 4 }, { label: '4. What will you stop collecting this week?', placeholder: '...', rows: 4 }, { label: '5. Somebody writes: "Delete me." What happens, step by step?', placeholder: '...', rows: 4 }],
    checklist: ['Every field has a purpose in one sentence', 'At least one field is dropped', 'Deleting also reaches the backups, at some point'],
    model: `<p><b>Data:</b> name, telephone, loans. For: getting the tools back.</p>
<p><b>How long:</b> loans one year. Members until they leave, then 30 days. A small program on the first of the month.</p>
<p><b>Places:</b> the file, the copy, the printed list, the blue notebook!</p>
<p><b>Stop:</b> the address. Nobody's ever written a letter.</p>
<p><b>"Delete me":</b> check whether something's still out; delete from the file; cut out of the list; the copies are overwritten after four weeks. I'll tell the person that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
