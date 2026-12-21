// Data Engineering · Chapter 14 · Join algorithms
window.LESSONS.push({
  id: "joinalgo",
  title: "Join algorithms",
  summary: "Nested loop, hash and merge joins: how each works, what it costs, when the optimizer picks it, memory and spills, and how distributed engines extend them with shuffle and broadcast.",
  sections: [
    {
      heading: "The problem",
      html: `<p>The same join, orders to customers, takes half a millisecond in the order page and forty seconds in a nightly job, and the database seems to have chosen "the wrong join" in each. It has not: it chose by its estimate of how many rows each side would bring. Knowing the three join algorithms tells you which one should run, and why the plan changes when data grows.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Nested loop join</b>: for each row of the outer input, find matching rows in the inner input, ideally with an index lookup. Cost grows with outer rows × lookup cost. Best when the outer side is small.</li><li><b>Hash join</b>: <b>build</b> a hash table on the smaller input's join key, then <b>probe</b> it with each row of the larger input. One pass over each side; needs memory for the hash table. Best for large, unsorted inputs with equality joins.</li><li><b>Merge join</b>: sort both inputs on the join key (or read them already sorted from indexes), then walk them together. Best when inputs are already sorted, and for some range conditions.</li></ul><p>Only nested loops handle arbitrary join conditions (like <code>a.x &lt; b.y</code>); hash joins need equality.</p><p>In the diorama, pick the algorithm for a small and a large outer side.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Hash joins that do not fit in work memory split both sides into batches on disk by hash (a grace hash join) and join batch by batch, multiplying I/O. Sorts that do not fit spill as external merge sorts.</p><p>Variants: <b>semi-joins</b> (EXISTS, IN) stop at the first match; <b>anti-joins</b> (NOT EXISTS) keep rows with none; <b>index nested loops</b> are the workhorse of OLTP.</p><p>Distributed engines (Spark, warehouses) add a data-movement step (chapter 7): <b>broadcast</b> the small side to every node, or <b>shuffle</b> both sides by key so matching keys meet on one node, then run a hash or sort-merge join locally. Spark's default for large joins is sort-merge; adaptive query execution switches to broadcast when a side turns out small.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>10 outer rows: indexed nested loop 0.5 ms; hash join 300 ms (building a million-row hash table for 10 probes); merge 350 ms.</li><li>10 million outer rows: nested loop 40 s (10 million lookups), or never without an index; hash join 3 s with 256 MB, 9 s spilling with 64 MB; merge join 12 s with an 800 MB sort spill.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A join and aggregate the planner would typically hash: paid revenue per region.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: Nested Loop, Hash Join, Merge Join; <code>work_mem</code>, <code>hash_mem_multiplier</code>; <code>enable_hashjoin</code> etc. for experiments only. MySQL 8.0.18+: hash joins. SQL Server: adaptive joins. Spark: broadcast hash join, shuffle hash join, sort-merge join, join hints, AQE. Warehouses choose automatically and show join types in profiles.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Disabling join types globally</b> to force a plan.</li><li><b>Missing indexes on foreign keys</b>, making nested loops scan.</li><li><b>Too little work memory</b> for hash joins in batch jobs.</li><li><b>Non-equality join conditions</b> on large tables (only nested loops apply).</li><li><b>Joining on mismatched types</b>, preventing index use.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Index foreign keys used in OLTP joins.</li><li>Give batch sessions enough work memory.</li><li>Keep statistics fresh so the optimizer picks well.</li><li>Prefer equality join conditions.</li><li>In distributed engines, broadcast small tables and watch for skew.</li></ol>`
    }
  ],
  recap: [
    "Nested loop: per outer row lookups; best for small outer sides.",
    "Hash join: build and probe; best for large equality joins.",
    "Merge join: walk two sorted inputs.",
    "Hash tables and sorts spill to disk when memory is short.",
    "Distributed joins add broadcast or shuffle."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "joinalgo-nl",
      title: "Nested loop cost",
      instructions: "<p>An indexed nested loop does 3 page reads per outer row, at 0.1 ms per read. How many seconds for 2 million outer rows?</p>",
      unit: "seconds",
      answer: 600,
      range: [600, 600],
      steps: "2,000,000 × 3 × 0.1 ms = 600,000 ms = 600 s.",
      hint: "Rows × reads × time."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "joinalgo-pick",
      title: "Which join fits?",
      instructions: "<p>Pick the most likely best algorithm.</p>",
      buckets: ["Nested loop", "Hash join", "Merge join"],
      items: [
        { text: "5 orders joined to customers by indexed id", bucket: "Nested loop", why: "Small outer side, index lookups." },
        { text: "20M events joined to 2M users, unsorted, equality", bucket: "Hash join", why: "Large inputs." },
        { text: "Two tables both read from indexes in key order", bucket: "Merge join", why: "Already sorted." },
        { text: "Join on a.start < b.ts (range condition)", bucket: "Nested loop", why: "Only nested loops handle arbitrary conditions." }
      ],
      hint: "Sizes, sortedness and condition type."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "joinalgo-build",
      title: "Which side to build?",
      instructions: "<p>A hash join between 50M orders and 10,000 stores. Which side should be the build (hash table) side?</p>",
      options: [
        { text: "Orders", why: "A 50M-row hash table wastes memory and spills." },
        { text: "Stores: the smaller input fits in memory", why: "Correct. Probe with the 50M orders." },
        { text: "It does not matter", why: "It matters a lot for memory." }
      ],
      answer: 1,
      hint: "What must fit in memory?"
    }
  ],
  quiz: [
    { q: "When is a nested loop join best?", options: ["Small outer side with an indexed inner side", "Two huge unsorted tables", "Never"], answer: 0, explain: "OLTP workhorse." },
    { q: "A hash join builds its table from:", options: ["The larger input", "The smaller input", "Both"], answer: 1, explain: "Then probes." },
    { q: "Merge join needs:", options: ["A hash table", "No keys", "Inputs sorted on the join key"], answer: 2, explain: "Sort or index order." },
    { q: "What happens when a hash table exceeds work memory?", options: ["The query fails always", "Results are wrong", "It splits into batches on disk"], answer: 2, explain: "Grace hash join." },
    { q: "Which join can handle a.x < b.y?", options: ["Hash join", "Nested loop", "None"], answer: 1, explain: "Hash needs equality." },
    { q: "In Spark, a small table is usually:", options: ["Broadcast to every executor", "Shuffled", "Ignored"], answer: 0, explain: "Avoids a shuffle." }
  ],
  project: {
    id: "joinalgo-project",
    title: "Speed up a nightly join",
    kind: "decision",
    instructions: "<p>A nightly PostgreSQL job joins 30M order lines to 2M products and 50,000 suppliers, then aggregates. The plan shows a Nested Loop with 30M loops into products (estimated 300 rows), and the job takes 3 hours. Fix it.</p>",
    prompts: [
      { label: "Why the planner chose this, and what plan you want.", rows: 4 },
      { label: "Changes: statistics, memory, query shape.", rows: 4 }
    ],
    checklist: ["Underestimate identified.", "Hash joins targeted.", "Statistics refreshed.", "Work memory for the batch role.", "Result verified with EXPLAIN ANALYZE."],
    model: "<p>The planner estimated 300 order lines (stale statistics after a bulk load), so 30M index lookups looked cheap. Run ANALYZE after the load step; set work_mem = 512MB for the batch role so hash tables on products (2M rows) and suppliers fit; ensure join columns have matching types. Expected plan: Hash Join (lines probe products hash) → Hash Join (suppliers) → HashAggregate. Verify with EXPLAIN (ANALYZE, BUFFERS): no Batches > 1, minutes instead of hours.</p>",
    hint: "Fix the estimate first.",
    stretch: ["Would moving this job to the warehouse be better?"]
  }
});
