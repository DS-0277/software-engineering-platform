(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Shortener API' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Links DB' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'cdn', type: 'cdn', x: 170, y: 160, label: 'Edge (301 cache)' },
      { id: 'lb', type: 'lb', x: 320, y: 160 },
      { id: 'api', type: 'service', x: 470, y: 160, label: 'Redirect + create API', props: { replicas: 4 } },
      { id: 'cache', type: 'cache', x: 640, y: 60, label: 'Hot links' },
      { id: 'db', type: 'db', x: 820, y: 160, label: 'Links DB (sharded by code)' },
      { id: 'q', type: 'stream', x: 640, y: 290, label: 'Click events' },
      { id: 'an', type: 'worker', x: 820, y: 290, label: 'Analytics' }
    ],
    edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'an', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'url-shortener',
    title: 'Case Study: URL Shortener',
    summary: 'Design a service like a link shortener end to end: requirements, estimates, an API, short-code generation, a read-heavy redirect path with caching, click analytics, and what changes at 10x.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> create a short link for a long URL (optionally with a custom alias and expiry); visiting the short link redirects to the long URL; owners see click counts.</p>
          <p><b>Non-functional:</b> redirects must be fast (p99 under 50 ms at the edge) and highly available (a broken short link in a printed poster cannot be fixed); short codes must be unique and hard to guess in sequence; reads vastly outnumber writes.</p>
          <p><b>Out of scope</b> for this version: link previews, malware scanning details, user accounts beyond an API key.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>100 million new links per month ≈ <b>40 writes/s</b> average, maybe 200/s at peak.</li>
            <li>Read:write ratio about 100:1 → ~4,000 redirects/s average, <b>40,000/s at peak</b> (viral links spike).</li>
            <li>Storage: 500 bytes per link × 100 M × 12 months × 5 years = <b>3 TB</b>: modest.</li>
            <li>Code length: base-62 characters (a-z, A-Z, 0-9). 62⁷ ≈ 3.5 trillion codes, plenty for 6 billion links.</li>
          </ul>`
      },
      {
        heading: 'API and data',
        html: `
          <ul>
            <li><code>POST /links { url, alias?, expiresAt? } → { code, shortUrl }</code></li>
            <li><code>GET /{code} → 301 or 302 redirect to the long URL</code></li>
            <li><code>GET /links/{code}/stats → { clicks, byDay }</code></li>
          </ul>
          <p>Data: one record per link: <code>code (key), longUrl, ownerId, createdAt, expiresAt</code>. Every redirect is a lookup by key, so a key-value store or a relational table with the code as primary key both work. Click events go to a separate analytics store.</p>
          <p><b>301 or 302?</b> A 301 (permanent) lets browsers and edges cache the redirect, cutting load, but you then cannot count every click or change the target. A 302 (temporary) passes every click through you. Many shorteners use 302 for analytics, or 301 with short edge caching.</p>`
      },
      {
        heading: 'High-level design',
        html: `
          <p>Step through the design: creating a link, redirecting via the cache, a cache miss, and clicks flowing to analytics asynchronously so they never slow a redirect.</p>`
      },
      {
        heading: 'Deep dive: generating codes',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>How</th><th>Trade-off</th></tr>
            <tr><td><b>Hash the URL</b></td><td>Take the first 7 characters of a hash of the long URL</td><td>Same URL → same code (nice), but collisions must be detected and retried</td></tr>
            <tr><td><b>Counter + base-62</b></td><td>A global counter (or ranges handed to each server) encoded in base 62</td><td>No collisions; sequential codes are guessable unless shuffled</td></tr>
            <tr><td><b>Random + check</b></td><td>Random 7-character code, insert if unused</td><td>Simple, unguessable; rare collisions retried</td></tr>
          </table>
          <p>A common production choice: each API server reserves a block of 10,000 ids from a counter service, encodes them in base 62 after a reversible shuffle, so servers never coordinate per request and codes do not look sequential.</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Read load:</b> popular links follow a power law. A cache in front of the database (and short-lived edge caching) absorbs most redirects. Try the traffic lab below: break the cache and watch the database.</li>
            <li><b>Hot links:</b> one viral link can get 50,000 hits/s; an in-process cache on each API server and edge caching spread it.</li>
            <li><b>Failure:</b> redirects must survive a database outage: serve from cache, replicate the database across zones.</li>
            <li><b>At 10x:</b> shard the links table by code (hash partitioning), move analytics to a stream processor with pre-aggregated counts, and add more edge locations.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Doing analytics writes synchronously inside the redirect.',
      'Sequential, guessable short codes.',
      'No cache on a 100:1 read-heavy path.',
      'Ignoring the 301-versus-302 trade-off for analytics.'
    ],
    recap: [
      'Clarify functional and non-functional needs; reads dominate.',
      'Estimates: tens of writes/s, tens of thousands of reads/s, a few TB.',
      'Generate codes without per-request coordination (id blocks + base 62).',
      'Cache and edge-cache redirects; send clicks asynchronously.',
      'At 10x: shard by code, stream analytics, more edges.'
    ],
    exercises: [
      {
        id: 'url-design',
        kind: 'design',
        title: 'Design the shortener',
        instructions: '<p>Turn the starter into a production design: add a <b>load balancer</b> in front of several API instances, a <b>cache</b> between the API and the database for redirects, and send click events <b>asynchronously</b> to a <b>stream</b> read by an analytics <b>worker</b>.</p>',
        palette: ['client', 'cdn', 'lb', 'service', 'cache', 'db', 'stream', 'queue', 'worker'],
        starter: start,
        rubric: [
          { text: 'Users → load balancer → API', path: ['client', 'lb', 'service'], why: 'Spread redirects over instances.' },
          { text: 'API reads through a cache', path: ['service', 'cache', 'db'], why: 'Put a cache in front of the database.' },
          { text: 'Clicks are sent asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Do not slow redirects with analytics.' },
          { text: 'An analytics worker consumes clicks', edge: [['stream', 'queue'], 'worker'], why: 'Add a worker.' },
          { text: 'API has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single instance.' }
        ],
        reference: ref,
        referenceNote: '<p>Redirects hit the edge first, then the cache; only misses reach the sharded links database. Clicks are published to a stream and counted by analytics workers.</p>',
        hint: 'Five changes: LB, replicas, cache, stream, worker.'
      },
      {
        id: 'url-est',
        kind: 'estimate',
        title: 'Peak redirect rate',
        instructions: '<p>A shortener creates 30 million links per month. Each link is clicked 200 times on average, and peak traffic is 5× the average. What is the peak redirect rate per second (approximately)?</p>',
        answer: 11500,
        tolerance: 0.1,
        unit: 'redirects/s',
        steps: '30 M × 200 = 6 billion clicks per month ÷ 2.6 M seconds ≈ 2,300/s average. × 5 = <b>about 11,500/s</b> at peak.',
        hint: 'Monthly clicks ÷ seconds in a month, then × 5.'
      },
      {
        id: 'url-break',
        kind: 'scenario',
        type: 'choice',
        title: 'What breaks if…',
        instructions: '<p>The links database is down for 10 minutes. With the reference design, what do users see?</p>',
        options: [
          { text: 'Every redirect fails.', why: 'The cache and edges still answer.' },
          { text: 'Popular links keep redirecting from the cache and edge; rare links fail; new links cannot be created.', why: 'Yes. The cache keeps most traffic working.' },
          { text: 'Nothing changes at all.', why: 'Creates and cache misses do fail.' },
          { text: 'Analytics stops redirects.', why: 'Analytics is asynchronous.' }
        ],
        answer: 1,
        hint: 'Which parts need the database?'
      }
    ],
    quiz: [
      { q: 'Why is a cache especially effective for a URL shortener?', options: ['Reads dominate and popular links follow a power law', 'Writes dominate', 'Links change every second', 'It is not effective'], answer: 0, explain: 'A few links get most clicks.' },
      { q: '7 base-62 characters give about…', options: ['3.5 trillion codes', '62 million', '1 billion', '7 thousand'], answer: 0, explain: '62⁷.' },
      { q: 'A 301 redirect…', options: ['Can be cached by browsers, hiding later clicks from you', 'Is never cached', 'Is an error', 'Deletes the link'], answer: 0, explain: '302 passes every click through.' },
      { q: 'Handing each server a block of ids avoids…', options: ['Coordinating on every create', 'Caching', 'Sharding', 'Redirects'], answer: 0, explain: 'Servers allocate locally.' },
      { q: 'Click analytics should be…', options: ['Sent asynchronously to a stream', 'Written before redirecting', 'Ignored', 'Stored in cookies'], answer: 0, explain: 'Keep redirects fast.' }
    ],
    project: {
      id: 'url-project',
      kind: 'decision',
      title: 'The shortener at 10x',
      instructions: '<p>Traffic grows 10x: 400,000 redirects/s at peak and 1 billion new links per month. Explain what changes in your design.</p>',
      prompts: [
        { label: 'Storage and sharding', rows: 3 },
        { label: 'Caching and edges', rows: 3 },
        { label: 'Analytics and abuse', rows: 3 }
      ],
      checklist: [
        'Links sharded by code; capacity computed.',
        'Multi-layer caching (edge, in-process, distributed).',
        'Pre-aggregated, stream-based click counts.',
        'Abuse controls (rate limits on creation, malware checks).'
      ],
      model: `<ul>
        <li><b>Storage:</b> 1 B × 500 B = 500 GB/month: shard by hash of code across 16 shards with replicas; old links tiered.</li>
        <li><b>Caching:</b> edge caching for 60 s on the top links; in-process LRU for the hottest 10,000 codes; distributed cache for the rest of the hot set.</li>
        <li><b>Analytics:</b> clicks into a partitioned stream; a stream job keeps per-minute counts per code; raw events to object storage. Creation rate-limited per API key; new URLs checked against a malware list asynchronously.</li>
      </ul>`,
      hint: 'Each layer of the design scales differently.'
    }
  });
})();
