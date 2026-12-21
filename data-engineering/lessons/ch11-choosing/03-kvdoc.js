// Data Engineering · Chapter 11 · Key-value and document stores
window.LESSONS.push({
  id: "kvdoc",
  title: "Key-value and document stores",
  summary: "Redis, DynamoDB and MongoDB: modelling from access patterns, partition and sort keys, secondary indexes, hot partitions, embedding vs referencing, and consistency options.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team moves orders from PostgreSQL to DynamoDB for scale and models the table exactly as before: one item per order, keyed by date so the operations dashboard can list today's orders. On launch day, writes are throttled, and the customer page scans the whole table to list one customer's orders. Key-value stores are fast only for the queries you designed the keys for.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Key-value stores</b> (Redis, Valkey, DynamoDB, Memcached) get and put values by key. Extremely fast and scalable, with few query features.</li><li><b>Document stores</b> (MongoDB, Couchbase, Firestore, Cosmos DB) store JSON-like documents, with indexes on fields and rich queries within a collection.</li></ul><p>In DynamoDB, each item has a <b>partition key</b> (which decides the physical partition) and optionally a <b>sort key</b> (ordering within the partition). Fast operations are GetItem (exact key) and Query (one partition key, a range of sort keys). Anything else is a Scan. <b>Global secondary indexes</b> (GSIs) add other keys.</p><p>So you design backwards: list the <b>access patterns</b> first, then choose keys and indexes that serve each with a Get or Query.</p><p>In the diorama, choose keys and indexes for three access patterns and 3,000 writes a second.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Each partition has throughput limits (in DynamoDB, about 1,000 write units and 3,000 read units a second). A key with too much traffic (today's date, a celebrity user) creates a <b>hot partition</b>. <b>Write sharding</b> appends a suffix (<code>date#0…#9</code>) to spread the load; readers query all suffixes and merge.</p><p><b>Single-table design</b> stores several entity types in one DynamoDB table with generic keys (PK = <code>CUSTOMER#42</code>, SK = <code>ORDER#2026-12-20#9001</code>) so related items come back in one Query.</p><p>In document stores, the main design choice is <b>embedding vs referencing</b>: embed data that is read together and bounded in size (order lines in an order); reference data that is shared or grows without bound (a customer referenced by many orders). MongoDB documents are limited to 16 MB.</p><p>Consistency: DynamoDB reads are eventually consistent by default, strongly consistent on request (not on GSIs). MongoDB offers read and write concerns. Both now support multi-item transactions, at extra cost.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Key on date: today's orders are one Query, but every write hits one partition: 2,000 writes/s throttled.</li><li>Key on order id: Get one order; customer lists and today's list need Scans.</li><li>Customer id + sort key: customer list and single order are fast; today's list needs a GSI.</li><li>GSI on date: fast, but the GSI's hot key throttles. Sharded GSI key: all 3 patterns fast, nothing throttled.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>The relational version of a partition-key Query: one customer's orders, newest first.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>DynamoDB (on-demand or provisioned capacity, GSIs, Streams, TTL), Redis/Valkey (strings, hashes, sorted sets, streams; persistence with RDB snapshots and AOF), MongoDB (Atlas, aggregation pipeline, change streams), Couchbase, Azure Cosmos DB (choice of APIs and five consistency levels), Google Firestore.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Modelling like a relational database</b> without listing access patterns.</li><li><b>Low-cardinality or time-based partition keys.</b></li><li><b>Scans in production paths.</b></li><li><b>Unbounded embedded arrays</b> growing toward document size limits.</li><li><b>Redis as the only store</b> for data that must not be lost, without persistence.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write down every access pattern before designing keys.</li><li>Choose high-cardinality partition keys with even traffic.</li><li>Add GSIs for extra patterns; shard hot keys.</li><li>Embed what is read together and bounded; reference the rest.</li><li>Decide consistency per read path.</li></ol>`
    }
  ],
  recap: [
    "Key-value and document stores are fast for designed access patterns.",
    "Partition key decides placement; sort key orders within it.",
    "GSIs serve other patterns; Scans are a last resort.",
    "Hot keys need write sharding.",
    "Embed bounded, co-read data; reference shared or growing data."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "kvdoc-shards",
      title: "How many shards?",
      instructions: "<p>A key receives 4,500 writes a second. One partition takes about 1,000. With headroom of 2×, how many write shards should the key be split into?</p>",
      unit: "shards",
      answer: 9,
      range: [9, 10],
      steps: "4,500 × 2 = 9,000 ÷ 1,000 = 9 shards (10 is a round choice).",
      hint: "Traffic with headroom ÷ partition limit."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "kvdoc-embed",
      title: "Embed or reference?",
      instructions: "<p>In a document store, embed or reference?</p>",
      buckets: ["Embed", "Reference"],
      items: [
        { text: "An order's lines", bucket: "Embed", why: "Read together, bounded." },
        { text: "The customer who placed the order", bucket: "Reference", why: "Shared by many orders." },
        { text: "A blog post's comments (can reach 100,000)", bucket: "Reference", why: "Unbounded growth." },
        { text: "A user's shipping addresses (a few)", bucket: "Embed", why: "Small and read with the user." }
      ],
      hint: "Read together and bounded?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "kvdoc-key",
      title: "Partition key for chat",
      instructions: "<p>A chat app stores messages and always loads the newest 50 messages of one conversation. Which key design?</p>",
      options: [
        { text: "Partition key message_id", why: "Loading a conversation needs a Scan." },
        { text: "Partition key date", why: "Hot partition and wrong grouping." },
        { text: "Partition key conversation_id, sort key timestamp#message_id", why: "Correct. One Query, newest first." }
      ],
      answer: 2,
      hint: "What is the access pattern?"
    }
  ],
  quiz: [
    { q: "Which DynamoDB operations are fast?", options: ["GetItem and Query", "Scan", "Joins"], answer: 0, explain: "Key-based." },
    { q: "What causes a hot partition?", options: ["Too many indexes", "Too much traffic on one key value", "Small items"], answer: 1, explain: "Uneven keys." },
    { q: "What is write sharding?", options: ["Deleting old writes", "Adding a suffix to spread one hot key over many partitions", "Backups"], answer: 1, explain: "date#0…#9." },
    { q: "When should you embed in a document?", options: ["Shared data", "Data read together and bounded in size", "Unbounded lists"], answer: 1, explain: "Order lines." },
    { q: "How should you design a key-value model?", options: ["From the old relational schema", "From the access patterns", "Randomly"], answer: 1, explain: "Queries first." },
    { q: "DynamoDB reads are by default:", options: ["Eventually consistent", "Serializable", "Always strongly consistent"], answer: 0, explain: "Strong on request." }
  ],
  project: {
    id: "kvdoc-project",
    title: "Design a ride-hailing trips table",
    kind: "decision",
    instructions: "<p>Access patterns: a rider's trips newest first; a driver's trips for a payout week; one trip by id (from a receipt link); all active trips in a city (for operations, 50,000 active at peak). Design keys and indexes in a key-value store.</p>",
    prompts: [
      { label: "Table keys and each GSI.", rows: 4 },
      { label: "How each access pattern is served, and hot-key handling.", rows: 4 }
    ],
    checklist: ["Rider pattern by key and sort key.", "Driver pattern by a GSI.", "Trip id lookup.", "Active trips by city sharded.", "No Scans."],
    model: "<p>Table: PK = TRIP#trip_id (GetItem for receipts). GSI1: PK = RIDER#rider_id, SK = started_at (rider history). GSI2: PK = DRIVER#driver_id, SK = started_at (payout range Query). Active trips: a sparse GSI3 with PK = CITY#city#shard (0–19) and SK = started_at, populated only while active and removed on completion; operations queries all 20 shards in parallel.</p>",
    hint: "One key or index per pattern.",
    stretch: ["How would you handle a single-table design instead?"]
  }
});
