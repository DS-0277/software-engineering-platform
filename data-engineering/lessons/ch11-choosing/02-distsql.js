// Data Engineering · Chapter 11 · Relational and distributed SQL
window.LESSONS.push({
  id: "distsql",
  title: "Relational and distributed SQL",
  summary: "How far one relational database goes (vertical scaling, replicas), when to shard, and how distributed SQL (NewSQL) keeps transactions across machines and regions, at a latency cost.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A fintech's PostgreSQL primary is at 90% CPU during peaks. Read replicas took the reporting load, but every payment is a write. The options are: buy the biggest machine available, split accounts over several databases by hand, or move to a distributed SQL database. Each solves the write problem and brings a different new problem.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Scale up</b>: a bigger machine. Modern servers with hundreds of cores and terabytes of RAM take a single PostgreSQL or MySQL primary a very long way. Simple, but there is a ceiling and a single point of failure.</li><li><b>Read replicas</b>: copies that serve reads. They do not add write capacity.</li><li><b>Application sharding</b>: split data by a key (account id) over several independent databases. Scales writes, but cross-shard queries and transactions become the application's problem, and rebalancing is manual.</li><li><b>Distributed SQL (NewSQL)</b>: one logical SQL database that splits data into ranges, replicates each range (typically 3 times) with a consensus protocol (Raft or Paxos), and runs distributed ACID transactions across ranges. CockroachDB, Google Spanner, YugabyteDB, TiDB, Amazon Aurora DSQL.</li></ul><p>In the diorama, choose an architecture for a ledger that needs 60,000 writes a second, atomic transfers and survival of a region outage.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>In distributed SQL, a write is committed when a majority of a range's replicas have it. With replicas in three regions, that means at least one cross-region round trip per commit: tens of milliseconds instead of a few. Placement controls this: keep a table's leaseholders and replicas near its users (regional by row, follower reads, geo-partitioning) when full region survival is not needed.</p><p>Transactions touching several ranges use a two-phase commit coordinated by the database, with timestamps to order them: Spanner uses TrueTime (atomic clocks and GPS bounding clock uncertainty), CockroachDB hybrid logical clocks. Contention between transactions causes retries, which applications must handle.</p><p>Compatibility varies: CockroachDB and YugabyteDB speak the PostgreSQL wire protocol, TiDB speaks MySQL; not every extension or feature is supported. Vitess (MySQL) and Citus (PostgreSQL) are middle grounds: sharding layers that make many shards look like one database.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>One primary: 20,000 writes/s, atomic transfers, but a region outage stops writes (1 of 3).</li><li>App sharding: 60,000 writes/s, but cross-shard transfers are two separate transactions and an outage takes down a third of accounts (1 of 3).</li><li>Distributed SQL across 3 regions: all 3 handled, with commits around 12 ms instead of 2 ms. A 5 ms commit budget rules it out, or forces a single-region layout.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Whatever the architecture, a ledger's invariants must hold. Compute the total balance across all accounts.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Single-node: PostgreSQL, MySQL, SQL Server, Oracle (with RAC for shared-disk clustering). Managed: Amazon Aurora (distributed storage, one writer), AlloyDB. Sharding layers: Citus, Vitess, PlanetScale. Distributed SQL: CockroachDB, Spanner, YugabyteDB, TiDB, Aurora DSQL. Benchmarks: TPC-C, and the database's own load tests on your schema.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Distributing too early</b>, before a single tuned node is exhausted.</li><li><b>Expecting replicas to add write capacity.</b></li><li><b>Hand-sharding</b> without a plan for cross-shard transactions and resharding.</li><li><b>Ignoring commit latency</b> of multi-region consensus.</li><li><b>No retry logic</b> for transaction conflicts in distributed SQL.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Tune and scale up one node first.</li><li>Use replicas for reads and failover.</li><li>Choose a shard key that keeps transactions local.</li><li>Place data near its users in distributed SQL.</li><li>Retry transactions on serialization errors.</li></ol>`
    }
  ],
  recap: [
    "Scale up and read replicas go far; replicas do not add write capacity.",
    "Hand sharding scales writes but loses cross-shard transactions.",
    "Distributed SQL replicates ranges with consensus and keeps ACID.",
    "Multi-region consensus adds commit latency.",
    "Placement and retries matter in distributed SQL."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "distsql-latency",
      title: "Commit latency",
      instructions: "<p>Replicas sit in regions with round-trip times of 0 ms (local), 10 ms and 70 ms from the leader. A commit needs a majority of 3 (the leader plus one other). What is the minimum commit latency from replication alone?</p>",
      unit: "ms",
      answer: 10,
      range: [10, 10],
      steps: "The leader counts itself; it needs one more acknowledgement, and the fastest comes back in 10 ms.",
      hint: "The majority needs only the nearest other replica."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "distsql-first",
      title: "First step for write pressure",
      instructions: "<p>A PostgreSQL primary hits 80% CPU at peak with 8,000 writes/s. Most CPU goes to three unindexed UPDATE statements. What first?</p>",
      options: [
        { text: "Migrate to distributed SQL", why: "A large project for a tuning problem." },
        { text: "Add read replicas", why: "They do not take writes." },
        { text: "Fix the queries and indexes, then consider a larger instance", why: "Correct. Cheap, fast and often enough." }
      ],
      answer: 2,
      hint: "Find the cause before changing architecture."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "distsql-arch",
      title: "Pick the architecture",
      instructions: "<p>Choose for each system.</p>",
      buckets: ["Single primary", "Distributed SQL"],
      items: [
        { text: "Internal HR app, 200 users", bucket: "Single primary", why: "Tiny load." },
        { text: "Global bank ledger that must survive a region outage", bucket: "Distributed SQL", why: "Multi-region writes and survival." },
        { text: "SaaS app at 3,000 writes/s in one region", bucket: "Single primary", why: "Well within one node." },
        { text: "Gaming inventory with 200,000 writes/s across continents", bucket: "Distributed SQL", why: "Beyond one node, global." }
      ],
      hint: "Scale and geography."
    }
  ],
  quiz: [
    { q: "Do read replicas increase write capacity?", options: ["Yes", "Only on weekends", "No"], answer: 2, explain: "All writes go to the primary." },
    { q: "What does distributed SQL use to replicate each range?", options: ["Email", "Nightly backups", "Consensus (Raft or Paxos)"], answer: 2, explain: "Majority commits." },
    { q: "A cost of multi-region distributed SQL is:", options: ["Higher commit latency", "No SQL support", "No transactions"], answer: 0, explain: "Cross-region round trips." },
    { q: "What breaks with hand-made sharding?", options: ["Single-row reads", "Atomic transactions across shards", "Indexes"], answer: 1, explain: "Two databases, two commits." },
    { q: "Which speaks the PostgreSQL wire protocol?", options: ["TiDB", "CockroachDB", "Cassandra"], answer: 1, explain: "So does YugabyteDB." },
    { q: "Spanner orders transactions using:", options: ["Random numbers", "TrueTime", "Row ids"], answer: 1, explain: "Bounded clock uncertainty." }
  ],
  project: {
    id: "distsql-project",
    title: "Scaling plan for a growing SaaS",
    kind: "decision",
    instructions: "<p>A B2B SaaS on one PostgreSQL primary grows 3× a year; it is at 40% of a large instance's write capacity, all customers in the EU, and a new contract requires surviving a data-centre failure with no data loss. Write a 3-year plan.</p>",
    prompts: [
      { label: "Steps for years 1, 2 and 3.", rows: 5 },
      { label: "How you meet 'no data loss on a data-centre failure'.", rows: 3 }
    ],
    checklist: ["Tuning and scale-up first.", "Synchronous replica in another zone.", "A shard key planned (tenant id).", "Distributed options evaluated with latency measured.", "Triggers for each step stated."],
    model: "<p>Year 1: tune queries, add a synchronous standby in a second availability zone (no data loss on zone failure), move reporting to replicas and CDC. Year 2 (~1.2× capacity): scale up the instance and evaluate sharding by tenant_id with Citus, since queries are per tenant. Year 3: either Citus (tenant-local transactions) or distributed SQL in one region across three zones, measured on real workload. Triggers: move to the next step when peak write utilisation passes 60%.</p>",
    hint: "One region, many zones.",
    stretch: ["What changes if customers arrive from the US too?"]
  }
});
