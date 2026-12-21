// Data Engineering · Chapter 17 · Partitioning large tables
window.LESSONS.push({
  id: "partitioning",
  title: "Partitioning large tables",
  summary: "Declarative partitioning in operational databases: range, list and hash partitions, pruning, retention by dropping partitions, choosing the grain, and the costs of too many partitions.",
  sections: [
    {
      heading: "The problem",
      html: `<p>An events table has grown to 1.2 TB. The dashboard only ever reads the last week, yet scans or giant indexes cover the whole year. The nightly retention job deletes old rows one at a time, writes hundreds of gigabytes of WAL, and leaves bloat for vacuum. Partitioning makes a big table behave like many small ones.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>partitioned table</b> is a parent with child tables (partitions), each holding a slice of rows:</p><ul><li><b>Range</b> partitioning by a value range, usually time (one partition per month).</li><li><b>List</b> partitioning by discrete values (region, tenant tier).</li><li><b>Hash</b> partitioning by hash of a key, to spread data evenly.</li></ul><p>Queries that filter on the partition key are <b>pruned</b> to the partitions that can match (at planning or execution time). Each partition has its own indexes, vacuum and statistics, so maintenance works on smaller pieces. Old data is removed by <b>detaching and dropping</b> a partition, which is instant and writes almost no WAL.</p><p>In the diorama, partition a year of events.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Choose the key from the dominant filter (time for events), and the grain so that queries touch few partitions while the count stays manageable: tens to low thousands in PostgreSQL. Too many partitions add planning time, open files, locks per query and catalog bloat; too few give little pruning.</p><p>Constraints: in PostgreSQL, primary keys and unique constraints must include the partition key; foreign keys to partitioned tables are supported (12+); default partitions catch unexpected values but slow attaching new partitions. Create future partitions ahead of time (pg_partman, scheduled jobs) so inserts never fail.</p><p>Partitioning is not sharding: all partitions live on one server. It complements lake partitioning (chapter 7) and BRIN indexes (chapter 13); time-series extensions such as TimescaleDB automate it (chapter 12).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No partitions: the dashboard reads 1.2 TB; DELETE retention writes 600 GB of WAL.</li><li>Monthly partitions with DELETE: 100 GB read, still 600 GB WAL.</li><li>Monthly partitions with DROP: 100 GB read, retention instant, 1.5 ms planning.</li><li>Daily partitions: 23 GB read, but 28 ms of planning per query.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>See what each daily partition would hold.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL declarative partitioning (10+) with <code>PARTITION BY RANGE | LIST | HASH</code>, <code>ATTACH/DETACH PARTITION … CONCURRENTLY</code>, pg_partman for automation. MySQL partitioning, SQL Server partition functions and schemes, Oracle partitioning (including interval partitioning). Warehouses: BigQuery partitioned and clustered tables, Snowflake micro-partitions with clustering keys, Redshift sort keys.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Partitioning on a key queries do not filter by.</b></li><li><b>Thousands of tiny partitions.</b></li><li><b>Forgetting to create future partitions.</b></li><li><b>DELETE-based retention</b> on partitioned tables.</li><li><b>Expecting partitioning to scale writes</b> across servers.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Partition big tables by their dominant filter, usually time.</li><li>Pick a grain that keeps partitions in the tens to hundreds.</li><li>Automate partition creation ahead of time.</li><li>Implement retention by dropping partitions.</li><li>Check plans to confirm pruning.</li></ol>`
    }
  ],
  recap: [
    "Partitioned tables split rows into child tables by range, list or hash.",
    "Pruning skips partitions that cannot match.",
    "Dropping a partition is instant retention.",
    "Too many partitions slow planning.",
    "Partitioning is on one server; sharding is across servers."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "partitioning-count",
      title: "How many partitions?",
      instructions: "<p>A table keeps 3 years of data partitioned weekly. How many partitions exist at a time (52 weeks a year)?</p>",
      unit: "partitions",
      answer: 156,
      range: [156, 157],
      steps: "3 × 52 = 156 (plus the one being filled).",
      hint: "Years × weeks."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "partitioning-kind",
      title: "Range, list or hash?",
      instructions: "<p>Pick the partitioning method.</p>",
      buckets: ["Range", "List", "Hash"],
      items: [
        { text: "Logs kept 90 days, queried by recent time", bucket: "Range", why: "Time ranges." },
        { text: "Orders split by region: EU, US, APAC", bucket: "List", why: "Discrete values." },
        { text: "Spread a user table evenly to parallelise maintenance", bucket: "Hash", why: "Even spread." },
        { text: "Invoices by fiscal year", bucket: "Range", why: "Ranges of dates." }
      ],
      hint: "Ranges, named values, or even spread?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "partitioning-pk",
      title: "Primary key error",
      instructions: "<p>Creating a table partitioned by <code>created_at</code> with <code>PRIMARY KEY (id)</code> fails in PostgreSQL. Why?</p>",
      options: [
        { text: "Partitioned tables cannot have keys", why: "They can, with the partition key included." },
        { text: "id must be text", why: "Unrelated." },
        { text: "Unique constraints on partitioned tables must include the partition key: use PRIMARY KEY (id, created_at)", why: "Correct." }
      ],
      answer: 2,
      hint: "Uniqueness is enforced per partition."
    }
  ],
  quiz: [
    { q: "What is partition pruning?", options: ["Skipping partitions that cannot match a query", "Deleting old rows", "Compressing data"], answer: 0, explain: "Based on the key." },
    { q: "Best retention method on a time-partitioned table:", options: ["Drop old partitions", "DELETE rows", "TRUNCATE everything"], answer: 0, explain: "Instant, little WAL." },
    { q: "A cost of too many partitions:", options: ["Less pruning", "Planning overhead and locks", "Lost data"], answer: 1, explain: "Keep counts reasonable." },
    { q: "Hash partitioning is used to:", options: ["Keep time order", "Group regions", "Spread rows evenly"], answer: 2, explain: "No pruning by range." },
    { q: "Which tool automates PostgreSQL partitions?", options: ["pg_dump", "pgbench", "pg_partman"], answer: 2, explain: "Creates future partitions." },
    { q: "Partitioning versus sharding:", options: ["They are identical", "Sharding is on one server", "Partitions stay on one server; shards span servers"], answer: 2, explain: "Chapter 19." }
  ],
  project: {
    id: "partitioning-project",
    title: "Partition an audit log",
    kind: "decision",
    instructions: "<p>An audit_log table (3 TB, 4 years, 50M rows/day) must keep 7 years for compliance, but queries hit the last 30 days or one customer's history. Deletes currently run nightly. Design partitioning, indexing and retention.</p>",
    prompts: [
      { label: "Partition key, grain and indexes.", rows: 4 },
      { label: "Retention, archiving and automation.", rows: 4 }
    ],
    checklist: ["Range by time, monthly.", "Index for customer history.", "Older partitions archived or compressed.", "Drop after 7 years.", "Automated creation."],
    model: "<p>Range partition by created_at, monthly (84 partitions for 7 years). Indexes per partition: (customer_id, created_at) for history; BRIN on created_at for scans. Recent 13 months on the primary; older partitions detached, exported to Parquet in object storage (queried via the lake) and dropped from the database; files deleted after 7 years via lifecycle rules. pg_partman creates partitions 3 months ahead and runs detach/export jobs. Primary key (id, created_at).</p>",
    hint: "Hot recent data, cheap old data.",
    stretch: ["How would a customer-history query span the database and the archive?"]
  }
});
