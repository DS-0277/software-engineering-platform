// Data Engineering · Chapter 6 · State and delivery guarantees
window.LESSONS.push({
  id: "state",
  title: "State, checkpoints and delivery guarantees",
  summary: "What at-most-once, at-least-once and exactly-once really mean: offset commits, checkpoints, state stores, idempotent sinks and transactions.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A streaming job adds up payments into a revenue total. After a crash and restart, the total is a few hundred dollars too high. Another team's job, after a similar crash, is too low. Neither job has a bug in its arithmetic. The difference is <b>when</b> each one recorded how far it had read, compared with when it did the work.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A consumer does two things for each message: it <b>processes</b> it (updates state, writes output) and it <b>commits</b> its offset (records progress). A crash between the two decides the guarantee:</p><ul><li><b>At most once</b>: commit, then process. A crash after the commit skips messages. Fast, lossy.</li><li><b>At least once</b>: process, then commit. A crash before the commit re-reads messages, so some are processed twice. No loss; possible duplicates.</li><li><b>Exactly once</b> (effectively once): output and offset are committed atomically, or the sink makes duplicates harmless.</li></ul><p>Two ways reach exactly-once results in practice: <b>transactions</b> (Kafka transactions, Flink two-phase commit sinks) and <b>idempotent sinks</b> (upsert by a unique event id, so a repeat changes nothing).</p><p>In the diorama, a consumer crashes mid-batch. Choose when it commits and whether the sink is idempotent.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Stateful jobs (counts, windows, joins) keep <b>state</b> in a local store (RocksDB in Flink and Kafka Streams). To recover, the state must match the offsets. Flink takes periodic <b>checkpoints</b>: a consistent snapshot of all operator state together with source offsets, written to durable storage. After a crash, every operator rewinds to the last checkpoint and the sources replay from the matching offsets. Internally this is exactly-once; the output still needs a transactional or idempotent sink.</p><p>Kafka Streams keeps state in local stores backed by <b>changelog topics</b>, and with <code>processing.guarantee=exactly_once_v2</code> commits state changes, output and offsets in one Kafka transaction.</p><p>Exactly-once has costs: higher latency (output becomes visible at checkpoint or commit time) and more coordination.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Six payments ($12.00, $8.00, $4.50, $21.00, $6.50, $3.00; total $55.00), commit every 2 messages, crash during payment 4.</p><ul><li>At most once: offset 4 was committed before payments 3 and 4 were done; payment 3 had been counted, payment 4 is lost. Total $34.00.</li><li>At least once: restart from offset 2; payment 3 is counted twice. Total $59.50.</li><li>At least once + idempotent sink: the repeat of payment 3 is ignored. $55.00.</li><li>Transactional: the aborted batch is undone and replayed. $55.00.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>An idempotent sink must recognise repeats. Find event ids that were delivered more than once.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Kafka</b>: idempotent producers, transactions, <code>isolation.level=read_committed</code>. <b>Flink</b>: checkpoints, savepoints, two-phase-commit sinks. <b>Spark Structured Streaming</b>: checkpoint locations plus idempotent or transactional sinks (Delta Lake). Databases: <code>INSERT ... ON CONFLICT DO NOTHING</code> or <code>MERGE</code> on an event id.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Auto-commit</b> on a timer, unrelated to processing.</li><li><b>Believing "exactly once"</b> covers external side effects like emails or API calls.</li><li><b>Sinks without a unique event id.</b></li><li><b>No checkpoints</b> for stateful jobs.</li><li><b>Changing job code</b> in a way that cannot restore old state.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Default to at-least-once plus idempotent sinks.</li><li>Give every event a unique id at the source.</li><li>Commit offsets only after output is durable.</li><li>Checkpoint stateful jobs, and use savepoints for upgrades.</li><li>Make external side effects idempotent too (idempotency keys).</li></ol>`
    }
  ],
  recap: [
    "Commit before processing: at most once, may lose data.",
    "Commit after processing: at least once, may duplicate.",
    "Exactly once needs atomic commits or idempotent sinks.",
    "Checkpoints snapshot state and offsets together.",
    "Unique event ids make duplicates harmless."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "state-replay",
      title: "Messages replayed",
      instructions: "<p>A job commits offsets every 30 seconds and processes 2,000 messages a second. It crashes just before a commit. About how many messages are processed again after the restart?</p>",
      unit: "messages",
      answer: 60000,
      range: [59000, 61000],
      steps: "Up to 30 s of uncommitted work: 30 × 2,000 = 60,000.",
      hint: "Everything since the last commit is replayed."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "state-guarantee",
      title: "Which guarantee?",
      instructions: "<p>Sort each setup by the guarantee it gives.</p>",
      buckets: ["At most once", "At least once", "Exactly once (effective)"],
      items: [
        { text: "Commit offsets, then process", bucket: "At most once", why: "A crash after the commit skips work." },
        { text: "Process, then commit, appending to a table", bucket: "At least once", why: "Replays append duplicates." },
        { text: "Process, then commit, upserting by event id", bucket: "Exactly once (effective)", why: "Replays change nothing." },
        { text: "Output and offsets in one Kafka transaction", bucket: "Exactly once (effective)", why: "All or nothing." }
      ],
      hint: "What happens to the batch in flight during a crash?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "state-email",
      title: "Exactly-once emails?",
      instructions: "<p>A Flink job with exactly-once checkpoints sends a welcome email for each sign-up. After a restart, some users get two emails. Why?</p>",
      options: [
        { text: "Flink has a bug", why: "It is the expected behaviour." },
        { text: "Checkpoints were too frequent", why: "Frequency changes how many, not whether." },
        { text: "Exactly-once covers Flink's state and transactional sinks, not external side effects; use an idempotency key at the email service", why: "Correct. The email was sent, then the job rewound." }
      ],
      answer: 2,
      hint: "Can an email be rolled back?"
    }
  ],
  quiz: [
    { q: "Committing the offset before processing gives:", options: ["At least once", "Exactly once", "At most once"], answer: 2, explain: "A crash loses the batch." },
    { q: "Processing before committing gives:", options: ["At least once", "At most once", "No guarantee"], answer: 0, explain: "A crash replays the batch." },
    { q: "What makes duplicates harmless?", options: ["An idempotent sink keyed by event id", "Faster consumers", "More partitions"], answer: 0, explain: "Repeats change nothing." },
    { q: "What does a Flink checkpoint contain?", options: ["Only logs", "The source code", "Operator state and matching source offsets"], answer: 2, explain: "A consistent snapshot." },
    { q: "Does exactly-once cover sending emails?", options: ["Yes, always", "Only on weekends", "No, external side effects need their own idempotency"], answer: 2, explain: "They cannot be rolled back." },
    { q: "A cost of exactly-once transactions is:", options: ["Data loss", "Higher latency until commit", "No state"], answer: 1, explain: "Output appears at commit." }
  ],
  project: {
    id: "state-project",
    title: "Choose guarantees for three streams",
    kind: "decision",
    instructions: "<p>Three streaming jobs: (1) page-view counts for a dashboard; (2) payment events into a ledger table; (3) sending push notifications for shipped orders. Choose a guarantee and design for each.</p>",
    prompts: [
      { label: "Guarantee and commit design per job.", rows: 4 },
      { label: "How each job behaves after a crash.", rows: 3 }
    ],
    checklist: ["Matched the guarantee to the cost of errors.", "Ledger is exactly-once in effect.", "Notifications use an idempotency key.", "Explained crash behaviour."],
    model: "<p>(1) At-least-once with approximate counts is fine; a few repeated views after a crash do not matter. (2) At-least-once delivery plus MERGE on payment_id into the ledger (or Kafka transactions to a transactional sink): a crash replays but never double-books. (3) At-least-once, with the notification service called using the order id as an idempotency key and a sent-notifications table, so a replay sends nothing twice.</p>",
    hint: "How bad is a duplicate, and how bad is a loss?",
    stretch: ["How would you test these guarantees by killing jobs on purpose?"]
  }
});
