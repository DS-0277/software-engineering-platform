// Data Engineering · chapters, in order.
window.CHAPTERS = [
  { id: 'de-1', title: 'From event to data product', summary: 'Follow a record from checkout to dashboard. Define what a row means, agree contracts, and choose how fresh data must be.', lessons: ['journey', 'role', 'contract', 'latency'] },
  { id: 'de-2', title: 'Files and formats', summary: 'How records become bytes: text and binary formats, compression, row and column layouts, and what is inside a Parquet file.', lessons: ['files', 'columnar', 'parquet'] },
  { id: 'de-3', title: 'Ingestion', summary: 'Bring data in from files, APIs, databases and SaaS tools without losing, repeating or corrupting records.', lessons: ['landing', 'api', 'cdc', 'connectors'] },
  { id: 'de-4', title: 'Transformations and reliable loads', summary: 'Turn raw data into trusted tables: ETL and ELT layers, idempotent loads, quality gates, and tested dbt-style models.', lessons: ['etl', 'replay', 'quality', 'dbt'] }
];
