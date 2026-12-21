// Data Engineering · Chapter 18 · Physical vs logical replication
window.LESSONS.push({
  id: "logicalrep",
  title: "Physical vs logical replication",
  summary: "Two ways to copy a database: physical (WAL pages, byte-identical standbys) and logical (decoded row changes, publications and subscriptions). When to use each, and their limits.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team wants four copies of the same database: a failover standby, a path to upgrade to a new major version with seconds of downtime, a feed of order changes to the warehouse, and a reporting copy with its own indexes. They try to do all four with the same replication and three of them fail. There are two kinds of replication because there are two kinds of jobs.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Physical replication</b> ships the write-ahead log (chapter 13) as is: changes to pages. The standby is a byte-for-byte copy of the whole cluster (all databases, indexes, DDL), read-only, on the same major version and architecture. Ideal for HA and read scaling.</p><p><b>Logical replication</b> decodes the WAL into row-level changes (INSERT, UPDATE, DELETE) per table, through a <b>replication slot</b> and an output plugin. In PostgreSQL, a <b>publication</b> lists tables on the source; a <b>subscription</b> on the target applies changes. The target is an ordinary writable database: different version, different indexes, a subset of tables, even a different system (CDC, chapter 2).</p><p>In the diorama, pick the right replication for four jobs.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Logical replication limits (PostgreSQL): DDL is not replicated (apply schema changes on both sides), sequences are not synced (fixed in recent versions for some cases), large objects are not supported, and tables need a primary key or replica identity for UPDATE/DELETE. Initial sync copies existing data, then streams changes.</p><p>Replication slots hold WAL until consumers confirm it: an abandoned slot fills the primary's disk and blocks vacuum's cleanup horizon. Monitor <code>pg_replication_slots</code> and set <code>max_slot_wal_keep_size</code>.</p><p><b>Upgrades with logical replication</b>: build a new cluster on the new version, subscribe, let it catch up, pause writes briefly, sync sequences, switch traffic. Seconds of downtime instead of hours with dump/restore; pg_upgrade in link mode is the faster in-place alternative with minutes of downtime. Blue/green deployment features in managed services (RDS Blue/Green) automate this.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>HA standby: physical.</li><li>Major-version upgrade: logical.</li><li>Orders to the warehouse: logical (via Debezium).</li><li>Reporting copy with extra indexes: logical.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Check whether a failover manager still has a majority of voters.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL publications/subscriptions, pgoutput and wal2json plugins, pglogical, <code>pg_replication_slots</code>; Debezium; AWS DMS; RDS Blue/Green deployments; MySQL binlog (row-based) replication; Oracle GoldenGate; SQL Server transactional replication and CDC.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Logical replication as an HA standby.</b></li><li><b>Forgetting DDL</b> on the subscriber.</li><li><b>Abandoned slots</b> filling the disk.</li><li><b>Tables without primary keys</b> in a publication.</li><li><b>Physical replicas expected to have different indexes.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use physical replication for HA and read replicas.</li><li>Use logical replication for upgrades, subsets, CDC and cross-system copies.</li><li>Apply DDL changes to subscribers first (expand) and coordinate.</li><li>Monitor and cap replication slots.</li><li>Ensure every replicated table has a primary key.</li></ol>`
    }
  ],
  recap: [
    "Physical replication copies WAL pages: identical, read-only standbys.",
    "Logical replication copies row changes per table.",
    "Logical works across versions and systems; physical does not.",
    "Logical replication does not copy DDL.",
    "Unused replication slots fill disks."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "logicalrep-slot",
      title: "Abandoned slot",
      instructions: "<p>A forgotten logical slot retains WAL. The database writes 4 GB of WAL an hour and has 300 GB free. In how many hours is the disk full?</p>",
      unit: "hours",
      answer: 75,
      range: [75, 75],
      steps: "300 ÷ 4 = 75 hours (about 3 days).",
      hint: "Free space ÷ WAL rate."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "logicalrep-which",
      title: "Physical or logical?",
      instructions: "<p>Pick the replication type for each job.</p>",
      buckets: ["Physical", "Logical"],
      items: [
        { text: "Read replicas for scaling app reads", bucket: "Physical", why: "Identical copies." },
        { text: "Migrate a database to a new major version", bucket: "Logical", why: "Cross-version." },
        { text: "Feed changes into Kafka", bucket: "Logical", why: "Row-level CDC." },
        { text: "Synchronous standby for zero data loss", bucket: "Physical", why: "Whole-cluster HA." }
      ],
      hint: "Identical copy, or selected row changes?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "logicalrep-ddl",
      title: "Subscription stopped",
      instructions: "<p>After a release added a column to orders on the publisher, the logical subscription errors. Why?</p>",
      options: [
        { text: "DDL is not replicated: the subscriber's table lacks the new column", why: "Correct. Add columns to subscribers first." },
        { text: "Logical replication cannot handle orders", why: "It can." },
        { text: "The slot was dropped", why: "The error is about columns." }
      ],
      answer: 0,
      hint: "What does logical replication not copy?"
    }
  ],
  quiz: [
    { q: "Physical replication copies:", options: ["WAL pages for the whole cluster", "Selected rows", "SQL statements"], answer: 0, explain: "Byte-identical." },
    { q: "Logical replication works:", options: ["Only on the same version", "Across major versions", "Only within one server"], answer: 1, explain: "Upgrades." },
    { q: "Which is not replicated logically in PostgreSQL?", options: ["INSERTs", "DDL", "UPDATEs"], answer: 1, explain: "Apply schema separately." },
    { q: "A PostgreSQL publication defines:", options: ["Backup schedule", "Tables to replicate", "Index type"], answer: 1, explain: "Subscriptions consume it." },
    { q: "An abandoned replication slot:", options: ["Is harmless", "Retains WAL and can fill the disk", "Speeds up vacuum"], answer: 1, explain: "Monitor slots." },
    { q: "Can a physical replica have extra indexes?", options: ["Yes", "No", "Only on Sundays"], answer: 1, explain: "It is an identical, read-only copy." }
  ],
  project: {
    id: "logicalrep-project",
    title: "Upgrade a busy database with near-zero downtime",
    kind: "decision",
    instructions: "<p>A 1.5 TB PostgreSQL 13 database must move to version 17. Downtime budget: 1 minute. The database has 300 tables (3 without primary keys), sequences, and a CDC feed via Debezium. Plan the upgrade.</p>",
    prompts: [
      { label: "Preparation and replication steps.", rows: 5 },
      { label: "Cut-over, rollback and the CDC feed.", rows: 4 }
    ],
    checklist: ["Fix tables without keys.", "Schema copied first.", "Publication/subscription with initial sync.", "Sequence sync at cut-over.", "Rollback path and CDC slot plan."],
    model: "<p>Prep: add primary keys (or REPLICA IDENTITY FULL) to the 3 tables; freeze DDL. Create the 17 cluster, apply schema with pg_dump --schema-only, CREATE PUBLICATION FOR ALL TABLES on 13, CREATE SUBSCRIPTION on 17; wait for initial sync and lag near zero; test the app against 17 read-only. Cut-over: stop writes (pause pooler), wait for lag 0, copy sequence values, point the pooler at 17, resume (under 1 minute). Rollback: reverse logical replication 17 → 13 set up before cut-over. CDC: create a new Debezium slot on 17 and switch the connector with a snapshot-free start at the cut-over LSN; drop the old slot. Alternatively RDS Blue/Green does these steps.</p>",
    hint: "Keys, schema, sync, sequences, switch.",
    stretch: ["Compare with pg_upgrade --link: when is it the better choice?"]
  }
});
