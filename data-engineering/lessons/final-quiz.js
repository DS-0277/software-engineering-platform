// Data Engineering · final exam (five questions from each of the 22 chapters).
window.FINAL_QUIZ = {
  title: 'Data Engineering final exam',
  summary: '110 questions from every chapter. Pass with 70% or more.',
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
    { q: "NOT IN with a NULL in the subquery returns:", options: ["All rows", "An error", "No rows"], answer: 2, explain: "Use NOT EXISTS." },
    // 11 Choosing a database
    { q: "SQLite is an example of:", options: ["A client-server database", "A distributed database", "An embedded database"], answer: 2, explain: "Runs inside the application." },
    { q: "Redis is primarily:", options: ["A disk-based warehouse", "A graph database", "An in-memory key-value store"], answer: 2, explain: "Storage medium: memory." },
    { q: "NewSQL databases such as CockroachDB offer:", options: ["Only key-value access", "No transactions", "SQL and transactions across many nodes"], answer: 2, explain: "Distributed SQL." },
    { q: "A document database suits:", options: ["Heavy many-way joins", "Graph traversals", "Records read and written as one nested object"], answer: 2, explain: "Aggregate-oriented." },
    { q: "Cassandra's data model is:", options: ["Wide-column with partition and clustering keys", "Relational with foreign keys", "Graph"], answer: 0, explain: "Query-first design." },
    // 12 Specialised databases
    { q: "A vector database answers:", options: ["Which items are most similar to this embedding?", "Which rows have a foreign key?", "What is the schema?"], answer: 0, explain: "Nearest-neighbour search." },
    { q: "HTAP systems aim to:", options: ["Only store logs", "Replace backups", "Serve transactions and analytics on fresh data together"], answer: 2, explain: "Hybrid processing." },
    { q: "Time-series databases optimise for:", options: ["Random updates", "Appends by time, downsampling and retention", "Graph queries"], answer: 1, explain: "TimescaleDB, InfluxDB." },
    { q: "Full-text search relies on:", options: ["A B-tree on whole documents", "An inverted index", "Hash joins"], answer: 1, explain: "Terms to documents." },
    { q: "OLAP workloads are typically:", options: ["Large scans and aggregations", "Single-row updates", "Session lookups"], answer: 0, explain: "Columnar fits." },
    // 13 Storage engines
    { q: "The write-ahead log makes commits durable by:", options: ["Skipping disks", "Writing changes to a log before data pages", "Keeping data only in memory"], answer: 1, explain: "Replay after a crash." },
    { q: "A B+tree index finds a key in about:", options: ["One read per row", "A few page reads, even for millions of rows", "A full scan"], answer: 1, explain: "Logarithmic height." },
    { q: "LSM trees are optimised for:", options: ["In-place updates", "High write throughput", "Small datasets only"], answer: 1, explain: "Sequential writes, compaction." },
    { q: "BRIN indexes suit:", options: ["Huge tables naturally ordered by a column", "Random UUIDs", "Small lookup tables"], answer: 0, explain: "Block ranges." },
    { q: "A buffer pool keeps:", options: ["Frequently used pages in memory", "Backups", "Query text"], answer: 0, explain: "Hit ratio." },
    // 14 Query processing
    { q: "EXPLAIN ANALYZE shows:", options: ["Only the SQL text", "Table owners", "The actual plan with real row counts and timing"], answer: 2, explain: "Compare estimates with reality." },
    { q: "A hash join is usually best for:", options: ["Tiny lookups by index", "Large unsorted inputs with an equality condition", "Range conditions only"], answer: 1, explain: "Build and probe." },
    { q: "Bad cardinality estimates often come from:", options: ["Stale statistics or correlated columns", "Too much memory", "Short table names"], answer: 0, explain: "ANALYZE, extended statistics." },
    { q: "Parallel query helps most when:", options: ["The system is already saturated", "Queries touch one row", "Large scans run on idle cores"], answer: 2, explain: "Spare capacity." },
    { q: "A composite index (customer_id, created_at) helps:", options: ["Filtering only by created_at", "Full-text search", "Filtering by customer and sorting by date"], answer: 2, explain: "Leftmost prefix." },
    // 15 Transactions
    { q: "Atomicity means:", options: ["Transactions run fast", "Data is encrypted", "All of a transaction's changes happen or none do"], answer: 2, explain: "The A in ACID." },
    { q: "MVCC lets readers:", options: ["See a consistent snapshot without blocking writers", "Lock every row", "Skip transactions"], answer: 0, explain: "Multiple versions." },
    { q: "Write skew is prevented by:", options: ["Read committed", "Serializable isolation", "More indexes"], answer: 1, explain: "Chapter 15." },
    { q: "Deadlocks are avoided by:", options: ["Taking locks in a consistent order", "Using longer transactions", "Disabling logs"], answer: 0, explain: "And retrying victims." },
    { q: "Optimistic concurrency detects conflicts by:", options: ["Checking a version at update time", "Locking at read time", "Never checking"], answer: 0, explain: "Compare-and-swap." },
    // 16 Administration and security
    { q: "Transaction pooling in PgBouncer breaks:", options: ["Simple SELECTs", "Session state like temp tables and SET", "INSERTs"], answer: 1, explain: "Connections are shared per transaction." },
    { q: "Least privilege means:", options: ["Everyone is admin", "No passwords", "Each role gets only the permissions it needs"], answer: 2, explain: "Limits damage." },
    { q: "Expand and contract migrations keep:", options: ["Tables small", "Old and new code versions working during change", "Backups fresh"], answer: 1, explain: "Zero-downtime changes." },
    { q: "lock_timeout on DDL prevents:", options: ["Slow SELECTs", "A waiting migration from blocking all traffic", "Data loss"], answer: 1, explain: "Give up and retry." },
    { q: "Multi-AZ deployments protect against:", options: ["An availability zone outage", "Bad SQL", "Accidental deletes"], answer: 0, explain: "Standby elsewhere." },
    // 17 Performance
    { q: "pg_stat_statements should be sorted by:", options: ["Query length", "Total execution time", "Name"], answer: 1, explain: "Database time." },
    { q: "Autovacuum defaults on very large tables often:", options: ["Start too late and run too slowly", "Run too often", "Never run"], answer: 0, explain: "Tune per table." },
    { q: "The best retention method on a time-partitioned table is:", options: ["DELETE row by row", "Dropping old partitions", "VACUUM FULL"], answer: 1, explain: "Instant." },
    { q: "An N+1 query pattern is:", options: ["A join type", "One query for a list plus one per item", "An index"], answer: 1, explain: "Batch it." },
    { q: "In a tuning playbook, hardware comes:", options: ["Last, after query and access fixes", "First", "Never"], answer: 0, explain: "Fix waste first." },
    // 18 Backup and HA
    { q: "RPO measures:", options: ["How much data loss is acceptable", "How long recovery may take", "Backup size"], answer: 0, explain: "Recovery point." },
    { q: "Point-in-time recovery needs:", options: ["Only nightly dumps", "A read replica", "A base backup plus continuous WAL archiving"], answer: 2, explain: "Replay to a target." },
    { q: "Asynchronous replication can:", options: ["Never lose data", "Lose recent commits on failover", "Double write speed"], answer: 1, explain: "RPO > 0." },
    { q: "Logical replication is the right tool for:", options: ["An identical HA standby", "Copying indexes byte for byte", "Upgrading across major versions"], answer: 2, explain: "Row-level, cross-version." },
    { q: "What proves a backup works?", options: ["The job's exit code", "The file size", "A successful restore test"], answer: 2, explain: "Test restores." },
    // 19 Distributed data
    { q: "A good shard key:", options: ["Spreads load and appears in most queries", "Is always a timestamp", "Changes often"], answer: 0, explain: "Balance and routing." },
    { q: "During a network partition, CAP says you choose:", options: ["Speed or cost", "Consistency or availability", "SQL or NoSQL"], answer: 1, explain: "Partitions happen." },
    { q: "A 5-node Raft cluster tolerates:", options: ["2 failures", "1 failure", "4 failures"], answer: 0, explain: "Majority of 3." },
    { q: "Sagas undo completed steps with:", options: ["Two-phase rollback", "Backups", "Compensating actions"], answer: 2, explain: "Semantic undo." },
    { q: "The safest way to sync a new database during migration is:", options: ["Application dual writes", "CDC from the old database", "Nightly dumps"], answer: 1, explain: "Ordered and complete." },
    // 20 Governance and operations
    { q: "Column-level lineage helps with:", options: ["Precise impact analysis of schema changes", "Compression", "Sharding"], answer: 0, explain: "Who uses a field." },
    { q: "Crypto-shredding deletes data by:", options: ["Destroying the encryption key", "Overwriting disks", "Dropping tables"], answer: 0, explain: "Covers immutable copies." },
    { q: "Why are job success alerts not enough?", options: ["They are too slow", "Jobs can succeed while loading wrong data", "They cost money"], answer: 1, explain: "Monitor the data." },
    { q: "In FinOps, commitments should be bought:", options: ["First", "After removing waste, for the steady baseline", "Never"], answer: 1, explain: "Don't discount waste." },
    { q: "An error budget for a 99% daily SLO over 100 days allows:", options: ["10 bad days", "1 bad day", "0 bad days"], answer: 1, explain: "1% of 100." },
    // 21 Capstones
    { q: "Revenue by the region customers lived in at order time needs:", options: ["A wide table with today's region", "SCD Type 2 customers", "No dimensions"], answer: 1, explain: "As-was reporting." },
    { q: "Totals too high after consumer restarts point to:", options: ["Small files", "Bad indexes", "A non-idempotent sink"], answer: 2, explain: "Replays duplicate." },
    { q: "Low CPU with all connections busy during an outage suggests:", options: ["Sessions waiting on locks", "CPU-bound queries", "A full disk"], answer: 0, explain: "Check pg_locks." },
    { q: "In a lakehouse, bronze data should be:", options: ["Aggregated", "Raw and replayable", "Deleted daily"], answer: 1, explain: "Source of truth." },
    { q: "Who coordinates an incident response?", options: ["Whoever types fastest", "Customers", "The incident commander"], answer: 2, explain: "Clear roles." },
    // 22 Interviews
    { q: "The first step in a data modelling interview is:", options: ["Drawing tables", "Writing SQL", "Clarifying requirements"], answer: 2, explain: "Questions first." },
    { q: "Which ranking keeps ties without gaps?", options: ["ROW_NUMBER", "RANK", "DENSE_RANK"], answer: 2, explain: "1, 2, 2, 3." },
    { q: "2 billion events a day is about how many per second on average?", options: ["2,000", "23,000", "230,000"], answer: 1, explain: "2,000,000,000 ÷ 86,400." },
    { q: "In design interviews, each component should be justified by:", options: ["Its popularity", "A requirement or estimate", "Its logo"], answer: 1, explain: "Reasoned choices." },
    { q: "Interviewers score:", options: ["Only speed", "Your reasoning as well as the final answer", "Only syntax"], answer: 1, explain: "Think aloud." }
  ]
};
