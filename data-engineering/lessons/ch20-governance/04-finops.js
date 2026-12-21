// Data Engineering · Chapter 20 · FinOps for data platforms
window.LESSONS.push({
  id: "finops",
  title: "FinOps for data platforms",
  summary: "Control the cost of data platforms: how warehouses, lakes and streaming are billed, cost attribution with tags, the biggest sources of waste, unit economics, budgets and commitments.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A warehouse bill grows from $20,000 to $60,000 a month in a year. Nobody can say which team or pipeline caused it. Finance asks for cuts, and the first proposal is to delete dashboards people use. Most of the money is actually spent on idle compute, full scans and duplicated work. FinOps brings engineering, finance and product together to spend on purpose.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Know how you are billed:</p><ul><li><b>Compute</b>: warehouse credits per second of running clusters (Snowflake, Databricks SQL), bytes scanned or slots (BigQuery), instance hours (Spark, Redshift provisioned).</li><li><b>Storage</b>: per TB-month, with cheaper tiers for cold data; time travel and snapshots add to it.</li><li><b>Data transfer</b>: cross-region and internet egress.</li><li><b>Streaming</b>: brokers, partitions and retention.</li></ul><p>Then <b>attribute</b>: tag warehouses, jobs and queries with team and pipeline; report cost per tag weekly. Attack the biggest lines: idle compute (auto-suspend), scans (partitioning, clustering, incremental models), duplicated pipelines (shared models), oversized dev and CI. Only then buy <b>commitments</b> for the steady remainder.</p><p>In the diorama, halve a warehouse bill.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Unit economics</b> make cost meaningful: cost per 1,000 orders processed, per dashboard view, per model trained. A rising bill with a falling unit cost is growth; a rising unit cost is waste.</p><p>Guardrails: budgets and alerts per team, resource monitors that suspend runaway warehouses, query timeouts, maximum bytes billed (BigQuery), and cost checks in CI for dbt models that change materialisation.</p><p>Storage hygiene: lifecycle rules to infrequent-access and archive tiers, expire old snapshots, drop unused tables found through the catalog's usage data (lesson 20.1). Avoid cross-region traffic by keeping compute next to data.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Commitment alone: $48,000.</li><li>Auto-suspend + pruning: $33,300.</li><li>+ one shared customer model: $27,900, under target with no commitment.</li><li>Everything plus a commitment on the remainder: $19,000.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Attribute compute cost to pipeline stages.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Snowflake resource monitors, ACCOUNT_USAGE views and query tags; BigQuery INFORMATION_SCHEMA.JOBS, reservations and maximum bytes billed; Databricks system tables and cluster policies; AWS Cost Explorer, Budgets and cost allocation tags; FinOps Foundation framework; tools such as Select.dev, Vantage, and Kubecost.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>No tagging</b>, so no attribution.</li><li><b>Commitments before removing waste.</b></li><li><b>Cutting useful work</b> instead of waste.</li><li><b>Idle clusters and oversized dev environments.</b></li><li><b>Ignoring storage and egress.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Tag everything and report cost by team and pipeline.</li><li>Fix the biggest waste first: idle, scans, duplication.</li><li>Track unit costs, not only totals.</li><li>Set budgets, monitors and guardrails.</li><li>Commit only to the steady baseline.</li></ol>`
    }
  ],
  recap: [
    "Know how compute, storage and transfer are billed.",
    "Attribute costs with tags.",
    "Idle compute and full scans are the usual top waste.",
    "Unit economics separate growth from waste.",
    "Commit after cleaning up."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "finops-idle",
      title: "Idle warehouse cost",
      instructions: "<p>A warehouse costs $16 per hour while running. It runs 24 hours a day but is busy only 6. How much a month (30 days) does auto-suspend save, roughly?</p>",
      unit: "$",
      answer: 8640,
      range: [8600, 8700],
      steps: "18 idle hours × $16 × 30 = $8,640.",
      hint: "Idle hours × rate × days."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "finops-lever",
      title: "Which lever?",
      instructions: "<p>Match each finding to a fix.</p>",
      buckets: ["Auto-suspend", "Partitioning or clustering", "Lifecycle tiering"],
      items: [
        { text: "BI warehouse runs all night with no queries", bucket: "Auto-suspend", why: "Idle compute." },
        { text: "Daily query scans 3 years of events to show 7 days", bucket: "Partitioning or clustering", why: "Pruning." },
        { text: "500 TB of raw logs older than a year, rarely read", bucket: "Lifecycle tiering", why: "Cold storage." },
        { text: "Dev warehouse left running over weekends", bucket: "Auto-suspend", why: "Idle compute." }
      ],
      hint: "Idle, scanning, or cold?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "finops-unit",
      title: "Is it waste?",
      instructions: "<p>The bill rose 40% this quarter while orders processed rose 60%. What does that suggest?</p>",
      options: [
        { text: "Cost per order fell: this is efficient growth", why: "Correct. Unit cost dropped about 12%." },
        { text: "Waste is growing fast", why: "Unit cost fell." },
        { text: "Nothing can be concluded", why: "Unit economics can." }
      ],
      answer: 0,
      hint: "Cost per unit."
    }
  ],
  quiz: [
    { q: "FinOps is about:", options: ["Spending on purpose with shared accountability", "Cutting all costs", "Buying hardware"], answer: 0, explain: "Engineering + finance." },
    { q: "Cost attribution needs:", options: ["More warehouses", "Backups", "Tags on resources and queries"], answer: 2, explain: "Who spends." },
    { q: "Usually the first fix:", options: ["Buying commitments", "Idle compute and full scans", "Deleting dashboards"], answer: 1, explain: "Waste first." },
    { q: "Unit economics example:", options: ["Total bill", "Cost per 1,000 orders", "Number of tables"], answer: 1, explain: "Per unit." },
    { q: "BigQuery's guardrail per query:", options: ["Auto-suspend", "VACUUM", "Maximum bytes billed"], answer: 2, explain: "Caps scans." },
    { q: "When to buy commitments?", options: ["After removing waste, for the steady baseline", "First", "Never"], answer: 0, explain: "Don't discount waste." }
  ],
  project: {
    id: "finops-project",
    title: "A cost programme for a data platform",
    kind: "decision",
    instructions: "<p>Snowflake ($45k/month), S3 (2 PB, $40k/month), Kafka ($15k/month). No tags, one shared account. Leadership wants 30% lower cost in two quarters without losing capabilities. Plan it.</p>",
    prompts: [
      { label: "Attribution and the top three levers per system.", rows: 5 },
      { label: "Guardrails and how you track success.", rows: 3 }
    ],
    checklist: ["Tagging and weekly reports.", "Warehouse waste fixes.", "Storage tiering and cleanup.", "Kafka retention/partition right-sizing.", "Unit cost tracking and budgets."],
    model: "<p>Month 1: query tags and warehouse-per-team, S3 bucket tags, Kafka topic owners; weekly cost report. Snowflake: auto-suspend 60 s, cluster/incremental the top 10 costly models, kill duplicate pipelines (target −40%). S3: lifecycle raw data to Infrequent Access after 30 days and Glacier after 180; expire Iceberg snapshots; delete unowned unused datasets (target −35%). Kafka: reduce retention from 30 to 7 days where the lake holds history, right-size partitions and brokers (target −25%). Guardrails: resource monitors, team budgets with alerts, dbt CI cost check. Track cost per 1,000 orders monthly.</p>",
    hint: "Attribute, cut waste, then guard.",
    stretch: ["Which commitments would you buy afterwards, and for how much?"]
  }
});
