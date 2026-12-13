(function () {
  var basic = {
    nodes: [
      { id: 'users', type: 'client', x: 40, y: 140 },
      { id: 'app', type: 'service', x: 330, y: 140, label: 'Web app' },
      { id: 'db', type: 'db', x: 620, y: 140 }
    ],
    edges: [{ from: 'users', to: 'app' }, { from: 'app', to: 'db' }]
  };
  var full = {
    nodes: [
      { id: 'users', type: 'client', x: 10, y: 160 },
      { id: 'dns', type: 'dns', x: 160, y: 40 },
      { id: 'cdn', type: 'cdn', x: 160, y: 280, label: 'CDN (images)' },
      { id: 'obj', type: 'objectstore', x: 360, y: 300, label: 'Images' },
      { id: 'lb', type: 'lb', x: 170, y: 160 },
      { id: 'app', type: 'service', x: 360, y: 160, label: 'News app', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 550, y: 70 },
      { id: 'db', type: 'db', x: 730, y: 160 },
      { id: 'rep', type: 'replica', x: 730, y: 290 }
    ],
    edges: [
      { from: 'users', to: 'dns' }, { from: 'users', to: 'lb' }, { from: 'users', to: 'cdn' }, { from: 'cdn', to: 'obj' },
      { from: 'lb', to: 'app' }, { from: 'app', to: 'cache' }, { from: 'app', to: 'db' }, { from: 'db', to: 'rep', mode: 'async' }, { from: 'app', to: 'rep' }
    ]
  };

  window.LESSONS.push({
    id: 'sd-canvas',
    title: 'System Diagrams and the Design Canvas',
    summary: 'A quick recap of the shared notation from Software Architecture, the system-level parts added here (DNS, CDN, load balancers, replicas, queues, regions), and your first designs on the canvas.',
    sections: [
      {
        heading: 'The notation, briefly',
        html: `
          <p>This course uses the same diagram notation and design canvas as the Software Architecture course: boxes for parts, <b>solid arrows</b> for synchronous calls (the caller waits) and <b>dashed arrows</b> for asynchronous messages (the caller carries on). If you skipped that course, the legend below is all you need.</p>
          <p>In system design, the boxes are mostly <b>infrastructure building blocks</b>, each with a capacity, a latency and a cost. The canvas knows those numbers, so a design can be run in the simulator: traffic flows through it, parts fill up, and broken parts make requests fail.</p>`
      },
      {
        heading: 'The building blocks',
        html: `
          <p>Click each block in the legend to see what it does, the numbers the simulator gives it, and where in the course it is covered in depth.</p>`
      },
      {
        heading: 'Drawing for scale',
        html: `
          <p>A system diagram should show what matters for load and failure:</p>
          <ul>
            <li><b>How many:</b> replicas of a service, read replicas of a database. On the canvas, select a box and set its replicas.</li>
            <li><b>Where:</b> which parts are near users (DNS, CDN, edge) and which are in your data centre or region.</li>
            <li><b>Which paths are hot:</b> the read path that runs 10,000 times a second deserves the most attention; the admin page does not.</li>
            <li><b>What is asynchronous:</b> work that can wait (emails, resizing, analytics) goes through queues, so it never slows the hot path.</li>
          </ul>
          <p>Leave out what does not affect the decision. A diagram for a caching discussion does not need the billing system.</p>`,
        tip: 'Label boxes with their job, not their product name: "Session store" says more than "Redis", and the decision about which product comes later.'
      },
      {
        heading: 'A typical read-heavy web app',
        html: `
          <p>Many systems start from the same shape, and you will see it again and again:</p>
          <ol>
            <li><b>DNS</b> turns the name into an address.</li>
            <li>Static files and images come from a <b>CDN</b>, backed by <b>object storage</b>.</li>
            <li>API requests go through a <b>load balancer</b> to several stateless <b>app replicas</b>.</li>
            <li>The app reads through a <b>cache</b>, writes to the <b>primary database</b>, and sends some reads to <b>read replicas</b>, which receive changes asynchronously.</li>
          </ol>
          <p>Chapter 2 follows a request along this path, and Chapters 3 to 5 open each box.</p>`
      }
    ],
    mistakes: [
      'Drawing a database without replicas or a service without replica counts, so nobody can reason about capacity.',
      'Using solid arrows for work that could be asynchronous.',
      'Adding every system in the company to one diagram.',
      'Naming boxes after products instead of their job.'
    ],
    recap: [
      'Same notation as Software Architecture: solid = synchronous, dashed = asynchronous.',
      'Every block has a capacity, latency and cost, so designs can be simulated.',
      'Show how many, where, which paths are hot and what is asynchronous.',
      'A common start: DNS, CDN + object storage, load balancer, app replicas, cache, primary database, read replicas.'
    ],
    exercises: [
      {
        id: 'cv-basic',
        kind: 'design',
        title: 'Draw a simple web app',
        instructions: '<p>Draw the simplest web app: <b>users</b> call a <b>web app</b> (a service), which reads and writes a <b>database</b>. Users must not reach the database directly.</p>',
        palette: ['client', 'service', 'db', 'cache', 'lb'],
        rubric: [
          { text: 'There are users', has: 'client', why: 'Every design starts with who sends requests.' },
          { text: 'Users → web app → database', path: ['client', 'service', 'db'], why: 'Connect them left to right.' },
          { text: 'Users never reach the database directly', noEdge: ['client', 'db'], why: 'Keep the database behind your own code.' }
        ],
        reference: basic,
        referenceNote: '<p>Three boxes and two solid arrows: the user waits for the app, and the app waits for the database.</p>',
        hint: 'Add Users, a Service and a Database, then connect them.'
      },
      {
        id: 'cv-pick',
        kind: 'scenario',
        type: 'sort',
        title: 'Which block?',
        instructions: '<p>Match each need to the building block that solves it.</p>',
        buckets: ['CDN', 'Load balancer', 'Cache', 'Queue'],
        items: [
          { text: 'Serve the same images to users on five continents quickly', bucket: 'CDN', why: 'Copies near users.' },
          { text: 'Spread requests across six app servers and skip broken ones', bucket: 'Load balancer', why: 'That is its job.' },
          { text: 'Answer the same popular product query 5,000 times a second without asking the database', bucket: 'Cache', why: 'Keep recent answers in memory.' },
          { text: 'Send welcome emails without making sign-up wait', bucket: 'Queue', why: 'Hand the job off asynchronously.' },
          { text: 'Absorb a burst of 50,000 uploads to be resized over the next minutes', bucket: 'Queue', why: 'A queue smooths spikes for workers.' }
        ],
        hint: 'Near users, spread, remember, or defer?'
      }
    ],
    quiz: [
      { q: 'A dashed arrow means…', options: ['The caller waits', 'The caller hands work off and carries on', 'The link is broken', 'Encrypted traffic'], answer: 1, explain: 'Asynchronous.' },
      { q: 'Why give boxes capacity and latency numbers?', options: ['Decoration', 'So the design can be simulated under load', 'To set prices', 'For security'], answer: 1, explain: 'The simulator uses them.' },
      { q: 'Where do read replicas get their data?', options: ['From users directly', 'From the primary, usually asynchronously', 'From the CDN', 'They make it up'], answer: 1, explain: 'Changes flow from primary to replicas.' },
      { q: 'Which belongs on a diagram about caching the product page?', options: ['The billing system', 'The cache, the app and the database', 'Office printers', 'Every service in the company'], answer: 1, explain: 'Show only what affects the decision.' },
      { q: 'Better box label:', options: ['"Redis"', '"Session store"', '"Box 3"', '"Thing"'], answer: 1, explain: 'Name the job; pick the product later.' }
    ],
    project: {
      id: 'cv-project',
      kind: 'design',
      title: 'Draw a read-heavy news site',
      instructions: `<p>A news site has 5 million readers a day and a few hundred new articles. Draw it:</p>
        <ul>
          <li>Users resolve the name with <b>DNS</b>.</li>
          <li>Images come from a <b>CDN</b> backed by <b>object storage</b>.</li>
          <li>Pages come from 2+ <b>app replicas</b> behind a <b>load balancer</b>.</li>
          <li>The app reads through a <b>cache</b>, writes to a <b>database</b>, and the database feeds a <b>read replica</b> asynchronously.</li>
        </ul>`,
      palette: ['client', 'dns', 'cdn', 'objectstore', 'lb', 'service', 'cache', 'db', 'replica', 'queue'],
      starter: basic,
      rubric: [
        { text: 'Users use DNS', edge: ['client', 'dns'], why: 'Connect Users → DNS.' },
        { text: 'Images through a CDN from object storage', path: ['client', 'cdn', 'objectstore'], why: 'Users → CDN → Object storage.' },
        { text: 'Pages through a load balancer to the app', path: ['client', 'lb', 'service'], why: 'Users → Load balancer → Service.' },
        { text: 'The app has 2+ replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'Select the service and raise replicas.' },
        { text: 'The app reads through a cache', edge: ['service', 'cache'], why: 'Connect the service to a cache.' },
        { text: 'The database feeds a read replica asynchronously', asyncEdge: ['db', 'replica'], why: 'Connect Database → Read replica and make it asynchronous.' }
      ],
      reference: full,
      referenceNote: '<p>Readers vastly outnumber writers, so almost every block here exists to avoid repeating work: the CDN and cache keep copies, and the replica spreads reads.</p>',
      hint: 'Add the load balancer between Users and the app first, then the CDN branch.'
    }
  });
})();
