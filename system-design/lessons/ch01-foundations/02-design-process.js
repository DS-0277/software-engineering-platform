(function () {
  var parking = {
    nodes: [
      { id: 'drivers', type: 'client', x: 20, y: 150, label: 'Drivers' },
      { id: 'lb', type: 'lb', x: 190, y: 150 },
      { id: 'api', type: 'service', x: 360, y: 150, label: 'Parking API', props: { replicas: 2 } },
      { id: 'cache', type: 'cache', x: 540, y: 60, label: 'Free-space counts' },
      { id: 'db', type: 'db', x: 720, y: 150, label: 'Bookings DB' },
      { id: 'pay', type: 'external', x: 540, y: 270, label: 'Payment provider' },
      { id: 'q', type: 'queue', x: 360, y: 300, label: 'Sensor events' },
      { id: 'sensors', type: 'client', x: 20, y: 300, label: 'Bay sensors' },
      { id: 'w', type: 'worker', x: 720, y: 300, label: 'Count updater' }
    ],
    edges: [
      { from: 'drivers', to: 'lb' }, { from: 'lb', to: 'api' }, { from: 'api', to: 'cache' }, { from: 'api', to: 'db' }, { from: 'api', to: 'pay' },
      { from: 'sensors', to: 'q', mode: 'async' }, { from: 'q', to: 'w', mode: 'async' }, { from: 'w', to: 'cache' }
    ]
  };

  window.LESSONS.push({
    id: 'design-process',
    title: 'The Design Process',
    summary: 'A repeatable method for any design: requirements, estimates, API, data, high-level design, deep dives, bottlenecks, and iterate. Shown on one example, step by step.',
    sections: [
      {
        heading: 'Why a method',
        html: `
          <p>Faced with "design a ride-sharing app", most people start drawing boxes. Ten minutes later they discover the app must work in 40 countries, or that drivers send their location every 4 seconds, and half the drawing is wrong.</p>
          <p>A method stops that. It makes you ask the questions that change the design <i>before</i> you draw, and it gives every later decision a reason. The same method is used in real design reviews, in design documents, and in interviews.</p>`
      },
      {
        heading: 'The eight steps',
        html: `
          <ol>
            <li><b>Requirements.</b> What must it do (functional), and how well (scale, latency, availability, cost)? What is out of scope?</li>
            <li><b>Estimates.</b> Users, requests per second at peak, data size, bandwidth. Rough numbers, a few minutes.</li>
            <li><b>API.</b> The main operations, as calls: <code>POST /bookings</code>, <code>GET /lots/{id}/free</code>. This pins down what the system actually does.</li>
            <li><b>Data.</b> What is stored, how big, how it is read and written, and which kind of storage fits (Chapter 5).</li>
            <li><b>High-level design.</b> The boxes and arrows: clients, load balancers, services, caches, queues, stores.</li>
            <li><b>Deep dives.</b> Two or three parts that are hard or risky: the hot path, the tricky consistency rule, the spike.</li>
            <li><b>Bottlenecks and failures.</b> What runs out first at 10× traffic? What happens when each part fails?</li>
            <li><b>Iterate.</b> Fix the worst problem, then go round again.</li>
          </ol>
          <p>It is a <b>loop</b>, not a line. A deep dive often sends you back to the requirements ("wait, do bookings need to be exact to the second?").</p>`
      },
      {
        heading: 'Watch the loop on one example',
        html: `
          <p>The scene below designs a city parking app, one step of the method at a time. Drivers find a free bay, book it and pay. Sensors in each bay report when a car arrives or leaves. Step through it and watch how each step adds or changes parts of the design.</p>`
      },
      {
        heading: 'Questions to ask first',
        html: `
          <p>The first step decides the most, so it is worth having a question list ready:</p>
          <ul>
            <li><b>Who</b> uses it, and how many? Daily active users, peak hour, growth per year.</li>
            <li><b>What</b> are the top three things they do? Everything else waits.</li>
            <li><b>Read or write heavy?</b> A news site reads 1,000× more than it writes; a sensor platform is the opposite.</li>
            <li><b>How fast</b> must it answer, and <b>how available</b> must it be? What does one hour of downtime cost?</li>
            <li><b>How correct?</b> Can two people book the same bay? Can a count be a few seconds stale?</li>
            <li><b>Where</b> are the users? One city, one country, worldwide?</li>
            <li><b>What already exists?</b> Systems, teams, cloud provider, budget.</li>
          </ul>`,
        tip: 'Write your assumptions down when nobody can answer. "Assume 50,000 drivers, 10% active in the peak hour" lets you move on, and anyone can correct it later.'
      },
      {
        heading: 'Iterating without starting over',
        html: `
          <p>Iteration means changing the design in small, explained steps: "the free-space count is read 200 times per second and changes rarely, so we cache it". Each change should name the problem it fixes.</p>
          <p>If a new requirement breaks the design completely, that is useful too: it means the requirement changed the shape of the system, and you found it on paper instead of in production.</p>`
      }
    ],
    mistakes: [
      'Drawing boxes before asking what the system must do and at what scale.',
      'Skipping the API step, so nobody agrees what the system actually does.',
      'Deep-diving into an easy part while the hard, risky part stays vague.',
      'Treating the process as a straight line instead of a loop.'
    ],
    recap: [
      'Requirements → estimates → API → data → high level → deep dives → bottlenecks and failures → iterate.',
      'The first step changes the design most: ask about users, top actions, read/write mix, speed, availability, correctness and geography.',
      'Write down assumptions when nobody can answer.',
      'Iterate in small, explained steps, each fixing a named problem.'
    ],
    exercises: [
      {
        id: 'dp-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put the method in order',
        instructions: '<p>Order the steps of the design method.</p>',
        items: ['Clarify requirements', 'Estimate scale', 'Define the API', 'Design the data', 'Draw the high-level design', 'Deep-dive into hard parts', 'Find bottlenecks and failures'],
        hint: 'You cannot estimate before you know what is required, and you cannot draw before you know the data.'
      },
      {
        id: 'dp-question',
        kind: 'scenario',
        type: 'choice',
        title: 'Which question matters most?',
        instructions: '<p>You are asked to design a ticket shop for concerts. Which question will change the design the most?</p>',
        options: [
          { text: 'What colour is the logo?', why: 'Not a system design question.' },
          { text: 'Do big concerts sell out in minutes, with hundreds of thousands of people arriving at once?', why: 'Yes. A huge, short spike for a few thousand seats changes everything: queues, reservations with expiry, fairness.' },
          { text: 'Which programming language will we use?', why: 'Important for the team, but it barely changes the boxes and arrows.' },
          { text: 'Will there be a mobile app?', why: 'Useful to know, but the spike matters much more.' }
        ],
        answer: 1,
        hint: 'Look for the answer that changes scale or correctness.'
      },
      {
        id: 'dp-parking',
        kind: 'decision',
        title: 'Questions for a parking app',
        instructions: '<p>A city asks you to design an app that shows free parking bays and lets drivers book and pay. Before drawing anything, list the questions you would ask, grouped as below.</p>',
        prompts: [
          { label: 'Users and scale', rows: 3 },
          { label: 'Main actions and their speed', rows: 3 },
          { label: 'Correctness and failure', rows: 3 }
        ],
        checklist: [
          'I asked how many drivers, bays and sensors there are, and when the peak is.',
          'I asked whether it is read heavy (looking for space) or write heavy (sensor updates).',
          'I asked whether two drivers may ever book the same bay.',
          'I asked how stale a free-space count may be.',
          'I asked what happens if the payment provider is down.'
        ],
        model: `<ul>
          <li><b>Users and scale:</b> How many drivers per day and in the morning peak? How many bays and sensors? How often does a sensor report? One city or many?</li>
          <li><b>Actions and speed:</b> Searching for space (very frequent, must be fast), booking (less frequent, must be correct), paying. Is a count that is 10 seconds old acceptable?</li>
          <li><b>Correctness and failure:</b> Can a bay be double-booked? What if a sensor is broken or offline? Can drivers still park if payment is down (pay later)?</li>
        </ul>`,
        hint: 'Think about the morning rush, the sensors, and double bookings.'
      }
    ],
    quiz: [
      { q: 'What comes right after clarifying requirements?', options: ['Writing code', 'Estimating scale', 'Choosing a database brand', 'Deploying'], answer: 1, explain: 'Numbers come before boxes.' },
      { q: 'Why define the API early?', options: ['It pins down exactly what the system does', 'It makes the system faster', 'It is required by HTTP', 'To pick a language'], answer: 0, explain: 'Operations as calls remove vagueness.' },
      { q: 'The design process is best described as…', options: ['A straight line', 'A loop: later steps send you back to earlier ones', 'Random', 'One big step'], answer: 1, explain: 'Deep dives often reveal missing requirements.' },
      { q: 'Nobody knows the peak traffic. What do you do?', options: ['Stop designing', 'Write down an assumption and continue', 'Assume infinite traffic', 'Ignore traffic'], answer: 1, explain: 'An explicit assumption can be corrected later.' },
      { q: 'Which part deserves a deep dive?', options: ['The easiest part', 'The hard or risky part, such as the hot path or a strict consistency rule', 'The logo', 'The login page colour'], answer: 1, explain: 'Spend time where the risk is.' }
    ],
    project: {
      id: 'dp-project',
      kind: 'design',
      title: 'Draw the parking app',
      instructions: `<p>Using the method, draw the high-level design of the parking app:</p>
        <ul>
          <li><b>Drivers</b> reach a <b>Parking API</b> (2+ replicas) through a <b>load balancer</b>.</li>
          <li>The API keeps bookings in a <b>database</b> and reads free-space counts from a <b>cache</b>.</li>
          <li>The API calls an <b>external payment provider</b>.</li>
          <li><b>Bay sensors</b> (a second Users box) send events <b>asynchronously</b> to a <b>queue</b>; a <b>worker</b> updates the counts in the cache.</li>
        </ul>`,
      palette: ['client', 'lb', 'service', 'cache', 'db', 'external', 'queue', 'worker'],
      rubric: [
        { text: 'Drivers reach the API through a load balancer', path: ['client', 'lb', 'service'], why: 'Users → Load balancer → Service.' },
        { text: 'The API has 2 or more replicas', prop: { type: 'service', key: 'replicas', min: 2 }, why: 'One server is a single point of failure.' },
        { text: 'Bookings are stored in a database', edge: ['service', 'db'], why: 'Connect the API to a database.' },
        { text: 'Counts are read from a cache', edge: ['service', 'cache'], why: 'The count is read constantly and changes rarely.' },
        { text: 'Payments go to an external provider', edge: ['service', 'external'], why: 'Connect the API to an External system.' },
        { text: 'Sensor events go asynchronously into a queue', asyncEdge: ['client', 'queue'], why: 'Sensors should not wait; make that arrow asynchronous.' },
        { text: 'A worker updates the cache from the queue', path: ['queue', 'worker', 'cache'], why: 'Queue → Worker → Cache.' }
      ],
      reference: parking,
      referenceNote: '<p>Two paths: a read-heavy, latency-sensitive path for drivers, and a write-heavy, asynchronous path for sensors. Separating them is the key move.</p>',
      hint: 'You need two Users boxes: one for drivers, one for sensors.'
    }
  });
})();
