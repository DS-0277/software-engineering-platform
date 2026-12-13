(function () {
  window.LESSONS.push({
    id: 'service-mesh',
    title: 'Service Discovery and Service Mesh',
    summary: 'With dozens of services and copies coming and going, callers need a way to find healthy instances. Discovery solves the finding; a service mesh moves retries, timeouts, encryption and metrics out of every service into a sidecar next to it.',
    sections: [
      {
        heading: 'Finding a moving target',
        html: `
          <p>Instances start, stop and move all the time: autoscaling, deploys, crashes. Hard-coded addresses break within hours. <b>Service discovery</b> keeps a live list:</p>
          <ul>
            <li>A <b>registry</b> holds which instances of each service are up and healthy (instances register themselves, or the platform does it, as Kubernetes does).</li>
            <li><b>Client-side discovery:</b> the caller asks the registry and picks an instance itself.</li>
            <li><b>Server-side discovery:</b> the caller sends to a stable name (a load balancer or DNS name) and the platform picks the instance. Simpler for callers; most platforms work this way.</li>
          </ul>`
      },
      {
        heading: 'The same plumbing in every service',
        html: `
          <p>Every service-to-service call needs the same things: timeouts, retries with backoff, circuit breakers, encryption, identity checks, metrics and traces. Written in each service\'s code, they are done differently in every language, and fixing one means redeploying everything.</p>
          <p>A <b>service mesh</b> puts a small proxy, a <b>sidecar</b>, next to each service instance. All traffic in and out goes through the sidecars, and a central <b>control plane</b> configures them. Policy changes ("retry twice, 300 ms timeout") apply to every service without touching its code.</p>`
      },
      {
        heading: 'Sidecars in action',
        html: '<p>Step through a group of services: plain calls, a registry, sidecars, mutual TLS between them, and an unhealthy instance that the mesh routes around.</p>'
      },
      {
        heading: 'What a mesh gives you, and what it costs',
        html: `
          <ul>
            <li><b>Mutual TLS (mTLS):</b> every call is encrypted, and both sides prove who they are, so "only Orders may call Payments" can be enforced.</li>
            <li><b>Traffic control:</b> retries, timeouts, circuit breaking, and splitting traffic (send 5% to the new version, Chapter 11).</li>
            <li><b>Observability:</b> uniform metrics and traces for every call.</li>
          </ul>
          <p><b>Costs:</b> an extra hop (often around a millisecond) on each call, more memory per instance, and a complex system to run and upgrade. A handful of services rarely needs one; dozens of services in several languages often do.</p>`,
        tip: 'Retries in the mesh and retries in the code multiply. Decide on one place for them.'
      }
    ],
    mistakes: [
      'Hard-coded IP addresses or host lists for other services.',
      'Adopting a mesh for three services because it is fashionable.',
      'Retrying in the client library, the mesh and the gateway at once, turning one failure into dozens of calls.',
      'Assuming the internal network is safe, so calls between services are unencrypted and unauthenticated.'
    ],
    recap: [
      'Discovery keeps a live list of healthy instances.',
      'Client-side discovery: callers pick; server-side: the platform picks.',
      'A mesh adds a sidecar proxy per instance, configured by a control plane.',
      'It gives mTLS, retries, timeouts, traffic splitting and metrics without code changes.',
      'It costs latency, memory and operational complexity: worth it at larger scale.'
    ],
    exercises: [
      {
        id: 'mesh-who',
        kind: 'scenario',
        type: 'sort',
        title: 'Code, mesh or registry?',
        instructions: '<p>Where is each concern usually handled in a system with a service mesh?</p>',
        buckets: ['Service code', 'Sidecar / mesh', 'Registry / platform'],
        items: [
          { text: 'Encrypting calls between services and checking the caller\'s identity', bucket: 'Sidecar / mesh', why: 'mTLS is a mesh feature.' },
          { text: 'Knowing which Payments instances are healthy right now', bucket: 'Registry / platform', why: 'Discovery and health checks.' },
          { text: 'Deciding whether a refund is allowed', bucket: 'Service code', why: 'Business logic never moves to the mesh.' },
          { text: 'A 300 ms timeout and two retries on calls to Pricing', bucket: 'Sidecar / mesh', why: 'Uniform traffic policy.' },
          { text: 'Sending 5% of traffic to a new version', bucket: 'Sidecar / mesh', why: 'Traffic splitting.' }
        ],
        hint: 'Business decisions stay in code.'
      },
      {
        id: 'mesh-retry',
        kind: 'estimate',
        title: 'Retries multiply',
        instructions: '<p>A request passes through a gateway, then Service A, then Service B. On failure, the gateway retries <b>3</b> times, A\'s sidecar retries <b>3</b> times, and B\'s client library retries <b>3</b> times (each means up to 3 attempts in total). If B is completely down, how many attempts can reach B for one user request?</p>',
        answer: 27,
        range: [27, 27],
        unit: 'attempts',
        steps: 'Each layer makes up to 3 attempts, and each attempt of the outer layer triggers the inner one: 3 × 3 × 3 = <b>27</b>. A down service gets hammered 27 times harder. Retry in one layer only.',
        hint: 'Multiply the attempts at each layer.'
      }
    ],
    quiz: [
      { q: 'What does a service registry hold?', options: ['Source code', 'The healthy instances of each service and their addresses', 'User accounts', 'Logs'], answer: 1, explain: 'A live list.' },
      { q: 'What is a sidecar?', options: ['A backup database', 'A proxy running next to each service instance that handles its network traffic', 'A UI component', 'A monitoring dashboard'], answer: 1, explain: 'The data plane of a mesh.' },
      { q: 'mTLS between services gives…', options: ['Faster calls', 'Encryption and proof of identity on both sides', 'Free retries', 'Caching'], answer: 1, explain: 'Zero-trust networking.' },
      { q: 'When is a service mesh usually not worth it?', options: ['50 services in 4 languages', 'A few services in one language', 'Strict security rules', 'Frequent canary releases'], answer: 1, explain: 'Costs outweigh benefits.' },
      { q: 'Why decide on one place for retries?', options: ['Style', 'Retries at several layers multiply and can flood a failing service', 'Licensing', 'Logging'], answer: 1, explain: '3 × 3 × 3 = 27.' }
    ],
    project: {
      id: 'mesh-project',
      kind: 'decision',
      title: 'Mesh or no mesh?',
      instructions: `<p>A company has 45 services in Java, Go and Node.js on Kubernetes. Each team implements retries and timeouts differently, calls between services are not encrypted, and an auditor now requires encryption in transit and proof of which service called which.</p>`,
      prompts: [
        { label: 'Your recommendation and why', rows: 3 },
        { label: 'What moves out of service code, and what stays', rows: 3 },
        { label: 'Risks and how you will roll it out', rows: 3 }
      ],
      checklist: [
        'Recommends a mesh, citing mTLS for the audit and uniform policies across languages.',
        'Moves timeouts, retries, circuit breaking, mTLS and call metrics to sidecars; business logic stays.',
        'Removes duplicate retries from libraries once the mesh retries.',
        'Rolls out gradually (namespace by namespace, permissive mTLS first), measuring latency and memory.'
      ],
      model: `<p><b>Recommendation:</b> adopt a service mesh. The audit needs mTLS everywhere, and three languages make library-based fixes slow and inconsistent.</p>
        <p><b>Moves out:</b> encryption and identity (mTLS), timeouts, retries with budgets, circuit breaking, call metrics and traces. <b>Stays:</b> business rules, input validation, idempotency.</p>
        <p><b>Rollout:</b> install in one namespace; start mTLS in permissive mode; move services in waves; then enforce strict mTLS and "who may call whom" policies. Remove library retries as each service joins. Watch the added latency (about a millisecond per hop) and the sidecars\' memory.</p>`,
      hint: 'What does the auditor need, and how many languages are there?'
    }
  });
})();
