// Data Engineering · Chapter 14 · The optimizer and cardinality estimates
window.LESSONS.push({
  id: "optimizer",
  title: "The optimizer and cardinality estimates",
  summary: "How cost-based optimizers choose plans, what statistics they keep (row counts, histograms, most common values, distinct counts), why estimates go wrong, and how to fix them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A query that ran in half a second for months suddenly takes eight. Nothing in the code changed. What changed was the data: a bulk load quadrupled a table, and the statistics the optimizer relies on still describe the old table. The optimizer is only as good as its estimates, and estimates are where most bad plans start.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>cost-based optimizer</b> enumerates possible plans (access paths, join orders, join algorithms), estimates the cost of each from expected row counts and I/O and CPU costs, and picks the cheapest. The key input is <b>cardinality</b>: how many rows each step will produce.</p><p>Statistics collected by <code>ANALYZE</code> (or automatically):</p><ul><li>Table row and page counts.</li><li>Per column: fraction of NULLs, number of distinct values, <b>most common values</b> with frequencies, a <b>histogram</b> of the rest, and physical correlation.</li></ul><p>For <code>WHERE city = 'Paris'</code>, the optimizer looks up Paris's frequency. For two conditions it usually <b>multiplies</b> selectivities, assuming the columns are independent.</p><p>In the diorama, fix a plan built on a bad estimate.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Why estimates go wrong:</p><ul><li><b>Stale statistics</b> after bulk loads or rapid growth.</li><li><b>Correlated columns</b> (city and country, model and make): multiplying underestimates. Fix with extended statistics (<code>CREATE STATISTICS … (dependencies, mcv)</code>).</li><li><b>Functions and expressions</b> in predicates: the optimizer guesses a default selectivity. Expression indexes carry their own statistics.</li><li><b>Errors compound</b> through joins: a 10× error at the bottom can become 1,000× three joins up.</li><li><b>Parameters</b>: a cached generic plan for <code>customer_id = $1</code> may suit typical customers but not a huge one.</li></ul><p>Join order matters as much as join type: with n tables there are many orders, so optimizers use dynamic programming for small joins and heuristics or genetic search for large ones (PostgreSQL's GEQO above 12 tables). Adaptive features (Spark AQE, SQL Server adaptive joins, Oracle adaptive plans) correct some choices at run time.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Stale statistics: estimate 4 rows (off by 12,500×) → nested loop → 8 s.</li><li>ANALYZE: estimate 2,000 (still 25× low, independence assumption) → nested loop → 2.5 s.</li><li>Extended statistics on (city, country): estimate 50,000 → hash join → 0.4 s.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Check an estimate by hand: count rows matching each filter alone and both together.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>ANALYZE</code>, autovacuum's auto-analyze thresholds, <code>default_statistics_target</code> and per-column <code>SET STATISTICS</code>, <code>CREATE STATISTICS</code>, <code>pg_stats</code>, <code>plan_cache_mode</code>, the pg_hint_plan extension (last resort). MySQL: histograms (<code>ANALYZE TABLE … UPDATE HISTOGRAM</code>), optimizer hints. SQL Server: auto-update statistics, Query Store plan forcing. Spark: <code>ANALYZE TABLE … COMPUTE STATISTICS</code>, cost-based optimizer, AQE.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Not analysing after bulk loads.</b></li><li><b>Forcing plans with hints</b> that break when data changes.</li><li><b>Ignoring correlated columns.</b></li><li><b>Wrapping columns in functions</b>, hiding them from statistics.</li><li><b>Assuming "the optimizer is wrong"</b> before checking its inputs.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Run ANALYZE after large data changes.</li><li>Compare estimated and actual rows in plans.</li><li>Add extended statistics for correlated filters.</li><li>Raise statistics targets for skewed columns.</li><li>Use hints or plan forcing only as a documented last resort.</li></ol>`
    }
  ],
  recap: [
    "The optimizer picks the cheapest plan by estimated cost.",
    "Estimates come from statistics: counts, MCVs, histograms.",
    "Stale statistics and correlated columns cause bad estimates.",
    "Errors compound through joins.",
    "Fix inputs (statistics) before forcing plans."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "optimizer-indep",
      title: "Independence estimate",
      instructions: "<p>A table has 2,000,000 cars. 3% are model 'Corolla' and 8% are make 'Toyota'. Assuming independence, how many rows does the optimizer estimate for both conditions? (In reality all Corollas are Toyotas: 60,000.)</p>",
      unit: "rows",
      answer: 4800,
      range: [4800, 4800],
      steps: "2,000,000 × 0.03 × 0.08 = 4,800, which is 12.5× too low.",
      hint: "Multiply the selectivities."
    },
    {
      kind: "scenario",
      type: "order",
      id: "optimizer-steps",
      title: "Debug a misestimate",
      instructions: "<p>Order the steps.</p>",
      items: ["Run EXPLAIN ANALYZE and find the node where estimated and actual rows diverge", "Check when the table was last analysed and run ANALYZE", "If still wrong, check for correlated columns or expressions", "Add extended statistics or an expression index, then re-check the plan"],
      hint: "Measure, refresh, then refine.",
      explain: "Most misestimates are fixed by fresh or richer statistics."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "optimizer-param",
      title: "Fast for most, slow for one",
      instructions: "<p>A prepared statement <code>WHERE seller_id = $1</code> is fast for most sellers but slow for one seller with 40% of all rows. Why?</p>",
      options: [
        { text: "The index is broken for that seller", why: "Indexes do not work per value." },
        { text: "The seller's data is corrupt", why: "Unlikely." },
        { text: "A generic cached plan suits typical sellers; the huge seller needs a different plan", why: "Correct. Use custom plans or separate handling." }
      ],
      answer: 2,
      hint: "One plan, very different row counts."
    }
  ],
  quiz: [
    { q: "What does a cost-based optimizer minimise?", options: ["Query length", "Estimated cost", "Number of tables"], answer: 1, explain: "From cardinality estimates." },
    { q: "What does ANALYZE collect?", options: ["Backups", "Statistics about tables and columns", "Indexes"], answer: 1, explain: "Counts, MCVs, histograms." },
    { q: "How do optimizers usually combine two filters?", options: ["Multiply selectivities", "Add them", "Ignore one"], answer: 0, explain: "Independence assumption." },
    { q: "What fixes correlated-column misestimates in PostgreSQL?", options: ["VACUUM FULL", "CREATE STATISTICS", "More indexes"], answer: 1, explain: "Extended statistics." },
    { q: "Why do estimate errors grow in multi-join queries?", options: ["Joins are random", "They do not", "Errors compound at each join"], answer: 2, explain: "Multiplicative." },
    { q: "Plan hints should be:", options: ["Used everywhere", "A documented last resort", "Never documented"], answer: 1, explain: "They age badly." }
  ],
  project: {
    id: "optimizer-project",
    title: "Statistics policy for a data platform",
    kind: "decision",
    instructions: "<p>A PostgreSQL reporting database receives bulk loads every hour, has skewed columns (a few huge tenants) and correlated attributes (region/country, product/category). Plans regress after loads. Write a statistics policy.</p>",
    prompts: [
      { label: "When and how statistics are refreshed.", rows: 3 },
      { label: "Handling skew, correlation and parameters.", rows: 4 }
    ],
    checklist: ["ANALYZE after each load.", "Higher statistics targets on skewed columns.", "Extended statistics on correlated pairs.", "Plan regression detection.", "Hints only as documented exceptions."],
    model: "<p>The load job runs ANALYZE on changed tables as its last step; autovacuum analyze thresholds lowered for big tables. tenant_id gets SET STATISTICS 1000 so large tenants appear in MCVs. CREATE STATISTICS (dependencies, mcv) on (region, country) and (product_id, category). Queries filtered by tenant use custom plans (plan_cache_mode = force_custom_plan for that role). auto_explain logs plans over 1 s with estimate vs actual; alert when a query's p95 doubles. Hints via pg_hint_plan only with a ticket and review date.</p>",
    hint: "Fresh, rich statistics and monitoring.",
    stretch: ["How would you test plans before a PostgreSQL upgrade?"]
  }
});
