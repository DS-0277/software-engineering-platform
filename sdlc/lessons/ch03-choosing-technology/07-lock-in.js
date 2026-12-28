window.LESSONS.push({
  id: 'lock-in',
  title: 'Lock-in and ways out',
  summary: 'What is hard to change later, and when to accept it.',
  sections: [
    {
      heading: 'Doors that close',
      html: `
<p><b>Lock-in</b> means that leaving has become so expensive that you stay, although you'd like to go. The price goes up, the service gets worse, and you pay anyway.</p>
<p>Not every choice closes a door. Some doors stay open: the editor, the tool for drawing. Others are nearly walls: the database with ten years of data, the programming language, the sign-in with 40,000 accounts.</p>
`
    },
    {
      heading: 'One-way doors and two-way doors',
      html: `
<p>Jeff Bezos of Amazon described it as two kinds of doors:</p>
<ul><li><b>Two-way doors:</b> you go through, don't like it, and go back. Decide these quickly.</li><li><b>One-way doors:</b> behind you it's shut. Take time for these, ask others, try things out.</li></ul>
<p>The mistake that's made most often is using the same speed for both: three weeks of talking about a colour, and the database is chosen over lunch.</p>
`
    },
    {
      heading: 'Keeping a way out',
      html: `
<p>You can't avoid all lock-in, and you don't have to. Often a service gives you more than the way out would cost. But three habits keep doors open cheaply:</p>
<ol><li><b>Your data in a form that others can read.</b> Try it once: export everything and look inside.</li><li><b>A thin layer of your own</b> between your code and the service. "Send an email" appears in one place, not in eighty.</li><li><b>Standards where they exist:</b> SQL, containers, OpenID for sign-in, normal file formats.</li></ol>
<p>And then <b>don't overdo it.</b> Whoever builds everything twice, just in case, pays for a move that never happens.</p>
`,
      tip: 'For every one-way door write one sentence: "We\'d leave if ..., and the first step would be ..."'
    }
  ],
  exercises: [
    {
      id: 'lock-in-1',
      title: 'One way or two ways?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Two-way door', 'One-way door'],
      items: [
      { text: 'The tool for formatting code', bucket: 'Two-way door', why: 'Changed in an afternoon.' },
      { text: 'How customers are identified, once 40,000 accounts exist', bucket: 'One-way door', why: 'Every one would have to move.' },
      { text: 'The service that sends emails, behind a layer of our own', bucket: 'Two-way door', why: 'One place to change.' },
      { text: 'The language of the backend after three years', bucket: 'One-way door', why: 'Everything is written in it.' },
      { text: 'The colour of the buttons', bucket: 'Two-way door', why: 'One line, if the design is tidy.' },
      { text: 'A database that only one cloud offers, used everywhere in the code', bucket: 'One-way door', why: 'The data and the code hang on it.' }
    ]
    },
    {
      id: 'lock-in-2',
      title: 'Accept it?',
      instructions: `<p>A cloud offers a function that would save four weeks of work. It only exists there. Moving away later would cost about two weeks. What's sensible?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take it, write down the way out, and keep it behind a thin layer.', why: 'Four weeks won now, two weeks lost perhaps.' },
      { text: 'Take it and don\'t tell anybody.', why: 'Whoever comes after you will be surprised.' },
      { text: 'Build both, so that you can switch any time.', why: 'Then you pay for everything twice.' },
      { text: 'Never. Lock-in is always bad.', why: 'You\'d pay four weeks for sure, to perhaps save two.' }
    ],
      answer: 0,
      explain: 'Compare the sure gain with the possible price. And write it down.'
    }
  ],
  quiz: [
    { q: 'What is a one-way door?', options: ['A decision that is expensive or impossible to take back', 'A decision that somebody else makes', 'A bad decision'], answer: 0, explain: 'It may be a good one. It only deserves more care.' },
    { q: 'How do you decide about two-way doors?', options: ['With a long meeting', 'Quickly. If it\'s wrong, you go back', 'Never'], answer: 1, explain: 'Save your care for the others.' },
    { q: 'Which habit keeps a way out cheaply?', options: ['Building everything twice', 'Changing the provider every year', 'A thin layer of your own between your code and the service'], answer: 2, explain: 'Then there\'s one place to change, not eighty.' }
  ],
  project:
  {
    id: 'lock-in-p',
    title: 'Three doors',
    instructions: `<p>Look at three choices on your stack sheet, or at three things in your everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The door that would be hardest to go back through', placeholder: '...', rows: 4 }, { label: '2. What would have to happen for you to leave?', placeholder: '...', rows: 4 }, { label: '3. What would be the first step?', placeholder: '...', rows: 4 }, { label: '4. A door for which you\'ve been thinking much too long', placeholder: '...', rows: 4 }],
    checklist: ['I found one real one-way door', 'The first step is something you could begin tomorrow', 'I found one that you could simply decide'],
    model: `<p><b>Hardest:</b> our sign-in. All customers would need a new password.</p>
<p><b>We'd leave</b> if the price per account doubled, or if data left the EU.</p>
<p><b>First step:</b> export all accounts once a year and check that the export works.</p>
<p><b>Much too long:</b> which tool we draw with. Every file can be exported. We decide today.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
