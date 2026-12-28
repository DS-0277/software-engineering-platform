window.LESSONS.push({
  id: 'proven-or-new',
  title: 'Proven or new',
  summary: 'Age, community, and how much novelty to accept.',
  sections: [
    {
      heading: 'Boring is a compliment',
      html: `
<p>A technology that has been used for fifteen years is called "boring". What it means: its mistakes are known. For every error message, somebody has already written the answer. It'll probably still be here in ten years.</p>
<p>New technology has the opposite: unknown mistakes. Not worse, just <b>not found yet</b>. And you'll be the one who finds them.</p>
`
    },
    {
      heading: 'Three coins',
      html: `
<p>The engineer Dan McKinley suggests a simple picture: every company has about <b>three coins for new things</b>. Whoever uses something unproven pays with one. When they're gone, everything else has to be boring.</p>
<p>So where do you spend them? <b>On what makes your product special.</b> For Plant Clinic that could be sending photos from the garden without a signal. Not on the database. Nobody chooses a plant doctor because of the database.</p>
`
    },
    {
      heading: 'Is it alive?',
      html: `
<p>Before you build on something, look at it for ten minutes:</p>
<ul><li>When was the last release? Are there regular ones?</li><li>Are questions and faults answered?</li><li>How many people look after it? One, or many? Paid by whom?</li><li>Does it have version 1.0 behind it? How often does an update break something?</li><li>Who uses it for something serious?</li></ul>
<p>Stars on GitHub tell you how many people found it interesting. They don't tell you how many live with it.</p>
`,
      tip: 'Search for the name together with "migrate from". You\'ll read why others left. That\'s more honest than the start page.'
    }
  ],
  exercises: [
    {
      id: 'proven-or-new-1',
      title: 'Two packages for dates',
      instructions: `<p>Package A: 48,000 stars, last release two years ago, 900 open faults, one person. Package B: 6,000 stars, a release every month, faults answered within days, a team of eight. Which one?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both, to be safe', why: 'Then you have two things to look after.' },
      { text: 'A, because of the stars', why: 'They\'re from better days.' },
      { text: 'B, because somebody looks after it', why: 'For something that you\'ll use for years, that counts.' },
      { text: 'Neither, write it yourself', why: 'Dates are full of traps. You\'d find each of them again.' }
    ],
      answer: 2,
      explain: 'Look at the last twelve months, not at the total.'
    },
    {
      id: 'proven-or-new-2',
      title: 'Good sign or warning?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good sign', 'Warning'],
      items: [
      { text: 'A clear list of what changed in every version', bucket: 'Good sign', why: 'Somebody thinks of the users.' },
      { text: 'Support for each version is promised until a certain date', bucket: 'Good sign', why: 'You can plan.' },
      { text: 'The last six releases each broke something', bucket: 'Warning', why: 'You\'ll pay for it every time.' },
      { text: 'One person looks after it in the evenings', bucket: 'Warning', why: 'Admirable, and risky for you.' },
      { text: 'Several companies pay people to work on it', bucket: 'Good sign', why: 'It doesn\'t depend on one.' },
      { text: 'The start page only shows speed records', bucket: 'Warning', why: 'And what about the rest?' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "boring technology" mean?', options: ['It isn\'t fun', 'Its mistakes are known, and answers exist', 'It\'s no longer developed'], answer: 1, explain: 'A compliment, when others have to rely on it.' },
    { q: 'Where should you spend your few coins for new things?', options: ['On the database', 'Everywhere a bit', 'On what makes the product special'], answer: 2, explain: 'Everything around it may be boring.' },
    { q: 'What do many GitHub stars tell you?', options: ['That many people found it interesting at some time', 'That it\'s safe', 'That it\'s still looked after'], answer: 0, explain: 'Look at the last twelve months instead.' }
  ],
  project:
  {
    id: 'proven-or-new-p',
    title: 'Ten minutes with one candidate',
    instructions: `<p>Choose a tool or package that you've heard of. Look at it for ten minutes with the five questions.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which one, and for what would you use it?', placeholder: '...', rows: 4 }, { label: '2. Last release, number of people, how faults are answered', placeholder: '...', rows: 4 }, { label: '3. Why did others leave it?', placeholder: '...', rows: 4 }, { label: '4. Does it cost you a coin? Is it worth it at this place?', placeholder: '...', rows: 4 }],
    checklist: ['I looked it up, not guessed', 'I found a reason against it', 'I can say what would have to happen for me to change my mind'],
    model: `<p><b>Which:</b> a new database that promises to be ten times faster.</p>
<p><b>Found:</b> releases every two weeks, a company with 40 people, but version 0.8, and two updates needed new data files.</p>
<p><b>Others left</b> because backups were difficult.</p>
<p><b>A coin?</b> Yes. And not here: bookings don't need ten times the speed, they need to be there tomorrow. I'll look again when there's a version 1 and a plan for updates.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
