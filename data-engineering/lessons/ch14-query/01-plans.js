// Data Engineering · Chapter 14 · Reading query plans
window.LESSONS.push({
  id: "plans",
  title: "Reading query plans",
  summary: "How a query becomes a tree of operators, how to read EXPLAIN and EXPLAIN ANALYZE output, and the signs of a slow plan: sequential scans with filters, big sorts, misestimates and spills.",
  sections: [
    {
      heading: "The problem",
      html: `<p>An order history page takes two seconds. Someone adds an index; nothing changes. Someone else adds a different one; it helps most customers but not the biggest sellers. Guessing at indexes is slow and risky. The database will tell you exactly how it runs a query and where the time goes, if you can read its plan.</p>`
    },
    {
      heading: "How it works",
      html: `<p>SQL says <i>what</i> you want. The database <b>parses</b> it, <b>rewrites</b> it (expanding views), <b>plans</b> it (chooses among many possible strategies) and <b>executes</b> the chosen plan: a tree of operators. Rows flow from the leaves (scans) up through joins, sorts and aggregates to the root.</p><ul><li><code>EXPLAIN</code> shows the chosen plan with the planner's estimates: cost, rows, width.</li><li><code>EXPLAIN ANALYZE</code> runs the query and adds actual rows, time and loops per node. Add <code>BUFFERS</code> for page hits and reads.</li></ul><p>Read a plan from the innermost (most indented) nodes outward. Common nodes: Seq Scan, Index Scan, Index Only Scan, Bitmap Heap Scan, Nested Loop, Hash Join, Merge Join, Sort, HashAggregate, Limit, Gather.</p><p>In the diorama, read the plan for a customer's 10 newest orders and remove its slow parts.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Warning signs in a plan:</p><ul><li><b>Seq Scan with a Filter</b> and a large "Rows Removed by Filter" on a big table: a missing or unusable index.</li><li><b>Estimated vs actual rows</b> off by 10× or more: bad statistics or correlated columns (lesson 3).</li><li><b>Sort Method: external merge Disk</b> or <b>Hash Batches</b> &gt; 1: spills to disk; raise work memory or reduce rows earlier.</li><li><b>Nested Loop with many loops</b> over an expensive inner side.</li><li><b>Time concentrated in one node</b>: tune that node, not the whole query.</li></ul><p>An index matching both the filter and the ORDER BY lets <code>LIMIT</code> stop after a few rows, which removes the Sort entirely. Warehouses show similar information in query profiles: bytes scanned, partitions pruned, spill and skew per stage.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No index: Seq Scan over 5 million orders with a Filter, then a top-N Sort: 1.8 s.</li><li>Index on customer_id: 400 rows fetched and sorted: 3 ms, but 900 ms for a seller with 2 million orders.</li><li>Index on (customer_id, created_at): Index Scan Backward, no Sort, 10 rows read: 0.3 ms for everyone.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A top-N query that a matching index could stop early on.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>EXPLAIN (ANALYZE, BUFFERS)</code>, <code>auto_explain</code> for slow queries, visualisers such as explain.dalibo.com and pgMustard. MySQL: <code>EXPLAIN ANALYZE</code>, <code>EXPLAIN FORMAT=TREE</code>. SQL Server: actual execution plans. Snowflake query profile, BigQuery execution details, Spark UI and <code>df.explain()</code>, Databricks query profile.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Reading only EXPLAIN</b> (estimates) instead of EXPLAIN ANALYZE (actuals).</li><li><b>Testing on tiny dev data</b>, where every plan is fast.</li><li><b>Adding indexes blindly</b> without checking the plan uses them.</li><li><b>Running EXPLAIN ANALYZE on a destructive statement</b> without a transaction you roll back.</li><li><b>Ignoring loops</b>: per-loop times must be multiplied.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use EXPLAIN ANALYZE with BUFFERS on realistic data.</li><li>Find the node where the time goes.</li><li>Compare estimated and actual rows.</li><li>Design indexes that match filters and ordering.</li><li>Log plans of slow queries automatically.</li></ol>`
    }
  ],
  recap: [
    "A plan is a tree of operators; rows flow upward.",
    "EXPLAIN shows estimates; EXPLAIN ANALYZE shows actuals.",
    "Seq Scan + Filter on big tables signals a missing index.",
    "Large estimate errors and disk spills signal trouble.",
    "Matching filter and ORDER BY lets LIMIT stop early."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "plans-loops",
      title: "Loops add up",
      instructions: "<p>A plan shows an inner Index Scan with <code>actual time=0.04 ms</code> and <code>loops=25,000</code>. About how many milliseconds does that node take in total?</p>",
      unit: "ms",
      answer: 1000,
      range: [1000, 1000],
      steps: "0.04 ms × 25,000 loops = 1,000 ms.",
      hint: "Per-loop time × loops."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "plans-signs",
      title: "Read the warning sign",
      instructions: "<p>What does each plan line suggest?</p>",
      buckets: ["Missing index", "Bad estimate", "Not enough memory"],
      items: [
        { text: "Seq Scan on orders, Rows Removed by Filter: 4,999,600", bucket: "Missing index", why: "Scanning to keep a few rows." },
        { text: "rows=12 (actual rows=48,000)", bucket: "Bad estimate", why: "Statistics or correlation." },
        { text: "Sort Method: external merge Disk: 900MB", bucket: "Not enough memory", why: "Spilled sort." },
        { text: "Hash Batches: 16", bucket: "Not enough memory", why: "Hash join spilled." }
      ],
      hint: "Scans, estimates, or spills?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "plans-safe",
      title: "Explaining an UPDATE",
      instructions: "<p>You want actual timings for a slow <code>UPDATE</code> in production. What is the safe way?</p>",
      options: [
        { text: "EXPLAIN ANALYZE UPDATE … on its own", why: "It really updates the rows." },
        { text: "BEGIN; EXPLAIN ANALYZE UPDATE …; ROLLBACK;", why: "Correct. EXPLAIN ANALYZE executes the statement; the rollback undoes it." },
        { text: "Plain EXPLAIN gives actual timings", why: "Only estimates." }
      ],
      answer: 1,
      hint: "ANALYZE runs the statement."
    }
  ],
  quiz: [
    { q: "What does EXPLAIN ANALYZE add?", options: ["Nothing", "Index creation", "Actual rows and times"], answer: 2, explain: "It runs the query." },
    { q: "In which direction do rows flow in a plan tree?", options: ["Root to leaves", "Randomly", "From leaf scans up to the root"], answer: 2, explain: "Read inside out." },
    { q: "'Rows Removed by Filter: 5,000,000' suggests:", options: ["A perfect plan", "A bad join", "A missing or unused index"], answer: 2, explain: "Scanning to discard." },
    { q: "Why can an index remove a Sort node?", options: ["It deletes rows", "It returns rows already in the needed order", "It caches results"], answer: 1, explain: "Ordered access." },
    { q: "What does BUFFERS show?", options: ["Network traffic", "Pages hit in memory and read from disk", "Locks"], answer: 1, explain: "I/O per node." },
    { q: "Which PostgreSQL module logs plans of slow queries?", options: ["auto_explain", "pg_dump", "pgcrypto"], answer: 0, explain: "Set a duration threshold." }
  ],
  project: {
    id: "plans-project",
    title: "Diagnose three slow queries",
    kind: "decision",
    instructions: "<p>Three plans from production: (1) Seq Scan on events with Filter (user_id = 7), 40M rows removed; (2) Nested Loop, estimated rows=5, actual rows=90,000, 90,000 loops of an Index Scan; (3) Sort Method external merge Disk 2GB before a GROUP BY. Diagnose and fix each.</p>",
    prompts: [
      { label: "Cause of each problem.", rows: 4 },
      { label: "Fix and how you verify it.", rows: 4 }
    ],
    checklist: ["(1) index on user_id or composite.", "(2) estimates fixed with ANALYZE or extended stats.", "(3) memory or HashAggregate.", "Verify with EXPLAIN ANALYZE.", "Realistic data used."],
    model: "<p>(1) No usable index: CREATE INDEX CONCURRENTLY ON events (user_id, created_at) to match filter and typical ordering; verify an Index Scan and low rows removed. (2) Underestimate makes the planner choose a nested loop: run ANALYZE, add extended statistics if columns are correlated; verify estimates near actuals and a Hash Join. (3) Sort spill: raise work_mem for that session or role, or let HashAggregate run with enough memory; verify no Disk in the plan. Re-run EXPLAIN (ANALYZE, BUFFERS) on production-size data each time.</p>",
    hint: "Scan, estimate, memory.",
    stretch: ["How would you catch regressions in CI?"]
  }
});
