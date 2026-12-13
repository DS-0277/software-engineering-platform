(function () {
  var big = {
    nodes: [
      { id: 'u', type: 'client', x: 20, y: 170 },
      { id: 'gw', type: 'gateway', x: 190, y: 170, label: 'API gateway' },
      { id: 'shop', type: 'service', x: 400, y: 170, label: 'Shop' },
      { id: 'db', type: 'db', x: 640, y: 170, label: 'Shop DB' }
    ],
    edges: [{ from: 'u', to: 'gw' }, { from: 'gw', to: 'shop' }, { from: 'shop', to: 'db' }]
  };
  var split = {
    nodes: [
      { id: 'u', type: 'client', x: 10, y: 190 },
      { id: 'gw', type: 'gateway', x: 160, y: 190, label: 'API gateway' },
      { id: 'cat', type: 'service', x: 360, y: 20, label: 'Catalogue' },
      { id: 'catdb', type: 'db', x: 580, y: 20, label: 'Catalogue DB' },
      { id: 'ord', type: 'service', x: 360, y: 140, label: 'Orders' },
      { id: 'orddb', type: 'db', x: 580, y: 140, label: 'Orders DB' },
      { id: 'pay', type: 'service', x: 360, y: 260, label: 'Payments' },
      { id: 'paydb', type: 'db', x: 580, y: 260, label: 'Payments DB' },
      { id: 'ev', type: 'stream', x: 360, y: 380, label: 'Order events' },
      { id: 'ship', type: 'service', x: 580, y: 380, label: 'Shipping' },
      { id: 'shipdb', type: 'db', x: 790, y: 380, label: 'Shipping DB' }
    ],
    edges: [
      { from: 'u', to: 'gw' }, { from: 'gw', to: 'cat' }, { from: 'gw', to: 'ord' }, { from: 'gw', to: 'pay' },
      { from: 'cat', to: 'catdb' }, { from: 'ord', to: 'orddb' }, { from: 'pay', to: 'paydb' },
      { from: 'ord', to: 'ev', mode: 'async' }, { from: 'ev', to: 'ship', mode: 'async' }, { from: 'ship', to: 'shipdb' }
    ]
  };
  function ownData(d, G) {
    var svcs = G.ofType('service');
    if (svcs.length < 3) return false;
    var okEach = svcs.every(function (s) { return G.out[s.id].some(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'db'; }); });
    var okDb = G.ofType('db').every(function (db) { return G.inn[db.id].filter(function (e) { return G.byId[e.from] && G.byId[e.from].type === 'service'; }).length <= 1; });
    return okEach && okDb;
  }
  function gwFront(d, G) {
    var gw = G.ofType('gateway')[0], c = G.ofType('client')[0];
    if (!gw || !c) return false;
    return G.out[c.id].every(function (e) { return e.to === gw.id; }) && G.out[gw.id].filter(function (e) { return G.byId[e.to] && G.byId[e.to].type === 'service'; }).length >= 2;
  }

  window.LESSONS.push({
    id: 'microservices',
    title: 'Microservices',
    summary: 'Many small services, each owning one business capability and its own data, deployed independently. What makes a service "micro", how they communicate, and what the style really costs.',
    sections: [
      {
        heading: 'What makes it microservices',
        html: `
          <p>The <b>microservices</b> style (named around 2011-2014, described by James Lewis and Martin Fowler) splits a system into many small services. The important word is not "small" but <b>independent</b>. Each service:</p>
          <ul>
            <li>covers one <b>bounded context</b>: one business capability with its own model (Chapter 6 explains bounded contexts);</li>
            <li><b>owns its data</b>: no other service reads or writes its database;</li>
            <li>is <b>deployed independently</b>, by the one team that owns it;</li>
            <li>talks to others only through <b>published APIs or events</b>.</li>
          </ul>
          <p>Each service is its own architecture quantum (Lesson 3.5). That is the whole point: each can scale, fail, change its technology and release on its own.</p>`
      },
      {
        heading: 'A city of services',
        html: `
          <p>Picture the system as a city where each building is a service with its own storeroom. In the scene below, step through what independence buys: deploying one building while the others keep serving, one building going dark without the city stopping, and scaling only the busy district.</p>`
      },
      {
        heading: 'Own your data, and the cost of it',
        html: `
          <p>"Database per service" is the rule that makes services independent, and also the one that hurts most:</p>
          <ul>
            <li><b>No joins across services.</b> A page that needs orders and customer names must ask two services, or keep a local copy.</li>
            <li><b>No transactions across services.</b> "Take payment and reserve stock" becomes a <b>saga</b>: a series of local steps with compensating actions when one fails (Chapter 7).</li>
            <li><b>Copies of data</b>, kept up to date by events, are normal, so data is sometimes briefly out of date (<b>eventual consistency</b>).</li>
          </ul>`
      },
      {
        heading: 'Choreography and orchestration',
        html: `
          <p>When a business process spans services, someone has to coordinate it. Two approaches:</p>
          <table class="tbl">
            <tr><th></th><th>Orchestration</th><th>Choreography</th></tr>
            <tr><td>How</td><td>One service (the orchestrator) calls the others in order and decides what happens next</td><td>Each service reacts to events from others and publishes its own; no one is in charge</td></tr>
            <tr><td>Good at</td><td>Clear flow, easy to see the state of a process, easy error handling</td><td>Loose coupling, easy to add new reactions</td></tr>
            <tr><td>Weak at</td><td>The orchestrator is coupled to everyone and can become a bottleneck</td><td>The flow is hard to see; error handling is spread out</td></tr>
          </table>
          <p>Many systems mix them: orchestrate a strict, important workflow (checkout), choreograph side effects (emails, analytics).</p>`
      },
      {
        heading: 'The plumbing: gateways and sidecars',
        html: `
          <p>Microservices need shared infrastructure that a monolith did not:</p>
          <ul>
            <li>An <b>API gateway</b>: one entry point for clients, with routing, authentication and rate limits.</li>
            <li><b>Service discovery</b>, <b>central logging</b>, <b>distributed tracing</b> and <b>metrics</b>.</li>
            <li>A <b>sidecar</b>: a small helper process deployed next to every service that handles cross-cutting concerns (encrypted traffic, retries, metrics). A <b>service mesh</b> (Istio, Linkerd) is a fleet of sidecars managed together.</li>
            <li>Automated <b>deployment pipelines</b> for every service, and often containers and Kubernetes.</li>
          </ul>`,
        tip: 'Microservices are an organisational choice as much as a technical one. Without independent teams, automation and good monitoring, they give you all the costs and few of the benefits.'
      },
      {
        heading: 'When to choose them',
        html: `
          <table class="tbl">
            <tr><th>Good at</th><th>Weak at</th></tr>
            <tr><td>Independent deployment by many teams</td><td>Simplicity and cost: many moving parts</td></tr>
            <tr><td>Scaling and fault isolation per capability</td><td>Performance: network calls between services</td></tr>
            <tr><td>Using different technologies where they fit</td><td>Data consistency and reporting across services</td></tr>
            <tr><td>Evolving parts of a large system separately</td><td>Debugging and testing end to end</td></tr>
          </table>
          <p>A common rule of thumb: start with a well-structured monolith or modular monolith, and extract services when a real driver appears (team scale, different scaling, isolation). "Microservices first" for a new product with an unclear domain often ends in a <b>distributed big ball of mud</b>: services that must all change and deploy together.</p>`
      }
    ],
    mistakes: [
      'Splitting services by technical layer or by data table instead of by business capability.',
      'Sharing one database between "micro" services.',
      'Long chains of synchronous calls between services for each user request.',
      'Starting with dozens of services before the domain and the team structure are understood.',
      'Skipping the plumbing: no tracing, no central logs, manual deployments.'
    ],
    recap: [
      'Microservices: many independently deployable services, each owning one capability and its data.',
      'Each service is its own quantum: it scales, fails and releases alone.',
      'Database per service means no cross-service joins or transactions: use APIs, events, copies and sagas.',
      'Coordinate with orchestration (one in charge) or choreography (react to events), often mixed.',
      'They need gateways, discovery, tracing, sidecars and automation, and suit large organisations best.'
    ],
    exercises: [
      {
        id: 'ms-design',
        kind: 'design',
        title: 'Break a shop into services',
        instructions: `<p>Split the shop monolith into microservices:</p>
          <ul>
            <li>At least <b>three services</b> (for example Catalogue, Orders, Payments), each with <b>its own database</b>. No database may be used by two services.</li>
            <li>Clients only talk to the <b>API gateway</b>, which routes to the services.</li>
            <li>When an order is placed, <b>Shipping</b> should find out through an <b>event</b>, not a direct call: Orders publishes to an event stream asynchronously.</li>
          </ul>`,
        palette: ['service', 'db', 'gateway', 'stream', 'queue', 'client'],
        starter: big,
        rubric: [
          { text: 'At least three services', has: 'service', min: 3, why: 'Split by business capability.' },
          { text: 'Each service has its own database, never shared', test: ownData, why: 'Give every service its own database, and do not connect two services to the same one.' },
          { text: 'Clients go through the gateway, which routes to several services', test: gwFront, why: 'Users → gateway → each service.' },
          { text: 'A service publishes events asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Connect Orders to an event stream and make the arrow asynchronous.' },
          { text: 'Another service reacts to those events', path: [['stream', 'queue'], 'service'], why: 'Connect the stream to Shipping.' }
        ],
        reference: split,
        referenceNote: '<p>Each service owns its data. The gateway is the only front door. Shipping learns about orders from events, so Orders does not even need to know Shipping exists, and Shipping can be down for a while without blocking checkout.</p>',
        hint: 'Delete the Shop and its database, add services each with a database, then add an event stream between Orders and Shipping.'
      },
      {
        id: 'ms-coord',
        kind: 'scenario',
        type: 'sort',
        title: 'Orchestration or choreography?',
        instructions: '<p>Which coordination style fits each part of a travel-booking system best?</p>',
        buckets: ['Orchestration', 'Choreography'],
        items: [
          { text: 'Book flight, then hotel, then car; if the car fails, cancel the hotel and the flight', bucket: 'Orchestration', why: 'A strict sequence with compensation is easier with one coordinator.' },
          { text: 'A support agent needs to see exactly where a booking is stuck', bucket: 'Orchestration', why: 'The orchestrator holds the state of the process.' },
          { text: 'After a booking, send an email, update loyalty points and feed analytics', bucket: 'Choreography', why: 'Independent side effects reacting to a BookingConfirmed event.' },
          { text: 'Other teams often want to add new reactions to bookings without asking the booking team', bucket: 'Choreography', why: 'New subscribers need no change to the publisher.' }
        ],
        hint: 'Strict, visible flows: orchestration. Loose side effects: choreography.'
      },
      {
        id: 'ms-mud',
        kind: 'scenario',
        type: 'choice',
        title: 'A distributed big ball of mud',
        instructions: '<p>A company has 25 "microservices". Every release needs 8 of them deployed together in a fixed order, and they all read the same customer table. What is the real problem?</p>',
        options: [
          { text: 'They need more services.', why: 'More services would add more coordination.' },
          { text: 'The services are not independent: shared data and coordinated releases make them one quantum with network calls added.', why: 'Yes. That is a distributed big ball of mud: the costs of microservices without the independence.' },
          { text: 'Kubernetes is configured wrongly.', why: 'Infrastructure cannot fix coupling in the design.' },
          { text: 'They should release less often.', why: 'Releasing less often hides the coupling but does not remove it.' }
        ],
        answer: 1,
        hint: 'Look for shared data and things that must deploy together.'
      }
    ],
    quiz: [
      { q: 'What matters most in "microservices"?', options: ['That each service is under 100 lines', 'That each service is independently deployable and owns its data', 'That it uses Kubernetes', 'That it uses a new language'], answer: 1, explain: 'Independence, not size.' },
      { q: 'What does "database per service" prevent?', options: ['Backups', 'Other services coupling to its tables', 'Scaling', 'Using SQL'], answer: 1, explain: 'Only the owner touches its data.' },
      { q: 'How is a transaction across services usually handled?', options: ['One big database lock', 'A saga: local steps with compensating actions', 'It cannot be done', 'By the API gateway'], answer: 1, explain: 'Covered in Chapter 7.' },
      { q: 'What is choreography?', options: ['One service tells the others what to do', 'Services react to each other\'s events, with no central coordinator', 'A deployment tool', 'A database feature'], answer: 1, explain: 'No one is in charge.' },
      { q: 'What does a sidecar do?', options: ['Stores data', 'Handles cross-cutting concerns such as encryption, retries and metrics next to each service', 'Replaces the gateway', 'Runs the UI'], answer: 1, explain: 'A service mesh is a fleet of sidecars.' },
      { q: 'What is a common sensible path to microservices?', options: ['Start with 50 services on day one', 'Start with a well-structured (modular) monolith and extract services when a real driver appears', 'Never use them', 'Split by database table'], answer: 1, explain: 'Extract when the need is real.' }
    ],
    project: {
      id: 'ms-project',
      kind: 'decision',
      title: 'Should this start-up use microservices?',
      instructions: `<p>A 6-person start-up is building a pet-sitting marketplace. The founders read that big tech uses microservices and want 12 services from day one, each in a different language "to stay flexible". They have no operations engineer and expect about 50 bookings a day in the first year.</p>
        <p>Write your advice: what you recommend now, what would make you change your mind later, and how to keep that later move cheap.</p>`,
      prompts: [
        { label: 'Your recommendation now, and why', rows: 3 },
        { label: 'Signals that would justify extracting services later', rows: 3 },
        { label: 'How to keep a later extraction cheap', rows: 3 }
      ],
      checklist: [
        'Recommends a (modular) monolith now, given team size, load and lack of operations skills.',
        'Names the costs of 12 services: deployment, monitoring, network failures, data consistency.',
        'Names concrete triggers: team growth, a part needing different scaling, isolation needs.',
        'Keeps extraction cheap: domain modules, own tables per module, events between modules, enforced boundaries.'
      ],
      model: `<p><b>Now:</b> a modular monolith in one language the team knows well, deployed to a managed platform. Six people and 50 bookings a day do not need independent scaling or deployment; 12 services would mean 12 pipelines, network failure handling, distributed tracing and sagas, with nobody to run them.</p>
        <p><b>Triggers to extract:</b> the team grows past two or three teams that block each other; one capability (for example search or messaging) needs very different scaling; a part needs strict isolation (payments); release coordination becomes the main bottleneck.</p>
        <p><b>Keeping it cheap:</b> modules by business capability (Sitters, Bookings, Payments, Messaging, Reviews), each with its own tables and a public API; communication between modules through in-process events where it makes sense; boundary checks in the build. Extracting a module later then mostly means moving it behind a network API and giving it its own database.</p>`,
      hint: 'Match the style to the team and the load, not to what big companies do.'
    }
  });
})();
