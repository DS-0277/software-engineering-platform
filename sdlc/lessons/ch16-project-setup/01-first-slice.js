window.LESSONS.push({
  id: 'first-slice',
  title: 'The first working slice',
  summary: 'One thin path through every layer.',
  sections: [
    {
      heading: 'Monday, 15 February',
      html: `
<p>The papers are signed, the stack stands, everybody wants to begin. Where?</p>
<p>The obvious way: Priya builds the database, Jonas the backend, somebody the web page. In April everything gets joined together. That's where projects break: three finished halves that don't fit.</p>
<p>The better way is called a <b>walking skeleton</b>: on the first day, or in the first week, one <b>thin path through everything</b>. It does something ridiculously small, but it does it for real: web page, API, database, back again, and running <b>on the real host</b>.</p>
`
    },
    {
      heading: 'What Little Oak built in the first week',
      html: `
<p>A page with one button: "Is the clinic awake?" It asks the API. The API asks the database what time it is. The page shows "Awake since 09:14".</p>
<p>Useless? It proves eight things:</p>
<ol><li>The page reaches the API, the API reaches the database</li><li>The certificate (https) works</li><li>The secrets are in the right place</li><li>A change travels through the pipeline to the host by itself</li><li>The log arrives where Kofi can see it</li><li>Paul's old computer can open it</li><li>Everybody in the team can start the project</li><li>We can go back if something's wrong</li></ol>
<p>From then on, the skeleton only gets <b>more flesh</b>: a real photo instead of a time, a list instead of a line.</p>
`,
      tip: 'Rosa got the address of this page on the first Friday. "It doesn\'t do anything yet," Noor wrote. "But it\'s really there. Press the button." Trust begins with things like that.'
    }
  ],
  exercises: [
    {
      id: 'first-slice-1',
      title: 'Belongs in the skeleton or comes later?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Skeleton', 'Later'],
      items: [
      { text: 'One line from the real database on the real page', bucket: 'Skeleton', why: 'That\'s the thin path.' },
      { text: 'Beautiful colours for the photo page', bucket: 'Later', why: 'Flesh, not bones.' },
      { text: 'The pipeline brings a change to the host', bucket: 'Skeleton', why: 'Otherwise you try it for the first time under pressure.' },
      { text: 'An error shows up in the log', bucket: 'Skeleton', why: 'You\'ll need it from day two.' },
      { text: 'Refunds after a cancellation', bucket: 'Later', why: 'Important, but not for proving that the path holds.' },
      { text: 'The front desk program asks the same API once', bucket: 'Skeleton', why: 'The riskiest connection comes first.' }
    ]
    },
    {
      id: 'first-slice-2',
      title: 'Which first slice?',
      instructions: `<p>For the club's tool library, which first slice is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All tables in the database', why: 'A layer, not a path.' },
      { text: 'One tool from the database appears on the public page, delivered by the pipeline', why: 'Thin, through everything, really there.' },
      { text: 'A design for all 20 pages', why: 'Also a layer.' },
      { text: 'The complete sign-in with forgotten passwords', why: 'Wide and still without any use. Three weeks.' }
    ],
      answer: 1,
      explain: 'Thin and complete beats thick and in pieces.'
    }
  ],
  quiz: [
    { q: 'What is a walking skeleton?', options: ['A plan of all classes', 'A very thin path through all layers that really runs', 'The database with all its tables'], answer: 1, explain: 'Small, but complete from the button to the host.' },
    { q: 'Why isn\'t "first the whole database, then the whole backend" a good idea?', options: ['You only find out at the end whether the parts fit together', 'Databases are difficult', 'It\'s forbidden'], answer: 0, explain: 'And at the end there\'s no time left.' },
    { q: 'What belongs in the first slice?', options: ['What looks best', 'What\'s easiest', 'The connection you\'re most worried about'], answer: 2, explain: 'Bad news is cheapest in the first week.' }
  ],
  project:
  {
    id: 'first-slice-p',
    title: 'Your skeleton',
    instructions: `<p>Plan a walking skeleton for your own project or for one you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s the smallest thing that goes through all layers?', placeholder: '...', rows: 4 }, { label: '2. Which layers and connections does it touch?', placeholder: '...', rows: 4 }, { label: '3. Which of them are you most worried about?', placeholder: '...', rows: 4 }, { label: '4. How do you prove that it runs on the real host?', placeholder: '...', rows: 4 }, { label: '5. What will be the first flesh?', placeholder: '...', rows: 4 }],
    checklist: ['It could be done in a week', 'The most worrying connection is part of it', 'Somebody outside the team can open it'],
    model: `<p><b>Smallest thing:</b> the name of one tool from the database, on the club's page.</p>
<p><b>It touches:</b> browser, Django, database, host, pipeline, the name of the site.</p>
<p><b>Most worried about:</b> the club's address belongs to somebody who moved away.</p>
<p><b>Proof:</b> Ana opens it at home on her phone.</p>
<p><b>First flesh:</b> a list of all tools with a photo.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
