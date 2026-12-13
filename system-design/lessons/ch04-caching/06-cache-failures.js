(function () {
  var shop = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'lb', type: 'lb', x: 200, y: 140 },
      { id: 'api', type: 'service', x: 380, y: 140, label: 'Product API', props: { replicas: 4, cap: 600 } },
      { id: 'cache', type: 'cache', x: 560, y: 140, props: { hitRate: 0.2 } },
      { id: 'db', type: 'db', x: 740, y: 140, props: { cap: 400 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'cache-failures',
    title: 'Cache Failure Modes',
    summary: 'How caches hurt you when they fail: stampedes (thundering herds), cold starts, cache penetration and avalanches, and the cures: request coalescing, jittered TTLs, warming, negative caching.',
    sections: [
      {
        heading: 'When the cache becomes the risk',
        html: `
          <p>A system that depends on a 95% hit ratio is really a system whose database can handle only about 5% of the traffic. Anything that suddenly drops the hit ratio sends a flood to the database. The common ways that happens have names:</p>
          <ul>
            <li><b>Stampede / thundering herd:</b> a hot key expires, and thousands of requests miss at the same moment and all query the database for the same thing.</li>
            <li><b>Cold start:</b> the cache restarts empty (deploy, crash, new cluster) and every request misses.</li>
            <li><b>Avalanche:</b> many keys were set at the same time with the same TTL, so they all expire together.</li>
            <li><b>Penetration:</b> requests for keys that do not exist (often attackers trying random ids) always miss, because there is nothing to cache.</li>
          </ul>`
      },
      {
        heading: 'Flush the cache at peak',
        html: `<p>The simulation flushes the cache at the busiest moment. Turn on the protections one by one and watch the database load.</p>`
      },
      {
        heading: 'The cures',
        html: `
          <ul>
            <li><b>Request coalescing</b> (single flight): when many requests miss on the same key, only one goes to the database; the others wait for its answer. A stampede of 5,000 becomes 1 query.</li>
            <li><b>Jittered TTLs:</b> add randomness (TTL = 600 s ± 10%) so keys set together do not expire together.</li>
            <li><b>Stale-while-revalidate:</b> after expiry, keep serving the old value for a short time while one request refreshes it in the background.</li>
            <li><b>Warming:</b> before sending traffic to a new or restarted cache, preload the hottest keys; or shift traffic to it gradually.</li>
            <li><b>Negative caching:</b> cache "not found" for a short time, and reject obviously invalid ids early (a bloom filter can say "definitely not present" cheaply).</li>
            <li><b>Protect the database anyway:</b> limit concurrent database queries and shed load (Chapter 7), so a cache failure means slower pages, not an outage.</li>
          </ul>`,
        tip: 'Test a cold cache before it happens: restart a cache node in a staging run at realistic load, and see whether the database survives.'
      }
    ],
    mistakes: [
      'Setting thousands of keys with exactly the same TTL.',
      'Letting every missing request for a hot key query the database.',
      'Restarting the whole cache cluster at once during peak.',
      'Not caching "not found", so invalid ids always hit the database.'
    ],
    recap: [
      'A high hit ratio hides how little the database can handle on its own.',
      'Stampedes, cold starts, avalanches and penetration all flood the database.',
      'Cures: coalescing, jitter, stale-while-revalidate, warming, negative caching.',
      'Also protect the database with concurrency limits and load shedding.'
    ],
    exercises: [
      {
        id: 'cf-sim',
        kind: 'sim',
        title: 'Survive a cache restart',
        instructions: '<p>The cache has just restarted and is only hitting 20%. Traffic is <b>1,500 requests per second</b>, and the database handles about 400. Warm the cache (raise its hit ratio) enough that the database survives. Warming costs nothing extra here; the time is what matters.</p>',
        design: shop,
        controls: [{ node: 'cache', prop: 'hitRate', label: 'Hit ratio after warming the hottest keys', min: 0.2, max: 0.95, step: 0.05, start: 0.2 }],
        load: { rps: 1500, seconds: 20, seed: 31 },
        targets: { p99Max: 300, errorMax: 0.01 },
        solution: [0.85],
        explain: 'At 85% hits, about 225 reads per second reach the database: under 60% of its capacity. Warming the hottest few percent of keys often gets you most of the way, because traffic is skewed.',
        hint: 'How many misses can a 400 reads/s database take comfortably?'
      },
      {
        id: 'cf-herd',
        kind: 'estimate',
        title: 'Size of a stampede',
        instructions: '<p>A hot key is read 8,000 times per second. Its value takes 250 ms to rebuild from the database. When it expires, how many requests miss during the rebuild if there is no coalescing?</p>',
        answer: 2000,
        range: [1900, 2100],
        unit: 'requests to the database',
        steps: '8,000 per second × 0.25 s = <b>2,000</b> database queries for the same value. With coalescing: 1.',
        hint: 'Rate × rebuild time.'
      },
      {
        id: 'cf-match',
        kind: 'scenario',
        type: 'sort',
        title: 'Match problem and cure',
        instructions: '<p>Which cure fits each problem best?</p>',
        buckets: ['Request coalescing', 'Jittered TTLs', 'Negative caching', 'Warming'],
        items: [
          { text: 'A hot key expires and 3,000 requests query the database at once', bucket: 'Request coalescing', why: 'Let one request rebuild; the rest wait.' },
          { text: 'A nightly import sets 1 million keys with TTL 3600; at the next hour the database melts', bucket: 'Jittered TTLs', why: 'Spread the expiries.' },
          { text: 'A bot requests random product ids that do not exist', bucket: 'Negative caching', why: 'Cache "not found" briefly.' },
          { text: 'A new cache cluster goes live empty', bucket: 'Warming', why: 'Preload hot keys or shift traffic gradually.' }
        ],
        hint: 'One cure per problem.'
      }
    ],
    quiz: [
      { q: 'A thundering herd is…', options: ['Many requests missing on the same key at once', 'Too many cache nodes', 'A slow CDN', 'A DNS failure'], answer: 0, explain: 'All rebuild the same value.' },
      { q: 'Request coalescing…', options: ['Lets one request rebuild a missing key while others wait for it', 'Merges caches', 'Deletes keys', 'Compresses data'], answer: 0, explain: 'Single flight.' },
      { q: 'Why add jitter to TTLs?', options: ['So keys set together do not expire together', 'To make keys secret', 'To save memory', 'To speed reads'], answer: 0, explain: 'Avoid avalanches.' },
      { q: 'Cache penetration is…', options: ['Requests for keys that do not exist always missing', 'A security breach', 'A full cache', 'A slow network'], answer: 0, explain: 'Cache negative results.' },
      { q: 'Stale-while-revalidate means…', options: ['Serve the old value briefly while one request refreshes it', 'Never refresh', 'Delete stale values', 'Only serve fresh values'], answer: 0, explain: 'Users never wait for the rebuild.' }
    ],
    project: {
      id: 'cf-project',
      kind: 'decision',
      title: 'A cache incident review',
      instructions: '<p>Last Friday at 18:00 the cache cluster was upgraded (all nodes restarted at once). The database hit 100% CPU, pages timed out for 12 minutes, and retries made it worse. Write the "what we change" part of the incident review.</p>',
      prompts: [
        { label: 'How upgrades are done from now on', rows: 2 },
        { label: 'Changes in the application', rows: 3 },
        { label: 'Protection for the database', rows: 2 }
      ],
      checklist: [
        'Nodes are upgraded one at a time, off-peak, with warming.',
        'The app coalesces misses and uses jittered TTLs / stale-while-revalidate.',
        'Retries are limited and use backoff.',
        'The database has a concurrency limit and the app sheds load instead of timing out.'
      ],
      model: `<ul>
        <li><b>Upgrades:</b> rolling, one node at a time, outside peak; each new node warmed with the top keys before taking traffic.</li>
        <li><b>App:</b> single-flight on misses; TTL ± 10% jitter; serve stale for up to 60 s while refreshing; retries at most once, with jittered backoff.</li>
        <li><b>Database:</b> a connection-pool cap; when full, the API returns a fast "try again" for non-critical pages and keeps checkout working.</li>
      </ul>`,
      hint: 'Prevent, soften, and protect.'
    }
  });
})();
