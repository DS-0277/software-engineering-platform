// Data Engineering · final exam (five questions from each chapter).
window.FINAL_QUIZ = {
  title: 'Data Engineering final exam',
  summary: 'Questions from every chapter. Pass with 70% or more.',
  questions: [
    // 1 Foundations
    { q: "A table has one row per order line. What does COUNT(*) count?", options: ["Order lines", "Orders", "Customers"], answer: 0, explain: "COUNT(*) counts rows, and each row is a line." },
    { q: "What is a data contract?", options: ["A cloud billing agreement", "A producer's published promise about schema, meaning and freshness", "A database licence"], answer: 1, explain: "It lets consumers depend on data safely." },
    { q: "An hourly job takes 5 minutes. What is the worst-case delay before new data appears?", options: ["About 65 minutes", "5 minutes", "60 minutes exactly"], answer: 0, explain: "Up to 60 minutes of waiting plus 5 of processing." },
    { q: "Which role usually owns pipelines that move and model data?", options: ["Data engineer", "UX designer", "Network engineer"], answer: 0, explain: "Data scientists and analysts consume the results." },
    { q: "Why keep raw data after transforming it?", options: ["To slow queries down", "Because transforms delete it", "To replay and rebuild when logic changes"], answer: 2, explain: "Raw data makes backfills possible." },
    // 2 Formats and ingestion sources
    { q: "Which change to an event schema is usually backward compatible?", options: ["Renaming a field", "Adding an optional field", "Changing cents to dollars"], answer: 1, explain: "Old readers ignore a new optional field." },
    { q: "Why are columnar formats like Parquet fast for analytics?", options: ["Queries read only the columns they need", "They store rows in order", "They have no compression"], answer: 0, explain: "Column pruning and compression." },
    { q: "Change data capture (CDC) reads changes from:", options: ["Nightly full exports", "The database's transaction log", "Screenshots of dashboards"], answer: 1, explain: "Debezium reads the WAL or binlog." },
    { q: "Parquet row group statistics allow:", options: ["Skipping row groups that cannot match a filter", "Encrypting data", "Faster inserts"], answer: 0, explain: "Min/max pruning." },
    { q: "A schema registry enforces:", options: ["Compatibility rules between schema versions", "Query speed", "Backups"], answer: 0, explain: "Prevents breaking changes." },
    // 3 Ingestion and ETL
    { q: "An idempotent load is one that:", options: ["Runs only once", "Never fails", "Gives the same result when run twice"], answer: 2, explain: "Safe to retry." },
    { q: "ELT differs from ETL in that:", options: ["Nothing is transformed", "Transformation happens inside the warehouse after loading", "It uses no SQL"], answer: 1, explain: "Load first, transform in place." },
    { q: "A high-water mark in incremental loading is:", options: ["The latest value already loaded, like an updated_at", "The disk limit", "The biggest table"], answer: 0, explain: "Next run starts after it." },
    { q: "Why replay from raw data instead of patching outputs?", options: ["It is always faster", "It rebuilds results consistently with fixed logic", "Outputs cannot be edited"], answer: 1, explain: "One source of truth." },
    { q: "Managed connectors such as Fivetran are best for:", options: ["Standard SaaS and database sources", "Custom in-house protocols only", "Real-time trading"], answer: 0, explain: "Buy for the common cases." },
    // 4 Transformation and quality
    { q: "Write-audit-publish means:", options: ["Publish then audit", "Write twice", "Write to staging, run checks, then publish"], answer: 2, explain: "Bad data never becomes visible." },
    { q: "A dbt test of 'unique' on order_id checks:", options: ["No duplicate order_ids", "The column exists", "The table is fast"], answer: 0, explain: "Data tests." },
    { q: "Which is a data quality dimension?", options: ["Completeness", "Colour", "Latency of the network"], answer: 0, explain: "Also accuracy, freshness, validity." },
    { q: "Staging models in dbt should:", options: ["Clean and rename source data one-to-one", "Contain all business logic", "Be dashboards"], answer: 0, explain: "Layered models." },
    { q: "Quarantining bad rows means:", options: ["Deleting them silently", "Moving them aside for review while good rows proceed", "Stopping all pipelines"], answer: 1, explain: "Keep good data flowing." }
  ]
};
