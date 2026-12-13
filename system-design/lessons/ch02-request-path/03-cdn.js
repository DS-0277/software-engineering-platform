(function () {
  var site = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'cdn', type: 'cdn', x: 210, y: 140, props: { hitRate: 0.3 } },
      { id: 'lb', type: 'lb', x: 400, y: 140 },
      { id: 'web', type: 'service', x: 580, y: 140, label: 'Origin web app', props: { replicas: 3 } },
      { id: 'obj', type: 'objectstore', x: 760, y: 140, label: 'Media files' }
    ],
    edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'obj' }]
  };

  window.LESSONS.push({
    id: 'cdn',
    title: 'Content Delivery Networks',
    summary: 'Edge locations around the world that keep copies of your content near users: pull and push, cache keys, hit ratios, origin shields, and what a CDN can and cannot cache.',
    sections: [
      {
        heading: 'Copies near the user',
        html: `
          <p>A <b>CDN</b> (content delivery network) runs servers, called <b>edge locations</b> or points of presence, in hundreds of cities. When a user asks for <code>/img/cat.jpg</code>, the request goes to the nearest edge. If the edge has a copy (a <b>hit</b>), it answers in a few milliseconds. If not (a <b>miss</b>), it fetches the file from your <b>origin</b> server, sends it on, and keeps a copy for the next user.</p>
          <p>Two big wins at once: users get content from nearby (lower latency), and your origin serves only the misses (much lower load and bandwidth).</p>`
      },
      {
        heading: 'Edges around the world',
        html: `<p>Step through the scene: users in several cities ask for the same video thumbnail. Watch the first requests miss and travel to the origin, then the edges fill up and the origin goes quiet. The last step adds an origin shield.</p>`
      },
      {
        heading: 'Pull, push and cache keys',
        html: `
          <ul>
            <li><b>Pull CDN</b> (most common): edges fetch from the origin on the first miss. Nothing to upload; the first user in each area pays the miss.</li>
            <li><b>Push CDN:</b> you upload content to the CDN ahead of time. Good for big files you know will be popular (a game patch, a launch video).</li>
          </ul>
          <p>The <b>cache key</b> decides when two requests count as "the same". By default it is usually the URL. If you add query strings like <code>?utm_source=…</code> or cookies to the key, every variation becomes a separate copy and the hit ratio collapses. Keep keys as small as possible.</p>
          <p>How long a copy stays is set by the origin's <code>Cache-Control</code> headers. Files with a version or hash in their name (<code>app.3f9a2c.js</code>) can be cached for a year, because a new version gets a new name. That is the cleanest form of <b>cache busting</b>.</p>`
      },
      {
        heading: 'Origin shield and what not to cache',
        html: `
          <p>With 300 edges, a new file can cause 300 misses to the origin at once. An <b>origin shield</b> is a middle cache layer: edges ask the shield, and only the shield asks the origin. One miss instead of hundreds.</p>
          <p>What a CDN should <b>not</b> cache: personal pages (your inbox, your basket), anything that must be fresh to the second, and anything that sets a session cookie. Many CDNs can still help here by terminating TLS near the user and keeping warm connections to the origin, and some run small functions at the edge (edge compute, Lesson 5).</p>`,
        tip: 'Look at the hit ratio first when a CDN "does not help". A ratio of 40% usually means the cache key includes something that changes on every request.'
      }
    ],
    mistakes: [
      'Putting cookies or tracking parameters into the cache key.',
      'Caching personal pages at the edge and showing one user\'s data to another.',
      'Purging the whole CDN on every deploy instead of using versioned file names.',
      'Forgetting the origin must still handle the misses when a cache is cold.'
    ],
    recap: [
      'Edges near users serve copies; misses go to the origin.',
      'Benefits: lower latency and much lower origin load and bandwidth.',
      'Pull fetches on demand; push uploads ahead of time.',
      'Small cache keys and versioned file names keep the hit ratio high.',
      'An origin shield collapses many edge misses into one.'
    ],
    exercises: [
      {
        id: 'cdn-sim',
        kind: 'sim',
        title: 'Cut origin load by 90%',
        instructions: '<p>The site gets <b>1,200 requests per second</b>, mostly images and pages that are the same for everyone. The CDN currently hits only 30% (its cache key includes a tracking parameter). The origin has 3 replicas, about 50 requests per second each. Fix the hit ratio and size the origin so every target is met.</p>',
        design: site,
        controls: [
          { node: 'cdn', prop: 'hitRate', label: 'CDN hit ratio', min: 0.3, max: 0.95, step: 0.05, start: 0.3 },
          { node: 'web', prop: 'replicas', label: 'Origin replicas', min: 1, max: 20, step: 1, start: 3 }
        ],
        load: { rps: 1200, seconds: 20, seed: 4 },
        targets: { p99Max: 300, errorMax: 0.01, costMax: 700 },
        solution: [0.9, 4],
        explain: 'At 90% hits, only about 120 requests per second reach the origin, which 4 replicas handle comfortably. Scaling the origin to absorb 840 misses per second would need about 20 replicas and blow the budget.',
        hint: 'Raise the hit ratio first. Then count how many misses reach the origin.'
      },
      {
        id: 'cdn-key',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is the hit ratio low?',
        instructions: '<p>Product images are served through a CDN but the hit ratio is only 35%. URLs look like <code>/img/p123.jpg?session=8f2a…&amp;ref=newsletter</code>, and the CDN uses the full URL as the cache key. What is the best fix?</p>',
        options: [
          { text: 'Buy a bigger CDN plan.', why: 'Size is not the problem; almost every request has a unique key.' },
          { text: 'Ignore the query string (or strip session and ref) in the cache key for images.', why: 'Yes. The image is the same for everyone, so the key should be just the path.' },
          { text: 'Lower the TTL.', why: 'That makes the hit ratio even worse.' },
          { text: 'Turn the CDN off.', why: 'Then every request hits the origin.' }
        ],
        answer: 1,
        hint: 'What makes every URL unique?'
      },
      {
        id: 'cdn-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Cache it at the edge?',
        instructions: '<p>Which of these should a CDN cache?</p>',
        buckets: ['Cache at the edge', 'Do not cache at the edge'],
        items: [
          { text: 'Product photos', bucket: 'Cache at the edge', why: 'Same for everyone, rarely changes.' },
          { text: 'app.3f9a2c.js (versioned script)', bucket: 'Cache at the edge', why: 'The name changes with each version, so cache it for a long time.' },
          { text: 'A logged-in user\'s basket page', bucket: 'Do not cache at the edge', why: 'Personal: one user\'s basket must never be shown to another.' },
          { text: 'The live price during a flash auction', bucket: 'Do not cache at the edge', why: 'Must be fresh to the second.' },
          { text: 'A public blog article', bucket: 'Cache at the edge', why: 'Same for everyone; a short TTL keeps it fresh enough.' }
        ],
        hint: 'Is it the same for everyone, and can it be a little stale?'
      }
    ],
    quiz: [
      { q: 'What happens on a CDN miss?', options: ['The user gets an error', 'The edge fetches from the origin and keeps a copy', 'The file is deleted', 'DNS is retried'], answer: 1, explain: 'Then later users get a hit.' },
      { q: 'Two main benefits of a CDN?', options: ['Lower latency and lower origin load', 'Stronger passwords and fewer bugs', 'Cheaper databases and faster builds', 'None'], answer: 0, explain: 'Near users, and fewer requests reach you.' },
      { q: 'Why version file names like app.3f9a2c.js?', options: ['They can be cached for a long time; a new version gets a new name', 'Security', 'They load faster in old browsers', 'CDNs require it'], answer: 0, explain: 'Clean cache busting.' },
      { q: 'What does an origin shield do?', options: ['Blocks attackers', 'Lets many edge misses become one request to the origin', 'Encrypts files', 'Stores passwords'], answer: 1, explain: 'A middle cache layer.' },
      { q: 'A low hit ratio often means…', options: ['The cache key includes something that changes per request', 'The CDN is too fast', 'Too many hits', 'The origin is too small'], answer: 0, explain: 'Keep keys small.' }
    ],
    project: {
      id: 'cdn-project',
      kind: 'design',
      title: 'Put a news site behind a CDN',
      instructions: `<p>Redesign a news site so that:</p>
        <ul>
          <li>All user requests first reach a <b>CDN</b>.</li>
          <li>The CDN forwards misses through a <b>load balancer</b> to the <b>web app</b> (2+ replicas).</li>
          <li>Images are stored in <b>object storage</b>, reached by the CDN directly.</li>
          <li>The web app reads articles from a <b>cache</b> in front of the <b>database</b>.</li>
          <li>Users never reach the load balancer directly.</li>
        </ul>`,
      palette: ['client', 'cdn', 'lb', 'service', 'cache', 'db', 'objectstore'],
      rubric: [
        { text: 'Users go through the CDN', edge: ['client', 'cdn'], why: 'Connect Users → CDN.' },
        { text: 'Misses go CDN → load balancer → web app', path: ['cdn', 'lb', 'service'], why: 'The CDN forwards misses to the origin.' },
        { text: 'The web app has 2+ replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Raise its replicas.' },
        { text: 'Images come from object storage via the CDN', edge: ['cdn', 'objectstore'], why: 'Connect CDN → Object storage.' },
        { text: 'Articles: web app → cache → database', path: ['service', 'cache', 'db'], why: 'Read through a cache.' },
        { text: 'Users never reach the load balancer directly', noEdge: ['client', 'lb'], why: 'All traffic should pass the CDN.' }
      ],
      reference: {
        nodes: [
          { id: 'users', type: 'client', x: 20, y: 150 }, { id: 'cdn', type: 'cdn', x: 200, y: 150 },
          { id: 'obj', type: 'objectstore', x: 400, y: 40, label: 'Images' }, { id: 'lb', type: 'lb', x: 400, y: 200 },
          { id: 'web', type: 'service', x: 580, y: 200, label: 'News app', props: { replicas: 2 } },
          { id: 'cache', type: 'cache', x: 760, y: 110 }, { id: 'db', type: 'db', x: 760, y: 280 }
        ],
        edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'obj' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }]
      },
      referenceNote: '<p>Every request meets the CDN first. Public pages and images are answered at the edge; only misses and personal pages reach the origin.</p>',
      hint: 'Start with Users → CDN, then two branches from the CDN.'
    }
  });
})();
