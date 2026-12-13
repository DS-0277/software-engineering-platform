(function () {
  window.LESSONS.push({
    id: 'indexes-tradeoffs',
    title: 'Indexes and Read/Write Trade-offs',
    summary: 'Why an index makes some reads fast and every write slower, how read-heavy and write-heavy systems are shaped differently, and why storage choices follow the read/write mix.',
    sections: [
      {
        heading: 'An index is a second copy, kept sorted',
        html: `
          <p>Without an index, finding "all orders for customer 81" means scanning every order. An <b>index</b> is an extra, sorted structure that points straight to the matching rows, like the index at the back of a book. Lookups go from scanning millions of rows to a handful of steps.</p>
          <p>The cost: every write must also update every index on that data. A table with six indexes does seven writes for each insert. Indexes also take disk and memory, and memory is what keeps a database fast.</p>
          <p>(How indexes are built inside a database is the database course's subject. Here we care about the trade-off.)</p>`
      },
      {
        heading: 'Feel the trade-off',
        html: `
          <p>Move the read/write mix and the number of indexes below. Watch read latency fall and write latency climb as indexes are added, and see where the total cost is lowest for each mix.</p>`
      },
      {
        heading: 'Read-heavy and write-heavy systems',
        html: `
          <p>Most products are <b>read-heavy</b>: a product page is viewed thousands of times per purchase. These systems add indexes, caches, read replicas and precomputed views, paying at write time to make reads cheap.</p>
          <p>Some systems are <b>write-heavy</b>: sensor readings, click streams, logs, chat messages. They keep few indexes, append data in large batches, and use stores built for writes (wide-column, time-series, logs). Queries are planned around the write path, or answered by a separate copy built for reading.</p>
          <p>When reads and writes both matter, a common shape is to <b>separate them</b>: write to a store tuned for writes, then build read-optimised copies from its change stream. Chapter 6 calls this CQRS.</p>`,
        tip: 'Always ask for the read/write ratio early in a design. It decides more than almost any other number.'
      }
    ],
    mistakes: [
      'Adding an index for every query "just in case", slowing every write.',
      'Building a write-heavy system (logging, telemetry) on a store tuned for reads.',
      'Forgetting that indexes compete with data for memory.',
      'Optimising reads before knowing the read/write ratio.'
    ],
    recap: [
      'An index is an extra sorted copy that makes some reads fast.',
      'Every index makes every write slower and uses memory and disk.',
      'Read-heavy systems pay at write time; write-heavy systems keep writes cheap.',
      'Separating write and read paths lets each be tuned.',
      'Know the read/write ratio before choosing.'
    ],
    exercises: [
      {
        id: 'idx-heavy',
        kind: 'scenario',
        type: 'sort',
        title: 'Read-heavy or write-heavy?',
        instructions: '<p>Sort each system by its dominant load.</p>',
        buckets: ['Read-heavy', 'Write-heavy'],
        items: [
          { text: 'An online encyclopedia', bucket: 'Read-heavy', why: 'Few edits, huge numbers of views.' },
          { text: 'GPS pings from 200,000 delivery vans every 5 s', bucket: 'Write-heavy', why: '40,000 writes per second, rarely read one by one.' },
          { text: 'A product catalogue', bucket: 'Read-heavy', why: 'Browsing dwarfs editing.' },
          { text: 'Application logs from 3,000 servers', bucket: 'Write-heavy', why: 'Written constantly, searched occasionally.' },
          { text: 'A news home page', bucket: 'Read-heavy', why: 'Millions of views per update.' }
        ],
        hint: 'Compare how often the data changes with how often it is looked at.'
      },
      {
        id: 'idx-est',
        kind: 'estimate',
        title: 'Write amplification',
        instructions: '<p>An orders table gets 2,000 inserts per second and has 5 indexes. Each insert writes the row and updates every index. How many write operations per second does the database perform?</p>',
        answer: 12000,
        tolerance: 0.05,
        unit: 'writes/s',
        steps: 'Each insert = 1 row + 5 indexes = 6 writes. 2,000 × 6 = <b>12,000</b> per second.',
        hint: 'Row plus each index.'
      }
    ],
    quiz: [
      { q: 'Adding an index usually makes…', options: ['Some reads faster and all writes slower', 'Everything faster', 'Everything slower', 'Only writes faster'], answer: 0, explain: 'The index must be maintained on each write.' },
      { q: 'A telemetry system storing 50,000 readings/s should…', options: ['Keep few indexes and use a store built for writes', 'Index every field', 'Use a graph database', 'Cache every write'], answer: 0, explain: 'Writes dominate.' },
      { q: 'Indexes compete with data for…', options: ['Memory', 'Network ports', 'DNS', 'CPU registers only'], answer: 0, explain: 'Memory is what keeps lookups fast.' },
      { q: 'A common shape when both reads and writes are heavy is…', options: ['Separate write path and read-optimised copies', 'One store with every index', 'No indexes at all', 'Turn off writes at peak'], answer: 0, explain: 'Each path is tuned for its job.' },
      { q: 'Which number should you ask for early?', options: ['The read/write ratio', 'The office address', 'The font size', 'The number of developers'], answer: 0, explain: 'It shapes the whole data layer.' }
    ],
    project: {
      id: 'idx-project',
      kind: 'decision',
      title: 'Plan the data paths for a fitness tracker',
      instructions: '<p>A fitness watch uploads heart-rate readings every second while users exercise (peak: 300,000 users at once). Users view daily summaries and weekly charts in the app.</p>',
      prompts: [
        { label: 'The write path: where readings go and how', rows: 3 },
        { label: 'The read path: how summaries and charts are served', rows: 3 },
        { label: 'Indexes you would keep and avoid', rows: 2 }
      ],
      checklist: [
        'Write load estimated (about 300,000 writes/s at peak).',
        'A store built for appends (time-series or wide-column), with batched writes.',
        'Summaries precomputed instead of scanned at read time.',
        'Minimal indexes on the raw readings.'
      ],
      model: `<ul>
        <li><b>Write path:</b> watches batch 30 readings into one upload (10,000 uploads/s); readings append to a time-series store partitioned by user and day, with no secondary indexes.</li>
        <li><b>Read path:</b> a stream job computes per-minute and per-day summaries into a small relational table; the app reads only those.</li>
        <li><b>Indexes:</b> raw readings only by (user, time). Summaries indexed by (user, day).</li>
      </ul>`,
      hint: 'Precompute what the app shows.'
    }
  });
})();
