(function () {
  function d(nodes, edges) { return { nodes: nodes, edges: edges }; }
  var m1 = d([
    { id: 'u', type: 'client', x: 20, y: 160, label: 'Users' },
    { id: 'cdn', type: 'cdn', x: 170, y: 160, label: 'CDN (public pastes)' },
    { id: 'lb', type: 'lb', x: 320, y: 160 },
    { id: 'api', type: 'service', x: 470, y: 160, label: 'Paste API', props: { replicas: 3 } },
    { id: 'meta', type: 'db', x: 660, y: 60, label: 'Paste metadata' },
    { id: 'blob', type: 'objectstore', x: 660, y: 260, label: 'Paste bodies' }
  ], [{ from: 'u', to: 'cdn' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'meta' }, { from: 'api', to: 'blob' }]);
  var m2 = d([
    { id: 'u', type: 'client', x: 20, y: 160, label: 'Desktop + phone apps' },
    { id: 'lb', type: 'lb', x: 180, y: 160 },
    { id: 'api', type: 'service', x: 340, y: 160, label: 'Sync API', props: { replicas: 4 } },
    { id: 'meta', type: 'db', x: 540, y: 50, label: 'File + block metadata' },
    { id: 'blocks', type: 'objectstore', x: 540, y: 270, label: 'Content blocks (dedup)' },
    { id: 'notify', type: 'stream', x: 730, y: 160, label: 'Change feed' }
  ], [{ from: 'u', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'meta' }, { from: 'api', to: 'blocks' }, { from: 'api', to: 'notify', mode: 'async' }]);
  var m3 = d([
    { id: 'game', type: 'client', x: 20, y: 160, label: 'Game servers' },
    { id: 'api', type: 'service', x: 220, y: 160, label: 'Score API', props: { replicas: 3 } },
    { id: 'zset', type: 'cache', x: 440, y: 60, label: 'Sorted sets (top ranks)' },
    { id: 'q', type: 'stream', x: 440, y: 260, label: 'Score events' },
    { id: 'w', type: 'worker', x: 640, y: 260, label: 'History writer' },
    { id: 'db', type: 'db', x: 820, y: 260, label: 'Score history' }
  ], [{ from: 'game', to: 'api' }, { from: 'api', to: 'zset' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'db' }]);
  var m4 = d([
    { id: 'u', type: 'client', x: 20, y: 160, label: 'Travellers' },
    { id: 'gw', type: 'gateway', x: 180, y: 160 },
    { id: 'search', type: 'service', x: 360, y: 60, label: 'Search service', props: { replicas: 4 } },
    { id: 'idx', type: 'search', x: 560, y: 60, label: 'Hotel search index' },
    { id: 'book', type: 'service', x: 360, y: 270, label: 'Booking service', props: { replicas: 2 } },
    { id: 'inv', type: 'db', x: 560, y: 270, label: 'Room inventory' },
    { id: 'cdc', type: 'stream', x: 760, y: 160, label: 'Availability changes' }
  ], [{ from: 'u', to: 'gw' }, { from: 'gw', to: 'search' }, { from: 'gw', to: 'book' }, { from: 'search', to: 'idx' }, { from: 'book', to: 'inv' }, { from: 'inv', to: 'cdc', mode: 'async' }, { from: 'cdc', to: 'idx', mode: 'async' }]);
  var m5 = d([
    { id: 'c', type: 'client', x: 20, y: 80, label: 'Customers' },
    { id: 'r', type: 'client', x: 20, y: 280, label: 'Couriers' },
    { id: 'gw', type: 'gateway', x: 190, y: 180 },
    { id: 'order', type: 'service', x: 370, y: 80, label: 'Order service', props: { replicas: 3 } },
    { id: 'odb', type: 'db', x: 570, y: 80, label: 'Orders' },
    { id: 'track', type: 'service', x: 370, y: 280, label: 'Tracking service', props: { replicas: 4 } },
    { id: 'loc', type: 'cache', x: 570, y: 280, label: 'Live courier positions' },
    { id: 'ev', type: 'stream', x: 760, y: 180, label: 'Order events' }
  ], [{ from: 'c', to: 'gw' }, { from: 'r', to: 'gw' }, { from: 'gw', to: 'order' }, { from: 'gw', to: 'track' }, { from: 'order', to: 'odb' }, { from: 'track', to: 'loc' }, { from: 'order', to: 'ev', mode: 'async' }]);
  var m6 = d([
    { id: 'u', type: 'client', x: 20, y: 160, label: 'Teams submitting jobs' },
    { id: 'api', type: 'service', x: 200, y: 160, label: 'Scheduler API', props: { replicas: 2 } },
    { id: 'db', type: 'db', x: 400, y: 50, label: 'Job definitions + runs' },
    { id: 'q', type: 'queue', x: 400, y: 270, label: 'Due jobs' },
    { id: 'w', type: 'worker', x: 600, y: 270, label: 'Executors', props: { replicas: 10 } },
    { id: 'dlq', type: 'queue', x: 800, y: 270, label: 'Dead letters' }
  ], [{ from: 'u', to: 'api' }, { from: 'api', to: 'db' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'db' }, { from: 'w', to: 'dlq', mode: 'async' }]);

  function mock(id, n, title, brief, palette, rubric, ref, note, hint) {
    return { id: id, kind: 'design', title: 'Mock ' + n + ': ' + title, instructions: brief, palette: palette, rubric: rubric, reference: ref, referenceNote: note, hint: hint };
  }

  window.LESSONS.push({
    id: 'sd-mocks',
    title: 'Mock System Design Interviews',
    summary: 'Six timed practice interviews, each drawn on the design canvas and scored with a rubric, then compared with a reference design: a paste service, file sync, a game leaderboard, hotel search and booking, food delivery tracking and a job scheduler.',
    sections: [
      {
        heading: 'How to run a mock',
        html: `
          <p>Pick a mock, start the timer below and talk out loud through all six phases of the framework. Write requirements and estimates first (on paper is fine), then draw the design on the canvas in the Practice tab. When the clock ends, check the rubric, then open the reference and compare <i>reasoning</i>, not boxes.</p>`
      },
      {
        heading: 'Run the clock',
        html: '<p>The timer below walks you through the phases with prompts. It is the same plan as the framework lesson.</p>'
      },
      {
        heading: 'The six mocks',
        html: `
          <ol>
            <li><b>Paste service</b>: share text snippets by link, 10 M new pastes a day, mostly read.</li>
            <li><b>File sync</b>: keep folders in sync across a laptop and a phone; large files, small edits.</li>
            <li><b>Game leaderboard</b>: global top 100 and "my rank" for 50 M players, live during a tournament.</li>
            <li><b>Hotel search and booking</b>: search by city and dates; never double-book a room.</li>
            <li><b>Food delivery tracking</b>: order status and the courier moving on a map.</li>
            <li><b>Job scheduler</b>: run millions of scheduled jobs on time, at least once, with retries.</li>
          </ol>`
      },
      {
        heading: 'Scoring yourself',
        html: `
          <p>After each mock, give yourself 1-4 on each area: exploration, estimation, high-level design, depth, trade-offs and failures, communication. Track the scores over several mocks; work on the lowest area next time.</p>`,
        tip: 'Do each mock twice, a week apart. The second attempt shows what has become habit.'
      }
    ],
    mistakes: [
      'Practising without the clock.',
      'Copying the reference instead of comparing reasoning.',
      'Skipping estimates because "the canvas does not check them".',
      'Doing only the mocks you like.'
    ],
    recap: [
      'Practise with the timer and out loud.',
      'Rubric checks structure; the reference shows one good answer.',
      'Six mocks cover reads, sync, ranking, contention, tracking and scheduling.',
      'Score six areas and work on the weakest.'
    ],
    exercises: [
      mock('sdm-paste', 1, 'Paste service',
        '<p>Users create text pastes (up to 1 MB) and share links; 10 M new pastes a day, 100 reads per paste. Draw: users through a <b>CDN</b> and <b>load balancer</b> to several API instances; metadata in a <b>database</b>, paste bodies in <b>object storage</b>.</p>',
        ['client', 'cdn', 'lb', 'service', 'db', 'objectstore', 'cache', 'queue'],
        [
          { text: 'Users → CDN → load balancer → API', path: ['client', 'cdn', 'lb', 'service'], why: 'Edge caching and spread load.' },
          { text: 'Metadata in a database', edge: ['service', 'db'], why: 'Small records by key.' },
          { text: 'Bodies in object storage', edge: ['service', 'objectstore'], why: 'Blobs do not belong in the database.' },
          { text: 'API has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single instance.' }
        ], m1, '<p>Public pastes are cached at the edge; the API stores a small metadata row and the body in object storage. Expiry is a background job.</p>', 'Small rows in the DB, blobs in object storage.'),
      mock('sdm-sync', 2, 'File sync',
        '<p>Folders sync across devices; files up to 10 GB, frequent small edits. Draw a sync API (several instances behind a load balancer) storing <b>metadata</b> in a database and <b>content blocks</b> in object storage, and publishing changes <b>asynchronously</b> to a <b>stream</b> that notifies other devices.</p>',
        ['client', 'lb', 'service', 'db', 'objectstore', 'stream', 'queue', 'cache'],
        [
          { text: 'Apps → load balancer → sync API', path: ['client', 'lb', 'service'], why: 'Spread load.' },
          { text: 'Metadata in a database', edge: ['service', 'db'], why: 'Files, versions, block lists.' },
          { text: 'Blocks in object storage', edge: ['service', 'objectstore'], why: 'Upload only changed blocks.' },
          { text: 'Changes published asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Notify other devices.' }
        ], m2, '<p>Files are split into blocks identified by their hash; only changed blocks are uploaded, and identical blocks are stored once. A change feed tells other devices to pull.</p>', 'Think in blocks, not whole files.'),
      mock('sdm-board', 3, 'Game leaderboard',
        '<p>50 M players; game servers send 20,000 score updates/s during a tournament; players want the top 100 and their own rank instantly. Draw a score API writing to an in-memory <b>sorted structure</b> (cache) and sending events <b>asynchronously</b> to a <b>stream</b> that a <b>worker</b> writes into a history <b>database</b>.</p>',
        ['client', 'lb', 'service', 'cache', 'db', 'stream', 'queue', 'worker'],
        [
          { text: 'Score API updates an in-memory ranking', edge: ['service', 'cache'], why: 'Sorted sets give rank in log time.' },
          { text: 'Events go asynchronously to a stream', asyncEdge: ['service', ['stream', 'queue']], why: 'History off the hot path.' },
          { text: 'A worker persists history', path: [['stream', 'queue'], 'worker', 'db'], why: 'Durable record and rebuild source.' },
          { text: 'API has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single instance.' }
        ], m3, '<p>An in-memory sorted set answers top-N and rank queries directly; for 50 M players, shard by score range or keep exact top ranks and approximate the rest. History in the database rebuilds the sets after a failure.</p>', 'Ranks need a sorted in-memory structure.'),
      mock('sdm-hotel', 4, 'Hotel search and booking',
        '<p>Search hotels by city and dates (read-heavy, can be slightly stale); booking must never double-book a room. Draw a gateway routing to a <b>search service</b> using a <b>search index</b> and a <b>booking service</b> using the <b>inventory database</b>, with inventory changes flowing <b>asynchronously</b> into the index.</p>',
        ['client', 'gateway', 'lb', 'service', 'search', 'db', 'stream', 'queue', 'cache'],
        [
          { text: 'Gateway routes to services', path: ['client', 'gateway', 'service'], why: 'One front door.' },
          { text: 'Search uses a search index', edge: ['service', 'search'], why: 'Filters and ranking.' },
          { text: 'Booking writes to the inventory database', edge: ['service', 'db'], why: 'Strongly consistent claims.' },
          { text: 'Index is updated asynchronously from changes', asyncEdge: [['db', 'stream', 'queue'], ['search', 'stream', 'queue']], why: 'Keep search fresh without coupling.' },
          { text: 'At least two services', has: 'service', min: 2, why: 'Search and booking scale differently.' }
        ], m4, '<p>Search is eventually consistent and heavily cached; booking re-checks availability with a conditional write in the inventory database, so a stale search result can never cause a double booking.</p>', 'Separate the stale-tolerant read path from the strict write path.'),
      mock('sdm-food', 5, 'Food delivery tracking',
        '<p>Customers see order status and the courier moving; couriers send positions every 5 s. Draw a gateway to an <b>order service</b> (orders in a database, events <b>asynchronously</b> to a stream) and a separate <b>tracking service</b> keeping live positions in a <b>cache</b>.</p>',
        ['client', 'gateway', 'lb', 'service', 'db', 'cache', 'stream', 'queue', 'worker'],
        [
          { text: 'At least two services', has: 'service', min: 2, why: 'Orders and tracking have different load and durability.' },
          { text: 'Orders stored in a database', edge: ['service', 'db'], why: 'Durable.' },
          { text: 'Positions in memory', edge: ['service', 'cache'], why: 'Overwritten every few seconds.' },
          { text: 'Order events published asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Notifications, analytics.' },
          { text: 'Clients go through a gateway', path: ['client', 'gateway', 'service'], why: 'Auth and routing.' }
        ], m5, '<p>Order state is durable and evented; courier positions are a firehose kept in memory and pushed to the one customer watching that order over a persistent connection.</p>', 'Precious state versus disposable state.'),
      mock('sdm-sched', 6, 'Job scheduler',
        '<p>Teams schedule millions of jobs (cron-like and one-off); each must run on time, at least once, with retries. Draw an API storing definitions and runs in a <b>database</b>, putting due jobs <b>asynchronously</b> on a <b>queue</b> consumed by <b>executor workers</b>, with failed jobs going to a <b>dead-letter queue</b>.</p>',
        ['client', 'lb', 'service', 'db', 'queue', 'stream', 'worker', 'cache'],
        [
          { text: 'API stores jobs in a database', edge: ['service', 'db'], why: 'Definitions and run history.' },
          { text: 'Due jobs go asynchronously to a queue', asyncEdge: ['service', 'queue'], why: 'Decouple timing from execution.' },
          { text: 'Workers execute jobs', edge: ['queue', 'worker'], why: 'Scale executors.' },
          { text: 'Failures go to a dead-letter queue', asyncEdge: ['worker', 'queue'], why: 'Do not retry forever.' },
          { text: 'At least 2 executors', prop: { type: 'worker', key: 'replicas', min: 2 }, why: 'No single executor.' }
        ], m6, '<p>A scheduler loop (with leader election) finds due jobs by time-partitioned index and enqueues them; executors run them idempotently with leases, retry with backoff and send poison jobs to a dead-letter queue. Run records give history and alerting.</p>', 'Separate "when" (scheduler) from "do" (executors).')
    ],
    quiz: [
      { q: 'After a mock, you should compare your design with the reference by…', options: ['Reasoning and trade-offs, not identical boxes', 'Counting boxes', 'Copying it', 'Ignoring it'], answer: 0, explain: 'Many good answers exist.' },
      { q: 'A leaderboard\'s "my rank" query is best served by…', options: ['An in-memory sorted structure', 'A full table scan', 'A CDN', 'A queue'], answer: 0, explain: 'Rank in log time.' },
      { q: 'File sync uploads less data by…', options: ['Splitting files into blocks and sending only changed ones', 'Compressing the whole disk', 'Using a bigger server', 'Uploading every hour'], answer: 0, explain: 'Block-level dedup.' },
      { q: 'Hotel search can be eventually consistent because…', options: ['Booking re-checks availability atomically', 'Nobody books hotels', 'Indexes are always exact', 'Caches never go stale'], answer: 0, explain: 'Strict path protects correctness.' },
      { q: 'A job scheduler runs jobs "at least once", so jobs should be…', options: ['Idempotent', 'Very long', 'Run twice deliberately', 'Stored in memory only'], answer: 0, explain: 'Duplicates are possible.' }
    ],
    project: {
      id: 'sdm-project',
      kind: 'decision',
      title: 'Your mock score sheet',
      instructions: '<p>Run three mocks with the timer. Score yourself 1-4 on each of the six areas and plan what to practise next.</p>',
      prompts: [
        { label: 'Scores for mock A, B and C', rows: 4 },
        { label: 'Weakest area and why', rows: 2 },
        { label: 'Practice plan for next week', rows: 3 }
      ],
      checklist: [
        'Six areas scored for three mocks.',
        'A specific weakness identified.',
        'A concrete practice plan (which lessons, which mocks).'
      ],
      model: '<p>Example: estimation consistently 2/4 (slow, never used). Plan: two estimation drills a day from the Clarifying lesson, and end every estimate with a "so…" sentence in the next three mocks.</p>',
      hint: 'Be honest; the sheet is for you.'
    }
  });
})();
