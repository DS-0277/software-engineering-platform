// Data Engineering · Chapter 7 · Inside cloud warehouse engines
window.LESSONS.push({
  id: "warehouse",
  title: "Inside cloud warehouse engines",
  summary: "How Snowflake, BigQuery, Redshift and Databricks SQL work: MPP execution, separated storage and compute, caching, workload isolation, and controlling cost.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Every morning the BI team complains that dashboards hang for an hour. At the same time, finance complains about the warehouse bill. Both have the same cause: one always-on warehouse runs the heavy nightly ELT job and the morning dashboards together, and it is billed all night while nobody uses it.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Cloud warehouses are <b>massively parallel processing</b> (MPP) engines: a query is split into fragments that run on many nodes at once, over columnar storage, with pruning and vectorised execution.</p><p>Most modern warehouses <b>separate storage from compute</b>:</p><ul><li>Data lives once, in cloud object storage, in the engine's columnar format (or open Iceberg tables).</li><li>Compute clusters (Snowflake <b>virtual warehouses</b>, Databricks <b>SQL warehouses</b>, Redshift Serverless) are started, resized and stopped independently, and billed while they run.</li><li>BigQuery goes further: it is <b>serverless</b>, billing per byte scanned or per reserved slot.</li></ul><p>This lets you give each workload its own compute (<b>workload isolation</b>), size each to its job, and <b>auto-suspend</b> when idle.</p><p>In the diorama, size the ELT warehouse, isolate dashboards, and turn on auto-suspend.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Doubling a warehouse's size roughly halves the time of a large, parallel job and doubles its hourly rate, so the cost of the job stays about the same while it finishes sooner. Small queries do not speed up much: they are limited by latency, not compute.</p><p>Caches matter: a <b>result cache</b> returns identical queries instantly, and local SSD caches keep recently read data near compute. <b>Multi-cluster</b> warehouses add clusters when many users queue and remove them later. Materialised views and search optimisation precompute answers to frequent queries.</p><p>Cost control: auto-suspend and auto-resume, resource monitors and budgets, tagging queries by team, and in BigQuery, partitioning and clustering to cut bytes scanned. Redshift provisioned clusters, in contrast, are billed while they exist unless paused, and use distribution and sort keys you design.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>ELT needs 4 credit-hours; dashboards run 8 hours a day.</p><ul><li>One Small warehouse, always on: ELT ends 09:00, dashboards wait 90 minutes, 48 credits a day.</li><li>Same with auto-suspend: 17 credits, but still a 90-minute wait.</li><li>Separate Medium ELT and Small BI warehouses, auto-suspend: ELT ends 08:00, dashboards answer in seconds, 20 credits a day. A Large ELT warehouse also costs 20, finishing at 07:30.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Warehouses expose query and session history as tables. Count active sessions per role and find the oldest one.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Snowflake</b>: <code>CREATE WAREHOUSE … AUTO_SUSPEND = 60</code>, <code>QUERY_HISTORY</code>, resource monitors. <b>BigQuery</b>: on-demand per TB scanned or slot reservations, <code>INFORMATION_SCHEMA.JOBS</code>, <code>maximum_bytes_billed</code>. <b>Redshift</b>: provisioned RA3 or Serverless, WLM queues, distribution and sort keys. <b>Databricks SQL</b>: serverless SQL warehouses, Photon engine. <b>ClickHouse</b> and <b>DuckDB</b> are fast open-source alternatives for many workloads.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>One warehouse for everything.</b></li><li><b>No auto-suspend</b>, or a suspend time of hours.</li><li><b>Oversizing for small queries</b> that cannot use the extra compute.</li><li><b>SELECT * on wide tables</b> in pay-per-byte engines.</li><li><b>No budgets or alerts</b> until the invoice arrives.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Separate compute by workload: ELT, BI, data science.</li><li>Auto-suspend after a minute or two of idleness.</li><li>Size up for big batch jobs; scale out (multi-cluster) for many users.</li><li>Partition, cluster and select only needed columns.</li><li>Set budgets, monitors and per-team cost tags.</li></ol>`
    }
  ],
  recap: [
    "Warehouses are MPP engines over columnar storage.",
    "Separated storage and compute lets each workload get its own cluster.",
    "Bigger compute finishes big jobs faster at about the same cost.",
    "Auto-suspend stops paying for idle compute.",
    "Budgets and query history keep costs visible."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "warehouse-idle",
      title: "Cost of never suspending",
      instructions: "<p>A warehouse costs 4 credits an hour and is actually busy 6 hours a day. A credit costs $3. How many dollars a month (30 days) does leaving it on all day waste?</p>",
      unit: "$",
      answer: 6480,
      range: [6400, 6560],
      steps: "Idle hours: 24 − 6 = 18 a day. 18 × 4 credits × $3 × 30 days = $6,480.",
      hint: "Only the idle hours are waste."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "warehouse-scale",
      title: "Up or out?",
      instructions: "<p>At 09:00, 80 analysts run small dashboard queries and many queue. Each query alone takes 2 seconds. What helps most?</p>",
      options: [
        { text: "Scale up to the largest size", why: "Small queries barely speed up; queueing stays." },
        { text: "Turn off auto-suspend", why: "Unrelated to queueing." },
        { text: "Scale out: a multi-cluster warehouse that adds clusters when queries queue", why: "Correct. The problem is concurrency, not query size." }
      ],
      answer: 2,
      hint: "Many small queries, or one big one?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "warehouse-cost",
      title: "Cost lever",
      instructions: "<p>Which lever fits each situation?</p>",
      buckets: ["Auto-suspend", "Workload isolation", "Scan less data"],
      items: [
        { text: "Warehouse billed overnight with no queries", bucket: "Auto-suspend", why: "Stop paying for idle." },
        { text: "Dashboards slow whenever ELT runs", bucket: "Workload isolation", why: "Separate compute." },
        { text: "BigQuery bill driven by SELECT * on a 20 TB table", bucket: "Scan less data", why: "Pay-per-byte engine." },
        { text: "Data science notebooks starving the BI warehouse", bucket: "Workload isolation", why: "Give them their own." }
      ],
      hint: "Idle, contention, or bytes?"
    }
  ],
  quiz: [
    { q: "What does separating storage and compute allow?", options: ["Independent compute clusters over the same data", "Storing data twice", "No SQL"], answer: 0, explain: "Size and isolate freely." },
    { q: "Doubling warehouse size for a large parallel job roughly:", options: ["Doubles the cost and time", "Halves the time at about the same cost", "Does nothing"], answer: 1, explain: "Twice the rate for half the time." },
    { q: "What does auto-suspend do?", options: ["Deletes data", "Stops billing when the warehouse is idle", "Pauses queries"], answer: 1, explain: "Resumes on demand." },
    { q: "BigQuery on-demand pricing is based on:", options: ["Rows returned", "Number of tables", "Bytes scanned"], answer: 2, explain: "Scan less, pay less." },
    { q: "What does MPP mean?", options: ["Multi-primary protocol", "Massively parallel processing", "Managed private platform"], answer: 1, explain: "Queries split over many nodes." },
    { q: "Many users queueing small queries calls for:", options: ["A bigger single cluster", "Scaling out with more clusters", "Fewer users"], answer: 1, explain: "Concurrency." }
  ],
  project: {
    id: "warehouse-project",
    title: "Halve the warehouse bill",
    kind: "decision",
    instructions: "<p>A company spends $60,000 a month on one Snowflake XL warehouse that never suspends. It runs ELT (3 hours a night), 40 BI users (business hours), and data scientists' ad-hoc queries. Plan how to cut the bill in half without slowing anyone down.</p>",
    prompts: [
      { label: "New warehouses, sizes and settings.", rows: 4 },
      { label: "Monitoring and guardrails.", rows: 3 }
    ],
    checklist: ["Separate warehouses for ELT, BI and data science.", "Auto-suspend on all.", "BI scales out for concurrency.", "Budgets and alerts per warehouse.", "Expected savings estimated."],
    model: "<p>ELT: an XL warehouse that runs 3 hours and suspends (about 12.5% of a 24-hour XL). BI: a Medium multi-cluster warehouse (1–3 clusters) during business hours, auto-suspend 60 s. Data science: a Medium warehouse with auto-suspend and a statement timeout. Resource monitors per warehouse at 80% and 100% of budget, query tags per team, and a weekly review of the most expensive queries. Removing about 18 idle XL hours a day alone cuts most of the bill: well over half.</p>",
    hint: "Idle time is usually the biggest waste.",
    stretch: ["How would you charge each team for its own usage?"]
  }
});
