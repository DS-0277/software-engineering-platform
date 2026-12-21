// Data Engineering · Chapter 16 · Schema migrations without downtime
window.LESSONS.push({
  id: "migrations",
  title: "Schema migrations without downtime",
  summary: "Change schemas on live databases safely: migration tools, the expand-and-contract pattern, lock-safe DDL, batched backfills, online index builds, and rollback plans.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A developer renames a column and deploys. For two minutes, half the servers still run the old code and every request that touches the column fails. Another team backfills a new column with one UPDATE over 500 million rows: writes to the table stall for forty minutes and the read replica falls an hour behind. Changing a schema is easy; changing it while the system keeps serving traffic takes a method.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Migration tools</b> keep versioned, reviewed scripts in the repository and apply them in order: Flyway, Liquibase, Alembic, Django and Rails migrations, Atlas, sqitch, and dbt for warehouse models.</p><p>The <b>expand and contract</b> (parallel change) pattern keeps every running app version compatible:</p><ol><li><b>Expand</b>: add the new structure (column, table) without removing the old.</li><li><b>Migrate code</b>: deploy code that writes both, reads old.</li><li><b>Backfill</b> existing rows in small batches.</li><li><b>Switch</b> reads to the new structure.</li><li><b>Contract</b>: stop writing the old one, then drop it in a later release.</li></ol><p>In the diorama, rename a column on a busy table.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Lock-safe DDL in PostgreSQL:</p><ul><li>Set <code>lock_timeout</code> (and retry) so a DDL never queues behind long queries and blocks traffic (chapter 15).</li><li>Adding a nullable column, or one with a constant default (PostgreSQL 11+), is instant; changing a column's type usually rewrites the table.</li><li><code>CREATE INDEX CONCURRENTLY</code> builds without blocking writes; it cannot run inside a transaction and may leave an invalid index on failure.</li><li>Add constraints as <code>NOT VALID</code>, then <code>VALIDATE CONSTRAINT</code> separately; for NOT NULL, validate a CHECK constraint first.</li></ul><p>Backfill in batches keyed by primary key ranges, with pauses, watching replica lag and WAL volume. Online schema change tools (gh-ost, pt-online-schema-change for MySQL; pg_repack, pgroll, Reshape for PostgreSQL) automate copy-and-swap. Every migration needs a rollback plan, and destructive steps (drops) should wait until the old path is unused.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Rename in place: 1,200 failed requests during the rolling deploy.</li><li>Expand/contract with one big UPDATE: no failures, but 40 minutes of blocked writes and 45 minutes of replica lag.</li><li>Batched backfill: lag 0.2 minutes, but without lock_timeout the ADD COLUMN waited behind the report and blocked traffic for 3 minutes.</li><li>Expand/contract + batches + lock_timeout: zero failures, nothing blocked.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Track backfill progress: rows not yet migrated.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Flyway, Liquibase, Alembic, Atlas, sqitch, Prisma Migrate; linters such as squawk and strong_migrations that flag dangerous DDL; pgroll and Reshape for PostgreSQL expand/contract; gh-ost and pt-online-schema-change for MySQL; PlanetScale deploy requests; dbt contracts and versions for warehouse models.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Renames and drops in the same release</b> as code changes.</li><li><b>Huge single-transaction backfills.</b></li><li><b>DDL without lock_timeout.</b></li><li><b>CREATE INDEX without CONCURRENTLY</b> on busy tables.</li><li><b>Untested rollbacks.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Version all schema changes and review them.</li><li>Use expand and contract for breaking changes.</li><li>Use lock timeouts and online index builds.</li><li>Backfill in batches, watching lag.</li><li>Lint migrations in CI and rehearse on production-size copies.</li></ol>`
    }
  ],
  recap: [
    "Version and review migrations like code.",
    "Expand, migrate, backfill, switch, contract.",
    "Use lock_timeout and CONCURRENTLY for safe DDL.",
    "Backfill in batches and watch replica lag.",
    "Drop old structures only after nothing uses them."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "migrations-batches",
      title: "Backfill time",
      instructions: "<p>500 million rows are backfilled in batches of 10,000. Each batch takes 0.4 s, followed by a 0.1 s pause. About how many hours does it take?</p>",
      unit: "hours",
      answer: 6.9,
      range: [6.8, 7.0],
      steps: "50,000 batches × 0.5 s = 25,000 s ≈ 6.9 hours.",
      hint: "Batches × (work + pause)."
    },
    {
      kind: "scenario",
      type: "order",
      id: "migrations-order",
      title: "Expand and contract",
      instructions: "<p>Order the steps to replace column <code>amt</code> with <code>amount_cents</code>.</p>",
      items: ["Add amount_cents (nullable)", "Deploy code that writes both columns", "Backfill amount_cents in batches", "Deploy code that reads amount_cents", "Drop amt in a later release"],
      hint: "Never break the running version.",
      explain: "Each step is compatible with the code running before and after it."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "migrations-risk",
      title: "Safe or risky on a busy PostgreSQL table?",
      instructions: "<p>Classify each operation.</p>",
      buckets: ["Safe online", "Risky (rewrite or long lock)"],
      items: [
        { text: "ADD COLUMN note text (nullable)", bucket: "Safe online", why: "Metadata only." },
        { text: "ALTER COLUMN id TYPE bigint", bucket: "Risky (rewrite or long lock)", why: "Rewrites the table." },
        { text: "CREATE INDEX CONCURRENTLY", bucket: "Safe online", why: "Does not block writes." },
        { text: "CREATE INDEX (without CONCURRENTLY)", bucket: "Risky (rewrite or long lock)", why: "Blocks writes during the build." },
        { text: "ADD CONSTRAINT … NOT VALID, then VALIDATE", bucket: "Safe online", why: "Validation takes a weaker lock." }
      ],
      hint: "Rewrite or long lock?"
    }
  ],
  quiz: [
    { q: "Expand and contract keeps:", options: ["Old and new app versions working during change", "Tables small", "Indexes fresh"], answer: 0, explain: "Compatibility." },
    { q: "Why backfill in batches?", options: ["It is required by SQL", "Short locks and steady WAL and replica lag", "It is faster in total"], answer: 1, explain: "Protect production." },
    { q: "CREATE INDEX CONCURRENTLY:", options: ["Is instant", "Drops old indexes", "Builds without blocking writes"], answer: 2, explain: "Cannot run in a transaction." },
    { q: "What does lock_timeout do for DDL?", options: ["Speeds up DDL", "Gives up instead of blocking traffic", "Disables locks"], answer: 1, explain: "Retry later." },
    { q: "When should you drop the old column?", options: ["After no running code uses it", "In the same deploy", "Never"], answer: 0, explain: "Contract last." },
    { q: "Which tool is a migration framework?", options: ["Grafana", "Flyway", "Kafka"], answer: 1, explain: "Also Liquibase, Alembic." }
  ],
  project: {
    id: "migrations-project",
    title: "Change a primary key type",
    kind: "decision",
    instructions: "<p>The <code>events.id</code> column is an int nearing its 2.1 billion limit (1.9 billion used, growing 20 million a day). The table is 2 TB and referenced by two foreign keys. Plan the migration to bigint without downtime.</p>",
    prompts: [
      { label: "Deadline and steps.", rows: 5 },
      { label: "Risks, monitoring and rollback.", rows: 4 }
    ],
    checklist: ["Deadline computed (about 12 days).", "New bigint column with dual writes.", "Batched backfill with lag monitoring.", "Index built concurrently, swap in a short transaction.", "Foreign keys handled; rollback path."],
    model: "<p>Deadline: (2,147M − 1,900M) ÷ 20M ≈ 12 days, so start now. Add id_new bigint; trigger copies id to id_new on insert/update. Backfill id_new in 10k-row batches over a few days, watching replica lag. CREATE UNIQUE INDEX CONCURRENTLY on id_new; repeat for referencing columns. In one short transaction with lock_timeout: drop the old PK, add PK USING INDEX, rename columns, switch the sequence to bigint; re-create foreign keys NOT VALID and validate later. Rollback: keep the old column until a week after; the trigger allows switching back.</p>",
    hint: "Compute the deadline first.",
    stretch: ["Would logical replication to a new table be simpler?"]
  }
});
