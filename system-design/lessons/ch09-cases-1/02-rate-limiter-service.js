(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 180, y: 160 },
      { id: 'gw', type: 'gateway', x: 360, y: 160, label: 'Gateways (each counts alone)', props: { replicas: 3 } },
      { id: 'api', type: 'service', x: 560, y: 160, label: 'Public API' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'gw' }, { from: 'gw', to: 'api' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 170, y: 160 },
      { id: 'gw', type: 'gateway', x: 340, y: 160, label: 'Gateways + local buckets', props: { replicas: 3 } },
      { id: 'api', type: 'service', x: 560, y: 160, label: 'Public API' },
      { id: 'cnt', type: 'cache', x: 340, y: 300, label: 'Shared counters', props: { replicas: 3 } },
      { id: 'cfg', type: 'db', x: 560, y: 300, label: 'Limit rules' },
      { id: 'rl', type: 'service', x: 560, y: 40, label: 'Rules service' }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'gw' }, { from: 'gw', to: 'api' }, { from: 'gw', to: 'cnt' }, { from: 'rl', to: 'cfg' }, { from: 'gw', to: 'rl', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'rate-limiter-service',
    title: 'Case Study: Distributed Rate Limiter',
    summary: 'Design a rate-limiting service for a public API running on many gateways: limit rules, shared counters, the accuracy-versus-latency trade-off, failing open or closed, and scaling to millions of clients.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> limit requests per API key, per user and per IP with rules such as "1,000 requests per minute per key, bursts up to 100"; return 429 with Retry-After when exceeded; rules can be changed without a deploy; headers tell clients their remaining quota.</p>
          <p><b>Non-functional:</b> adds under 2 ms to each request; works across 50 gateway instances in 3 regions; a failure of the limiter must not take the API down; accuracy within a few percent is acceptable.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>500,000 requests/s across all gateways at peak → 500,000 counter checks/s.</li>
            <li>2 million active API keys × a few counters × ~100 bytes ≈ <b>under 1 GB</b> of counter state: fits in memory.</li>
            <li>A network round trip to a shared store is ~0.5-1 ms in the same zone: affordable once per request, but not three times.</li>
          </ul>`
      },
      {
        heading: 'API and data',
        html: `
          <ul>
            <li>Internal: <code>check(key, rule) → { allowed, remaining, resetAt }</code> called by each gateway.</li>
            <li>Admin: <code>PUT /rules/{id} { match, limit, window, burst }</code>.</li>
          </ul>
          <p>Data: rules (small, read often, change rarely: cached in every gateway and refreshed asynchronously) and counters (tiny, hot, short-lived: in-memory store with expiry).</p>`
      },
      {
        heading: 'High-level design',
        html: `
          <p>Step through the scene: why counting alone in each gateway lets a client get N times its limit, a shared counter store, and the hybrid of local buckets synced to the shared store.</p>`
      },
      {
        heading: 'Deep dive: accuracy against latency',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>Accuracy</th><th>Latency added</th></tr>
            <tr><td>Local counters only</td><td>Poor: limit × number of gateways</td><td>~0</td></tr>
            <tr><td>Shared store, every request (atomic increment / script)</td><td>Exact</td><td>One round trip</td></tr>
            <tr><td>Local token buckets, synced to the shared store every 100 ms</td><td>Within a few %</td><td>~0</td></tr>
          </table>
          <p>The sliding-window counter (Chapter 3) is a good default algorithm: two counters per key per window, cheap to store and accurate enough. Updates must be atomic (a single increment-and-check operation in the store) to avoid races between gateways.</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Store failure:</b> decide <b>fail open</b> (allow traffic, keep local limits) or <b>fail closed</b> (reject). For most APIs, fail open with local limits; for expensive actions (SMS, payments), fail closed.</li>
            <li><b>Hot keys:</b> one huge customer\'s key hammers one shard of the counter store: use local buckets for it, or split its counter.</li>
            <li><b>Multi-region:</b> keep counters per region and give each region a share of the global limit, rather than synchronising every request across oceans.</li>
            <li><b>At 10x:</b> shard the counter store by key, push more of the work into local buckets, and pre-filter abusive IPs at the edge.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Counting per gateway, so the real limit is multiplied by the number of gateways.',
      'Read-then-write counter updates that race between gateways.',
      'Letting the limiter\'s outage take down the API.',
      'Synchronising counters across regions on every request.'
    ],
    recap: [
      'Limits must be enforced across all gateways, not per instance.',
      'Shared counters are exact but add a round trip; local buckets with periodic sync are nearly as good.',
      'Use atomic operations in the counter store.',
      'Choose fail-open or fail-closed per endpoint.',
      'Split global limits across regions.'
    ],
    exercises: [
      {
        id: 'rls-design',
        kind: 'design',
        title: 'Share the counters',
        instructions: '<p>Each gateway counts on its own, so a client gets 3× its limit. Add a shared, replicated <b>counter store</b> (a cache with at least 2 replicas) that every gateway uses, and a <b>rules service</b> with its own database that gateways fetch rules from <b>asynchronously</b>.</p>',
        palette: ['client', 'lb', 'gateway', 'service', 'cache', 'db'],
        starter: start,
        rubric: [
          { text: 'Gateways use a shared counter store', edge: ['gateway', 'cache'], why: 'Connect the gateway to a cache.' },
          { text: 'Counter store has at least 2 replicas', prop: { type: 'cache', key: 'replicas', min: 2 }, why: 'The limiter must not be a single point of failure.' },
          { text: 'Rules are fetched asynchronously', asyncEdge: ['gateway', 'service'], why: 'Rules are cached in gateways and refreshed in the background.' },
          { text: 'Rules are stored in a database', edge: ['service', 'db'], why: 'Persist the rules.' },
          { text: 'Traffic still reaches the API', path: ['client', 'gateway', 'service'], why: 'Keep the main path.' }
        ],
        reference: ref,
        referenceNote: '<p>Gateways keep local token buckets synced to a replicated counter store every 100 ms; rules are pushed from the rules service and cached locally, so the request path never waits for them.</p>',
        hint: 'A cache for counters, a service + database for rules.'
      },
      {
        id: 'rls-mult',
        kind: 'estimate',
        title: 'Effective limit',
        instructions: '<p>A rule allows 600 requests per minute per key. There are 12 gateways behind a round-robin load balancer, each counting on its own. A client spreads its traffic evenly. How many requests per minute can it really make?</p>',
        answer: 7200,
        tolerance: 0,
        unit: 'requests/min',
        steps: 'Each gateway allows 600: 12 × 600 = <b>7,200</b> per minute, 12× the intended limit.',
        hint: 'Limit × gateways.'
      }
    ],
    quiz: [
      { q: 'Why can\'t each gateway count requests on its own?', options: ['The effective limit is multiplied by the number of gateways', 'It is too slow', 'It uses too much memory', 'It is fine'], answer: 0, explain: 'Counters must be shared.' },
      { q: 'Counter updates in the shared store must be…', options: ['Atomic', 'Batched daily', 'Written to disk first', 'Encrypted only'], answer: 0, explain: 'Otherwise races.' },
      { q: 'Local buckets synced every 100 ms give…', options: ['Near-exact limits with almost no added latency', 'Exact limits with high latency', 'No limiting', 'Double limits always'], answer: 0, explain: 'A small accuracy trade.' },
      { q: '"Fail open" means…', options: ['Allow requests if the limiter is unavailable', 'Reject everything', 'Open a ticket', 'Restart the gateway'], answer: 0, explain: 'Availability over strictness.' },
      { q: 'For a global limit across regions, a good approach is…', options: ['Give each region a share of the limit', 'Synchronise every request across oceans', 'Ignore regions', 'Use DNS'], answer: 0, explain: 'Avoid cross-region round trips.' }
    ],
    project: {
      id: 'rls-project',
      kind: 'decision',
      title: 'Limits for a free and paid API',
      instructions: '<p>Your API has free keys (100 req/min) and paid keys (10,000 req/min), plus an expensive /export endpoint. Traffic runs through 30 gateways in 2 regions. Design the limiting.</p>',
      prompts: [
        { label: 'Rules and algorithms', rows: 3 },
        { label: 'Where counters live and how gateways use them', rows: 3 },
        { label: 'Failure behaviour per endpoint', rows: 2 }
      ],
      checklist: [
        'Per-key rules by plan, plus per-IP for unauthenticated traffic.',
        'Shared or synced counters, atomic updates.',
        'Region split of global limits.',
        '/export fails closed; normal endpoints fail open.'
      ],
      model: `<ul>
        <li><b>Rules:</b> sliding window per key by plan; burst = 10% of the minute limit; /export: 10 per hour per key; per-IP 300/min for unauthenticated calls.</li>
        <li><b>Counters:</b> local buckets synced every 100 ms to a 3-node in-memory store per region; each region gets half the limit, rebalanced every minute by observed share.</li>
        <li><b>Failure:</b> store down → normal endpoints fail open with local buckets; /export fails closed.</li>
      </ul>`,
      hint: 'Expensive endpoints deserve stricter failure modes.'
    }
  });
})();
