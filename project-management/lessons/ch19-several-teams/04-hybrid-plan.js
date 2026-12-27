window.LESSONS.push({
  id: 'hybrid-plan',
  title: 'Running a hybrid plan',
  summary: 'A fixed opening day with a changing app.',
  sections: [
    {
      heading: 'Two kinds of work in one project',
      html: `
<p>On 14 May the café opens, and guests should be able to order with the app. The building work is predictive: first the floor, then the oven. The app is agile: every two weeks something new, and nobody knows today what will be in it in May. <b>Both in one plan?</b></p>
<p>Yes, that's called <b>hybrid</b>, and today it's the normal case rather than the exception. In the exam for the PMP, more than half of the questions deal with agile or hybrid approaches.</p>
`
    },
    {
      heading: 'How you bring them together',
      html: `
<ul><li><b>Fixed days, movable content.</b> The sprints are in the plan as blocks of the same length. Not <i>what</i> is in them, only <i>when</i> they end.</li><li><b>Few, clear points of contact.</b> Where does one need something from the other? "By the training, ordering has to work." Three to five such points, no more.</li><li><b>The smallest thing that has to be there,</b> named early: <i>order and collect</i>. Everything else is a gift.</li><li><b>A decision day</b> with a plan B: "If ordering doesn't work by 9 April, we'll open with a paper list." Decided in peace, before it gets hectic.</li><li><b>One picture for the sponsor.</b> Not two reports in two languages.</li></ul>
`
    },
    {
      heading: 'A freeze',
      html: `
<p>Just before a big day, nothing changes any more: a <b>freeze</b>. What isn't in by three days before comes afterwards. Whoever puts in "just one little thing" the evening before the opening will get to know Murphy personally.</p>
`,
      tip: 'Never translate one language into the other. Tom doesn\'t need any story points, and Mina doesn\'t need a Gantt chart for functions. Both need the same five dates on the wall.'
    }
  ],
  exercises: [
    {
      id: 'hybrid-plan-1',
      title: 'Which way suits it better?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Predictive', 'Agile'],
      items: [
      { text: 'Laying water pipes', bucket: 'Predictive', why: '' },
      { text: 'The safety check by the authority', bucket: 'Predictive', why: '' },
      { text: 'Ordering an oven that takes ten weeks to deliver', bucket: 'Predictive', why: '' },
      { text: 'What the app shows on the first screen', bucket: 'Agile', why: '' },
      { text: 'The menu for the first weeks', bucket: 'Agile', why: '' },
      { text: 'How the queue at the counter is arranged', bucket: 'Agile', why: '' }
    ]
    },
    {
      id: 'hybrid-plan-2',
      title: '"What percentage is the app at?"',
      instructions: `<p>Tess has 74% for the building work in her report and wants a number for the app as well. What do you give her?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The burndown chart of the last sprint.', why: 'That\'s an answer to a question she didn\'t ask.' },
      { text: '"60%."', why: 'Of what?' },
      { text: '"Ordering and collecting works. Messages will come by 23 April. If they don\'t, we\'ll open without them."', why: 'Something that works, a date, a plan B. That\'s more than a percentage.' },
      { text: '"You can\'t say that in agile work."', why: 'She has to write something down. So she\'ll write 60.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s fixed in the sprints of a hybrid plan, and what\'s movable?', options: ['The content is fixed, the end\'s movable', 'The dates are fixed, the content is movable', 'Both are fixed', 'Both are movable'], answer: 1, explain: 'And the smallest thing that has to be there is named early.' },
    { q: 'What\'s a decision day for?', options: ['For celebrating', 'To choose between plan A and plan B early enough, and in peace', 'So that the sponsor\'s there', 'For the retrospective'], answer: 1, explain: 'Agreed before it gets hectic.' },
    { q: 'Why a freeze before the opening?', options: ['To save money', 'Because every change just before can break something that nobody can repair in time', 'Because of the holidays', 'So that the team can rest'], answer: 1, explain: 'What isn\'t in by then comes afterwards.' }
  ],
  project:
  {
    id: 'hybrid-plan-p',
    title: 'Your hybrid plan',
    instructions: `<p>Take a project with a fixed day and something in it that can change.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The fixed day, and what\'s fixed on the way there', placeholder: '...', rows: 4 }, { label: '2. What remains open and is decided in short steps?', placeholder: '...', rows: 4 }, { label: '3. The points of contact (three to five)', placeholder: '...', rows: 4 }, { label: '4. The smallest thing that has to be there, the decision day and the plan B', placeholder: '...', rows: 4 }],
    checklist: ['There\'s content that I deliberately leave open', 'The decision day is early enough for plan B', 'There\'s a freeze before the big day'],
    model: `<p><b>Fixed:</b> wedding on 12 June. Hall booked, registry office, food ordered by 28 May.</p>
<p><b>Open:</b> the programme in the evening. Every two weeks we meet with four friends and try something out.</p>
<p><b>Contact:</b> number of guests (28 May), power for the band (1 June), room for the photo corner (5 June).</p>
<p><b>Smallest thing:</b> Everyone eats and can dance. <b>Decision day:</b> 20 May: does the band have a singer? <b>Plan B:</b> my cousin's playlist.</p>
<p><b>Freeze:</b> From 9 June, no more ideas. Not even good ones.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
