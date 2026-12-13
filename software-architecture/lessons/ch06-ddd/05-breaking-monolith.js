(function () {
  function find(G, re) { return G.nodes.filter(function (n) { return re.test(n.label || ''); })[0]; }
  var mono = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 160 },
      { id: 'mono', type: 'service', x: 260, y: 160, label: 'Shop monolith' },
      { id: 'db', type: 'db', x: 520, y: 160, label: 'Shop DB' }
    ],
    edges: [{ from: 'u', to: 'mono' }, { from: 'mono', to: 'db' }]
  };
  var target = {
    nodes: [
      { id: 'u', type: 'client', x: 10, y: 170 },
      { id: 'gw', type: 'gateway', x: 170, y: 170, label: 'Routing facade' },
      { id: 'mono', type: 'service', x: 400, y: 40, label: 'Shop monolith' },
      { id: 'db', type: 'db', x: 640, y: 40, label: 'Shop DB' },
      { id: 'cat', type: 'service', x: 400, y: 170, label: 'Catalogue service' },
      { id: 'catdb', type: 'db', x: 640, y: 170, label: 'Catalogue DB' },
      { id: 'rev', type: 'service', x: 400, y: 300, label: 'Reviews service' },
      { id: 'revdb', type: 'db', x: 640, y: 300, label: 'Reviews DB' },
      { id: 'acl', type: 'module', x: 400, y: 420, label: 'Monolith ACL' }
    ],
    edges: [
      { from: 'u', to: 'gw' }, { from: 'gw', to: 'mono' }, { from: 'gw', to: 'cat' }, { from: 'gw', to: 'rev' },
      { from: 'mono', to: 'db' }, { from: 'cat', to: 'catdb' }, { from: 'rev', to: 'revdb' },
      { from: 'rev', to: 'acl' }, { from: 'acl', to: 'mono' }
    ]
  };
  function facadeFront(d, G) {
    var gw = G.ofType(['gateway', 'lb'])[0], c = G.ofType('client')[0], m = find(G, /monolith/i);
    if (!gw || !c || !m) return false;
    return G.out[c.id].every(function (e) { return e.to === gw.id; }) && G.out[gw.id].some(function (e) { return e.to === m.id; });
  }
  function twoExtracted(d, G) {
    var m = find(G, /monolith/i);
    var svcs = G.ofType('service').filter(function (s) { return !m || s.id !== m.id; });
    if (svcs.length < 2) return false;
    var mdb = m && G.out[m.id].filter(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'db'; }).map(function (e) { return e.to; });
    return svcs.every(function (s) {
      var dbs = G.out[s.id].filter(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'db'; }).map(function (e) { return e.to; });
      return dbs.length > 0 && dbs.every(function (x) { return !mdb || mdb.indexOf(x) === -1; });
    });
  }
  function noDirectToMono(d, G) {
    var m = find(G, /monolith/i); if (!m) return false;
    return G.inn[m.id].every(function (e) { var f = G.byId[e.from]; return f && (f.type === 'gateway' || f.type === 'lb' || /acl|anti|adapter|translat/i.test(f.label || '')); });
  }

  window.LESSONS.push({
    id: 'breaking-monolith',
    title: 'Breaking Up a Monolith',
    summary: 'Moving from a monolith to services without a big-bang rewrite: the strangler fig, branch by abstraction, anti-corruption layers, and the hardest part, moving the data.',
    sections: [
      {
        heading: 'Never the big rewrite',
        html: `
          <p>The tempting plan is "stop, rewrite everything as services, switch over in a year". It rarely works: the old system keeps changing, the new one lags behind, nobody sees value for a year, and the switch-over day is terrifying.</p>
          <p>The safer path is <b>incremental</b>: move one piece at a time, each piece live in production before the next starts, and keep the option to stop halfway with a working system.</p>`
      },
      {
        heading: 'The strangler fig',
        html: `
          <p>A strangler fig grows around a tree until it can stand on its own. The <b>strangler fig pattern</b> (Martin Fowler, 2004) does the same to a system:</p>
          <ol>
            <li>Put a <b>routing facade</b> (a proxy or API gateway) in front of the monolith. At first it sends everything to the monolith.</li>
            <li>Build one capability as a new service. Switch <b>its routes</b> in the facade to the new service.</li>
            <li>Repeat, one capability at a time, starting with ones that are valuable and loosely coupled.</li>
            <li>When nothing is routed to the monolith any more, switch it off.</li>
          </ol>
          <p>Step through it in the scene below.</p>`
      },
      {
        heading: 'Branch by abstraction',
        html: `
          <p>Some capabilities are called from <i>inside</i> the monolith, not through URLs, so a facade cannot reroute them. <b>Branch by abstraction</b> works in the code:</p>
          <ol>
            <li>Put an interface in front of the old implementation, and make all callers use it.</li>
            <li>Write a new implementation behind the same interface (one that calls the new service).</li>
            <li>Switch callers over gradually with a feature flag; compare results if you can.</li>
            <li>Delete the old implementation.</li>
          </ol>`
      },
      {
        heading: 'Data is the hard part',
        html: `
          <p>Moving code is easy compared with moving data. A typical sequence for one capability:</p>
          <ol>
            <li>The new service <b>reads</b> the monolith\'s tables through an anti-corruption layer (or a view).</li>
            <li>The new service gets its <b>own database</b>; data is copied and kept in sync (events or change data capture).</li>
            <li>The new service becomes the <b>owner</b>: writes happen there, and the monolith reads from it.</li>
            <li>The old tables are removed.</li>
          </ol>
          <p>Each step is reversible until the last. Expect reports and joins to need rethinking (Lesson 5.4).</p>`,
        tip: 'Pick the first service to extract carefully: valuable, changing often, with few dependencies into the rest of the monolith. Do not start with the core\'s most tangled part.'
      }
    ],
    mistakes: [
      'A big-bang rewrite with a switch-over date.',
      'Extracting the most tangled part first.',
      'Moving code but leaving the new service reading and writing the monolith\'s tables forever.',
      'No routing facade, so every client has to change for every extraction.',
      'Extracting services along technical layers instead of bounded contexts.'
    ],
    recap: [
      'Migrate incrementally; avoid big-bang rewrites.',
      'Strangler fig: a facade in front, move routes one capability at a time.',
      'Branch by abstraction: an interface inside the code, swap implementations behind it.',
      'Move data in steps: read through an ACL, copy, transfer ownership, delete.',
      'Extract along bounded contexts, starting with valuable, loosely coupled ones.'
    ],
    exercises: [
      {
        id: 'bm-design',
        kind: 'design',
        title: 'Halfway through a strangler migration',
        instructions: `<p>Draw the shop half-way through its migration:</p>
          <ul>
            <li>Users reach everything through a <b>routing facade</b> (API gateway), which still sends some routes to the monolith.</li>
            <li><b>Two extracted services</b>, each with <b>its own database</b> (not the monolith\'s).</li>
            <li>Nothing calls the monolith directly except the facade, or a translator named with "ACL".</li>
          </ul>`,
        palette: ['gateway', 'service', 'db', 'module', 'client'],
        starter: mono,
        rubric: [
          { text: 'Users go through a facade that still routes to the monolith', test: facadeFront, why: 'Add an API gateway between users and the monolith.' },
          { text: 'Two extracted services, each with its own database', test: twoExtracted, why: 'Add two services with their own databases.' },
          { text: 'Only the facade or an ACL calls the monolith', test: noDirectToMono, why: 'If a new service needs the monolith, go through a module named "Monolith ACL".' }
        ],
        reference: target,
        referenceNote: '<p>The facade routes /catalogue and /reviews to the new services and everything else to the monolith. Reviews still needs customer names from the monolith, so it asks through the Monolith ACL, which turns the old customer model into Reviews\' own. Each new service owns its data.</p>',
        hint: 'Gateway first, then two services with databases, then an ACL module in front of the monolith.'
      },
      {
        id: 'bm-order',
        kind: 'scenario',
        type: 'order',
        title: 'Move the data safely',
        instructions: '<p>Put the steps for moving Catalogue\'s data out of the monolith in a safe order.</p>',
        items: ['Catalogue service reads the monolith\'s product tables through an ACL', 'Give Catalogue its own database and copy the product data', 'Keep both copies in sync while traffic moves', 'Make Catalogue the owner: writes go there, the monolith reads from it', 'Remove the old product tables from the monolith'],
        hint: 'Read, copy, sync, transfer ownership, delete.'
      },
      {
        id: 'bm-first',
        kind: 'scenario',
        type: 'choice',
        title: 'What to extract first',
        instructions: '<p>Which capability is the best first candidate to extract from a retailer\'s monolith?</p>',
        options: [
          { text: 'Pricing, which every other module calls dozens of times per request', why: 'Highly coupled; a risky first move.' },
          { text: 'Product reviews: valuable, changing often, and with few calls into the rest of the system', why: 'Yes. Low coupling and real value make a good first step.' },
          { text: 'The whole checkout at once', why: 'Too big and too central for a first extraction.' },
          { text: 'The database', why: 'A database is not a capability.' }
        ],
        answer: 1,
        hint: 'Valuable and loosely coupled.'
      }
    ],
    quiz: [
      { q: 'What does the strangler fig pattern put in front of the monolith?', options: ['A cache', 'A routing facade (proxy or gateway)', 'A new database', 'A queue'], answer: 1, explain: 'Routes move one at a time.' },
      { q: 'When is branch by abstraction needed?', options: ['For URL routes', 'When a capability is called from inside the monolith\'s code', 'For databases only', 'Never'], answer: 1, explain: 'A facade cannot reroute internal calls.' },
      { q: 'What is usually the hardest part of extracting a service?', options: ['Naming it', 'Moving its data and ownership', 'Writing the Dockerfile', 'The UI'], answer: 1, explain: 'Data has the most coupling.' },
      { q: 'Why avoid a big-bang rewrite?', options: ['It is too cheap', 'No value until the end, the old system keeps moving, and the switch-over is risky', 'It is too fast', 'Rewrites are forbidden'], answer: 1, explain: 'Incremental is safer.' },
      { q: 'Along what lines should services be extracted?', options: ['Technical layers', 'Bounded contexts', 'Database tables', 'File folders'], answer: 1, explain: 'Business boundaries.' }
    ],
    project: {
      id: 'bm-project',
      kind: 'decision',
      title: 'A four-step migration plan',
      instructions: `<p>A 12-year-old travel-booking monolith (flights, hotels, car hire, customer accounts, loyalty points, invoicing) must become several services over two years. Releases are monthly and risky. Write a migration plan in four steps.</p>`,
      prompts: [
        { label: 'Step 1', rows: 3 },
        { label: 'Step 2', rows: 3 },
        { label: 'Step 3', rows: 3 },
        { label: 'Step 4', rows: 3 },
        { label: 'How you will know each step worked, and how you could stop safely', rows: 3 }
      ],
      checklist: [
        'Step 1 adds a routing facade, monitoring and modular boundaries inside the monolith.',
        'Extracts a loosely coupled, valuable context first (e.g. loyalty or car hire).',
        'Moves data in stages with ACLs and sync, not a one-day migration.',
        'Uses branch by abstraction for capabilities called internally.',
        'Defines success measures (error rates, lead time) and safe stopping points.'
      ],
      model: `<p><b>Step 1:</b> put a routing facade in front, add tracing and dashboards, and draw module boundaries inside the monolith (modular monolith first). Run an event storm to agree on contexts.</p>
        <p><b>Step 2:</b> extract Loyalty: few dependencies, valuable to marketing. It reads the monolith through an ACL, then gets its own database synced by events, then becomes the owner.</p>
        <p><b>Step 3:</b> extract Car hire (a separate partner integration) behind the facade, and use branch by abstraction for the internal calls from Bookings to Invoicing.</p>
        <p><b>Step 4:</b> extract Invoicing, then reassess: flights and hotels may stay together if they change together.</p>
        <p><b>Measures and stopping:</b> each step must keep error rates and latency flat and shorten release lead time for that area. After any step the system is fully working, so the programme can pause without a half-built system.</p>`,
      hint: 'Every step should leave a working system.'
    }
  });
})();
