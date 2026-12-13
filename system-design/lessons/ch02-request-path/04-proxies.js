(function () {
  window.LESSONS.push({
    id: 'proxies',
    title: 'Proxies and Reverse Proxies',
    summary: 'Forward proxies act for clients; reverse proxies act for servers. What a reverse proxy does in front of your app: TLS termination, routing, compression, buffering, caching and protection.',
    sections: [
      {
        heading: 'Two directions',
        html: `
          <p>A <b>proxy</b> is a server that sits in the middle and passes requests on. Which side it works for is what matters:</p>
          <ul>
            <li>A <b>forward proxy</b> works for <b>clients</b>. A company makes all employee web traffic go through one, to filter sites, log access or cache downloads. The websites see the proxy, not the employees.</li>
            <li>A <b>reverse proxy</b> works for <b>servers</b>. It sits in front of your app; clients think they are talking to your site, but the proxy decides which server answers. Load balancers, API gateways and CDN edges are all reverse proxies.</li>
          </ul>`
      },
      {
        heading: 'Explore the chain',
        html: `<p>Click each part of a typical request chain to see what it does to the request on the way in and the response on the way out.</p>`
      },
      {
        heading: 'What a reverse proxy does',
        html: `
          <ul>
            <li><b>TLS termination:</b> decrypts HTTPS once, at the edge, so app servers deal with plain HTTP inside the private network (or re-encrypt if policy requires it). Certificates live in one place.</li>
            <li><b>Routing:</b> <code>/api/*</code> to the API service, <code>/static/*</code> to object storage, everything else to the web app.</li>
            <li><b>Compression:</b> gzip or brotli for text responses, saving bandwidth.</li>
            <li><b>Buffering:</b> it reads the slow client's upload fully before passing it on, and takes the app's response quickly before trickling it to a slow phone. App servers are freed sooner.</li>
            <li><b>Caching:</b> responses that are the same for everyone.</li>
            <li><b>Protection:</b> rate limits, request size limits, blocking bad bots, hiding the internal servers.</li>
          </ul>`
      },
      {
        heading: 'The cost',
        html: `
          <p>Every proxy is another hop: a bit more latency, another part that can fail, and another place to configure. Two proxies doing the same job (both compressing, both rate limiting) waste effort and make bugs hard to find.</p>
          <p>Keep the chain short and give each layer a clear job: for example, the CDN handles caching and TLS near users, the load balancer handles health checks and spreading load, and the gateway handles authentication and per-client limits.</p>`,
        tip: 'Proxies hide the client\'s real address. Pass it on in a header (like X-Forwarded-For) and trust that header only when it comes from your own proxies.'
      }
    ],
    mistakes: [
      'Confusing forward and reverse proxies.',
      'Trusting client-supplied X-Forwarded-For headers for security decisions.',
      'Stacking several proxies that all do the same job.',
      'Letting slow clients hold app server connections because nothing buffers.'
    ],
    recap: [
      'Forward proxy: for clients. Reverse proxy: for servers.',
      'Load balancers, gateways and CDN edges are reverse proxies.',
      'Reverse proxies terminate TLS, route, compress, buffer, cache and protect.',
      'Each hop adds latency and a failure point: give every layer one clear job.'
    ],
    exercises: [
      {
        id: 'px-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Forward or reverse?',
        instructions: '<p>Sort each proxy.</p>',
        buckets: ['Forward proxy', 'Reverse proxy'],
        items: [
          { text: 'A school filters which websites students can open', bucket: 'Forward proxy', why: 'It acts for the clients (students).' },
          { text: 'A load balancer in front of six app servers', bucket: 'Reverse proxy', why: 'It acts for the servers.' },
          { text: 'A CDN edge in Tokyo serving your images', bucket: 'Reverse proxy', why: 'It answers on behalf of your origin.' },
          { text: 'A company gateway that logs all outgoing web traffic', bucket: 'Forward proxy', why: 'It acts for the employees.' },
          { text: 'An API gateway that checks tokens before calling services', bucket: 'Reverse proxy', why: 'It sits in front of your services.' }
        ],
        hint: 'Whose side is it on?'
      },
      {
        id: 'px-slow',
        kind: 'scenario',
        type: 'choice',
        title: 'Slow phones, busy servers',
        instructions: '<p>Users on slow mobile networks upload photos. Each upload holds an app server thread for 20 seconds while bytes trickle in, and the servers run out of threads at peak. Which change helps most?</p>',
        options: [
          { text: 'A reverse proxy that buffers the whole upload, then sends it to the app in one fast burst.', why: 'Yes. The proxy, which is built to hold many slow connections cheaply, absorbs the slowness; app threads are busy for milliseconds.' },
          { text: 'Double the app servers.', why: 'It helps a little, but each thread still waits 20 seconds.' },
          { text: 'Lower the upload size limit to 1 KB.', why: 'Photos would not fit.' },
          { text: 'Use a forward proxy.', why: 'Forward proxies work for clients, not your servers.' }
        ],
        answer: 0,
        hint: 'Who should do the waiting?'
      }
    ],
    quiz: [
      { q: 'A reverse proxy works on behalf of…', options: ['Clients', 'Servers', 'DNS', 'Browsers only'], answer: 1, explain: 'It sits in front of your servers.' },
      { q: 'What is TLS termination?', options: ['Blocking TLS', 'Decrypting HTTPS at the proxy so internal servers get plain HTTP (or re-encrypted traffic)', 'Ending a session', 'Deleting certificates'], answer: 1, explain: 'Decrypt once, at the edge.' },
      { q: 'Why buffer requests at the proxy?', options: ['So slow clients do not hold app server resources', 'To make clients slower', 'To save disk', 'It is required by HTTP'], answer: 0, explain: 'The proxy waits instead of the app.' },
      { q: 'Which is a downside of each extra proxy?', options: ['More latency and another failure point', 'Fewer features', 'Less security always', 'No downside'], answer: 0, explain: 'Every hop costs.' },
      { q: 'X-Forwarded-For should be trusted…', options: ['Always', 'Only when set by your own proxies', 'Never read', 'Only on Mondays'], answer: 1, explain: 'Clients can fake it.' }
    ],
    project: {
      id: 'px-project',
      kind: 'decision',
      title: 'Give each layer one job',
      instructions: '<p>An app has, in order: a CDN, a load balancer, an API gateway, and the services. Today, three of them compress responses, two do rate limiting, and TLS is terminated at the services. Write a clean split of responsibilities.</p>',
      prompts: [
        { label: 'CDN', rows: 2 },
        { label: 'Load balancer', rows: 2 },
        { label: 'API gateway', rows: 2 },
        { label: 'Services', rows: 2 }
      ],
      checklist: [
        'Each job (TLS, compression, rate limits, auth, health checks) appears in exactly one layer.',
        'TLS is terminated at the edge, with re-encryption inside if required.',
        'Per-client rate limits and authentication sit where clients are identified.',
        'Services focus on business logic.'
      ],
      model: `<ul>
        <li><b>CDN:</b> TLS near users, caching public content, compression, DDoS and bot filtering.</li>
        <li><b>Load balancer:</b> health checks, spreading load across gateway instances, connection reuse to the back end.</li>
        <li><b>API gateway:</b> authentication, per-client rate limits, routing to services, request size limits.</li>
        <li><b>Services:</b> business logic only; trust identity from the gateway.</li>
      </ul>`,
      hint: 'Edge things at the edge; client identity at the gateway.'
    }
  });
})();
