// Data Engineering · Chapter 17 · Vacuum, bloat and statistics upkeep
window.LESSONS.push({
  id: "vacuum",
  title: "Vacuum, bloat and statistics upkeep",
  summary: "Routine maintenance that keeps databases fast: vacuuming dead rows, preventing and fixing bloat, keeping statistics fresh, index maintenance, and transaction ID wraparound.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A busy orders table is 100 GB of live data but takes 180 GB on disk, and its indexes have doubled. Scans are slower every week. Nothing is broken; maintenance simply did not keep up with the update rate. Databases with MVCC generate garbage on every update, and somebody, usually autovacuum, has to collect it.</p>`
    },
    {
      heading: "How it works",
      html: `<p>In PostgreSQL every UPDATE or DELETE leaves a dead row version (chapter 15). <b>VACUUM</b>:</p><ul><li>Marks space from dead rows reusable (it does not usually shrink files).</li><li>Updates the visibility map, enabling index-only scans.</li><li>Freezes old rows to prevent <b>transaction ID wraparound</b>.</li></ul><p><b>ANALYZE</b> refreshes the statistics the planner uses (chapter 14). <b>Autovacuum</b> runs both automatically when a table's dead rows exceed <code>threshold + scale_factor × rows</code> (by default 50 + 20% of the table).</p><p>For very large or very busy tables, the defaults trigger too late and run too slowly. Tune per table: lower the scale factor and raise the cost limit.</p><p>In the diorama, keep dead rows under 10%.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Vacuum is throttled by a cost budget (<code>autovacuum_vacuum_cost_limit</code>, <code>cost_delay</code>) so it does not overload I/O; on fast storage, the defaults are often too timid. More workers (<code>autovacuum_max_workers</code>) help with many tables, not one huge one.</p><p>Bloat that has already happened is not removed by plain VACUUM. <code>VACUUM FULL</code> and <code>CLUSTER</code> rewrite the table under an exclusive lock; <b>pg_repack</b> or <b>pg_squeeze</b> do it online. <code>REINDEX CONCURRENTLY</code> rebuilds bloated indexes.</p><p>Wraparound: transaction IDs are 32-bit, so old rows must be frozen before about 2 billion transactions pass. If vacuum cannot freeze (because of long transactions or abandoned replication slots), PostgreSQL eventually refuses writes to protect data. Monitor <code>age(datfrozenxid)</code>. Other engines have equivalents: InnoDB purge and <code>OPTIMIZE TABLE</code>, SQL Server index maintenance and statistics updates, and lake table compaction and VACUUM in Delta (chapter 7).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Defaults: vacuum starts at 100 million dead rows and takes 6 hours: 44% dead.</li><li>Scale factor 0.01 only: 25%.</li><li>Raised cost limit only: 22.7%.</li><li>Both: 3.7%.</li><li>Both, with an 8-hour idle transaction: 33%.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Start maintenance planning from table sizes.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>pg_stat_user_tables</code> (n_dead_tup, last_autovacuum, last_autoanalyze), <code>pg_stat_progress_vacuum</code>, per-table storage parameters, pgstattuple and bloat estimation queries, pg_repack, <code>vacuumdb</code>. Managed services expose the same parameters through parameter groups. Delta Lake: <code>OPTIMIZE</code> and <code>VACUUM</code>; Iceberg: expire snapshots and rewrite data files.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Default autovacuum settings on huge, busy tables.</b></li><li><b>Disabling autovacuum</b> to "save I/O".</li><li><b>Running VACUUM FULL</b> on production tables in business hours.</li><li><b>Ignoring wraparound age.</b></li><li><b>Not analysing after bulk loads.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Tune autovacuum per table for large, busy tables.</li><li>Give vacuum enough I/O budget.</li><li>Kill idle-in-transaction sessions with timeouts.</li><li>Remove bloat online with pg_repack and REINDEX CONCURRENTLY.</li><li>Monitor dead tuples, last vacuum time and wraparound age.</li></ol>`
    }
  ],
  recap: [
    "Updates and deletes leave dead rows; vacuum reclaims them.",
    "Defaults trigger at 20% dead rows: too late for big tables.",
    "Throttling can make vacuum slower than the garbage rate.",
    "Fix existing bloat online with pg_repack.",
    "Watch wraparound age and keep statistics fresh."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "vacuum-trigger",
      title: "When does autovacuum start?",
      instructions: "<p>Default settings: threshold 50, scale factor 0.2. A table has 80 million rows. About how many million dead rows trigger autovacuum?</p>",
      unit: "million rows",
      answer: 16,
      range: [16, 16],
      steps: "50 + 0.2 × 80,000,000 ≈ 16,000,050 → about 16 million.",
      hint: "threshold + scale × rows."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "vacuum-tool",
      title: "Which maintenance command?",
      instructions: "<p>Match each need.</p>",
      buckets: ["VACUUM", "ANALYZE", "pg_repack", "REINDEX CONCURRENTLY"],
      items: [
        { text: "Make space from dead rows reusable", bucket: "VACUUM", why: "Routine cleanup." },
        { text: "Refresh planner statistics after a bulk load", bucket: "ANALYZE", why: "Statistics." },
        { text: "Shrink a bloated table without blocking writes", bucket: "pg_repack", why: "Online rewrite." },
        { text: "Rebuild a bloated index online", bucket: "REINDEX CONCURRENTLY", why: "Index only." }
      ],
      hint: "Space, statistics, table, or index?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "vacuum-wrap",
      title: "Wraparound warning",
      instructions: "<p>Logs warn that a database must be vacuumed within 10 million transactions. Vacuum runs but age does not drop. What is the likely cause?</p>",
      options: [
        { text: "The table has too many indexes", why: "Not related to freezing." },
        { text: "ANALYZE is missing", why: "Statistics do not freeze rows." },
        { text: "Something holds an old transaction ID: a long transaction, a prepared transaction or an abandoned replication slot", why: "Correct. Remove it, then vacuum can freeze." }
      ],
      answer: 2,
      hint: "What stops freezing?"
    }
  ],
  quiz: [
    { q: "What does VACUUM do with dead rows?", options: ["Deletes the table", "Creates backups", "Marks their space reusable"], answer: 2, explain: "Usually does not shrink files." },
    { q: "Default autovacuum triggers at about:", options: ["20% dead rows", "1 dead row", "90% dead rows"], answer: 0, explain: "Scale factor 0.2." },
    { q: "Which removes existing bloat online?", options: ["VACUUM FULL", "ANALYZE", "pg_repack"], answer: 2, explain: "VACUUM FULL locks." },
    { q: "Transaction ID wraparound is prevented by:", options: ["Freezing old rows in vacuum", "More indexes", "Bigger disks"], answer: 0, explain: "age(datfrozenxid)." },
    { q: "Why raise autovacuum_vacuum_cost_limit?", options: ["So vacuum keeps up with the update rate", "To slow it down", "To skip tables"], answer: 0, explain: "Less throttling." },
    { q: "What does ANALYZE refresh?", options: ["Dead rows", "Planner statistics", "Indexes"], answer: 1, explain: "Chapter 14." }
  ],
  project: {
    id: "vacuum-project",
    title: "Maintenance plan for a busy database",
    kind: "decision",
    instructions: "<p>A PostgreSQL database has three large tables: orders (500M rows, 20M updates/hour), events (append-only, 2B rows), sessions (rows deleted after 1 hour, 50M rows). Orders is 60% bloated. Write a maintenance plan.</p>",
    prompts: [
      { label: "Per-table autovacuum settings and why.", rows: 4 },
      { label: "Removing existing bloat and ongoing monitoring.", rows: 4 }
    ],
    checklist: ["Orders: low scale factor, higher cost limit.", "Events: insert-triggered vacuum/freeze.", "Sessions: partitions or frequent vacuum.", "pg_repack for orders.", "Monitoring of dead tuples and wraparound."],
    model: "<p>orders: scale_factor 0.01, cost_limit 2000; fix bloat with pg_repack at low traffic, then REINDEX CONCURRENTLY. events: autovacuum_vacuum_insert_scale_factor 0.05 so inserts trigger freezing and visibility maps (index-only scans); consider monthly partitions. sessions: partition by hour and drop old partitions instead of DELETE, eliminating dead rows. Global: idle_in_transaction_session_timeout 5 min, monitor n_dead_tup ratio (> 10% alert), last_autovacuum age, and age(datfrozenxid) (> 1 billion alert).</p>",
    hint: "Each table's write pattern needs a different answer.",
    stretch: ["How would you schedule pg_repack safely?"]
  }
});
