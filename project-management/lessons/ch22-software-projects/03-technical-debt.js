window.LESSONS.push({
  id: 'technical-debt',
  title: 'Technical debt',
  summary: 'Explaining it and making room for it.',
  sections: [
    {
      heading: 'A loan',
      html: `
<p>Ward Cunningham used the picture in 1992: if you do something quickly instead of properly, you're borrowing time. That can be sensible. But you pay <b>interest</b>: from now on, every change takes a bit longer, because the makeshift is in the way. And if you never pay back, at some point the interest will be larger than what you manage to do.</p>
<p>You recognise it by sentences like these: <i>"Nobody touches that." "It works, but don't ask how." "Every time we change something here, something else breaks over there."</i></p>
`
    },
    {
      heading: 'Good and bad debt',
      html: `
<div class="tbl"><table><tr><th></th><th>Deliberate</th><th>By accident</th></tr><tr><td><b>Sensible</b></td><td>"We'll take the simple way for the festival, and note it down"</td><td>"Now that we know more, we'd build it differently"</td></tr><tr><td><b>Careless</b></td><td>"No time for tests!"</td><td>"What are tests?"</td></tr></table></div>
<p>(Martin Fowler describes it as a quadrant.) The top left is a decision. The bottom left is a habit that's called a decision.</p>
`
    },
    {
      heading: 'How to explain it to Rosa',
      html: `
<p>Not: "We have to refactor the persistence layer." But:</p>
<p>> "Remember the kitchen, when you couldn't find the pans because everything was standing around after the party? You could still cook, only everything took twice as long. The app's in that state at the moment. If we tidy up for one week, then each new wish costs three days instead of five."</p>
<p>Always in <b>time or money</b>, and never as "clean code". Nobody pays for cleanliness. They pay for speed.</p>
`
    },
    {
      heading: 'Making room',
      html: `
<ul><li><b>A bit all the time:</b> 10 to 20% of every sprint. The best, because it needs no permission.</li><li><b>On the way:</b> what you touch, you leave a bit tidier.</li><li><b>A large project "Tidying up", three months, no new functions:</b> almost always gets cancelled. Avoid it, or cut it into slices.</li></ul>
`,
      tip: 'Make it visible: a card on the board for every deliberate shortcut, with "interest: costs us about 2 hours a week". Then it can compete with other work for its place.'
    }
  ],
  exercises: [
    {
      id: 'technical-debt-1',
      title: '"What do I get out of it?"',
      instructions: `<p>Mina wants a week for tidying up. Rosa: "And what do customers get out of it?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"The developers want it."', why: 'They also want a table football.' },
      { text: 'Do it secretly.', why: 'And if she asks why nothing new has come for a week?' },
      { text: '"Nothing, but it\'s necessary."', why: 'Then it won\'t be done.' },
      { text: '"In March, a small wish took two days, now it takes five. After that week, we\'d be back at two or three. That means twice as many wishes by summer."', why: 'Her language, with numbers from her own project.' }
    ],
      answer: 3
    },
    {
      id: 'technical-debt-2',
      title: 'Sensible loan or careless?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sensible', 'Careless'],
      items: [
      { text: 'By hand until the festival, there\'s a card for the clean solution', bucket: 'Sensible', why: '' },
      { text: 'A simple version for 20 customers, in order to learn whether anybody wants it', bucket: 'Sensible', why: '' },
      { text: 'Leave out the tests, nobody will notice', bucket: 'Careless', why: '' },
      { text: 'Nobody knows any more why it was built like that', bucket: 'Careless', why: '' },
      { text: '"We\'ll do it later", for the fourth time', bucket: 'Careless', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the interest on technical debt?', options: ['What the bank charges', 'That every later change takes longer', 'The licence costs', 'Overtime pay'], answer: 1, explain: 'And it accrues every week.' },
    { q: 'How do you explain technical debt to a sponsor?', options: ['With technical terms, so that it sounds serious', 'In time or money: what do changes cost now, and what would they cost afterwards?', 'Better not at all', 'With the wish for clean code'], answer: 1, explain: 'They pay for speed, not for cleanliness.' },
    { q: 'What\'s usually the best way to repay?', options: ['A large project of three months', 'A small share in every sprint, all the time', 'Never', 'When there\'s time'], answer: 1, explain: '"When there\'s time" is never.' }
  ],
  project:
  {
    id: 'technical-debt-p',
    title: 'Your debts',
    instructions: `<p>Something that you've put off or done in a makeshift way.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was the shortcut? Was it deliberate?', placeholder: '...', rows: 4 }, { label: '2. The interest: what does it cost you per week, in minutes or money?', placeholder: '...', rows: 4 }, { label: '3. What would the repayment cost? After how many weeks would it pay for itself?', placeholder: '...', rows: 4 }, { label: '4. Do you repay, or do you live with it?', placeholder: '...', rows: 4 }],
    checklist: ['I calculated', 'The interest is a number', '"Living with it" is allowed if the interest is small'],
    model: `<p><b>Shortcut:</b> The key for the shed has been in a flowerpot since 2024. Which one? One of nine.</p>
<p><b>Interest:</b> four minutes, twice a week = 8 minutes.</p>
<p><b>Repayment:</b> screwing in a hook: 10 minutes. Pays for itself after nine days. I've been searching for two years!</p>
<p><b>Decision:</b> in ten minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
