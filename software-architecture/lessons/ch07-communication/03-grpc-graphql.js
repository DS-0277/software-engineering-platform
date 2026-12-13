(function () {
  window.LESSONS.push({
    id: 'grpc-graphql',
    title: 'gRPC and GraphQL',
    summary: 'REST is not the only style. gRPC gives fast, strongly typed calls between services; GraphQL lets a client ask for exactly the data a screen needs in one request. Each fits a different job.',
    sections: [
      {
        heading: 'gRPC: typed calls between services',
        html: `
          <p><b>gRPC</b> describes an API as a contract in a <code>.proto</code> file: services, methods and message types. Tools generate client and server code in many languages, so a typo in a field name fails at compile time, not in production.</p>
          <ul>
            <li>Messages are sent in a compact <b>binary</b> format over HTTP/2: smaller and faster to parse than JSON.</li>
            <li>It supports <b>streaming</b> in either or both directions (for example, a stream of location updates).</li>
            <li>Browsers cannot call it directly without a proxy, and binary messages are harder to read when debugging.</li>
          </ul>
          <p><b>Fits:</b> internal service-to-service calls with high volume and strict contracts.</p>`
      },
      {
        heading: 'GraphQL: the client asks for what it needs',
        html: `
          <p><b>GraphQL</b> exposes one endpoint and a typed <b>schema</b>. The client sends a query naming exactly the fields it wants, across related objects:</p>
          <pre><code>{ order(id: "o42") { status total customer { name } items { name qty } } }</code></pre>
          <ul>
            <li>It fixes <b>over-fetching</b> (getting 40 fields when you need 3) and <b>under-fetching</b> (needing five requests for one screen).</li>
            <li>Costs: HTTP caching is harder (everything is a POST to one URL), a careless query can be very expensive, and the server needs limits on query depth and cost.</li>
          </ul>
          <p><b>Fits:</b> many different clients (web, iOS, Android) with different screens over the same data.</p>`
      },
      {
        heading: 'One screen, three ways',
        html: '<p>Load the same "order details" screen with REST, GraphQL and gRPC. Compare round trips, bytes and what each style is good at.</p>'
      },
      {
        heading: 'Choosing',
        html: `
          <table class="table">
            <tr><th></th><th>REST</th><th>GraphQL</th><th>gRPC</th></tr>
            <tr><td>Best for</td><td>public APIs, simple resources</td><td>varied client screens</td><td>internal service calls</td></tr>
            <tr><td>Caching</td><td>easy (HTTP)</td><td>harder</td><td>custom</td></tr>
            <tr><td>Contract</td><td>OpenAPI (optional)</td><td>schema (required)</td><td>.proto (required)</td></tr>
            <tr><td>Browser support</td><td>native</td><td>native</td><td>needs a proxy</td></tr>
          </table>
          <p>Many systems use all three: REST for partners, GraphQL behind the apps, gRPC between services.</p>`,
        tip: 'The protocol is rarely the hardest decision. The shape of the contract, and how it evolves (lesson 6), matters more.'
      }
    ],
    mistakes: [
      'Exposing gRPC to browsers or partners who expect simple JSON over HTTP.',
      'GraphQL without query depth or cost limits.',
      'Choosing GraphQL for one client with one screen, adding complexity without benefit.',
      'Assuming a typed contract means changes are safe; removing a field still breaks clients.'
    ],
    recap: [
      'gRPC: typed contracts, binary, streaming; great between services.',
      'GraphQL: clients ask for exactly what they need; great for varied screens.',
      'REST: simple, cacheable, universal; great for public APIs.',
      'GraphQL needs query limits; gRPC needs a proxy for browsers.',
      'Mixing styles in one system is normal.'
    ],
    exercises: [
      {
        id: 'gq-pick',
        kind: 'scenario',
        type: 'sort',
        title: 'Pick the protocol',
        instructions: '<p>Which style fits each situation best?</p>',
        buckets: ['REST', 'GraphQL', 'gRPC'],
        items: [
          { text: 'A public API for thousands of partner developers', bucket: 'REST', why: 'Simple, familiar, cacheable.' },
          { text: 'A pricing service called 50,000 times a second by other services', bucket: 'gRPC', why: 'Compact, fast, typed.' },
          { text: 'Web, iOS and Android apps with very different screens over the same product data', bucket: 'GraphQL', why: 'Each client asks for what it needs.' },
          { text: 'A stream of driver location updates between two services', bucket: 'gRPC', why: 'Built-in streaming.' },
          { text: 'Product pages that a CDN should cache', bucket: 'REST', why: 'HTTP GET caching just works.' }
        ],
        hint: 'Who is the client, and what do they care about?'
      },
      {
        id: 'gq-trips',
        kind: 'estimate',
        title: 'Round trips on a slow phone network',
        instructions: '<p>A mobile screen needs data from 5 REST endpoints, called one after another because each needs an id from the previous one. Each round trip takes <b>180 ms</b> on a mobile network. With GraphQL it is one round trip, but the server then spends <b>60 ms</b> resolving the query. How many milliseconds does GraphQL save?</p>',
        answer: 660,
        range: [640, 680],
        unit: 'ms saved',
        steps: 'REST: 5 × 180 = 900 ms. GraphQL: 180 + 60 = 240 ms. Saved: about <b>660 ms</b>. The server-side calls still happen, but over a fast data-centre network.',
        hint: 'Compare total waiting on the phone.'
      }
    ],
    quiz: [
      { q: 'What is over-fetching?', options: ['Too many servers', 'Receiving far more fields than the screen needs', 'Too many retries', 'Large images'], answer: 1, explain: 'GraphQL addresses it.' },
      { q: 'What does a .proto file define?', options: ['CSS styles', 'gRPC services and message types', 'Database tables', 'Docker images'], answer: 1, explain: 'The contract, used to generate code.' },
      { q: 'A main risk of GraphQL is…', options: ['It cannot return JSON', 'Expensive queries without depth and cost limits', 'No types', 'No support for mobile'], answer: 1, explain: 'Clients control the query shape.' },
      { q: 'Why is gRPC less common for public browser APIs?', options: ['It is slow', 'Browsers need a proxy, and binary payloads are harder for outsiders to use', 'It has no types', 'It is deprecated'], answer: 1, explain: 'It shines inside the system.' },
      { q: 'Which style is easiest to cache with a CDN?', options: ['GraphQL', 'REST GET requests', 'gRPC streams', 'WebSockets'], answer: 1, explain: 'Standard HTTP caching.' }
    ],
    project: {
      id: 'gq-project',
      kind: 'decision',
      title: 'Pick protocols for a streaming-music company',
      instructions: `<p>A music app has web, phone and smart-TV clients, a public API for partner apps, about 40 internal services, and a "now playing" feature that sends live updates between services.</p>`,
      prompts: [
        { label: 'What the apps use, and why', rows: 3 },
        { label: 'What partners use, and why', rows: 2 },
        { label: 'What internal services use, including live updates', rows: 3 }
      ],
      checklist: [
        'Apps: GraphQL (or BFFs) because screens differ across web, phone and TV.',
        'Partners: REST with OpenAPI, versioned, cacheable, rate limited.',
        'Internal: gRPC with shared .proto contracts; streaming for now-playing updates.',
        'Mentions the costs: query limits for GraphQL, proxy or gateway for gRPC.'
      ],
      model: `<p><b>Apps:</b> GraphQL behind an API gateway, with persisted queries and cost limits, so each client fetches what its screens need.</p>
        <p><b>Partners:</b> a versioned REST API with OpenAPI docs and rate limits; GET responses cached at the CDN.</p>
        <p><b>Internal:</b> gRPC with contracts in a shared repository and compatibility checks in CI; server streaming for now-playing updates.</p>`,
      hint: 'Match each audience to what it values.'
    }
  });
})();
