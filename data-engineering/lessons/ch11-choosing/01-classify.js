// Data Engineering · Chapter 11 · Ways to classify databases
window.LESSONS.push({
  id: "classify",
  title: "Ways to classify databases",
  summary: "Five independent ways to describe any database: data model (relational, non-relational, vector), hosting (traditional vs cloud), storage medium (disk vs in-memory), distribution (single-node vs distributed NewSQL) and access model (embedded vs client-server).",
  sections: [
    {
      heading: "The problem",
      html: `<p>"Should we use SQL or NoSQL?" is the question most teams ask first, and it is only one of five. A team picks PostgreSQL for an offline tablet app and discovers there is no server on a tablet. Another picks Redis for a ledger because it is fast, and loses payments after a restart. Each mistake comes from looking at one dimension and ignoring the others.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Every database can be placed on five independent axes:</p><ol><li><b>By data model</b>: how data is shaped and queried.<ul><li><b>Relational</b>: tables, SQL, joins, constraints, ACID (PostgreSQL, MySQL, SQL Server, Oracle, SQLite).</li><li><b>Non-relational (NoSQL)</b>: key-value (Redis, DynamoDB), document (MongoDB, Couchbase), wide-column (Cassandra, ScyllaDB, Bigtable), graph (Neo4j, Neptune), time-series (InfluxDB, TimescaleDB).</li><li><b>Vector</b>: stores embeddings and finds the nearest ones by similarity (Pinecone, Weaviate, Milvus, Qdrant, or pgvector inside PostgreSQL).</li></ul></li><li><b>By hosting environment</b>: <b>traditional</b> (self-hosted on your own servers or VMs; you patch, back up and scale) vs <b>cloud</b> databases (managed DBaaS such as Amazon RDS and Aurora, Google Cloud SQL and AlloyDB, Azure SQL Database, Neon, Supabase, MongoDB Atlas, or cloud-native services such as DynamoDB, Spanner and BigQuery).</li><li><b>By storage medium</b>: <b>disk-based</b> (data lives on SSD/HDD, memory is a cache: PostgreSQL, MySQL) vs <b>in-memory</b> (data lives in RAM for microsecond access, with optional snapshots or logs for durability: Redis, Memcached, SAP HANA, VoltDB).</li><li><b>By distribution model</b>: <b>single-node</b> (one primary does all writes, maybe with replicas) vs <b>distributed</b> (data and writes spread over many nodes). Distributed SQL databases that keep ACID and SQL are called <b>NewSQL</b>: CockroachDB, Google Spanner, TiDB, YugabyteDB.</li><li><b>By access model</b>: <b>embedded</b> (a library inside your application process, no server: SQLite, DuckDB, RocksDB, LMDB) vs <b>client-server</b> (a separate server process that many clients reach over the network: PostgreSQL, MySQL, MongoDB).</li></ol><p>In the diorama, pick a job and set all five axes to fit it.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The axes combine freely, which is why one label is never enough:</p><ul><li><b>SQLite</b>: relational, self-hosted, disk-based, single-node, embedded.</li><li><b>DuckDB</b>: relational (analytical), embedded, disk-based with spill, single-node.</li><li><b>Amazon Aurora</b>: relational, cloud, disk-based (distributed storage), single writer, client-server.</li><li><b>Redis</b>: key-value, self-hosted or cloud, in-memory, single-node or clustered, client-server.</li><li><b>CockroachDB</b>: relational, self-hosted or cloud, disk-based, distributed (NewSQL), client-server.</li><li><b>Pinecone</b>: vector, cloud, disk and memory tiers, distributed, client-server.</li></ul><p>Trade-offs by axis: in-memory trades cost per GB and durability risk for latency; distributed trades latency and complexity for scale and survival; embedded trades sharing between many clients for zero operations and no network; cloud trades control and sometimes cost for less operational work.</p><p>Two more axes appear in practice: <b>workload</b> (OLTP vs OLAP vs HTAP, chapter 12) and <b>licence</b> (open source vs proprietary).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Offline tablet app: relational, self-hosted on the device, disk, single-node, embedded → SQLite.</li><li>Global payments: relational, cloud, disk, distributed, client-server → Spanner, CockroachDB, YugabyteDB or Aurora DSQL.</li><li>Session store: key-value, managed or self-hosted, in-memory, client-server → Redis or Valkey.</li><li>Laptop analytics over 50 GB: relational, self-hosted, disk, single-node, embedded → DuckDB.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Self-hosted databases mean capacity planning is yours. Compute disk used per host.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>DB-Engines ranks hundreds of databases by model. Cloud providers list "purpose-built databases" by model (AWS: RDS, Aurora, DynamoDB, ElastiCache, Neptune, Timestream, Keyspaces, DocumentDB). PostgreSQL shows how blurred the lines are: with extensions it is also a document store (JSONB), a vector store (pgvector), a time-series store (TimescaleDB) and a geospatial store (PostGIS).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Asking only "SQL or NoSQL?"</b></li><li><b>In-memory stores as the only copy</b> of data that must survive restarts.</li><li><b>Distributed databases for small data</b>, paying latency and cost for nothing.</li><li><b>Client-server databases where embedded fits</b> (mobile, desktop, notebooks, tests).</li><li><b>Assuming cloud means distributed</b>: most managed databases are still single-writer.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Describe the workload on all five axes before naming a product.</li><li>Start single-node and relational unless a requirement rules it out.</li><li>Use in-memory stores as caches or with durability configured.</li><li>Prefer managed databases unless control or cost demands otherwise.</li><li>Use embedded databases for local, single-user or analytical work.</li></ol>`
    }
  ],
  recap: [
    "Data model: relational, non-relational, vector.",
    "Hosting: traditional self-hosted vs cloud managed.",
    "Storage: disk-based vs in-memory.",
    "Distribution: single-node vs distributed (NewSQL).",
    "Access: embedded vs client-server. The axes combine freely."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "classify-ram",
      title: "Cost of in-memory",
      instructions: "<p>A dataset is 2 TB. RAM costs about $4 per GB per month in the cloud and SSD storage about $0.10. How many dollars a month more does keeping it all in memory cost? (1 TB = 1,000 GB.)</p>",
      unit: "$ per month",
      answer: 7800,
      range: [7700, 7900],
      steps: "RAM: 2,000 × $4 = $8,000. SSD: 2,000 × $0.10 = $200. Difference: $7,800 a month.",
      hint: "Same GB, two prices."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "classify-access",
      title: "Embedded or client-server?",
      instructions: "<p>Classify each database by access model.</p>",
      buckets: ["Embedded", "Client-server"],
      items: [
        { text: "SQLite", bucket: "Embedded", why: "A library in your process." },
        { text: "PostgreSQL", bucket: "Client-server", why: "A server process clients connect to." },
        { text: "DuckDB", bucket: "Embedded", why: "Runs inside Python or the CLI." },
        { text: "MongoDB", bucket: "Client-server", why: "A server (mongod)." },
        { text: "RocksDB", bucket: "Embedded", why: "A storage library." }
      ],
      hint: "Is there a separate server process?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "classify-axis",
      title: "Which axis is it about?",
      instructions: "<p>Each statement describes one classification axis.</p>",
      buckets: ["Data model", "Hosting", "Storage medium", "Distribution"],
      items: [
        { text: "Stores embeddings and finds the nearest neighbours", bucket: "Data model", why: "Vector model." },
        { text: "AWS patches and backs it up for us", bucket: "Hosting", why: "Managed cloud." },
        { text: "Keeps all data in RAM for microsecond reads", bucket: "Storage medium", why: "In-memory." },
        { text: "Spreads ranges of rows over nine nodes with consensus", bucket: "Distribution", why: "Distributed SQL." }
      ],
      hint: "Shape, who runs it, where it lives, or how many nodes?"
    }
  ],
  quiz: [
    { q: "Which is an embedded database?", options: ["PostgreSQL", "MySQL", "SQLite"], answer: 2, explain: "Runs in your process." },
    { q: "What is NewSQL?", options: ["A new SQL standard", "A NoSQL store", "Distributed databases that keep SQL and ACID"], answer: 2, explain: "CockroachDB, Spanner, TiDB, YugabyteDB." },
    { q: "Redis is primarily:", options: ["A disk-based relational database", "An embedded vector store", "An in-memory key-value store"], answer: 2, explain: "With optional persistence." },
    { q: "A vector database is classified by:", options: ["Hosting", "Data model", "Access model"], answer: 1, explain: "Embeddings and similarity." },
    { q: "Amazon RDS for PostgreSQL is:", options: ["A cloud-managed, single-writer relational database", "An embedded database", "A NoSQL store"], answer: 0, explain: "Managed, not distributed writes." },
    { q: "Why is one label like 'NoSQL' not enough?", options: ["Labels are illegal", "All databases are the same", "The five axes combine independently"], answer: 2, explain: "Describe all axes." }
  ],
  project: {
    id: "classify-project",
    title: "Classify four systems",
    kind: "decision",
    instructions: "<p>Classify the right database on all five axes for: (1) a point-of-sale app in shops with unreliable internet; (2) a real-time leaderboard for a mobile game with 5 million players; (3) a bank's core ledger in one country; (4) a semantic search over 20 million support articles.</p>",
    prompts: [
      { label: "Five axes for each system.", rows: 6 },
      { label: "A product that fits each, and why.", rows: 4 }
    ],
    checklist: ["Offline POS uses an embedded database that syncs.", "Leaderboard uses an in-memory store.", "Ledger is relational, disk-based, ACID.", "Search uses a vector model.", "Every system covers all five axes."],
    model: "<p>(1) Relational, self-hosted on the till, disk, single-node, embedded: SQLite on each till syncing to a central PostgreSQL. (2) Key-value with sorted sets, managed cloud, in-memory, clustered, client-server: Redis/Valkey sorted sets, with scores persisted elsewhere. (3) Relational, self-hosted or managed, disk, single-node primary with synchronous standby (distributed only if scale demands), client-server: PostgreSQL or Oracle. (4) Vector, managed cloud, disk with memory index, distributed, client-server: a vector database or PostgreSQL with pgvector if 20M vectors fit the cluster.</p>",
    hint: "Go axis by axis.",
    stretch: ["Which of these could PostgreSQL with extensions cover?"]
  }
});
