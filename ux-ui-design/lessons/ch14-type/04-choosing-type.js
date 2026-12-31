window.LESSONS.push({
  id: 'choosing-type',
  title: 'Choosing typefaces',
  summary: 'Character, languages, numbers, licence.',
  sections: [
    {
      heading: 'It isn\'t a matter of taste (alone)',
      html: `
<p>Priya has fallen in love with a typeface: elegant, thin, French. On the poster, it looks wonderful. Then Sophea opens the app in Khmer, and instead of letters there are little boxes. In the timetable, the times are crooked below each other. And the licence costs $4,000 a year.</p>
<p>Before you fall in love, check <b>five questions</b>:</p>
<ol><li><b>Is it readable</b> in the smallest size on the worst device? (Il1 O0)</li><li><b>Does it have all the characters?</b> Languages, currencies, accents: "Søren", "€", "ខ្មែរ".</li><li><b>How are the numerals?</b> For timetables you need <b>tabular figures</b>: all equally wide.</li><li><b>Which weights are there?</b> At least regular and bold, better as a variable font.</li><li><b>What does the licence allow?</b> Web, app, how many visitors, for how long?</li></ol>
<p>Only after that comes: <b>does its character fit?</b></p>
`
    },
    {
      heading: 'Why not simply the one that\'s there?',
      html: `
<p>Every device brings a well-made <b>system typeface</b> along: San Francisco on Apple, Roboto on Android, Segoe UI on Windows. In CSS, you get it with <code>font-family: system-ui</code>. It loads in zero seconds, knows many languages and feels at home.</p>
<p>For the <b>body text</b> of an app, that's often the best choice. A typeface of your own is worthwhile for the character: in the headings, the logo, on the signs.</p>
`
    },
    {
      heading: 'Free and paid ones',
      html: `
<p>Many good typefaces have an <b>open licence</b> (the SIL Open Font License), for example those on Google Fonts: they may be used free of charge, commercially too, and you may keep them on your own server. With bought ones, the licence says what's allowed. "Found on the internet" isn't a licence.</p>
`,
      tip: 'Put the typeface to the test with your difficult data from Chapter 10, not with the maker\'s pretty sample.'
    }
  ],
  exercises: [
    {
      id: 'choosing-type-1',
      title: 'Which question did they forget?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['All characters', 'Numerals', 'Licence', 'Readability'],
      items: [
      { text: 'In the Khmer version there are little boxes', bucket: 'All characters', why: 'The typeface doesn\'t know the script.' },
      { text: 'The times in the table are crooked', bucket: 'Numerals', why: 'No tabular figures.' },
      { text: 'After a year, a bill arrives because the site has a lot of visitors', bucket: 'Licence', why: 'Check the number of page views allowed.' },
      { text: 'Passengers type l instead of 1', bucket: 'Readability', why: 'Lookalikes.' },
      { text: 'The logo typeface was "somewhere on the hard drive"', bucket: 'Licence', why: 'Nobody knows where it came from.' },
      { text: '"€" looks quite different from the "12" beside it', bucket: 'All characters', why: 'The character\'s missing and gets replaced.' }
    ]
    },
    {
      id: 'choosing-type-2',
      title: 'A typeface for the timetable',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The system typeface with tabular figures switched on', why: 'Fast, readable, every language, straight columns.' },
      { text: 'A handwriting typeface, because ferries are romantic', why: '21:17 and 21:11 then look the same.' },
      { text: 'The elegant thin one from the poster', why: 'It vanishes in the sun.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What are tabular figures?', options: ['Numerals written in a table', 'Numerals that are all equally wide', 'Numerals that are somewhat smaller than the capital letters around them'], answer: 1, explain: 'Then times stand straight under each other.' },
    { q: 'In Khmer, little boxes appear. Why?', options: ['The internet connection is too slow', 'The device is broken or too old for the page', 'The typeface doesn\'t contain these characters'], answer: 2, explain: 'Check languages before choosing.' },
    { q: 'What speaks for the system typeface in body text?', options: ['It\'s there at once and knows many languages', 'It costs less than others', 'It looks exactly the same on all devices from all manufacturers'], answer: 0, explain: 'It looks different on each, but at home everywhere.' }
  ],
  project:
  {
    id: 'choosing-type-p',
    title: 'A typeface under examination',
    instructions: `<p>Choose a typeface for your project and check it with the five questions.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which typeface? Where\'s it from?', placeholder: '...', rows: 4 }, { label: 'Il1 O0 in size 14: can it be told apart?', placeholder: '...', rows: 4 }, { label: 'Characters: which languages and signs do you need? Are they there?', placeholder: '...', rows: 4 }, { label: 'Numerals and weights', placeholder: '...', rows: 4 }, { label: 'Licence: what does it say, and where?', placeholder: '...', rows: 4 }, { label: 'Does its character fit? In three words', placeholder: '...', rows: 4 }],
    checklist: ['I read the licence and didn\'t guess'],
    model: `<p><b>Atkinson Hyperlegible,</b> from the Braille Institute, on Google Fonts. Drawn for people with low vision.</p>
<p><b>Il1 O0:</b> yes, all different. The zero has a stroke.</p>
<p><b>Characters:</b> English and Vietnamese. Vietnamese: only partly in the first version, there's a newer one. <b>Numerals:</b> fine. <b>Weights:</b> regular and bold are enough.</p>
<p><b>Licence:</b> SIL Open Font License, free, also for printing.</p>
<p><b>Character:</b> friendly, clear, a bit unusual.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
