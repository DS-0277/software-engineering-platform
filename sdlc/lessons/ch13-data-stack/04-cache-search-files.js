window.LESSONS.push({
  id: 'cache-search-files',
  title: 'Cache, search and files',
  summary: 'Helpers beside the main database.',
  sections: [
    {
      heading: 'Three helpers',
      html: `
<p><b>Cache:</b> a small note beside the telephone. What's asked for often is kept close by, so you don't have to walk to the archive every time. Fast, but <b>it may be outdated</b>.</p>
<p><b>Search:</b> people type "fren brwn tips" and still want to find the right thing. A search index knows words, their forms and typing mistakes. PostgreSQL can do quite a bit of it. Specialists are Meilisearch, Typesense, OpenSearch and Elasticsearch.</p>
<p><b>Files:</b> photos, PDFs, videos. They belong in an <b>object storage</b> (S3 and many others that work the same way): cheap, almost endless, and the database only keeps the name.</p>
`
    },
    {
      heading: 'The famous hard problem',
      html: `
<p>There's an old joke: there are only two hard things in computer science, naming things and <b>knowing when a cache is outdated</b>.</p>
<p>Example: free times are kept in the cache for five minutes. At 9:00 somebody books 10:20. Until 9:05 the page still offers 10:20 to everybody. For opening hours, five minutes are fine. For free times, they aren't.</p>
<p>So before every cache, ask: <b>how old may this be, and what happens if it's wrong?</b> If you can't answer that, leave it out. Often an index in the database is enough (Lesson 12.5).</p>
`
    },
    {
      heading: 'Photos without a detour',
      html: `
<p>A customer's photo doesn't have to go through your server. The server hands out a <b>ticket</b> that's valid for a few minutes ("signed address"), and the phone sends the photo directly into the storage. The same when looking at it: a ticket, five minutes, only for this person. Never an address that everybody can guess.</p>
`,
      tip: 'A helper may fail without the clinic standing still. Test it: switch off the cache. Does the page still work, only a little slower? Then it\'s a helper. If not, it has secretly become a second truth.'
    }
  ],
  exercises: [
    {
      id: 'cache-search-files-1',
      title: 'How old may it be?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A day is fine', 'Not at all', 'A few minutes'],
      items: [
      { text: 'The care instructions for ferns', bucket: 'A day is fine', why: 'Change twice a year.' },
      { text: 'Whether 10:20 is still free, at the moment of booking', bucket: 'Not at all', why: 'Always ask the database.' },
      { text: 'The number of customers on Rosa\'s overview', bucket: 'A few minutes', why: 'She won\'t notice.' },
      { text: 'Whether this person may see this photo', bucket: 'Not at all', why: 'Rights are never guessed.' },
      { text: 'The opening hours', bucket: 'A day is fine', why: 'And if they change, you clear the note.' },
      { text: '"Our most popular plants this week"', bucket: 'A few minutes', why: 'Nobody gets hurt.' }
    ]
    },
    {
      id: 'cache-search-files-2',
      title: '"The search is slow"',
      instructions: `<p>Lena looks for a customer by name. With 3,000 customers it takes two seconds. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Introduce Elasticsearch', why: 'A server with 4 GB for 3,000 names?' },
      { text: 'Look at the question to the database: is an index missing?', why: '3,000 rows is nothing. With an index, it takes a millisecond.' },
      { text: 'A cache in front of it', why: 'Then the first search is slow, and the second one is outdated.' },
      { text: 'Tell Lena to type faster', why: 'She isn\'t the slow one.' }
    ],
      answer: 1,
      explain: 'First the simplest cause. A new helper comes at the very end.'
    }
  ],
  quiz: [
    { q: 'What do you have to ask before every cache?', options: ['How large is it?', 'How old may this be, and what happens if it\'s wrong?', 'What colour is it?'], answer: 1, explain: 'For opening hours it\'s harmless, for free times it isn\'t.' },
    { q: 'Where do photos belong?', options: ['In an object storage. The database keeps the name', 'In a table', 'In an email to Lena'], answer: 0, explain: 'Otherwise every backup grows by all photos.' },
    { q: 'How do you recognise a real helper?', options: ['It\'s expensive', 'It\'s fast', 'If it fails, everything still works, only more slowly'], answer: 2, explain: 'Otherwise it has become a second truth.' }
  ],
  project:
  {
    id: 'cache-search-files-p',
    title: 'Helpers for your project',
    instructions: `<p>Decide for each helper: yes, no, or later?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Cache: for what? How old may it be? What if it\'s wrong?', placeholder: '...', rows: 4 }, { label: '2. Search: is the database enough?', placeholder: '...', rows: 4 }, { label: '3. Files: what, where, who may see them, when are they deleted?', placeholder: '...', rows: 4 }, { label: '4. What happens if each of them fails?', placeholder: '...', rows: 4 }],
    checklist: ['At least one "no" or "later"', 'Files have a date on which they\'re deleted', 'Without helpers it still works, only more slowly'],
    model: `<p><b>Cache:</b> no. 40 requests an hour. The pages with tools are only 200, the database does that in 3 ms.</p>
<p><b>Search:</b> the database. "drill" also finds "cordless drill". Later: typing mistakes.</p>
<p><b>Files:</b> a photo per tool, in the object storage. Everybody may see it. Deleted with the tool.</p>
<p><b>Failure:</b> without photo storage there's a grey picture with the name. Lending goes on.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
