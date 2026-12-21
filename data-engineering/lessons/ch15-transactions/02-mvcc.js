// Data Engineering · Chapter 15 · MVCC and isolation levels
window.LESSONS.push({
  id: "mvcc",
  title: "MVCC and isolation levels",
  summary: "How multi-version concurrency control lets readers and writers work without blocking each other, the standard isolation levels and the anomalies they allow, and the cost of old versions: vacuum and bloat.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A finance report reads thousands of accounts over ten minutes while payments keep arriving. If the report blocks payments, customers wait; if payments change rows mid-report, the report's totals mix two moments and do not add up. And a report left running overnight can make tables balloon to many times their size. Multi-version concurrency control solves the first two problems and causes the third.</p>`
    },
    {
      heading: "How it works",
      html: `<p>With <b>MVCC</b>, an update does not overwrite a row: it creates a new <b>version</b>. Each transaction reads from a <b>snapshot</b>: the versions committed before a certain moment. Readers never block writers and writers never block readers; only writers to the same row wait for each other.</p><p>The SQL standard defines isolation levels by the anomalies they allow:</p><ul><li><b>Read uncommitted</b>: may see uncommitted changes (<b>dirty reads</b>).</li><li><b>Read committed</b> (default in PostgreSQL, Oracle, SQL Server): each statement sees data committed before it started; re-reading a row may return a new value (<b>non-repeatable read</b>), and re-running a query may return new rows (<b>phantoms</b>).</li><li><b>Repeatable read</b> / <b>snapshot isolation</b> (MySQL InnoDB default): one snapshot for the whole transaction.</li><li><b>Serializable</b>: the result equals some one-at-a-time order (lesson 3).</li></ul><p>In the diorama, run a report while another transaction changes a balance.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>PostgreSQL stores versions in the table itself, each with <code>xmin</code> (creating transaction) and <code>xmax</code> (deleting or replacing one). Old versions become <b>dead</b> once no snapshot can see them, and <b>VACUUM</b> (run automatically by autovacuum) reclaims their space. InnoDB and Oracle keep the current row in place and old versions in <b>undo</b> logs.</p><p>Any long-running transaction, or an idle session left "idle in transaction", holds back the oldest visible snapshot: VACUUM cannot remove versions newer than it, so tables and indexes <b>bloat</b>, and in PostgreSQL transaction-ID wraparound risk grows. In InnoDB the undo history grows (history list length).</p><p>Snapshot isolation in practice: pg_dump and many CDC snapshots use a repeatable-read transaction so the export is consistent.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Read uncommitted (where supported) with T2 rolling back: T1 saw $250, a value that never existed.</li><li>Read committed: T1 sees $350, then $250 after T2 commits.</li><li>Repeatable read: $350 throughout.</li><li>A 6-hour report: 180 million dead versions kept instead of 0.4 million.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Count items with several versions, the way MVCC keeps versions until cleanup.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>SET TRANSACTION ISOLATION LEVEL</code>, autovacuum settings, <code>pg_stat_user_tables.n_dead_tup</code>, <code>idle_in_transaction_session_timeout</code>, <code>pg_stat_activity.backend_xmin</code>. MySQL InnoDB: REPEATABLE READ default, purge threads, history list length. SQL Server: locking read committed by default, optional READ_COMMITTED_SNAPSHOT and SNAPSHOT isolation (versions in tempdb). Oracle: undo-based read consistency.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Long reports on the primary</b> holding snapshots for hours.</li><li><b>Sessions left idle in transaction.</b></li><li><b>Assuming read committed gives consistent multi-query reports.</b></li><li><b>Using NOLOCK</b> (dirty reads) for speed in SQL Server.</li><li><b>Disabling or starving autovacuum.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use repeatable read for multi-statement reports and exports.</li><li>Keep transactions short; set idle-in-transaction timeouts.</li><li>Run long analytics on replicas or the warehouse.</li><li>Monitor dead tuples and the oldest snapshot.</li><li>Tune autovacuum for busy tables.</li></ol>`
    }
  ],
  recap: [
    "MVCC keeps several versions; readers use snapshots.",
    "Readers and writers do not block each other.",
    "Read committed: a new snapshot per statement.",
    "Repeatable read: one snapshot per transaction.",
    "Long transactions stop cleanup and cause bloat."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "mvcc-bloat",
      title: "Dead versions",
      instructions: "<p>A table receives 5,000 updates a second. A forgotten session stays idle in transaction for 8 hours. About how many million dead versions can VACUUM not remove?</p>",
      unit: "million",
      answer: 144,
      range: [144, 144],
      steps: "5,000 × 3,600 × 8 = 144,000,000.",
      hint: "Rate × seconds."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "mvcc-anomaly",
      title: "Name the anomaly",
      instructions: "<p>Match each description to its anomaly.</p>",
      buckets: ["Dirty read", "Non-repeatable read", "Phantom"],
      items: [
        { text: "Reading a change another transaction later rolls back", bucket: "Dirty read", why: "Uncommitted data." },
        { text: "The same row read twice gives two values", bucket: "Non-repeatable read", why: "Changed between reads." },
        { text: "COUNT(*) of open orders changes within one transaction", bucket: "Phantom", why: "New rows match." },
        { text: "A balance read mid-transaction that never committed", bucket: "Dirty read", why: "Uncommitted." }
      ],
      hint: "Uncommitted, changed row, or new rows?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "mvcc-export",
      title: "Consistent export",
      instructions: "<p>A nightly job exports 12 tables with separate queries. Totals across tables occasionally disagree. What fixes it?</p>",
      options: [
        { text: "Run them faster", why: "Still separate snapshots." },
        { text: "Use READ UNCOMMITTED", why: "Worse." },
        { text: "Run all 12 queries in one REPEATABLE READ transaction", why: "Correct. One snapshot for the export." }
      ],
      answer: 2,
      hint: "One snapshot for all queries."
    }
  ],
  quiz: [
    { q: "With MVCC, an UPDATE:", options: ["Creates a new row version", "Overwrites in place for readers", "Blocks all readers"], answer: 0, explain: "Old version kept for snapshots." },
    { q: "PostgreSQL's default isolation level is:", options: ["Read committed", "Serializable", "Read uncommitted"], answer: 0, explain: "Per-statement snapshot." },
    { q: "Repeatable read prevents:", options: ["Non-repeatable reads", "Deadlocks", "Constraint errors"], answer: 0, explain: "One snapshot." },
    { q: "What removes dead versions in PostgreSQL?", options: ["VACUUM", "ANALYZE", "REINDEX only"], answer: 0, explain: "Autovacuum." },
    { q: "What blocks VACUUM from cleaning?", options: ["A long-running or idle-in-transaction session", "Indexes", "Small tables"], answer: 0, explain: "Old snapshot." },
    { q: "InnoDB keeps old versions in:", options: ["Undo logs", "The binlog", "Temp tables"], answer: 0, explain: "Purged later." }
  ],
  project: {
    id: "mvcc-project",
    title: "Stop table bloat",
    kind: "decision",
    instructions: "<p>A PostgreSQL orders table has grown from 40 GB to 300 GB in a month with the same row count. Queries slowed. Analysts connect with BI tools that sometimes leave sessions idle in transaction. Diagnose and fix.</p>",
    prompts: [
      { label: "Diagnosis: what to check and what you expect to find.", rows: 4 },
      { label: "Immediate fix and prevention.", rows: 4 }
    ],
    checklist: ["Check pg_stat_activity for old xmin / idle in transaction.", "Check n_dead_tup and autovacuum activity.", "Terminate offenders.", "Reclaim space safely.", "Timeouts and replicas to prevent."],
    model: "<p>Check pg_stat_activity for sessions with old backend_xmin or state 'idle in transaction'; check pg_stat_user_tables n_dead_tup and last_autovacuum. Expected: BI sessions holding snapshots for days. Fix: terminate them, let VACUUM run, then reclaim space with pg_repack (online) rather than VACUUM FULL (locks). Prevent: idle_in_transaction_session_timeout = 5min and statement_timeout for the BI role, point BI tools at a replica or the warehouse, tune autovacuum scale factors for the orders table, alert on oldest xmin age.</p>",
    hint: "Who holds the oldest snapshot?",
    stretch: ["What is transaction ID wraparound and why does it matter?"]
  }
});
