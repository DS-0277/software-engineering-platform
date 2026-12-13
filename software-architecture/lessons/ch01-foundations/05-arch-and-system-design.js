(function () {
  var simpleApp = {
    nodes: [
      { id: 'users', type: 'client', x: 30, y: 150 },
      { id: 'web', type: 'service', x: 300, y: 150, label: 'Web app' },
      { id: 'db', type: 'db', x: 570, y: 150 }
    ],
    edges: [{ from: 'users', to: 'web' }, { from: 'web', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'arch-and-system-design',
    title: 'Architecture and System Design',
    summary: 'Two lenses on the same system: architecture for structure and change, system design for scale and failure. One app drawn at three sizes, and a map of both courses.',
    sections: [
      {
        heading: 'Two lenses on one system',
        html: `
          <p>Software architecture and system design overlap a lot, and people use the words loosely. In these two courses we use them as two <b>lenses</b>:</p>
          <table class="tbl">
            <tr><th></th><th>Software architecture (this course)</th><th>System design (the next course)</th></tr>
            <tr><td>Main question</td><td>How should the system be <b>structured</b> so it is easy to build, change and own?</td><td>How do we make it handle <b>scale</b> and survive <b>failure</b>?</td></tr>
            <tr><td>Typical topics</td><td>Quality attributes, modules and boundaries, architecture styles, domain-driven design, decisions and documentation</td><td>Load balancing, caching, replication, sharding, queues, consistency, reliability patterns, capacity numbers</td></tr>
            <tr><td>Typical output</td><td>Component and container diagrams, decision records, rules the team follows</td><td>Capacity estimates, data flows, failure plans, the numbers behind a design</td></tr>
            <tr><td>Time scale</td><td>Years: how the system will evolve</td><td>Seconds to months: traffic, outages, growth</td></tr>
          </table>
          <p>Real projects need both. A beautifully structured system that falls over on launch day has failed. So has a system that handles any load but that nobody can change without breaking it.</p>`
      },
      {
        heading: 'One app at three sizes',
        html: `
          <p>Imagine a recipe-sharing app. The features are the same at every size: browse recipes, post a recipe, comment. What changes is the load, and with it the design.</p>
          <ul>
            <li><b>100 users</b>: one server running the app and one database. Simple, cheap, and completely fine. Adding anything more would be wasted effort.</li>
            <li><b>100,000 users</b>: one server cannot keep up, and if it dies everyone is locked out. Add a <b>load balancer</b>, several <b>replicas</b> of the app, a <b>cache</b> for popular recipes and a <b>read replica</b> of the database.</li>
            <li><b>100 million users</b>: now the world is the problem. Users on every continent need fast pages, photos are huge, and some work must happen in the background. Add a <b>CDN</b> for photos, <b>queues</b> and <b>workers</b> for slow jobs, and split the data across many databases.</li>
          </ul>
          <p>Use the 3D widget below to switch between the three sizes and push traffic through each design. Try sending big traffic through the small design, and click servers to break them.</p>`
      },
      {
        heading: 'Which lens does a question need?',
        html: `
          <p>Most real questions need a bit of both, but it helps to know which lens to pick up first:</p>
          <ul>
            <li>"Should the comments feature be its own service?" → architecture first: boundaries, teams, how often it changes.</li>
            <li>"How many servers do we need for the cooking-show spike?" → system design first: estimation and capacity.</li>
            <li>"How do we stop a bug in recommendations from breaking checkout?" → both: a boundary (architecture) and isolation patterns such as timeouts and circuit breakers (system design).</li>
          </ul>
          <p>When you feel stuck, switch lenses. A scaling problem is sometimes really a boundary problem, and the other way round.</p>`
      },
      {
        heading: 'Grow only when you need to',
        html: `
          <p>Every box you add to a design costs money, adds things that can break, and needs someone to run it. So the rule is: <b>design for the scale you expect soon, and know your next step</b>, rather than building for 100 million users on day one.</p>
          <p>Good architecture makes growth possible without a rewrite. For example, keeping the app <b>stateless</b> (no user data stored only in one server's memory) costs almost nothing at 100 users, and it is exactly what lets you add replicas behind a load balancer later. Cheap decisions that keep future options open are some of the best decisions an architect makes.</p>`
      },
      {
        heading: 'A map of the two courses',
        html: `
          <p><b>This course, Software Architecture</b>, continues with:</p>
          <ol start="2">
            <li>Quality attributes: the "-ilities" and their trade-offs</li>
            <li>Modularity and components</li>
            <li>Single-deployment styles: layered, modular monolith, hexagonal, pipeline, microkernel</li>
            <li>Distributed styles: service-based, event-driven, microservices, serverless</li>
            <li>Domain-driven design for architects</li>
            <li>Communication and integration between components</li>
            <li>Security architecture</li>
            <li>Documenting and deciding: C4, ADRs, evaluation</li>
            <li>Case studies, architecture interviews and capstones</li>
          </ol>
          <p><b>The System Design course</b> then picks up the numbers: estimation, the request path, scaling, caching, data at scale, async processing, reliability, operations, and many worked case studies.</p>`,
        tip: 'Keep the Design Studio open in another tab while you learn. Every time a lesson names a new building block, try adding it to a design and running traffic through it.'
      }
    ],
    mistakes: [
      'Building for 100 million users on day one. Each extra box costs money and creates new ways to fail.',
      'Treating architecture and system design as separate jobs done by different people who never talk.',
      'Fixing a scaling problem with more servers when the real issue is a bad boundary (or the other way round).',
      'Making the app depend on one server\'s memory, which blocks scaling out later.'
    ],
    recap: [
      'Architecture focuses on structure and change over years; system design on scale and failure over seconds to months.',
      'The same features need very different designs at 100, 100,000 and 100 million users.',
      'Pick the lens that fits the question, and switch when stuck.',
      'Design for the scale you expect soon, and keep cheap options (like statelessness) open for later.'
    ],
    exercises: [
      {
        id: 'asd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which lens first?',
        instructions: '<p>Sort each question by the lens you would pick up first.</p>',
        buckets: ['Software architecture', 'System design'],
        items: [
          { text: 'Should search and checkout be separate deployable services?', bucket: 'Software architecture', why: 'A structure and boundary question.' },
          { text: 'Which team owns which part of the code?', bucket: 'Software architecture', why: 'Ownership and boundaries.' },
          { text: 'How do we record why we chose a message broker?', bucket: 'Software architecture', why: 'Decision records are an architecture practice.' },
          { text: 'Which rules stop the UI code from reaching into the database?', bucket: 'Software architecture', why: 'Dependency rules between parts.' },
          { text: 'How many requests per second must the login service handle at peak?', bucket: 'System design', why: 'A capacity estimate.' },
          { text: 'What happens to users in Asia if our only data centre is in Europe?', bucket: 'System design', why: 'Latency and geography.' },
          { text: 'How many copies of the database do we need to survive a server failure?', bucket: 'System design', why: 'Replication and failure.' },
          { text: 'How do we keep the cache from serving very old prices?', bucket: 'System design', why: 'Caching and consistency.' }
        ],
        hint: 'Structure and ownership → architecture. Numbers, load and failures → system design.'
      },
      {
        id: 'asd-first',
        kind: 'scenario',
        type: 'choice',
        title: 'What breaks first?',
        instructions: '<p>The recipe app runs on one server and one database. A TV cooking show mentions it, and traffic jumps from 5 to 150 requests per second. One server can handle about 50 requests per second. What is the first thing to fix?</p>',
        diagram: simpleApp,
        options: [
          { text: 'Split the app into ten microservices.', why: 'That is a structure change for team and change reasons; it does not add capacity quickly and adds lots of new work.' },
          { text: 'Add a load balancer and run several replicas of the web app.', why: 'Yes: the web app is the bottleneck (150 requests per second against about 50 per server), and replicas behind a load balancer add capacity and remove the single point of failure.' },
          { text: 'Move the photos to a CDN on another continent.', why: 'Useful later for global users, but it does not fix the overloaded app server.' },
          { text: 'Nothing. Servers speed up when they are busy.', why: 'They do the opposite: queues build up and requests start to time out.' }
        ],
        answer: 1,
        hint: 'Compare the traffic with what one server can handle.'
      }
    ],
    quiz: [
      { q: 'Which question is mainly a software architecture question?', options: ['How many servers do we need on Black Friday?', 'Should payments be its own service owned by its own team?', 'How fast is a round trip from Tokyo to London?', 'How big will the database be in a year?'], answer: 1, explain: 'Boundaries and ownership are architecture. The others are numbers for system design.' },
      { q: 'At 100 users, what is the best design for a simple app?', options: ['A global multi-region setup', 'One server and one database', 'Twenty microservices', 'A CDN and ten queues'], answer: 1, explain: 'Anything more costs money and adds failure points for no benefit.' },
      { q: 'Why does keeping an app stateless help later?', options: ['It makes the code shorter', 'Any replica can serve any user, so you can add replicas behind a load balancer', 'It removes the need for a database', 'It speeds up the CPU'], answer: 1, explain: 'If user data lives only in one server\'s memory, that user is stuck with that server.' },
      { q: 'Which pair of parts is typical at 100,000 users but not at 100?', options: ['A load balancer and app replicas', 'A keyboard and a mouse', 'Only one database and nothing else', 'A spreadsheet'], answer: 0, explain: 'One server can no longer keep up or survive failure alone.' },
      { q: 'What does "design for the scale you expect soon, and know your next step" mean?', options: ['Never plan ahead', 'Build the biggest possible system now', 'Build what you need now, keep options open, and know what you would add as you grow', 'Rewrite everything each year'], answer: 2, explain: 'Each extra box has a cost, but you should know how you would grow.' }
    ],
    project: {
      id: 'asd-project',
      kind: 'design',
      title: 'Grow the app for the TV show',
      instructions: `<p>The recipe app starts as one server and one database. The TV show will bring <b>120 requests per second</b>. Change the design so that, in a simulation of that traffic:</p>
        <ul>
          <li>the slowest 1% of requests (p99) take <b>at most 400 ms</b>,</li>
          <li><b>at most 1%</b> of requests fail,</li>
          <li>and the web app is <b>not a single point of failure</b>.</li>
        </ul>
        <p>Select the web app to change its number of replicas. A load balancer spreads requests across them. Each web app replica handles about 50 requests per second.</p>`,
      palette: ['lb', 'service', 'cache', 'db', 'replica'],
      starter: simpleApp,
      rubric: [
        { text: 'Requests still reach the database', path: ['client', 'service', 'db'], why: 'Keep users → web app → database connected.' },
        { text: 'A load balancer sits in front of the web app', path: ['client', 'lb', 'service'], why: 'Add a load balancer between the users and the web app.' },
        { text: 'The web app is not a single point of failure', noSpof: ['service'], why: 'Give the web app at least 2 replicas.' },
        { text: 'p99 ≤ 400 ms and ≤ 1% errors at 120 requests per second', sim: { rps: 120, seconds: 20, seed: 11, p99Max: 400, errorMax: 0.01 }, why: 'The simulation shows the design cannot keep up. Do the replicas add up to more than 120 requests per second, with some room to spare?' }
      ],
      reference: {
        nodes: [
          { id: 'users', type: 'client', x: 20, y: 150 },
          { id: 'lb', type: 'lb', x: 200, y: 150 },
          { id: 'web', type: 'service', x: 390, y: 150, label: 'Web app', props: { replicas: 3 } },
          { id: 'cache', type: 'cache', x: 580, y: 60, props: { hitRate: 0.8, replicas: 1 } },
          { id: 'db', type: 'db', x: 740, y: 150 }
        ],
        edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'cache' }, { from: 'cache', to: 'db' }]
      },
      referenceNote: '<p>Three replicas give about 150 requests per second of capacity for 120 requests per second of traffic: enough, with some headroom. Two replicas (100 per second) would be overloaded. The cache is optional here; it takes load off the database, which matters more as traffic grows. Open the Design Studio and run this design at 200 requests per second to see where it breaks next.</p>',
      hint: 'Add a load balancer between users and the web app, then give the web app 3 replicas.'
    }
  });
})();
