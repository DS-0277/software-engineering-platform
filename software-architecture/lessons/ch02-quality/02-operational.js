(function () {
  function webDesign(replicas) {
    return {
      nodes: [
        { id: 'users', type: 'client', x: 20, y: 130 },
        { id: 'lb', type: 'lb', x: 230, y: 130 },
        { id: 'web', type: 'service', x: 450, y: 130, label: 'Web app', props: { replicas: replicas } },
        { id: 'db', type: 'db', x: 680, y: 130 }
      ],
      edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'web' }, { from: 'web', to: 'db' }]
    };
  }
  var readHeavy = {
    nodes: [
      { id: 'users', type: 'client', x: 10, y: 130 },
      { id: 'lb', type: 'lb', x: 180, y: 130 },
      { id: 'api', type: 'service', x: 350, y: 130, label: 'Menu API', props: { replicas: 3 } },
      { id: 'cache', type: 'cache', x: 540, y: 130, props: { hitRate: 0, replicas: 1 } },
      { id: 'db', type: 'db', x: 730, y: 130, label: 'Menu DB', props: { cap: 150, ms: 20 } }
    ],
    edges: [{ from: 'users', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'cache', to: 'db' }]
  };

  window.LESSONS.push({
    id: 'operational',
    title: 'Operational Characteristics',
    summary: 'Performance, scalability, elasticity, availability and reliability: what each means, how it is measured, and how it shapes a design. With a live 3D traffic lab.',
    sections: [
      {
        heading: 'Performance: latency and throughput',
        html: `
          <p><b>Latency</b> is how long one request takes, from the moment it is sent until the answer arrives. <b>Throughput</b> is how many requests the system finishes per second. They are different: a motorway can carry thousands of cars an hour (high throughput) while each car still takes an hour to reach the city (high latency).</p>
          <p>Never describe latency with an average alone. If 99 requests take 50 ms and one takes 5 seconds, the average looks fine (about 100 ms) but one user in a hundred waited five seconds. Architects use <b>percentiles</b>:</p>
          <ul>
            <li><b>p50</b> (median): half of requests are faster than this. The "typical" experience.</li>
            <li><b>p95</b>: 95% are faster. Most users' worst normal experience.</li>
            <li><b>p99</b>: 99% are faster. The <i>tail</i>. A busy page that calls 20 services hits somebody's p99 on most page loads, so the tail matters more than it seems.</li>
          </ul>
          <p>The System Design course goes deep into the numbers. Here, the architecture point is: <b>performance targets decide structure</b>. A 100 ms target rules out designs where one request crosses five services one after another.</p>`
      },
      {
        heading: 'Scalability and elasticity',
        html: `
          <p><b>Scalability</b>: the system can handle more work when you add resources, without a redesign. <b>Elasticity</b>: it can add and remove resources <i>quickly and automatically</i> as load goes up and down.</p>
          <p>A school's homework site that grows steadily each year needs scalability. A ticket site that is quiet all week and gets a huge spike at 9:00 on Friday needs elasticity: adding servers by hand on Thursday is too slow and wasteful.</p>
          <p>Both have architecture consequences:</p>
          <ul>
            <li>Services must be <b>stateless</b> so any copy can serve any request, and new copies can start at any moment.</li>
            <li>Every resource has a <b>limit</b>. Adding web servers does nothing if they all wait on one database. Finding the shared bottleneck is the key skill, and the lab below lets you find it.</li>
          </ul>`
      },
      {
        heading: 'Watch it under load',
        html: `
          <p>The 3D lab below runs a real simulation. Requests (glowing dots) travel from the users through a load balancer to two web app replicas and a database. The bar above each box shows how busy it is.</p>
          <ul>
            <li>Slowly raise the traffic. Watch p99 stay calm, then shoot up as the web app gets close to full. Latency does not grow evenly: it explodes near capacity, because requests start queueing.</li>
            <li>Click one web server to break it. The load balancer stops sending it traffic, and the other one has to do all the work.</li>
            <li>Break the database. Everything fails, however many web servers you have: it is a <b>single point of failure</b>.</li>
          </ul>`
      },
      {
        heading: 'Availability and reliability',
        html: `
          <p><b>Availability</b> is the share of time the system works when people need it. It is usually given in "nines":</p>
          <table class="tbl">
            <tr><th>Availability</th><th>Allowed downtime per year</th><th>per month</th></tr>
            <tr><td>99% ("two nines")</td><td>about 3.65 days</td><td>about 7.3 hours</td></tr>
            <tr><td>99.9%</td><td>about 8.8 hours</td><td>about 44 minutes</td></tr>
            <tr><td>99.99%</td><td>about 53 minutes</td><td>about 4.4 minutes</td></tr>
            <tr><td>99.999%</td><td>about 5 minutes</td><td>about 26 seconds</td></tr>
          </table>
          <p><b>Reliability</b> is broader: does the system do the right thing, without errors and without losing data, over time? A site can be "up" but losing 1% of orders: available, but not reliable.</p>
          <p>Two rules of thumb for availability:</p>
          <ul>
            <li><b>Parts in a row multiply.</b> If a request needs a load balancer (99.99%), a web app (99.9%) and a database (99.95%), the whole path is about 99.99% × 99.9% × 99.95% ≈ 99.84%. Each extra dependency lowers availability.</li>
            <li><b>Parts side by side add resilience.</b> Two servers at 99% each, where either one is enough, give 1 − (1% × 1%) = 99.99%. That is why we run replicas.</li>
          </ul>
          <p>Try it in the calculator below.</p>`
      },
      {
        heading: 'Recoverability and how qualities shape design',
        html: `
          <p><b>Recoverability</b> is how fast and how completely you get back after something goes wrong: a crashed server, a bad deployment, a deleted table. Two numbers describe it: how much data you can afford to lose (<b>RPO</b>, recovery point objective) and how long you can be down (<b>RTO</b>, recovery time objective). The System Design course covers them in depth.</p>
          <p>The architecture lesson of this whole page: <b>operational characteristics change the shape of the system</b>.</p>
          <ul>
            <li>High availability → no single points of failure, replicas, health checks, maybe several data centres.</li>
            <li>Elasticity → stateless services, automation, fast start-up.</li>
            <li>Low latency → fewer hops in a request, caches, data close to users.</li>
            <li>Strong recoverability → backups, replicated data, tested restore procedures.</li>
          </ul>`,
        tip: 'Ask "what is the cost of one hour of downtime?" The answer tells you how many nines are worth paying for.'
      }
    ],
    mistakes: [
      'Reporting average latency only. Use percentiles: p50, p95, p99.',
      'Adding web servers when the real bottleneck is a shared database.',
      'Promising "100% uptime". Every extra nine costs much more than the last one.',
      'Forgetting that each dependency in a request path lowers availability.'
    ],
    recap: [
      'Latency is time per request; throughput is requests per second. Describe latency with percentiles.',
      'Latency grows slowly, then explodes as a part nears full capacity.',
      'Scalability: handle more with more resources. Elasticity: add and remove them automatically and fast.',
      'Availability in a chain multiplies down; replicas side by side multiply failure chances down.',
      'Operational characteristics directly change the structure of a system.'
    ],
    exercises: [
      {
        id: 'op-launch',
        kind: 'sim',
        title: 'Survive the launch',
        instructions: '<p>Launch day brings <b>150 requests per second</b>. Choose how many web app replicas to run. Meet every target without overspending.</p>',
        design: webDesign(1),
        controls: [{ node: 'web', prop: 'replicas', label: 'Web app replicas', min: 1, max: 8, step: 1, start: 1 }],
        load: { rps: 150, seconds: 20, seed: 11 },
        targets: { p99Max: 400, errorMax: 0.01, costMax: 700 },
        solution: [4],
        explain: 'Each replica handles about 50 requests per second. Three replicas would be completely full (150 of 150), so queues build up; four leave headroom.',
        hint: 'Each replica handles about 50 requests per second. Never run a server at 100%.'
      },
      {
        id: 'op-chain',
        kind: 'estimate',
        title: 'Downtime of a chain',
        instructions: '<p>Every request passes a load balancer (99.99% available), a web app (99.9%) and a database (99.95%). Roughly how many <b>hours per year</b> is the whole path down? (A year has about 8,766 hours.)</p>',
        answer: 14,
        tolerance: 0.2,
        unit: 'hours per year',
        steps: 'Multiply the parts in a row: 0.9999 × 0.999 × 0.9995 ≈ 0.9984. The path is down 1 − 0.9984 = 0.0016 of the time. 0.0016 × 8,766 hours ≈ <b>14 hours per year</b>. The weakest part (99.9%) causes most of it.',
        hint: 'Parts in a row: multiply their availabilities.'
      },
      {
        id: 'op-pair',
        kind: 'estimate',
        title: 'Two servers side by side',
        instructions: '<p>Two web servers are each available 99% of the time, and they fail independently. The site works if <b>at least one</b> is up. What is the availability of the pair, in percent?</p>',
        answer: 99.99,
        range: [99.985, 99.995],
        unit: '%',
        steps: 'The pair is only down if both are down at once: 1% × 1% = 0.01%. So it is up 100% − 0.01% = <b>99.99%</b>. Two "two nines" servers give "four nines" together, if their failures really are independent (different machines, power and network).',
        hint: 'The pair fails only when both fail at the same time.'
      }
    ],
    quiz: [
      { q: 'What does p99 latency = 800 ms mean?', options: ['Every request takes 800 ms', '99% of requests take 800 ms or less', 'The average is 800 ms', '1% of requests take 800 ms or less'], answer: 1, explain: 'The slowest 1% take longer than 800 ms.' },
      { q: 'Why is average latency misleading?', options: ['It is always too high', 'A few very slow requests can hide behind a good-looking average', 'It cannot be measured', 'It ignores fast requests'], answer: 1, explain: 'Use percentiles to see the tail.' },
      { q: 'A site is quiet all week and gets a spike every Friday at 9:00. Which characteristic matters most?', options: ['Elasticity', 'Portability', 'Accessibility', 'Learnability'], answer: 0, explain: 'It must add and remove capacity quickly and automatically.' },
      { q: 'Adding more web servers did not help: latency is still bad. What is a likely cause?', options: ['Not enough web servers', 'A shared bottleneck such as the database', 'The users are too fast', 'The load balancer is too cheap'], answer: 1, explain: 'More copies of one part do not help if they all wait on another part.' },
      { q: 'A request needs three parts in a row, each 99.9% available. The path is about…', options: ['99.9%', '99.7%', '99.99%', '100%'], answer: 1, explain: '0.999³ ≈ 0.997: chains are less available than their parts.' },
      { q: 'How much downtime per month does 99.9% allow?', options: ['About 26 seconds', 'About 44 minutes', 'About 7 hours', 'About 3 days'], answer: 1, explain: '0.1% of about 43,800 minutes ≈ 44 minutes.' },
      { q: 'Which design choice mainly supports elasticity?', options: ['Keeping services stateless so new copies can start any time', 'Using a bigger single server', 'Adding more manual steps to deployment', 'Storing sessions in one server\'s memory'], answer: 0, explain: 'Stateless services can be added and removed freely.' }
    ],
    project: {
      id: 'op-project',
      kind: 'steps',
      title: 'Lunch rush for a menu app',
      instructions: '<p>A restaurant chain\'s menu app is read-heavy: thousands of people look at menus at lunchtime, but menus change only a few times a day. Work through both steps.</p>',
      steps: [
        {
          id: 'op-proj-budget',
          kind: 'estimate',
          title: 'Know your error budget',
          instructions: '<p>The chain promises 99.9% availability per month. How many <b>minutes</b> of downtime does that allow in a 30-day month?</p>',
          answer: 43.2,
          tolerance: 0.1,
          unit: 'minutes',
          steps: 'A 30-day month has 30 × 24 × 60 = 43,200 minutes. 0.1% of that is <b>43.2 minutes</b>. That is the team\'s error budget for deployments, incidents and maintenance.',
          hint: 'Minutes in the month × 0.001.'
        },
        {
          id: 'op-proj-sim',
          kind: 'sim',
          title: 'Find the real bottleneck',
          instructions: '<p>At lunch the app gets <b>250 requests per second</b>. The menu database is slow: it handles about 150 requests per second. You can add API replicas and raise the cache hit rate (by caching menus for longer). Meet every target.</p>',
          design: readHeavy,
          controls: [
            { node: 'api', prop: 'replicas', label: 'Menu API replicas', min: 2, max: 10, step: 1, start: 3 },
            { node: 'cache', prop: 'hitRate', label: 'Cache hit rate', min: 0, max: 0.95, step: 0.05, start: 0 }
          ],
          load: { rps: 250, seconds: 20, seed: 11 },
          targets: { p99Max: 400, errorMax: 0.01, costMax: 900 },
          solution: [6, 0.7],
          explain: 'With no caching, every request reaches the database, which can only do 150 per second, so more API replicas cannot help. A 70% hit rate leaves only about 75 per second for the database.',
          hint: 'Try 10 API replicas with no caching first, and look at which bar turns red.'
        }
      ]
    }
  });
})();
