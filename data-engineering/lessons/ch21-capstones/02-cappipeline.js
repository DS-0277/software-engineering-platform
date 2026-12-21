// Data Engineering · Chapter 21 · Capstone 2: repair an event pipeline
window.LESSONS.push({
  id: "cappipeline",
  title: "Capstone: repair a failing event pipeline",
  summary: "Diagnose a production clickstream pipeline from symptoms to causes: duplicates, late events, schema breaks and small files, then fix each with the right guarantee and prove the fix.",
  sections: [
    {
      heading: "The problem",
      html: `<p>You inherit a clickstream pipeline: mobile and web apps send events to Kafka, a stream processor aggregates them, and results land in the lake for dashboards. Four complaints arrive in the same week: revenue is a few per cent too high, mobile purchases are missing from hourly totals, the pipeline crashed at 02:00 after an app release, and lake queries get slower every week. This capstone is about debugging systematically.</p>`
    },
    {
      heading: "How it works",
      html: `<p>For each symptom, form a hypothesis, find evidence, then fix the guarantee that is missing:</p><ul><li><b>Too-high totals</b> after restarts → at-least-once delivery with a non-idempotent sink. Evidence: duplicate event_ids. Fix: idempotent writes (upsert/MERGE by event_id) or transactional exactly-once (chapter 6).</li><li><b>Missing late events</b> → processing-time windows or no allowed lateness. Evidence: event_time far earlier than arrival for mobile. Fix: event-time windows, watermarks and allowed lateness (chapter 6).</li><li><b>Crash on new field</b> → no schema contract. Fix: schema registry with compatibility rules (chapter 2).</li><li><b>Slower queries</b> → many small files. Fix: table format with compaction (chapter 7).</li></ul><p>In the diorama, fix all four.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Debugging tools: consumer lag and rebalance logs in Kafka, processor checkpoints and restart history, SQL over the lake (count duplicates by event_id, distribution of arrival − event time per platform), file counts and sizes from table metadata.</p><p>Prove each fix: write a test that reproduces the bug (replay a batch twice; send an event two hours late; publish a new schema version in CI), then show the metric recovering in production. Backfill affected history: recompute windows for the period with duplicates or dropped late events, which is easy if raw events were kept (chapter 3).</p><p>Then prevent recurrence: monitors on duplicate rate, late-event drop counts, schema compatibility failures and average file size (chapter 20).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Idempotent sink: duplicates gone.</li><li>Event-time windows with 30 minutes allowed lateness: mobile purchases counted.</li><li>Schema registry: new optional field accepted.</li><li>Compaction: small files merged; queries fast again.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Deduplicate events and flag late arrivals.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Kafka with Schema Registry, Flink or Spark Structured Streaming (watermarks, checkpoints), Kafka Streams, Iceberg/Delta/Hudi with compaction and MERGE, Debezium, Burrow or Kafka lag exporters, Grafana dashboards.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Fixing symptoms</b> (subtracting 3%) instead of causes.</li><li><b>Processing-time windows</b> for business metrics.</li><li><b>No raw event retention</b>, making backfills impossible.</li><li><b>Unversioned schemas.</b></li><li><b>No regression tests</b> after a fix.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Go from symptom to evidence to cause.</li><li>Make sinks idempotent.</li><li>Use event time with explicit lateness.</li><li>Enforce schemas in a registry.</li><li>Compact files and monitor the fixes.</li></ol>`
    }
  ],
  recap: [
    "Duplicates point to non-idempotent sinks.",
    "Missing late data points to processing-time windows.",
    "Schema crashes point to missing contracts.",
    "Slow lake queries point to small files.",
    "Prove fixes with tests and monitors, then backfill."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "cappipeline-files",
      title: "Small files",
      instructions: "<p>A processor writes one file per partition every 30 seconds, for 24 hourly partitions active at once. How many files per day?</p>",
      unit: "files",
      answer: 69120,
      range: [69000, 69200],
      steps: "2 per minute × 1,440 minutes × 24 partitions = 69,120 files a day.",
      hint: "Writes per day × partitions."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "cappipeline-cause",
      title: "Symptom to cause",
      instructions: "<p>Match each symptom to its most likely cause.</p>",
      buckets: ["Non-idempotent sink", "Processing-time windows", "No schema contract", "Small files"],
      items: [
        { text: "Counts jump after every deployment restart", bucket: "Non-idempotent sink", why: "Replays." },
        { text: "Hourly totals change depending on network delays", bucket: "Processing-time windows", why: "Arrival time." },
        { text: "Deserialization error after an app update", bucket: "No schema contract", why: "Unexpected change." },
        { text: "Query planning takes longer than reading data", bucket: "Small files", why: "Metadata overhead." }
      ],
      hint: "What changes the numbers or speed?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "cappipeline-backfill",
      title: "Repairing history",
      instructions: "<p>Duplicates inflated two weeks of hourly revenue. What is the best repair?</p>",
      options: [
        { text: "Recompute the affected windows from retained raw events with the fixed logic", why: "Correct." },
        { text: "Subtract 3% from those weeks", why: "Guesswork." },
        { text: "Leave history as is", why: "Reports stay wrong." }
      ],
      answer: 0,
      hint: "Replay from raw."
    }
  ],
  quiz: [
    { q: "Duplicates after restarts suggest:", options: ["Small files", "Bad indexes", "At-least-once delivery with a non-idempotent sink"], answer: 2, explain: "Make writes idempotent." },
    { q: "Late mobile events are best handled with:", options: ["Bigger brokers", "More partitions", "Event-time windows and allowed lateness"], answer: 2, explain: "Chapter 6." },
    { q: "A schema registry prevents:", options: ["Duplicates", "Late data", "Incompatible schema changes"], answer: 2, explain: "Compatibility checks." },
    { q: "Compaction fixes:", options: ["Too many small files", "Wrong totals", "Late events"], answer: 0, explain: "Merges files." },
    { q: "Why keep raw events?", options: ["To backfill after fixes", "To save money", "It is required by Kafka"], answer: 0, explain: "Replay." },
    { q: "A good proof that a bug is fixed:", options: ["Nobody complained today", "The job is green", "A test that reproduces it now passes"], answer: 2, explain: "Regression tests." }
  ],
  project: {
    id: "cappipeline-project",
    title: "Incident report and repair plan",
    kind: "decision",
    instructions: "<p>Write the repair plan for the four problems: evidence for each cause, the fix, how you test it, how you backfill, and what monitors prevent a repeat. You have 3 weeks and one other engineer.</p>",
    prompts: [
      { label: "Per problem: evidence, fix, test.", rows: 6 },
      { label: "Backfill, monitoring and order of work.", rows: 4 }
    ],
    checklist: ["Evidence queries per symptom.", "Fixes mapped to guarantees.", "Regression tests.", "Backfill from raw.", "Monitors for each failure mode."],
    model: "<p>Week 1: duplicates (evidence: COUNT(*) − COUNT(DISTINCT event_id) by hour; fix MERGE by event_id; test: replay a batch twice) and schema registry (evidence: crash log; fix: Avro with BACKWARD compatibility in CI). Week 2: late events (evidence: arrival − event_time p99 for iOS = 45 min; fix: event-time windows, watermark 10 min, allowed lateness 60 min; test: injected late events). Week 3: Iceberg compaction (evidence: 70k files/day, avg 2 MB; fix: hourly rewrite to 512 MB) and backfill two weeks from raw. Monitors: duplicate rate, late-dropped counter, schema check failures, avg file size, consumer lag.</p>",
    hint: "Evidence before fixes; correctness before speed.",
    stretch: ["How would you communicate the corrected numbers to finance?"]
  }
});
