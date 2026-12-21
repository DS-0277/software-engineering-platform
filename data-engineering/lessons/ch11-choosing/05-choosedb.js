// Data Engineering · Chapter 11 · A decision framework
window.LESSONS.push({
  id: "choosedb",
  title: "A decision framework for databases",
  summary: "Choose databases from requirements: access patterns, consistency, scale, latency, operations and team. When one PostgreSQL is enough, when to add specialised stores, and how to justify the choice.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A three-person startup runs PostgreSQL, MongoDB, Redis, Elasticsearch, Cassandra and a warehouse, because each was "the best tool for the job". Half their time goes to upgrades, backups and on-call for six systems at a scale one would handle. Elsewhere, a company that kept everything in one database for too long has analytics queries slowing checkout every Monday. Choosing well means balancing fit against cost of running.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Work through requirements in order:</p><ol><li><b>Access patterns</b>: point lookups, range scans, joins, full-text search, similarity, aggregations over history.</li><li><b>Consistency and integrity</b>: does it need ACID transactions and constraints? Can reads be stale?</li><li><b>Scale</b>: data size, reads and writes per second, growth.</li><li><b>Latency</b>: milliseconds or microseconds? Single region or global?</li><li><b>Availability and durability</b>: tolerated downtime (RTO) and data loss (RPO).</li><li><b>Operations</b>: managed or self-run, backups, upgrades, monitoring, team skills.</li><li><b>Cost</b>: licences, instances, storage, data transfer, and people.</li></ol><p>A useful default: <b>start with one relational database</b> (often PostgreSQL), plus a warehouse for analytics, and add a specialised store only when a measured requirement exceeds what you have.</p><p>In the diorama, choose an architecture for a shop today, then grow traffic 50×.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Each added database brings a <b>data synchronisation</b> problem: how does product data reach the search index, or orders reach the warehouse? Use CDC or an outbox pattern rather than dual writes from application code, which drift when one write fails.</p><p>Write the decision down as an <b>architecture decision record</b> (ADR): context, options considered, decision, consequences, and the measurements that would make you revisit it. Run a proof of concept with your real data and queries; vendor benchmarks rarely match your workload.</p><p>Watch for lock-in: proprietary APIs and query languages make leaving expensive. Wire-compatible alternatives (PostgreSQL-compatible, MySQL-compatible, Redis-compatible, S3-compatible) and open table formats keep options open.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>PostgreSQL alone: 4 of 5 today (analytics hurts checkout).</li><li>PostgreSQL + warehouse via CDC: all 5 today, 2 systems.</li><li>Four systems today: all 5, but twice the systems to run for the same result.</li><li>At 50× traffic: PostgreSQL + warehouse struggles with search and sessions; adding Redis and OpenSearch now earns its keep.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Decide with data: compute the cache hit ratio in each sample before adding a separate cache.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL with extensions (JSONB, pg_trgm, PostGIS, pgvector, TimescaleDB) covers many specialised needs at moderate scale. Managed services reduce operational load: RDS/Aurora, Cloud SQL, Azure Database, Atlas, ElastiCache, OpenSearch Service. CDC tools (Debezium, Fivetran, Airbyte, AWS DMS) connect stores. ADR templates: Michael Nygard's format, MADR.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Choosing by popularity or CV value.</b></li><li><b>Polyglot persistence by default</b>, multiplying operations work.</li><li><b>Dual writes</b> from app code to several stores.</li><li><b>Analytics on the production OLTP database.</b></li><li><b>No proof of concept</b> with real queries.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Start from access patterns and non-functional requirements.</li><li>Default to one relational database plus a warehouse.</li><li>Add a store only for a measured need.</li><li>Sync stores with CDC or an outbox.</li><li>Record decisions and revisit triggers in an ADR.</li></ol>`
    }
  ],
  recap: [
    "Requirements first: access, consistency, scale, latency, availability, operations, cost.",
    "One relational database plus a warehouse covers most needs.",
    "Each extra store adds operations and sync work.",
    "Use CDC or an outbox, not dual writes.",
    "Write an ADR with revisit triggers."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "choosedb-ops",
      title: "Operations time",
      instructions: "<p>Each self-run database takes about 4 engineer-days a month (upgrades, backups, tuning, on-call). How many engineer-days a year do 5 extra databases cost?</p>",
      unit: "engineer-days",
      answer: 240,
      range: [240, 240],
      steps: "5 × 4 days × 12 months = 240 engineer-days: about a full-time engineer.",
      hint: "Per database per month × databases × months."
    },
    {
      kind: "scenario",
      type: "order",
      id: "choosedb-steps",
      title: "Order the decision steps",
      instructions: "<p>Put the steps in order.</p>",
      items: ["List access patterns and requirements", "Shortlist databases that fit", "Run a proof of concept with real data and queries", "Record the decision and revisit triggers in an ADR"],
      hint: "Requirements before products.",
      explain: "Measure before committing, then document."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "choosedb-sync",
      title: "Keep the search index in sync",
      instructions: "<p>Products live in PostgreSQL and must appear in OpenSearch within seconds. What is the most reliable approach?</p>",
      options: [
        { text: "Have the app write to both stores", why: "A failure between the writes leaves them out of sync." },
        { text: "Re-index everything nightly", why: "Up to a day stale." },
        { text: "Stream changes with CDC (or an outbox table) into the indexer", why: "Correct. Every committed change is delivered, in order." }
      ],
      answer: 2,
      hint: "What if one of two writes fails?"
    }
  ],
  quiz: [
    { q: "What should drive a database choice?", options: ["Popularity", "Access patterns and requirements", "Logo colour"], answer: 1, explain: "Requirements first." },
    { q: "A cost of each extra database is:", options: ["Nothing", "Operations and synchronisation work", "Faster queries everywhere"], answer: 1, explain: "Backups, upgrades, on-call, sync." },
    { q: "Why avoid dual writes?", options: ["Stores drift when one write fails", "They are too fast", "They need SQL"], answer: 0, explain: "Use CDC or outbox." },
    { q: "What is an ADR?", options: ["A database engine", "An architecture decision record", "A backup format"], answer: 1, explain: "Context, options, decision, consequences." },
    { q: "Where should heavy analytics run?", options: ["On the primary", "A warehouse, not the OLTP database", "In the cache"], answer: 1, explain: "Protect production." },
    { q: "When add a specialised store?", options: ["Always", "When a measured requirement exceeds the current one", "Never"], answer: 1, explain: "Evidence first." }
  ],
  project: {
    id: "choosedb-project",
    title: "Write a database ADR",
    kind: "decision",
    instructions: "<p>A travel booking site (bookings with payments, hotel search by location, price filters and free text, personalised recommendations, analytics) is moving off a legacy Oracle system. Write an ADR choosing its databases.</p>",
    prompts: [
      { label: "Context, requirements and options considered.", rows: 5 },
      { label: "Decision, consequences and revisit triggers.", rows: 5 }
    ],
    checklist: ["Requirements on all key axes.", "At least two options compared.", "Bookings in an ACID database.", "Search and analytics addressed with sync method.", "Revisit triggers measurable."],
    model: "<p>Context: 2M bookings/month, search 500 req/s with geo and text, 3-person platform team. Options: (A) PostgreSQL + PostGIS + pg_trgm + warehouse; (B) PostgreSQL + OpenSearch + warehouse; (C) a document store + search engine. Decision: B. Bookings and payments in managed PostgreSQL; hotel search in OpenSearch (geo, facets, relevance), fed by Debezium CDC; analytics and recommendation features in the warehouse via CDC. Consequences: two extra managed services, CDC to operate. Revisit: if search QPS stays under 100, drop OpenSearch for PostGIS + full-text; if bookings exceed 70% of primary write capacity, evaluate sharding by region.</p>",
    hint: "Options, decision, consequences, triggers.",
    stretch: ["What would make you choose option A instead?"]
  }
});
