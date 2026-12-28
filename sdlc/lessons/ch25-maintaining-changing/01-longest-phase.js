window.LESSONS.push({
  id: 'longest-phase',
  title: 'The longest phase',
  summary: 'Building takes months, looking after it takes years.',
  sections: [
    {
      heading: 'Sixteen weeks against ten years',
      html: `
<p>Plant Clinic was built in 16 weeks. If all goes well, it'll run for ten years. In many products, more than half of all the money is spent <b>after</b> the first version, often much more. So the best question while building isn't "How do we get finished quickly?" but "Who'll have to change this in 2031, and will they curse us?"</p>
`
    },
    {
      heading: 'Four kinds of maintenance',
      html: `
<p>Kind | What for? | Example <b>Correcting</b> | A fault is removed | The reminder comes at 3 in the morning <b>Adapting</b> | The world has changed, not the product | A new iOS, a new tax rate, a new payment law <b>Improving</b> | People want something new or better | A list of your own plants <b>Preventing</b> | So that it doesn't go wrong later | Updating libraries, tidying up, adding tests</p>
<p>Most people think of maintenance as correcting. In fact, that's the smaller part. Adapting is what gets forgotten: even if nobody wants anything, a product that isn't touched <b>stops working after a few years</b>. The stores throw it out, the browser changes, the certificate runs out.</p>
`
    },
    {
      heading: 'A budget for it',
      html: `
<p>A common rule of thumb: 15 to 20% of the building costs per year. For $48,000, that's about $7,000 to $9,600 a year, just to keep it the way it is. It's only a rough number, but Rosa needs one, and she needs it <b>before</b> building starts, not in the second year.</p>
`,
      tip: 'Agree on a fixed amount per month for adapting and preventing. If you have to ask for each update one by one, the answer\'s always "next month".'
    }
  ],
  exercises: [
    {
      id: 'longest-phase-1',
      title: 'Which kind is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Correcting', 'Adapting', 'Improving', 'Preventing'],
      items: [
      { text: 'Visits on Sundays are shown an hour late', bucket: 'Correcting', why: 'A fault' },
      { text: 'Google requires a newer target API from August', bucket: 'Adapting', why: 'The world has moved' },
      { text: 'Customers want to book for two plants at once', bucket: 'Improving', why: 'A wish' },
      { text: 'Bring the libraries up to date once a month', bucket: 'Preventing', why: 'Small and boring, on purpose' },
      { text: 'The tax rate changes on 1 January', bucket: 'Adapting', why: 'The law has moved' },
      { text: 'Write tests for the refund rule before somebody has to change it', bucket: 'Preventing', why: 'For later' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "adapting" mean?', options: ['Repairing faults', 'Changing the product because the world around it has changed', 'Adding what customers want'], answer: 1, explain: 'New systems, new laws, new rules in the stores.' },
    { q: 'What happens to an app that nobody touches for four years?', options: ['Nothing, software doesn\'t rust', 'It gets faster', 'It\'ll probably stop working somewhere, because everything around it has moved on'], answer: 2, explain: 'No rust, but everything around it moves.' },
    { q: 'When does the client hear about the costs of maintenance?', options: ['Before building starts', 'In the second year', 'When it breaks'], answer: 0, explain: 'Otherwise it\'s a nasty surprise, and preventing is cut first.' }
  ],
  project:
  {
    id: 'longest-phase-p',
    title: 'Your next three years',
    instructions: `<p>Look ahead for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What will surely change around it (systems, laws, prices)?', placeholder: '...', rows: 4 }, { label: '2. How much time does each kind take today? Estimate', placeholder: '...', rows: 4 }, { label: '3. What does it cost per year to keep it as it is?', placeholder: '...', rows: 4 }, { label: '4. Who\'ll look after it if you\'re not there?', placeholder: '...', rows: 4 }, { label: '5. What would you do differently today so that it\'s easier then?', placeholder: '...', rows: 4 }],
    checklist: ['Money or time for preventing has been agreed on', 'At least one other person could do it', 'Something about the product gets smaller, not only bigger'],
    model: `<p><b>Will change:</b> the laptop, the Python version, Ana wants to stop in two years.</p>
<p><b>Today:</b> correcting 1 hour a month, adapting almost nothing, improving 3 hours, preventing 0.</p>
<p><b>Cost:</b> about 50 hours a year, all mine.</p>
<p><b>If I'm not there:</b> Karl, if I write it down.</p>
<p><b>Differently:</b> I'll begin with one hour of preventing a month, today: a page "How to start it".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
