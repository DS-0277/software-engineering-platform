(function () {
  var direct = {
    nodes: [
      { id: 'app', type: 'client', x: 30, y: 150, label: 'Mobile app' },
      { id: 'ord', type: 'service', x: 340, y: 30, label: 'Orders' },
      { id: 'cat', type: 'service', x: 340, y: 150, label: 'Catalogue' },
      { id: 'acc', type: 'service', x: 340, y: 270, label: 'Accounts' }
    ],
    edges: [{ from: 'app', to: 'ord' }, { from: 'app', to: 'cat' }, { from: 'app', to: 'acc' }]
  };
  var gated = {
    nodes: [
      { id: 'app', type: 'client', x: 30, y: 150, label: 'Mobile app' },
      { id: 'gw', type: 'gateway', x: 260, y: 150, label: 'API gateway' },
      { id: 'auth', type: 'auth', x: 260, y: 290, label: 'Auth' },
      { id: 'ord', type: 'service', x: 520, y: 30, label: 'Orders' },
      { id: 'cat', type: 'service', x: 520, y: 150, label: 'Catalogue' },
      { id: 'acc', type: 'service', x: 520, y: 270, label: 'Accounts' }
    ],
    edges: [{ from: 'app', to: 'gw' }, { from: 'gw', to: 'auth' }, { from: 'gw', to: 'ord' }, { from: 'gw', to: 'cat' }, { from: 'gw', to: 'acc' }]
  };
  window.LESSONS.push({
    id: 'api-gateways',
    title: 'API Gateways and Backends for Frontends',
    summary: 'An API gateway is the single front door to many services. It handles routing, sign-in checks and rate limits in one place. A backend for frontend (BFF) goes further: one small gateway per kind of client, shaped for its screens.',
    sections: [
      {
        heading: 'Why a front door',
        html: `
          <p>Without a gateway, every client must know every service\'s address, every service must check tokens and limit abuse itself, and a phone makes many slow calls to build one screen. A <b>gateway</b> sits in front and takes on the jobs every request needs:</p>
          <ul>
            <li><b>Routing:</b> <code>/orders/*</code> to Orders, <code>/products/*</code> to Catalogue.</li>
            <li><b>Authentication:</b> check the token once; pass the user id inward.</li>
            <li><b>Rate limiting:</b> stop one client from flooding everyone (<code>429</code>).</li>
            <li><b>TLS, CORS, request size limits, logging</b> and sometimes caching.</li>
            <li><b>Aggregation:</b> combine several service calls into one response.</li>
          </ul>`
      },
      {
        heading: 'Backends for frontends',
        html: `
          <p>A phone, a web app and a smart TV need different data and shapes. One gateway serving all of them grows a tangle of special cases. A <b>backend for frontend</b> (BFF) is a small service <b>per client type</b>, usually owned by that client\'s team, which calls the domain services and returns exactly what its screens need.</p>`
      },
      {
        heading: 'From direct calls to a gateway',
        html: '<p>Step through the scene: phones calling services directly, then a gateway, then sign-in and rate limits at the edge, then one BFF per app.</p>'
      },
      {
        heading: 'Keep the gateway thin',
        html: `
          <p>The gateway is on every request, so it is a <b>single point of failure</b> and a possible bottleneck: run several copies behind a load balancer. The bigger risk is <b>business logic creeping in</b> ("just add the discount rule in the gateway"), which turns it into the old enterprise service bus (Chapter 5). Rule of thumb: <b>cross-cutting concerns in the gateway, business rules in the services</b>, and screen-shaping in BFFs.</p>`,
        tip: 'Managed gateways (from cloud providers) and open-source ones are mature. Building your own is rarely worth it.'
      }
    ],
    mistakes: [
      'Business rules in the gateway.',
      'One shared gateway with a different special case for every client.',
      'A single gateway instance (a single point of failure).',
      'Services that trust any caller because "the gateway checks tokens", even when reachable from elsewhere.'
    ],
    recap: [
      'A gateway is the front door: routing, auth, rate limits, TLS, logging.',
      'A BFF is a small backend per client type, shaped for its screens.',
      'Cross-cutting concerns at the edge; business rules in services.',
      'Run several gateway copies; it is on every request.',
      'Services should still check who is calling (defence in depth).'
    ],
    exercises: [
      {
        id: 'gw-design',
        kind: 'design',
        title: 'Put a gateway in front',
        instructions: `<p>The mobile app calls three services directly. Add an <b>API gateway</b> so the app only talks to the gateway, the gateway routes to the three services, and the gateway uses an <b>Auth</b> component to check tokens.</p>`,
        palette: ['client', 'gateway', 'auth', 'service', 'db', 'cache'],
        starter: direct,
        rubric: [
          { text: 'There is an API gateway', has: 'gateway', why: 'Add an API gateway box.' },
          { text: 'The app talks to the gateway', path: ['client', 'gateway'], why: 'Connect the app to the gateway.' },
          { text: 'The app no longer calls services directly', noEdge: ['client', 'service'], why: 'Remove the arrows from the app to the services.' },
          { text: 'The gateway routes to services', path: ['gateway', 'service'], why: 'Connect the gateway to the services.' },
          { text: 'The gateway checks tokens with Auth', path: ['gateway', 'auth'], why: 'Add an Auth box and connect the gateway to it.' }
        ],
        reference: gated,
        referenceNote: '<p>One front door. The app knows a single address; tokens are checked once at the edge; services can be moved or split without changing the app.</p>',
        hint: 'Delete the three arrows from the app, add a gateway, then connect app → gateway → each service.'
      },
      {
        id: 'gw-where',
        kind: 'scenario',
        type: 'sort',
        title: 'Gateway, BFF or service?',
        instructions: '<p>Where does each responsibility belong?</p>',
        buckets: ['API gateway', 'BFF', 'Domain service'],
        items: [
          { text: 'Reject requests without a valid token', bucket: 'API gateway', why: 'Cross-cutting, every request.' },
          { text: 'Limit each client to 100 requests per second', bucket: 'API gateway', why: 'Edge protection.' },
          { text: 'Combine order, delivery and restaurant data for the phone\'s order screen', bucket: 'BFF', why: 'Shaped for one client\'s screen.' },
          { text: 'Decide whether a voucher can be used on this order', bucket: 'Domain service', why: 'A business rule.' },
          { text: 'Send smaller images and fewer fields to the smartwatch app', bucket: 'BFF', why: 'Client-specific.' }
        ],
        hint: 'Every request? One client? Business rule?'
      }
    ],
    quiz: [
      { q: 'Which job belongs in an API gateway?', options: ['Calculating tax', 'Rate limiting and token checks', 'Storing orders', 'Rendering HTML templates'], answer: 1, explain: 'Cross-cutting concerns.' },
      { q: 'What is a backend for frontend?', options: ['A CSS framework', 'A small backend per client type, shaped for its screens', 'A database', 'A CDN'], answer: 1, explain: 'Often owned by the client team.' },
      { q: 'What is the main risk of a growing gateway?', options: ['It gets too fast', 'Business logic creeps in and it becomes a bottleneck like an ESB', 'It stops routing', 'Nothing'], answer: 1, explain: 'Keep it thin.' },
      { q: 'Why run several gateway instances?', options: ['Licensing', 'It is on every request, so one instance is a single point of failure', 'To save money', 'For SEO'], answer: 1, explain: 'High availability.' },
      { q: 'A gateway aggregating calls mainly helps…', options: ['Database size', 'Clients on slow networks make fewer round trips', 'Code formatting', 'Security only'], answer: 1, explain: 'Fewer round trips.' }
    ],
    project: {
      id: 'gw-project',
      kind: 'decision',
      title: 'Edge design for a banking app',
      instructions: `<p>A bank has a web app, a phone app and an API for licensed partners. Behind them are services for accounts, payments, cards and statements.</p>`,
      prompts: [
        { label: 'Gateways and BFFs you would add, and who owns them', rows: 3 },
        { label: 'What happens at the edge for each request', rows: 3 },
        { label: 'What must never live in the gateway', rows: 2 }
      ],
      checklist: [
        'A gateway (several instances) for TLS, token checks, rate limits and logging.',
        'BFFs for web and phone, owned by those teams; a separate partner API with stricter limits and its own credentials.',
        'Services still verify identity and permissions (defence in depth).',
        'Business rules such as payment limits stay in the payments service.'
      ],
      model: `<p><b>Edge:</b> a managed API gateway with several instances. Web BFF and Mobile BFF owned by those teams; a Partner API with separate credentials, quotas and audit logs.</p>
        <p><b>Per request:</b> TLS, token or certificate check, rate limit, request size limit, correlation id, then route to the right BFF or partner API.</p>
        <p><b>Never in the gateway:</b> payment limits, fraud rules, balance checks. Those live in the domain services, which also check the caller\'s permissions.</p>`,
      hint: 'Three kinds of clients, three different needs.'
    }
  });
})();
