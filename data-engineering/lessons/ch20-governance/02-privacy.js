// Data Engineering · Chapter 20 · Privacy, retention and deletion
window.LESSONS.push({
  id: "privacy",
  title: "Privacy, retention and deletion",
  summary: "Engineer for privacy law: classifying personal data, minimisation, pseudonymisation and identity vaults, deletion across databases, lakes and backups, crypto-shredding, retention policies, and data residency.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A customer asks to have their data deleted. Their name and email were copied into forty tables, six lake datasets, logs, test databases and a year of backups. The team needs a month of tickets and still misses copies. Meanwhile, nine years of old orders are kept "just in case", making any breach far worse. Privacy laws (GDPR, CCPA/CPRA, LGPD and others) make these engineering problems legal obligations.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Key obligations that shape data platforms:</p><ul><li><b>Purpose and minimisation</b>: collect and keep only what a stated purpose needs.</li><li><b>Storage limitation</b>: delete data when the purpose ends (a <b>retention policy</b>).</li><li><b>Data subject rights</b>: access, correction and <b>erasure</b>, typically within a month.</li><li><b>Security and residency</b>: protect personal data and respect where it may be stored or transferred.</li></ul><p>Engineering patterns:</p><ul><li><b>Classify</b> columns (PII, sensitive) in the catalog.</li><li><b>Pseudonymise</b>: keep identities in one <b>identity vault</b>; elsewhere use a surrogate key. Erasing the vault row unlinks everything else.</li><li><b>Crypto-shredding</b>: encrypt a person's fields with their own key; deleting the key makes every copy, including immutable backups, unreadable.</li></ul><p>In the diorama, honour a deletion request.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Deleting from lakes means rewriting files: table formats (Delta, Iceberg, Hudi) support row-level DELETE, but old snapshots still contain the rows until they are expired and vacuumed (chapter 7). Warehouses retain data in time travel and fail-safe for a period; document it.</p><p>Retention is enforced by partition drops (chapter 17), lake lifecycle rules and scheduled purge jobs, with evidence logged for audits. Track erasure requests through a workflow that fans out to every system holding the person's data, using the catalog to find them.</p><p>Pseudonymised data is still personal data under GDPR; <b>anonymised</b> data (aggregated so no one can be re-identified) is not. Techniques include aggregation thresholds, k-anonymity and differential privacy. Test and dev environments should use synthetic or masked data, never production copies.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>PII copied everywhere: 34 days and 3 missed copies, plus readable archives and 9 years of old data.</li><li>Identity vault: erased in 1 day; totals unchanged.</li><li>Crypto-shredding: archive copies become unreadable.</li><li>Retention job: data older than 2 years is dropped.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Build an inventory of rows about one person.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Catalog classification (Purview, Dataplex, Macie for S3, BigQuery sensitive data protection), Snowflake and BigQuery masking and policy tags, Delta/Iceberg DELETE and snapshot expiry, AWS KMS per-tenant keys, privacy request platforms (OneTrust, Transcend, Ketch), synthetic data tools (Tonic, Gretel), differential privacy libraries (OpenDP).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Copying PII into every table.</b></li><li><b>Keeping everything forever.</b></li><li><b>Forgetting lake snapshots, backups and logs.</b></li><li><b>Production data in test environments.</b></li><li><b>Calling pseudonymised data anonymous.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Classify personal data automatically.</li><li>Isolate identity; use surrogate keys elsewhere.</li><li>Crypto-shred what cannot be edited.</li><li>Enforce retention by partitions and lifecycle rules.</li><li>Automate erasure across all systems and keep evidence.</li></ol>`
    }
  ],
  recap: [
    "Collect and keep only what a purpose needs.",
    "Identity vaults make erasure a single delete.",
    "Crypto-shredding covers immutable copies.",
    "Retention must be automated and enforced.",
    "Pseudonymous is not anonymous."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "privacy-volume",
      title: "Erasure workload",
      instructions: "<p>A service with 20 million customers receives erasure requests from 0.05% of them each month. If each request takes 3 minutes of manual work, how many hours a month is that?</p>",
      unit: "hours",
      answer: 500,
      range: [500, 500],
      steps: "20,000,000 × 0.0005 = 10,000 requests × 3 min = 30,000 min = 500 hours: automate it.",
      hint: "Requests × minutes ÷ 60."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "privacy-class",
      title: "Personal or not?",
      instructions: "<p>Classify each dataset under GDPR.</p>",
      buckets: ["Personal data", "Not personal data"],
      items: [
        { text: "Orders keyed by a pseudonymous customer id", bucket: "Personal data", why: "Re-identifiable via the vault." },
        { text: "Daily sales totals per region with at least 1,000 customers each", bucket: "Not personal data", why: "Aggregated." },
        { text: "Device IDs with IP addresses", bucket: "Personal data", why: "Identifiers." },
        { text: "Product catalogue prices", bucket: "Not personal data", why: "About products." }
      ],
      hint: "Could it identify a person?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "privacy-backup",
      title: "Immutable backups",
      instructions: "<p>Backups are under object lock for a year. How can a deletion request cover them?</p>",
      options: [
        { text: "Encrypt personal fields with per-person keys and delete the key (crypto-shredding)", why: "Correct." },
        { text: "Unlock and edit every backup", why: "Defeats immutability." },
        { text: "Ignore backups", why: "Not acceptable without a documented approach." }
      ],
      answer: 0,
      hint: "Make it unreadable."
    }
  ],
  quiz: [
    { q: "Storage limitation means:", options: ["Use less disk", "Delete data when its purpose ends", "Compress tables"], answer: 1, explain: "Retention." },
    { q: "An identity vault:", options: ["Keeps PII in one place; others use surrogate keys", "Is a backup", "Is a firewall"], answer: 0, explain: "Pseudonymisation." },
    { q: "Crypto-shredding works by:", options: ["Overwriting disks", "Dropping tables", "Deleting the encryption key"], answer: 2, explain: "Copies unreadable." },
    { q: "Is pseudonymised data personal data under GDPR?", options: ["No", "Yes", "Only in the US"], answer: 1, explain: "Re-identifiable." },
    { q: "Lake deletes are complete only after:", options: ["Old snapshots are expired and files vacuumed", "DELETE runs", "A day passes"], answer: 0, explain: "Time travel keeps rows." },
    { q: "Test environments should use:", options: ["Full production copies", "No data", "Synthetic or masked data"], answer: 2, explain: "Minimise exposure." }
  ],
  project: {
    id: "privacy-project",
    title: "Make a data platform deletion-ready",
    kind: "decision",
    instructions: "<p>A retailer must handle erasure requests within 30 days across Postgres, Kafka (7-day retention), an Iceberg lake, Snowflake, and a year of locked backups. Today PII is everywhere. Design the target architecture and the erasure workflow.</p>",
    prompts: [
      { label: "Architecture changes.", rows: 4 },
      { label: "Erasure workflow and evidence.", rows: 4 }
    ],
    checklist: ["Identity vault + surrogate keys.", "Crypto-shredding for backups/streams.", "Lake deletes + snapshot expiry.", "Retention policies.", "Automated workflow with evidence."],
    model: "<p>Architecture: identity vault in Postgres (person_id → PII); everything else carries person_key. PII in events encrypted with per-person keys (KMS); Kafka's 7-day retention ages out naturally. Iceberg: no PII columns except encrypted ones; snapshot expiry weekly. Snowflake: masking policies; time travel 7 days documented. Backups: crypto-shredding covers them. Workflow: request intake → verify identity → delete vault row and person key → purge jobs on any legacy PII tables found via catalog tags → record evidence (timestamps, systems) → confirm within 30 days.</p>",
    hint: "Unlink identity; make the rest unreadable.",
    stretch: ["How do you handle legal holds that forbid deletion?"]
  }
});
