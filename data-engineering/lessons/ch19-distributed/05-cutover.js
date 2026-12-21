// Data Engineering · Chapter 19 · Database migrations and cut-over
window.LESSONS.push({
  id: "cutover",
  title: "Database migrations and cut-over",
  summary: "Move live data between databases or platforms safely: online backfill with CDC, verification by checksums and shadow reads, gradual cut-over behind feature flags, and keeping a rollback path.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Every few years a data team moves something big: a monolith database to a distributed one, on-premises to cloud, one warehouse to another. The traditional plan is a weekend with the system offline, a dump and restore, and hope. When it goes wrong at 4 a.m. there is no way back because new writes went only to the new system. Modern migrations are designed to be boring.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A safe migration has four phases:</p><ol><li><b>Copy</b>: bulk-load a consistent snapshot while the old system keeps serving.</li><li><b>Sync</b>: stream every change since the snapshot with <b>CDC</b> (chapter 2) or logical replication (chapter 18), in commit order, until the new system lags by seconds.</li><li><b>Verify</b>: compare row counts and checksums per key range, and run <b>shadow reads</b> (send reads to both, compare answers, serve the old one).</li><li><b>Switch</b> gradually behind a feature flag (1% → 10% → 100%), with <b>reverse replication</b> from new to old so rollback stays possible until you decide it is done.</li></ol><p>Avoid application <b>dual writes</b> as the sync method: when one write fails, the systems drift silently.</p><p>In the diorama, move 4 TB with minimal risk.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Verification at scale: hash rows per primary-key range on both sides and compare hashes, drilling into ranges that differ (tools such as data-diff do this). Compare business aggregates too (daily revenue per region). Expect differences from type mapping (timestamps, decimals, collation, NULL vs empty string) and plan the conversions explicitly.</p><p>For warehouse migrations, run old and new pipelines in parallel for weeks and compare outputs table by table before switching dashboards. Inventory consumers early: undocumented queries and exports are what usually break.</p><p>Write a runbook with go/no-go criteria, a rehearsal on production-size data, a communication plan, and a decommission date for the old system once the rollback window closes.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Dump and restore: 6 hours down; big bang: no rollback.</li><li>App dual writes: 4,000 rows drift; even with verification, more drift appears during the switch.</li><li>CDC without verification: 1,200 mangled timestamps go live.</li><li>CDC + verification + gradual switch with reverse sync: 1 minute down, zero bad rows, rollback possible.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Reconcile orders against their lines before cut-over.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>AWS DMS, Google Database Migration Service, Azure DMS, Debezium, Striim, Fivetran/HVR; RDS Blue/Green deployments; data-diff and dbt audit_helper for comparisons; feature-flag platforms (LaunchDarkly, Unleash); Vitess MoveTables and VDiff for MySQL; CockroachDB MOLT tools.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Big-bang weekends</b> with no rollback.</li><li><b>Dual writes</b> from the application.</li><li><b>Skipping verification.</b></li><li><b>Forgotten consumers</b> of the old system.</li><li><b>Never decommissioning</b> the old system.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Copy online and sync with CDC.</li><li>Verify with checksums and shadow reads.</li><li>Switch gradually behind a flag.</li><li>Keep reverse sync until the rollback window closes.</li><li>Rehearse, and set a decommission date.</li></ol>`
    }
  ],
  recap: [
    "Copy, sync, verify, switch.",
    "CDC keeps the new system current without dual writes.",
    "Checksums and shadow reads catch differences before users do.",
    "Gradual switching limits blast radius.",
    "Reverse replication keeps rollback possible."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "cutover-copy",
      title: "Backfill duration",
      instructions: "<p>4 TB is bulk-loaded at 200 MB/s. About how many hours does the copy take? (1 TB = 1,000,000 MB.)</p>",
      unit: "hours",
      answer: 5.6,
      range: [5.4, 5.8],
      steps: "4,000,000 MB ÷ 200 MB/s = 20,000 s ≈ 5.6 hours, while the old system keeps serving.",
      hint: "Size ÷ speed."
    },
    {
      kind: "scenario",
      type: "order",
      id: "cutover-phases",
      title: "Migration phases",
      instructions: "<p>Order the phases.</p>",
      items: ["Bulk-load a consistent snapshot", "Stream changes with CDC until lag is seconds", "Verify with checksums and shadow reads", "Shift traffic gradually behind a flag", "Close the rollback window and decommission"],
      hint: "Copy, sync, verify, switch, retire.",
      explain: "Each phase reduces risk before the next."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "cutover-dual",
      title: "Why not dual writes?",
      instructions: "<p>A developer proposes writing every order to both databases from the application. What is the main risk?</p>",
      options: [
        { text: "It is too slow", why: "Speed is secondary." },
        { text: "Databases forbid it", why: "They do not." },
        { text: "When one write fails or times out, the databases drift with no record of it", why: "Correct. CDC replays committed history instead." }
      ],
      answer: 2,
      hint: "Two writes, one can fail."
    }
  ],
  quiz: [
    { q: "The safest way to keep a new database in sync during migration:", options: ["Application dual writes", "Nightly dumps", "CDC from the old database"], answer: 2, explain: "Ordered, complete." },
    { q: "Shadow reads:", options: ["Query both systems and compare, serving the old", "Hide reads", "Cache reads"], answer: 0, explain: "Verification." },
    { q: "Why switch gradually?", options: ["To limit the impact of problems", "It is faster", "To avoid CDC"], answer: 0, explain: "Blast radius." },
    { q: "Reverse replication enables:", options: ["Faster copies", "Sharding", "Rollback after switching"], answer: 2, explain: "Old stays current." },
    { q: "Checksums per key range help to:", options: ["Find differing rows efficiently", "Compress data", "Speed up queries"], answer: 0, explain: "Drill down." },
    { q: "A common hidden migration risk:", options: ["Too many indexes", "Short table names", "Unknown consumers of the old system"], answer: 2, explain: "Inventory early." }
  ],
  project: {
    id: "cutover-project",
    title: "Migrate a warehouse",
    kind: "decision",
    instructions: "<p>Move a 50 TB on-premises warehouse with 400 pipelines and 1,200 dashboards to a cloud lakehouse within 9 months, without a reporting outage. Plan it.</p>",
    prompts: [
      { label: "Phases, ordering and parallel running.", rows: 5 },
      { label: "Verification, cut-over and decommissioning.", rows: 4 }
    ],
    checklist: ["Inventory of consumers and pipelines.", "Waves by domain.", "Parallel running with comparisons.", "Dashboard cut-over with rollback.", "Decommission plan."],
    model: "<p>Month 1: inventory pipelines, tables, dashboards and usage (query logs); retire unused (often 30-40%). Then migrate in waves by domain: replicate raw sources to the lake via CDC, rebuild models in dbt, run old and new in parallel; compare row counts, checksums and key metrics daily with data-diff/audit_helper. Cut over dashboards per domain behind a switch in the BI semantic layer; keep the old warehouse read-only for 30 days for rollback. Freeze changes on old pipelines per wave. Decommission after the last wave plus 30 days.</p>",
    hint: "Inventory, waves, parallel run, compare.",
    stretch: ["How would you prioritise which domain moves first?"]
  }
});
