// Data Engineering · Chapter 16 · Roles, encryption and auditing
window.LESSONS.push({
  id: "dbsecurity",
  title: "Roles, encryption and auditing",
  summary: "Secure databases in layers: authentication, least-privilege roles and grants, row-level security and masking, encryption in transit and at rest, secrets management, and audit logging.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Most database breaches are not exotic. An app connects as the table owner, so a SQL injection drops a table. A backup sits unencrypted in a bucket someone made public. Analysts export customer emails to spreadsheets because they can read every column. An administrator reads salaries and nobody ever knows. Each of these is stopped by a different, ordinary control.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Authentication</b>: strong methods (SCRAM-SHA-256, IAM or Entra ID tokens, certificates), no shared accounts, secrets in a vault, rotated.</li><li><b>Authorisation</b> with <b>roles</b> and <b>grants</b>: separate owner (runs migrations), application (only DML on its tables), read-only and analyst roles. Grant to group roles; users inherit. This is <b>least privilege</b>.</li><li><b>Row-level security</b> (RLS) limits rows per user or tenant; <b>column privileges</b>, masking views or dynamic masking hide sensitive columns.</li><li><b>Encryption in transit</b> (TLS, verified certificates) and <b>at rest</b> (encrypted disks, snapshots and backups with KMS keys).</li><li><b>Auditing</b>: record who read or changed what (pgaudit, cloud audit logs), stored where the audited cannot alter it.</li></ul><p>In the diorama, turn on controls against five threats.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>In PostgreSQL, objects belong to their owner, who can do anything to them, so applications should never connect as owners. Use <code>ALTER DEFAULT PRIVILEGES</code> so new tables get the right grants automatically, and revoke the default CREATE on the public schema.</p><p>RLS policies (<code>CREATE POLICY … USING (tenant_id = current_setting('app.tenant')::int)</code>) are enforced inside the database, so a bug in one query cannot leak another tenant's rows. Warehouses offer similar row access policies and masking policies (Snowflake, BigQuery, Databricks Unity Catalog).</p><p>Encryption at rest protects lost disks and leaked backups, not a compromised application with valid credentials; for the most sensitive fields, add application-level or column-level encryption, or tokenisation. Network controls (private subnets, security groups, no public endpoints) reduce exposure further.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Least privilege: the injected DROP is denied.</li><li>Masking + RLS: analysts see a***@example.com.</li><li>Encryption at rest: the leaked backup is unreadable.</li><li>TLS: captured traffic is ciphertext.</li><li>Audit logging: the salary read raises an alert.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Review grants: find report-role permissions beyond SELECT.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: roles, GRANT/REVOKE, RLS, <code>pg_hba.conf</code>, SCRAM, pgaudit, pgcrypto. Cloud: IAM database authentication, AWS KMS / Cloud KMS / Key Vault, Secrets Manager, CloudTrail and database activity streams. Warehouses: Snowflake masking and row access policies, BigQuery column-level security and policy tags, Databricks Unity Catalog. Scanners: Prowler, cloud security posture tools.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Apps connecting as owner or superuser.</b></li><li><b>Shared credentials</b> in code or wikis.</li><li><b>Public database endpoints.</b></li><li><b>Unencrypted backups and snapshots</b>, or shared publicly.</li><li><b>No audit trail</b> for sensitive reads.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Separate owner, app, read-only and analyst roles.</li><li>Store and rotate secrets in a vault; prefer IAM auth.</li><li>Require TLS; keep databases on private networks.</li><li>Encrypt storage and backups with managed keys.</li><li>Audit sensitive access and review grants regularly.</li></ol>`
    }
  ],
  recap: [
    "Security works in layers; each control stops different attacks.",
    "Least-privilege roles limit what a compromised app can do.",
    "RLS and masking limit which rows and columns users see.",
    "Encrypt in transit and at rest.",
    "Audit logs detect misuse."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "dbsecurity-rotate",
      title: "Rotation schedule",
      instructions: "<p>A team has 45 database credentials and rotates each every 90 days, spread evenly. About how many rotations happen per week?</p>",
      unit: "per week",
      answer: 3.5,
      range: [3.4, 3.6],
      steps: "45 ÷ 90 days = 0.5 per day × 7 = 3.5 a week. Automate it.",
      hint: "Credentials ÷ days × 7."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "dbsecurity-control",
      title: "Which control?",
      instructions: "<p>Match each requirement to a control.</p>",
      buckets: ["Row-level security", "Encryption at rest", "Audit logging", "Least-privilege roles"],
      items: [
        { text: "Tenants must never see each other's rows", bucket: "Row-level security", why: "Per-row policies." },
        { text: "A stolen disk image must be unreadable", bucket: "Encryption at rest", why: "KMS-encrypted storage." },
        { text: "Prove who exported the customer table last month", bucket: "Audit logging", why: "Records access." },
        { text: "The reporting tool must not be able to delete data", bucket: "Least-privilege roles", why: "SELECT only." }
      ],
      hint: "Rows, storage, evidence, or permissions?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "dbsecurity-owner",
      title: "Migrations and app roles",
      instructions: "<p>Why should migrations and the application use different database roles?</p>",
      options: [
        { text: "It makes queries faster", why: "No effect on speed." },
        { text: "PostgreSQL requires it", why: "It is a practice, not a requirement." },
        { text: "The app then cannot alter or drop schema, even if compromised", why: "Correct." }
      ],
      answer: 2,
      hint: "Blast radius."
    }
  ],
  quiz: [
    { q: "Least privilege means:", options: ["One admin account for all", "No passwords", "Grant only what each role needs"], answer: 2, explain: "Limits damage." },
    { q: "Row-level security restricts:", options: ["Which rows a user sees", "Which columns exist", "Disk usage"], answer: 0, explain: "Policies per row." },
    { q: "Encryption at rest protects against:", options: ["Stolen disks and leaked backups", "SQL injection", "Bad grants"], answer: 0, explain: "Not app compromise." },
    { q: "What does pgaudit provide?", options: ["Backups", "Detailed audit logging", "Pooling"], answer: 1, explain: "Reads, writes, DDL." },
    { q: "Why avoid apps connecting as table owner?", options: ["It is slower", "Owners can drop and alter tables", "It breaks TLS"], answer: 1, explain: "Injection risk." },
    { q: "Where should database passwords live?", options: ["In the repository", "In a wiki", "A secrets manager, rotated"], answer: 2, explain: "Or IAM auth." }
  ],
  project: {
    id: "dbsecurity-project",
    title: "Secure a multi-tenant SaaS database",
    kind: "decision",
    instructions: "<p>A SaaS app stores 800 tenants' data in one PostgreSQL database. Today: one app user that owns everything, a public endpoint, credentials in environment files, analysts on the primary with full access. Write a security plan.</p>",
    prompts: [
      { label: "Roles, grants and tenant isolation.", rows: 4 },
      { label: "Network, encryption, secrets and audit.", rows: 4 }
    ],
    checklist: ["Owner, app, read-only, analyst roles.", "RLS by tenant.", "Masked analyst access.", "Private network + TLS.", "Secrets rotation and audit logging."],
    model: "<p>Roles: migrator (owner, used only by CI), app (DML on app tables), readonly, analyst (masked views only, on a replica or the warehouse). RLS on every tenant table using app.tenant_id set per transaction with SET LOCAL; FORCE ROW LEVEL SECURITY. Network: private subnet, no public endpoint, TLS required with verify-full. Encryption: KMS-encrypted storage and snapshots. Secrets: IAM auth or Secrets Manager with 30-day rotation. Audit: pgaudit for DDL, role changes and reads of PII tables, shipped to a separate account.</p>",
    hint: "Layers: who, which rows, how connected, how stored, who watched.",
    stretch: ["How would you test that RLS cannot be bypassed?"]
  }
});
