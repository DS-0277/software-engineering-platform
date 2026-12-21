// Data Engineering · Chapter 10 · Views and materialization
window.LESSONS.push({
  id: "views",
  title: "Views and materialization",
  summary: "Views, tables, materialized views, incremental and dynamic tables: trading query speed, freshness, compute cost and storage, plus views for security and stable interfaces.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A dashboard reads a view built on a view built on a view. It was neat to develop and every tile takes eleven seconds, because every query recomputes the whole stack. The team turns the top view into a table rebuilt hourly; tiles load instantly, and the operations team starts making decisions on hour-old numbers they think are live.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li>A <b>view</b> is a saved query. Reading it runs the query: always fresh, no storage, compute on every read.</li><li>A <b>table</b> built from a query (CTAS) stores the result: fast reads, stale until rebuilt, full recompute each rebuild.</li><li>A <b>materialized view</b> stores a result and is refreshed fully or incrementally; some engines refresh it automatically and even rewrite queries to use it.</li><li><b>Incremental</b> models and <b>dynamic tables</b> process only new or changed rows, on a schedule or to a target lag.</li></ul><p>The choice depends on how often the data is read, how fresh it must be, and how expensive it is to compute.</p><p>In the diorama, choose what to materialize in a stack of three views, then require 5-minute freshness.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Views also serve as <b>interfaces</b> and <b>security</b> boundaries: expose a stable view while the underlying tables change, or show only some columns and rows to a role. PostgreSQL's <code>security_barrier</code> views and row-level security, and warehouse secure views, prevent leaking hidden rows through clever predicates.</p><p>Incremental maintenance works for aggregates and joins whose results can be updated from changes (insert-only facts, sums, counts). Non-incremental operations (some window functions, DISTINCT over large sets, non-deterministic functions) force full refreshes.</p><p>In dbt, the materialization is a config: <code>view</code>, <code>table</code>, <code>incremental</code>, <code>ephemeral</code> (inlined as a CTE), or <code>materialized_view</code>. A common layering: staging models as views, heavy intermediate models as tables or incremental, marts as tables, and a few low-latency models as dynamic tables or materialized views.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>All views: 11 s per query, 220 s of compute an hour, live data.</li><li>B as an hourly table: 1 s queries, 30 s an hour, up to 60 minutes old.</li><li>C as an hourly table: 0.1 s queries, 13 s an hour, up to 60 minutes old.</li><li>C incrementally refreshed every minute: 0.1 s queries, 32 s an hour, at most a minute old: the only option meeting a 5-minute need.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Stack named steps like views: paid orders, then revenue per day.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>CREATE MATERIALIZED VIEW</code>, <code>REFRESH … CONCURRENTLY</code> (full recompute). Snowflake: materialized views (single table) and <b>dynamic tables</b> with <code>TARGET_LAG</code>. BigQuery: materialized views with automatic refresh and smart tuning. Databricks: materialized views and streaming tables. Streaming databases (Materialize, RisingWave) keep views always up to date. dbt: the <code>materialized</code> config.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Deep view stacks</b> recomputed on every dashboard load.</li><li><b>Hidden staleness</b>: users not told when data was refreshed.</li><li><b>Full rebuilds</b> of huge tables that could be incremental.</li><li><b>Materializing everything</b>, paying to refresh tables nobody reads.</li><li><b>Breaking consumers</b> by changing tables they read directly instead of through views.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Materialize where read frequency × compute cost is high.</li><li>Match refresh frequency to the business's freshness need.</li><li>Prefer incremental refresh for large, append-heavy data.</li><li>Show "data as of" timestamps on dashboards.</li><li>Expose stable views as the contract to consumers.</li></ol>`
    }
  ],
  recap: [
    "Views are fresh but recompute on every read.",
    "Tables and materialized views are fast but stale between refreshes.",
    "Incremental and dynamic tables process only changes.",
    "Choose by read frequency, freshness need and compute cost.",
    "Views are also interfaces and security boundaries."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "views-breakeven",
      title: "When does materializing pay?",
      instructions: "<p>A view costs 30 s of compute per read. Materializing it costs 60 s per hourly refresh, and reads then cost 1 s. Above how many reads per hour is materializing cheaper? (Find where costs are equal.)</p>",
      unit: "reads per hour",
      answer: 2.07,
      range: [2, 2.2],
      steps: "30 × r = 60 + 1 × r → 29r = 60 → r ≈ 2.07. Three or more reads an hour make the table cheaper.",
      hint: "Set the two hourly costs equal."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "views-mat",
      title: "Pick a materialization",
      instructions: "<p>Choose for each model.</p>",
      buckets: ["View", "Table", "Incremental"],
      items: [
        { text: "A light staging model that renames columns", bucket: "View", why: "Cheap to compute." },
        { text: "A 3-billion-row event fact that grows daily", bucket: "Incremental", why: "Process only new data." },
        { text: "A heavy mart read by 200 dashboard users, daily freshness", bucket: "Table", why: "Fast reads, daily rebuild." },
        { text: "A security layer hiding salary columns", bucket: "View", why: "An interface, not storage." }
      ],
      hint: "Cost, size and how often it is read."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "views-fresh",
      title: "Near-real-time and fast",
      instructions: "<p>Operations needs a fast dashboard over orders with at most 2 minutes of delay. The source is append-mostly. What fits best?</p>",
      options: [
        { text: "A table rebuilt nightly", why: "A day old." },
        { text: "A stack of plain views", why: "Fresh but slow." },
        { text: "A dynamic table or incrementally maintained materialized view with a 1-minute target lag", why: "Correct. Fast reads, small incremental refreshes." }
      ],
      answer: 2,
      hint: "Fresh and fast needs incremental."
    }
  ],
  quiz: [
    { q: "What happens when you read a plain view?", options: ["Its query runs", "Stored rows are returned", "Nothing"], answer: 0, explain: "Always fresh." },
    { q: "A table rebuilt hourly can be up to:", options: ["An hour stale", "Always live", "A day stale"], answer: 0, explain: "Between rebuilds." },
    { q: "What does incremental refresh process?", options: ["Only new or changed rows", "Everything", "Nothing"], answer: 0, explain: "Cheaper for big data." },
    { q: "Which dbt materialization inlines a model as a CTE?", options: ["Table", "Ephemeral", "Incremental"], answer: 1, explain: "No object created." },
    { q: "Why expose views to consumers?", options: ["They are faster", "A stable interface while tables change", "They store data"], answer: 1, explain: "Contracts." },
    { q: "Snowflake's TARGET_LAG belongs to:", options: ["Plain views", "Stages", "Dynamic tables"], answer: 2, explain: "Freshness target." }
  ],
  project: {
    id: "views-project",
    title: "Materialization plan for a dbt project",
    kind: "decision",
    instructions: "<p>A dbt project has 40 staging models, 25 intermediate models (some heavy joins), 15 marts read by 300 users, and one operations dashboard needing data within 5 minutes. Warehouse cost is a concern. Assign materializations.</p>",
    prompts: [
      { label: "Materialization per layer, with reasons.", rows: 4 },
      { label: "The operations dashboard, and how freshness is shown.", rows: 3 }
    ],
    checklist: ["Staging as views.", "Heavy intermediates as tables or incremental.", "Marts as tables or incremental.", "Low-latency path for operations.", "Freshness shown to users."],
    model: "<p>Staging: views (cheap, always current). Intermediate: ephemeral for light logic, tables or incremental for heavy joins over large facts. Marts: incremental where facts are append-heavy, tables otherwise, rebuilt by the daily run. Operations: a dynamic table or materialized view over the needed tables with a 2–5 minute target lag, kept small. Every dashboard shows a 'data as of' time from the model's last refresh, and dbt source freshness alerts when inputs are late.</p>",
    hint: "Cost follows reads × compute.",
    stretch: ["Which models could you drop entirely?"]
  }
});
