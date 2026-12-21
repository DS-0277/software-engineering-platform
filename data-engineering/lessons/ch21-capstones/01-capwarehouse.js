// Data Engineering · Chapter 21 · Capstone 1: a retail warehouse
window.LESSONS.push({
  id: "capwarehouse",
  title: "Capstone: build a retail warehouse",
  summary: "Bring ingestion, modelling, physical design and testing together: turn a retailer's business questions into a working warehouse design, from sources to tested star schema and dashboards.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A retailer with 300 stores and an online shop runs reports from spreadsheets exported from its order database. The business wants: revenue by region as customers were located at the time, yesterday's sales by 07:00, a compute bill under $8,000 a month, and numbers the board can trust. This capstone asks you to design the whole warehouse, using what earlier chapters taught.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Work from requirements to design:</p><ol><li><b>Requirements</b>: list business questions, freshness, history needs and budgets with stakeholders (chapter 1).</li><li><b>Ingestion</b>: CDC from the order database and file loads from stores (chapter 2).</li><li><b>Modelling</b>: a star schema at order-line grain, conformed dimensions, SCD Type 2 customers for as-was reporting (chapters 8–9).</li><li><b>Transformation</b>: staged, incremental dbt models (chapter 4).</li><li><b>Physical layout</b>: partition facts by date, cluster by store (chapters 7 and 17).</li><li><b>Quality</b>: contracts, tests and write-audit-publish (chapter 4).</li><li><b>Orchestration and SLOs</b>: data-aware scheduling, freshness SLO (chapters 5 and 20).</li></ol><p>In the diorama, meet all four requirements.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Decide the <b>grain</b> first: one row per order line gives product and basket analysis; daily aggregates can be built from it. Dimensions: date, customer (SCD2: region, segment), product (SCD2 for category changes), store, promotion. Facts: order lines (transaction), daily inventory (periodic snapshot), order fulfilment (accumulating snapshot).</p><p>Incremental models process only changed rows using CDC timestamps or merge keys; late-arriving facts update affected partitions. Cost follows from bytes scanned and compute time, so partitioning, incremental processing and auto-suspend (chapter 20) usually bring the biggest savings.</p><p>Document metrics in a semantic layer so "revenue" has one definition across dashboards, and publish data contracts for the gold tables.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Nightly full reload + wide table: none of the four requirements.</li><li>Star schema with SCD2: as-was regions correct.</li><li>CDC + incremental: ready by 05:40; with partitioning, $6,500 a month.</li><li>Tests with write-audit-publish: a bad night keeps yesterday's good numbers.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Report revenue by the region customers were in at the time.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>A typical stack: Fivetran or Debezium for CDC, Snowflake/BigQuery/Databricks SQL, dbt for models, snapshots and tests, Dagster or Airflow for orchestration, a semantic layer (dbt Semantic Layer, Cube, LookML), Looker/Power BI/Tableau for dashboards, Elementary or Monte Carlo for observability.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Building before agreeing requirements.</b></li><li><b>Unclear grain.</b></li><li><b>Type 1 dimensions</b> where history matters.</li><li><b>Full reloads</b> of large tables.</li><li><b>No tests</b> on gold tables.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Trace every design decision to a requirement.</li><li>State the grain of every fact table.</li><li>Use SCD2 where as-was history is needed.</li><li>Load incrementally and partition facts.</li><li>Gate publishing on tests.</li></ol>`
    }
  ],
  recap: [
    "Start from business questions, freshness and budget.",
    "Order-line grain with conformed dimensions serves most questions.",
    "SCD2 enables as-was reporting.",
    "Incremental loads and partitioning control cost.",
    "Tests and WAP protect trust."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "capwarehouse-rows",
      title: "Fact table size",
      instructions: "<p>The retailer sells 1.2 million order lines a day. How many rows will fct_order_lines hold after 5 years (365 days a year), in billions?</p>",
      unit: "billion rows",
      answer: 2.19,
      range: [2.1, 2.3],
      steps: "1.2M × 365 × 5 = 2.19 billion rows.",
      hint: "Daily × days."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "capwarehouse-map",
      title: "Requirement to design",
      instructions: "<p>Match each requirement to the design element that meets it.</p>",
      buckets: ["SCD Type 2", "CDC + incremental", "Partitioning", "Write-audit-publish"],
      items: [
        { text: "Revenue by customer region at order time", bucket: "SCD Type 2", why: "History of attributes." },
        { text: "Dashboard fresh by 07:00", bucket: "CDC + incremental", why: "Small, fast loads." },
        { text: "Queries for last week should not scan five years", bucket: "Partitioning", why: "Pruning." },
        { text: "A bad source night must not reach the board", bucket: "Write-audit-publish", why: "Gate." }
      ],
      hint: "History, freshness, cost, trust."
    },
    {
      kind: "scenario",
      type: "order",
      id: "capwarehouse-steps",
      title: "Delivery order",
      instructions: "<p>Order the delivery steps.</p>",
      items: ["Agree requirements and metrics with stakeholders", "Set up CDC ingestion to raw", "Build staging and the star schema with tests", "Add orchestration, SLOs and monitoring", "Launch dashboards on the semantic layer"],
      hint: "Requirements first, dashboards last.",
      explain: "Each step depends on the previous; dashboards come once data is trustworthy."
    }
  ],
  quiz: [
    { q: "The first decision for a fact table is:", options: ["Its colour", "Its grain", "Its index"], answer: 1, explain: "One row = ?" },
    { q: "As-was reporting needs:", options: ["Type 1 dimensions", "SCD Type 2 dimensions", "No dimensions"], answer: 1, explain: "History." },
    { q: "Which most reduces warehouse load time?", options: ["Full reloads", "Incremental processing", "More dashboards"], answer: 1, explain: "Process changes only." },
    { q: "A semantic layer gives:", options: ["One definition per metric", "Faster disks", "Backups"], answer: 0, explain: "Consistency." },
    { q: "An accumulating snapshot fact tracks:", options: ["A process with milestones, like fulfilment", "Daily balances", "Single events"], answer: 0, explain: "Chapter 9." },
    { q: "WAP protects against:", options: ["Publishing bad data", "Slow queries", "Lost passwords"], answer: 0, explain: "Audit first." }
  ],
  project: {
    id: "capwarehouse-project",
    title: "Design document: retail warehouse",
    kind: "decision",
    instructions: "<p>Write the design for the retailer: 300 stores, online shop (PostgreSQL), store POS files nightly, a product master in an ERP. Business needs as above, plus store managers want hourly sales during the day.</p>",
    prompts: [
      { label: "Ingestion, models (grain, dimensions, facts) and layout.", rows: 6 },
      { label: "Quality, orchestration, SLOs and cost.", rows: 4 }
    ],
    checklist: ["CDC + file ingestion.", "Order-line grain star, SCD2 dims.", "Partitioning/clustering.", "Tests, WAP, contracts.", "Hourly path and SLOs."],
    model: "<p>Ingest: Debezium CDC from PostgreSQL to raw; POS files to object storage then COPY; ERP via Fivetran. Models: stg per source; dim_date, dim_customer (SCD2 region/segment), dim_product (SCD2), dim_store, dim_promo; fct_order_lines (grain: order line), fct_inventory_daily (snapshot), fct_fulfilment (accumulating). Layout: partition by order_date, cluster by store_id. Hourly: online CDC + incremental model every hour for an intraday sales view; stores' POS data joins nightly. Quality: contracts on sources, dbt tests, WAP on gold. Orchestration: Dagster assets triggered by data; SLO fresh by 07:00 on 99% of days. Cost: auto-suspend, incremental models, budget alerts; target $6–8k/month.</p>",
    hint: "Trace each part to a requirement.",
    stretch: ["How would you add a customer lifetime value model?"]
  }
});
