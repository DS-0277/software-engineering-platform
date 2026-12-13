(function () {
  var orch = {
    nodes: [
      { id: 'web', type: 'webapp', x: 20, y: 150, label: 'Shop' },
      { id: 'ord', type: 'service', x: 210, y: 150, label: 'Orders' },
      { id: 's', type: 'stream', x: 420, y: 150, label: 'Order events' },
      { id: 'pay', type: 'service', x: 640, y: 30, label: 'Payments' },
      { id: 'stock', type: 'service', x: 640, y: 150, label: 'Stock' },
      { id: 'ship', type: 'service', x: 640, y: 270, label: 'Shipping' }
    ],
    edges: [{ from: 'web', to: 'ord' }, { from: 'ord', to: 's', mode: 'async' }, { from: 's', to: 'pay', mode: 'async' }, { from: 's', to: 'stock', mode: 'async' }, { from: 's', to: 'ship', mode: 'async' }]
  };

  window.LESSONS.push({
    id: 'event-retail',
    title: 'Case Study: Event-Driven Order Processing for a Retailer',
    summary: 'An online retailer\'s checkout calls five services in a row and breaks every sale day. We redesign order processing around events, compare choreography with orchestration, and design for failures with compensations.',
    sections: [
      {
        heading: 'Context and drivers',
        html: `
          <p><b>Northwind Outdoor</b> sells camping gear online. Checkout today calls Payments, Stock, Loyalty, Shipping and Email one after another, synchronously. On sale days one slow service makes checkout time out, customers retry, and some are charged twice. Adding a new step (fraud checks) means changing checkout again.</p>
          <p>Drivers: <b>availability of checkout</b> during peaks, <b>correctness</b> (never charge without an order, never ship unpaid), and <b>extensibility</b> (new steps without touching checkout).</p>`
      },
      {
        heading: 'From calls to events',
        html: `
          <p>Checkout\'s only synchronous job becomes: validate, save the order as <b>pending</b>, publish <code>OrderPlaced</code>, answer the customer "we have your order". Everything else reacts to events: Payments charges the card and publishes <code>PaymentCaptured</code> or <code>PaymentFailed</code>; Stock reserves items; Shipping books a courier; Email and Loyalty simply listen. Adding fraud checks means adding a subscriber.</p>`
      },
      {
        heading: 'Watch an order flow',
        html: '<p>Step through a successful order, then a failure half-way, and see how compensating events put things right. Then compare a central orchestrator.</p>'
      },
      {
        heading: 'Choreography or orchestration?',
        html: `
          <ul>
            <li><b>Choreography:</b> each service listens and reacts; there is no central brain. Very loosely coupled and easy to extend, but the overall flow lives in many places, and "where is order 1042 stuck?" is hard to answer.</li>
            <li><b>Orchestration:</b> an Order Process service (often a workflow engine) tells each service what to do and tracks the state of every order. The flow is in one place and easy to observe, but the orchestrator is another component to scale and it knows about every step.</li>
          </ul>
          <p>Northwind uses <b>orchestration for the core money-and-goods flow</b> (payment, stock, shipping, with compensations) and <b>choreography for side effects</b> (email, loyalty, analytics) that just listen to <code>OrderConfirmed</code>.</p>`
      },
      {
        heading: 'Designing for failure',
        html: `
          <ul>
            <li><b>Sagas and compensations:</b> there is no transaction across services. If shipping cannot be booked after payment, the saga runs compensations: refund the payment, release the stock, tell the customer.</li>
            <li><b>Idempotent consumers:</b> events can arrive twice. Each consumer records processed event ids, so a duplicate <code>OrderPlaced</code> never charges twice.</li>
            <li><b>Outbox:</b> save the order and the event in one database transaction, then publish from the outbox, so an order is never saved without its event (or the reverse).</li>
            <li><b>Dead-letter queues and timeouts:</b> poison messages are parked and alerted on; an order pending for 30 minutes triggers a timeout path.</li>
          </ul>`,
        tip: 'Draw the unhappy paths first. The happy path is easy; the design is in the compensations.'
      }
    ],
    mistakes: [
      'Publishing events from code that can crash between saving and publishing (no outbox).',
      'Consumers that are not idempotent, so redelivery double-charges.',
      'Pure choreography for a critical flow nobody can then trace.',
      'No compensation for a step that fails after money moved.',
      'Telling the customer "confirmed" before payment and stock are settled.'
    ],
    recap: [
      'Checkout saves a pending order and publishes an event; the rest reacts.',
      'Choreography: loose, extensible, hard to trace. Orchestration: visible, central.',
      'Mix them: orchestrate the critical flow, choreograph side effects.',
      'Sagas with compensations replace distributed transactions.',
      'Outbox, idempotent consumers, dead-letter queues and timeouts make it reliable.'
    ],
    exercises: [
      {
        id: 'rtl-design',
        kind: 'design',
        title: 'Event-driven checkout',
        instructions: '<p>Draw it: the shop calls the <b>Orders</b> service synchronously. Orders publishes to an <b>event stream</b> asynchronously. <b>Payments</b>, <b>Stock</b> and <b>Shipping</b> services consume from the stream asynchronously. The shop must not call Payments directly.</p>',
        palette: ['webapp', 'service', 'stream', 'queue', 'db'],
        rubric: [
          { text: 'Shop → Orders', edge: ['webapp', 'service'], why: 'The only synchronous call.' },
          { text: 'Orders publishes asynchronously to a stream', asyncEdge: ['service', 'stream'], why: 'Add an Event stream and make the arrow dashed.' },
          { text: 'At least three services consume from the stream', test: function (d, G) { return d.edges.filter(function (e) { var f = G.byId[e.from], t = G.byId[e.to]; return f && t && f.type === 'stream' && t.type === 'service' && e.mode === 'async'; }).length >= 3; }, why: 'Connect the stream to Payments, Stock and Shipping with dashed arrows.' },
          { text: 'There are at least four services', has: 'service', min: 4, why: 'Orders, Payments, Stock, Shipping.' }
        ],
        reference: orch,
        referenceNote: '<p>The customer waits only for Orders. In the real design an orchestrator (or the Orders service itself) also listens for the results to confirm or compensate.</p>',
        hint: 'One solid arrow, everything else dashed.'
      },
      {
        id: 'rtl-comp',
        kind: 'scenario',
        type: 'choice',
        title: 'The courier is fully booked',
        instructions: '<p>Payment was captured and stock reserved, but Shipping reports that no courier can deliver for 3 weeks. The customer chose "next-day delivery". What should the saga do?</p>',
        options: [
          { text: 'Leave the order pending forever.', why: 'Money is held and nobody is told.' },
          { text: 'Run compensations: refund the payment, release the stock, mark the order cancelled and tell the customer (or offer a later date).', why: 'Yes. Each completed step gets an undo action.' },
          { text: 'Roll back the database transaction across all services.', why: 'There is no transaction across services; that is why sagas exist.' },
          { text: 'Ship it anyway and hope.', why: 'Breaks the promise to the customer.' }
        ],
        answer: 1,
        hint: 'Undo the steps that already succeeded.'
      }
    ],
    quiz: [
      { q: 'In the new design, what does checkout wait for?', options: ['All five services', 'Only saving the pending order and publishing the event', 'Shipping', 'Email'], answer: 1, explain: 'The rest is asynchronous.' },
      { q: 'Choreography\'s main weakness is…', options: ['Tight coupling', 'The overall flow is spread out and hard to trace', 'It cannot scale', 'It needs a database per event'], answer: 1, explain: 'No single place shows the flow.' },
      { q: 'A compensation is…', options: ['A salary', 'An action that undoes a completed step when a later step fails', 'A retry', 'A cache'], answer: 1, explain: 'Sagas use them.' },
      { q: 'Why use an outbox?', options: ['Faster email', 'So saving the order and publishing its event cannot get out of step', 'To store images', 'For logs'], answer: 1, explain: 'One local transaction.' },
      { q: 'Idempotent consumers protect against…', options: ['Slow networks', 'Duplicate events causing duplicate effects such as double charges', 'Hackers', 'Missing indexes'], answer: 1, explain: 'At-least-once delivery.' }
    ],
    project: {
      id: 'rtl-project',
      kind: 'decision',
      title: 'Choreograph or orchestrate?',
      instructions: '<p>Write the ADR for how Northwind coordinates order processing.</p>',
      prompts: [
        { label: 'Context', rows: 3 },
        { label: 'Options', rows: 3 },
        { label: 'Decision', rows: 3 },
        { label: 'Consequences, including failure handling', rows: 4 }
      ],
      checklist: [
        'Context: sale-day timeouts, double charges, new steps needing checkout changes.',
        'Options: keep synchronous chain, pure choreography, orchestration, a mix.',
        'Decision: orchestrate payment/stock/shipping with compensations; choreograph side effects.',
        'Consequences: outbox, idempotency, dead-letter queues, a new component to run, eventual "confirmed" email.'
      ],
      model: `<p><b>Context:</b> synchronous checkout through five services times out on sale days, retries double-charge, and each new step changes checkout.</p>
        <p><b>Options:</b> (1) keep the chain with bigger timeouts; (2) pure choreography; (3) an orchestrator for everything; (4) orchestrate the core, choreograph side effects.</p>
        <p><b>Decision:</b> option 4. Checkout saves a pending order and publishes OrderPlaced via an outbox. An Order Process workflow drives payment, stock and shipping, with compensations for each. Email, loyalty, analytics and fraud listen to OrderConfirmed or OrderPlaced.</p>
        <p><b>Consequences:</b> checkout stays up when downstream services are slow; one place shows every order\'s state. We run a workflow engine, all consumers must be idempotent, dead-letter queues need alerts, and customers get "confirmed" seconds later rather than instantly.</p>`,
      hint: 'Different parts of the flow can use different styles.'
    }
  });
})();
