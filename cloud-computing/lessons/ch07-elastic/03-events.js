// Cloud Computing · Chapter 7 · Event-driven architecture and pub/sub
window.LESSONS.push({
  id: "events",
  title: "Event-driven architecture and pub/sub",
  summary: "Publish events once and let many subscribers react, using topics, event buses and fan-out.",
  sections: [
    {
      heading: "The problem",
      html: `<p>When a customer places an order, five things must happen: charge the card, email a receipt, update stock, notify the warehouse and record analytics. If the order service calls all five directly, it must know about each, wait for each and fail if any fails.</p><p>In an <b>event-driven</b> design the order service simply <b>publishes</b> an event, “OrderPlaced”, to a <b>topic</b> or <b>event bus</b>. Each interested service <b>subscribes</b> and reacts on its own. Adding a sixth reaction needs no change to the order service.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A topic copies each event to every subscription. This is called <b>fan-out</b>. Each subscription usually has its own queue, so a slow subscriber does not slow the others.</p><p>Deliveries multiply: 200 events per second with 5 subscribers means 1,000 deliveries per second. Pricing, throughput limits and downstream capacity all follow the delivery count, not the publish count.</p><p><strong>Deliveries/s</strong> · Multiply the two inputs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Three tools are often confused. A <b>queue</b> gives each message to one consumer (work distribution). A <b>topic</b> gives each message to every subscription (fan-out). An <b>event stream</b> (such as Kafka or Kinesis) keeps an ordered, replayable log; consumers track their own position and can re-read history.</p><p>Event buses add <b>filtering and routing rules</b>: send only events where <code>amount &gt; 1000</code> to the fraud service. Good events have a stable schema with a version, a unique ID, a timestamp and enough data for subscribers, without leaking secrets. A schema registry helps teams evolve events without breaking consumers.</p><p>Because subscribers act independently, the system is <b>eventually consistent</b>: for a moment, the order exists but stock is not yet updated. Long business processes that span services use <b>sagas</b>: a chain of local steps with compensating actions (refund the card) if a later step fails.</p>`
    },
    {
      heading: "Operational checklist",
      html: `<ol><li>Name the business event and define its schema</li><li>Publish it once from the service that owns the fact</li><li>Give each subscriber its own queue with a dead-letter queue</li><li>Trace an event end to end across subscribers</li></ol><p>Publish after the change is committed. The <b>outbox pattern</b> writes the event into the same database transaction as the order, and a relay publishes it, so you never announce an order that was rolled back.</p><p>Further reading online · <a href="https://aws.amazon.com/event-driven-architecture/" target="_blank" rel="noopener">AWS · What is event-driven architecture?</a></p>`
    },
    {
      heading: "On AWS, Azure and Google Cloud",
      html: `<p>Pub/sub, buses and streams.</p><table class="tbl"><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>Google Cloud</th></tr><tr><td>Topic (fan-out)</td><td>Amazon SNS</td><td>Azure Service Bus topics, Event Grid</td><td>Pub/Sub</td></tr><tr><td>Event bus with rules</td><td>Amazon EventBridge</td><td>Azure Event Grid</td><td>Eventarc</td></tr><tr><td>Event stream (replayable log)</td><td>Kinesis Data Streams, Amazon MSK (Kafka)</td><td>Azure Event Hubs</td><td>Pub/Sub, Managed Service for Apache Kafka</td></tr><tr><td>Schema registry</td><td>EventBridge Schema Registry, Glue Schema Registry</td><td>Event Hubs schema registry</td><td>Pub/Sub schemas</td></tr></table><p class="note">Names change over time and every provider has extra variants. Treat this as a map for finding the right documentation, not as a feature-by-feature match.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Publishing before the database commit.</b> Subscribers react to things that never happened. Use the outbox pattern.</li><li><b>Huge events containing everything.</b> Include what subscribers need, or an ID they can look up.</li><li><b>Breaking the schema without versioning.</b> Old consumers fail. Add fields compatibly and version changes.</li><li><b>No way to trace an event.</b> Carry a correlation ID so you can follow it across services.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Model events as past-tense facts: OrderPlaced, PaymentFailed.</li><li>Give each subscriber its own queue, retries and DLQ.</li><li>Keep handlers idempotent; duplicates will arrive.</li><li>Use a stream when you need ordering and replay; a topic when you need simple fan-out.</li></ol>`
    }
  ],
  recap: [
    "Publishers emit events; subscribers react independently.",
    "Fan-out multiplies deliveries by the number of subscribers.",
    "Queues distribute work, topics fan out, streams keep a replayable log.",
    "Use the outbox pattern and idempotent handlers."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "events-math",
      title: "Count deliveries",
      instructions: `<p>200 OrderPlaced events per second fan out to 5 subscribers. How many deliveries per second?</p>`,
      unit: "deliveries/s",
      answer: 1000,
      range: [999.99, 1000.01],
      steps: "200 × 5 = 1,000.",
      hint: "Multiply events by subscribers."
    },
    {
      kind: "scenario",
      type: "order",
      id: "events-order",
      title: "Add an event",
      instructions: "<p>Order the steps.</p>",
      items: [
        "Name the business event and define its schema",
        "Publish it once from the service that owns the fact",
        "Give each subscriber its own queue with a dead-letter queue",
        "Trace an event end to end across subscribers"
      ],
      hint: "Define it first.",
      explain: "Define → publish → subscribe safely → trace."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "events-sort",
      title: "Queue, topic or stream?",
      instructions: "<p>Sort each need.</p>",
      buckets: ["Queue", "Topic", "Stream"],
      items: [
        {
          text: "Spread resize jobs across workers, each job done once",
          bucket: "Queue",
          why: "Work distribution to one consumer."
        },
        {
          text: "Tell email, stock and analytics about every new order",
          bucket: "Topic",
          why: "Fan-out to every subscriber."
        },
        {
          text: "Replay last week’s click events to rebuild a report",
          bucket: "Stream",
          why: "Streams keep a replayable log."
        },
        {
          text: "Keep sensor readings in order per device for days",
          bucket: "Stream",
          why: "Ordered, retained partitions."
        }
      ],
      hint: "One consumer, every subscriber, or replay?"
    }
  ],
  quiz: [
    {
      q: "What is fan-out?",
      options: ["One event delivered to every subscription", "One event deleted", "A cooling system"],
      answer: 0,
      explain: "Topics copy events to all subscribers."
    },
    {
      q: "Which keeps a replayable, ordered log?",
      options: ["An event stream", "A plain queue", "DNS"],
      answer: 0,
      explain: "Streams retain history for replay."
    },
    {
      q: "Why use the outbox pattern?",
      options: [
        "To publish only events for committed changes",
        "To encrypt events",
        "To delete old events"
      ],
      answer: 0,
      explain: "The event is saved with the transaction."
    },
    {
      q: "What is a saga?",
      options: [
        "Steps across services with compensating actions on failure",
        "A long log file",
        "A VM type"
      ],
      answer: 0,
      explain: "Sagas coordinate long business processes."
    },
    {
      q: "Name an event in good style.",
      options: ["OrderPlaced", "DoTheOrderNow", "Data123"],
      answer: 0,
      explain: "Events are past-tense facts."
    },
    {
      q: "Which Azure service is an event bus with routing rules?",
      options: ["Event Grid", "Blob Storage", "Key Vault"],
      answer: 0,
      explain: "Event Grid routes events by filters."
    },
    {
      q: "An event-driven system is usually…",
      options: ["Eventually consistent", "Always instantly consistent", "Never consistent"],
      answer: 0,
      explain: "Subscribers catch up independently."
    }
  ],
  project: {
    id: "events-project",
    title: "Decouple checkout",
    kind: "decision",
    instructions: `<p>A shop’s checkout calls payment, email, stock, warehouse and analytics directly. If analytics is slow, checkout times out. Redesign it with events.</p>`,
    prompts: [
      {
        label: "What events, topics and subscribers would you use?",
        rows: 4
      },
      {
        label: "How do you handle failures and duplicates?",
        rows: 3
      }
    ],
    checklist: [
      "Payment stays on the critical path; the rest go async.",
      "I used per-subscriber queues with DLQs.",
      "I covered idempotency and the outbox."
    ],
    model: `<p>Keep payment synchronous, since checkout must know if it succeeded. After the order commits, publish OrderPlaced via an outbox to a topic. Email, stock, warehouse and analytics subscribe, each with its own queue, retries with backoff and a DLQ. Handlers store the event ID to ignore duplicates. If the warehouse fails permanently, a saga step flags the order for support rather than silently losing it.</p>`,
    hint: "Which step must finish before telling the customer “done”?",
    stretch: ["How would you rebuild analytics if its database was lost?"]
  }
});
