// Data Engineering · Chapter 19 · Sharding
window.LESSONS.push({
  id: "sharding",
  title: "Sharding and shard keys",
  summary: "Split data across servers when one is not enough: range, hash and directory sharding, choosing a shard key, hot spots and giant tenants, cross-shard queries, and resharding.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A platform has outgrown the largest database server money can rent: writes saturate it, and the data no longer fits. Replicas help only with reads. The next step is <b>sharding</b>: splitting the data across several independent databases. Done with the wrong key, it creates one overloaded shard and turns every query into a fan-out across all of them.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Each row belongs to exactly one <b>shard</b>, chosen from its <b>shard key</b>:</p><ul><li><b>Range</b> sharding: key ranges map to shards (A–F, G–M…). Good for range scans; risky with monotonically increasing keys (time, sequences) that send all new writes to one shard.</li><li><b>Hash</b> sharding: hash(key) picks the shard. Spreads load evenly; range scans touch all shards.</li><li><b>Directory</b> (lookup) sharding: a table maps keys (e.g. tenants) to shards. Flexible: big tenants can be moved or split.</li></ul><p>A good shard key has high cardinality, spreads load evenly, and appears in most queries so they route to one shard. Data that is queried together (a tenant, a customer and their orders) should share a shard.</p><p>In the diorama, choose a key for a multi-tenant platform.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Hot spots</b> come from skew: one key with far more traffic (a celebrity user, a giant tenant). Fixes include dedicated shards, sub-sharding the big key, or adding a suffix to spread it.</p><p><b>Cross-shard operations</b> are expensive: scatter-gather queries, joins across shards, unique constraints and transactions spanning shards (lesson 19.4). Keep analytics off the shards: feed a warehouse by CDC.</p><p><b>Resharding</b> moves data when shards fill up. Simple <code>hash % N</code> moves almost everything when N changes; <b>consistent hashing</b> or many small virtual shards (e.g. 4,096 mapped onto physical nodes) move only a fraction. Distributed SQL databases (CockroachDB, Spanner, YugabyteDB, TiDB) and Vitess or Citus automate splitting and rebalancing; DynamoDB and Cassandra partition by key automatically (chapter 11).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Order date (range): today's shard takes 100% of writes; customer history scans 8 shards.</li><li>Hash of customer: busiest shard 14%; history on 1 shard.</li><li>Hash of tenant: MegaMart's shard takes 45%.</li><li>Tenant with MegaMart split across 4 shards: 15%, and tenants stay together.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Check shard balance for a modulo shard key.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Citus (PostgreSQL distributed tables with a distribution column), Vitess (MySQL, vindexes), MongoDB sharded clusters (shard keys, chunks, zones), CockroachDB/Spanner/YugabyteDB/TiDB (automatic range splits), DynamoDB and Cassandra partition keys, Elasticsearch shards.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Sharding too early</b>, before vertical scaling, replicas and partitioning.</li><li><b>Monotonic keys</b> with range sharding.</li><li><b>Keys absent from queries</b>, so everything scatters.</li><li><b>Ignoring skew</b> from giant tenants.</li><li><b>hash % N</b> without a resharding plan.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Exhaust simpler scaling first.</li><li>Pick a key that is in most queries and spreads load.</li><li>Co-locate data queried together.</li><li>Plan for giant tenants and resharding (virtual shards).</li><li>Move analytics to a warehouse.</li></ol>`
    }
  ],
  recap: [
    "Sharding splits data across independent servers.",
    "Range, hash and directory sharding trade scans for balance and flexibility.",
    "The shard key should spread load and appear in queries.",
    "Skewed keys create hot shards.",
    "Plan resharding with consistent hashing or virtual shards."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "sharding-move",
      title: "Resharding cost",
      instructions: "<p>With hash % N, going from 8 to 9 shards keeps a key on its shard only if hash % 8 = hash % 9. Roughly what percentage of keys move? (About 1/9 stay.)</p>",
      unit: "%",
      answer: 89,
      range: [85, 92],
      steps: "About 8 in 9 keys change shard: ~89% move. Consistent hashing would move about 1/9 ≈ 11%.",
      hint: "Most keys move."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "sharding-key",
      title: "Good or bad shard key?",
      instructions: "<p>Classify each key for its workload.</p>",
      buckets: ["Good key", "Bad key"],
      items: [
        { text: "user_id for a social app's per-user feeds", bucket: "Good key", why: "In every query, spreads well." },
        { text: "created_at for an append-heavy event table (range)", bucket: "Bad key", why: "All writes hit the newest shard." },
        { text: "country for a global app with 60% US users", bucket: "Bad key", why: "Skewed." },
        { text: "tenant_id for B2B SaaS with many similar-sized tenants", bucket: "Good key", why: "Co-locates tenant data." }
      ],
      hint: "Spread and query fit."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "sharding-report",
      title: "Cross-tenant report",
      instructions: "<p>Finance wants daily revenue across all tenants from a 32-shard cluster. Best approach?</p>",
      options: [
        { text: "Scatter-gather across 32 shards every few minutes", why: "Loads every shard." },
        { text: "Re-shard by date", why: "Breaks the main workload." },
        { text: "Stream changes from all shards to a warehouse and query there", why: "Correct. Keeps shards for transactions." }
      ],
      answer: 2,
      hint: "Analytics elsewhere."
    }
  ],
  quiz: [
    { q: "Hash sharding is good for:", options: ["Range scans", "Even load", "Sorted reads"], answer: 1, explain: "Scans hit all shards." },
    { q: "Why is a timestamp a poor range shard key?", options: ["Timestamps are large", "New writes all go to one shard", "They cannot be hashed"], answer: 1, explain: "Monotonic." },
    { q: "A good shard key appears:", options: ["Only in reports", "Nowhere", "In most queries"], answer: 2, explain: "Single-shard routing." },
    { q: "Consistent hashing helps with:", options: ["Moving few keys when resharding", "Faster joins", "Encryption"], answer: 0, explain: "Not hash % N." },
    { q: "A giant tenant on a tenant-hashed cluster causes:", options: ["Even load", "Fewer queries", "A hot shard"], answer: 2, explain: "Split it." },
    { q: "Which system shards PostgreSQL?", options: ["Kafka", "Citus", "Airflow"], answer: 1, explain: "Distributed tables." }
  ],
  project: {
    id: "sharding-project",
    title: "Shard a messaging app",
    kind: "decision",
    instructions: "<p>A chat app stores 50 billion messages. Queries: load the latest 50 messages of a conversation; list a user's conversations; search a user's messages. Some group chats have 100,000 members. Design the sharding.</p>",
    prompts: [
      { label: "Shard keys for messages and conversations.", rows: 4 },
      { label: "Hot spots, search and resharding.", rows: 4 }
    ],
    checklist: ["Messages keyed by conversation.", "Per-user conversation index.", "Large-group handling.", "Search outside the shards.", "Virtual shards for growth."],
    model: "<p>Messages: shard by conversation_id (hash), clustered by (conversation_id, message_time desc): latest 50 is one shard, one range. User inbox: a separate table keyed by user_id listing conversations with last activity. Huge groups: fan-out on read with caching of the latest page; split hot conversations by time bucket if needed. Search: CDC into Elasticsearch/OpenSearch indexed by user. Use 4,096 virtual shards mapped to physical nodes; move virtual shards to rebalance (or use Cassandra/ScyllaDB which do this).</p>",
    hint: "Key by the most frequent access path.",
    stretch: ["How do you show unread counts without cross-shard queries?"]
  }
});
