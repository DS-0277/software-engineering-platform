// Data Engineering · Chapter 6 · Topics, partitions and offsets
window.LESSONS.push({
  id: "log",
  title: "Topics, partitions and offsets",
  summary: "How a distributed log works: topics, partitions, offsets, keys and ordering, retention and compaction, and choosing a partition key.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A streaming job keeps the latest status of every order. Now and then an order shows as "paid" although it shipped hours ago. The events were sent in the right order. They were read in a different one, because they landed in different partitions of the topic, and a log only keeps order within one partition.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>log</b> (Apache Kafka, Redpanda, Amazon Kinesis, Google Pub/Sub with ordering keys) stores messages in the order they arrive and keeps them for a while, so many readers can read them independently.</p><ul><li>A <b>topic</b> is a named stream, such as <code>orders</code>.</li><li>A topic is split into <b>partitions</b>, so it can be spread over many machines and read in parallel.</li><li>Each message in a partition gets the next <b>offset</b>: 0, 1, 2... A reader remembers the offset it reached and continues from there.</li><li>A producer may give each message a <b>key</b>. Messages with the same key always go to the same partition (<code>hash(key) % partitions</code>), so they stay in order. Without a key, messages are spread round robin.</li></ul><p>In the diorama, 12 events for 4 orders go to 3 partitions. Choose the key and watch the consumer apply them.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Each partition is an append-only file on a broker, copied to other brokers (<b>replicas</b>) for safety. A producer waits for acknowledgement from the leader, or from all in-sync replicas (<code>acks=all</code>) for durability.</p><p>The partition key is a design decision:</p><ul><li>It must group everything that needs ordering (all events of one order).</li><li>It should spread load evenly. A key with one huge value (a big customer, a null key, a country) makes a <b>hot partition</b> that one consumer must handle alone.</li><li>Partitions can be added later, but <code>hash % n</code> changes, so keys move: plan the count up front.</li></ul><p>Messages are kept by <b>retention</b> (for example 7 days), or by <b>compaction</b>, which keeps only the latest message per key: a topic that behaves like a table.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Twelve events: created, paid and shipped for orders 101 to 104. Without a key, order 101's three events land in partitions 0, 2 and 2. If the consumer reads partition 2 before partition 0, it applies "shipped" and then "created". Keyed by order_id, each order's events share one partition and arrive in order. Keyed by customer_id, ordering is fine but 9 of 12 events land in one partition.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Partition balance matters. Count arrivals per partition in the sample events.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Apache Kafka</b> (self-run, Confluent Cloud, Amazon MSK), <b>Redpanda</b>, <b>Amazon Kinesis</b> (shards instead of partitions), <b>Azure Event Hubs</b> and <b>Google Pub/Sub</b>. Kafka tools: <code>kafka-topics --describe</code> shows partitions and leaders; consumer group tools show offsets and lag. Schema registries (Confluent, Apicurio) keep message formats compatible.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>No key</b> on events that must stay in order.</li><li><b>Skewed keys</b> creating hot partitions.</li><li><b>Too few partitions</b>, capping parallelism; too many, wasting resources.</li><li><b>Expecting global order</b> across a whole topic.</li><li><b>Retention shorter</b> than the longest consumer outage you must survive.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Key by the entity whose events must stay ordered.</li><li>Check key distribution before launch.</li><li>Size partitions for peak throughput and future consumers.</li><li>Use <code>acks=all</code> and replication factor 3 for important topics.</li><li>Set retention to cover recovery and replay needs.</li></ol>`
    }
  ],
  recap: [
    "A topic is split into partitions; each message gets an offset.",
    "Order is guaranteed only within a partition.",
    "Same key, same partition: key by the entity that needs ordering.",
    "Skewed keys make hot partitions.",
    "Retention keeps messages for a time; compaction keeps the latest per key."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "log-partitions",
      title: "How many partitions?",
      instructions: "<p>A topic must take 60 MB/s at peak. One consumer handles 8 MB/s. You want room to double. How many partitions, at least?</p>",
      unit: "partitions",
      answer: 15,
      range: [15, 15],
      steps: "Double the peak: 120 MB/s. 120 ÷ 8 = 15 consumers, so at least 15 partitions.",
      hint: "One consumer per partition at most."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "log-key",
      title: "Pick a key",
      instructions: "<p>Account balance events must be applied in order per account. 1% of accounts make 60% of events. Which key?</p>",
      options: [
        { text: "No key", why: "Events for one account would be reordered." },
        { text: "country", why: "Huge skew and no benefit for ordering per account." },
        { text: "account_id, and watch the hot partitions", why: "Correct. Ordering needs the account; skew must be monitored and handled." }
      ],
      answer: 2,
      hint: "What must stay in order?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "log-retention",
      title: "Retention or compaction?",
      instructions: "<p>Choose the cleanup policy.</p>",
      buckets: ["Time retention", "Compaction"],
      items: [
        { text: "Clickstream events kept for 7 days of replay", bucket: "Time retention", why: "Every event matters, for a time." },
        { text: "Latest profile per customer, read as a table", bucket: "Compaction", why: "Only the latest per key matters." },
        { text: "Current price per product", bucket: "Compaction", why: "Latest value per key." },
        { text: "Payment events for a 30-day audit replay", bucket: "Time retention", why: "Keep every event for the window." }
      ],
      hint: "Do you need every message, or the latest per key?"
    }
  ],
  quiz: [
    { q: "Where does Kafka guarantee order?", options: ["Across a whole topic", "Within one partition", "Nowhere"], answer: 1, explain: "Per partition only." },
    { q: "What is an offset?", options: ["A message's position in its partition", "A time zone", "A key"], answer: 0, explain: "0, 1, 2..." },
    { q: "What decides a keyed message's partition?", options: ["The time", "A hash of the key", "Random choice"], answer: 1, explain: "hash(key) % partitions." },
    { q: "What causes a hot partition?", options: ["Too much retention", "A key value with far more messages than others", "Compression"], answer: 1, explain: "Skew." },
    { q: "What does compaction keep?", options: ["Nothing", "Only the first message", "The latest message per key"], answer: 2, explain: "A table-like topic." },
    { q: "Why plan partition count up front?", options: ["It cannot be read", "It costs nothing", "Adding partitions moves keys to new partitions"], answer: 2, explain: "hash % n changes." }
  ],
  project: {
    id: "log-project",
    title: "Design the orders topic",
    kind: "decision",
    instructions: "<p>Design a Kafka topic for order events: 5,000 events per second at peak, consumers that keep per-order state, a fraud team that wants to replay 14 days, and one marketplace seller producing 30% of orders.</p>",
    prompts: [
      { label: "Key, partition count and replication.", rows: 3 },
      { label: "Retention, compaction and how you handle the big seller.", rows: 4 }
    ],
    checklist: ["Keyed by order_id.", "Partitions sized for peak plus growth.", "Replication factor 3, acks=all.", "Retention of at least 14 days.", "Checked that keying by order_id avoids the seller skew."],
    model: "<p>Key by order_id: per-order ordering, and orders spread evenly even if one seller is big (keying by seller would create a 30% hot partition). 24 partitions give headroom for 5,000/s and future consumers. Replication factor 3, min.insync.replicas 2, acks=all. Time retention of 21 days covers the 14-day replay with margin; a separate compacted topic holds the latest state per order for lookups.</p>",
    hint: "Key for ordering, then check skew.",
    stretch: ["How would you move to more partitions later without breaking order?"]
  }
});
