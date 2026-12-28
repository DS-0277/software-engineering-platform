window.LESSONS.push({
  id: 'cloud-providers',
  title: 'AWS, Azure, Google Cloud or smaller hosts',
  summary: 'Services, skills, regions and price.',
  sections: [
    {
      heading: 'Department store or corner shop',
      html: `
<p><b>The three large ones</b></p>
<ul><li><b>AWS:</b> the oldest and the largest. More than 200 services. You'll find everything, and get lost easily.</li><li><b>Azure:</b> at home where companies already use Microsoft: accounts, Office, C#.</li><li><b>Google Cloud:</b> strong with data, AI and containers.</li></ul>
<p><b>The smaller ones</b></p>
<ul><li><b>Platforms for developers:</b> Render, Railway, Fly.io, Vercel, Netlify, Heroku. Push your code, done.</li><li><b>Solid hosts:</b> Hetzner, OVHcloud, Scaleway, DigitalOcean, Akamai. Fewer services, clear prices. Several of them are European companies.</li></ul>
<p>Learn the <b>kinds</b> of services, not the names. Everybody has "a place for files", "a managed database", "containers, run for you". The Cloud Computing course shows them one by one.</p>
`
    },
    {
      heading: 'What to look at',
      html: `
<ol><li><b>Region:</b> where are the data? For customers in the EU: in the EU. And who owns the company? For some clients (public offices, hospitals) this matters too.</li><li><b>What does the team know?</b> Knowing one cloud well beats knowing three a little.</li><li><b>The bill:</b> what does it cost if ten times as many people come? What does it cost to <b>take the data out</b> again?</li><li><b>Limits:</b> is there a ceiling for the bill, or at least a warning?</li><li><b>Help:</b> who answers, and how fast?</li></ol>
`,
      tip: 'On the first day, set a <b>limit for the bill</b> and a warning at half of it. The most expensive mistakes in the cloud are a loop and a forgotten test machine.'
    }
  ],
  exercises: [
    {
      id: 'cloud-providers-1',
      title: 'What speaks for what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A large cloud', 'A small platform'],
      items: [
      { text: 'A bank wants 30 services from one source, with rights and proof for each', bucket: 'A large cloud', why: 'That\'s what they\'re made for.' },
      { text: 'Two people want to be online tomorrow', bucket: 'A small platform', why: 'Push the code, done.' },
      { text: 'Data analysis with several hundred terabytes', bucket: 'A large cloud', why: 'Tools and space for it.' },
      { text: 'A clear price every month counts more than anything', bucket: 'A small platform', why: 'Fewer items on the bill.' },
      { text: 'The company has used Microsoft accounts for everything for 20 years', bucket: 'A large cloud', why: 'Azure knows them already.' },
      { text: 'One application, one database, nobody who is on call', bucket: 'A small platform', why: 'As at Plant Clinic.' }
    ]
    },
    {
      id: 'cloud-providers-2',
      title: 'The free start',
      instructions: `<p>A cloud offers $100,000 in credit for two years. Mira is delighted. What do you think about?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Never take it.', why: 'It can be a real help.' },
      { text: 'Take it, but only use what we could also get elsewhere. And work out today what month 25 will cost.', why: 'A present that you can still leave.' },
      { text: 'Use as much of it as possible, before it\'s gone.', why: 'Then the bill in month 25 is as large as possible, too.' },
      { text: 'Take it, it\'s free!', why: 'And in month 25?' }
    ],
      answer: 1,
      explain: 'Credit makes the start cheap. Special services make leaving expensive.'
    }
  ],
  quiz: [
    { q: 'What do you learn best about clouds?', options: ['The kinds of services. The names are different everywhere', 'All 200 services of one company', 'The logos'], answer: 0, explain: 'Everybody has a place for files, a database, containers.' },
    { q: 'What do you set up on the first day?', options: ['A second cloud', 'A limit or a warning for the bill', 'A newsletter'], answer: 1, explain: 'Before a loop runs all night.' },
    { q: 'How do you stay able to leave?', options: ['By using as many special services as possible', 'By never signing in', 'With containers, ordinary databases and a description of how it\'s set up'], answer: 2, explain: 'Then moving is work, but it isn\'t a rescue mission.' }
  ],
  project:
  {
    id: 'cloud-providers-p',
    title: 'Compare two hosts',
    instructions: `<p>Look up the prices of two hosts for the same small system: one program, one managed database (small), 100 GB of files.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Host A: price for the program, the database, the files', placeholder: '...', rows: 4 }, { label: '2. Host B: the same', placeholder: '...', rows: 4 }, { label: '3. What does it cost with ten times as many?', placeholder: '...', rows: 4 }, { label: '4. Region, limit for the bill, help', placeholder: '...', rows: 4 }, { label: '5. Which one would you take? How would you leave again?', placeholder: '...', rows: 4 }],
    checklist: ['The same size compared with the same size', 'I found the price for taking data out', 'The date is there, because prices change'],
    model: `<p><b>Checked on 20 December 2026.</b> (Here you'd have your own numbers.)</p>
<p><b>A, a platform:</b> program $25, database $30, files $3: $58 a month. <b>B, a solid host:</b> program $9, database $22, files $6: $37.</p>
<p><b>Ten times:</b> A $290, B $150. Taking data out: with A, 100 GB are included, with B 20 TB.</p>
<p><b>Region:</b> both in the EU. <b>Limit:</b> A can set a ceiling, B sends an email.</p>
<p><b>I'd take A,</b> because Ana doesn't have to install anything. Leaving: container and an export of the database, one weekend.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
