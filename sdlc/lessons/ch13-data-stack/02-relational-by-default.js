window.LESSONS.push({
  id: 'relational-by-default',
  title: 'Relational by default?',
  summary: 'What PostgreSQL, MySQL, SQL Server and SQLite are good at.',
  sections: [
    {
      heading: 'The boring winner',
      html: `
<p><b>Relational databases</b> store tables and the links between them. You ask in <b>SQL</b>, a language that's 50 years old and will still be there in 20. They've got what most products need:</p>
<ul><li><b>Rules</b> that the database watches over itself: "at most one booking per slot"</li><li><b>Transactions</b></li><li><b>Free questions,</b> also ones that nobody thought of</li><li>Hundreds of thousands of people who know it</li></ul>
<p>So the starting point is: <b>relational, unless a question speaks against it.</b></p>
`
    },
    {
      heading: 'Four faces of the same idea',
      html: `
<ul><li><b>PostgreSQL:</b> open source, very complete. Can also do loose data (JSON), search in text, maps and vectors. The safe first choice.</li><li><b>MySQL</b> (and its sister MariaDB): open source, runs half the web, every host knows it.</li><li><b>SQL Server:</b> by Microsoft. At home where everything else is by Microsoft too. Costs money for licences.</li><li><b>SQLite:</b> isn't a server but a <b>single file</b>. It's in every phone and every browser. Perfect for one program on one device.</li></ul>
<p>SQLite isn't "the small one for playing". It's probably the most widely used database in the world. It's just made for something else: one program, close by.</p>
`
    },
    {
      heading: 'Run it yourself or have it run?',
      html: `
<p>A <b>managed database</b> costs a little more, and in return somebody else does the updates, the backups and the switch to a second machine if the first one fails. For a team with one Kofi, that's the cheapest night's sleep you can buy.</p>
<p>But one thing remains yours: <b>try out getting it back.</b> A backup that has never been restored is a hope, not a backup (Lesson 24.1).</p>
`,
      tip: 'If you\'re not sure, take PostgreSQL. If you have a reason against it, take the reason seriously.'
    }
  ],
  exercises: [
    {
      id: 'relational-by-default-1',
      title: 'PostgreSQL or SQLite?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['SQLite', 'PostgreSQL'],
      items: [
      { text: 'A notes app on the phone', bucket: 'SQLite', why: 'One program, one device.' },
      { text: 'A shop with a web page, an app and a till', bucket: 'PostgreSQL', why: 'Several write at the same time.' },
      { text: 'The front desk without internet', bucket: 'SQLite', why: 'A file in the program.' },
      { text: 'Bookings for five branches', bucket: 'PostgreSQL', why: 'One shared truth.' },
      { text: 'The memory of a coffee machine', bucket: 'SQLite', why: 'Small, robust, no server.' },
      { text: 'A worker and three servers share a list of jobs', bucket: 'PostgreSQL', why: 'Many hands.' }
    ]
    },
    {
      id: 'relational-by-default-2',
      title: '"SQL is old"',
      instructions: `<p>A new colleague says: "SQL is from the seventies. Shouldn't we take something modern?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"You have no idea."', why: 'That was their first day.' },
      { text: '"Yes, it\'s old, and that\'s a strong point: the mistakes have been found. Which of our questions can it not answer?"', why: 'Age is a plus for storage.' },
      { text: '"We\'ve always done it like that."', why: 'The worst of all reasons.' },
      { text: '"Right, let\'s look for something."', why: 'Without a need.' }
    ],
      answer: 1,
      explain: 'With data, "proven for a long time" is a feature.'
    }
  ],
  quiz: [
    { q: 'Where do you start when choosing a main storage?', options: ['Relational, unless a question speaks against it', 'With the newest', 'With no database at all'], answer: 0, explain: 'Rules, transactions, free questions: most products need exactly that.' },
    { q: 'What is special about SQLite?', options: ['It\'s only for learning', 'It\'s a single file inside the program, without a server', 'It needs a lot of care'], answer: 1, explain: 'Perfect for one program on one device.' },
    { q: 'What do you pay for with a managed database?', options: ['For a prettier picture', 'For more tables', 'For others doing updates, backups and replacement after a failure'], answer: 2, explain: 'Trying out the restore remains your job.' }
  ],
  project:
  {
    id: 'relational-by-default-p',
    title: 'Your main storage',
    instructions: `<p>Choose the main storage for a project and give a reason.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three most important answers from Lesson 13.1', placeholder: '...', rows: 4 }, { label: '2. Which database, and run by whom?', placeholder: '...', rows: 4 }, { label: '3. Which rule does it watch over itself?', placeholder: '...', rows: 4 }, { label: '4. How do you get it back after an accident? How do you try that out?', placeholder: '...', rows: 4 }, { label: '5. What would be a reason for another one?', placeholder: '...', rows: 4 }],
    checklist: ['A rule is watched over by the database', 'Restoring has a date', 'I know who does the updates'],
    model: `<p><b>Tool library:</b> belongs together, never lent twice, looked after by volunteers.</p>
<p><b>SQLite,</b> on the one small server. One program, 200 members, a few megabytes.</p>
<p><b>Rule:</b> at most one open loan per tool.</p>
<p><b>Back:</b> every night a copy of the file goes to another place. On the first Sunday of each quarter, Ana restores it on her laptop.</p>
<p><b>Another one:</b> if there are several shops with programs of their own. Then PostgreSQL.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
