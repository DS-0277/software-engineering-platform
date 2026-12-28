window.LESSONS.push({
  id: 'fix-storage',
  title: 'Fix-it set: the wrong storage',
  summary: 'Five stacks with the wrong storage.',
  sections: [
    {
      heading: 'Five calls for help',
      html: `
<p>Five teams have a storage that doesn't fit. Each one was chosen with a reason that sounded good: "everybody uses it", "it's so fast", "we knew it already".</p>
<p>Go about it in the same way each time:</p>
<ol><li>Read the brief. <b>What exactly hurts?</b></li><li>Rule out what fails a need.</li><li>Choose from what's left, and say what it depends on.</li></ol>
`,
      tip: 'Before you change the database, ask: "Is it the database, or how we use it?" In half of all cases, an index is missing.'
    }
  ],
  exercises: [
    {
      id: 'fix-storage-1',
      title: 'Ticket 1: two bookings for the same court',
      instructions: `<p>A tennis club has its bookings in a <b>shared spreadsheet</b>. On Saturdays, two pairs regularly stand on the same court. 15 people type at the same time.</p>`,
      kind: 'stack',
      from: 'data', only: ['pg', 'sheet', 'redis', 'dynamo'], can: ['out', 'pick'], why: 'What does it depend on here?',
needs: [
  { id: 'rule', t: 'A court can never be booked twice for the same hour, even if two click in the same second, and the storage itself watches over it', no: { sheet: 'Two people overwrite each other, and nothing stops them.', redis: 'It\'s made for speed and for things that may be lost, not for keeping bookings for years.' } },
  { id: 'ask', t: 'The board wants to ask new questions at any time ("Who plays the most on Tuesdays?")', no: { dynamo: 'Only questions that you prepared for are quick there.' } }
],
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'pg'); } }
    ],
      solution: `out sheet rule
out redis rule
out dynamo ask
pick pg`
    },
    {
      id: 'fix-storage-2',
      title: 'Ticket 2: the app in the mountains',
      instructions: `<p>A hiking app stores its routes in a database <b>on the internet</b>. In the mountains there's no signal, and the list is empty.</p>`,
      kind: 'stack',
      from: 'data', only: ['pg', 'sqlite', 'mongo', 'dynamo'], can: ['out', 'pick'], why: 'What does it depend on here?',
needs: [
  { id: 'off', t: 'The routes can be read and changed on the phone itself, for days without a signal', no: { pg: 'It\'s a server. Without a signal, the phone can\'t reach it.', mongo: 'It\'s a server. Without a signal, the phone can\'t reach it.', dynamo: 'It only exists in the cloud.' }, yes: { sqlite: 'It\'s a file on the phone.' } }
],
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'sqlite'); } }
    ],
      ask: [
      { q: 'Does the server still need a database as well?', options: [['Yes, on every mountain hut', 'Nice idea.'], ['No, SQLite is enough', 'And when the phone falls into a stream?'], ['Yes: there the truth is kept, and it\'s synchronised when there\'s a signal', 'As with Paul\'s front desk.']], answer: 2 }
    ],
      solution: `out pg off
out mongo off
out dynamo off
pick sqlite`
    },
    {
      id: 'fix-storage-3',
      title: 'Ticket 3: gone after the restart',
      instructions: `<p>A shop keeps its <b>shopping baskets and orders</b> in Redis. "It's so fast!" After a power cut, 40 paid orders are gone.</p>`,
      kind: 'stack',
      from: 'data', only: ['redis', 'pg', 'sheet', 'sqlite'], can: ['out', 'pick'], why: 'What goes where?',
needs: [
  { id: 'keep', t: 'A paid order survives every power cut', no: { redis: 'It keeps its data in memory first. In the usual setting, the last seconds are gone after a power cut.' } },
  { id: 'many', t: 'Four servers write orders at the same time', no: { sqlite: 'One file on one machine isn\'t made for four servers.', sheet: 'Even two people at once are too many for it.' } }
],
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen for the orders', f: function (s, h) { return (h.pick === 'pg'); } }
    ],
      ask: [
      { q: 'Does Redis have to go completely?', options: [['Yes, never again', 'It wasn\'t Redis that made the mistake.'], ['No. For things that may be lost, such as counting visitors or keeping a page for a minute, it\'s still good', 'Every tool in its place.'], ['No, we\'ll simply buy a battery for the server', 'Then something else happens.']], answer: 1 }
    ],
      solution: `out redis keep
out sqlite many
out sheet many
pick pg`
    },
    {
      id: 'fix-storage-4',
      title: 'Ticket 4: only prepared questions',
      instructions: `<p>A start-up has chosen DynamoDB "because it grows without end". There are 900 customers. Every week, sales has a new question, and every time a developer needs two days for it.</p>`,
      kind: 'stack',
      from: 'data', only: ['dynamo', 'mongo', 'pg', 'redis'], can: ['out', 'pick'], why: 'Which reason was wrong back then?',
needs: [
  { id: 'free', t: 'New questions over several kinds of things (customers, orders, visits) in a minute, without rebuilding anything', no: { dynamo: 'It answers quickly what was prepared as a key. Everything else has to be rebuilt.', redis: 'It finds by key and nothing else.', mongo: 'It can answer more than the other two, but linking several collections is laborious.' }, yes: { pg: 'That\'s exactly what SQL is made for.' } }
],
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'pg'); } }
    ],
      ask: [
      { q: 'When would DynamoDB have been the right choice?', options: [['With enormous amounts and a few questions that are always the same', 'For example: "the shopping basket of customer 4711", a million times a minute.'], ['As soon as you have a cloud account', 'That isn\'t a need.'], ['Never', 'Very large services run on it.']], answer: 0 }
    ],
      solution: `out dynamo free
out redis free
out mongo free
pick pg`
    },
    {
      id: 'fix-storage-5',
      title: 'Ticket 5: 214 empty columns',
      instructions: `<p>A museum stores its objects in a table: vases, films, letters, dinosaurs. Each kind has its own details. The table has <b>214 columns</b>, and nearly all of them are empty. For a new kind, somebody has to rebuild it each time.</p>`,
      kind: 'stack',
      from: 'data', only: ['mysql', 'pg', 'mongo', 'sheet', 'redis'], can: ['out', 'weight', 'pick'], weights: { safe: 0, ask: 0, ease: 3, grow: 3, form: 0 }, why: 'There are two good answers here. Why yours?',
needs: [
  { id: 'loan', t: 'Loans to other museums have to be exact, with proof for the insurance', no: { sheet: 'Anybody can overwrite anything, and nobody notices.', redis: 'What\'s in memory isn\'t proof.' } }
],
      goals: [
      { t: 'Two fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Loose shape" counts 5, "Keeps data right" at least 3', f: function (s, h) { return (h.weight('form') === 5 && h.weight('safe') >= 3); } },
      { t: 'A good one is chosen, with a reason of at least ten words', f: function (s, h) { return (['pg','mongo'].includes(h.pick) && h.why >= 10); } }
    ],
      hint: 'Documents are a good fit. But PostgreSQL can store loose details as JSON in one column too, and stays strict with the loans.',
      solution: `out sheet loan
out redis loan
weight form 5
weight safe 4
weight ask 4
pick pg
why text The loans stay in strict tables, and the special details of each kind go into one JSON column. MongoDB would work too.`
    }
  ],
  quiz: [
    { q: 'A page is slow. Is the database the wrong one?', options: ['Yes, nearly always', 'Not necessarily. Often an index is missing, or it\'s asked too many times', 'Only if it\'s old'], answer: 1, explain: 'First look at how it\'s used.' },
    { q: 'Which reason for a storage is a weak one?', options: ['"It has to work without a signal"', '"Never two bookings for one slot"', '"It grows without end", with 900 customers'], answer: 2, explain: 'That\'s an answer to a question that nobody has.' },
    { q: 'What do you do with a storage that was used wrongly?', options: ['Use it for what it\'s good at, and move the rest', 'Throw it away', 'Buy a larger server for it'], answer: 0, explain: 'Redis is still wonderful for things that may be lost.' }
  ],
  project:
  {
    id: 'fix-storage-p',
    title: 'Your own wrong shelf',
    instructions: `<p>Think of data that are kept in the wrong place: in a firm, a club, at home.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is where, and what hurts?', placeholder: '...', rows: 4 }, { label: '2. Why was it chosen back then?', placeholder: '...', rows: 4 }, { label: '3. What would be enough to repair it, without a new storage?', placeholder: '...', rows: 4 }, { label: '4. If that isn\'t enough: where to, and how do the data get there?', placeholder: '...', rows: 4 }],
    checklist: ['The reason back then is described kindly', 'I looked for the small repair first', 'The move has a plan'],
    model: `<p><b>What:</b> our family photos are in three phones, two laptops and one cloud. Nobody finds anything.</p>
<p><b>Back then:</b> each phone suggested its own place.</p>
<p><b>Small repair:</b> one shared album, from today on. Everything old stays where it is.</p>
<p><b>Not enough?</b> On rainy Sundays, one year after the other moves into the shared one. Copy first, look, then delete.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
