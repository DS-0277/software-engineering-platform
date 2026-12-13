(function () {
  var start = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160, label: 'App users' },
      { id: 'api', type: 'service', x: 260, y: 160, label: 'Photo API (stores images in DB)' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Database' }
    ],
    edges: [{ from: 'u', to: 'api' }, { from: 'api', to: 'db' }]
  };
  var ref = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 180, label: 'App users' },
      { id: 'dns', type: 'dns', x: 150, y: 180, label: 'Geo DNS' },
      { id: 'cdn', type: 'cdn', x: 280, y: 60, label: 'CDN (images)', props: { hitRate: 0.95 } },
      { id: 'lb', type: 'lb', x: 280, y: 260 },
      { id: 'api', type: 'service', x: 450, y: 260, label: 'Feed + post API', props: { replicas: 6 } },
      { id: 'obj', type: 'objectstore', x: 450, y: 60, label: 'Photos (all sizes)' },
      { id: 'cache', type: 'cache', x: 640, y: 180, label: 'Timelines + hot posts' },
      { id: 'db', type: 'db', x: 820, y: 260, label: 'Posts + graph (sharded)' },
      { id: 'q', type: 'queue', x: 640, y: 360, label: 'Resize + fan-out jobs' },
      { id: 'w', type: 'worker', x: 820, y: 360, label: 'Workers', props: { replicas: 8 } }
    ],
    edges: [{ from: 'u', to: 'dns' }, { from: 'dns', to: 'cdn' }, { from: 'dns', to: 'lb' }, { from: 'cdn', to: 'obj' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'api', to: 'obj' }, { from: 'api', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'obj' }, { from: 'w', to: 'cache' }]
  };
  var simD = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160, label: 'Viewers' },
      { id: 'cdn', type: 'cdn', x: 180, y: 160, label: 'CDN', props: { hitRate: 0.6 } },
      { id: 'lb', type: 'lb', x: 340, y: 160 },
      { id: 'api', type: 'service', x: 500, y: 160, label: 'Image + feed API', props: { replicas: 2 } },
      { id: 'cache', type: 'cache', x: 660, y: 160, props: { hitRate: 0.9 } },
      { id: 'db', type: 'db', x: 820, y: 160 }
    ],
    edges: [{ from: 'u', to: 'cdn' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'capstone-photos',
    title: 'Capstone: A Global Photo-Sharing App for 100M Users',
    summary: 'Design a photo-sharing app end to end for 100 million users on every continent: uploads and resizing, feeds, a CDN that carries most of the bytes, multi-region serving, a failure drill, decision records and how it evolves.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p>Users post photos with captions, follow each other, scroll a feed, like and comment. 100 M monthly users, 30 M daily, spread over the Americas, Europe and Asia. Photos must never be lost; the feed should load in under 1 second anywhere in the world; a new post should reach followers within a minute.</p>`
      },
      {
        heading: 'Requirements and estimates',
        html: `
          <ul>
            <li>30 M daily users × 20 feed loads = 600 M/day ≈ <b>7,000 feed loads/s</b>, 20,000 at peak.</li>
            <li>Each feed load shows ~10 images → <b>200,000 image requests/s</b> at peak: CDN territory.</li>
            <li>3 M photos/day × 3 MB (original + 4 sizes) ≈ 9 TB/day ≈ <b>3.3 PB/year</b>.</li>
            <li>Writes (posts, likes, comments) ≈ 2,000/s peak; reads dominate 100:1.</li>
          </ul>`
      },
      {
        heading: 'Design walkthrough',
        html: '<p>Step through the design: an upload, resizing in the background, a feed read served mostly from the edge and cache, and users on three continents reaching their nearest region.</p>'
      },
      {
        heading: 'Failure drill',
        html: `
          <table class="tbl">
            <tr><th>Failure</th><th>What users see</th><th>Response</th></tr>
            <tr><td>CDN provider outage in one continent</td><td>Images slow or broken</td><td>Second CDN behind DNS; origin shield absorbs</td></tr>
            <tr><td>Timeline cache cluster lost</td><td>Slower feeds</td><td>Rebuild from posts + graph; shed "suggested" content first</td></tr>
            <tr><td>Resize workers down</td><td>New photos appear late</td><td>Queue holds jobs; show original until sizes exist</td></tr>
            <tr><td>Region lost</td><td>Users moved to the next region</td><td>Geo DNS failover; asynchronously replicated data, small RPO</td></tr>
          </table>`
      },
      {
        heading: 'Decisions and evolution',
        html: `
          <ul>
            <li><b>ADR: images in object storage behind a CDN</b>, never in the database.</li>
            <li><b>ADR: hybrid fan-out</b> for feeds (push for most, pull for accounts with huge followings).</li>
            <li><b>ADR: home region per user</b>, posts replicated asynchronously to other regions for reading.</li>
            <li><b>Evolve:</b> video posts (transcoding pipeline from Chapter 10), stories that expire (TTL storage), recommendations (an offline pipeline feeding a ranking service).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Storing images in the database.',
      'Serving images from the application servers.',
      'One region for global users.',
      'Synchronous resizing inside the upload request.'
    ],
    recap: [
      'Object storage + CDN carry the bytes; the API carries small JSON.',
      'Resize and fan out asynchronously through queues.',
      'Cached timelines with hybrid fan-out.',
      'Geo DNS to the nearest region; home region per user.',
      'Each failure has a plan; each big choice an ADR.'
    ],
    exercises: [
      {
        id: 'photo-design',
        kind: 'design',
        title: 'Design the photo app',
        instructions: '<p>Redesign the starter: images in <b>object storage</b> served through a <b>CDN</b>; the API behind a <b>load balancer</b> with several instances and a <b>cache</b> in front of the database; resizing and fan-out through a <b>queue</b> and <b>workers</b>.</p>',
        palette: ['client', 'dns', 'cdn', 'lb', 'service', 'cache', 'db', 'objectstore', 'queue', 'worker', 'stream'],
        starter: start,
        rubric: [
          { text: 'Images reach users through a CDN from object storage', path: ['client', 'cdn', 'objectstore'], why: 'Bytes from the edge.' },
          { text: 'API behind a load balancer', path: ['client', 'lb', 'service'], why: 'Spread load.' },
          { text: 'A cache in front of the database', path: ['service', 'cache', 'db'], why: 'Read-heavy feeds.' },
          { text: 'Background jobs via a queue', asyncEdge: ['service', ['queue', 'stream']], why: 'Resize and fan out off the request.' },
          { text: 'Workers consume jobs', edge: [['queue', 'stream'], 'worker'], why: 'Do the work.' },
          { text: 'API has at least 2 instances', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'No single instance.' }
        ],
        reference: ref,
        referenceNote: '<p>Geo DNS sends users to their region. Images come from the CDN; JSON from the API, mostly from cached timelines. Uploads go to object storage; workers resize and fan out.</p>',
        hint: 'Two paths: bytes (CDN, object storage) and JSON (LB, API, cache, DB).'
      },
      {
        id: 'photo-sim',
        kind: 'sim',
        title: 'Survive the evening peak',
        instructions: '<p>At peak, <b>2,000 requests/s</b> hit the edge. Each API instance handles about 50 req/s. Choose the CDN hit ratio (by caching more sizes longer) and the number of API instances so p99 is under 300 ms, errors under 1%, and the bill under $900/month.</p>',
        design: simD,
        controls: [
          { node: 'cdn', prop: 'hitRate', label: 'CDN hit ratio', min: 0.5, max: 0.98, step: 0.01, start: 0.6 },
          { node: 'api', prop: 'replicas', label: 'API instances', min: 1, max: 16, step: 1, start: 2 }
        ],
        load: { rps: 2000, seconds: 15, seed: 91 },
        targets: { p99Max: 300, errorMax: 0.01, costMax: 900 },
        solution: [0.95, 4],
        explain: 'At a 95% hit ratio only ~100 req/s reach the API, which 4 instances handle at half load for about $775/month. At 60% you would need 16+ instances (800 req/s) and blow the budget: the CDN is the cheapest capacity you can buy.',
        hint: 'Every point of CDN hit ratio removes 20 req/s from the API.'
      },
      {
        id: 'photo-adr',
        kind: 'decision',
        title: 'ADR: where do photos live?',
        instructions: '<p>Write a short decision record for storing photos.</p>',
        prompts: [
          { label: 'Context', rows: 2 },
          { label: 'Options considered', rows: 3 },
          { label: 'Decision and consequences', rows: 3 }
        ],
        checklist: [
          'Context names volume (PB/year) and read pattern.',
          'At least two options (database blobs, file servers, object storage).',
          'Consequences include cost tiers, CDN, and metadata in the DB.'
        ],
        model: '<p><b>Context:</b> 3 PB/year, read through feeds worldwide, never lost. <b>Options:</b> database blobs (simple, but huge and slow backups), own file servers (operations burden), object storage (durable, cheap, CDN-friendly). <b>Decision:</b> object storage + CDN; metadata and URLs in the database; lifecycle rules move old originals to a cold tier. <b>Consequences:</b> eventual availability of resized versions; egress cost watched per region.</p>',
        hint: 'Context, options, decision, consequences.'
      }
    ],
    quiz: [
      { q: 'Most bytes in a photo app should be served by…', options: ['A CDN in front of object storage', 'The API servers', 'The database', 'The load balancer'], answer: 0, explain: 'Edge delivery.' },
      { q: 'Resizing uploads should happen…', options: ['Asynchronously by workers', 'Inside the upload request', 'On the phone only', 'Never'], answer: 0, explain: 'Off the request path.' },
      { q: 'A "home region" per user helps with…', options: ['Writes landing in one place while others read replicas', 'Image compression', 'DNS caching', 'Passwords'], answer: 0, explain: 'Simplifies consistency.' },
      { q: 'If the timeline cache is lost you can…', options: ['Rebuild it from posts and the follow graph', 'Only restore from tape', 'Not recover', 'Ask users to re-post'], answer: 0, explain: 'It is derived data.' },
      { q: 'Raising the CDN hit ratio mainly…', options: ['Reduces origin load and cost', 'Increases database writes', 'Slows images', 'Breaks feeds'], answer: 0, explain: 'Cheapest capacity.' }
    ],
    project: {
      id: 'photo-project',
      kind: 'decision',
      title: 'Evolve it: add short videos',
      instructions: '<p>Product adds 30-second videos to posts. Describe the changes to the design, the new estimates, and the new failure modes.</p>',
      prompts: [
        { label: 'New pipeline', rows: 3 },
        { label: 'New estimates', rows: 3 },
        { label: 'New risks', rows: 3 }
      ],
      checklist: [
        'Transcoding pipeline with renditions and adaptive streaming.',
        'Storage and egress estimates for video.',
        'Cost controls and failure plan for transcoding backlog.'
      ],
      model: '<ul><li><b>Pipeline:</b> upload → object storage → queue → transcoders → renditions + manifest → CDN (Chapter 10).</li><li><b>Estimates:</b> 10% of posts are videos at 20 MB of renditions ≈ +6 TB/day; egress grows several times: CDN contracts renegotiated.</li><li><b>Risks:</b> transcoding backlog (spot workers, priority for popular creators), egress cost per region, moderation latency.</li></ul>',
      hint: 'Reuse the video case study.'
    }
  });
})();
