(function () {
  var start = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Suggest API (queries the search index)' },
      { id: 'idx', type: 'search', x: 520, y: 160, label: 'Product search index' }
    ],
    edges: [{ from: 'users', to: 'api' }, { from: 'api', to: 'idx' }]
  };
  var ref = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'cdn', type: 'cdn', x: 170, y: 160, label: 'Edge cache (short prefixes)' },
      { id: 'api', type: 'service', x: 340, y: 160, label: 'Suggest API', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 520, y: 160, label: 'Prefix → top 10 (in memory)' },
      { id: 'logs', type: 'stream', x: 340, y: 300, label: 'Search logs' },
      { id: 'job', type: 'worker', x: 520, y: 300, label: 'Hourly aggregation job' },
      { id: 'store', type: 'objectstore', x: 700, y: 300, label: 'Suggestion snapshots' }
    ],
    edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'api', to: 'logs', mode: 'async' }, { from: 'logs', to: 'job', mode: 'async' }, { from: 'job', to: 'store' }, { from: 'store', to: 'cache', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'typeahead',
    title: 'Case Study: Search Autocomplete',
    summary: 'Design typeahead suggestions that answer every keystroke in a few milliseconds: precomputed top suggestions per prefix, in-memory serving, edge caching, client debouncing, and an offline pipeline that keeps suggestions fresh.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> as the user types, show the top 10 suggestions starting with what they typed, ranked by popularity (and optionally personalised); trending terms appear within an hour; offensive terms can be blocked quickly.</p>
          <p><b>Non-functional:</b> each response under 50 ms end to end (it must feel instant); very high request rate (one request per keystroke); suggestions may be slightly stale.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>20,000 searches/s at peak × ~8 keystrokes each = <b>160,000 suggestion requests/s</b> without debouncing.</li>
            <li>With a 100 ms debounce on the client, roughly halve that.</li>
            <li>Distinct prefixes worth serving: tens of millions; storing the top 10 per prefix (≈ 300 bytes) is a few GB: fits in memory on each server.</li>
          </ul>
          <p>Try the traffic simulator below: change typing speed, debounce and edge caching and watch the load on the servers.</p>`
      },
      {
        heading: 'Serving fast',
        html: `
          <ul>
            <li><b>Precompute</b>: never run a search query per keystroke. Build a map <i>prefix → top 10 suggestions</i> offline (a trie, or simply a key-value table of prefixes).</li>
            <li><b>Serve from memory</b>: each suggest server loads the whole map; a lookup is microseconds.</li>
            <li><b>Edge caching</b>: short prefixes ("a", "ip", "sh") are requested by everyone; cache their answers at the CDN for a few minutes.</li>
            <li><b>Client tricks</b>: debounce keystrokes, cancel stale requests, cache recent answers in the browser, and filter locally when the user types one more letter of a prefix you already have.</li>
          </ul>`
      },
      {
        heading: 'Keeping it fresh',
        html: `
          <p>An offline pipeline turns search logs into suggestions: stream the logs, aggregate counts per query per hour (with decay so old popularity fades), compute the top 10 per prefix, write a snapshot, and have servers load the new snapshot. A small "trending" fast path can inject hot new terms within minutes; a <b>block list</b> applied at serving time removes bad terms immediately.</p>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Snapshot size</b> grows with languages and personalisation: shard by prefix range or by language.</li>
            <li><b>Bad snapshot:</b> validate before loading; keep the previous one to roll back.</li>
            <li><b>At 10x:</b> more edge caching, regional servers with local snapshots, and personalisation as a small re-ranking step on top of the global list.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Running a full search query on every keystroke.',
      'No client-side debounce or request cancellation.',
      'Rebuilding suggestions in the request path.',
      'No quick way to remove offensive suggestions.'
    ],
    recap: [
      'One request per keystroke: precompute and serve from memory.',
      'Store the top 10 per prefix; lookups are trivial.',
      'Edge-cache short prefixes; debounce and cache in the client.',
      'An offline pipeline aggregates logs into fresh snapshots.',
      'Block lists apply at serving time.'
    ],
    exercises: [
      {
        id: 'tya-design',
        kind: 'design',
        title: 'Make suggestions instant',
        instructions: '<p>The suggest API queries the search index on every keystroke. Replace that with an in-memory <b>cache</b> of prefix → top suggestions, put an <b>edge cache (CDN)</b> in front, and build suggestions offline: the API logs searches <b>asynchronously</b> to a <b>stream</b>, a <b>worker</b> aggregates them into snapshots in <b>object storage</b>, which are loaded into the cache.</p>',
        palette: ['client', 'cdn', 'lb', 'service', 'cache', 'search', 'stream', 'worker', 'objectstore'],
        starter: start,
        rubric: [
          { text: 'Users reach the API through an edge cache', path: ['client', 'cdn', 'service'], why: 'Short prefixes are cached at the edge.' },
          { text: 'The API answers from an in-memory cache', edge: ['service', 'cache'], why: 'No search query per keystroke.' },
          { text: 'The API no longer queries the search index', noEdge: ['service', 'search'], why: 'Remove the per-keystroke search.' },
          { text: 'Searches are logged asynchronously', asyncEdge: ['service', 'stream'], why: 'Feed the offline pipeline.' },
          { text: 'A worker builds snapshots into object storage', edge: ['worker', 'objectstore'], why: 'Store suggestion snapshots.' }
        ],
        reference: ref,
        referenceNote: '<p>The request path is edge → API → memory. The pipeline (logs → hourly job → snapshot) runs beside it and never slows a keystroke.</p>',
        hint: 'Two paths: serving and building.'
      },
      {
        id: 'tya-est',
        kind: 'estimate',
        title: 'Keystroke traffic',
        instructions: '<p>Users run 5,000 searches per second at peak, typing 10 characters on average. Debouncing cuts requests to 40% of keystrokes, and the edge cache answers half of what remains. How many requests per second reach the suggest servers?</p>',
        answer: 10000,
        tolerance: 0.02,
        unit: 'requests/s',
        steps: '5,000 × 10 = 50,000 keystrokes/s × 0.4 = 20,000 requests × 0.5 = <b>10,000/s</b> at the servers.',
        hint: 'Multiply through each step.'
      }
    ],
    quiz: [
      { q: 'Why precompute suggestions per prefix?', options: ['Each keystroke needs an answer in milliseconds', 'To save disk', 'Search indexes cannot do prefixes', 'For security'], answer: 0, explain: 'Lookups, not queries.' },
      { q: 'Which prefixes benefit most from edge caching?', options: ['Short ones like "a" and "ip"', 'Long rare ones', 'None', 'Only numbers'], answer: 0, explain: 'Everyone types them.' },
      { q: 'Client debouncing…', options: ['Waits briefly after typing before sending', 'Sends every keystroke twice', 'Disables suggestions', 'Encrypts requests'], answer: 0, explain: 'Fewer requests.' },
      { q: 'Suggestions are refreshed by…', options: ['An offline pipeline that aggregates search logs', 'Users editing them', 'The request path', 'DNS'], answer: 0, explain: 'Snapshots loaded by servers.' },
      { q: 'An offensive suggestion must disappear quickly. Use…', options: ['A block list applied at serving time', 'Wait for the next weekly build', 'Delete the logs', 'Restart the CDN'], answer: 0, explain: 'Immediate effect.' }
    ],
    project: {
      id: 'tya-project',
      kind: 'decision',
      title: 'Typeahead for a global shop',
      instructions: '<p>A shop in 20 countries and 12 languages wants autocomplete for product searches, with trending items and some personalisation.</p>',
      prompts: [
        { label: 'Data and snapshots per language/region', rows: 3 },
        { label: 'Serving path and caching', rows: 3 },
        { label: 'Freshness and personalisation', rows: 2 }
      ],
      checklist: [
        'Snapshots per language (or region), sized for memory.',
        'Regional servers and edge caching.',
        'Hourly rebuild plus a trending fast path.',
        'Personalisation as a light re-rank.'
      ],
      model: `<ul>
        <li><b>Data:</b> per-language prefix maps (top 20 per prefix) built hourly from search logs and product catalogue; ~2-4 GB each.</li>
        <li><b>Serving:</b> suggest servers in each region load their languages; edge caches short prefixes for 5 minutes; browser caches recent answers.</li>
        <li><b>Freshness:</b> a streaming job injects trending queries every 5 minutes; personal history re-ranks the top 20 in the client.</li>
      </ul>`,
      hint: 'Keep the hot path tiny.'
    }
  });
})();
