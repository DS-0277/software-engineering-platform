(function () {
  var shop = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'orders', type: 'service', x: 220, y: 160, label: 'Order service' },
      { id: 'pay', type: 'service', x: 440, y: 60, label: 'Payment service' },
      { id: 'stock', type: 'service', x: 440, y: 260, label: 'Inventory service' },
      { id: 'db', type: 'db', x: 660, y: 160, label: 'Shared DB' }
    ],
    edges: [{ from: 'users', to: 'orders' }, { from: 'orders', to: 'pay' }, { from: 'orders', to: 'stock' }, { from: 'orders', to: 'db' }, { from: 'pay', to: 'db' }, { from: 'stock', to: 'db' }]
  };
  var saga = {
    nodes: [
      { id: 'users', type: 'client', x: 20, y: 160 },
      { id: 'orders', type: 'service', x: 200, y: 160, label: 'Order service (orchestrator)' },
      { id: 'odb', type: 'db', x: 200, y: 300, label: 'Orders DB + outbox' },
      { id: 'bus', type: 'stream', x: 420, y: 160, label: 'Event stream' },
      { id: 'pay', type: 'service', x: 640, y: 60, label: 'Payment service' },
      { id: 'pdb', type: 'db', x: 840, y: 60, label: 'Payments DB' },
      { id: 'stock', type: 'service', x: 640, y: 260, label: 'Inventory service' },
      { id: 'sdb', type: 'db', x: 840, y: 260, label: 'Stock DB' }
    ],
    edges: [{ from: 'users', to: 'orders' }, { from: 'orders', to: 'odb' }, { from: 'orders', to: 'bus', mode: 'async' }, { from: 'bus', to: 'pay', mode: 'async' }, { from: 'bus', to: 'stock', mode: 'async' }, { from: 'pay', to: 'pdb' }, { from: 'stock', to: 'sdb' }]
  };

  window.LESSONS.push({
    id: 'sagas',
    title: 'Transactions Across Services',
    summary: 'Why one transaction cannot easily span several services, what two-phase commit does and costs, and how sagas (orchestrated or choreographed) with compensations and the outbox pattern keep data correct instead.',
    sections: [
      {
        heading: 'The problem',
        html: `
          <p>Inside one database, a transaction makes several changes all-or-nothing. Placing an order touches three services, each with its own database: create the order, charge the card, reserve the stock. If the charge succeeds and the stock reservation fails, there is no database that can roll both back.</p>
          <p><b>Two-phase commit (2PC)</b> is the classic answer: a coordinator asks every participant to <i>prepare</i> (lock and promise), then tells all to <i>commit</i>. It is correct, but every participant holds locks while waiting, a slow participant slows everyone, and if the coordinator dies at the wrong moment participants are stuck. Across services owned by different teams (or third parties like a payment provider) it is rarely used.</p>`
      },
      {
        heading: 'Sagas',
        html: `
          <p>A <b>saga</b> splits the work into a sequence of local transactions, each in one service. If a step fails, the saga runs <b>compensating actions</b> for the steps already done, in reverse: refund the card, release the stock, mark the order cancelled.</p>
          <ul>
            <li><b>Orchestrated:</b> one component (the orchestrator, often the order service) tells each service what to do next and tracks the saga's state. Easy to follow and change; the orchestrator holds the logic.</li>
            <li><b>Choreographed:</b> no central brain; each service reacts to events ("OrderPlaced" → Payment charges → "PaymentTaken" → Inventory reserves …). Loosely coupled, but the flow is spread across services and harder to see.</li>
          </ul>
          <p>Sagas give up isolation: in the middle of a saga, other requests can see half-done work (an order "pending payment"). Design states for that, and make each step and compensation <b>idempotent</b> because messages can arrive twice.</p>`
      },
      {
        heading: 'Watch a saga roll back',
        html: `
          <p>Step through an order saga where the last step fails, and watch the compensations undo the earlier steps.</p>`
      },
      {
        heading: 'The outbox pattern',
        html: `
          <p>A service often needs to update its database <i>and</i> publish an event. Doing both separately is a trap: the database commit can succeed and the publish fail (event lost), or the reverse (event about something that never happened).</p>
          <p>The <b>outbox pattern</b> writes the event into an <code>outbox</code> table in the <b>same local transaction</b> as the data change. A separate relay (or change-data-capture) reads the outbox and publishes to the stream, retrying until it succeeds. The event is published at least once; consumers handle duplicates idempotently.</p>`,
        tip: 'Some actions cannot be compensated (an email already sent, goods already shipped). Put those steps last in the saga, after everything that can fail.'
      }
    ],
    mistakes: [
      'Calling several services in a row and hoping none fails.',
      'Writing to the database and publishing an event as two separate steps.',
      'Compensations that are not idempotent, so a retried refund pays twice.',
      'Putting an uncompensatable step (shipping, emailing) early in the saga.'
    ],
    recap: [
      'A transaction cannot easily span services with separate databases.',
      '2PC is correct but slow and fragile across services.',
      'A saga is a series of local transactions with compensations on failure.',
      'Orchestration centralises the flow; choreography spreads it via events.',
      'The outbox pattern makes "update data and publish event" atomic.'
    ],
    exercises: [
      {
        id: 'saga-design',
        kind: 'design',
        title: 'Design the checkout saga',
        instructions: '<p>Today the order service calls payment and inventory synchronously, and all three share one database. Redesign it: <b>each service owns its database</b>, and the order service drives the saga by publishing events to an <b>event stream</b> (asynchronous arrows) that payment and inventory consume. No service should call another synchronously.</p>',
        palette: ['client', 'service', 'db', 'stream', 'queue', 'worker'],
        starter: shop,
        rubric: [
          { text: 'Each service has its own database', has: 'db', min: 3, why: 'Add a database for each service.' },
          { text: 'The order service publishes asynchronously', asyncEdge: ['service', ['stream', 'queue']], why: 'Make the arrow to the stream asynchronous.' },
          { text: 'Other services consume the stream', edge: [['stream', 'queue'], 'service'], why: 'Connect the stream to payment and inventory.' },
          { text: 'No synchronous service-to-service calls', maxSyncChain: { types: ['service'], max: 1 }, why: 'Remove the direct calls between services.' }
        ],
        reference: saga,
        referenceNote: '<p>The order service writes the order and its outbox event in one transaction; the stream delivers "OrderPlaced" to payment and inventory, whose replies drive the next step or the compensations.</p>',
        hint: 'Delete the arrows from the order service to the other services, and the shared database.'
      },
      {
        id: 'saga-comp',
        kind: 'scenario',
        type: 'order',
        title: 'Compensate in reverse',
        instructions: '<p>A travel booking saga reserved a flight, then a hotel, then charged the card, then failed to book the rental car. Order the steps that follow.</p>',
        items: ['Rental car booking fails', 'Refund the card charge', 'Cancel the hotel reservation', 'Cancel the flight reservation', 'Mark the trip as failed and tell the user'],
        hint: 'Undo the most recent step first.'
      }
    ],
    quiz: [
      { q: 'A saga handles a failed step by…', options: ['Running compensating actions for earlier steps', 'Rolling back one big transaction', 'Ignoring it', 'Restarting the database'], answer: 0, explain: 'Each step has an undo.' },
      { q: 'A main weakness of two-phase commit is…', options: ['Locks held while waiting and blocking if the coordinator fails', 'It loses data', 'It is eventually consistent', 'It needs a CDN'], answer: 0, explain: 'Participants can get stuck.' },
      { q: 'The outbox pattern stores the event…', options: ['In the same local transaction as the data change', 'In a cache', 'Only in memory', 'In the user\'s browser'], answer: 0, explain: 'Then a relay publishes it.' },
      { q: 'Choreographed sagas…', options: ['Have services react to each other\'s events with no central coordinator', 'Need 2PC', 'Have one orchestrator', 'Cannot fail'], answer: 0, explain: 'Loose coupling, harder to see.' },
      { q: 'Why must compensations be idempotent?', options: ['Messages can be delivered more than once', 'For speed', 'For encryption', 'They never repeat'], answer: 0, explain: 'A double refund costs money.' }
    ],
    project: {
      id: 'saga-project',
      kind: 'decision',
      title: 'A saga for a food delivery order',
      instructions: '<p>An order needs: create order, authorise payment, restaurant accepts, assign a courier, capture payment on delivery. Any step can fail. Design the saga.</p>',
      prompts: [
        { label: 'Steps and the compensation for each', rows: 5 },
        { label: 'Orchestrated or choreographed, and why', rows: 2 },
        { label: 'States the user sees while the saga runs', rows: 2 }
      ],
      checklist: [
        'Every step that can be undone has a compensation.',
        'Payment is authorised early and captured last (cheap to undo).',
        'A justified choice of orchestration or choreography.',
        'User-visible states for in-between moments.',
        'Idempotent steps and an outbox for events.'
      ],
      model: `<ul>
        <li><b>Steps:</b> create order (compensate: cancel) → authorise payment (void authorisation) → restaurant accepts (notify restaurant of cancellation) → assign courier (release courier) → capture payment on delivery (refund, rarely).</li>
        <li><b>Orchestrated</b> by the order service: five steps with timeouts are easier to follow in one place.</li>
        <li><b>States:</b> "Placing order", "Waiting for restaurant", "Finding a courier", "On the way", "Cancelled, no charge".</li>
      </ul>`,
      hint: 'Authorise first, capture last.'
    }
  });
})();
