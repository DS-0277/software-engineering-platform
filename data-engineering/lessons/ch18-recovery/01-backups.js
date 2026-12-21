// Data Engineering · Chapter 18 · Backups and restore testing
window.LESSONS.push({
  id: "backups",
  title: "Backups and restore testing",
  summary: "Design backups that actually save you: RPO and RTO, full, incremental and snapshot backups, the 3-2-1 rule, immutable copies, retention, and automated restore tests.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Every company says it has backups. Fewer have backups that survive an attacker with admin keys, that go back far enough to predate a slow-burning mistake, and that have ever been restored. The day you need a backup is the worst day to learn it does not work.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Start from two targets agreed with the business:</p><ul><li><b>RPO</b> (recovery point objective): how much recent data you can afford to lose (e.g. 5 minutes).</li><li><b>RTO</b> (recovery time objective): how long you can be down while restoring (e.g. 1 hour).</li></ul><p>Then choose backup types:</p><ul><li><b>Logical</b> dumps (<code>pg_dump</code>): portable SQL or archive files; slow for large databases.</li><li><b>Physical</b> backups (pg_basebackup, pgBackRest, WAL-G, Barman): copies of data files plus WAL; fast to restore, enable point-in-time recovery.</li><li><b>Storage snapshots</b> (EBS, managed service snapshots): fast, incremental, crash-consistent.</li></ul><p>The <b>3-2-1 rule</b>: 3 copies, on 2 different media or services, 1 off-site (another account or region). Add <b>immutability</b> (object lock, vault lock) so that compromised credentials cannot delete backups.</p><p>In the diorama, recover from four incidents.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Retention</b> must exceed the time it takes to notice problems: silent corruption or bad data can go unnoticed for weeks. A common scheme keeps daily backups for 35 days, weekly for 3 months and monthly for a year or more (as compliance requires).</p><p>A backup is only proven by a <b>restore test</b>: automatically restore to a scratch instance, run checks (row counts, recent timestamps, application smoke tests), record the time taken (actual RTO) and alert on failure. Also rehearse the human side: who can restore, with which credentials, following which runbook.</p><p>Backups of a data platform include more than databases: object storage (versioning and replication), lake table metadata, warehouse time travel and fail-safe, configuration, secrets and infrastructure code.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Same-account snapshots, 7 days, untested: only the disk failure is recovered.</li><li>35-day retention: the deletion noticed after 20 days is recovered.</li><li>Immutable copy in another account: survives the attacker.</li><li>Weekly restore tests: the broken backup job is caught in week 1.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>For each failed backup, find the last good one before it.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>pgBackRest, WAL-G, Barman, pg_dump/pg_restore; AWS Backup (vault lock, cross-account copy), RDS automated backups and snapshots, Azure Backup, Google Cloud SQL backups; S3 Object Lock, versioning and replication; Snowflake time travel and fail-safe; BigQuery time travel and table snapshots.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Never testing restores.</b></li><li><b>Backups in the same account</b> with the same credentials.</li><li><b>Retention shorter</b> than detection time.</li><li><b>No RPO/RTO</b> agreed with the business.</li><li><b>Forgetting non-database state</b>: configs, secrets, metadata.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Agree RPO and RTO per system.</li><li>Follow 3-2-1 with an immutable off-account copy.</li><li>Keep retention longer than problems take to notice.</li><li>Automate restore tests and measure RTO.</li><li>Document and rehearse the restore runbook.</li></ol>`
    }
  ],
  recap: [
    "RPO is acceptable data loss; RTO is acceptable downtime.",
    "3-2-1: three copies, two media, one off-site.",
    "Immutable copies survive compromised credentials.",
    "Retention must outlast detection time.",
    "Only a tested restore proves a backup."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "backups-rto",
      title: "Restore time",
      instructions: "<p>A 3 TB database restores from backup at 500 MB/s, then needs 20 minutes of WAL replay and checks. About how many minutes is the RTO?</p>",
      unit: "minutes",
      answer: 120,
      range: [115, 125],
      steps: "3,000,000 MB ÷ 500 MB/s = 6,000 s = 100 min, + 20 = 120 minutes.",
      hint: "Size ÷ speed, plus replay."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "backups-rpo",
      title: "RPO or RTO?",
      instructions: "<p>Which target does each statement describe?</p>",
      buckets: ["RPO (data loss)", "RTO (downtime)"],
      items: [
        { text: "We can lose at most 5 minutes of orders", bucket: "RPO (data loss)", why: "How much data." },
        { text: "Checkout must be back within 30 minutes", bucket: "RTO (downtime)", why: "How long down." },
        { text: "Nightly backups only, so up to 24 hours lost", bucket: "RPO (data loss)", why: "Recovery point." },
        { text: "Restoring 3 TB takes 2 hours", bucket: "RTO (downtime)", why: "Recovery time." }
      ],
      hint: "Data or time?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "backups-ransom",
      title: "Ransomware",
      instructions: "<p>Attackers gained admin credentials in the production cloud account. Which backup survives?</p>",
      options: [
        { text: "Snapshots in the same account", why: "The same keys delete them." },
        { text: "A copy in a separate account with object lock in compliance mode", why: "Correct. Production credentials cannot delete it." },
        { text: "A replica database", why: "Replicas copy deletions and encryption too." }
      ],
      answer: 1,
      hint: "Isolation and immutability."
    }
  ],
  quiz: [
    { q: "RPO measures:", options: ["Acceptable data loss", "Acceptable downtime", "Backup size"], answer: 0, explain: "Recovery point." },
    { q: "RTO measures:", options: ["Data loss", "Retention", "Acceptable time to recover"], answer: 2, explain: "Recovery time." },
    { q: "The 3-2-1 rule means:", options: ["3 backups a day", "3 copies, 2 media, 1 off-site", "2 regions, 1 zone"], answer: 1, explain: "Classic rule." },
    { q: "Why are replicas not backups?", options: ["They replicate deletions and corruption", "They are too slow", "They cost nothing"], answer: 0, explain: "Need history." },
    { q: "What proves a backup works?", options: ["The job's exit code", "File size", "A successful restore test"], answer: 2, explain: "Automate it." },
    { q: "Immutable backups protect against:", options: ["Slow queries", "Schema drift", "Deletion with stolen credentials"], answer: 2, explain: "Object lock." }
  ],
  project: {
    id: "backups-project",
    title: "A backup policy for a data platform",
    kind: "decision",
    instructions: "<p>A company runs PostgreSQL (2 TB, orders), an S3 data lake (80 TB), and a warehouse. Business asks: orders RPO 5 minutes, RTO 1 hour; lake RPO 24 hours; 7-year retention for invoices. Write the policy.</p>",
    prompts: [
      { label: "Per system: method, frequency, retention, location.", rows: 5 },
      { label: "Testing and ransomware protection.", rows: 3 }
    ],
    checklist: ["PITR for PostgreSQL.", "Lake versioning/replication.", "Immutable off-account copies.", "Long retention for invoices.", "Automated restore tests with RTO measured."],
    model: "<p>PostgreSQL: pgBackRest full weekly + incremental daily + continuous WAL archive (RPO ~1 min); copies to a backup account with object lock; daily kept 35 days, monthly 1 year; invoice tables exported monthly to locked Parquet for 7 years. Lake: S3 versioning, cross-account replication with object lock, lifecycle to Glacier after 90 days. Warehouse: time travel 7 days plus rebuild from the lake. Weekly automated restore to scratch with checks; target RTO 1 hour measured; quarterly game day.</p>",
    hint: "Each system has its own RPO.",
    stretch: ["How would you prove the 7-year archive is still readable?"]
  }
});
