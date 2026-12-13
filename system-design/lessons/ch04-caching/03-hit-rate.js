(function () {
  var shop = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'lb', type: 'lb', x: 200, y: 140 },
      { id: 'api', type: 'service', x: 380, y: 140, label: 'Catalogue API', props: { replicas: 6, cap: 600 } },
      { id: 'cache', type: 'cache', x: 560, y: 140, props: { hitRate: 0.5, replicas: 1 } },
      { id: 'db', type: 'db', x: 740, y: 140, props: { cap: 300 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'hit-rate',
    title: 'Hit Rate, Size and Eviction',
    summary: 'The hit ratio decides how much a cache helps. How it depends on cache size, the working set and how skewed traffic is, and how eviction policies (LRU, LFU, TTL) choose what to throw away.',
    sections: [
      {
        heading: 'Why the hit ratio matters so much',
        html: `
          <p>The database sees only the misses. That makes small changes in hit ratio huge:</p>
          <ul>
            <li>90% hits: the database gets 10% of reads.</li>
            <li>95% hits: 5%, half as much load as at 90%.</li>
            <li>99% hits: 1%, a tenth of the load at 90%.</li>
          </ul>
          <p>Average latency follows too: with a 1 ms cache and a 20 ms database, 90% hits average about 3 ms, 99% hits about 1.2 ms.</p>`
      },
      {
        heading: 'Simulate a cache',
        html: `<p>The simulation sends a stream of requests for products. Some products are far more popular than others (the <b>skew</b>). Choose the cache size and the eviction policy, and watch the hit ratio and the database load settle.</p>`
      },
      {
        heading: 'Working set and skew',
        html: `
          <p>The <b>working set</b> is the data actually requested in a period: maybe 2 million of your 50 million products this week. A cache that holds the working set hits nearly always; one much smaller misses often.</p>
          <p>Real traffic is <b>skewed</b>: a small share of items gets most requests (often roughly a Zipf or "power law" distribution). With strong skew, a cache holding just 1% of items can hit 80% of requests. With flat traffic (every item equally likely), hit ratio is roughly cache size ÷ data size, and caching helps much less.</p>`
      },
      {
        heading: 'Eviction policies',
        html: `
          <p>When the cache is full, something must go:</p>
          <ul>
            <li><b>LRU</b> (least recently used): throw out what was used longest ago. A good default.</li>
            <li><b>LFU</b> (least frequently used): throw out what is used least often. Better for steady popularity; slower to adapt when popularity changes.</li>
            <li><b>FIFO / random:</b> simple, usually worse.</li>
            <li><b>TTL</b> is not really eviction but expiry: entries leave after a time, whether the cache is full or not.</li>
          </ul>
          <p><b>Size versus cost:</b> memory costs far more per GB than disk. Size the cache to hold the hot part of the working set, measure the hit ratio, and grow it only while each extra GB still buys a noticeable gain.</p>`,
        tip: 'Measure the hit ratio per key type, not just overall. A 95% overall ratio can hide one endpoint at 20% that is hammering the database.'
      }
    ],
    mistakes: [
      'Judging a cache by "it is there" instead of measuring its hit ratio.',
      'Making the cache key so specific that nothing repeats.',
      'Expecting a small cache to help much with flat, unskewed traffic.',
      'Growing memory forever when the curve has flattened.'
    ],
    recap: [
      'The database sees only misses: 99% vs 90% hits is 10× less load.',
      'Hit ratio depends on cache size, the working set and traffic skew.',
      'LRU is a good default; LFU suits stable popularity; TTL expires by time.',
      'Size to the hot working set and measure per key type.'
    ],
    exercises: [
      {
        id: 'hr-sim',
        kind: 'sim',
        title: 'Reach the targets within budget',
        instructions: '<p>The catalogue gets <b>2,500 reads per second</b>. The database handles about 300. A bigger cache (more replicas, more memory) raises the hit ratio. Find settings that meet every target within the budget.</p>',
        design: shop,
        controls: [
          { node: 'cache', prop: 'hitRate', label: 'Cache hit ratio (grows with memory)', min: 0.5, max: 0.99, step: 0.01, start: 0.5 },
          { node: 'cache', prop: 'replicas', label: 'Cache nodes', min: 1, max: 4, step: 1, start: 1 }
        ],
        load: { rps: 2500, seconds: 20, seed: 21 },
        targets: { p99Max: 250, errorMax: 0.01, costMax: 1100 },
        solution: [0.95, 1],
        explain: 'At 95% hits, about 125 reads per second reach the database, well within its 300. One cache node handles the 2,500 reads easily; more nodes only add cost here.',
        hint: 'Work out the hit ratio that keeps database reads under about 70% of 300.'
      },
      {
        id: 'hr-est',
        kind: 'estimate',
        title: 'Average latency',
        instructions: '<p>A cache answers in 1 ms and the database in 25 ms. With a 96% hit ratio, what is the average read latency in ms? (A miss costs the cache check plus the database.)</p>',
        answer: 2,
        range: [1.9, 2.1],
        unit: 'ms',
        steps: 'Every read pays 1 ms for the cache. 4% also pay 25 ms: 0.04 × 25 = 1 ms. Total: <b>2 ms</b>.',
        hint: '1 + miss rate × 25.'
      },
      {
        id: 'hr-policy',
        kind: 'scenario',
        type: 'choice',
        title: 'Which policy?',
        instructions: '<p>A news site\'s popular articles change every hour: yesterday\'s big story is quickly forgotten. Which eviction policy adapts best?</p>',
        options: [
          { text: 'LFU', why: 'Yesterday\'s story has a huge count and stays cached long after nobody reads it.' },
          { text: 'LRU', why: 'Yes. It keeps what was used recently, so it follows the news cycle.' },
          { text: 'Never evict', why: 'The cache would fill and stop accepting new stories.' },
          { text: 'FIFO', why: 'It would evict today\'s top story just because it was loaded first.' }
        ],
        answer: 1,
        hint: 'Popularity changes quickly.'
      }
    ],
    quiz: [
      { q: 'Going from 90% to 99% hits cuts database reads by…', options: ['10%', 'Half', '10×', 'Nothing'], answer: 2, explain: 'Misses go from 10% to 1%.' },
      { q: 'The working set is…', options: ['The data actually requested in a period', 'All data ever stored', 'The cache size', 'The team'], answer: 0, explain: 'Size the cache to its hot part.' },
      { q: 'With strongly skewed traffic, a small cache…', options: ['Can hit a large share of requests', 'Never helps', 'Always hits 100%', 'Slows the database'], answer: 0, explain: 'A few items get most traffic.' },
      { q: 'LRU evicts…', options: ['The entry used longest ago', 'The most used entry', 'A random entry', 'The newest entry'], answer: 0, explain: 'Least recently used.' },
      { q: 'Why measure hit ratio per key type?', options: ['A good overall number can hide one endpoint that misses badly', 'It is faster', 'Caches require it', 'No reason'], answer: 0, explain: 'Averages hide problems.' }
    ],
    project: {
      id: 'hr-project',
      kind: 'steps',
      title: 'Size a product cache',
      instructions: '<p>A shop has 40 million products; 2% of them get 90% of the traffic. Each cached product is 4 KB.</p>',
      steps: [
        {
          id: 'hr-proj-mem',
          kind: 'estimate',
          title: 'Memory for the hot set',
          instructions: '<p>How many GB of memory does it take to cache the hot 2%?</p>',
          answer: 3.2,
          range: [3, 3.4],
          unit: 'GB',
          steps: '40M × 2% = 800,000 products × 4 KB = 3,200,000 KB = <b>3.2 GB</b>. Small: one cache node holds it with room to spare.',
          hint: 'Count the hot products, then multiply by 4 KB.'
        },
        {
          id: 'hr-proj-db',
          kind: 'estimate',
          title: 'Database reads left',
          instructions: '<p>With the hot set cached (90% hits), and 30,000 product reads per second, how many reads per second reach the database?</p>',
          answer: 3000,
          range: [2900, 3100],
          unit: 'reads per second',
          steps: '10% of 30,000 = <b>3,000</b>. If that is too many, cache more of the long tail: each extra GB now buys less.',
          hint: 'Misses only.'
        }
      ]
    }
  });
})();
