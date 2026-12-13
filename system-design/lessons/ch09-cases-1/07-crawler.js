(function () {
  var start = {
    nodes: [
      { id: 'seed', type: 'person', x: 20, y: 160, label: 'Seed URLs' },
      { id: 'crawler', type: 'worker', x: 260, y: 160, label: 'One crawler script' },
      { id: 'web', type: 'external', x: 520, y: 160, label: 'The web' }
    ],
    edges: [{ from: 'seed', to: 'crawler' }, { from: 'crawler', to: 'web' }]
  };
  var ref = {
    nodes: [
      { id: 'seed', type: 'person', x: 20, y: 160, label: 'Seed URLs' },
      { id: 'front', type: 'queue', x: 200, y: 160, label: 'URL frontier (per-host queues)' },
      { id: 'fetch', type: 'worker', x: 400, y: 160, label: 'Fetchers', props: { replicas: 20 } },
      { id: 'web', type: 'external', x: 600, y: 40, label: 'The web' },
      { id: 'pages', type: 'objectstore', x: 600, y: 160, label: 'Raw pages' },
      { id: 'parse', type: 'worker', x: 600, y: 290, label: 'Parsers + link extractors', props: { replicas: 4 } },
      { id: 'seen', type: 'cache', x: 400, y: 300, label: 'Seen URLs / content hashes' }
    ],
    edges: [{ from: 'seed', to: 'front', mode: 'async' }, { from: 'front', to: 'fetch', mode: 'async' }, { from: 'fetch', to: 'web' }, { from: 'fetch', to: 'pages' }, { from: 'pages', to: 'parse', mode: 'async' }, { from: 'parse', to: 'seen' }, { from: 'parse', to: 'front', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'web-crawler',
    title: 'Case Study: Web Crawler',
    summary: 'Design a crawler that fetches billions of pages: the URL frontier, politeness per host, robots rules, deduplication of URLs and content, distributed fetchers, and recrawl scheduling.',
    sections: [
      {
        heading: 'Requirements',
        html: `
          <p><b>Functional:</b> starting from seed URLs, fetch pages, extract links, and keep crawling; store raw pages for an indexer; revisit pages based on how often they change.</p>
          <p><b>Non-functional:</b> <b>polite</b> (obey robots.txt, never overload a site, identify itself); robust to traps (infinite calendars, broken HTML, huge files); scalable to billions of pages; avoid fetching the same content repeatedly.</p>`
      },
      {
        heading: 'Estimates',
        html: `
          <ul>
            <li>Goal: 1 billion pages per month ≈ <b>400 pages/s</b> average.</li>
            <li>Average page 100 KB → 40 MB/s download, ~100 TB of raw pages per month (compress, keep recent versions).</li>
            <li>A fetch takes ~1 s of waiting, so 400 pages/s needs only a few hundred concurrent fetches: the limits are politeness and storage, not CPU.</li>
          </ul>`
      },
      {
        heading: 'The crawl loop',
        html: `
          <p>Step through the loop: take a URL from the frontier, check robots rules and the host\'s politeness delay, fetch, store, parse links, drop the ones already seen, and add the new ones back to the frontier.</p>`
      },
      {
        heading: 'Deep dive: frontier, politeness and dedup',
        html: `
          <ul>
            <li><b>Frontier:</b> not one queue but many: a queue <b>per host</b>, with a scheduler that releases a host\'s next URL only after its delay (for example, 1 request per second per host). Priority decides which hosts and URLs come first (important sites, pages that change often).</li>
            <li><b>Robots.txt:</b> fetched and cached per host; disallowed paths are never requested.</li>
            <li><b>URL dedup:</b> normalise URLs (lowercase host, remove fragments and tracking parameters) and keep a set of seen URLs (a Bloom filter saves memory at the cost of rare false "seen").</li>
            <li><b>Content dedup:</b> many URLs serve the same page; hash content (or use near-duplicate fingerprints) and skip storing copies.</li>
            <li><b>Traps:</b> limit depth per site, URL length, and pages per host per day.</li>
          </ul>`
      },
      {
        heading: 'Bottlenecks, failures and 10x',
        html: `
          <ul>
            <li><b>Fetchers</b> are I/O bound: many concurrent connections per machine; DNS results cached locally.</li>
            <li><b>Partitioning:</b> assign hosts to fetcher machines by hash of hostname, so one machine enforces each host\'s politeness alone.</li>
            <li><b>Failures:</b> fetches time out; retries are scheduled later, not immediately. Frontier state is persisted so a restart does not lose the crawl.</li>
            <li><b>At 10x:</b> more frontier shards and fetchers, smarter recrawl (predict change frequency), and regional fetchers close to sites.</li>
          </ul>`
      }
    ],
    mistakes: [
      'One FIFO queue, so a big site\'s URLs hammer one host.',
      'Ignoring robots.txt or crawl delays.',
      'No URL normalisation, crawling the same page under many URLs.',
      'Falling into infinite URL spaces (calendars, session ids).'
    ],
    recap: [
      'The frontier is per-host queues with a politeness scheduler.',
      'Respect robots.txt; identify the crawler.',
      'Dedupe URLs (normalise + seen set) and content (hashes).',
      'Partition hosts across fetchers; fetching is I/O bound.',
      'Guard against traps; persist frontier state.'
    ],
    exercises: [
      {
        id: 'crawl-design',
        kind: 'design',
        title: 'Distribute the crawler',
        instructions: '<p>One script crawls everything. Build the loop: seeds go into a <b>frontier queue</b>; <b>fetchers</b> (a worker with several replicas) take URLs, fetch from the web and store raw pages in <b>object storage</b>; <b>parsers</b> read stored pages asynchronously, check a <b>seen-URLs cache</b> and push new URLs back to the frontier.</p>',
        palette: ['person', 'queue', 'worker', 'external', 'objectstore', 'cache', 'db'],
        starter: start,
        rubric: [
          { text: 'A frontier queue feeds the fetchers', edge: ['queue', 'worker'], why: 'Add a frontier queue.' },
          { text: 'Fetchers have several replicas', prop: { type: 'worker', key: 'replicas', min: 2 }, why: 'Many fetchers in parallel.' },
          { text: 'Fetched pages go to object storage', edge: ['worker', 'objectstore'], why: 'Store raw pages.' },
          { text: 'Parsers check a seen-URLs store', edge: ['worker', 'cache'], why: 'Avoid crawling the same URL twice.' },
          { text: 'New URLs go back to the frontier', asyncEdge: ['worker', 'queue'], why: 'Close the loop.' }
        ],
        reference: ref,
        referenceNote: '<p>Fetchers are assigned hosts by hash, so each host\'s politeness delay is enforced in one place. Parsers dedupe URLs and content before adding links to the frontier.</p>',
        hint: 'It is a loop: frontier → fetch → store → parse → frontier.'
      },
      {
        id: 'crawl-polite',
        kind: 'estimate',
        title: 'Politeness limits',
        instructions: '<p>You must crawl 2.6 million pages from one large site, at most 1 request every 2 seconds to that host. How many days does it take?</p>',
        answer: 60,
        tolerance: 0.03,
        unit: 'days',
        steps: '2,600,000 × 2 s = 5,200,000 s ÷ 86,400 ≈ <b>60 days</b>. Politeness, not hardware, limits big sites: prioritise which pages to fetch.',
        hint: 'Pages × seconds per page, then to days.'
      }
    ],
    quiz: [
      { q: 'Why does the frontier use per-host queues?', options: ['To enforce politeness per site', 'To save memory', 'For encryption', 'For DNS'], answer: 0, explain: 'Never hammer one host.' },
      { q: 'A Bloom filter for seen URLs…', options: ['Saves memory but can rarely say "seen" wrongly', 'Is exact always', 'Stores pages', 'Is slower than a disk scan'], answer: 0, explain: 'False positives, no false negatives.' },
      { q: 'Content deduplication catches…', options: ['The same page served at many URLs', 'Slow hosts', 'Broken links', 'robots.txt rules'], answer: 0, explain: 'Hash the content.' },
      { q: 'Crawler fetchers are mainly limited by…', options: ['Waiting on the network and politeness', 'CPU', 'GPU', 'Keyboard input'], answer: 0, explain: 'I/O bound.' },
      { q: 'A crawler trap is…', options: ['An endless URL space like a calendar', 'A firewall', 'A 404 page', 'A slow DNS server'], answer: 0, explain: 'Limit depth and pages per host.' }
    ],
    project: {
      id: 'crawl-project',
      kind: 'decision',
      title: 'Recrawl strategy',
      instructions: '<p>Your crawler has fetched 2 billion pages once. Now it must keep them fresh with a budget of 1 billion fetches per month. Design the recrawl policy.</p>',
      prompts: [
        { label: 'How you decide which pages to revisit and how often', rows: 3 },
        { label: 'Signals you track per page', rows: 3 },
        { label: 'Handling new pages versus revisits', rows: 2 }
      ],
      checklist: [
        'Change frequency estimated per page from history.',
        'Importance (links, traffic) weighs priority.',
        'Conditional requests (If-Modified-Since, ETag) save bandwidth.',
        'A budget split between discovery and refresh.'
      ],
      model: `<ul>
        <li><b>Policy:</b> each page gets a next-visit time from its observed change rate and importance; news home pages hourly, archive pages yearly.</li>
        <li><b>Signals:</b> last change times, content hash, inbound links, sitemap lastmod, HTTP ETag.</li>
        <li><b>Budget:</b> 70% refresh, 30% discovery of new URLs; conditional GETs skip unchanged bodies.</li>
      </ul>`,
      hint: 'Not every page changes at the same pace.'
    }
  });
})();
