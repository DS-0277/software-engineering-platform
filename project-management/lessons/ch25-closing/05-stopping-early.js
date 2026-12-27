window.LESSONS.push({
  id: 'stopping-early',
  title: 'Stopping early',
  summary: 'Sunk cost, and ending with care.',
  sections: [
    {
      heading: 'The money\'s gone',
      html: `
<p>"We can't stop now, we've already spent $30,000!" That's one of the most expensive sentences there is. The $30,000 are gone <b>either way</b>: whether you stop or carry on. They're called <b>sunk cost</b>, and they've no place in the decision.</p>
<p>The only question: <b>"What does it still cost from today on, and what do we get for it from today on?"</b> If you'd come new to it today and could buy this half-finished thing: would you?</p>
`
    },
    {
      heading: 'Why it\'s so hard',
      html: `
<ul><li>We hate losses more than we like gains.</li><li>Whoever began it would have to admit something. (That's why a new person often decides better.)</li><li>The end is always "just around the corner".</li><li>Nobody wants to disappoint the team.</li></ul>
<p>What helps: <b>agree on it at the beginning.</b> "If in April fewer than 100 people a week have used the app, we stop." On a good day, that's easy to write. On a bad day, it saves you a year. (The gates in Lesson 3.7.)</p>
`
    },
    {
      heading: 'Ending with care',
      html: `
<ol><li><b>Say why,</b> in one sentence that everybody can repeat.</li><li><b>Save what can be saved:</b> things, code, contacts, knowledge.</li><li><b>Close it like any other project:</b> contracts, access, thanks (Lesson 25.3).</li><li><b>Protect the people:</b> a project that was stopped in time isn't a failure, and mustn't be one in anybody's assessment.</li></ol>
`,
      tip: 'Celebrate a good stop, too. "Today we saved $34,000." If you only celebrate openings, you\'ll only be told about openings.'
    }
  ],
  exercises: [
    {
      id: 'stopping-early-1',
      title: 'Two weeks to go',
      instructions: `<p>The new booking system has cost $80,000 so far. For $5,000 it would be finished in two weeks. It'd save $20,000 a year. A new product on the market could do the same, right away, for $2,000 a year. What counts?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Both.', why: 'Then you pay twice.' },
      { text: 'The $80,000: we have to finish it.', why: 'They\'re gone.' },
      { text: 'From today on: $5,000 plus its operation, against $2,000 a year. Work out both over five years.', why: 'Perhaps finishing is really cheaper. But then because of the $5,000, not because of the $80,000.' },
      { text: 'The new one, because new is better.', why: 'Do the sum first.' }
    ],
      answer: 2
    },
    {
      id: 'stopping-early-2',
      title: 'Does it belong in the decision?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Belongs in it', 'Doesn\'t belong in it'],
      items: [
      { text: 'The $40,000 that are still to come', bucket: 'Belongs in it', why: '' },
      { text: '25 instead of 60 guests a day', bucket: 'Belongs in it', why: '' },
      { text: 'The oven could be used at Station Road', bucket: 'Belongs in it', why: '' },
      { text: 'The $30,000 that have been spent', bucket: 'Doesn\'t belong in it', why: '' },
      { text: 'Rosa announced it in the newspaper', bucket: 'Doesn\'t belong in it', why: '' },
      { text: 'We\'ve worked on it for seven weeks', bucket: 'Doesn\'t belong in it', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What are sunk costs?', options: ['Costs that are lower than planned', 'Money that\'s been spent, and can\'t be got back, whatever you decide', 'Costs for a ship', 'Future costs'], answer: 1, explain: 'They don\'t belong in the decision.' },
    { q: 'Which question helps you to decide whether to go on?', options: ['"How much have we put into it?"', '"What does it cost from today on, and what do we get for it from today on?"', '"Who began it?"', '"What will the newspaper write?"'], answer: 1, explain: 'Only the future can still be changed.' },
    { q: 'When is it easiest to agree on when to stop?', options: ['When it\'s going badly', 'At the beginning, before anybody\'s put their heart into it', 'After the end', 'Never'], answer: 1, explain: 'Write down the limit on a good day.' }
  ],
  project:
  {
    id: 'stopping-early-p',
    title: 'Your sunk cost',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What are you only carrying on with because you\'ve already put so much into it?', placeholder: '...', rows: 4 }, { label: '2. If you came new to it today: would you begin?', placeholder: '...', rows: 4 }, { label: '3. What does it still cost from today on, what do you get for it?', placeholder: '...', rows: 4 }, { label: '4. If you stop: what can be saved, who has to be told?', placeholder: '...', rows: 4 }],
    checklist: ['I found something real', 'The past isn\'t in number 3', 'I decided, or set a date for deciding'],
    model: `<p><b>The evening course in Italian.</b> $240 paid, four of ten evenings have gone by. I don't like going.</p>
<p><b>New to it today:</b> no. I'd rather learn with Noor's aunt, over a meal.</p>
<p><b>From today on:</b> six evenings, each two and a half hours, for grammar tables. In return: not much.</p>
<p><b>Saved:</b> the book, and the woman who sat beside me (we're going out for coffee). <b>To be told:</b> the teacher, today, with a thank-you. The $240 were gone either way.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
