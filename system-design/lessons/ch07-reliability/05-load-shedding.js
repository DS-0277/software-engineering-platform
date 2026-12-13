(function () {
  var shop = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'lb', type: 'lb', x: 180, y: 160 },
      { id: 'api', type: 'service', x: 360, y: 160, label: 'Checkout API', props: { replicas: 4, cap: 300 } },
      { id: 'cache', type: 'cache', x: 540, y: 60, label: 'Cart cache', props: { hitRate: 0.6 } },
      { id: 'db', type: 'db', x: 720, y: 160, props: { cap: 900 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'load-shedding',
    title: 'Graceful Degradation and Load Shedding',
    summary: 'Staying useful when demand exceeds capacity: turning off non-essential features, shedding low-priority work first, bounded queues and admission control, so goodput stays high instead of collapsing.',
    sections: [
      {
        heading: 'Overload collapses throughput',
        html: `
          <p>Push a service past its capacity and something surprising happens: it does not just serve its maximum and queue the rest. Queues grow, every request waits longer, clients time out and retry, and the server spends its time on requests whose users have already left. <b>Goodput</b> (useful work completed in time) can fall toward zero while the servers are at 100% CPU.</p>
          <p>The fix is counter-intuitive: <b>refuse some work early</b> so the rest can succeed.</p>`
      },
      {
        heading: 'Shed load, keep goodput',
        html: `
          <p>Use the chart below: raise the incoming load past capacity and compare goodput with and without load shedding and priorities.</p>`
      },
      {
        heading: 'Tools for overload',
        html: `
          <ul>
            <li><b>Graceful degradation:</b> switch off expensive, optional features under load: recommendations, live stock counts, personalised banners. Feature flags make this a switch, not a deploy.</li>
            <li><b>Load shedding:</b> when in-flight requests or queue time pass a limit, reject new requests at once with 503 (cheap) instead of accepting and failing them slowly (expensive).</li>
            <li><b>Priorities:</b> shed the least valuable traffic first: bots and prefetches, then browsing, and checkout last.</li>
            <li><b>Bounded queues and admission control:</b> never queue more work than can finish before its deadline; drop requests that have already waited too long.</li>
            <li><b>Client cooperation:</b> clients that back off on 503 and honour Retry-After.</li>
          </ul>`,
        tip: 'Decide the degradation order in advance and write it down: "Level 1: turn off recommendations. Level 2: static home page. Level 3: shed browsing, keep checkout."'
      }
    ],
    mistakes: [
      'Accepting every request until the service falls over.',
      'Shedding randomly, so checkout fails as often as bots.',
      'Unbounded queues, so requests are served long after users gave up.',
      'Making degradation require a code deploy during the incident.'
    ],
    recap: [
      'Overload can collapse goodput even at 100% busy.',
      'Rejecting early and cheaply keeps the rest of the traffic healthy.',
      'Degrade optional features first; shed low-priority traffic before critical traffic.',
      'Bound queues and drop requests past their deadline.',
      'Plan the degradation levels in advance.'
    ],
    exercises: [
      {
        id: 'shed-sim',
        kind: 'sim',
        title: 'Keep checkout alive during a spike',
        instructions: '<p>A sale sends <b>3,000 checkout requests per second</b>. Turn off nothing essential, but use what you have: add API instances and raise the cart cache\'s hit ratio (by caching more of each cart) so the database stays under its 900-request capacity. Stay within budget.</p>',
        design: shop,
        controls: [
          { node: 'api', prop: 'replicas', label: 'Checkout API instances (300 req/s each)', min: 2, max: 16, step: 1, start: 4 },
          { node: 'cache', prop: 'hitRate', label: 'Cart cache hit ratio', min: 0.3, max: 0.95, step: 0.05, start: 0.6 }
        ],
        load: { rps: 3000, seconds: 20, seed: 33 },
        targets: { p99Max: 400, errorMax: 0.01, costMax: 1600 },
        solution: [12, 0.85],
        explain: '12 instances give 3,600 req/s of API capacity, room above the 3,000 peak. At an 85% hit ratio only 450 req/s reach the database, half of its capacity.',
        hint: 'Instances must exceed 3,000 ÷ 300 with headroom; database reads are (1 − hit ratio) × 3,000.'
      },
      {
        id: 'shed-order',
        kind: 'scenario',
        type: 'order',
        title: 'Degradation levels for a shop',
        instructions: '<p>Order these actions from the first you would take under rising overload to the last.</p>',
        items: ['Turn off personalised recommendations', 'Serve a static, cached home page', 'Reject requests from known bots and crawlers', 'Shed anonymous browsing traffic', 'Shed logged-in browsing but keep checkout'],
        hint: 'Cheapest loss of value first, checkout last.'
      }
    ],
    quiz: [
      { q: 'Goodput is…', options: ['Useful work completed in time', 'Total requests received', 'CPU usage', 'Bandwidth'], answer: 0, explain: 'What users actually get.' },
      { q: 'Under overload, rejecting some requests early…', options: ['Lets the rest succeed', 'Always makes things worse', 'Has no effect', 'Increases latency for all'], answer: 0, explain: 'Cheap rejections protect capacity.' },
      { q: 'Which traffic should be shed first?', options: ['Bots and prefetches', 'Checkout', 'Payments', 'Logins'], answer: 0, explain: 'Least valuable first.' },
      { q: 'A request that has waited past its deadline in a queue should be…', options: ['Dropped', 'Processed anyway', 'Moved to the front', 'Duplicated'], answer: 0, explain: 'The user has gone.' },
      { q: 'Graceful degradation means…', options: ['Turning off optional features to keep core ones working', 'Shutting down', 'Upgrading hardware', 'Ignoring errors'], answer: 0, explain: 'Smaller but alive.' }
    ],
    project: {
      id: 'shed-project',
      kind: 'decision',
      title: 'An overload plan for a news site on election night',
      instructions: '<p>Traffic will be 20× normal for a few hours. The site has: home page, live results widget, article pages, comments, personalised "for you" feed, video player, and a subscription checkout.</p>',
      prompts: [
        { label: 'Degradation levels and triggers', rows: 4 },
        { label: 'Load shedding and priorities', rows: 3 },
        { label: 'What must never be shed', rows: 2 }
      ],
      checklist: [
        'Levels triggered by measurable signals (latency, error rate, CPU).',
        'Comments and personalisation off early; results served from cache/CDN.',
        'Priority order for shedding.',
        'Subscription checkout protected.'
      ],
      model: `<ul>
        <li><b>Level 1</b> (p99 &gt; 500 ms): personalised feed off, comments read-only. <b>Level 2</b>: home page and results as static files on the CDN refreshed every 10 s. <b>Level 3</b>: shed video starts for anonymous users.</li>
        <li><b>Shedding:</b> concurrency limit per instance; bots first, then anonymous article views beyond the CDN.</li>
        <li><b>Never shed:</b> subscription checkout and login; they run on separate instances (bulkhead).</li>
      </ul>`,
      hint: 'Most of this site can be static for a night.'
    }
  });
})();
