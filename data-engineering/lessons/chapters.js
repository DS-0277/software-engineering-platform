// Data Engineering · chapters, in order.
window.CHAPTERS = [
  { id: 'de-1', title: 'From event to data product', summary: 'Follow a record from checkout to dashboard. Define what a row means, agree contracts, and choose how fresh data must be.', lessons: ['journey', 'role', 'contract', 'latency'] },
  { id: 'de-2', title: 'Files and formats', summary: 'How records become bytes: text and binary formats, compression, row and column layouts, and what is inside a Parquet file.', lessons: ['files', 'columnar', 'parquet'] },
  { id: 'de-3', title: 'Ingestion', summary: 'Bring data in from files, APIs, databases and SaaS tools without losing, repeating or corrupting records.', lessons: ['landing', 'api', 'cdc', 'connectors'] },
  { id: 'de-4', title: 'Transformations and reliable loads', summary: 'Turn raw data into trusted tables: ETL and ELT layers, idempotent loads, quality gates, and tested dbt-style models.', lessons: ['etl', 'replay', 'quality', 'dbt'] },
  { id: 'de-5', title: 'Orchestration', summary: 'Run pipelines in the right order at the right time: DAGs and the critical path, logical dates and backfills, retries and pools, and choosing an orchestrator.', lessons: ['dag', 'schedule', 'workflow', 'orchestrators'] },
  { id: 'de-6', title: 'Streaming', summary: 'Process data as it happens: partitioned logs, consumer groups, event-time windows and watermarks, delivery guarantees, and stream joins.', lessons: ['log', 'groups', 'windows', 'state', 'streamjoin'] },
  { id: 'de-7', title: 'Lakes, warehouses and Big Data', summary: 'Where analytical data lives and how it is processed at scale: lakehouses, Hadoop to Spark, open table formats, pruning, shuffles and warehouse engines.', lessons: ['lakehouse', 'bigdata', 'tableformats', 'pruning', 'shuffle', 'warehouse'] },
  { id: 'de-8', title: 'Relational modelling', summary: 'Design tables that keep data correct: entities and relationships, keys and constraints, normalization, and when to denormalize.', lessons: ['er', 'keys', 'normalize', 'denormalize'] },
  { id: 'de-9', title: 'Dimensional modelling', summary: 'Model data for analysis: star schemas and the grain, slowly changing dimensions, and when to use a data vault or one big table.', lessons: ['star', 'scd', 'vault'] },
  { id: 'de-10', title: 'SQL for data engineering', summary: 'Write SQL that is correct and fast: joins and NULLs, window functions, recursive queries, views and materialization, and the anti-patterns to avoid.', lessons: ['joins', 'windowfn', 'recursive', 'views', 'antipatterns'] }
];
