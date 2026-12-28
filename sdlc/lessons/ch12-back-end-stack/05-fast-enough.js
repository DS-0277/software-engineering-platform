window.LESSONS.push({
  id: 'fast-enough',
  title: 'Is it fast enough?',
  summary: 'Reading benchmarks with care.',
  sections: [
    {
      heading: 'The race that nobody is running',
      html: `
<p>"X is 40 times as fast as Y!" There's a chart with it, and the bars are impressive. Ask three questions:</p>
<ol><li><b>What was measured?</b> Often it's "Hello" as an answer, without a database, without rights, without anything.</li><li><b>On what?</b> A machine with 56 cores, or your small server for $20?</li><li><b>How much do I need?</b> Plant Clinic: 60 visits and 300 photos a week. On a Monday morning perhaps <b>two requests a second</b>.</li></ol>
`
    },
    {
      heading: 'Where the time really goes',
      html: `
<p>A page takes 900 milliseconds. Before you change the language, look inside:</p>
<div class="tbl"><table><tr><th>Part</th><th>Time</th></tr><tr><td>The way to the phone and back</td><td>120 ms</td></tr><tr><td>Reading the photo at full size</td><td>610 ms</td></tr><tr><td>Four questions to the database, one without an index</td><td>155 ms</td></tr><tr><td>The program itself</td><td>15 ms</td></tr></table></div>
<p>A language ten times as fast would save 13 milliseconds. A smaller photo saves 550. <b>Measure first, then change.</b> And change only the largest bar.</p>
`
    },
    {
      heading: 'When speed does decide',
      html: `
<p>There are such cases: a game server, trading at the stock exchange, an advertising network, or simply <b>the bill</b>: whoever runs 400 servers saves a lot of money with a more frugal language. Then you measure with <b>your own task</b>, on <b>your own machine</b>, with <b>your own amount of data</b>.</p>
`,
      tip: 'Don\'t write "fast", write a goal: "95 of 100 answers within 300 milliseconds with 20 requests a second." If you\'ve reached it, stop.'
    }
  ],
  exercises: [
    {
      id: 'fast-enough-1',
      title: 'What helps first?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Something else', 'A faster language'],
      items: [
      { text: 'The page loads a photo of 4 MB', bucket: 'Something else', why: 'Make it smaller.' },
      { text: 'The list asks the database 200 times', bucket: 'Something else', why: 'Ask once.' },
      { text: '400 servers do nothing but calculate, all day long', bucket: 'A faster language', why: 'Here, each percent is money.' },
      { text: 'The customer lives far from the server', bucket: 'Something else', why: 'Bring a copy closer, or send less.' },
      { text: 'Each answer needs 2 seconds of pure calculation', bucket: 'A faster language', why: 'And look at the calculation itself, too.' },
      { text: 'One question to the database takes 3 seconds', bucket: 'Something else', why: 'An index is missing.' }
    ]
    },
    {
      id: 'fast-enough-2',
      title: 'The chart in the meeting',
      instructions: `<p>Somebody shows: "Our framework: 12,000 requests a second. The other one: 400,000!" What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, charts are always right.', why: 'This one is right and still doesn\'t matter.' },
      { text: '"When do we change?"', why: 'For two requests a second?' },
      { text: '"What was measured there, and how many do we need?"', why: 'Often that ends the discussion.' },
      { text: '"Is that true?"', why: 'Probably. It just isn\'t about us.' }
    ],
      answer: 2,
      explain: 'A number without a need is only a number.'
    }
  ],
  quiz: [
    { q: 'What do you ask first about a benchmark?', options: ['Who\'s the winner?', 'What was measured, and how much do I need?', 'How pretty is the chart?'], answer: 1, explain: '"Hello" isn\'t a booking system.' },
    { q: 'What is the N+1 problem?', options: ['One question for the list, and then one more for each entry', 'A mathematical riddle', 'A mistake in the network'], answer: 0, explain: 'Ask once for all of them.' },
    { q: 'A page takes 900 ms, of which the program itself takes 15. What do you do?', options: ['Choose a faster language', 'Buy a larger server', 'Look at the other 885'], answer: 2, explain: 'Always begin with the largest bar.' }
  ],
  project:
  {
    id: 'fast-enough-p',
    title: 'Find the largest bar',
    instructions: `<p>Measure a page: open it in the browser, then the developer tools (F12), then "Network".</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which page? How long until you see something?', placeholder: '...', rows: 4 }, { label: '2. The three largest pieces, with size and time', placeholder: '...', rows: 4 }, { label: '3. What would you change first? How much would it save?', placeholder: '...', rows: 4 }, { label: '4. A goal with a number for this page', placeholder: '...', rows: 4 }],
    checklist: ['I measured twice', 'I chose the largest bar, not the most interesting one', 'The goal can be checked'],
    model: `<p><b>Page:</b> the menu of our canteen. Something to see after 3.8 seconds.</p>
<p><b>Largest:</b> a background picture 5.1 MB, 2.6 s. Three fonts 700 KB, 0.4 s. A map that nobody looks at, 900 KB, 0.5 s.</p>
<p><b>First:</b> the picture at 1600 points wide as WebP, about 200 KB. Saves more than two seconds.</p>
<p><b>Goal:</b> the menu can be read within 1.5 seconds on a phone with 4G.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
