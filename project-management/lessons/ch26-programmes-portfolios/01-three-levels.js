window.LESSONS.push({
  id: 'three-levels',
  title: 'Project, programme, portfolio',
  summary: 'Three levels and their questions.',
  sections: [
    {
      heading: 'One table, three levels',
      html: `
<ul><li><b>Project:</b> creates something. <i>Are we doing it right?</i> The garden café.</li><li><b>Programme:</b> several projects that <b>only bring the benefit together</b>. <i>Do they fit together?</i> "Shopping at Fern & Field without waiting": the app, the new till, new shelves for collection, training. If only the app is finished, nobody has any advantage.</li><li><b>Portfolio:</b> <b>everything</b> the company does and could do. <i>Are we doing the right things?</i> The café, the app programme, the new roof for Oakford, and also the seven ideas that we're <i>not</i> doing.</li></ul>
<p>Above them stands the <b>strategy</b>: where do we want to go? How a company develops one is a topic of the <i>Business Concepts</i> shelf.</p>
`
    },
    {
      heading: 'Three people, three days',
      html: `
<div class="tbl"><table><tr><th></th><th>Project manager</th><th>Programme manager</th><th>Portfolio (Rosa and Tess)</th></tr><tr><td>Looks at</td><td>Tasks, dates, money</td><td>Links between projects, benefit</td><td>Value, balance, money and people of the whole company</td></tr><tr><td>Typical sentence</td><td>"The floor will be finished on Tuesday"</td><td>"If the till's late, the app is no use"</td><td>"We're stopping the calendar, for the roof"</td></tr><tr><td>Finished when</td><td>It's been handed over</td><td>The benefit's there</td><td>Never. Every quarter anew</td></tr></table></div>
`
    },
    {
      heading: 'Do you need that?',
      html: `
<p>Not with three projects. A list on one page, looked at together every three months, is a portfolio too. It only has to answer four questions: <b>What are we doing? What for? Who's working on it? What are we not doing?</b></p>
`,
      tip: 'Make the list even if you believe you know it. In most companies there are twice as many projects on it as everybody thought. Some have been running for a year without anybody remembering why.'
    }
  ],
  exercises: [
    {
      id: 'three-levels-1',
      title: 'Which level?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Project', 'Programme', 'Portfolio'],
      items: [
      { text: 'Tom checks whether the frame\'s straight', bucket: 'Project', why: '' },
      { text: 'The sprint review of the app team', bucket: 'Project', why: '' },
      { text: 'The till has to be ready before the app starts, so the dates are moved together', bucket: 'Programme', why: '' },
      { text: 'Measure whether customers wait less, once all four parts are there', bucket: 'Programme', why: '' },
      { text: 'The roof before the calendar, because we\'ve got money for one of them', bucket: 'Portfolio', why: '' },
      { text: 'Stop two of eleven projects', bucket: 'Portfolio', why: '' }
    ]
    },
    {
      id: 'three-levels-2',
      title: 'A large project',
      instructions: `<p>The app has grown: four teams, 18 months. Somebody says: "That's a programme now." Is it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only if they\'re separate projects with results of their own that bring the benefit together. Otherwise it\'s a large project (or a product).', why: 'What it\'s called matters less than whether somebody looks after the links.' },
      { text: 'Yes, because there are four teams.', why: 'Four teams can work on one product (Chapter 19).' },
      { text: 'No, programmes are always about buildings.', why: 'They aren\'t.' },
      { text: 'Yes, because it\'s large.', why: 'Size alone doesn\'t make a programme.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What question does the portfolio ask?', options: ['Are we doing it right?', 'Are we doing the right things?', 'When\'s the floor finished?', 'Who\'s on holiday?'], answer: 1, explain: 'The project asks: are we doing it right?' },
    { q: 'When is it a programme?', options: ['When it\'s expensive', 'When several projects only bring the benefit together', 'When it lasts longer than a year', 'When there\'s more than one boss'], answer: 1, explain: 'App, till, shelves and training: only all together does nobody have to wait.' },
    { q: 'When\'s a portfolio finished?', options: ['At the end of the year', 'When all the projects are finished', 'Never, it\'s looked at again and again', 'After the handover'], answer: 2, explain: 'Every quarter anew.' }
  ],
  project:
  {
    id: 'three-levels-p',
    title: 'Your portfolio',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. List everything you\'re working on at the moment. Really everything', placeholder: '...', rows: 4 }, { label: '2. What for? One word for each', placeholder: '...', rows: 4 }, { label: '3. Do two of them only make sense together?', placeholder: '...', rows: 4 }, { label: '4. What are you deliberately not doing?', placeholder: '...', rows: 4 }],
    checklist: ['There are more than I thought', 'For at least one, I couldn\'t think of what for', 'There\'s something under number 4'],
    model: `<p><b>List:</b> job, course, garden, kitchen renovation, choir, the bike in the cellar, Noor's exam, tax, photo album, Italian. Ten!</p>
<p><b>What for:</b> money, future, joy, living, joy, (?), love, must, (Mum's birthday), stopped.</p>
<p><b>Together:</b> kitchen and tax, because I can only pay for one when the other's finished.</p>
<p><b>Not:</b> the bike. It's going to Lee on Saturday. The photo album's been given a date.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
