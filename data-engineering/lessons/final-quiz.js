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
    { q: "Quarantining bad rows means:", options: ["Deleting them silently", "Moving them aside for review while good rows proceed", "Stopping all pipelines"], answer: 1, explain: "Keep good data flowing." },
    // 5 Orchestration
    { q: "In a DAG, the critical path is:", options: ["The first task", "The task with most retries", "The longest chain of dependent tasks"], answer: 2, explain: "It bounds total runtime." },
    { q: "Why should a daily job read its logical date rather than CURRENT_DATE?", options: ["Backfills and catch-up runs load the right day", "It is faster", "CURRENT_DATE is invalid"], answer: 0, explain: "Deterministic runs." },
    { q: "Data-aware triggers start a job when:", options: ["A fixed clock time arrives", "Someone clicks a button", "Its input data is ready"], answer: 2, explain: "Avoids building on partial data." },
    { q: "Retries are safe only if tasks are:", options: ["Long-running", "Written in Python", "Idempotent"], answer: 2, explain: "Re-running must not duplicate." },
    { q: "Which tool is a workflow orchestrator?", options: ["Airflow", "Parquet", "PostgreSQL"], answer: 0, explain: "Also Dagster, Prefect." },
    // 6 Streaming
    { q: "Kafka keeps per-key ordering by:", options: ["Sorting topics nightly", "Sending all messages with a key to one partition", "Using one consumer"], answer: 1, explain: "Partitioning by key." },
    { q: "A watermark in stream processing estimates:", options: ["How far event time has progressed", "Disk usage", "The number of consumers"], answer: 0, explain: "Decides when windows close." },
    { q: "Consumers in one group share work by:", options: ["Each reading everything", "Taking turns per hour", "Splitting partitions among them"], answer: 2, explain: "One partition, one consumer in a group." },
    { q: "Event time differs from processing time because:", options: ["Clocks are always equal", "Events can arrive late or out of order", "Processing time is fake"], answer: 1, explain: "Mobile and network delays." },
    { q: "Exactly-once results usually combine:", options: ["No retries", "Faster disks", "At-least-once delivery with idempotent or transactional sinks"], answer: 2, explain: "Deduplicate effects." },
    // 7 Lakes, lakehouses and Big Data
    { q: "Table formats like Iceberg add to Parquet files:", options: ["Faster networks", "Row-level locks for OLTP", "Atomic commits, snapshots and schema evolution"], answer: 2, explain: "Tables on object storage." },
    { q: "Partition pruning means:", options: ["Deleting old partitions", "Skipping partitions that cannot match a filter", "Merging small files"], answer: 1, explain: "Read less." },
    { q: "A shuffle in Spark is:", options: ["Randomising row order for fun", "A backup", "Redistributing data across the cluster by key"], answer: 2, explain: "Joins and aggregations need it." },
    { q: "Too many small files in a lake cause:", options: ["Faster reads", "Lower costs", "Slow listing and query planning"], answer: 2, explain: "Compact them." },
    { q: "Big Data is usually described by:", options: ["Volume, velocity and variety", "Only table count", "Server brand"], answer: 0, explain: "The three Vs, plus veracity and value." },
    // 8 Relational modelling
    { q: "A foreign key guarantees:", options: ["Faster queries", "Referenced rows exist", "Unique values"], answer: 1, explain: "Referential integrity." },
    { q: "Third normal form removes:", options: ["All joins", "Non-key attributes depending on other non-key attributes", "Primary keys"], answer: 1, explain: "Transitive dependencies." },
    { q: "A surrogate key is:", options: ["A meaningless generated identifier", "An email address", "A composite of all columns"], answer: 0, explain: "Stable, independent of business data." },
    { q: "Denormalising is justified when:", options: ["Always", "Measured read performance needs it and consistency is handled", "Never"], answer: 1, explain: "Trade-off." },
    { q: "In an ER diagram, a many-to-many relationship becomes:", options: ["One column", "Two databases", "A junction table"], answer: 2, explain: "Associative table." },
    // 9 Dimensional modelling
    { q: "In a star schema, measures live in:", options: ["Dimension tables", "Fact tables", "Views only"], answer: 1, explain: "Dimensions describe; facts measure." },
    { q: "SCD Type 2 keeps history by:", options: ["Overwriting the value", "Adding a new row with validity dates", "Deleting old rows"], answer: 1, explain: "As-was reporting." },
    { q: "A periodic snapshot fact records:", options: ["Each event", "State at regular intervals", "Only milestones"], answer: 1, explain: "Daily balances." },
    { q: "Conformed dimensions are:", options: ["Dimensions with no keys", "Temporary tables", "Shared across fact tables with the same meaning"], answer: 2, explain: "Consistent drill-across." },
    { q: "Data vault models separate:", options: ["Hubs, links and satellites", "Facts and views", "Rows and columns"], answer: 0, explain: "Keys, relationships, attributes." },
    // 10 SQL
    { q: "A LEFT JOIN followed by WHERE right_table.col = 'x' behaves like:", options: ["An inner join", "A full join", "A cross join"], answer: 0, explain: "Unmatched rows have NULL and are filtered." },
    { q: "Which returns the top N per group?", options: ["LIMIT N", "ROW_NUMBER() OVER (PARTITION BY …)", "DISTINCT"], answer: 1, explain: "Window functions rank within groups." },
    { q: "UNION versus UNION ALL in a recursive CTE:", options: ["They are identical", "UNION ALL removes duplicates", "UNION removes duplicates and can stop cycles"], answer: 2, explain: "Chapter 10." },
    { q: "A materialized view:", options: ["Stores results and must be refreshed", "Is always live", "Cannot be indexed"], answer: 0, explain: "Trade freshness for speed." },
    { q: "NOT IN with a NULL in the subquery returns:", options: ["All rows", "An error", "No rows"], answer: 2, explain: "Use NOT EXISTS." }
  ]
};
