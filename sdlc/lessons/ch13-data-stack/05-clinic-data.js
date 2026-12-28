window.LESSONS.push({
  id: 'clinic-data',
  title: 'Plant Clinic\'s data',
  summary: 'Making and recording the decision.',
  sections: [
    {
      heading: 'The storage of the clinic',
      html: `
<ul><li><b>Main database:</b> PostgreSQL, managed, in the EU. Holds the truth.</li><li><b>Photos:</b> object storage in the EU, deleted by itself after twelve months</li><li><b>Queue for jobs:</b> a table in the same database</li><li><b>Search:</b> what PostgreSQL can do</li><li><b>Front desk:</b> SQLite on Paul's computer: today and tomorrow, plus everything that still has to be sent</li><li><b>Not needed:</b> cache, second database, search server</li></ul>
<p>Two databases, but <b>one truth</b>: what's on the server counts. Paul's file is a working copy.</p>
`
    },
    {
      heading: 'And when both have changed something?',
      html: `
<p>From 10:00 to 11:00 the internet is gone. Paul moves a visit to 15:00. In the same hour the customer cancels it on the web page. At 11:00 the two meet.</p>
<p>This isn't a question of technology but of <b>the clinic</b>. So we asked Paul, and wrote it down:</p>
<ol><li>For each day, three times are kept that <b>only the desk</b> gives away. So both can never take the same one.</li><li>If both have changed the same visit: <b>nobody wins by themselves</b>. Paul sees both versions and calls the customer.</li><li>Nothing is overwritten silently.</li></ol>
`,
      tip: 'For every copy of data, write the sentence: "If this is lost, we rebuild it from ...". If the sentence can\'t be finished, it isn\'t a copy.'
    }
  ],
  exercises: [
    {
      id: 'clinic-data-1',
      title: 'A second storage?',
      instructions: `<p>Lena would like to see in future: "Has this customer already had something similar?" Jonas suggests a vector database. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Yes, that\'s exactly what it\'s for."', why: 'One more thing for Kofi.' },
      { text: '"No, much too complicated."', why: 'The wish is a good one.' },
      { text: '"Good idea. PostgreSQL has an extension for that. Let\'s try it out with 300 old photos, before we introduce something new."', why: 'The wish, a trial, and nothing new to look after.' },
      { text: '"Later."', why: 'When, and under which condition?' }
    ],
      answer: 2,
      explain: 'First see what\'s already there, with a small trial.'
    },
    {
      id: 'clinic-data-2',
      title: 'Truth or copy?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Truth', 'Copy'],
      items: [
      { text: 'The bookings in PostgreSQL', bucket: 'Truth', why: 'The server counts.' },
      { text: 'Today\'s visits on Paul\'s computer', bucket: 'Copy', why: 'Fetched again at any time.' },
      { text: 'What Paul entered during the hour without internet, until it\'s sent', bucket: 'Truth', why: 'Exists nowhere else!' },
      { text: 'The small preview of a photo', bucket: 'Copy', why: 'Can be made again from the large one.' },
      { text: 'The index for searching', bucket: 'Copy', why: 'Rebuilt from the tables.' },
      { text: 'The original photos in the storage', bucket: 'Truth', why: 'There\'s only this one.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "one truth" mean?', options: ['There\'s only one database', 'It\'s clear which place counts if two don\'t agree', 'Nobody may lie'], answer: 1, explain: 'Copies are allowed, as long as everybody knows that they are copies.' },
    { q: 'Two sides have changed the same visit. What\'s a good rule?', options: ['The last one always wins', 'The server deletes both', 'Show both versions to a person who can decide'], answer: 2, explain: 'Overwriting silently is the worst way.' },
    { q: 'Why isn\'t there a cache at Plant Clinic?', options: ['With this amount, the database is quick enough, and a cache may be outdated', 'It\'s forbidden', 'It was forgotten'], answer: 0, explain: 'What isn\'t needed should be in the record as well.' }
  ],
  project:
  {
    id: 'clinic-data-p',
    title: 'Your decision three',
    instructions: `<p>Write the record for the data of your own project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Situation: amount, and what may never go wrong', placeholder: '...', rows: 4 }, { label: '2. Decision: what goes where, and who has the truth?', placeholder: '...', rows: 4 }, { label: '3. What if part of it is gone?', placeholder: '...', rows: 4 }, { label: '4. Getting it back: how much may be lost, how often is it tried out?', placeholder: '...', rows: 4 }, { label: '5. Also looked at', placeholder: '...', rows: 4 }],
    checklist: ['There\'s exactly one truth', 'The restore has been tried out, or has a date', 'What isn\'t needed is there too'],
    model: `<p><b>Tool library.</b> 12,000 loans in three years, never the same tool twice.</p>
<p><b>SQLite</b> on our server holds the truth. Photos of the tools in the object storage.</p>
<p><b>Gone:</b> without the server, the list from this morning hangs at the counter on paper. We enter it afterwards.</p>
<p><b>Back:</b> at most one day. Tried out four times a year.</p>
<p><b>Also looked at:</b> PostgreSQL. Would be fine too, but it's one more thing to look after. Not needed: cache, search server.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
