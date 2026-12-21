// Data Engineering · Chapter 22 · The data system design interview
window.LESSONS.push({
  id: "intdesign",
  title: "The data system design interview",
  summary: "Approach data system design rounds with a repeatable method: requirements, back-of-the-envelope estimates, high-level architecture, deep dives into storage, processing and failure modes, and trade-offs.",
  sections: [
    {
      heading: "The problem",
      html: `<p>"Design a pipeline for clickstream analytics at 2 billion events a day." This open-ended round decides senior offers. Strong candidates are not the ones who name the most tools: they size the problem, choose a design that fits the numbers, and explain what happens when parts fail. Weak answers jump straight to a diagram of logos.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A method for 45–60 minutes:</p><ol><li><b>Requirements</b>: functional (what questions, which consumers) and non-functional (freshness, retention, accuracy, availability, cost).</li><li><b>Estimates</b>: events per second (average and peak), bytes per event, daily and total storage, query volume.</li><li><b>High-level design</b>: sources → ingestion → processing → storage → serving, with data formats and contracts.</li><li><b>Deep dives</b>: the parts the interviewer probes: partitioning keys, exactly-once, late data, schema evolution, backfills, data quality.</li><li><b>Failures and operations</b>: what breaks, how you detect and recover, monitoring and SLOs.</li><li><b>Trade-offs and evolution</b>: cost, simplicity, what you would do with more time.</li></ol><p>In the diorama, design clickstream analytics.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Useful numbers: a day has 86,400 seconds (≈ 10⁵), so 1 billion events a day ≈ 11,600 per second; peaks are often 2–5× average. A Kafka partition handles roughly 1–10 MB/s; columnar compression often gives 5–10×.</p><p>Patterns to have ready from this course: CDC (chapter 2), lambda/kappa and streaming joins (chapter 6), lakehouse medallion layout and table formats (chapter 7), dimensional models (chapter 9), choosing databases (chapter 11), OLAP stores for low-latency dashboards (chapter 12), partitioning and sharding (chapters 17 and 19), quality, lineage and SLOs (chapters 4 and 20).</p><p>Common prompts: clickstream analytics; a ride-hailing real-time pricing feature pipeline; CDC replication from 200 microservice databases to a lakehouse; a metrics platform for 10,000 dashboards; deduplicating IoT sensor data; GDPR deletion across a platform.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No estimates, PostgreSQL ingestion, nightly batch, no trade-offs: no hire.</li><li>Estimates (≈ 23k/s, 2 TB/day), Kafka, streaming aggregates to an OLAP store plus a lakehouse for history, with failure modes discussed: strong hire.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Size a problem from sample data: counts, duplicates and delays.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Reference architectures from cloud providers (AWS, Google Cloud, Azure), engineering blogs (Uber, Netflix, Airbnb, LinkedIn), "Designing Data-Intensive Applications" by Martin Kleppmann, and mock design sessions with peers using a shared whiteboard.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Skipping requirements and numbers.</b></li><li><b>Tool-name lists</b> without reasons.</li><li><b>Ignoring failure modes</b> and backfills.</li><li><b>One design for all freshness needs.</b></li><li><b>Running out of time</b> before deep dives.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write requirements and estimates on the board first.</li><li>Draw a simple end-to-end design before details.</li><li>Justify each component by a requirement.</li><li>Cover failures, data quality and backfills.</li><li>Manage time and invite the interviewer's direction.</li></ol>`
    }
  ],
  recap: [
    "Requirements and estimates come first.",
    "Design end to end, then deep-dive.",
    "Justify components with requirements and numbers.",
    "Discuss failures, quality and backfills.",
    "Trade-offs show seniority."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "intdesign-rate",
      title: "Events per second",
      instructions: "<p>2 billion events a day arrive with a peak 3× the average. What is the peak rate in thousands of events per second?</p>",
      unit: "thousand/s",
      answer: 69.4,
      range: [68, 71],
      steps: "2,000,000,000 ÷ 86,400 ≈ 23,150/s average × 3 ≈ 69,400/s.",
      hint: "Daily ÷ 86,400 × peak factor."
    },
    {
      kind: "scenario",
      type: "order",
      id: "intdesign-flow",
      title: "Interview flow",
      instructions: "<p>Order the parts of a design answer.</p>",
      items: ["Clarify functional and non-functional requirements", "Do back-of-the-envelope estimates", "Draw the high-level architecture", "Deep-dive into the hardest components", "Discuss failures, monitoring and trade-offs"],
      hint: "Why, how much, what, how, what if.",
      explain: "Each stage uses the previous one's output."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "intdesign-store",
      title: "Pick the store",
      instructions: "<p>Choose where each need is served.</p>",
      buckets: ["Real-time OLAP store", "Lakehouse", "Key-value store"],
      items: [
        { text: "Dashboards over the last hour, refreshed every minute", bucket: "Real-time OLAP store", why: "Low-latency aggregates." },
        { text: "Two years of raw events for analysts and ML", bucket: "Lakehouse", why: "Cheap, open, scalable." },
        { text: "Current session features looked up per request in 5 ms", bucket: "Key-value store", why: "Point lookups." },
        { text: "Backfilling a new metric over last year", bucket: "Lakehouse", why: "Replay history." }
      ],
      hint: "Latency and access pattern."
    }
  ],
  quiz: [
    { q: "What comes first in a design round?", options: ["Choosing Kafka", "Drawing logos", "Requirements and estimates"], answer: 2, explain: "Size first." },
    { q: "1 billion events a day is about:", options: ["1,000 per second", "1 million per second", "11,600 per second"], answer: 2, explain: "÷ 86,400." },
    { q: "Why discuss failure modes?", options: ["To fill time", "Interviewers ignore them", "Real systems fail; recovery is part of the design"], answer: 2, explain: "Operations." },
    { q: "Dashboards within 5 minutes suggest:", options: ["Nightly batch only", "Weekly exports", "Streaming aggregation"], answer: 2, explain: "Freshness." },
    { q: "A good reason to pick a component:", options: ["It meets a stated requirement", "It is popular", "It is new"], answer: 0, explain: "Justify." },
    { q: "Backfills are easiest when:", options: ["Raw data is kept and replayable", "Only aggregates are stored", "Data is deleted daily"], answer: 0, explain: "Bronze." }
  ],
  project: {
    id: "intdesign-project",
    title: "Practice: CDC from 200 microservices",
    kind: "decision",
    instructions: "<p>Answer as in an interview: \"Design a system that replicates data from 200 microservice PostgreSQL databases into a lakehouse within 10 minutes, handles schema changes safely, and supports GDPR deletion.\"</p>",
    prompts: [
      { label: "Requirements, estimates and architecture.", rows: 6 },
      { label: "Deep dives: schema changes, ordering, deletion, failures.", rows: 6 }
    ],
    checklist: ["Estimates of change volume.", "Debezium + Kafka + table format.", "Schema registry and evolution.", "Per-key ordering and idempotent MERGE.", "Deletion and failure handling."],
    model: "<p>Requirements: 10-min freshness, all tables, history, safe evolution, erasure. Estimates: e.g. 200 DBs × 500 changes/s peak = 100k/s, ~1 KB → 100 MB/s; Kafka with ~100 partitions. Architecture: Debezium per DB (logical slots) → Kafka (topic per table, key = primary key) → Flink/Spark writes bronze change logs and MERGEs into silver Iceberg tables every few minutes. Schema: Avro + registry with backward compatibility; contract checks in service CI. Ordering: per-key via partitioning; idempotent MERGE by key + LSN. Deletion: identity vault and crypto-shredding; tombstones propagate deletes; snapshot expiry. Failures: slot monitoring (WAL retention), consumer lag alerts, replay from Kafka/bronze, snapshot-based re-sync of a table.</p>",
    hint: "Size, pipe, evolve, order, delete, recover.",
    stretch: ["How do you onboard the 201st service automatically?"]
  }
});
