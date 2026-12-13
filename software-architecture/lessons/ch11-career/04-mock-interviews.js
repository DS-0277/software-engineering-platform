(function () {
  var mock1 = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Event organisers + fans' },
      { id: 'web', type: 'webapp', x: 210, y: 150, label: 'Web + mobile' },
      { id: 'app', type: 'service', x: 420, y: 150, label: 'Ticketing app (modular)' },
      { id: 'db', type: 'db', x: 640, y: 60, label: 'Database' },
      { id: 'pay', type: 'external', x: 640, y: 260, label: 'Payments' }
    ],
    edges: [{ from: 'u', to: 'web' }, { from: 'web', to: 'app' }, { from: 'app', to: 'db' }, { from: 'app', to: 'pay' }]
  };
  var mock2 = {
    nodes: [
      { id: 'web', type: 'webapp', x: 20, y: 150, label: 'Library app' },
      { id: 'gw', type: 'gateway', x: 200, y: 150 },
      { id: 'cat', type: 'service', x: 400, y: 30, label: 'Catalogue' },
      { id: 'loan', type: 'service', x: 400, y: 150, label: 'Loans' },
      { id: 'mem', type: 'service', x: 400, y: 270, label: 'Members' },
      { id: 'cdb', type: 'db', x: 620, y: 30, label: 'Catalogue DB' },
      { id: 'ldb', type: 'db', x: 620, y: 150, label: 'Loans DB' },
      { id: 'mdb', type: 'db', x: 620, y: 270, label: 'Members DB' }
    ],
    edges: [{ from: 'web', to: 'gw' }, { from: 'gw', to: 'cat' }, { from: 'gw', to: 'loan' }, { from: 'gw', to: 'mem' }, { from: 'cat', to: 'cdb' }, { from: 'loan', to: 'ldb' }, { from: 'mem', to: 'mdb' }]
  };
  var mock3 = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Customers' },
      { id: 'gw', type: 'gateway', x: 200, y: 150, label: 'Routing facade' },
      { id: 'mail', type: 'service', x: 420, y: 40, label: 'New email service' },
      { id: 'acl', type: 'module', x: 420, y: 260, label: 'Adapter (ACL)' },
      { id: 'old', type: 'external', x: 640, y: 260, label: 'Old marketing vendor' },
      { id: 'db', type: 'db', x: 640, y: 40, label: 'Contacts DB' }
    ],
    edges: [{ from: 'u', to: 'gw' }, { from: 'gw', to: 'mail' }, { from: 'gw', to: 'old' }, { from: 'mail', to: 'db' }, { from: 'mail', to: 'acl' }, { from: 'acl', to: 'old' }]
  };
  var mock4 = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 150, label: 'Shoppers' },
      { id: 'cdn', type: 'cdn', x: 190, y: 150 },
      { id: 'lb', type: 'lb', x: 350, y: 150 },
      { id: 'app', type: 'service', x: 510, y: 150, label: 'Product pages', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 690, y: 40 },
      { id: 'db', type: 'db', x: 690, y: 260 }
    ],
    edges: [{ from: 'u', to: 'cdn' }, { from: 'cdn', to: 'lb' }, { from: 'lb', to: 'app' }, { from: 'app', to: 'cache' }, { from: 'app', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'mock-interviews',
    title: 'Mock Architecture Interviews',
    summary: 'Four timed practice interviews: choosing a style, decomposing a system, planning a migration and trading off qualities. Each is answered on the design canvas and scored with a rubric, then compared with a reference answer.',
    sections: [
      {
        heading: 'How to use these mocks',
        html: `
          <p>Treat each mock like the real thing. Start the timer below, talk out loud (or write notes) through the five phases, then draw your design on the canvas in the Practice tab. The rubric scores the structure; the reference answer shows one good solution. There is never only one right answer: if yours differs, check that you can explain why.</p>`
      },
      {
        heading: 'Run a timed mock',
        html: '<p>Pick a mock, start the clock and move through the phases. Each phase shows prompts to cover. At the end, score yourself honestly on the five interview areas.</p>'
      },
      {
        heading: 'The four mocks',
        html: `
          <ol>
            <li><b>Style choice:</b> a ticketing start-up with 6 developers. Choose an overall style.</li>
            <li><b>Decomposition:</b> split a city library system into services along business capabilities, each owning its data.</li>
            <li><b>Migration:</b> move off an expensive marketing-email vendor without breaking campaigns.</li>
            <li><b>Quality trade-offs:</b> product pages must stay fast during a sale with 20× traffic, on a fixed budget.</li>
          </ol>`,
        tip: 'Record yourself on one mock. Listening back is uncomfortable and the fastest way to improve.'
      },
      {
        heading: 'After each mock',
        html: `
          <ul>
            <li>Did you clarify before drawing?</li>
            <li>Did you compare at least two options and link the choice to drivers?</li>
            <li>Could a stranger read your diagram?</li>
            <li>Did you name risks and how the design evolves?</li>
            <li>Did you finish on time with a two-sentence summary?</li>
          </ul>`
      }
    ],
    mistakes: [
      'Practising silently in your head instead of out loud.',
      'Skipping the timer, so the real interview feels rushed.',
      'Copying the reference instead of comparing reasoning.',
      'Practising only the scenarios you like.'
    ],
    recap: [
      'Practise under time, out loud, with all five phases.',
      'Draw on the canvas and check the rubric, then compare with the reference.',
      'Cover style choice, decomposition, migration and quality trade-offs.',
      'Review yourself against the five interview areas after each mock.'
    ],
    exercises: [
      {
        id: 'mock-style',
        kind: 'design',
        title: 'Mock 1: a ticketing start-up',
        instructions: '<p>Six developers are building ticket sales for small events. They expect changes every month and little traffic for a year. Draw the containers you would choose: users, a web app, <b>one</b> backend service (a modular monolith), one database, and an external payment provider.</p>',
        palette: ['client', 'webapp', 'service', 'db', 'external', 'queue', 'gateway'],
        rubric: [
          { text: 'Users → web app → service → database', path: ['client', 'webapp', 'service', 'db'], why: 'The main path.' },
          { text: 'A single backend service', has: 'service', min: 1, max: 1, why: 'Six developers and a changing product: one modular deployable.' },
          { text: 'Payments are external', edge: ['service', 'external'], why: 'Buy payments.' }
        ],
        reference: mock1,
        referenceNote: '<p>One modular service, one database, payments bought in. Say in the interview what would make you split later: for example, a flash-sale feature with very different load.</p>',
        hint: 'Small team, changing product.'
      },
      {
        id: 'mock-decompose',
        kind: 'design',
        title: 'Mock 2: decompose a library system',
        instructions: '<p>A city library platform has three clear business capabilities: <b>Catalogue</b>, <b>Loans</b> and <b>Members</b>, each with its own team. Draw a web app calling an API gateway, which routes to three services. Each service owns its <b>own database</b>; no service reads another\'s database.</p>',
        palette: ['webapp', 'gateway', 'service', 'db', 'queue'],
        rubric: [
          { text: 'Web app → gateway → service → database', path: ['webapp', 'gateway', 'service', 'db'], why: 'The main path.' },
          { text: 'Three services', has: 'service', min: 3, why: 'One per capability.' },
          { text: 'Three databases', has: 'db', min: 3, why: 'Each service owns its data.' },
          { text: 'No database is shared by two services', test: function (d, G) { return d.nodes.filter(function (n) { return n.type === 'db'; }).every(function (db) { return d.edges.filter(function (e) { var f = G.byId[e.from]; return e.to === db.id && f && f.type === 'service'; }).length <= 1; }); }, why: 'Connect each database to only one service.' }
        ],
        reference: mock2,
        referenceNote: '<p>Loans needs member and book details: it can call the others, or better, keep its own copy updated by events. Mention that trade-off out loud.</p>',
        hint: 'One service and one database per capability.'
      },
      {
        id: 'mock-migrate',
        kind: 'design',
        title: 'Mock 3: leave a vendor safely',
        instructions: '<p>Campaign emails are sent by an expensive old vendor. Design the first step of moving off it: customers go through a <b>routing facade</b>; it sends new-campaign traffic to a <b>new email service</b> with its own <b>database</b>, and everything else to the <b>old vendor</b> (external). The new service talks to the vendor only through an <b>adapter</b> (module).</p>',
        palette: ['client', 'gateway', 'service', 'db', 'module', 'external'],
        rubric: [
          { text: 'Users → facade → new service → its database', path: ['client', 'gateway', 'service', 'db'], why: 'New path.' },
          { text: 'The facade still sends the rest to the vendor', edge: ['gateway', 'external'], why: 'Old path stays until moved.' },
          { text: 'New service → adapter → vendor', path: ['service', 'module', 'external'], why: 'Anti-corruption layer.' },
          { text: 'No direct call from new service to vendor', noEdge: ['service', 'external'], why: 'Keep the vendor\'s model out.' }
        ],
        reference: mock3,
        referenceNote: '<p>The same strangler pattern as the insurance case, smaller. Talk about moving contact lists, running both in parallel for a month, and the contract end date.</p>',
        hint: 'Facade, new service, adapter.'
      },
      {
        id: 'mock-quality',
        kind: 'design',
        title: 'Mock 4: fast pages at 20× traffic',
        instructions: '<p>Product pages must stay fast during a sale with 20× normal traffic, on a fixed budget. Draw: shoppers → <b>CDN</b> → <b>load balancer</b> → a product <b>service</b> with at least 2 replicas, which reads from a <b>cache</b> before the <b>database</b>.</p>',
        palette: ['client', 'cdn', 'lb', 'service', 'cache', 'db', 'queue'],
        rubric: [
          { text: 'Shoppers → CDN → load balancer → service', path: ['client', 'cdn', 'lb', 'service'], why: 'Edge first.' },
          { text: 'The service uses a cache', edge: ['service', 'cache'], why: 'Most product reads repeat.' },
          { text: 'The service can still reach the database', edge: ['service', 'db'], why: 'Cache misses and writes.' },
          { text: 'At least two replicas of the service', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Select the service and raise its replicas.' }
        ],
        reference: mock4,
        referenceNote: '<p>Trade-off to say out loud: cached prices can be seconds stale. For a sale, check the price again at checkout so customers never pay a wrong price.</p>',
        hint: 'Cheapest work first: CDN, then cache.'
      }
    ],
    quiz: [
      { q: 'Why practise mock interviews out loud?', options: ['It is required', 'Explaining is the skill being tested, and silent practice hides gaps', 'It is faster', 'To memorise answers'], answer: 1, explain: 'Communication is scored.' },
      { q: 'In the decomposition mock, why does each service own its database?', options: ['Databases are free', 'So teams can change their data without breaking others', 'For faster joins', 'It is a law'], answer: 1, explain: 'Independent change.' },
      { q: 'In the migration mock, what does the adapter (ACL) do?', options: ['Sends emails', 'Translates between the new service and the vendor\'s model', 'Stores contacts', 'Balances load'], answer: 1, explain: 'Keeps the new design clean.' },
      { q: 'In the quality mock, what trade-off comes with caching prices?', options: ['None', 'Prices may be slightly stale, so check again at checkout', 'Higher cost', 'No replicas needed'], answer: 1, explain: 'Freshness vs speed.' },
      { q: 'What should you compare with the reference answer?', options: ['Colours', 'Your reasoning and trade-offs, not just the boxes', 'Box positions', 'Nothing'], answer: 1, explain: 'Several designs can be right.' }
    ],
    project: {
      id: 'mock-project',
      kind: 'decision',
      title: 'Score yourself on a full mock',
      instructions: '<p>Run one mock with the timer, then write an honest self-review.</p>',
      prompts: [
        { label: 'Which mock, and your decision in two sentences', rows: 2 },
        { label: 'Scores 1-5 for: clarifying, options, decision, communication, risks', rows: 3 },
        { label: 'One thing to do differently next time', rows: 2 }
      ],
      checklist: [
        'A two-sentence decision summary.',
        'Scores for all five areas with a reason each.',
        'A concrete improvement (for example "ask about team size before options").'
      ],
      model: `<p><b>Mock 4:</b> CDN plus a product service with three replicas reading through a cache, prices re-checked at checkout. Chosen because 90% of traffic is repeated reads and the budget rules out a much bigger database.</p>
        <p><b>Scores:</b> clarifying 3 (forgot to ask how stale prices may be), options 4, decision 4, communication 3 (talked too long before drawing), risks 4.</p>
        <p><b>Next time:</b> draw a first sketch by minute 15, and ask about data freshness explicitly.</p>`,
      hint: 'Be honest; nobody else sees it.'
    }
  });
})();
