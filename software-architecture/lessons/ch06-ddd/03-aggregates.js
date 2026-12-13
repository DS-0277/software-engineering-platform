(function () {
  window.LESSONS.push({
    id: 'aggregates',
    title: 'Aggregates as Consistency Boundaries',
    summary: 'An aggregate is a cluster of data that must always be consistent and changes as one unit. Its size decides how many users can work at once, how big transactions are, and where services can be cut.',
    sections: [
      {
        heading: 'What must change together',
        html: `
          <p>Some rules must hold <b>at every moment</b>: an order\'s total equals the sum of its lines; a seat cannot be sold twice. Other rules can be true <b>a little later</b>: the customer\'s loyalty points reflect the order within a minute.</p>
          <p>An <b>aggregate</b> is the smallest group of data that has to be consistent at every moment. It has one entry point (the <b>aggregate root</b>), it is loaded and saved as a whole, and <b>one transaction changes one aggregate</b>. Everything between aggregates is eventually consistent, usually through events.</p>`
      },
      {
        heading: 'Two orders racing for the last item',
        html: `<p>Step through the scene: two shoppers want the last pair of trainers while a third buys something else. Compare a huge aggregate (the whole store) with a small one (one product\'s stock).</p>`
      },
      {
        heading: 'Rules of thumb',
        html: `
          <ul>
            <li><b>Keep aggregates small.</b> Big aggregates mean big locks, more conflicts and slow saves.</li>
            <li><b>Refer to other aggregates by ID</b>, not by holding them. An Order stores <code>customerId</code>, not the Customer.</li>
            <li><b>One transaction, one aggregate.</b> If a use case changes two, use events and accept a short delay, or rethink the boundary.</li>
            <li><b>Protect invariants inside.</b> Only the root changes the aggregate, so every rule is checked in one place.</li>
            <li><b>Use optimistic concurrency.</b> Each aggregate has a version number; a save with an old version is rejected and retried.</li>
          </ul>`
      },
      {
        heading: 'Why architects care',
        html: `
          <p>Aggregates are the smallest units you could ever split across services: an aggregate must never be cut in two. They also set the limits of <b>scalability</b> (conflicts on a hot aggregate), the size of <b>transactions</b>, and the natural <b>partition key</b> when data is sharded (System Design, Chapter 5).</p>`,
        tip: 'When someone asks for a transaction across two services, first ask which invariant needs it. Often the rule can be eventually consistent, or both pieces belong in one aggregate.'
      }
    ],
    mistakes: [
      'One giant aggregate (the whole customer with all orders) that everybody locks.',
      'Holding object references across aggregates instead of IDs.',
      'Changing several aggregates in one transaction "because it is easier".',
      'Splitting one aggregate across two services.'
    ],
    recap: [
      'An aggregate is the smallest group of data that must be consistent at every moment.',
      'One transaction changes one aggregate; between aggregates, use events.',
      'Keep aggregates small and refer to others by ID.',
      'Optimistic concurrency with versions handles races.',
      'Aggregates are the smallest units you may split across services.'
    ],
    exercises: [
      {
        id: 'ag-version',
        title: 'Reserve stock with a version check',
        instructions: `<p>Write <code>reserve(stock, qty, expectedVersion)</code>. <code>stock</code> is <code>{ sku, available, version }</code>.</p>
          <ul>
            <li>If <code>expectedVersion</code> is not the stock\'s current version, return <code>{ ok: false, reason: 'conflict' }</code> (someone else changed it; reload and retry).</li>
            <li>If <code>qty</code> is more than <code>available</code>, return <code>{ ok: false, reason: 'sold out' }</code>.</li>
            <li>Otherwise return <code>{ ok: true, stock: ... }</code> with a <b>new</b> object: <code>available</code> reduced and <code>version</code> increased by 1. Do not change the original.</li>
          </ul>`,
        starter: `function reserve(stock, qty, expectedVersion) {
  // your code here
}

const s = { sku: 'TRAINER-42', available: 1, version: 7 };
console.log(reserve(s, 1, 7));   // Ana wins
console.log(reserve(s, 1, 6));   // Ben used an old version`,
        solution: `function reserve(stock, qty, expectedVersion) {
  if (expectedVersion !== stock.version) return { ok: false, reason: 'conflict' };
  if (qty > stock.available) return { ok: false, reason: 'sold out' };
  return { ok: true, stock: { ...stock, available: stock.available - qty, version: stock.version + 1 } };
}

const s = { sku: 'TRAINER-42', available: 1, version: 7 };
console.log(reserve(s, 1, 7));
console.log(reserve(s, 1, 6));`,
        tests: `
          test('reserves and bumps the version', () => assertEqual(reserve({ sku: 'A', available: 3, version: 1 }, 2, 1), { ok: true, stock: { sku: 'A', available: 1, version: 2 } }));
          test('rejects an old version', () => assertEqual(reserve({ sku: 'A', available: 3, version: 2 }, 1, 1), { ok: false, reason: 'conflict' }));
          test('rejects too many', () => assertEqual(reserve({ sku: 'A', available: 1, version: 5 }, 2, 5), { ok: false, reason: 'sold out' }));
          test('does not change the original', () => { const s = { sku: 'A', available: 2, version: 1 }; reserve(s, 1, 1); assertEqual(s, { sku: 'A', available: 2, version: 1 }); });
        `,
        hint: 'Check the version first, then the quantity, then build a new object with the spread operator.'
      },
      {
        id: 'ag-size',
        kind: 'scenario',
        type: 'choice',
        title: 'How big should the aggregate be?',
        instructions: '<p>A conference app models a <b>Conference</b> aggregate containing all its sessions, all seats in every session, and all attendee registrations. At registration opening, thousands of people book at once and most saves fail with conflicts. What is the best fix?</p>',
        options: [
          { text: 'Lock the Conference longer so saves do not conflict.', why: 'Longer locks make the queue worse.' },
          { text: 'Make each Session (with its seat count) its own aggregate; registrations refer to sessions by ID.', why: 'Yes. The invariant "no overbooking" only spans one session.' },
          { text: 'Remove all consistency checks.', why: 'Then sessions get overbooked.' },
          { text: 'Buy a bigger database.', why: 'Conflicts come from the model, not the hardware.' }
        ],
        answer: 1,
        hint: 'What is the smallest group that must be consistent at once?'
      },
      {
        id: 'ag-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Inside or by ID?',
        instructions: '<p>For an <b>Order</b> aggregate, which data belongs inside it, and which should it only refer to by ID?</p>',
        buckets: ['Inside the Order', 'Refer by ID'],
        items: [
          { text: 'Order lines (product, quantity, price at the time)', bucket: 'Inside the Order', why: 'The total must always match the lines.' },
          { text: 'Delivery address chosen for this order', bucket: 'Inside the Order', why: 'A copy that belongs to this order.' },
          { text: 'The customer and their profile', bucket: 'Refer by ID', why: 'Its own aggregate, changes independently.' },
          { text: 'The product catalogue entry', bucket: 'Refer by ID', why: 'Owned by Catalogue.' },
          { text: 'The order status (placed, paid, shipped)', bucket: 'Inside the Order', why: 'Part of the order\'s own state.' }
        ],
        hint: 'Inside: things the order\'s rules depend on right now.'
      }
    ],
    quiz: [
      { q: 'What is an aggregate?', options: ['Any table', 'The smallest group of data that must be consistent at every moment', 'A microservice', 'A report'], answer: 1, explain: 'A consistency boundary.' },
      { q: 'How many aggregates should one transaction change?', options: ['As many as needed', 'One', 'Two', 'None'], answer: 1, explain: 'Others via events.' },
      { q: 'How should an Order refer to its Customer?', options: ['Hold the whole Customer object', 'By customerId', 'Copy the whole customer table', 'Not at all'], answer: 1, explain: 'Refer by ID.' },
      { q: 'What does optimistic concurrency do?', options: ['Locks everything', 'Rejects a save made with an outdated version, so it can be retried', 'Speeds up queries', 'Encrypts data'], answer: 1, explain: 'Versions detect races.' },
      { q: 'Why keep aggregates small?', options: ['Smaller files', 'Fewer conflicts and smaller transactions under load', 'Required by SQL', 'For the UI'], answer: 1, explain: 'Big aggregates become hot spots.' }
    ],
    project: {
      id: 'ag-project',
      kind: 'decision',
      title: 'Find the aggregates in a ride-hailing app',
      instructions: `<p>A ride-hailing app has riders, drivers, ride requests, trips (from pickup to drop-off), fares, payments, ratings and driver locations (updated every 3 seconds).</p>
        <p>Propose the aggregates, the invariants each protects, and which updates happen through events instead of one transaction.</p>`,
      prompts: [
        { label: 'Aggregates and their invariants', rows: 5 },
        { label: 'What is referred to by ID', rows: 2 },
        { label: 'What is eventually consistent, through events', rows: 3 }
      ],
      checklist: [
        'Trip aggregate: one driver per trip, valid status transitions, fare fixed at completion.',
        'Driver aggregate: a driver has at most one active trip; availability status.',
        'Location kept out of the Driver aggregate (high-frequency stream).',
        'Payment and Rating separate, referring to the trip by ID; updated through TripCompleted events.'
      ],
      model: `<p><b>Aggregates:</b> RideRequest (one open request per rider); Trip (one driver, status moves requested → accepted → picked up → completed, fare fixed at completion); Driver (availability, at most one active trip); Payment (charged once per trip); Rating (one per rider per trip).</p>
        <p><b>By ID:</b> Trip holds riderId and driverId; Payment and Rating hold tripId.</p>
        <p><b>Events:</b> TripCompleted triggers Payment and asks for a Rating; DriverAccepted updates the Driver\'s availability. Driver locations are a separate stream, not part of any aggregate, so 3-second updates never conflict with trip changes.</p>`,
      hint: 'Look for rules that must hold at every moment.'
    }
  });
})();
