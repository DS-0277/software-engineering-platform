// Data Engineering · Chapter 7 · Lakes, warehouses and lakehouses
window.LESSONS.push({
  id: "lakehouse",
  title: "Data lakes, warehouses and lakehouses",
  summary: "Where analytical data lives: the data warehouse, the data lake, the two-tier pattern and the lakehouse, with the medallion (bronze, silver, gold) layout.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Finance wants a dashboard that never shows half-loaded numbers. Data scientists want years of history as files their Python tools can read. The platform team wants to keep raw JSON and images cheaply, in case they need reprocessing. Legal needs to delete one customer from everything within 30 days. A single design has to serve all four, and the common answer for a decade (copy data from a lake into a warehouse) brought its own problems.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li>A <b>data warehouse</b> (Snowflake, BigQuery, Amazon Redshift, Azure Synapse) stores structured tables in its own managed storage, with SQL, transactions and fast queries. It is excellent for BI. Data has to be loaded into it, and other tools reach it through the warehouse.</li><li>A <b>data lake</b> is files in cheap object storage (Amazon S3, Azure Data Lake Storage, Google Cloud Storage): any format, any size, readable by any engine. Plain folders of files have no transactions, no reliable updates or deletes, and no schema enforcement, so lakes often turned into "data swamps".</li><li>The <b>two-tier</b> pattern keeps raw data in the lake and loads a curated copy into a warehouse. It works, but there are two copies, two pipelines, and two versions of the truth when a sync fails.</li><li>A <b>lakehouse</b> adds an <b>open table format</b> (Apache Iceberg, Delta Lake, Apache Hudi) on top of lake files. The table format brings transactions, deletes, schema evolution and time travel. Many engines (Spark, Trino, Flink, Snowflake, BigQuery, DuckDB) can query the same tables.</li></ul><p>In the diorama, choose an architecture and see which teams it serves.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Most platforms organise data in layers, often called the <b>medallion architecture</b>:</p><ul><li><b>Bronze</b> (raw): data as it arrived, kept for replay.</li><li><b>Silver</b> (clean): deduplicated, typed, conformed tables.</li><li><b>Gold</b> (serving): business-level models and aggregates for dashboards and ML features.</li></ul><p>The line between warehouse and lakehouse is blurring. Warehouses now read and write Iceberg tables in your own storage, and lakehouse platforms (Databricks, and engines such as Trino and Dremio) offer warehouse-grade SQL. The questions that matter are: who owns the storage, which engines can read it, and how many copies you keep.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Warehouse only: BI and deletes are met; raw files and direct ML access are not (2 of 4).</li><li>Plain lake: raw files and ML are met; consistent BI tables and reliable deletes are not (2 of 4).</li><li>Lake + warehouse: all 4, with 2 copies. When the nightly copy fails, finance sees yesterday's numbers.</li><li>Lakehouse: all 4 with 1 copy, because every engine reads the same Iceberg or Delta tables.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Gold tables are business-ready aggregates. Build one: paid revenue per customer region.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Lakehouse platforms: <b>Databricks</b> (Delta Lake, Unity Catalog), <b>Snowflake</b> with Iceberg tables, <b>BigQuery</b> with BigLake, <b>AWS</b> (S3 Tables, Glue, Athena, EMR), <b>Microsoft Fabric</b> (OneLake, Delta), open-source <b>Trino</b>, <b>Spark</b> and <b>Dremio</b>. Catalogs (Unity Catalog, AWS Glue, Apache Polaris, Nessie) track where tables live.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>A lake with no table format</b>: no transactions, no deletes.</li><li><b>Copies everywhere</b>, each slightly different.</li><li><b>Skipping the raw layer</b>, so nothing can be replayed.</li><li><b>Choosing by brand</b> instead of by workloads and data ownership.</li><li><b>No catalog</b>, so nobody can find tables.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep raw data in open formats in storage you control.</li><li>Use an open table format for curated tables.</li><li>Organise layers (bronze, silver, gold) with clear owners.</li><li>Minimise copies; let engines share tables through a catalog.</li><li>Pick engines per workload, not one engine for everything.</li></ol>`
    }
  ],
  recap: [
    "Warehouses: managed SQL tables, great for BI.",
    "Lakes: cheap files in any format, readable by any engine, but no transactions on their own.",
    "Two-tier (lake + warehouse) means two copies to keep in sync.",
    "Lakehouses add Iceberg, Delta or Hudi tables to the lake.",
    "Bronze, silver and gold layers organise data by readiness."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "lakehouse-copies",
      title: "Cost of copies",
      instructions: "<p>A company keeps 400 TB in its lake and a full curated copy of 150 TB in a warehouse. Storage costs about $23 per TB per month in both. How much a month does the second copy cost?</p>",
      unit: "$ per month",
      answer: 3450,
      range: [3400, 3500],
      steps: "150 TB × $23 = $3,450 a month, before the cost of the pipelines that keep it in sync.",
      hint: "Only the copy counts."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "lakehouse-layer",
      title: "Which layer?",
      instructions: "<p>Place each dataset in its medallion layer.</p>",
      buckets: ["Bronze", "Silver", "Gold"],
      items: [
        { text: "Raw API responses as JSON, exactly as received", bucket: "Bronze", why: "Untouched raw data." },
        { text: "Orders deduplicated with proper types", bucket: "Silver", why: "Cleaned and conformed." },
        { text: "Monthly revenue by region for the board", bucket: "Gold", why: "Business-ready aggregate." },
        { text: "CDC change records from the orders database", bucket: "Bronze", why: "Raw change feed." },
        { text: "Customer dimension with one row per customer", bucket: "Silver", why: "Clean, conformed entity." }
      ],
      hint: "Raw, cleaned, or business-ready?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "lakehouse-pick",
      title: "Pick an architecture",
      instructions: "<p>A startup has 2 TB of structured data, five analysts, and no ML or raw files. What should it start with?</p>",
      options: [
        { text: "A managed cloud warehouse", why: "Correct. Simple and fast for structured BI; it can adopt open tables later." },
        { text: "A self-built Hadoop cluster", why: "Far too much to run for 2 TB." },
        { text: "Lake plus warehouse with two copies", why: "Unneeded complexity." }
      ],
      answer: 0,
      hint: "Match the platform to today's needs."
    }
  ],
  quiz: [
    { q: "What does an open table format add to a data lake?", options: ["Transactions, deletes, schema evolution and time travel", "Faster disks", "Dashboards"], answer: 0, explain: "Iceberg, Delta, Hudi." },
    { q: "A weakness of the two-tier lake + warehouse pattern is:", options: ["It cannot store data", "Two copies that can drift apart", "No SQL"], answer: 1, explain: "Two pipelines, two truths." },
    { q: "What is the bronze layer?", options: ["Final dashboards", "Raw data as it arrived", "Deleted data"], answer: 1, explain: "Kept for replay." },
    { q: "Where does a data lake store data?", options: ["Only in RAM", "In a spreadsheet", "Files in object storage"], answer: 2, explain: "S3, ADLS, GCS." },
    { q: "Why do lakes without table formats become swamps?", options: ["They are too small", "No schema, transactions or reliable updates", "They are too fast"], answer: 1, explain: "Quality and trust erode." },
    { q: "Which can query the same Iceberg table?", options: ["Spark, Trino, Snowflake and others", "Only one engine", "None"], answer: 0, explain: "Open format, many engines." }
  ],
  project: {
    id: "lakehouse-project",
    title: "Design the analytics platform",
    kind: "decision",
    instructions: "<p>A retailer has 300 TB of clickstream JSON, 5 TB of order and product tables, a BI team using dashboards, a data science team training models in Python, and a legal duty to delete customers on request. Design the platform.</p>",
    prompts: [
      { label: "Storage, table format and engines.", rows: 4 },
      { label: "Layers, ownership and how deletes work.", rows: 4 }
    ],
    checklist: ["Raw data in open formats in your storage.", "An open table format for curated tables.", "BI and ML served from the same tables.", "Deletes handled by the table format.", "Medallion layers with owners."],
    model: "<p>Object storage holds bronze (raw JSON, CDC files). Silver and gold are Iceberg (or Delta) tables in the same storage, registered in one catalog. Spark builds silver and gold; a warehouse engine (Snowflake, BigQuery or Databricks SQL) reads gold for dashboards without copying; data scientists read silver and gold from Python. Customer deletes run as row-level DELETEs on Iceberg tables, followed by snapshot expiry so the old files really disappear; raw bronze is kept for 30 days only, or stored with customer data encrypted per customer so keys can be destroyed.</p>",
    hint: "One copy, many engines.",
    stretch: ["How do you make sure a deleted customer is also gone from old snapshots?"]
  }
});
