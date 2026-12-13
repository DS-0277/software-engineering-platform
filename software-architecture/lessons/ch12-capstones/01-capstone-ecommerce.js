(function () {
  var stage2 = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160, label: 'Shoppers' },
      { id: 'cdn', type: 'cdn', x: 170, y: 160 },
      { id: 'gw', type: 'gateway', x: 320, y: 160, label: 'Routing facade' },
      { id: 'mono', type: 'service', x: 500, y: 60, label: 'Shop (modular monolith)' },
      { id: 'db', type: 'db', x: 700, y: 60, label: 'Shop DB' },
      { id: 'srch', type: 'service', x: 500, y: 260, label: 'Search service' },
      { id: 'idx', type: 'search', x: 700, y: 260, label: 'Search index' },
      { id: 'st', type: 'stream', x: 500, y: 380, label: 'Product events' }
    ],
    edges: [{ from: 'u', to: 'cdn' }, { from: 'cdn', to: 'gw' }, { from: 'gw', to: 'mono' }, { from: 'gw', to: 'srch' }, { from: 'mono', to: 'db' }, { from: 'srch', to: 'idx' }, { from: 'mono', to: 'st', mode: 'async' }, { from: 'st', to: 'srch', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'capstone-ecommerce',
    title: 'Capstone: Evolving an E-commerce Platform',
    summary: 'Take an online shop through three stages over five years: a tangled monolith, a modular monolith, and selected services extracted with a strangler fig. At each stage you set drivers, draw C4 diagrams, write ADRs and plan the next move.',
    sections: [
      {
        heading: 'The brief',
        html: `
          <p><b>Fernbrook</b> sells plants and garden tools online. Year 0: 8 developers, one Rails-style monolith, one database, 2,000 orders a day. Year 3: 40 developers in 5 teams, 20,000 orders a day, spring sales at 15× normal traffic, search that is slow and blocks deploys. Your job is to guide the architecture through these years. Do each stage in order; this capstone uses every chapter of the course.</p>`
      },
      {
        heading: 'Watch the platform evolve',
        html: '<p>Step through Fernbrook\'s five years. At each stage, notice the drivers that changed and the smallest architecture change that answered them.</p>'
      },
      {
        heading: 'Stage 1: tame the monolith (year 1)',
        html: `
          <ul>
            <li><b>Drivers:</b> deploys break unrelated features; nobody knows which code owns orders.</li>
            <li><b>Work:</b> event-storm the domain (chapter 6), find bounded contexts (Catalogue, Cart and Checkout, Orders, Fulfilment, Customers), move code into modules, give each module its own tables, add a fitness function blocking cross-module imports (chapter 2).</li>
            <li><b>ADR:</b> "Modular monolith with enforced boundaries" (chapter 9).</li>
          </ul>`
      },
      {
        heading: 'Stage 2: extract what earns it (years 2-3)',
        html: `
          <ul>
            <li><b>Drivers:</b> search needs a special index and 20× more reads; the Search team is blocked by the monolith\'s release train.</li>
            <li><b>Work:</b> put a routing facade in front, extract Search behind it with its own index fed by product events, run it in shadow mode, then switch (chapters 6, 7, 10).</li>
            <li><b>ADR:</b> "Extract Search as a service fed by events". Keep the rest modular.</li>
          </ul>`
      },
      {
        heading: 'Stage 3: scale the peaks and teams (years 4-5)',
        html: `
          <ul>
            <li><b>Drivers:</b> spring sales, a checkout team that wants to deploy daily, payment-card rules.</li>
            <li><b>Work:</b> extract Checkout and Payments (payments as a small, card-compliant service with tokenisation, chapter 8); order processing as an orchestrated saga with compensations (chapter 10); CDN and caching for product pages.</li>
            <li><b>Evolution rules:</b> extract only with a written reason; each extraction has a rollback path; fitness functions follow the code into each service.</li>
          </ul>`,
        tip: 'The capstone is graded on reasoning, not the number of services. A brilliant answer can keep most of the shop as a modular monolith.'
      }
    ],
    mistakes: [
      'Jumping straight from the tangled monolith to many microservices.',
      'Extracting services along technical layers (a "database service") instead of business capabilities.',
      'Moving code to a service but leaving it reading the monolith\'s tables.',
      'No ADRs, so the reasons for each stage are lost.',
      'No rollback path for an extraction.'
    ],
    recap: [
      'Evolve in stages, each answering drivers that actually appeared.',
      'First make module boundaries real; then extract what earns it.',
      'Use a facade, events and shadow mode to extract safely.',
      'Record each stage with ADRs and C4 diagrams.'
    ],
    exercises: [
      {
        id: 'ce-design',
        kind: 'design',
        title: 'Stage 2: extract Search',
        instructions: '<p>Draw Fernbrook after stage 2. Shoppers → <b>CDN</b> → a <b>routing facade</b> (gateway). The facade sends most traffic to the <b>modular monolith</b> (a service with its database) and search traffic to a new <b>Search service</b> with its own <b>search index</b>. The monolith publishes product changes to an <b>event stream</b> asynchronously; Search consumes them asynchronously. Search must not read the shop database.</p>',
        palette: ['client', 'cdn', 'gateway', 'service', 'db', 'search', 'stream', 'queue', 'cache'],
        rubric: [
          { text: 'Shoppers → CDN → facade → service → database', path: ['client', 'cdn', 'gateway', 'service', 'db'], why: 'The main path.' },
          { text: 'A service uses a search index', edge: ['service', 'search'], why: 'Search owns its index.' },
          { text: 'Product changes flow through an event stream', asyncEdge: ['service', 'stream'], why: 'Publish product events asynchronously.' },
          { text: 'Search consumes the stream asynchronously', asyncEdge: ['stream', 'service'], why: 'Connect the stream to the Search service with a dashed arrow.' },
          { text: 'At least two services', has: 'service', min: 2, why: 'The monolith and Search.' },
          { text: 'Exactly one relational database', has: 'db', min: 1, max: 1, why: 'Search does not get a copy of the shop database; it has its own index.' }
        ],
        reference: stage2,
        referenceNote: '<p>The facade makes the switch reversible. Search\'s index is eventually consistent with the shop: a new plant may appear in search a few seconds late, which the business accepted in the ADR.</p>',
        hint: 'Two paths from the facade, and events between the services.'
      },
      {
        id: 'ce-next',
        kind: 'scenario',
        type: 'choice',
        title: 'What next, in year 4?',
        instructions: '<p>Year 4: spring sales overload checkout; the Checkout team wants to deploy daily; auditors want fewer systems touching card data. Catalogue and Customers are calm. What do you extract next?</p>',
        options: [
          { text: 'Everything, into twelve microservices.', why: 'Catalogue and Customers have no reason to move.' },
          { text: 'Checkout, plus a small Payments service that tokenises cards, each with its own data and an orchestrated order saga.', why: 'Yes. Each extraction answers a stated driver; the rest stays modular.' },
          { text: 'The database into a separate "data service" used by all.', why: 'A technical layer, not a capability; it couples everyone.' },
          { text: 'Nothing; buy bigger servers.', why: 'Does not help deploy speed or card scope.' }
        ],
        answer: 1,
        hint: 'Which drivers appeared, and where?'
      }
    ],
    quiz: [
      { q: 'What should come before extracting services from a tangled monolith?', options: ['Choosing Kubernetes', 'Making module boundaries real inside it', 'Hiring 50 people', 'Rewriting in a new language'], answer: 1, explain: 'Then extraction is safe.' },
      { q: 'Why extract Search first at Fernbrook?', options: ['It is the oldest code', 'Different load, a special index and a team blocked by the release train', 'It is the smallest', 'Random choice'], answer: 1, explain: 'It earned it.' },
      { q: 'How should Search get product data?', options: ['Read the shop database directly', 'Consume product events into its own index', 'Copy the database nightly by hand', 'Ask users'], answer: 1, explain: 'Own data, fed by events.' },
      { q: 'A good capstone answer is judged on…', options: ['Number of services', 'Reasoning tied to drivers at each stage', 'Technology names', 'Diagram colours'], answer: 1, explain: 'Reasoning.' },
      { q: 'Every extraction should have…', options: ['A new language', 'A written reason (ADR) and a rollback path', 'Its own CEO', 'No tests'], answer: 1, explain: 'Safe, reversible change.' }
    ],
    project: {
      id: 'ce-project',
      kind: 'decision',
      title: 'Fernbrook: your stage plan',
      instructions: '<p>Write your complete plan: one paragraph per stage with drivers, change, ADR title, C4 view to update, top risk and rollback.</p>',
      prompts: [
        { label: 'Stage 1 (year 1)', rows: 4 },
        { label: 'Stage 2 (years 2-3)', rows: 4 },
        { label: 'Stage 3 (years 4-5)', rows: 4 },
        { label: 'Fitness functions that protect the plan', rows: 3 }
      ],
      checklist: [
        'Stage 1 makes modules and data ownership real before any extraction.',
        'Each extraction names the driver that justifies it.',
        'Facade, events and shadow mode or parallel run are used for safe moves.',
        'Each stage names an ADR, a C4 view and a rollback.',
        'Fitness functions: no cross-module imports, no cross-service table access, latency budgets for checkout.'
      ],
      model: `<p><b>Stage 1:</b> driver: deploys break unrelated features. Event storming, five modules, tables owned per module, pipeline check on imports. ADR-001 "Modular monolith". Update the container and component views. Risk: tangled data; rollback: modules are internal, so changes revert like code.</p>
        <p><b>Stage 2:</b> driver: slow search and a blocked team. Facade, Search service with its own index fed by product events, 4 weeks in shadow mode. ADR-007 "Extract Search". Risk: stale results; rollback: flip the search route back.</p>
        <p><b>Stage 3:</b> drivers: spring peaks, daily checkout deploys, card scope. Extract Checkout and a tokenising Payments service; orchestrated order saga; CDN and cache for product pages. ADR-012 and ADR-013. Risk: saga failures; rollback per route with the facade.</p>
        <p><b>Fitness functions:</b> no cross-module imports; no service reads another\'s schema; checkout p95 under 600 ms in a weekly load test; card data only in Payments (a data scan).</p>`,
      hint: 'Driver first, then the smallest change.'
    }
  });
})();
