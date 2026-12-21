// Data Engineering · Chapter 15 · Locks and deadlocks
window.LESSONS.push({
  id: "locks",
  title: "Locks and deadlocks",
  summary: "Row, table and advisory locks, lock modes and waits, how deadlocks form and are detected, lock ordering, timeouts, and the schema changes that lock whole tables.",
  sections: [
    {
      heading: "The problem",
      html: `<p>At peak, a few transfers fail with "deadlock detected", and every few weeks the whole site stalls for minutes because someone added a column to a busy table. Both come from locks: the mechanism that stops concurrent writers corrupting each other's work, and that can also make them wait for each other forever, or wait behind one slow operation.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Even with MVCC, writers take <b>locks</b>:</p><ul><li><b>Row locks</b>: an UPDATE or DELETE locks the rows it changes until the transaction ends; <code>SELECT … FOR UPDATE</code> locks rows explicitly. Other writers to those rows wait.</li><li><b>Table locks</b> in modes: ordinary reads and writes take weak modes that do not conflict; schema changes (ALTER TABLE, some index builds) take strong modes that block everything.</li><li><b>Advisory locks</b>: application-defined locks on numbers, e.g. "only one job processes tenant 42".</li></ul><p>A <b>deadlock</b> is a cycle of waits: T1 holds A and wants B while T2 holds B and wants A. The database's detector finds the cycle (in PostgreSQL after <code>deadlock_timeout</code>, 1 s by default) and aborts one transaction.</p><p>In the diorama, run two opposite transfers at once.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Prevention: acquire locks in a <b>consistent order</b> (e.g. by account id), keep transactions short, and lock everything needed up front. Recovery: retry the aborted transaction.</p><p><b>Lock queues</b>: in PostgreSQL, an ALTER TABLE waiting for an access-exclusive lock blocks every later query on that table, even simple SELECTs, until it gets the lock. A long-running query ahead of it therefore stalls the whole table. Use <code>lock_timeout</code> on migrations so they give up and retry instead of blocking traffic (chapter 16).</p><p>Diagnose with <code>pg_locks</code> joined to <code>pg_stat_activity</code>, <code>pg_blocking_pids()</code>, and <code>log_lock_waits</code>. InnoDB: <code>SHOW ENGINE INNODB STATUS</code> shows the latest deadlock; <code>performance_schema.data_locks</code>.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Opposite order, no retry: deadlock after 1 s; 1 of 2 transfers completes.</li><li>With retry: both complete, but with a 1 s stall.</li><li>Locking in id order: T2 waits a few milliseconds behind T1; both complete in 6 ms.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find deadlock pairs in a waits-for table.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>pg_locks</code>, <code>pg_blocking_pids()</code>, <code>deadlock_timeout</code>, <code>lock_timeout</code>, <code>log_lock_waits</code>, <code>pg_advisory_lock</code>, <code>FOR UPDATE SKIP LOCKED</code> for job queues. MySQL: <code>innodb_lock_wait_timeout</code>, <code>innodb_print_all_deadlocks</code>. SQL Server: deadlock graphs in Extended Events.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Locking rows in different orders</b> in different code paths.</li><li><b>Long transactions</b> holding locks while doing other work.</li><li><b>Schema changes without lock_timeout</b> on busy tables.</li><li><b>No retry</b> for deadlock victims.</li><li><b>Job queues without SKIP LOCKED</b>, so workers block each other.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Lock in a consistent order.</li><li>Keep transactions short.</li><li>Retry deadlock victims.</li><li>Set lock_timeout for migrations and statement_timeout for apps.</li><li>Log lock waits and investigate patterns.</li></ol>`
    }
  ],
  recap: [
    "Writers lock rows until commit.",
    "Schema changes take strong table locks.",
    "A deadlock is a cycle of waits; one transaction is aborted.",
    "Consistent lock order prevents deadlocks.",
    "Waiting DDL blocks every later query in the queue."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "locks-queue",
      title: "Blocked queries",
      instructions: "<p>A report holds a lock on a table for 90 seconds. An ALTER TABLE queues behind it, and 400 queries a second arrive for the table and queue behind the ALTER. How many queries are waiting when the report finishes?</p>",
      unit: "queries",
      answer: 36000,
      range: [36000, 36000],
      steps: "400 × 90 = 36,000 queries piled up (connection limits usually fail much sooner).",
      hint: "Arrival rate × time."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "locks-queue2",
      title: "Job queue workers",
      instructions: "<p>Ten workers each run <code>SELECT … FROM jobs WHERE status = 'new' LIMIT 1 FOR UPDATE</code>. They spend most time waiting. What fixes it?</p>",
      options: [
        { text: "Use LIMIT 10", why: "They still block on the same rows." },
        { text: "Remove FOR UPDATE", why: "Two workers would run the same job." },
        { text: "Add SKIP LOCKED so each worker takes a different unlocked job", why: "Correct." }
      ],
      answer: 2,
      hint: "Skip rows another worker holds."
    },
    {
      kind: "scenario",
      type: "order",
      id: "locks-migrate",
      title: "Safe column addition",
      instructions: "<p>Order the steps for adding a column to a busy table.</p>",
      items: ["SET lock_timeout = '2s'", "ALTER TABLE orders ADD COLUMN note text", "If it times out, wait and retry", "Backfill values in small batches separately"],
      hint: "Fail fast, retry, then backfill.",
      explain: "The ALTER never blocks traffic for long, and the backfill avoids one huge transaction."
    }
  ],
  quiz: [
    { q: "What does an UPDATE lock?", options: ["The whole database", "Nothing under MVCC", "The rows it changes, until commit"], answer: 2, explain: "Row locks." },
    { q: "A deadlock is:", options: ["A slow query", "A cycle of transactions waiting for each other", "A crash"], answer: 1, explain: "Detector aborts one." },
    { q: "The simplest deadlock prevention is:", options: ["Locking in a consistent order", "More indexes", "Bigger servers"], answer: 0, explain: "No cycles." },
    { q: "Why use lock_timeout on migrations?", options: ["To speed up ALTER", "So a waiting ALTER does not block all traffic", "To skip constraints"], answer: 1, explain: "Lock queue." },
    { q: "SKIP LOCKED is useful for:", options: ["Backups", "Indexes", "Job queues"], answer: 2, explain: "Workers take different rows." },
    { q: "What are advisory locks?", options: ["Locks advised by the optimizer", "Application-defined locks", "Row versions"], answer: 1, explain: "pg_advisory_lock." }
  ],
  project: {
    id: "locks-project",
    title: "Investigate a lock incident",
    kind: "decision",
    instructions: "<p>At 14:02 the site stalled for 4 minutes. Logs show: a nightly-style report started at 13:55 on orders; a deploy ran ALTER TABLE orders ADD COLUMN at 14:02; connections maxed out; the report ended at 14:06. Write the incident analysis and prevention plan.</p>",
    prompts: [
      { label: "Timeline and root cause.", rows: 4 },
      { label: "Prevention: settings, process, monitoring.", rows: 4 }
    ],
    checklist: ["Lock queue explained.", "Report holding a conflicting lock.", "lock_timeout on migrations.", "Reports moved off primary or statement_timeout.", "Alerting on lock waits."],
    model: "<p>The report held an ACCESS SHARE lock on orders. The ALTER needed ACCESS EXCLUSIVE and queued behind it; every new query on orders queued behind the ALTER, exhausting connections until the report finished at 14:06. Prevention: migrations run with lock_timeout = 2s and retries; reports move to a replica or warehouse, with statement_timeout for any analytics role on the primary; log_lock_waits on, alert when lock waits exceed 5 s; deploy checks for long-running queries before DDL.</p>",
    hint: "Who waited for whom?",
    stretch: ["Which ALTER TABLE operations are instant in PostgreSQL?"]
  }
});
