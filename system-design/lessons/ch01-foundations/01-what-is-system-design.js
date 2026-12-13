(function () {
  var small = {
    nodes: [
      { id: 'users', type: 'client', x: 40, y: 140 },
      { id: 'app', type: 'service', x: 330, y: 140, label: 'Photo app' },
      { id: 'db', type: 'db', x: 620, y: 140 }
    ],
    edges: [{ from: 'users', to: 'app' }, { from: 'app', to: 'db' }]
  };
  var grown = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 150 },
      { id: 'cdn', type: 'cdn', x: 190, y: 40, label: 'CDN (photos)' },
      { id: 'obj', type: 'objectstore', x: 420, y: 40, label: 'Photo storage' },
      { id: 'lb', type: 'lb', x: 190, y: 220 },
      { id: 'app', type: 'service', x: 380, y: 220, label: 'Photo app', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 570, y: 140 },
      { id: 'db', type: 'db', x: 740, y: 220 }
    ],
    edges: [{ from: 'users', to: 'cdn' }, { from: 'cdn', to: 'obj' }, { from: 'users', to: 'lb' }, { from: 'lb', to: 'app' }, { from: 'app', to: 'cache' }, { from: 'cache', to: 'db' }, { from: 'app', to: 'obj' }]
  };

  window.LESSONS.push({
    id: 'what-is-system-design',
    title: 'What Is System Design?',
    summary: 'Designing for scale, failure and change: what system design adds to architecture, who does it, and what changes first as an app grows from a hundred users to a hundred million.',
    sections: [
      {
        heading: 'Scale, failure and change',
        html: `
          <p>In the Software Architecture course you learned to shape a system: its parts, its style and its decisions. <b>System design</b> asks a narrower, more physical question: <i>how do these parts behave when real traffic hits them?</i></p>
          <p>Three forces drive almost every system design decision:</p>
          <ul>
            <li><b>Scale.</b> More users, more data, more requests per second. Something that works for 100 people can fall over at 100,000.</li>
            <li><b>Failure.</b> Disks die, networks drop packets, a whole data centre loses power. At scale, something is <i>always</i> broken somewhere, so the design must keep working anyway.</li>
            <li><b>Change.</b> Traffic grows, features are added, teams reorganise. A good design can grow in steps without being thrown away.</li>
          </ul>
          <p>System design is the craft of choosing and connecting building blocks (load balancers, caches, queues, databases, CDNs and more) so a system meets its targets for speed, availability and cost, and keeps meeting them as it grows.</p>`
      },
      {
        heading: 'Watch an app grow',
        html: `
          <p>The scene below follows one photo-sharing app from its first hundred users to a hundred million. At each size, one part becomes the <b>bottleneck</b>: the first thing to run out of capacity. Fixing it moves the bottleneck somewhere else. That chase is what system design is about.</p>
          <p>Notice that the design at each step is <i>just enough</i>. Nobody builds the 100-million-user version on day one: it would cost a fortune, take years, and solve problems the app does not have yet.</p>`
      },
      {
        heading: 'Architecture and system design',
        html: `
          <p>The two overlap, but their questions differ:</p>
          <table class="tbl">
            <tr><th></th><th>Software architecture</th><th>System design</th></tr>
            <tr><td>Main question</td><td>What are the parts, and how should they be organised?</td><td>How many of each part, where do they run, and what happens under load or failure?</td></tr>
            <tr><td>Typical decision</td><td>Modular monolith or microservices?</td><td>Do we need a cache, and how big? How many replicas? Which data goes in which region?</td></tr>
            <tr><td>Main tools</td><td>Quality attributes, styles, ADRs, diagrams</td><td>Estimates, building blocks, simulations, failure drills</td></tr>
            <tr><td>Unit of thought</td><td>Components and their boundaries</td><td>Requests per second, bytes, milliseconds, nines</td></tr>
          </table>
          <p>In practice one person often does both. This course assumes you know the notation and ideas from Software Architecture, and links back to it where topics meet (API design, sagas, security).</p>`
      },
      {
        heading: 'Who does system design',
        html: `
          <p>System design is not a job title. It is a skill used by:</p>
          <ul>
            <li><b>Backend and platform engineers</b>, who design the services they build and run.</li>
            <li><b>Site reliability engineers (SREs)</b>, who care most about failure, capacity and recovery.</li>
            <li><b>Architects</b>, who connect the design to business goals and trade-offs.</li>
            <li><b>Tech leads</b>, who must answer "will this survive launch day?" before the team starts.</li>
          </ul>
          <p>It is also the classic senior engineering interview: "Design a URL shortener" or "Design a chat app" in 45 minutes. Chapter 11 prepares you for that, and every case study in Chapters 9 and 10 follows the same method.</p>`,
        tip: 'Good system designers think in numbers. "Lots of traffic" is not a requirement; "3,000 reads per second at peak" is.'
      },
      {
        heading: 'What you will build in this course',
        html: `
          <p>Every chapter adds building blocks and the skill to use them:</p>
          <ul>
            <li><b>Chapters 1-2:</b> the method, the numbers, and the path a request takes.</li>
            <li><b>Chapters 3-6:</b> the building blocks: scaling services, caching, data at scale, queues and streams.</li>
            <li><b>Chapters 7-8:</b> keeping it alive: resilience, observability and operations.</li>
            <li><b>Chapters 9-10:</b> fifteen worked case studies, from a URL shortener to an LLM chat assistant.</li>
            <li><b>Chapters 11-12:</b> interview practice and four capstone projects.</li>
          </ul>
          <p>Practice is hands-on: you draw designs on the canvas, make estimates, tune live simulations and break things on purpose.</p>`
      }
    ],
    mistakes: [
      'Designing for a hundred million users on day one. Build for the next ten times, not the next ten thousand times.',
      'Saying "it should scale" without numbers. Scale means requests per second, data size and growth rate.',
      'Assuming nothing fails. At scale, some part is always broken.',
      'Fixing a part that is not the bottleneck. Find what runs out first.'
    ],
    recap: [
      'System design chooses and connects building blocks so a system meets its targets under real load.',
      'Three forces: scale, failure and change.',
      'A bottleneck is the first part to run out of capacity; fixing it moves the bottleneck.',
      'Architecture asks what the parts are; system design asks how many, where, and what happens under load and failure.',
      'Design for the next step of growth, not the final size.'
    ],
    exercises: [
      {
        id: 'wsd-first',
        kind: 'scenario',
        type: 'choice',
        title: 'What breaks first?',
        instructions: '<p>A photo app runs on one server with one database. Users grew from 1,000 to 200,000 in three months. Pages now load slowly, and the server\'s CPU sits at 98% while the database is at 30%. What is the bottleneck?</p>',
        diagram: small,
        options: [
          { text: 'The database', why: 'At 30% busy, it still has plenty of room.' },
          { text: 'The single app server', why: 'Yes. At 98% CPU it has no headroom; requests queue up and pages slow down. Add replicas behind a load balancer.' },
          { text: 'The users\' phones', why: 'The slowdown started as traffic grew on the server side.' },
          { text: 'The network', why: 'Nothing points at the network: the CPU numbers tell the story.' }
        ],
        answer: 1,
        hint: 'Look for the part that is closest to 100% busy.'
      },
      {
        id: 'wsd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Architecture or system design?',
        instructions: '<p>Sort each question by which discipline mainly answers it.</p>',
        buckets: ['Mainly architecture', 'Mainly system design'],
        items: [
          { text: 'Should orders and payments be separate services?', bucket: 'Mainly architecture', why: 'It is about the parts and their boundaries.' },
          { text: 'How many app servers do we need for 4,000 requests per second?', bucket: 'Mainly system design', why: 'It is about capacity under load.' },
          { text: 'What happens if one data centre loses power?', bucket: 'Mainly system design', why: 'Failure behaviour of the running system.' },
          { text: 'Which quality attributes matter most for this product?', bucket: 'Mainly architecture', why: 'Choosing characteristics is an architecture decision (both use the answer).' },
          { text: 'How big must the cache be to keep the database under 50% load?', bucket: 'Mainly system design', why: 'Sizing a building block from numbers.' },
          { text: 'Do we record this decision in an ADR?', bucket: 'Mainly architecture', why: 'Documenting decisions is architecture practice.' }
        ],
        hint: 'Parts and decisions lean to architecture; numbers, load and failure lean to system design.'
      },
      {
        id: 'wsd-grow',
        kind: 'scenario',
        type: 'order',
        title: 'Growth steps',
        instructions: '<p>Put these changes to a growing photo app in the order you would usually make them.</p>',
        items: [
          'Run several app servers behind a load balancer',
          'Add a cache in front of the database for popular reads',
          'Serve photos from object storage through a CDN',
          'Split data across several databases (sharding) and run in more than one region'
        ],
        hint: 'Start with the cheapest change that removes the current bottleneck.'
      }
    ],
    quiz: [
      { q: 'What are the three forces that drive system design?', options: ['Scale, failure and change', 'Code, tests and docs', 'Speed, colour and layout', 'Cost, cloud and Kubernetes'], answer: 0, explain: 'Almost every decision answers one of these.' },
      { q: 'What is a bottleneck?', options: ['The most expensive part', 'The first part to run out of capacity', 'The oldest part', 'The part with the most code'], answer: 1, explain: 'It limits the whole system; fixing it moves the limit elsewhere.' },
      { q: 'Why not build the 100-million-user design on day one?', options: ['It is illegal', 'It costs a lot, takes long and solves problems you do not have yet', 'It cannot be drawn', 'Databases forbid it'], answer: 1, explain: 'Design for the next step of growth.' },
      { q: 'Which is a system design question rather than an architecture question?', options: ['Monolith or microservices?', 'How many replicas does the API need at peak?', 'Who owns the billing module?', 'Which style fits our team?'], answer: 1, explain: 'Capacity under load is the core of system design.' },
      { q: '"It should handle lots of traffic" is weak because…', options: ['It is too short', 'It has no numbers to design or test against', 'Traffic is not important', 'It mentions traffic'], answer: 1, explain: 'Use numbers: requests per second, data size, latency targets.' }
    ],
    project: {
      id: 'wsd-project',
      kind: 'design',
      title: 'Grow the photo app',
      instructions: `<p>The photo app below has one server and one database. It now has 200,000 users, and photos are big. Change the design so that:</p>
        <ul>
          <li>Users reach <b>several app replicas</b> through a <b>load balancer</b> (set the app's replicas to 2 or more).</li>
          <li>Photos are kept in <b>object storage</b> and delivered through a <b>CDN</b>, so the app servers do not send big files.</li>
          <li>A <b>cache</b> sits between the app and the database for popular reads.</li>
        </ul>`,
      palette: ['client', 'lb', 'service', 'cache', 'db', 'cdn', 'objectstore', 'queue'],
      starter: small,
      rubric: [
        { text: 'A load balancer in front of the app', path: ['client', 'lb', 'service'], why: 'Connect Users → Load balancer → Service.' },
        { text: 'The app has 2 or more replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Select the service and raise its replicas.' },
        { text: 'Photos come through a CDN from object storage', path: ['client', 'cdn', 'objectstore'], why: 'Connect Users → CDN → Object storage.' },
        { text: 'A cache in front of the database', path: ['service', 'cache', 'db'], why: 'Connect Service → Cache → Database.' },
        { text: 'Users never reach the database directly', noEdge: ['client', 'db'], why: 'The database must stay behind your own code.' }
      ],
      reference: grown,
      referenceNote: '<p>Three cheap, well-understood moves, each removing one bottleneck: replicas for CPU, a CDN for big files, a cache for repeated reads.</p>',
      hint: 'Start by adding a load balancer between Users and the Photo app.'
    }
  });
})();
