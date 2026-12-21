// Data Engineering · Chapter 4 · ETL, ELT and layered architectures
window.LESSONS.push({
  id: "etl",
  title: "ETL, ELT and the medallion layers",
  summary: "Where transformation happens and why it matters: ETL vs ELT, bronze, silver and gold layers, and keeping raw data so history can be rebuilt.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A transform has had a bug for a month: it kept only USD orders. The fix takes ten minutes. Rebuilding last month is impossible, because the pipeline stored only its output and the source system deletes orders after 7 days. The team must tell finance that a month of international revenue is gone. The bug was small. The design that made it permanent was the real problem.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every pipeline extracts, transforms and loads. The question is the order:</p><ul><li><b>ETL</b> (extract, transform, load): rows are transformed in a separate engine (a Python job, an ETL tool) and only the result is loaded. Common when storage was expensive and warehouses were slow.</li><li><b>ELT</b> (extract, load, transform): raw data is loaded first, then transformed with SQL inside the warehouse or lakehouse. Storage is cheap and engines are fast, so this is now the usual choice.</li></ul><p>ELT is usually organised in <b>layers</b>, often called the <b>medallion architecture</b>:</p><ul><li><b>Bronze</b> (raw, landing): data exactly as received, append-only.</li><li><b>Silver</b> (staging, clean): typed, deduplicated, standardised, one row per real thing.</li><li><b>Gold</b> (marts): business tables and metrics built for a purpose.</li></ul><p>In the diorama, six orders pass through either an ETL or an ELT pipeline with the buggy transform. Then deploy the fix and try to repair last month.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Keeping bronze turns every transform into a <b>pure function of raw data</b>. If silver is wrong, delete it and rebuild from bronze with the fixed code. This is called <b>replayability</b>, and it is the main reason ELT won.</p><p>ETL still has a place: removing personal data before it lands anywhere (privacy), shrinking huge raw feeds that nobody will ever re-read, or loading into systems that cannot transform. Many teams do a little of both: light cleaning in flight (parse, mask secrets), heavy modelling in the warehouse.</p><p>Layers are a convention, not a law. Some teams use <code>raw → staging → intermediate → marts</code>; the important rules are that each layer reads only from layers below it, and that raw is never edited.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Orders: USD $12.00, $8.00, $5.00; EUR €10.00 and €20.00 at 1.1; GBP £10.00 at 1.25. True revenue in USD: 25.00 + 11.00 + 22.00 + 12.50 = <b>$70.50</b>. The buggy transform shows $25.00. With ETL, the EUR and GBP rows were never stored, so after the source purge the month stays at $25.00. With ELT, rebuild silver and gold from bronze: $70.50.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A gold-layer metric is just a well-defined query over silver. Compute paid revenue per day, ignoring unknown amounts.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>ELT stacks: <b>Fivetran</b> or <b>Airbyte</b> to load, <b>dbt</b> or <b>SQLMesh</b> to transform in <b>Snowflake</b>, <b>BigQuery</b>, <b>Databricks</b> or <b>Redshift</b>. Databricks popularised the bronze, silver and gold names. Classic ETL tools include <b>Informatica</b>, <b>Talend</b>, <b>SSIS</b> and <b>AWS Glue</b> jobs; Spark jobs can do either.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Not keeping raw data.</b> Bugs become permanent.</li><li><b>Editing bronze</b> to "fix" data.</li><li><b>Gold reading bronze directly</b>, skipping the cleaning logic.</li><li><b>Business logic in the loader</b>, where nobody can test or replay it.</li><li><b>Keeping raw personal data forever</b> without a retention policy.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Land raw data append-only and keep it as long as policy allows.</li><li>Make every downstream table rebuildable from raw.</li><li>Clean once, in silver; model for use, in gold.</li><li>Mask or drop sensitive fields as early as policy requires.</li><li>Test a full rebuild now and then, before you need it.</li></ol>`
    }
  ],
  recap: [
    "ETL transforms before loading; ELT loads raw first and transforms inside the warehouse.",
    "Bronze holds raw data, silver clean data, gold business tables.",
    "Keeping raw data makes bugs fixable: rebuild from bronze.",
    "Each layer reads only from layers below it.",
    "ETL still fits privacy masking and shrinking huge feeds."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "etl-storage",
      title: "Cost of keeping raw",
      instructions: "<p>Raw data grows by 50 GB a day. Object storage costs $0.02 per GB-month. After a full year, what is the monthly storage bill for one year of raw data, in dollars?</p>",
      unit: "dollars per month",
      answer: 365,
      range: [360, 370],
      steps: "50 GB × 365 days = 18,250 GB. 18,250 × $0.02 = $365 a month.",
      hint: "Total GB after a year, times the price per GB-month."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "etl-layers",
      title: "Which layer?",
      instructions: "<p>Put each table in its layer.</p>",
      buckets: ["Bronze", "Silver", "Gold"],
      items: [
        { text: "Stripe API responses as JSON, exactly as received", bucket: "Bronze", why: "Raw and untouched." },
        { text: "Orders with types cast, duplicates removed, amounts in USD", bucket: "Silver", why: "Cleaned and standardised." },
        { text: "Monthly recurring revenue by plan", bucket: "Gold", why: "A business metric." },
        { text: "Customers deduplicated to one row per customer", bucket: "Silver", why: "One row per real thing." },
        { text: "CDC change events from PostgreSQL", bucket: "Bronze", why: "As captured." }
      ],
      hint: "Raw, clean, or built for a business question?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "etl-when",
      title: "When ETL still fits",
      instructions: "<p>Which case is the best reason to transform before loading?</p>",
      options: [
        { text: "Card numbers must never be stored anywhere in the platform", why: "Correct. Masking in flight keeps them out of every layer." },
        { text: "The team prefers Python to SQL", why: "A preference, not a design reason." },
        { text: "The warehouse is fast", why: "That argues for ELT." }
      ],
      answer: 0,
      hint: "What must never land?"
    }
  ],
  quiz: [
    { q: "In ELT, where does transformation happen?", options: ["Before extraction", "In the source database", "Inside the warehouse or lakehouse, after loading raw data"], answer: 2, explain: "Load first, then transform with SQL." },
    { q: "What does the bronze layer hold?", options: ["Business metrics", "Deleted rows", "Raw data exactly as received"], answer: 2, explain: "Bronze is raw and append-only." },
    { q: "Why is keeping raw data valuable?", options: ["It is faster to query", "Downstream tables can be rebuilt after a bug fix", "It removes duplicates"], answer: 1, explain: "Replayability." },
    { q: "Which layer holds one clean row per real-world thing?", options: ["Bronze", "Silver", "None"], answer: 1, explain: "Silver cleans and deduplicates." },
    { q: "What should gold tables read from?", options: ["Silver (or other gold) tables", "Bronze directly", "Source databases"], answer: 0, explain: "Each layer reads from the one below." },
    { q: "A good reason for ETL today is:", options: ["Saving disk space on a laptop", "Avoiding SQL", "Removing sensitive data before it lands"], answer: 2, explain: "Privacy requirements." }
  ],
  project: {
    id: "etl-project",
    title: "Design the layers for a shop",
    kind: "decision",
    instructions: "<p>A shop has PostgreSQL orders, Stripe payments and Google Analytics events. Design the bronze, silver and gold layers, and how you would recover from a transform bug found after three months.</p>",
    prompts: [
      { label: "List the tables in each layer and what each one guarantees.", rows: 5 },
      { label: "How would you rebuild after a bug, and what must be true for that to work?", rows: 4 }
    ],
    checklist: ["Bronze is raw and append-only.", "Silver has one row per real thing.", "Gold answers named business questions.", "I described a rebuild from bronze."],
    model: "<p>Bronze: raw_orders (CDC events), raw_stripe_charges (JSON), raw_ga_events. Silver: orders (latest state per order), payments (one row per charge, USD), sessions (one row per session). Gold: daily_revenue, conversion_funnel, customer_lifetime_value. To recover, deploy the fix, rebuild the affected silver tables and everything downstream from bronze (dbt build --full-refresh for that lineage), compare before and after, then announce the restated numbers. This works only if bronze keeps at least as much history as you may need to restate.</p>",
    hint: "Each layer reads only from the layer below.",
    stretch: ["How long should bronze be kept, and who decides?"]
  }
});
