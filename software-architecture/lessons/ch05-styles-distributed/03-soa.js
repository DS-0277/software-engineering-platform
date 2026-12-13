window.LESSONS.push({
  id: 'soa',
  title: 'Service-Oriented Architecture and the ESB',
  summary: 'The enterprise style of the 2000s: reusable services wired together through an enterprise service bus. How it worked, what it promised, and why most teams moved on.',
  sections: [
    {
      heading: 'The big idea: reuse',
      html: `
        <p>In the early 2000s large companies had dozens of separate systems (billing, customer records, stock) that did not talk to each other. <b>Service-oriented architecture (SOA)</b> promised to fix this by wrapping each capability as a reusable <b>service</b> and composing business processes from them.</p>
        <p>The driving goal was <b>reuse</b>: build "Get customer" once and let every process across the company use it. Services were usually described with formal contracts (WSDL) and called with SOAP messages over HTTP.</p>`
    },
    {
      heading: 'Orchestration and the enterprise service bus',
      html: `
        <p>Classic SOA arranged services in layers:</p>
        <ul>
          <li><b>Business services</b>: coarse, process-level ("Open account").</li>
          <li><b>Enterprise services</b>: shared, reusable building blocks ("Create customer", "Check credit").</li>
          <li><b>Application and infrastructure services</b>: specific to one system, or technical (logging, auditing).</li>
        </ul>
        <p>In the middle sat the <b>enterprise service bus (ESB)</b>, a central piece of middleware that did a lot of work:</p>
        <ul>
          <li><b>Routing</b> messages to the right service;</li>
          <li><b>Transforming</b> data between formats;</li>
          <li><b>Orchestrating</b> processes: calling services in order, with business logic in the bus;</li>
          <li><b>Protocol conversion</b>, security and monitoring.</li>
        </ul>
        <p>Watch a message travel through an ESB, compared with direct calls, in the animation below.</p>`
    },
    {
      heading: 'Why it fell out of favour',
      html: `
        <p>SOA's ideas live on, but its classic form struggled:</p>
        <ul>
          <li><b>Reuse created coupling.</b> When twenty processes share one "Customer" service, nobody can change it without coordinating twenty teams.</li>
          <li><b>The bus became the bottleneck.</b> Logic piled up in the ESB, owned by one central integration team that every project waited for: a "smart pipe" with "dumb endpoints".</li>
          <li><b>Technical partitioning.</b> Splitting by technical layer (business, enterprise, infrastructure services) meant one business change touched many services across many teams.</li>
          <li><b>Heavy tooling and standards</b> (WS-* specifications) made simple things slow.</li>
        </ul>
        <p>Microservices grew partly as a reaction: <b>"smart endpoints and dumb pipes"</b> (Martin Fowler and James Lewis), domain partitioning instead of technical layers, and <b>duplication preferred over coupling</b>.</p>`,
      tip: 'Reuse is not free. Shared code and shared services couple everyone who uses them. Reuse things that change rarely; duplicate things that change often.'
    },
    {
      heading: 'What survived',
      html: `
        <p>Good ideas from SOA are still everywhere: services with explicit contracts, integration through messages, and central gateways for cross-cutting concerns such as authentication. Many enterprises still run ESBs to connect old systems. The lesson is about <b>where logic lives</b>: keep business logic in the services that own it, and keep the plumbing between them simple.</p>`
    }
  ],
  mistakes: [
    'Putting business rules into integration middleware where no domain team owns them.',
    'Maximising reuse of services that change often, coupling every process to them.',
    'Organising services by technical layer, so every feature needs several teams.',
    'Dismissing SOA entirely: its contract-first and messaging ideas are still sound.'
  ],
  recap: [
    'SOA wrapped company capabilities as reusable services, composed into processes.',
    'The ESB routed, transformed and orchestrated messages, often holding business logic.',
    'Heavy reuse and a central bus created coupling and bottlenecks.',
    'Microservices reacted with domain partitioning, smart endpoints, dumb pipes, and duplication over coupling.'
  ],
  exercises: [
    {
      id: 'soa-compare',
      kind: 'scenario',
      type: 'sort',
      title: 'Classic SOA or microservices?',
      instructions: '<p>Which style does each statement describe best?</p>',
      buckets: ['Classic SOA', 'Microservices'],
      items: [
        { text: 'Business logic for the order process lives in a central bus', bucket: 'Classic SOA', why: 'Orchestration in the ESB: smart pipes.' },
        { text: 'Maximise reuse: one Customer service for the whole company', bucket: 'Classic SOA', why: 'Reuse was the main goal.' },
        { text: 'Services are split by technical layer (business, enterprise, infrastructure)', bucket: 'Classic SOA', why: 'Technical partitioning.' },
        { text: 'Each service owns one business capability and its own data', bucket: 'Microservices', why: 'Domain partitioning and data ownership.' },
        { text: 'Prefer copying a little code over sharing a library that couples teams', bucket: 'Microservices', why: 'Duplication over coupling.' },
        { text: 'Simple pipes (HTTP, a message broker); logic stays in the services', bucket: 'Microservices', why: 'Smart endpoints, dumb pipes.' }
      ],
      hint: 'Where does the logic live, and what is the main goal?'
    },
    {
      id: 'soa-bottleneck',
      kind: 'scenario',
      type: 'choice',
      title: 'The integration queue',
      instructions: '<p>A bank runs an ESB owned by a central integration team. Every new product needs changes to bus routing and transformation rules, and the integration team has a 4-month backlog. What is the underlying architectural problem?</p>',
      options: [
        { text: 'The integration team is too slow and should work harder.', why: 'The structure makes them a bottleneck however hard they work.' },
        { text: 'Business logic and routing are centralised in a shared bus that one team owns, so every change queues behind it.', why: 'Yes. Smart pipes concentrate change in one place; Conway\'s Law makes that team the bottleneck.' },
        { text: 'The bus uses the wrong protocol.', why: 'Protocols are not the main issue.' },
        { text: 'There are too few services.', why: 'Adding services would only add more bus work.' }
      ],
      answer: 1,
      hint: 'Where does every change have to go?'
    }
  ],
  quiz: [
    { q: 'What was the main goal of classic SOA?', options: ['Independent deployment', 'Reuse of services across the enterprise', 'Serverless computing', 'Small teams'], answer: 1, explain: 'Build a capability once, use it everywhere.' },
    { q: 'What does an enterprise service bus do?', options: ['Stores files', 'Routes, transforms and orchestrates messages between services', 'Renders web pages', 'Replaces the database'], answer: 1, explain: 'Central middleware for integration.' },
    { q: 'Why did heavy reuse cause problems?', options: ['Reuse made code slower', 'Many processes depended on the same services, so changes needed many teams to coordinate', 'Reuse is illegal', 'It saved too much money'], answer: 1, explain: 'Reuse creates coupling.' },
    { q: 'What does "smart endpoints and dumb pipes" mean?', options: ['Logic lives in the services; the transport just carries messages', 'Pipes contain the business rules', 'Endpoints have no logic', 'Use only one service'], answer: 0, explain: 'The opposite of logic-heavy ESBs.' },
    { q: 'Which SOA idea is still widely used?', options: ['Explicit service contracts and message-based integration', 'One central team for all integration', 'Business logic in middleware', 'Technical partitioning of all services'], answer: 0, explain: 'Contracts and messaging remain sound.' }
  ],
  project: {
    id: 'soa-project',
    kind: 'decision',
    title: 'Plan an exit from an overloaded ESB',
    instructions: `<p>A retailer's ESB contains the whole "order to delivery" process: it calls Stock, then Payment, then Warehouse, then Courier, with discount rules and country-specific tax rules written in the bus's own scripting language. Only two people understand it. The company wants to add two new countries this year.</p>
      <p>Propose where the logic should move, how the services should talk afterwards, and how to migrate without a big-bang rewrite.</p>`,
    prompts: [
      { label: 'Where should the discount and tax rules live?', rows: 2 },
      { label: 'How should the order process be coordinated afterwards?', rows: 3 },
      { label: 'Migration steps', rows: 4 }
    ],
    checklist: [
      'Business rules move into services owned by domain teams (for example Pricing & Tax, Ordering).',
      'Coordination is explicit: an orchestrating Ordering service or events (choreography), with a reason.',
      'The bus becomes a simple router or is retired.',
      'Migration is incremental: one route or country at a time, with the old path kept as fallback.'
    ],
    model: `<p><b>Rules.</b> Discount and tax rules move into a Pricing &amp; Tax service owned by a domain team, with tax per country as configuration or plug-ins (Lesson 4.5), so new countries do not need bus changes.</p>
      <p><b>Coordination.</b> An Ordering service orchestrates the process explicitly (reserve stock, take payment, request picking), because the steps are strictly ordered and need compensation if payment fails. Warehouse and Courier react to events such as <code>OrderPaid</code> and <code>ParcelPacked</code>, which loosens the later steps.</p>
      <p><b>Migration.</b> (1) Write characterisation tests for today's bus behaviour. (2) Build Pricing &amp; Tax and call it from the bus, replacing the bus scripts. (3) Build Ordering and route one country's orders to it, keeping the bus path for others. (4) Move country by country, starting with the two new countries. (5) When no routes remain, reduce the ESB to simple message routing or retire it.</p>`,
    hint: 'Take the logic out of the pipe first; then change how the services are coordinated.'
  }
});
