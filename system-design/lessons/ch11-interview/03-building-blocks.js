(function () {
  window.LESSONS.push({
    id: 'building-blocks',
    title: 'Building-Block Cheat Sheet',
    summary: 'Every building block in this course on one page: when to reach for it, what it costs you, and the one-line trade-off to say out loud in an interview. Search the block library to drill yourself.',
    sections: [
      {
        heading: 'The block library',
        html: '<p>Search or filter the library below. Each card says when to use the block, the trade-off, and the chapter that covers it.</p>'
      },
      {
        heading: 'Matching problems to blocks',
        html: `
          <table class="tbl">
            <tr><th>Problem</th><th>First block to reach for</th></tr>
            <tr><td>Reads dominate, same answers asked often</td><td>Cache (and CDN for static or public content)</td></tr>
            <tr><td>Too many requests for one server</td><td>Load balancer + stateless replicas</td></tr>
            <tr><td>One database cannot hold the writes or data</td><td>Sharding (after replicas and caching)</td></tr>
            <tr><td>Slow work inside a user request</td><td>Queue + workers</td></tr>
            <tr><td>Many consumers need the same events</td><td>Pub/sub or an event log (stream)</td></tr>
            <tr><td>Big files</td><td>Object storage + CDN</td></tr>
            <tr><td>Search by words or filters</td><td>Search index fed by change events</td></tr>
            <tr><td>A dependency fails or slows down</td><td>Timeouts, retries with backoff, circuit breaker, fallback</td></tr>
            <tr><td>Too much traffic from one client</td><td>Rate limiter at the gateway</td></tr>
            <tr><td>A multi-service business transaction</td><td>Saga with compensations, idempotent steps</td></tr>
          </table>`
      },
      {
        heading: 'One-line trade-offs',
        html: `
          <ul>
            <li><b>Cache</b>: fast reads, but stale data and a cold-start risk.</li>
            <li><b>Replicas</b>: more reads and availability, but replication lag.</li>
            <li><b>Sharding</b>: scales writes, but cross-shard queries and rebalancing are hard.</li>
            <li><b>Queue</b>: smooths spikes and decouples, but eventual results and duplicate delivery.</li>
            <li><b>Strong consistency</b>: simple to reason about, but slower and less available during partitions.</li>
            <li><b>Microservices</b>: independent teams and scaling, but network failures and operational cost.</li>
          </ul>`,
        tip: 'Every block you add should come with its downside in the same sentence. That is what "knows trade-offs" sounds like.'
      }
    ],
    mistakes: [
      'Adding blocks without saying what problem they solve.',
      'Naming a block without its downside.',
      'Reaching for sharding before caching and replicas.',
      'Using a queue where the user needs an immediate answer.'
    ],
    recap: [
      'Each block solves a specific problem.',
      'Say the trade-off with the block.',
      'Simplest fix first: cache, replicas, then sharding.',
      'Async blocks for slow work and many consumers; object storage for big files.'
    ],
    exercises: [
      {
        id: 'blk-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Which block?',
        instructions: '<p>Sort each problem to the first block you would reach for.</p>',
        buckets: ['Cache or CDN', 'Queue + workers', 'Object storage', 'Rate limiter'],
        items: [
          { text: 'Product pages read 10,000 times for every update', bucket: 'Cache or CDN', why: 'Read-heavy, repeated answers.' },
          { text: 'Sending a welcome email makes sign-up slow', bucket: 'Queue + workers', why: 'Move slow work out of the request.' },
          { text: 'Users upload 4 GB videos', bucket: 'Object storage', why: 'Big files belong there.' },
          { text: 'One API key sends 5,000 requests/s', bucket: 'Rate limiter', why: 'Protect the system per client.' },
          { text: 'Monthly report generation takes 20 minutes', bucket: 'Queue + workers', why: 'Background job.' },
          { text: 'Same logo image fetched worldwide', bucket: 'Cache or CDN', why: 'Static content at the edge.' }
        ],
        hint: 'What is the problem: reads, slow work, size or abuse?'
      },
      {
        id: 'blk-trade',
        kind: 'scenario',
        type: 'choice',
        title: 'Name the downside',
        instructions: '<p>You add read replicas to handle more reads. Which downside should you mention?</p>',
        options: [
          { text: 'Reads may return slightly old data (replication lag).', why: 'Yes. And read-your-writes may need the primary.' },
          { text: 'Writes become impossible.', why: 'The primary still takes writes.' },
          { text: 'You can no longer use a cache.', why: 'They work together.' },
          { text: 'There is no downside.', why: 'Every block has one.' }
        ],
        answer: 0,
        hint: 'Copies take time to catch up.'
      }
    ],
    quiz: [
      { q: 'Before sharding a database you should usually try…', options: ['Caching and read replicas', 'Microservices', 'A new language', 'Deleting data'], answer: 0, explain: 'Simplest fixes first.' },
      { q: 'A queue\'s main trade-off is…', options: ['Results arrive later and messages may be delivered twice', 'It makes everything synchronous', 'It loses all data', 'It needs a CDN'], answer: 0, explain: 'Eventual and at-least-once.' },
      { q: 'Big files belong in…', options: ['Object storage', 'The relational database', 'The cache only', 'Logs'], answer: 0, explain: 'Cheap and durable.' },
      { q: 'Search by words is best served by…', options: ['A search index fed by change events', 'LIKE queries on the primary', 'A queue', 'A CDN'], answer: 0, explain: 'Purpose-built index.' },
      { q: 'Mentioning a downside with each block shows…', options: ['You understand trade-offs', 'Lack of confidence', 'Nothing', 'Poor design'], answer: 0, explain: 'That is what is scored.' }
    ],
    project: {
      id: 'blk-project',
      kind: 'decision',
      title: 'Your personal block deck',
      instructions: '<p>Pick the eight blocks you find hardest to explain. For each write: when to use it, the trade-off, and a real system that uses it.</p>',
      prompts: [
        { label: 'Blocks 1-4', rows: 5 },
        { label: 'Blocks 5-8', rows: 5 }
      ],
      checklist: [
        'Eight blocks with when, trade-off and example.',
        'Trade-offs are specific, not "it is complex".',
        'Examples come from this course\'s case studies.'
      ],
      model: '<p>Example card: <b>Event log</b>: when many consumers must read the same ordered events and replay them. Trade-off: partitions limit ordering to one key, and consumers must track offsets and handle duplicates. Example: the news feed fan-out and the metrics platform.</p>',
      hint: 'Use the library widget to start.'
    }
  });
})();
