window.LESSONS.push({
  id: 'fallacies',
  title: 'The Fallacies of Distributed Computing',
  summary: 'The eight false assumptions people make when parts of a system talk over a network, and what each one costs you when it turns out to be wrong.',
  sections: [
    {
      heading: 'Why distribute at all?',
      html: `
        <p>Chapter 4's styles run as one deployable unit. Distributed styles split a system into parts that run as <b>separate processes</b>, usually on separate machines, and talk over a <b>network</b>. You do this to get things one unit cannot give you: independent scaling, independent deployment, fault isolation, or teams that never wait for each other.</p>
        <p>The price is the network. A function call inside one process takes nanoseconds and essentially never fails on its own. A call over a network takes milliseconds, can be lost, can arrive twice, can arrive late, and can fail halfway. Every distributed style is a different answer to how much of that pain you accept, and for what.</p>`
    },
    {
      heading: 'The eight fallacies',
      html: `
        <p>In the 1990s, L. Peter Deutsch and others at Sun Microsystems listed the false assumptions that programmers new to distributed systems tend to make. They are still true today:</p>
        <table class="tbl">
          <tr><th>#</th><th>The fallacy</th><th>The reality</th></tr>
          <tr><td>1</td><td>The network is reliable</td><td>Messages get lost, connections drop, switches fail. Every remote call needs timeouts, retries and a plan for failure.</td></tr>
          <tr><td>2</td><td>Latency is zero</td><td>Each hop adds milliseconds, more across regions. A page that makes 30 remote calls in a row is slow.</td></tr>
          <tr><td>3</td><td>Bandwidth is infinite</td><td>Sending whole records when you need one field adds up at scale (stamp coupling over the network).</td></tr>
          <tr><td>4</td><td>The network is secure</td><td>Every connection can be watched or faked. Encrypt and authenticate traffic between your own services too.</td></tr>
          <tr><td>5</td><td>Topology doesn't change</td><td>Servers move, addresses change, routes change. Hard-coded addresses break.</td></tr>
          <tr><td>6</td><td>There is one administrator</td><td>Many teams and companies run the pieces. Changes and outages happen that you did not plan.</td></tr>
          <tr><td>7</td><td>Transport cost is zero</td><td>Network gear, cross-zone traffic and data egress cost real money.</td></tr>
          <tr><td>8</td><td>The network is homogeneous</td><td>Different hardware, protocols, versions and vendors behave differently.</td></tr>
        </table>
        <p>Try them in the 3D network below: turn on loss, delay and reordering and watch what happens to messages between two services.</p>`
    },
    {
      heading: 'What the fallacies force you to design',
      html: `
        <p>Accepting the fallacies leads to a short list of habits you will see in every later chapter:</p>
        <ul>
          <li><b>Timeouts on every remote call</b>, so a slow service cannot hold your threads forever.</li>
          <li><b>Retries with backoff</b>, and <b>idempotent</b> operations, so that a retried "charge the card" does not charge twice.</li>
          <li><b>Fewer, coarser calls</b> instead of chatty ones, to save latency and bandwidth.</li>
          <li><b>Service discovery</b> instead of fixed addresses.</li>
          <li><b>Encryption and authentication</b> between services (for example mutual TLS).</li>
          <li><b>Observability</b>: request IDs that follow a call across services, so you can see where it broke.</li>
        </ul>
        <p>The System Design course goes deeper into each of these. Here the point is architectural: <b>distribution is never free</b>, so it must buy you something you need.</p>`,
      tip: 'Before splitting anything into separate services, ask: which quality attribute do we gain, and are we ready to pay for all eight fallacies to get it?'
    },
    {
      heading: 'More traps: distributed transactions, versions, logging',
      html: `
        <p>Mark Richards and Neal Ford add a few more challenges that come with distribution:</p>
        <ul>
          <li><b>Distributed transactions</b>: one database transaction can no longer cover a change that spans services. You need sagas or eventual consistency (Chapter 7).</li>
          <li><b>Contract versioning</b>: a service cannot change its API without breaking callers it may not even know about.</li>
          <li><b>Distributed logging and tracing</b>: one user action produces logs in ten places.</li>
          <li><b>Testing</b>: an end-to-end test now needs many services running at once.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Calling remote services as if they were local functions, with no timeouts.',
    'Retrying operations that are not idempotent, causing double payments or duplicate orders.',
    'Designing chatty interfaces with dozens of small calls per request.',
    'Leaving traffic between internal services unencrypted "because it is our own network".'
  ],
  recap: [
    'Distribution buys independent scaling, deployment and fault isolation, at the cost of the network.',
    'The eight fallacies: reliable network, zero latency, infinite bandwidth, secure network, fixed topology, one administrator, zero transport cost, homogeneous network.',
    'They lead to timeouts, retries with idempotency, coarse calls, discovery, encryption and observability.',
    'Distribution also brings distributed transactions, contract versioning, distributed logging and harder testing.'
  ],
  exercises: [
    {
      id: 'fa-outage',
      kind: 'scenario',
      type: 'sort',
      title: 'Which fallacy caused this?',
      instructions: '<p>Each incident report came from a real kind of outage. Which fallacy did the team believe?</p>',
      buckets: ['Network is reliable', 'Latency is zero', 'Bandwidth is infinite', 'Network is secure', 'Topology doesn\'t change'],
      items: [
        { text: 'A payment call hung for 10 minutes and blocked all checkout threads', bucket: 'Network is reliable', why: 'No timeout: the team assumed the call would always come back.' },
        { text: 'A retried "create order" message created the same order twice', bucket: 'Network is reliable', why: 'Messages can be lost and resent; the operation was not idempotent.' },
        { text: 'The product page makes 40 calls one after another and takes 3 seconds', bucket: 'Latency is zero', why: 'Each hop costs milliseconds, and they add up.' },
        { text: 'Sending full customer records to the analytics service filled the link at peak', bucket: 'Bandwidth is infinite', why: 'Only the needed fields should cross the network.' },
        { text: 'An attacker inside the network read passwords sent between two services', bucket: 'Network is secure', why: 'Internal traffic must be encrypted and authenticated too.' },
        { text: 'After a server move, a service kept calling an old IP address', bucket: 'Topology doesn\'t change', why: 'Use service discovery instead of fixed addresses.' }
      ],
      hint: 'What did the team assume that turned out false?'
    },
    {
      id: 'fa-latency',
      kind: 'estimate',
      title: 'How slow is chatty?',
      instructions: '<p>A product page calls 12 services one after another. Each call spends about 4 ms on the network plus 6 ms inside the service. Roughly how many milliseconds does the page spend waiting for these calls?</p>',
      answer: 120,
      range: [110, 130],
      unit: 'ms',
      steps: '12 calls × (4 + 6) ms = <b>120 ms</b>, of which 48 ms is pure network. Calling the services in parallel, or fetching what is needed in fewer, coarser calls, cuts this a lot.',
      hint: 'Calls in a row add up.'
    },
    {
      id: 'fa-idem',
      kind: 'scenario',
      type: 'choice',
      title: 'Safe to retry?',
      instructions: '<p>Checkout calls Payments to charge a card. The call times out after 2 seconds, so checkout does not know whether the charge happened. What design makes a retry safe?</p>',
      options: [
        { text: 'Never retry payments; tell the customer to try again later.', why: 'The customer might then pay twice by trying again themselves.' },
        { text: 'Send a unique idempotency key with each charge; Payments remembers keys and returns the earlier result for a repeated key.', why: 'Yes. The retry becomes harmless: the same key cannot charge twice.' },
        { text: 'Retry immediately ten times in a row.', why: 'Without idempotency that could charge ten times.' },
        { text: 'Make the timeout 60 seconds.', why: 'Longer waits do not remove the uncertainty; they only hold threads longer.' }
      ],
      answer: 1,
      hint: 'How can Payments tell a retry from a new charge?'
    }
  ],
  quiz: [
    { q: 'Which is one of the eight fallacies?', options: ['The network is reliable', 'Databases are slow', 'Users are patient', 'Code is perfect'], answer: 0, explain: 'Networks lose, delay and duplicate messages.' },
    { q: 'Why does every remote call need a timeout?', options: ['To save memory', 'So a slow or dead service cannot hold your resources forever', 'Because of encryption', 'It does not'], answer: 1, explain: 'Without timeouts, one slow dependency can stall everything.' },
    { q: 'What makes retries safe?', options: ['Faster networks', 'Idempotent operations, for example with an idempotency key', 'Shorter timeouts', 'Bigger servers'], answer: 1, explain: 'A repeated request then has no extra effect.' },
    { q: '"Topology doesn\'t change" leads to which bug?', options: ['Hard-coded addresses that break when servers move', 'Slow queries', 'Memory leaks', 'Wrong prices'], answer: 0, explain: 'Use service discovery.' },
    { q: 'Why should traffic between your own services be encrypted?', options: ['It is faster', 'The network is not secure: insiders and attackers can read or fake it', 'Browsers require it', 'It is not needed'], answer: 1, explain: 'Fallacy 4.' },
    { q: 'What should distribution buy you to be worth it?', options: ['Nothing', 'A quality you need, such as independent scaling, deployment or fault isolation', 'More code', 'A newer framework'], answer: 1, explain: 'Distribution has real costs.' }
  ],
  project: {
    id: 'fa-project',
    kind: 'decision',
    title: 'Review a design for fallacies',
    instructions: `<p>A team proposes splitting a hotel booking monolith into services. Their design notes say:</p>
      <ul>
        <li>"Booking calls Rooms, Pricing, Loyalty and Payments directly by IP address."</li>
        <li>"Calls are just like function calls, so no special handling is needed."</li>
        <li>"Each call sends the whole Booking object so services have everything they might need."</li>
        <li>"Internal traffic stays inside our data centre, so no encryption."</li>
        <li>"If Payments fails we retry until it works."</li>
      </ul>
      <p>Write a review naming the fallacies behind each note and the change you would require.</p>`,
    prompts: [
      { label: 'Fallacies you found (one per note)', rows: 5 },
      { label: 'The changes you would require', rows: 5 }
    ],
    checklist: [
      'Fixed IPs → topology changes → service discovery.',
      'No special handling → network is not reliable, latency is not zero → timeouts, retries, fallbacks.',
      'Whole Booking object → bandwidth is not infinite → send only needed fields.',
      'No encryption → network is not secure → mutual TLS or similar.',
      'Retry until it works → needs idempotency keys and a retry limit with backoff.'
    ],
    model: `<ul>
        <li><b>Fixed IP addresses</b> assume the topology never changes. Require service discovery (DNS names or a registry).</li>
        <li><b>"Just like function calls"</b> assumes a reliable, zero-latency network. Require timeouts on every call, a limited number of retries with backoff, and a decided fallback for each dependency (for example show prices without loyalty points if Loyalty is down).</li>
        <li><b>Sending the whole Booking</b> assumes infinite bandwidth and creates stamp coupling. Require small, purpose-built request messages.</li>
        <li><b>No encryption</b> assumes a secure network. Require encrypted, authenticated service-to-service traffic (mutual TLS).</li>
        <li><b>Retry Payments until it works</b> risks double charges and endless load. Require an idempotency key on each charge, at most three retries with backoff, and a "payment pending" state when the outcome is unknown.</li>
      </ul>
      <p>Finally, ask what the split buys: if no part needs independent scaling or deployment, a modular monolith may be the better first step.</p>`,
    hint: 'Go through the notes one by one and ask which assumption each makes.'
  }
});
