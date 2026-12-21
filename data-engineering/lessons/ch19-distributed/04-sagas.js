// Data Engineering · Chapter 19 · Two-phase commit, sagas and the outbox
window.LESSONS.push({
  id: "sagas",
  title: "Two-phase commit, sagas and the outbox",
  summary: "Keep data consistent across services and databases: two-phase commit and its blocking problem, sagas with compensating actions, orchestration versus choreography, the transactional outbox, and idempotency.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Placing an order charges a card in Payments, reserves stock in Inventory and books a courier in Shipping: three services, three databases. If stock runs out after the charge, someone must refund. If the process crashes halfway, someone must notice and finish or undo. A single database transaction (chapter 15) cannot span them.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Two-phase commit (2PC)</b>: a coordinator asks every participant to <b>prepare</b> (do the work, lock, promise to commit); if all vote yes it sends <b>commit</b>, otherwise <b>abort</b>. It is atomic, but if the coordinator fails after prepare, participants must wait while holding locks: 2PC is <b>blocking</b>, and every participant must support it (XA). It suits databases inside one system (distributed SQL uses it internally with consensus-replicated coordinators), rarely microservices or external APIs.</p><p>A <b>saga</b> is a sequence of local transactions, each with a <b>compensating action</b> that semantically undoes it (refund, release stock). If a step fails, the saga runs compensations in reverse. Consistency is eventual, and intermediate states are visible.</p><ul><li><b>Orchestration</b>: a coordinator (often a workflow engine) tells each service what to do.</li><li><b>Choreography</b>: services react to each other's events.</li></ul><p>In the diorama, place an order across three services.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The <b>dual-write problem</b>: updating your database and publishing a message are two separate actions; a crash between them loses one. The <b>transactional outbox</b> writes the message into an outbox table in the same transaction as the state change; a relay (polling or CDC with Debezium) publishes it afterwards. On the receiving side, the <b>inbox</b> pattern or idempotency keys make processing the same message twice harmless.</p><p>Design steps to be <b>idempotent</b> and compensations to be always possible; order steps so that hard-to-undo actions (shipping, emailing) come last. Use semantic locks (status = 'pending') to keep others from acting on half-finished state. Durable workflow engines (Temporal, AWS Step Functions, Camunda) persist saga state and retries for you.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No coordination: out of stock after the charge leaves 30 in 10,000 customers charged with no order.</li><li>2PC: out of stock aborts cleanly; a coordinator crash holds locks for 10 minutes.</li><li>Saga: out of stock triggers a refund.</li><li>Saga crash without outbox: 8 in 10,000 stuck; with outbox: completes after restart.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>List the compensations to run, newest first.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL <code>PREPARE TRANSACTION</code>, XA in Java and MySQL; Temporal, AWS Step Functions, Camunda, Netflix Conductor for orchestrated sagas; Debezium outbox event router; Kafka transactions for exactly-once within Kafka; idempotency keys in payment APIs such as Stripe.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Calling services in sequence</b> with no undo.</li><li><b>2PC across services</b> and third-party APIs.</li><li><b>Dual writes</b> instead of an outbox.</li><li><b>Non-idempotent steps</b> that double-charge on retry.</li><li><b>Irreversible steps first.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Prefer one database transaction when data can live together.</li><li>Use sagas with compensations across services.</li><li>Publish events with a transactional outbox.</li><li>Make every step and handler idempotent.</li><li>Persist saga state in a durable workflow engine.</li></ol>`
    }
  ],
  recap: [
    "2PC is atomic but blocks if the coordinator fails.",
    "Sagas chain local transactions with compensations.",
    "Orchestration or choreography coordinates sagas.",
    "The outbox fixes the dual-write problem.",
    "Idempotency makes retries safe."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "sagas-lost",
      title: "Dual-write losses",
      instructions: "<p>A service processes 2 million orders a day; 1 in 50,000 crashes between saving and publishing. How many events are lost per day without an outbox?</p>",
      unit: "events per day",
      answer: 40,
      range: [40, 40],
      steps: "2,000,000 ÷ 50,000 = 40 lost events a day.",
      hint: "Volume × crash rate."
    },
    {
      kind: "scenario",
      type: "order",
      id: "sagas-order",
      title: "Order the saga",
      instructions: "<p>Order the steps so that the hardest to undo comes last.</p>",
      items: ["Create order as PENDING", "Reserve stock", "Charge the card", "Confirm order and book shipping", "Send confirmation email"],
      hint: "Reversible first, irreversible last.",
      explain: "A failed charge releases stock cheaply; emails and couriers cannot be recalled."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "sagas-tool",
      title: "Which pattern?",
      instructions: "<p>Match each need to a pattern.</p>",
      buckets: ["Saga compensation", "Transactional outbox", "Idempotency key"],
      items: [
        { text: "Refund the card when stock reservation fails", bucket: "Saga compensation", why: "Semantic undo." },
        { text: "Publish OrderPlaced exactly when the order commits", bucket: "Transactional outbox", why: "One transaction." },
        { text: "A retried charge request must not charge twice", bucket: "Idempotency key", why: "Deduplicate." },
        { text: "Release stock when the customer cancels before shipping", bucket: "Saga compensation", why: "Undo a step." }
      ],
      hint: "Undo, publish, or deduplicate?"
    }
  ],
  quiz: [
    { q: "2PC's main weakness is:", options: ["It is not atomic", "It needs no locks", "Blocking if the coordinator fails after prepare"], answer: 2, explain: "Participants wait." },
    { q: "A saga undoes steps with:", options: ["ROLLBACK across services", "Compensating actions", "Backups"], answer: 1, explain: "Semantic undo." },
    { q: "The transactional outbox solves:", options: ["Slow queries", "The dual-write problem", "Sharding"], answer: 1, explain: "State and message together." },
    { q: "Why make handlers idempotent?", options: ["It is faster", "Messages may be delivered more than once", "To avoid indexes"], answer: 1, explain: "At-least-once delivery." },
    { q: "Orchestration means:", options: ["Services react to events only", "A coordinator directs each step", "No coordination"], answer: 1, explain: "Vs choreography." },
    { q: "Which engine persists saga state?", options: ["Temporal", "Parquet", "Redis cache"], answer: 0, explain: "Durable workflows." }
  ],
  project: {
    id: "sagas-project",
    title: "Design a travel booking saga",
    kind: "decision",
    instructions: "<p>A trip booking reserves a flight (external API, cancellable within 24 h for a fee), a hotel (external API, free cancellation), and charges the customer. Design the saga: order, compensations, failure handling and messaging.</p>",
    prompts: [
      { label: "Steps, order and compensations.", rows: 5 },
      { label: "Messaging, idempotency and monitoring.", rows: 4 }
    ],
    checklist: ["Cheap-to-undo first.", "Compensation per step.", "Outbox for events.", "Idempotency keys for external APIs.", "Stuck-saga monitoring."],
    model: "<p>Steps: create trip PENDING → authorise card (hold, not capture) → book hotel (free cancel) → book flight (fee to cancel) → capture payment → confirm. Compensations in reverse: cancel flight, cancel hotel, void authorisation. Run in Temporal with persisted state and retries with backoff; idempotency keys on every external call. Events (TripConfirmed) via a transactional outbox. Monitor sagas older than 15 minutes in a non-final state; a dashboard of compensation counts; manual resolution queue for compensations that fail.</p>",
    hint: "Authorise early, capture last.",
    stretch: ["What if a compensation itself fails?"]
  }
});
