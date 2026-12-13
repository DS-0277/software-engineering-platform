(function () {
  window.LESSONS.push({
    id: 'cache-layers',
    title: 'Why Cache, and Where',
    summary: 'A cache keeps a copy of an answer closer to whoever needs it. The layers where caches live (browser, CDN, gateway, application, distributed cache, database) and how to choose between them.',
    sections: [
      {
        heading: 'Remembering answers',
        html: `
          <p>A <b>cache</b> keeps a copy of something that was expensive to get, so the next request can use the copy. It works because real traffic repeats itself: the same product pages, the same profile pictures, the same exchange rates are asked for again and again.</p>
          <p>Caching buys three things at once: <b>lower latency</b> (memory instead of disk, nearby instead of far), <b>less load</b> on the system behind it, and often <b>lower cost</b>. The price is <b>staleness</b>: a copy can be out of date. Every caching decision is about how stale is acceptable.</p>`
      },
      {
        heading: 'A cache at every layer',
        html: `<p>Step through a request for a product page. Caches sit at almost every layer between the user and the database, and each one that hits saves all the work behind it.</p>`
      },
      {
        heading: 'The layers',
        html: `
          <table class="tbl">
            <tr><th>Layer</th><th>Typical content</th><th>Speed</th><th>Shared by</th></tr>
            <tr><td><b>Browser / app</b></td><td>Images, scripts, API responses with Cache-Control</td><td>Instant, no network</td><td>One user</td></tr>
            <tr><td><b>CDN edge</b></td><td>Public pages, images, video segments</td><td>A few ms, nearby</td><td>Everyone in an area</td></tr>
            <tr><td><b>Gateway / reverse proxy</b></td><td>Whole public API responses</td><td>~1 ms</td><td>Everyone</td></tr>
            <tr><td><b>In-process (application memory)</b></td><td>Config, small lookup tables, hot objects</td><td>Nanoseconds to microseconds</td><td>One server</td></tr>
            <tr><td><b>Distributed cache</b></td><td>Sessions, query results, computed objects</td><td>~1 ms over the network</td><td>All servers</td></tr>
            <tr><td><b>Database buffer cache</b></td><td>Recently used data pages</td><td>Automatic</td><td>The database</td></tr>
          </table>`
      },
      {
        heading: 'Choosing the layer',
        html: `
          <ul>
            <li><b>Cache as close to the user as the data allows.</b> Public and slow-changing: CDN or browser. Personal: application or distributed cache, keyed by user.</li>
            <li><b>In-process caches</b> are fastest but each server has its own copy, so they can disagree and they multiply memory use. Good for small, rarely changing data.</li>
            <li><b>A distributed cache</b> (a cluster such as Redis or Memcached) gives every server the same view, at the cost of a network hop.</li>
            <li><b>Several layers</b> are normal, but each layer adds a place where data can be stale. Know which layer to purge when something changes.</li>
          </ul>`,
        tip: 'Cache what is read often and computed expensively. A cache in front of something that is cheap and rarely read just adds a way to be wrong.'
      }
    ],
    mistakes: [
      'Caching personal data in a shared layer such as a CDN.',
      'Adding caches at five layers without knowing how to purge each.',
      'Using in-process caches for data that must agree across servers.',
      'Caching things that are cheap to compute or rarely read.'
    ],
    recap: [
      'Caches trade freshness for speed, lower load and lower cost.',
      'Layers: browser, CDN, gateway, in-process, distributed cache, database.',
      'Cache as close to the user as the data allows.',
      'Each layer is one more place to be stale: know how to invalidate it.'
    ],
    exercises: [
      {
        id: 'cl-layer',
        kind: 'scenario',
        type: 'sort',
        title: 'Which layer?',
        instructions: '<p>Pick the best cache layer for each item.</p>',
        buckets: ['Browser or CDN', 'Distributed cache', 'In-process memory'],
        items: [
          { text: 'The site logo and CSS files', bucket: 'Browser or CDN', why: 'Public and static.' },
          { text: 'A logged-in user\'s session', bucket: 'Distributed cache', why: 'Personal, and every server must see it.' },
          { text: 'The list of 30 country codes', bucket: 'In-process memory', why: 'Tiny, never changes: each server can keep it.' },
          { text: 'The result of an expensive "top sellers" query, shown to everyone', bucket: 'Distributed cache', why: 'Shared by all servers; or even CDN if the whole page is public.' },
          { text: 'Product photos', bucket: 'Browser or CDN', why: 'Public, big, rarely change.' }
        ],
        hint: 'Public, shared-but-dynamic, or tiny and fixed?'
      },
      {
        id: 'cl-save',
        kind: 'estimate',
        title: 'Load saved',
        instructions: '<p>A product API gets 20,000 reads per second. A distributed cache in front of the database hits 92% of the time. How many reads per second still reach the database?</p>',
        answer: 1600,
        range: [1550, 1650],
        unit: 'reads per second',
        steps: 'Misses: 8% of 20,000 = <b>1,600</b> per second. The database does one-twelfth of the work.',
        hint: 'Only misses reach the database.'
      },
      {
        id: 'cl-wrong',
        kind: 'scenario',
        type: 'choice',
        title: 'A leaked page',
        instructions: '<p>After adding a CDN, a user reports seeing someone else\'s order history. What most likely happened?</p>',
        options: [
          { text: 'The database mixed up the users.', why: 'The data was right; it was served to the wrong person.' },
          { text: 'A personal page was cached at the edge and served to other users.', why: 'Yes. Personal responses must be marked private / no-store, or keyed by user in a cache that is not shared.' },
          { text: 'The CDN is too small.', why: 'Size has nothing to do with it.' },
          { text: 'The browser cache leaked it.', why: 'A browser cache belongs to one user.' }
        ],
        answer: 1,
        hint: 'Which cache is shared by everyone?'
      }
    ],
    quiz: [
      { q: 'The main cost of caching is…', options: ['Data can be stale', 'It is always slower', 'It uses no memory', 'It breaks TLS'], answer: 0, explain: 'Every cache trades freshness for speed.' },
      { q: 'Which cache is shared by all users in an area?', options: ['Browser cache', 'CDN edge', 'In-process memory', 'CPU cache'], answer: 1, explain: 'Edges serve everyone nearby.' },
      { q: 'A drawback of in-process caches is…', options: ['Each server has its own copy, so copies can disagree', 'They are slow', 'They need a CDN', 'They cannot hold strings'], answer: 0, explain: 'Use them for small, stable data.' },
      { q: 'A cache with a 90% hit rate in front of 10,000 reads/s leaves the database with…', options: ['1,000 reads/s', '9,000', '100', '10,000'], answer: 0, explain: '10% misses.' },
      { q: 'What should you cache?', options: ['Data read often and expensive to produce', 'Everything', 'Only writes', 'Data read once'], answer: 0, explain: 'That is where the gain is.' }
    ],
    project: {
      id: 'cl-project',
      kind: 'decision',
      title: 'A caching plan for a recipe site',
      instructions: '<p>A recipe site has public recipe pages, images, a personal "saved recipes" list, and a "trending today" box computed by an expensive query. Write a caching plan: what is cached at which layer, for how long, and how it is refreshed.</p>',
      prompts: [
        { label: 'Public content (pages, images)', rows: 3 },
        { label: 'Personal content', rows: 2 },
        { label: 'The trending box', rows: 2 }
      ],
      checklist: [
        'Public, rarely changing content goes to the CDN and browser with long TTLs or versioned URLs.',
        'Personal content is never in a shared edge cache.',
        'The expensive query is computed once and shared from a distributed cache.',
        'Every cached item has a TTL or an invalidation rule.'
      ],
      model: `<ul>
        <li><b>Public:</b> images and scripts with versioned names, cached for a year at CDN and browser; recipe pages at the CDN with a 5-minute TTL and a purge when a recipe is edited.</li>
        <li><b>Personal:</b> "saved recipes" from the API, marked private; cached per user in the distributed cache for 1 minute, invalidated when the user saves or removes a recipe.</li>
        <li><b>Trending:</b> a worker recomputes it every 10 minutes and writes it to the distributed cache; pages read only the cached value.</li>
      </ul>`,
      hint: 'Public, personal, computed: three different answers.'
    }
  });
})();
