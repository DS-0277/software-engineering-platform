(function () {
  var shop = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 140 },
      { id: 'lb', type: 'lb', x: 200, y: 140 },
      { id: 'web', type: 'service', x: 380, y: 140, label: 'Shop app', props: { replicas: 4 } },
      { id: 'cache', type: 'cache', x: 560, y: 140, props: { hitRate: 0 } },
      { id: 'db', type: 'db', x: 740, y: 140, props: { cap: 200 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'scalability',
    title: 'Scalability and Elasticity',
    summary: 'Scaling up versus out, elastic versus static capacity, and the limits: Amdahl\'s law, shared bottlenecks and coordination costs that make the curve bend.',
    sections: [
      {
        heading: 'Up or out',
        html: `
          <p>There are two ways to handle more load:</p>
          <ul>
            <li><b>Scale up (vertical):</b> a bigger machine with more CPU, memory and faster disks. Simple: no code changes. But big machines cost disproportionately more, there is a largest machine you can buy, and it is still one machine that can fail.</li>
            <li><b>Scale out (horizontal):</b> more machines of the same size behind a load balancer. Nearly unlimited, and one failure only removes a slice of capacity. But the software must allow it: services must be stateless (Chapter 3), and data must be split or replicated (Chapter 5).</li>
          </ul>
          <p>Real systems do both: scale up until it gets expensive or risky, then scale out. Databases are often scaled up for a long time because scaling them out is hard.</p>`
      },
      {
        heading: 'Elastic or static',
        html: `
          <p><b>Static capacity</b> is fixed: you buy or rent enough for the peak and it sits mostly idle the rest of the time. <b>Elastic capacity</b> grows and shrinks with demand, automatically. A homework site busy on Sunday evenings, or a ticket shop with sales at fixed times, saves a lot by being elastic.</p>
          <p>Elasticity needs three things: machines that start quickly, services that can be added or removed at any moment without losing work, and a signal to scale on (CPU, queue length, requests per second). Chapter 3 covers autoscaling in detail.</p>`
      },
      {
        heading: 'Why the curve bends',
        html: `
          <p>In a perfect world, doubling the servers doubles the throughput: <b>linear scaling</b>. Real systems bend away from that line for three reasons:</p>
          <ul>
            <li><b>A shared bottleneck.</b> All servers use the same database, lock or external API. Once it is full, more servers add nothing: the curve goes flat.</li>
            <li><b>A serial part (Amdahl\'s law).</b> If 5% of the work cannot be spread out, the speed-up can never exceed 1 ÷ 0.05 = 20×, however many machines you add.</li>
            <li><b>Coordination costs.</b> Servers that must talk to each other (to agree, to share state, to keep caches in sync) do more talking as their number grows. Past a point, adding servers makes the system <i>slower</i>: the curve turns down.</li>
          </ul>
          <p>Play with the chart below: change the shared bottleneck, the serial part and the coordination cost, and watch the ideal line split from reality.</p>`
      },
      {
        heading: 'Finding the bottleneck',
        html: `
          <p>The skill is spotting <i>which</i> part limits the system. Look for the part closest to 100% busy, or the resource everything waits on:</p>
          <ul>
            <li>CPU at 95% on app servers → add replicas.</li>
            <li>App CPU low but latency high, database at 100% → the database is the limit: cache reads, add read replicas, or split the data.</li>
            <li>Everything low but latency high → waiting on something outside: an external API, a lock, a slow disk.</li>
          </ul>`,
        tip: 'Before scaling anything, ask "what will be the bottleneck after this change?" If the answer is "the database, in two weeks", plan for that now.'
      }
    ],
    mistakes: [
      'Adding app servers while the shared database is the real limit.',
      'Expecting linear scaling from a system with a serial step or heavy coordination.',
      'Scaling out services that keep state in memory, then losing sessions.',
      'Paying for peak capacity all year when load is spiky and predictable.'
    ],
    recap: [
      'Scale up: bigger machine, simple, limited. Scale out: more machines, needs stateless services and split data.',
      'Elastic capacity follows demand automatically; static capacity is sized for the peak.',
      'Curves bend because of shared bottlenecks, serial work (Amdahl) and coordination costs.',
      'Find the part closest to 100% before scaling anything.'
    ],
    exercises: [
      {
        id: 'sc-where',
        kind: 'scenario',
        type: 'choice',
        title: 'Where is the bottleneck?',
        instructions: '<p>A shop runs 4 app replicas at 35% CPU each. The database is at 99% and p99 latency is 3 seconds. The team wants to add 4 more app replicas. What do you say?</p>',
        diagram: shop,
        options: [
          { text: 'Good idea: more replicas mean more capacity.', why: 'The app servers are mostly idle. They are waiting on the database.' },
          { text: 'It will not help: the database is the bottleneck. Cache popular reads or add read replicas first.', why: 'Yes. More app servers would send even more queries to the full database.' },
          { text: 'Remove the load balancer.', why: 'The load balancer is not the problem.' },
          { text: 'Lower the timeout to 1 second.', why: 'That turns slow requests into failed ones; the database is still full.' }
        ],
        answer: 1,
        hint: 'Which part is closest to 100%?'
      },
      {
        id: 'sc-amdahl',
        kind: 'estimate',
        title: 'Amdahl\'s limit',
        instructions: '<p>A nightly report job has 10% of its work that must run in one step (it cannot be spread out). What is the <b>maximum</b> speed-up you can get from adding machines, however many?</p>',
        answer: 10,
        range: [9.5, 10.5],
        unit: '× faster',
        steps: 'The serial 10% always takes the same time. Even if the rest became instant, the job takes 10% of the original time, so at most <b>10× faster</b>.',
        hint: 'Maximum speed-up = 1 ÷ serial fraction.'
      },
      {
        id: 'sc-sim',
        kind: 'sim',
        title: 'Unblock the shop',
        instructions: '<p>The shop gets <b>300 requests per second</b>. The database handles only about 200. You can change the app replicas and the cache hit rate. Meet the targets.</p>',
        design: shop,
        controls: [
          { node: 'web', prop: 'replicas', label: 'Shop app replicas', min: 2, max: 12, step: 1, start: 4 },
          { node: 'cache', prop: 'hitRate', label: 'Cache hit rate', min: 0, max: 0.9, step: 0.1, start: 0 }
        ],
        load: { rps: 300, seconds: 20, seed: 9 },
        targets: { p99Max: 400, errorMax: 0.01, costMax: 1100 },
        solution: [8, 0.6],
        explain: 'With no cache, all 300 requests reach a database that handles 200, so it overflows whatever you do with the app. A 60% hit rate leaves about 120 per second for the database; then about 8 replicas keep the app below 75% busy.',
        hint: 'Fix the database first, then size the app tier.'
      }
    ],
    quiz: [
      { q: 'Scaling up means…', options: ['More machines', 'A bigger machine', 'Fewer users', 'Adding a CDN'], answer: 1, explain: 'Vertical scaling.' },
      { q: 'What must be true of services to scale them out easily?', options: ['They are stateless', 'They are written in Java', 'They share memory', 'They run on one machine'], answer: 0, explain: 'Any copy must be able to serve any request.' },
      { q: 'Adding servers made the system slower. A likely cause is…', options: ['Coordination costs between servers', 'Too few users', 'The CDN', 'Cheap disks'], answer: 0, explain: 'More servers, more talking.' },
      { q: 'With 20% serial work, the maximum speed-up is…', options: ['5×', '20×', '80×', 'Unlimited'], answer: 0, explain: '1 ÷ 0.2 = 5.' },
      { q: 'Elasticity is most valuable when load is…', options: ['Flat all year', 'Spiky or seasonal', 'Zero', 'Unknown forever'], answer: 1, explain: 'Pay for the peak only during the peak.' }
    ],
    project: {
      id: 'sc-project',
      kind: 'decision',
      title: 'A scaling plan for a homework site',
      instructions: '<p>A homework site has 200,000 students. Load is low all week and 8× higher on Sunday evenings. Today it runs on one large server with the database on the same machine. Write a scaling plan for the next two years, as students grow to 1 million.</p>',
      prompts: [
        { label: 'Step 1: what you change first, and why', rows: 3 },
        { label: 'Step 2: how you handle Sunday evenings', rows: 3 },
        { label: 'Step 3: what becomes the bottleneck next, and your plan for it', rows: 3 }
      ],
      checklist: [
        'I separated the database from the app server.',
        'I made the app stateless so it can scale out.',
        'I used elastic capacity for the Sunday peak instead of paying for it all week.',
        'I named the next bottleneck (probably the database) and how I would relieve it.'
      ],
      model: `<ol>
        <li><b>First:</b> move the database to its own machine and run the app as 2+ stateless replicas behind a load balancer (sessions in a shared store or tokens). This removes the single point of failure and lets the app scale out.</li>
        <li><b>Sunday:</b> autoscale the app tier on requests per second or CPU, with a scheduled scale-up before the known peak so new servers are warm.</li>
        <li><b>Next bottleneck:</b> the database. Cache homework pages and read-heavy queries, add a read replica, and scale the primary up. Revisit splitting data only if writes outgrow one primary.</li>
      </ol>`,
      hint: 'Separate, make stateless, scale out, then deal with the database.'
    }
  });
})();
