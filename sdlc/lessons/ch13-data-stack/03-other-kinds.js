window.LESSONS.push({
  id: 'other-kinds',
  title: 'Other kinds',
  summary: 'Document, key-value, wide-column, graph, time-series and vector.',
  sections: [
    {
      heading: 'When a table isn\'t the right shelf',
      html: `
<p>There are good reasons for other databases. Each one is a <b>specialist</b>: wonderful at one thing, and weak at another.</p>
<div class="tbl"><table><tr><th>Kind</th><th>Like</th><th>Good for</th><th>Weak at</th></tr><tr><td><b>Document</b> (MongoDB)</td><td>A folder per case</td><td>Records that all look different</td><td>Links between folders</td></tr><tr><td><b>Key and value</b> (Redis, Valkey, DynamoDB)</td><td>A cloakroom: number in, coat out</td><td>Very fast, very many, always by the same key</td><td>"Which coats are red?"</td></tr><tr><td><b>Wide-column</b> (Cassandra)</td><td>A wall of drawers, spread over many houses</td><td>Huge amounts of writing, around the world</td><td>New questions</td></tr><tr><td><b>Graph</b> (Neo4j)</td><td>A board with threads</td><td>"Who knows somebody who knows ...?"</td><td>Simple lists and sums</td></tr><tr><td><b>Time series</b> (TimescaleDB, InfluxDB)</td><td>A diary with a measurement each second</td><td>Sensors, prices, monitoring</td><td>Changing old entries</td></tr><tr><td><b>Vector</b> (pgvector, Qdrant)</td><td>A map on which similar things are close together</td><td>"Find photos like this one"</td><td>Exact rules</td></tr></table></div>
`
    },
    {
      heading: 'The trap: one of each',
      html: `
<p>"We'll take the best one for each task!" It sounds clever. But each database wants backups, updates, access rights and somebody who knows it. And then a booking is in one, and the customer in another. Which one is right if they don't agree?</p>
<p>That's why the order is:</p>
<ol><li>Can our main database do it <b>well enough</b>? PostgreSQL can do documents (JSON), search, maps, time series and vectors with extensions.</li><li>If you notice <b>with numbers</b> that it isn't enough: take a specialist, for exactly this one thing.</li><li>Say <b>which one has the truth</b>. The other is only a copy that you can rebuild at any time.</li></ol>
`,
      tip: 'Ask the specialist\'s fans: "What did it make harder for you?" People who really use it answer at once.'
    }
  ],
  exercises: [
    {
      id: 'other-kinds-1',
      title: 'Which shelf?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Time series', 'Graph', 'Key and value', 'Vector', 'Document'],
      items: [
      { text: 'A weather station reports the temperature every second', bucket: 'Time series', why: 'Always new, always with a time.' },
      { text: 'Which stations can I reach with two changes?', bucket: 'Graph', why: 'Many links, several steps far.' },
      { text: 'Who does this sign-in belong to? Asked 50,000 times a second', bucket: 'Key and value', why: 'Number in, name out.' },
      { text: 'Find plants that look like this one', bucket: 'Vector', why: 'Similar, not the same.' },
      { text: 'Forms from 200 town halls, each with different fields', bucket: 'Document', why: 'Each folder looks different.' },
      { text: 'How busy was the server, minute by minute?', bucket: 'Time series', why: 'That\'s what monitoring uses.' }
    ]
    },
    {
      id: 'other-kinds-2',
      title: 'The recommendation in the shop',
      instructions: `<p>"Customers who bought this fern also bought ..." Jonas wants to introduce a graph database for it. There are 3,000 customers. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Two tables and one question in SQL can do it in 20 milliseconds. If one day we want to go five steps far, we\'ll talk again.', why: 'Well enough counts, and there\'s a sign for later.' },
      { text: 'No recommendations.', why: 'Rosa would like to have them.' },
      { text: 'Let the AI do it.', why: 'With which data?' },
      { text: 'Good idea, that\'s exactly what graphs are for.', why: 'At one step and 3,000 customers?' }
    ],
      answer: 0,
      explain: 'The specialist has to be better by so much that a further thing to look after is worth it.'
    }
  ],
  quiz: [
    { q: 'What is a key-value store good at?', options: ['Finding one thing very quickly by its key', 'Answering new questions', 'Drawing networks'], answer: 0, explain: 'Like a cloakroom: number in, coat out.' },
    { q: 'What\'s the danger of having one specialist for each task?', options: ['It looks untidy', 'Each needs care, and nobody knows any more where the truth is', 'There is none'], answer: 1, explain: 'First look at what your main database can do well enough.' },
    { q: 'What does a vector database find?', options: ['Arrows', 'Exact matches', 'Things that are similar to each other'], answer: 2, explain: 'For example photos that look alike, or texts with a similar meaning.' }
  ],
  project:
  {
    id: 'other-kinds-p',
    title: 'A shelf for it?',
    instructions: `<p>Find a case in which you'd really need a specialist, and one in which you wouldn't.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The case with a specialist: what, how much, which question?', placeholder: '...', rows: 4 }, { label: '2. Why isn\'t the main database enough? With a number', placeholder: '...', rows: 4 }, { label: '3. Which one has the truth? How is the copy rebuilt?', placeholder: '...', rows: 4 }, { label: '4. The case in which it only looks as if you needed one', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a number in it', 'The truth is only in one place', 'I\'ve named the price as well'],
    model: `<p><b>With:</b> a power company measures 2 million meters every 15 minutes. That's 190 million rows a day. The question is always: "This meter, last month."</p>
<p><b>Why:</b> an ordinary table would be too large after a week to delete old days quickly. A time series database puts each day into a box of its own.</p>
<p><b>Truth:</b> customers and contracts stay in PostgreSQL. The measurements are only in the time series.</p>
<p><b>Only looks like it:</b> my running diary. One line per run, 200 a year. A table, done.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
