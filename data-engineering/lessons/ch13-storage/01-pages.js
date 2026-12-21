// Data Engineering · Chapter 13 · Pages, heaps and the write-ahead log
window.LESSONS.push({
  id: "pages",
  title: "Pages, heaps and the write-ahead log",
  summary: "How a database lays rows out in fixed-size pages, why every change is logged before pages are written, and how checkpoints, recovery and commit settings trade speed for durability.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A server loses power during a busy minute. When it restarts, the database must answer two questions: which transactions had committed, and are the data files consistent? Without a design for this, a half-written page can corrupt a table, and a payment the customer saw confirmed can vanish. Every serious database answers both with the same idea: write a log first.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Data files are divided into fixed-size <b>pages</b> (8 KB in PostgreSQL, 16 KB in InnoDB). A table's rows live in pages; in PostgreSQL the table is a <b>heap</b> (rows in no particular order), while InnoDB stores rows inside the primary-key B-tree (a <b>clustered index</b>). Each page has a header, an array of item pointers and the row data, and rows are addressed by (page, slot).</p><p>Pages are read into memory (the buffer pool, lesson 5), changed there, and written back later. To make commits durable without writing every changed page immediately, the database uses a <b>write-ahead log (WAL)</b>:</p><ol><li>Describe the change in a log record and append it to the WAL.</li><li>On commit, flush (fsync) the WAL up to that record.</li><li>Acknowledge the commit.</li><li>Write the changed data pages later, in the background.</li></ol><p>The log is sequential and small; data page writes are random and large. In the diorama, commit five payments and cut the power.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Checkpoints</b> periodically write all dirty pages and note the log position; after a crash, <b>recovery</b> replays the WAL from the last checkpoint (REDO), and changes of uncommitted transactions are ignored or undone. Longer checkpoint intervals mean less write I/O but longer recovery.</p><p><b>Torn pages</b>: disks write 4 KB (or 512 bytes) atomically, but a page is 8 or 16 KB. PostgreSQL writes a full copy of each page into the WAL the first time it changes after a checkpoint (<code>full_page_writes</code>); InnoDB uses a doublewrite buffer.</p><p>Commit settings: <code>synchronous_commit = off</code> (PostgreSQL) or <code>innodb_flush_log_at_trx_commit = 2</code> (MySQL) acknowledge before the flush, risking the last fraction of a second of commits but never corruption. <b>Group commit</b> flushes many transactions' records together, raising throughput. The same WAL feeds replication and CDC (chapter 3).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No log: 9 ms commits (random page writes), and commit 5's half-written page is torn: 4 of 5 kept, table corrupt.</li><li>WAL, flush on every commit: 2 ms, all 5 recovered by replay.</li><li>Group commit: 0.6 ms, all 5 kept.</li><li>Async commit: 0.1 ms, but payments 4 and 5 were acknowledged and lost.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Durability also needs working backups: list failed backup days.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>pg_wal</code>, <code>wal_level</code>, <code>checkpoint_timeout</code>, <code>max_wal_size</code>, <code>full_page_writes</code>, <code>synchronous_commit</code>. MySQL InnoDB: redo log, undo log, doublewrite buffer, <code>innodb_flush_log_at_trx_commit</code>, <code>sync_binlog</code>. SQLite: rollback journal or WAL mode. Inspect pages with PostgreSQL's <code>pageinspect</code> extension.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Disabling fsync</b> for speed in production.</li><li><b>Async commit for money</b> without accepting the loss window.</li><li><b>Disks or controllers that lie</b> about flushes (volatile write caches).</li><li><b>Tiny WAL limits</b> forcing constant checkpoints.</li><li><b>Running out of WAL disk</b> because a replica or slot stopped consuming.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep fsync and full-page protection on.</li><li>Choose async commit only where losing a moment of writes is acceptable.</li><li>Tune checkpoints for steady I/O.</li><li>Monitor WAL disk and replication slots.</li><li>Test crash recovery, not just backups.</li></ol>`
    }
  ],
  recap: [
    "Data lives in fixed-size pages.",
    "Changes are logged before pages are written.",
    "A commit is durable once its log record is flushed.",
    "Recovery replays the log from the last checkpoint.",
    "Async commit trades a small loss window for speed."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "pages-rows",
      title: "Rows per page",
      instructions: "<p>An 8 KB (8,192-byte) page has 24 bytes of header. Each row takes 4 bytes of item pointer plus 120 bytes of data. About how many rows fit?</p>",
      unit: "rows",
      answer: 65,
      range: [65, 66],
      steps: "(8,192 − 24) ÷ (4 + 120) = 8,168 ÷ 124 ≈ 65.9, so 65 whole rows.",
      hint: "Usable space ÷ bytes per row."
    },
    {
      kind: "scenario",
      type: "order",
      id: "pages-commit",
      title: "Order a durable commit",
      instructions: "<p>Put the steps in order.</p>",
      items: ["Change the page in the buffer pool and write a WAL record", "Flush the WAL to disk", "Acknowledge the commit to the client", "Write the dirty page to the data file at a checkpoint"],
      hint: "Log first, pages last.",
      explain: "The commit is safe once the log is on disk; pages follow later."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "pages-async",
      title: "Where async commit fits",
      instructions: "<p>Which table is the best candidate for <code>synchronous_commit = off</code>?</p>",
      options: [
        { text: "Bank transfers", why: "Acknowledged money must not vanish." },
        { text: "User password changes", why: "Users would be confused if a change was lost." },
        { text: "Page-view counters that are recomputed hourly anyway", why: "Correct. Losing a fraction of a second of views is harmless." }
      ],
      answer: 2,
      hint: "What can afford to lose the last 200 ms?"
    }
  ],
  quiz: [
    { q: "What is the default PostgreSQL page size?", options: ["4 MB", "512 bytes", "8 KB"], answer: 2, explain: "InnoDB uses 16 KB." },
    { q: "When is a commit durable with WAL?", options: ["When the data page is written", "When the query starts", "When its log record is flushed to disk"], answer: 2, explain: "Log first." },
    { q: "What does a checkpoint do?", options: ["Deletes logs", "Writes dirty pages and marks a recovery start point", "Creates a backup"], answer: 1, explain: "Bounds recovery." },
    { q: "A torn page is:", options: ["A deleted page", "An index page", "A page partly written when power failed"], answer: 2, explain: "Full-page writes protect." },
    { q: "Group commit improves:", options: ["Security", "Throughput by flushing many commits at once", "Indexing"], answer: 1, explain: "Fewer fsyncs." },
    { q: "In PostgreSQL a table is stored as:", options: ["A clustered B-tree", "A JSON file", "A heap of pages"], answer: 2, explain: "InnoDB clusters by primary key." }
  ],
  project: {
    id: "pages-project",
    title: "Durability settings for three databases",
    kind: "decision",
    instructions: "<p>Choose WAL, commit and checkpoint settings for: (1) a payments database; (2) an analytics staging database reloaded nightly; (3) a session store in PostgreSQL. Justify each and state the possible loss.</p>",
    prompts: [
      { label: "Settings per database.", rows: 4 },
      { label: "What can be lost in a crash, and why that is acceptable.", rows: 3 }
    ],
    checklist: ["Payments fully synchronous.", "Staging may use unlogged tables or async commit.", "Sessions use async commit.", "Loss stated for each.", "Full-page protection kept."],
    model: "<p>Payments: synchronous_commit = on, fsync on, full_page_writes on, synchronous standby; loss: none. Staging: UNLOGGED tables (no WAL, truncated after a crash) because data is reloaded nightly; loss: the current load, rerun it. Sessions: synchronous_commit = off for session writes only (SET LOCAL per transaction); loss: up to ~600 ms of session updates, users log in again. Checkpoints spread over 15 minutes with max_wal_size sized for peak write rate.</p>",
    hint: "Match durability to the cost of loss.",
    stretch: ["Why are unlogged tables not replicated?"]
  }
});
