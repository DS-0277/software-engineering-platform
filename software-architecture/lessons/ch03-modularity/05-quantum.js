window.LESSONS.push({
  id: 'quantum',
  title: 'Architecture Quantum and Granularity',
  summary: 'What counts as an independently deployable unit, how static and dynamic coupling bind parts together, and the forces that argue for splitting or merging services.',
  sections: [
    {
      heading: 'The architecture quantum',
      html: `
        <p>Mark Richards and Neal Ford use the term <b>architecture quantum</b> for the smallest part of a system that can be deployed and run on its own, with its own set of quality attributes. A quantum has:</p>
        <ul>
          <li><b>Independent deployment</b>: it can be released without releasing anything else.</li>
          <li><b>High functional cohesion</b>: it does one business job.</li>
          <li><b>High static coupling inside</b>: everything it needs to work (code, database, configuration) belongs to it.</li>
          <li><b>Synchronous dynamic coupling inside</b>: parts that must wait for each other at run time.</li>
        </ul>
        <p>Why it matters: quality attributes such as scalability, availability and deployability apply <b>per quantum</b>. A monolith with one shared database is one quantum, so it has one set of qualities: the whole thing scales, fails and releases together. A system split into independent services, each with its own data, may have several quanta, each with its own qualities.</p>`
    },
    {
      heading: 'Static and dynamic coupling',
      html: `
        <p>Two kinds of coupling decide where a quantum's edges are.</p>
        <p><b>Static coupling</b> is how parts are wired together at build and deploy time: shared code libraries, a shared database, shared configuration. Two services that share a database are one quantum, however separate their code looks, because a change to the schema forces them to deploy together.</p>
        <p><b>Dynamic coupling</b> is how parts talk at run time. A <b>synchronous</b> call binds the caller's qualities to the callee's: if Orders waits for Inventory, Orders can be no more available than Inventory, and no faster. An <b>asynchronous</b> message loosens that: Orders hands work over and carries on.</p>
        <p>So two services with separate databases that call each other synchronously on every request still share much of their fate at run time.</p>`
    },
    {
      heading: 'Forces that split: disintegrators',
      html: `
        <p>From <i>Software Architecture: The Hard Parts</i> (Ford, Richards, Sadalage, Dehghani), these are good reasons to split a service into smaller ones:</p>
        <ul>
          <li><b>Scope and function</b>: it does several unrelated jobs.</li>
          <li><b>Code volatility</b>: one part changes every week, the rest twice a year. Splitting protects the stable part.</li>
          <li><b>Scalability and throughput</b>: one part needs 50 copies at peak, the rest needs 2.</li>
          <li><b>Fault tolerance</b>: one part crashes often and should not take the rest down.</li>
          <li><b>Security</b>: one part handles card numbers or medical data and needs much stricter access.</li>
          <li><b>Extensibility</b>: new variants (new payment methods) keep being added to one part.</li>
        </ul>`
    },
    {
      heading: 'Forces that merge: integrators',
      html: `
        <p>And these are good reasons to keep parts together, or merge them back:</p>
        <ul>
          <li><b>Database transactions</b>: two changes must succeed or fail together (an ACID transaction). Across services that becomes a distributed workflow, which is much harder (Chapter 7).</li>
          <li><b>Workflow and choreography</b>: the parts talk so much, in a long chain, that splitting would add latency and failure points.</li>
          <li><b>Shared code</b>: they share lots of code that changes often, so they would always be released together anyway.</li>
          <li><b>Data relationships</b>: their data is tightly connected and they need to join it constantly.</li>
        </ul>
        <p>Granularity is a balance of these forces. Write them down for each candidate split, and the answer often becomes clear. Try the slider below to see how the gauges move as one service is split into more and more pieces.</p>`,
      tip: 'Splitting is easy to draw and expensive to run. Each new service adds network calls, deployments, monitoring and data copies.'
    }
  ],
  mistakes: [
    'Splitting code into services but keeping one shared database: still one quantum, now with network calls added.',
    'Calling five services synchronously on every request and expecting each to be independently available.',
    'Splitting by a guess about future scale, without a real disintegration driver.',
    'Splitting two parts that must update data in one transaction, then trying to rebuild transactions over the network.'
  ],
  recap: [
    'An architecture quantum is an independently deployable unit with its own quality attributes.',
    'Static coupling (shared code, database, configuration) and synchronous dynamic coupling bind parts into one quantum.',
    'Disintegrators favour splitting: scope, volatility, scalability, fault tolerance, security, extensibility.',
    'Integrators favour merging: transactions, chatty workflows, shared code, tightly related data.',
    'Write down the forces for each decision; granularity is a trade-off, not a fashion.'
  ],
  exercises: [
    {
      id: 'qn-sort',
      kind: 'scenario',
      type: 'sort',
      title: 'Split or keep together?',
      instructions: '<p>Each fact is about the <b>Notifications</b> part of a booking system. Does it argue for splitting it out (a disintegrator) or keeping it with the rest (an integrator)?</p>',
      buckets: ['Split it out', 'Keep together'],
      items: [
        { text: 'It sends 200 times more messages at 9 am than at any other hour', bucket: 'Split it out', why: 'Different scalability needs.' },
        { text: 'New channels (SMS, WhatsApp, push) are added every few months', bucket: 'Split it out', why: 'Extensibility and code volatility.' },
        { text: 'When the SMS provider hangs, the whole booking system slows down', bucket: 'Split it out', why: 'Fault tolerance: isolate the failure.' },
        { text: 'A booking and its confirmation message must be saved in one transaction', bucket: 'Keep together', why: 'A database transaction is an integrator.' },
        { text: 'It shares a large, fast-changing library of booking rules with the main app', bucket: 'Keep together', why: 'Shared volatile code means they deploy together anyway.' },
        { text: 'Every booking request calls it five times in a row and waits each time', bucket: 'Keep together', why: 'A chatty synchronous workflow; splitting adds latency and failure points. (Or make the calls asynchronous first.)' }
      ],
      hint: 'Disintegrators: scope, volatility, scale, faults, security, extensibility. Integrators: transactions, workflow, shared code, data.'
    },
    {
      id: 'qn-count',
      kind: 'scenario',
      type: 'choice',
      title: 'Count the quanta',
      instructions: '<p>A system has four services: Orders, Payments, Catalogue and Reviews. Orders and Payments share one database. Catalogue and Reviews each have their own database, and talk to the others only through asynchronous events. How many architecture quanta are there?</p>',
      options: [
        { text: 'Four: one per service.', why: 'Orders and Payments are statically coupled through the shared database.' },
        { text: 'Three: Orders + Payments (shared database), Catalogue, Reviews.', why: 'Yes. The shared database binds Orders and Payments into one quantum; the other two deploy and run independently.' },
        { text: 'One: it is all one system.', why: 'Catalogue and Reviews have their own data and only use asynchronous events.' },
        { text: 'Two: services with databases and services without.', why: 'All four have databases; what matters is sharing.' }
      ],
      answer: 1,
      hint: 'Look for shared databases and synchronous calls.'
    },
    {
      id: 'qn-avail',
      kind: 'estimate',
      title: 'Synchronous coupling and availability',
      instructions: '<p>Checkout calls Inventory, Pricing and Fraud synchronously on every order and cannot finish without all three. Each of the four services is available 99.9% of the time, and failures are independent. Roughly what availability does checkout have, in percent?</p>',
      answer: 99.6,
      unit: '%',
      range: [99.55, 99.65],
      steps: 'All four must be up at once: 0.999 × 0.999 × 0.999 × 0.999 = 0.999<sup>4</sup> ≈ 0.996, so about <b>99.6%</b>. That is roughly 35 hours of downtime a year instead of about 9 for one service. Synchronous calls tie availability together.',
      hint: 'Multiply the availabilities of everything that must be up at the same time.'
    }
  ],
  quiz: [
    { q: 'What is an architecture quantum?', options: ['A tiny class', 'An independently deployable unit with its own quality attributes', 'A unit of time', 'A database table'], answer: 1, explain: 'It is the unit that scales, fails and releases on its own.' },
    { q: 'Two services have separate code but share one database. How many quanta?', options: ['Two', 'One', 'Zero', 'It depends on the language'], answer: 1, explain: 'The shared database is static coupling: they must deploy together when the schema changes.' },
    { q: 'Which is a disintegrator (a reason to split)?', options: ['A shared ACID transaction', 'One part needs to scale far more than the rest', 'Lots of shared code', 'Tightly related data'], answer: 1, explain: 'Different scalability needs argue for splitting.' },
    { q: 'Which is an integrator (a reason to keep together)?', options: ['Different security needs', 'Frequent new variants', 'Two changes that must succeed or fail together in one transaction', 'One part crashes often'], answer: 2, explain: 'Transactions across services are hard.' },
    { q: 'Why does a synchronous call matter for quanta?', options: ['It makes the caller depend on the callee\'s availability and speed at run time', 'It is always faster', 'It removes coupling', 'It only matters for databases'], answer: 0, explain: 'Synchronous dynamic coupling shares fate.' },
    { q: 'What is a common mistake when splitting a monolith?', options: ['Keeping one shared database behind the new services', 'Giving each service its own data', 'Using asynchronous events', 'Writing down the forces'], answer: 0, explain: 'You get network calls without independence.' }
  ],
  project: {
    id: 'qn-project',
    kind: 'decision',
    title: 'Should these two services merge?',
    instructions: `<p>A ride-hailing company split <b>Trip pricing</b> and <b>Trip booking</b> into two services a year ago. Since then:</p>
      <ul>
        <li>Every booking calls pricing synchronously twice (quote, then confirm) and cannot finish without it.</li>
        <li>Pricing rules change almost daily (surge, promotions); booking changes about monthly.</li>
        <li>Price and booking must be saved consistently: customers were charged a different price than quoted 40 times last month.</li>
        <li>Pricing needs 10× more copies during rush hour; booking does not.</li>
        <li>Both teams sit together and are one team of 6 people.</li>
      </ul>
      <p>List the integrators and disintegrators, then recommend: merge, keep split, or change how they are split.</p>`,
    prompts: [
      { label: 'Disintegrators (reasons to keep them split)', rows: 3 },
      { label: 'Integrators (reasons to merge)', rows: 3 },
      { label: 'Your recommendation and why', rows: 4 }
    ],
    checklist: [
      'Names volatility and different scalability as disintegrators.',
      'Names the consistency problem (transaction) and the chatty synchronous calls as integrators.',
      'Notes that one team owns both, so Conway\'s Law does not demand a split.',
      'Makes a clear recommendation and explains how the main problem (inconsistent prices) is solved.'
    ],
    model: `<p><b>Disintegrators:</b> pricing rules change daily while booking changes monthly (volatility); pricing needs 10× more copies at rush hour (scalability).</p>
      <p><b>Integrators:</b> price and booking must be consistent, and today they are not (a transaction split across services); every booking makes two synchronous calls, so booking is only as available as pricing; one team owns both.</p>
      <p><b>Recommendation:</b> a middle path. Merge the <i>confirm</i> step into booking: booking stores the quoted price with a signed quote ID and expiry, and confirms against that stored quote in its own transaction. Keep a separate, highly scalable <i>quote</i> service for the volatile, heavy pricing calculations. Booking then calls pricing once (for the quote), never at confirm time, which removes the inconsistency and one synchronous call while keeping independent scaling and fast pricing releases. If the team prefers simplicity, merging fully is also defensible: one team, one transaction, and the scaling need can be met by scaling the merged service.</p>`,
    hint: 'Which problem is hurting customers today? Solve that one first.'
  }
});
