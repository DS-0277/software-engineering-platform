// Data Engineering · Chapter 6 · Consumer groups, lag and rebalances
window.LESSONS.push({
  id: "groups",
  title: "Consumer groups, lag and rebalances",
  summary: "Scale stream processing with consumer groups: partition assignment, lag, rebalances after failures, and sizing a group for peak load.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A clickstream job keeps up all day, until one of its three consumers crashes on a busy evening. The other two take over its partitions, as designed, but now each has more work than it can do. Lag climbs to an hour. A capacity plan that only covers the healthy case breaks on the first failure.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>consumer group</b> is a set of consumers that share the work of reading a topic:</p><ul><li>Each partition is assigned to <b>exactly one</b> consumer in the group. A consumer may own several partitions.</li><li>So a group can use at most as many consumers as there are partitions; extra consumers sit idle as spares.</li><li>Different groups read the same topic independently, each with its own offsets.</li><li><b>Lag</b> is how far behind a group is: the newest offset minus the group's committed offset, per partition.</li></ul><p>When a consumer joins, leaves or stops sending heartbeats, the group <b>rebalances</b>: partitions are reassigned among live members.</p><p>In the diorama, six partitions each bring 100 events a second, and each consumer handles 250. Choose the group size and crash a consumer.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Size a group for the failure case: with <i>n</i> consumers and one down, the busiest survivor must still keep up. With 6 partitions and 3 consumers, one crash leaves two consumers with 3 partitions each (300/s), above 250. With 6 consumers, one crash leaves one consumer with 2 partitions (200/s): fine.</p><p>Rebalances pause processing briefly. Older "eager" rebalancing stops every consumer; <b>cooperative</b> (incremental) rebalancing moves only the partitions that must move. <b>Static membership</b> avoids a rebalance when a consumer restarts quickly.</p><p>Lag is the key health metric. Alert on lag in time ("10 minutes behind"), not only in messages, because message rates change.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>600 events/s over 6 partitions, 250/s per consumer.</p><ul><li>1 consumer: 600/s, lag grows 350/s. 2: 300/s each, lag grows 100/s.</li><li>3 consumers: 200/s each, steady. After a crash: 300/s on survivors, lag grows 100/s.</li><li>6 consumers: 100/s each. After a crash: busiest 200/s, steady.</li><li>8 consumers: 2 always idle.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Lag starts from the newest offset in each partition. Model it: for each partition, return the highest sequence number and how many events it holds.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Kafka consumers set <code>group.id</code>; <code>kafka-consumer-groups --describe</code> shows assignments and lag. <b>Burrow</b>, Confluent Control Center and cloud metrics track lag. Kafka Streams, Flink and Spark Structured Streaming manage their own assignment. Kubernetes autoscalers such as <b>KEDA</b> scale consumers by lag.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>More consumers than partitions</b>, expecting more speed.</li><li><b>Sizing for the healthy case only.</b></li><li><b>Slow processing</b> that exceeds the poll interval, so the consumer is kicked out and a rebalance loop starts.</li><li><b>Alerting on message lag</b> only.</li><li><b>Sharing a group id</b> between unrelated applications.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Have at least as many partitions as the largest group you will ever need.</li><li>Size the group so it keeps up with one consumer down.</li><li>Use cooperative rebalancing and static membership.</li><li>Alert on lag in minutes.</li><li>Give each application its own group id.</li></ol>`
    }
  ],
  recap: [
    "Each partition is read by exactly one consumer in a group.",
    "A group cannot use more consumers than partitions.",
    "Lag = newest offset − committed offset.",
    "A failure triggers a rebalance; survivors take more partitions.",
    "Size for peak load with one consumer down."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "groups-size",
      title: "Consumers for one failure",
      instructions: "<p>12 partitions, 150 events/s each. A consumer handles 400/s. What is the smallest group that keeps up even with one consumer down? (Partitions are spread as evenly as possible.)</p>",
      unit: "consumers",
      answer: 7,
      range: [7, 7],
      steps: "Each consumer can own at most 2 partitions (300/s; 3 would be 450/s). 12 partitions need 6 live consumers. Plus one spare for the failure: 7.",
      hint: "First find how many partitions one consumer can own."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "groups-idle",
      title: "Adding consumers did nothing",
      instructions: "<p>A topic has 4 partitions. The team scales its group from 4 to 10 consumers, and lag does not change. Why?</p>",
      options: [
        { text: "Only 4 consumers can own partitions; 6 are idle", why: "Correct. Add partitions to scale further." },
        { text: "Kafka is broken", why: "It works as designed." },
        { text: "The consumers need more memory", why: "They have no partitions to read." }
      ],
      answer: 0,
      hint: "Count partitions."
    },
    {
      kind: "scenario",
      type: "order",
      id: "groups-rebalance",
      title: "What happens on a crash",
      instructions: "<p>Order the events.</p>",
      items: ["A consumer stops sending heartbeats", "The coordinator marks it dead", "Its partitions are reassigned to live consumers", "They resume from the last committed offsets"],
      hint: "Detection, then reassignment, then resume.",
      explain: "Heartbeat timeout → rebalance → resume from committed offsets."
    }
  ],
  quiz: [
    { q: "How many consumers in one group read a given partition?", options: ["All of them", "None", "Exactly one"], answer: 2, explain: "One owner per partition." },
    { q: "What is consumer lag?", options: ["Network latency", "Disk usage", "How far behind the newest offset a group is"], answer: 2, explain: "Newest − committed." },
    { q: "What triggers a rebalance?", options: ["A new message", "A consumer joining, leaving or failing", "A query"], answer: 1, explain: "Membership changes." },
    { q: "Two groups read the same topic. They:", options: ["Split the messages", "Block each other", "Each get every message, with separate offsets"], answer: 2, explain: "Groups are independent." },
    { q: "Why size for one consumer down?", options: ["Survivors take over its partitions after a crash", "Kafka requires it", "To save money"], answer: 0, explain: "The failure case is the real peak." },
    { q: "What does cooperative rebalancing improve?", options: ["Compression", "Encryption", "Only moving partitions that must move"], answer: 2, explain: "Less pause." }
  ],
  project: {
    id: "groups-project",
    title: "Capacity plan for a stream job",
    kind: "decision",
    instructions: "<p>A fraud-scoring job reads a payments topic: peak 3,000 events/s, a consumer scores 400/s, and the business allows at most 2 minutes of lag even during a failure. Plan partitions, group size, rebalancing and alerts.</p>",
    prompts: [
      { label: "Partitions and consumers, with the arithmetic.", rows: 4 },
      { label: "Rebalance settings and lag alerts.", rows: 3 }
    ],
    checklist: ["Partitions ≥ largest group.", "Group keeps up with one consumer down.", "Cooperative rebalancing and static membership.", "Lag alert in minutes, below the 2-minute limit."],
    model: "<p>3,000 ÷ 400 = 7.5, so 8 consumers at peak; 9 to survive one failure, 10 for headroom. Use 24 partitions so groups can grow and load spreads evenly (10 consumers own 2 or 3 each; check the busiest stays under 400/s: 3 × 125 = 375). Enable cooperative-sticky assignment and static membership. Alert at 1 minute of lag, page at 90 seconds; autoscale on lag with KEDA.</p>",
    hint: "Peak ÷ capacity, plus a spare, plus headroom.",
    stretch: ["What if scoring gets slower when a fraud model is updated?"]
  }
});
