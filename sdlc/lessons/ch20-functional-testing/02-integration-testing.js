window.LESSONS.push({
  id: 'integration-testing',
  title: 'Integration testing',
  summary: 'Pieces working together, with a real database or service.',
  sections: [
    {
      heading: 'Two good parts, one bad seam',
      html: `
<p>Every part on its own is green. Together, it still doesn't work: the form sends <code>plant</code>, the table wants <code>plant_name</code>. Kilometres on one side, miles on the other. <b>Faults live in the seams</b>, and unit tests never go there.</p>
<p>An <b>integration test</b> checks some parts together, with the <b>real</b> thing where it counts: a real PostgreSQL in a container, not a list that behaves like one.</p>
`
    },
    {
      heading: 'What\'s real, what\'s a stand-in?',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>In the integration test</th></tr><tr><td><b>Our own database</b></td><td>Real, in a container, empty before each test</td></tr><tr><td><b>Our own API</b></td><td>Real</td></tr><tr><td><b>Payment service</b></td><td>Their test system, or a stand-in that keeps to their contract</td></tr><tr><td><b>Emails</b></td><td>A mail catcher: collects, sends nothing</td></tr><tr><td><b>The clock</b></td><td>Handed in</td></tr></table></div>
<p>Rule of thumb: real, if it's ours and quick to start. A stand-in for what costs money, or belongs to others.</p>
`,
      tip: 'Put parts together early and in small steps, not all at once in April ("big bang"). If something breaks after each small step, you know where.'
    }
  ],
  exercises: [
    {
      id: 'integration-testing-1',
      title: 'Which test would find it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Unit', 'Integration'],
      items: [
      { text: 'The discount is calculated wrongly', bucket: 'Unit', why: 'One function, no seam.' },
      { text: 'The database refuses, but the page says "Booked"', bucket: 'Integration', why: 'A seam.' },
      { text: 'The API sends the date as text, the app expects a number', bucket: 'Integration', why: 'A seam.' },
      { text: 'The label cuts off one letter too many', bucket: 'Unit', why: 'One function.' },
      { text: 'Two people book at the same time', bucket: 'Integration', why: 'Only a real database shows that.' },
      { text: 'After the update, the query uses a column that doesn\'t exist any more', bucket: 'Integration', why: 'Code and table.' }
    ]
    }
  ],
  quiz: [
    { q: 'Where do integration tests look?', options: ['Into single functions', 'At the seams between parts', 'At the design'], answer: 1, explain: 'Two good parts can still not fit together.' },
    { q: 'Should the database in an integration test be real?', options: ['Yes, if it can start quickly in a container', 'Never', 'Only on Sundays'], answer: 0, explain: 'A list that behaves like a database never refuses anything.' },
    { q: 'Why isn\'t a "big bang" integration a good idea?', options: ['It\'s too loud', 'It\'s too cheap', 'If something breaks, nobody knows where to look'], answer: 2, explain: 'Join small pieces, early and often.' }
  ],
  project:
  {
    id: 'integration-testing-p',
    title: 'The seams of your product',
    instructions: `<p>Draw the parts of your product and mark the seams.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The parts', placeholder: '...', rows: 4 }, { label: '2. The seams between them', placeholder: '...', rows: 4 }, { label: '3. The three most dangerous ones, and why', placeholder: '...', rows: 4 }, { label: '4. An integration test for each of them', placeholder: '...', rows: 4 }, { label: '5. What\'s real in it, what\'s a stand-in?', placeholder: '...', rows: 4 }],
    checklist: ['The real database takes part', 'Each test starts from an empty state', 'One of the tests is about "refused"'],
    model: `<p><b>Parts:</b> page, rules, database, email.</p>
<p><b>Seams:</b> page to rules, rules to database, rules to email.</p>
<p><b>Dangerous:</b> rules to database (two at the same time). Rules to email (address missing).</p>
<p><b>Tests:</b> 1. borrow, then look in the table. 2. two loans for one tool: the second is refused. 3. member without an address: loan is valid, and Ana gets a note.</p>
<p><b>Real:</b> database. <b>Stand-in:</b> mail catcher.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
