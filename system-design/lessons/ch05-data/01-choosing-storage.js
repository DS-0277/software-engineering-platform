(function () {
  window.LESSONS.push({
    id: 'choosing-storage',
    title: 'Choosing Storage',
    summary: 'The main families of data stores seen as infrastructure: relational, key-value, document, wide-column, graph, search, time-series and object storage. What each is good at, what it costs, and how to shortlist.',
    sections: [
      {
        heading: 'Storage is a design decision',
        html: `
          <p>In system design, the database is a box on the diagram with a shape, a capacity and failure modes. You do not need to know how it stores bytes on disk, but you do need to know what <b>kind</b> of store fits the data and the access pattern, because changing it later is one of the most expensive migrations there is.</p>
          <p>Start from the questions, not the product names:</p>
          <ul>
            <li>What does one record look like, and how do records relate to each other?</li>
            <li>How is data read: by key, by range, by search text, by relationship, by time?</li>
            <li>How much data, how many reads and writes per second, and how will it grow?</li>
            <li>Which operations must be all-or-nothing, and how fresh must reads be?</li>
          </ul>
          <p>(How to model tables and write queries belongs to the database course on another shelf. Here we only need the families and their trade-offs.)</p>`
      },
      {
        heading: 'The families',
        html: `
          <table class="tbl">
            <tr><th>Family</th><th>Good at</th><th>Costs</th></tr>
            <tr><td><b>Relational</b></td><td>Structured data with relationships, flexible queries, multi-row transactions</td><td>Scaling writes past one machine takes work (sharding)</td></tr>
            <tr><td><b>Key-value</b></td><td>Get and put by key, very fast, scales out easily</td><td>No queries beyond the key</td></tr>
            <tr><td><b>Document</b></td><td>Self-contained records (a whole order with its lines) read together</td><td>Joins and cross-document transactions are weaker</td></tr>
            <tr><td><b>Wide-column</b></td><td>Huge write volumes, rows found by partition key and sorted within it</td><td>You design tables around queries; few ad-hoc queries</td></tr>
            <tr><td><b>Graph</b></td><td>Many-hop relationships (friends of friends, fraud rings)</td><td>Niche; harder to scale out</td></tr>
            <tr><td><b>Search index</b></td><td>Full-text search, ranking, facets</td><td>Not a source of truth; fed from another store</td></tr>
            <tr><td><b>Time-series</b></td><td>Metrics and readings appended by time, downsampling</td><td>Built for append and range by time only</td></tr>
            <tr><td><b>Object storage</b></td><td>Files, images, video, backups; cheap and practically unlimited</td><td>Whole-object reads and writes, higher latency</td></tr>
          </table>
          <p>Use the picker below: answer questions about your data and watch the shortlist change.</p>`
      },
      {
        heading: 'Polyglot persistence',
        html: `
          <p>Large systems use several stores, each for what it does best. A shop might keep orders in a relational database, sessions in a key-value store, product search in a search index, images in object storage and metrics in a time-series store.</p>
          <p>Every extra store has a price: another thing to run, back up, secure and keep in sync. The data that feeds a search index or a cache must flow from the source of truth, usually through change events. A good rule: <b>one source of truth per piece of data</b>, and every other copy is derived from it and can be rebuilt.</p>`,
        tip: 'A boring relational database is the right default for most new systems. Reach for another family when a specific access pattern or scale demands it, and say which.'
      }
    ],
    mistakes: [
      'Picking a store by popularity instead of by access pattern.',
      'Using a search index or cache as the only copy of data.',
      'Adding a new kind of store for a small feature that the existing database handles fine.',
      'Storing large files (images, video) inside a database instead of object storage.'
    ],
    recap: [
      'Choose storage from the data shape, access pattern, scale and consistency needs.',
      'Relational is the flexible default; key-value is fastest by key; document stores keep records together.',
      'Wide-column handles huge write volumes; graph handles many-hop relationships.',
      'Search, time-series and object stores each serve one pattern very well.',
      'Each piece of data has one source of truth; other stores are derived copies.'
    ],
    exercises: [
      {
        id: 'stor-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Match workloads to stores',
        instructions: '<p>Put each workload into the family that fits it best.</p>',
        buckets: ['Relational', 'Key-value', 'Search index', 'Object storage', 'Time-series'],
        items: [
          { text: 'Bank accounts and transfers between them', bucket: 'Relational', why: 'Relationships and multi-row transactions.' },
          { text: 'Shopping-cart contents looked up by session id', bucket: 'Key-value', why: 'One key, one value, very fast.' },
          { text: '"Find products matching red running shoes"', bucket: 'Search index', why: 'Full-text search and ranking.' },
          { text: 'User-uploaded profile photos', bucket: 'Object storage', why: 'Large binary files, cheap at scale.' },
          { text: 'CPU usage of 5,000 servers every 10 seconds', bucket: 'Time-series', why: 'Appended by time, queried by time range.' },
          { text: 'Invoices with customers, line items and payments', bucket: 'Relational', why: 'Structured and related.' }
        ],
        hint: 'Ask how each is read.'
      },
      {
        id: 'stor-truth',
        kind: 'scenario',
        type: 'choice',
        title: 'Where is the truth?',
        instructions: '<p>Products are stored in a relational database and copied into a search index. The index and the database disagree about a price. Which is right, and what should happen?</p>',
        options: [
          { text: 'The search index; copy it back to the database.', why: 'The index is a derived copy.' },
          { text: 'The database; the index should be updated (or rebuilt) from it.', why: 'Yes. Derived copies follow the source of truth.' },
          { text: 'Whichever was updated last.', why: 'Hard to know and not how sources of truth work.' },
          { text: 'Neither; ask the user.', why: 'The system must know its source of truth.' }
        ],
        answer: 1,
        hint: 'One source of truth per piece of data.'
      }
    ],
    quiz: [
      { q: 'Which store fits "get the value for this key" at huge scale?', options: ['Key-value', 'Graph', 'Search index', 'Time-series'], answer: 0, explain: 'Simplest access pattern, easiest to scale.' },
      { q: 'User-uploaded videos belong in…', options: ['Object storage', 'A relational table column', 'A search index', 'A cache'], answer: 0, explain: 'Cheap, practically unlimited, built for large files.' },
      { q: 'A search index should usually be…', options: ['A derived copy fed from the source of truth', 'The only copy of the data', 'Written by users directly', 'Replaced by a cache'], answer: 0, explain: 'It can be rebuilt from the source.' },
      { q: 'A good default for a new system with related, structured data is…', options: ['A relational database', 'A graph database', 'Object storage', 'A time-series store'], answer: 0, explain: 'Flexible queries and transactions.' },
      { q: 'Polyglot persistence means…', options: ['Using several kinds of stores, each for what it does best', 'Translating data into many languages', 'One database for everything', 'Storing data in code'], answer: 0, explain: 'With the cost of running each one.' }
    ],
    project: {
      id: 'stor-project',
      kind: 'decision',
      title: 'Storage for a recipe app',
      instructions: '<p>A recipe app has users, recipes (title, steps, ingredients), photos and videos, comments, full-text search ("vegan curry under 30 minutes") and a "people who cooked this also cooked" feature. Choose the stores.</p>',
      prompts: [
        { label: 'Each kind of data and the store that holds it', rows: 4 },
        { label: 'The source of truth and how other stores stay in sync', rows: 3 },
        { label: 'What you would NOT add yet, and why', rows: 2 }
      ],
      checklist: [
        'Users, recipes and comments in one primary store.',
        'Photos and videos in object storage, served through a CDN.',
        'Search in a search index fed from the primary store.',
        'A clear source of truth and a sync path for every copy.',
        'At least one store deliberately left out until needed.'
      ],
      model: `<ul>
        <li><b>Relational database:</b> users, recipes, ingredients, comments (source of truth).</li>
        <li><b>Object storage + CDN:</b> photos and videos; the database stores only their keys.</li>
        <li><b>Search index:</b> recipes, updated from database change events; can be rebuilt.</li>
        <li><b>Not yet:</b> a graph database for "also cooked". Start with a nightly job that computes the top related recipes into a table; add a graph store only if the feature grows.</li>
      </ul>`,
      hint: 'Start with one primary store and add others only for patterns it cannot serve.'
    }
  });
})();
