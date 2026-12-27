window.LESSONS.push({
  id: 'agile-myths',
  title: 'Myths',
  summary: '"No plan", "no documents", "always faster".',
  sections: [
    {
      heading: 'What people say',
      html: `
<p>"We're agile, we don't write anything down." "With agile, everything's twice as fast." "Agile only works for software." Such sentences have done more harm than any waterfall. Some are wrong, some are true under conditions, and a few are true.</p>
`
    },
    {
      heading: 'The five most stubborn ones',
      html: `
<div class="tbl"><table><tr><th>Myth</th><th>In fact</th></tr><tr><td><b>"Agile means no plan"</b></td><td>Agile teams plan constantly: each day, each sprint, each release. Only not everything in detail and for two years.</td></tr><tr><td><b>"No documentation"</b></td><td>Enough of it. What a new colleague needs in half a year is written down. What only fills folders isn't.</td></tr><tr><td><b>"Agile is faster"</b></td><td>Not at typing. It's faster at finding out what's wrong, and at delivering a <i>first</i> usable part.</td></tr><tr><td><b>"No deadlines"</b></td><td>On the contrary: fixed dates suit it well. What moves is the scope (Lesson 19.4).</td></tr><tr><td><b>"Everybody does what they like"</b></td><td>The team decides <i>how</i>. <i>What</i> and <i>in which order</i> is decided by somebody with a name.</td></tr></table></div>
`
    },
    {
      heading: 'When agile isn\'t a good idea',
      html: `
<p>When everything is known and has been done many times. When changing is very expensive (the foundation). When nobody has the time to look at intermediate results. When a law demands the complete proof beforehand. And when the company punishes every mistake, because then nobody will show anything unfinished.</p>
<p>You can still take one or two habits from it anywhere: work visibly, talk often, look back regularly.</p>
`,
      tip: 'When somebody says "We\'re agile, so ...", ask: "What have you changed in the last month because you learned something?"'
    }
  ],
  exercises: [
    {
      id: 'agile-myths-1',
      title: '"We\'re agile now"',
      instructions: `<p>The department has put up a board, meets standing up every morning, and calls the project manager "Scrum Master". The scope for the next twelve months is fixed, and customers will see the result in December. Is that agile?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, everything\'s there.', why: 'The meetings are there.' },
      { text: 'No. The loop is twelve months long. Nobody can learn anything from customers before December.', why: 'This is called "agile in name only". Ask: what may still change?' },
      { text: 'It depends on the board.', why: 'It could also be a sheet of paper.' },
      { text: 'Only if they also have a Product Owner.', why: 'One more title doesn\'t make the loop shorter.' }
    ],
      answer: 1
    },
    {
      id: 'agile-myths-2',
      title: 'Agile, or only its clothes?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Agile', 'Only the clothes'],
      items: [
      { text: 'After the last review, two planned functions were dropped', bucket: 'Agile', why: '' },
      { text: 'A customer tried it out on Thursday', bucket: 'Agile', why: '' },
      { text: 'The team may say "We won\'t manage that" without being punished', bucket: 'Agile', why: '' },
      { text: 'We stand up in the meeting', bucket: 'Only the clothes', why: '' },
      { text: 'Our plan for 18 months is called a "backlog"', bucket: 'Only the clothes', why: '' },
      { text: 'The boss decides in the daily who does what', bucket: 'Only the clothes', why: '' }
    ]
    }
  ],
  quiz: [
    { q: '"Agile teams don\'t plan." Is that right?', options: ['Yes', 'No, they plan often and in small steps', 'Only in Scrum', 'Only at the beginning'], answer: 1, explain: 'Daily, for each sprint, for each release.' },
    { q: 'What is agile really faster at?', options: ['Typing', 'Everything', 'Delivering a first usable part and noticing mistakes', 'Writing reports'], answer: 2, explain: 'The whole thing isn\'t necessarily finished sooner.' },
    { q: 'When is agile work a bad choice?', options: ['When there is a fixed date', 'When there are more than five people', 'When everything is known, changing is very expensive, and nobody can look at intermediate results', 'When it isn\'t about software'], answer: 2, explain: 'A foundation doesn\'t get better through iterations.' }
  ],
  project:
  {
    id: 'agile-myths-p',
    title: 'Two sentences back',
    instructions: `<p>Collect three sentences about agile that you've heard (or that you believed yourself).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The sentence, and who says it', placeholder: '...', rows: 4 }, { label: '2. What\'s true about it?', placeholder: '...', rows: 4 }, { label: '3. What would you answer, in one friendly sentence?', placeholder: '...', rows: 4 }, { label: '4. One agile habit that you could use without calling it that', placeholder: '...', rows: 4 }],
    checklist: ['I looked for what is true in each of them', 'My answers don\'t lecture anybody', 'I can begin with the habit tomorrow'],
    model: `<p><b>"Agile? That's when nobody has a plan."</b> (my uncle, engineer). True: some say so when they don't have one. My answer: "Whoever plans every two weeks plans 26 times a year. How often do you?"</p>
<p><b>"With us that's impossible, we have laws."</b> (a hospital). True: some things have to be proved. Answer: "Which part of it could be tried out in one ward first?"</p>
<p><b>"It's faster."</b> (an adviser). Answer: "Faster at what?"</p>
<p><b>Habit:</b> On Fridays, we show each other what's finished. Five minutes, no slides.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
