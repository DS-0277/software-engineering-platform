// Data Engineering · Chapter 15 · Write skew and serializable isolation
window.LESSONS.push({
  id: "isolation",
  title: "Write skew and serializable isolation",
  summary: "The anomalies snapshot isolation still allows (lost updates, write skew), how serializable isolation detects them, and when to use explicit locks or constraints instead.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A hospital rule says at least one doctor must be on call. Two doctors, both on call, ask to go off at the same moment. Each request checks that two are on call, decides it is safe, and updates its own row. Both commit. Now nobody is on call. No row was written twice and no constraint fired, yet the rule broke. This is <b>write skew</b>, and snapshot isolation allows it.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Snapshot isolation prevents dirty and non-repeatable reads, and it stops two transactions writing the <i>same</i> row (the second fails or waits). It does not stop:</p><ul><li><b>Write skew</b>: two transactions read overlapping data, make decisions, and write <i>different</i> rows that together break a rule. Examples: on-call rotas, double-booking a room through two different booking rows, two withdrawals checking a combined limit.</li><li><b>Lost updates</b> under read committed, when the app reads, computes and writes back (lesson 5).</li></ul><p>Fixes:</p><ul><li><b>Serializable isolation</b>: the database guarantees the result matches some serial order, aborting transactions that would break it. The app must <b>retry</b> on serialization failures (SQLSTATE 40001).</li><li><b>Explicit locks</b>: <code>SELECT … FOR UPDATE</code> on the rows the decision depends on.</li><li><b>Constraints</b> where the rule fits one: unique indexes, exclusion constraints (no overlapping bookings).</li></ul><p>In the diorama, keep a doctor on call.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>PostgreSQL implements serializable as <b>Serializable Snapshot Isolation (SSI)</b>: transactions run on snapshots, while the database tracks read/write dependencies (predicate locks that never block). When it detects a dangerous pattern (two consecutive read-write conflicts that could form a cycle), it aborts one transaction. Overhead is modest; false positives cause extra retries.</p><p>Other implementations: strict two-phase locking (SQL Server and MySQL serializable take shared locks on everything read, so readers block writers), and distributed databases (CockroachDB defaults to serializable; Spanner offers external consistency).</p><p><code>FOR UPDATE</code> only locks rows that exist. If the rule depends on rows that might be <i>inserted</i> (no booking overlaps), locking existing rows is not enough: use a constraint, a lock on a parent row, or serializable isolation.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Read committed or repeatable read: both commit, 0 on call.</li><li>Serializable without retry: Bob gets an error page; 1 on call.</li><li>Serializable with retry: Bob's retry sees Alice off and is refused; 1 on call.</li><li>FOR UPDATE under read committed: Bob waits, re-checks, is refused; 1 on call.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Long-running transactions increase conflicts: find active sessions older than 5 minutes.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL <code>SERIALIZABLE</code> (SSI), <code>FOR UPDATE</code>, <code>FOR NO KEY UPDATE</code>, <code>FOR SHARE</code>, advisory locks, exclusion constraints. MySQL InnoDB: next-key and gap locks under REPEATABLE READ; SERIALIZABLE turns reads into locking reads. CockroachDB: serializable by default with automatic retries for single statements. ORMs: retry decorators for SQLSTATE 40001.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Check-then-act logic</b> without locks or serializable isolation.</li><li><b>Serializable without retries.</b></li><li><b>FOR UPDATE on rows when the risk is new rows.</b></li><li><b>Retrying only the failed statement</b> instead of the whole transaction.</li><li><b>Long serializable transactions</b> that conflict constantly.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Look for check-then-act rules spanning several rows.</li><li>Prefer constraints when the rule fits one.</li><li>Use serializable with automatic whole-transaction retries.</li><li>Otherwise lock the rows (or a parent row) the decision depends on.</li><li>Keep such transactions short.</li></ol>`
    }
  ],
  recap: [
    "Snapshot isolation still allows write skew.",
    "Write skew: decisions on shared reads, writes to different rows.",
    "Serializable aborts transactions that break serial order.",
    "Serializable needs whole-transaction retries.",
    "Locks or constraints are alternatives."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "isolation-retry",
      title: "Retry load",
      instructions: "<p>A service runs 2,000 serializable transactions a second; 3% fail with serialization errors and are retried once (retries succeed). How many transactions a second does the database execute in total?</p>",
      unit: "per second",
      answer: 2060,
      range: [2060, 2060],
      steps: "2,000 + 2,000 × 0.03 = 2,060.",
      hint: "Originals plus retries."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "isolation-fix",
      title: "Choose the protection",
      instructions: "<p>Pick the simplest correct protection.</p>",
      buckets: ["Constraint", "Lock or serializable"],
      items: [
        { text: "No two users may share an email address", bucket: "Constraint", why: "UNIQUE index." },
        { text: "Room bookings must not overlap in time", bucket: "Constraint", why: "Exclusion constraint." },
        { text: "At least one doctor must stay on call", bucket: "Lock or serializable", why: "Rule over several rows." },
        { text: "A customer's two accounts together may not go below zero", bucket: "Lock or serializable", why: "Combined condition." }
      ],
      hint: "Can one constraint express it?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "isolation-40001",
      title: "Handling 40001",
      instructions: "<p>A transaction fails with SQLSTATE 40001 (serialization failure). What should the application do?</p>",
      options: [
        { text: "Retry only the last statement", why: "Decisions were based on stale reads." },
        { text: "Show the error and give up", why: "Retries usually succeed." },
        { text: "Roll back and rerun the whole transaction, re-reading data", why: "Correct. A fresh attempt sees the new state." }
      ],
      answer: 2,
      hint: "The whole decision must be remade."
    }
  ],
  quiz: [
    { q: "Write skew happens when:", options: ["One row is written twice", "A crash happens", "Two transactions read shared data and write different rows that together break a rule"], answer: 2, explain: "Snapshot isolation allows it." },
    { q: "Serializable isolation guarantees:", options: ["Results equal some serial order", "No retries ever", "No locks"], answer: 0, explain: "May abort transactions." },
    { q: "PostgreSQL's serializable is implemented as:", options: ["Global locks", "Serializable Snapshot Isolation", "Read uncommitted"], answer: 1, explain: "SSI." },
    { q: "What must apps do with serializable?", options: ["Retry on serialization failures", "Disable indexes", "Avoid SELECT"], answer: 0, explain: "40001." },
    { q: "FOR UPDATE cannot protect against:", options: ["Updates to locked rows", "Deletes of locked rows", "Rows inserted later"], answer: 2, explain: "Phantoms." },
    { q: "Which prevents overlapping bookings declaratively?", options: ["A view", "An exclusion constraint", "A trigger-free cache"], answer: 1, explain: "GiST-based." }
  ],
  project: {
    id: "isolation-project",
    title: "Prevent overselling seats",
    kind: "decision",
    instructions: "<p>A ticketing app checks seat availability (SELECT … WHERE seat_id = ? AND NOT EXISTS booking) and then inserts a booking. Under load, the same seat is sometimes sold twice. Design a fix, and compare two approaches.</p>",
    prompts: [
      { label: "Why it happens.", rows: 2 },
      { label: "Two fixes compared (correctness, throughput, complexity).", rows: 5 }
    ],
    checklist: ["Check-then-insert race identified.", "Unique constraint on (event, seat).", "Serializable or locking alternative.", "Retry or error handling.", "Recommendation."],
    model: "<p>Two transactions both see no booking and both insert: a phantom/write-skew race. Fix A: UNIQUE (event_id, seat_id) on bookings; the second insert fails with a unique violation, which the app turns into 'seat taken'. Simple, fast, correct. Fix B: SERIALIZABLE transactions with retries; correct but more aborts under contention. Alternative: SELECT … FOR UPDATE on a seats row before inserting. Recommend A, plus a short hold table with expiry for seats in carts.</p>",
    hint: "Let the database enforce uniqueness.",
    stretch: ["How do you handle a hold that expires while the user pays?"]
  }
});
