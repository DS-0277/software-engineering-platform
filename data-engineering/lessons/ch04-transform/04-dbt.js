// Data Engineering · Chapter 4 · dbt-style modelling and tests
window.LESSONS.push({
  id: "dbt",
  title: "dbt-style modelling and tests",
  summary: "Build transformations as tested, versioned SQL models: ref and lineage, staging and marts, materializations, incremental models and the join fan-out trap.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A revenue dashboard is built from a 600-line SQL script that only one person understands. One day the CRM sends a customer twice after an address change. The join to customers silently doubles that customer's orders. Revenue is overstated for weeks. There were no tests, no lineage, and no review, because the script lived in someone's laptop and a scheduler.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The <b>dbt</b> style treats transformations like software:</p><ul><li>Each <b>model</b> is one <code>SELECT</code> in its own file. dbt wraps it in <code>CREATE TABLE</code> or <code>CREATE VIEW</code>.</li><li>Models refer to each other with <code>{{ ref('stg_orders') }}</code>. From these references dbt builds the <b>DAG</b> (lineage) and runs models in order.</li><li><b>Tests</b> are queries that return bad rows: <code>unique</code>, <code>not_null</code>, <code>accepted_values</code>, <code>relationships</code>, or your own SQL. A test passes when it returns nothing.</li><li>Layers: <b>staging</b> models (one per source table: rename, cast, deduplicate), <b>intermediate</b> models, and <b>marts</b> (facts and dimensions for users).</li><li><b>Materialization</b>: <code>view</code> (computed at query time), <code>table</code> (rebuilt each run), <code>incremental</code> (only new or changed rows merged in).</li></ul><p>In the diorama, a duplicate customer flows into a join. Add deduplication, tests and a materialization.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Join fan-out</b>: joining orders to customers multiplies each order by the number of matching customer rows. If customers is not unique on customer_id, facts silently grow. The defences are a <code>unique</code> test on the dimension's key, a deduplicating staging model, and a <code>unique</code> test on the fact's grain (order_id) after the join.</p><p><code>dbt build</code> runs models and tests in DAG order: if a test on <code>fct_orders</code> fails, models downstream of it are skipped, so a bad fact never reaches the mart.</p><p>Incremental models process only rows newer than what the table holds (<code>is_incremental()</code>) and merge by <code>unique_key</code>. They save a lot of compute, but need a full refresh when logic changes, and care with late-arriving data.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Orders 101 ($12.99) and 103 ($21.00) belong to customer 1, who has two rows. Orders 104 ($12.99) and 106 ($4.75) belong to customers with one row. True revenue: $51.73. After the join, 101 and 103 appear twice: $85.72. A <code>unique(order_id)</code> test on <code>fct_orders</code> returns 2 rows and stops the build.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A custom uniqueness test is a GROUP BY with HAVING. Find order ids that appear in lines more than once. (Here repeats are expected: lines has one row per order line, so order_id alone is not its grain.)</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>dbt Core</b> (open source) and <b>dbt Cloud</b>; <b>SQLMesh</b> adds virtual environments and column-level lineage; <b>Dataform</b> is Google's equivalent in BigQuery; <b>Coalesce</b> and <b>Databricks Delta Live Tables</b> offer similar declarative pipelines. All work best with Git, pull-request review and CI that builds changed models.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Joining to a dimension</b> that is not unique on its key.</li><li><b>No tests on grain</b> after joins.</li><li><b>Views everywhere</b>, so every dashboard query recomputes heavy joins.</li><li><b>Incremental models</b> without a full-refresh plan when logic changes.</li><li><b>Business logic in staging</b> instead of marts.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>One staging model per source table, with deduplication and a unique test on its key.</li><li>Test the grain of every fact: unique and not_null on its key.</li><li>Use <code>dbt build</code> so failing tests stop downstream models.</li><li>Views for light models, tables for heavy ones, incremental for large append-mostly facts.</li><li>Review model changes in pull requests and run CI on them.</li></ol>`
    }
  ],
  recap: [
    "A model is a SELECT; ref() builds lineage and run order.",
    "Tests are queries that return bad rows; passing means empty.",
    "Join fan-out multiplies facts when a dimension key is not unique.",
    "dbt build stops downstream models when a test fails.",
    "Materializations: view, table, incremental."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "dbt-fanout",
      title: "Rows after a bad join",
      instructions: "<p>A fact has 1,000 orders. 50 customers each appear twice in the customers table, and together they placed 120 of the orders. How many rows does the join produce?</p>",
      unit: "rows",
      answer: 1120,
      range: [1119, 1121],
      steps: "880 orders join once, 120 orders join twice: 880 + 240 = 1,120.",
      hint: "Only orders of duplicated customers are doubled."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "dbt-mat",
      title: "Pick a materialization",
      instructions: "<p>A 3-billion-row events fact gains 20 million rows a day and is queried all day. Which materialization?</p>",
      options: [
        { text: "view", why: "Every query would scan 3 billion rows through the model logic." },
        { text: "table, rebuilt every hour", why: "Rebuilding 3 billion rows hourly wastes compute." },
        { text: "incremental, merging by event_id", why: "Correct. Process only new rows each run." }
      ],
      answer: 2,
      hint: "Big, append-mostly, queried often."
    },
    {
      kind: "scenario",
      type: "order",
      id: "dbt-dag",
      title: "Build order",
      instructions: "<p>In what order does dbt build these?</p>",
      items: ["stg_customers and stg_orders", "tests on staging keys", "fct_orders", "tests on fct_orders", "revenue_by_region"],
      hint: "Follow ref() and tests.",
      explain: "Staging → its tests → the fact → its tests → the mart."
    }
  ],
  quiz: [
    { q: "What does ref() do in a dbt model?", options: ["Runs a test", "Deletes a table", "Refers to another model and records the dependency"], answer: 2, explain: "It builds lineage and order." },
    { q: "When does a dbt test pass?", options: ["When it returns at least one row", "Always", "When its query returns no rows"], answer: 2, explain: "Tests select failures." },
    { q: "What causes join fan-out?", options: ["Using LEFT JOIN", "Joining to a table that has several rows per key", "Sorting"], answer: 1, explain: "Each match adds a row." },
    { q: "Which materialization recomputes on every query?", options: ["table", "view", "incremental"], answer: 1, explain: "Views store only the query." },
    { q: "What does dbt build do when a test fails?", options: ["Skips models downstream of it", "Ignores it", "Deletes the source"], answer: 0, explain: "Bad data does not flow on." },
    { q: "What is a staging model's job?", options: ["Hold business metrics", "Store raw files", "Clean one source table: rename, cast, deduplicate"], answer: 2, explain: "One per source table." }
  ],
  project: {
    id: "dbt-project",
    title: "Turn a script into tested models",
    kind: "decision",
    instructions: "<p>A 600-line SQL script builds <code>revenue_report</code> from orders, customers, products and refunds. Plan how to turn it into dbt models.</p>",
    prompts: [
      { label: "List the staging, intermediate and mart models, and their grain.", rows: 5 },
      { label: "Which tests and materializations will you use, and how will changes be reviewed?", rows: 4 }
    ],
    checklist: ["One staging model per source.", "Each model states its grain.", "Unique and not_null on every key.", "Relationships tests on joins.", "Materializations chosen by size and use.", "PR review and CI."],
    model: "<p>Staging: stg_orders, stg_customers, stg_products, stg_refunds (one row per source key, deduplicated). Intermediate: int_order_lines_priced (one row per order line). Marts: fct_orders (one row per order, net of refunds), dim_customers, revenue_report (one row per day and region). Tests: unique/not_null on every key, relationships from facts to dims, accepted_values on status. Staging as views, fct_orders incremental by order_id, revenue_report as a table. All changes go through pull requests with CI running dbt build on changed models.</p>",
    hint: "Name the grain of each model first.",
    stretch: ["How would you compare the old script's output with the new models before switching?"]
  }
});
