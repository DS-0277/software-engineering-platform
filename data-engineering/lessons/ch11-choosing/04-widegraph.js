// Data Engineering · Chapter 11 · Wide-column and graph databases
window.LESSONS.push({
  id: "widegraph",
  title: "Wide-column and graph databases",
  summary: "Cassandra-style wide-column stores (partition and clustering keys, bucketing, tunable consistency) and graph databases (nodes, edges, traversals, Cypher), and when each fits.",
  sections: [
    {
      heading: "The problem",
      html: `<p>An IoT platform writes millions of readings a minute to Cassandra, keyed by sensor. Months later, repairs and reads slow to a crawl: some partitions hold gigabytes. Meanwhile, the fraud team asks for accounts linked through shared devices within four steps, a query that takes minutes as self-joins in the warehouse. Both are workloads that specialised data models handle well, if modelled right.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Wide-column stores</b> (Apache Cassandra, ScyllaDB, Google Bigtable, HBase) store rows grouped into <b>partitions</b>, spread over a cluster by hashing the partition key, and sorted inside a partition by <b>clustering columns</b>. They excel at very high write rates and queries that read one partition in order, such as "the latest readings of sensor 17 today". Writes go to a commit log and memtable and are flushed to SSTables (an LSM tree, chapter 13).</p><p>Each row is kept on several replicas (replication factor, often 3). <b>Tunable consistency</b> lets each query choose how many replicas must answer: ONE, QUORUM, ALL. If writes and reads both use QUORUM (2 of 3), they always overlap on at least one replica that has the latest write.</p><p><b>Graph databases</b> (Neo4j, Amazon Neptune, Memgraph, TigerGraph) store <b>nodes</b> and <b>relationships</b> with properties, and query by <b>traversal</b>: "from this account, follow SHARES_DEVICE up to 4 hops". Each node links directly to its neighbours, so a traversal's cost depends on the part of the graph it touches, not the size of the whole dataset.</p><p>In the diorama, choose a Cassandra partition key and read consistency for sensor data.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Cassandra modelling is query-first, like DynamoDB: one table per query, data duplicated across tables if needed. Keep partitions bounded (a common guideline is under ~100 MB) by <b>bucketing</b> time into the key (sensor, day). Avoid secondary indexes and ALLOW FILTERING on large tables. Deletes write tombstones, which slow reads until compaction removes them.</p><p>Graph query languages: <b>Cypher</b> (Neo4j, Memgraph, and the ISO standard <b>GQL</b> derived from it), <b>Gremlin</b> (Apache TinkerPop), SPARQL for RDF graphs. Example: <code>MATCH (a:Account {id: 7})-[:SHARES_DEVICE*1..4]-(b:Account) RETURN DISTINCT b</code>.</p><p>Graphs fit fraud rings, recommendations, network and IT dependency maps, knowledge graphs and access permissions. Relational databases can do graph queries with recursive CTEs (chapter 10), and PostgreSQL extensions (Apache AGE) add Cypher; a graph database pays off when traversals are deep, variable and frequent.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Key (sensor_id): partitions grow about 50 MB a day, 18 GB in a year.</li><li>Key (day): every sensor writes to one partition: 2,000 writes/s on the same replicas.</li><li>Key ((sensor_id, day)): partitions of about 50 MB, writes spread.</li><li>Reading at ONE: 1 of 3 reads hits the replica that missed the latest write. QUORUM: always fresh.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A two-hop graph question in SQL: nodes exactly two edges away from node 1.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Wide-column: Apache Cassandra, ScyllaDB (C++ rewrite, Cassandra-compatible), DataStax Astra, Amazon Keyspaces, Azure Managed Instance for Cassandra, Google Bigtable, HBase. Graph: Neo4j (Aura), Amazon Neptune, Memgraph, TigerGraph, ArangoDB (multi-model), Apache AGE for PostgreSQL. Graph analytics at scale: Spark GraphFrames, NetworkX for small graphs.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Unbounded Cassandra partitions.</b></li><li><b>Time-only partition keys</b> creating hot spots.</li><li><b>Reading at ONE</b> where freshness matters.</li><li><b>Heavy deletes</b> without understanding tombstones.</li><li><b>A graph database for data with few relationships</b>, or for aggregate analytics it is not built for.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Design Cassandra tables per query, with bucketed partition keys.</li><li>Use QUORUM reads and writes when consistency matters.</li><li>Use TTLs instead of mass deletes for expiring data.</li><li>Choose a graph database for deep, variable traversals.</li><li>Keep a system of record elsewhere if the graph is derived.</li></ol>`
    }
  ],
  recap: [
    "Wide-column stores: partitions by key, sorted by clustering columns.",
    "Bucket time into partition keys to bound size and spread writes.",
    "QUORUM writes + QUORUM reads overlap with RF 3.",
    "Graph databases store nodes and relationships and query by traversal.",
    "Graphs fit deep, variable relationship queries."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "widegraph-part",
      title: "Partition size",
      instructions: "<p>A sensor writes 1 reading every second, 200 bytes each. If the partition key is (sensor_id, day), about how many MB is one partition?</p>",
      unit: "MB",
      answer: 17.3,
      range: [17, 17.5],
      steps: "86,400 readings × 200 bytes = 17,280,000 bytes ≈ 17.3 MB.",
      hint: "Seconds in a day × bytes."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "widegraph-fit",
      title: "Wide-column, graph or relational?",
      instructions: "<p>Pick the best fit.</p>",
      buckets: ["Wide-column", "Graph", "Relational"],
      items: [
        { text: "Billions of IoT readings per day, read per device and time", bucket: "Wide-column", why: "Huge writes, partitioned reads." },
        { text: "Find fraud rings linked by shared cards within 5 hops", bucket: "Graph", why: "Deep traversals." },
        { text: "Invoices and payments with strict integrity", bucket: "Relational", why: "ACID and constraints." },
        { text: "\"People you may know\" recommendations", bucket: "Graph", why: "Friends of friends." },
        { text: "Messaging inbox with per-user timelines at huge scale", bucket: "Wide-column", why: "Partition per user, sorted by time." }
      ],
      hint: "Write volume, relationships, or integrity?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "widegraph-cl",
      title: "Consistency levels",
      instructions: "<p>With replication factor 3, which combination guarantees a read sees the latest acknowledged write?</p>",
      options: [
        { text: "Write QUORUM, read QUORUM", why: "Correct. 2 + 2 > 3, so they overlap." },
        { text: "Write ONE, read ONE", why: "1 + 1 is not more than 3." },
        { text: "Write ONE, read QUORUM", why: "1 + 2 = 3, not more than 3." }
      ],
      answer: 0,
      hint: "Write replicas + read replicas > RF."
    }
  ],
  quiz: [
    { q: "In Cassandra, the partition key decides:", options: ["The sort order", "The column types", "Which nodes store the row"], answer: 2, explain: "Hashed to the ring." },
    { q: "Why bucket time into the partition key?", options: ["To bound partition size and spread writes", "To encrypt data", "To avoid indexes"], answer: 0, explain: "(sensor, day)." },
    { q: "With RF 3, QUORUM means:", options: ["1 replica", "3 replicas", "2 replicas"], answer: 2, explain: "A majority." },
    { q: "A graph database queries by:", options: ["Full scans only", "Key lookups only", "Traversing relationships"], answer: 2, explain: "Follow edges." },
    { q: "Cypher is:", options: ["A cipher", "A Cassandra tool", "A graph query language"], answer: 2, explain: "Neo4j, basis for GQL." },
    { q: "What are tombstones in Cassandra?", options: ["Dead nodes", "Old backups", "Markers left by deletes"], answer: 2, explain: "Removed by compaction." }
  ],
  project: {
    id: "widegraph-project",
    title: "Model a social app's data",
    kind: "decision",
    instructions: "<p>A social app needs: (1) each user's home timeline, newest first, at 500,000 writes/s; (2) follower and following lists; (3) suggestions of people within 2–3 hops who share interests; (4) billing for paid accounts. Choose stores and model the main tables or graphs.</p>",
    prompts: [
      { label: "Store per need, and why.", rows: 4 },
      { label: "Key or graph design for timelines and suggestions.", rows: 4 }
    ],
    checklist: ["Timelines in a wide-column store, bucketed.", "Follow graph modelled.", "Suggestions by traversal.", "Billing in a relational database.", "Consistency choices stated."],
    model: "<p>Timelines: Cassandra/ScyllaDB table PRIMARY KEY ((user_id, month), posted_at DESC, post_id), written on fan-out, read at LOCAL_QUORUM. Followers: two Cassandra tables (followers_by_user, following_by_user) for list pages. Suggestions: a graph (Neo4j or Neptune) of FOLLOWS and LIKES_TOPIC, fed by CDC, with Cypher traversals 2–3 hops computed in batch for most users. Billing: PostgreSQL with ACID transactions.</p>",
    hint: "One store per access shape.",
    stretch: ["How do you handle a celebrity with 50 million followers?"]
  }
});
