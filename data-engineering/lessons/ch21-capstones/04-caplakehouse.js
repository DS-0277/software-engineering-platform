// Data Engineering · Chapter 21 · Capstone 4: an end-to-end lakehouse
window.LESSONS.push({
  id: "caplakehouse",
  title: "Capstone: an end-to-end lakehouse",
  summary: "Design and run a complete lakehouse: bronze, silver and gold layers on an open table format, data-aware orchestration, quality gates, serving BI and ML, governance and cost, and what happens on a bad night.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company wants one platform for dashboards and machine learning instead of a warehouse plus a separate data lake. Tonight the source export arrives 40 minutes late and has duplicate keys. Will the board dashboard at 07:00 show complete, correct numbers, or partial ones, or a half-written table? This final capstone connects everything in the course.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The <b>medallion</b> layout (chapter 7):</p><ul><li><b>Bronze</b>: raw data as received, append-only, replayable.</li><li><b>Silver</b>: cleaned, typed, deduplicated, conformed.</li><li><b>Gold</b>: business-level facts, dimensions and features for BI and ML.</li></ul><p>On an <b>open table format</b> (Iceberg, Delta, Hudi) every write is an atomic snapshot commit, so readers never see partial results, and time travel allows rollback. <b>Data-aware orchestration</b> runs each layer when its inputs are really ready (chapter 5). <b>Write-audit-publish</b> checks data on a branch before it becomes visible (chapter 4). Catalog, lineage, access policies and SLOs (chapter 20) make the platform governable; partitioning, compaction and compute policies keep it affordable.</p><p>In the diorama, run tonight's pipeline.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Engines share the tables: Spark or Flink for ingestion and heavy transforms, a SQL engine (Trino, Databricks SQL, Snowflake or BigQuery reading Iceberg) for BI, and Python/ML tools reading the same gold tables or a feature store. A shared catalog (Unity Catalog, Polaris, Glue, Nessie) tracks table metadata and permissions across engines.</p><p>Streaming and batch converge: CDC and events append to bronze continuously; silver and gold are updated incrementally (MERGE) on triggers or micro-batches, with the same code paths for backfills.</p><p>Operations: snapshot expiry and compaction jobs, freshness and volume monitors, cost attribution by job tags, and documented recovery: roll back a bad gold commit by time travel, then re-run from silver.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Cron at 02:00, plain Parquet, no audit: partial data, duplicates, and torn reads, done by 03:40.</li><li>Data-aware trigger: complete data by 04:20, still duplicates and torn reads.</li><li>Iceberg + data-aware + WAP: complete, clean and atomic by 04:30.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Build a gold table with a running total.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Databricks (Delta, Unity Catalog, Workflows), Snowflake and BigQuery with Iceberg tables, AWS (S3, Glue, EMR, Athena), Apache Iceberg with Trino and Spark, Nessie or lakeFS for branches, Dagster/Airflow for orchestration, dbt for SQL models, Feast for features.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Plain file folders</b> as tables.</li><li><b>Clock-based triggers</b> for dependent data.</li><li><b>No quality gate</b> before gold.</li><li><b>No snapshot expiry or compaction.</b></li><li><b>Engines with separate, inconsistent catalogs.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep bronze raw and replayable.</li><li>Use an open table format with atomic commits.</li><li>Trigger on data readiness.</li><li>Audit before publishing gold.</li><li>Govern with one catalog, lineage and SLOs.</li></ol>`
    }
  ],
  recap: [
    "Bronze, silver and gold separate raw, clean and business data.",
    "Table formats give atomic commits and time travel.",
    "Data-aware triggers avoid building on partial data.",
    "WAP keeps bad data out of gold.",
    "One catalog lets many engines share tables safely."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "caplakehouse-time",
      title: "Will it make the deadline?",
      instructions: "<p>The export lands at 02:40. Bronze takes 20 min, silver 30, audit 10, gold 40 and the dashboard refresh 10. At what minute past midnight is the dashboard ready? (02:40 = 160.)</p>",
      unit: "minutes after midnight",
      answer: 270,
      range: [270, 270],
      steps: "160 + 20 + 30 + 10 + 40 + 10 = 270 = 04:30.",
      hint: "Add the chain."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "caplakehouse-layer",
      title: "Which layer?",
      instructions: "<p>Place each dataset in its layer.</p>",
      buckets: ["Bronze", "Silver", "Gold"],
      items: [
        { text: "CDC change records exactly as Debezium emitted them", bucket: "Bronze", why: "Raw." },
        { text: "Orders with types fixed and duplicates removed", bucket: "Silver", why: "Clean." },
        { text: "fct_daily_revenue for the board dashboard", bucket: "Gold", why: "Business level." },
        { text: "Customer features for the churn model", bucket: "Gold", why: "Consumer-ready." }
      ],
      hint: "Raw, clean, or business-ready?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "caplakehouse-rollback",
      title: "A bad gold commit",
      instructions: "<p>A bug published wrong numbers to gold at 05:10. The fix is ready at 06:00. What is the fastest safe recovery?</p>",
      options: [
        { text: "Delete the gold table", why: "Breaks every consumer." },
        { text: "Roll gold back to the previous snapshot now, then re-run with the fix from silver", why: "Correct. Time travel restores yesterday's good state immediately." },
        { text: "Leave it until tomorrow", why: "The board sees wrong numbers." }
      ],
      answer: 1,
      hint: "Snapshots."
    }
  ],
  quiz: [
    { q: "Bronze data should be:", options: ["Raw and replayable", "Aggregated", "Deleted daily"], answer: 0, explain: "Source of truth." },
    { q: "Why use Iceberg or Delta over plain Parquet folders?", options: ["Atomic commits and time travel", "Smaller files always", "No metadata"], answer: 0, explain: "Table semantics." },
    { q: "Data-aware triggers prevent:", options: ["Building on partial inputs", "All failures", "Late sources"], answer: 0, explain: "Wait for readiness." },
    { q: "Gold tables serve:", options: ["Only raw storage", "BI and ML consumers", "Logs"], answer: 1, explain: "Business-ready." },
    { q: "A shared catalog lets:", options: ["One engine only", "Many engines use the same tables and permissions", "No governance"], answer: 1, explain: "Unity, Polaris, Glue." },
    { q: "Rolling back a bad commit uses:", options: ["A full restore from tape", "Deleting files by hand", "Time travel to a previous snapshot"], answer: 2, explain: "Snapshots." }
  ],
  project: {
    id: "caplakehouse-project",
    title: "Architecture for a company lakehouse",
    kind: "decision",
    instructions: "<p>Design the lakehouse for a 500-person company: sources (PostgreSQL apps, Kafka events, SaaS tools), consumers (BI for 200 users, two ML teams, finance exports), compliance (GDPR), budget $40k/month. Cover layers, engines, orchestration, quality, governance, cost and recovery.</p>",
    prompts: [
      { label: "Ingestion, layers, formats and engines.", rows: 5 },
      { label: "Orchestration, quality, governance, cost and recovery.", rows: 5 }
    ],
    checklist: ["CDC + streams + SaaS into bronze.", "Iceberg/Delta medallion.", "Data-aware orchestration + WAP.", "Catalog, lineage, PII policy, SLOs.", "Cost controls and rollback plan."],
    model: "<p>Ingest: Debezium CDC and Kafka events to bronze Iceberg (append), SaaS via Fivetran. Silver/gold via dbt on Spark/Trino, incremental MERGE; Iceberg everywhere with a REST catalog (Polaris) shared by Trino (BI), Spark (heavy jobs) and Python (ML). Orchestration: Dagster assets with freshness policies; WAP with Nessie branches before gold. Governance: catalog with column lineage, PII tagged and masked, identity vault for erasure, SLOs on 20 gold tables. Cost: auto-scaling clusters with policies, compaction/snapshot expiry, tags per team, budget alerts. Recovery: time-travel rollback runbook, bronze replay for rebuilds, backups of the catalog.</p>",
    hint: "Raw and replayable, atomic, gated, governed.",
    stretch: ["Where would real-time (seconds) use cases fit?"]
  }
});
