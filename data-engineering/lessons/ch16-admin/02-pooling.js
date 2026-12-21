// Data Engineering · Chapter 16 · Connections and pooling
window.LESSONS.push({
  id: "pooling",
  title: "Connections and pooling",
  summary: "Why database connections are expensive, how application pools and external poolers (PgBouncer, RDS Proxy) multiplex many clients onto few connections, pooling modes and their pitfalls, and timeouts.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A company moves its API to Kubernetes and scales out to 40 pods, each with a pool of 50 connections. The database starts refusing connections. Someone raises max_connections to 2,000, and now the database accepts them all and gets slower, although almost all of those connections sit idle. More connections is not more capacity.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Opening a connection costs a TCP and TLS handshake, authentication and, in PostgreSQL, a new process with its own memory (several MB). Thousands of connections cost memory and CPU scheduling, and increase contention, even when idle.</p><ul><li><b>Application pools</b> (HikariCP, SQLAlchemy, pgx) reuse a few connections per process.</li><li><b>External poolers</b> (PgBouncer, pgcat, Odyssey, RDS Proxy, Azure's built-in PgBouncer) sit between many app processes and the database and multiplex them onto a small number of server connections.</li></ul><p>Pooling modes:</p><ul><li><b>Session</b>: a client keeps one server connection until it disconnects. Safe, but no multiplexing of idle clients.</li><li><b>Transaction</b>: a server connection is lent for one transaction at a time. Huge multiplexing, but session state does not persist between transactions.</li><li><b>Statement</b>: per statement; rarely used.</li></ul><p>In the diorama, serve 2,000 clients.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A good server pool size is small: roughly a few times the number of CPU cores, because only that many queries can run at once. Extra connections just wait inside the database instead of in the pooler's queue.</p><p>Transaction pooling breaks features that rely on session state: <code>SET</code> (use <code>SET LOCAL</code>), temporary tables, advisory session locks, <code>LISTEN</code>, and (before PgBouncer 1.21's protocol-level support) named prepared statements. Route such clients to a session-mode pool.</p><p><b>Timeouts</b> protect the pool: <code>statement_timeout</code>, <code>idle_in_transaction_session_timeout</code>, pooler query and client timeouts, and connect timeouts in apps. Serverless functions are a special case: each invocation may open a connection, so use a proxy (RDS Proxy, Neon's pooler) or HTTP-based drivers.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Direct, max_connections 100: connection 1,950 is refused.</li><li>Direct, 2,000: no errors, but 20 GB for connections and p95 85 ms.</li><li>Session pooling: still one server connection per client: refused.</li><li>Transaction pooling with 60 server connections: 8 ms p95, but the report job loses its temp table.</li><li>Plus a session-mode port for reports: zero errors.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Count sessions by state and role, the first check before adding a pooler.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PgBouncer (<code>pool_mode</code>, <code>default_pool_size</code>, <code>max_client_conn</code>), pgcat, Odyssey, Supavisor, Amazon RDS Proxy, Azure Database for PostgreSQL built-in PgBouncer, Google Cloud SQL connectors, ProxySQL for MySQL. PostgreSQL: <code>pg_stat_activity</code>, <code>max_connections</code>, <code>superuser_reserved_connections</code>.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Raising max_connections</b> instead of pooling.</li><li><b>Pools per pod multiplied</b> by autoscaling without a global limit.</li><li><b>Session features under transaction pooling.</b></li><li><b>No timeouts</b>, so stuck clients hold connections forever.</li><li><b>Serverless functions</b> opening direct connections per invocation.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep server connections near a few times the core count.</li><li>Use an external pooler in transaction mode for many clients.</li><li>Use SET LOCAL and avoid session state, or route it separately.</li><li>Set statement and idle timeouts.</li><li>Monitor active, idle and waiting connections.</li></ol>`
    }
  ],
  recap: [
    "Each PostgreSQL connection is a process with real cost.",
    "Poolers multiplex many clients onto few server connections.",
    "Transaction pooling multiplexes best but loses session state.",
    "Small server pools beat huge connection counts.",
    "Timeouts keep pools healthy."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "pooling-size",
      title: "Pool size",
      instructions: "<p>A rule of thumb sets the server pool to (cores × 2) + effective disks. With 16 cores and 1 SSD volume, what pool size?</p>",
      unit: "connections",
      answer: 33,
      range: [33, 33],
      steps: "16 × 2 + 1 = 33 server connections.",
      hint: "Cores × 2 + disks."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "pooling-safe",
      title: "Safe under transaction pooling?",
      instructions: "<p>Which features work with transaction pooling?</p>",
      buckets: ["Works", "Breaks"],
      items: [
        { text: "SET LOCAL statement_timeout inside a transaction", bucket: "Works", why: "Scoped to the transaction." },
        { text: "CREATE TEMP TABLE used across transactions", bucket: "Breaks", why: "Next transaction may use another connection." },
        { text: "Plain parameterised queries", bucket: "Works", why: "No session state." },
        { text: "LISTEN for notifications", bucket: "Breaks", why: "Needs a persistent session." }
      ],
      hint: "Does it outlive the transaction?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "pooling-lambda",
      title: "Serverless functions",
      instructions: "<p>A Lambda-based API opens a new PostgreSQL connection per invocation; at 3,000 invocations a second the database struggles. What helps most?</p>",
      options: [
        { text: "Raise max_connections to 5,000", why: "More processes, more contention." },
        { text: "Put RDS Proxy (or another pooler) between functions and the database", why: "Correct. Connections are reused." },
        { text: "Disable TLS", why: "Insecure and not the main cost." }
      ],
      answer: 1,
      hint: "Reuse connections."
    }
  ],
  quiz: [
    { q: "Why are many idle connections costly in PostgreSQL?", options: ["They are free", "Each is a process with memory", "They lock tables"], answer: 1, explain: "Memory and scheduling." },
    { q: "Transaction pooling lends a connection for:", options: ["The whole session", "One transaction", "One day"], answer: 1, explain: "Best multiplexing." },
    { q: "Which breaks under transaction pooling?", options: ["Temp tables across transactions", "Simple SELECTs", "INSERTs"], answer: 0, explain: "Session state." },
    { q: "A good server pool size is about:", options: ["10,000", "A few times the CPU cores", "1"], answer: 1, explain: "Only cores run queries." },
    { q: "What does idle_in_transaction_session_timeout do?", options: ["Speeds queries", "Ends sessions idle inside a transaction", "Creates pools"], answer: 1, explain: "Frees locks and snapshots." },
    { q: "Amazon's managed pooler is:", options: ["S3", "Kinesis", "RDS Proxy"], answer: 2, explain: "For RDS and Aurora." }
  ],
  project: {
    id: "pooling-project",
    title: "Connection architecture for a microservice platform",
    kind: "decision",
    instructions: "<p>30 services, autoscaling from 3 to 30 pods each, share one PostgreSQL cluster (32 cores). Some services use temp tables for reports; one uses LISTEN/NOTIFY. Design pooling, limits and timeouts.</p>",
    prompts: [
      { label: "Pooler topology and modes.", rows: 4 },
      { label: "Limits, timeouts and monitoring.", rows: 4 }
    ],
    checklist: ["Transaction-mode pooler for most services.", "Session-mode path for temp tables and LISTEN.", "Per-service limits.", "Server pool sized to cores.", "Timeouts and alerts."],
    model: "<p>PgBouncer (HA pair) in front of the primary: transaction mode, default_pool_size 60 total split by per-database/user pool limits so no service can take all connections; a session-mode port for the reporting services and the LISTEN service. App pools small (5 per pod). statement_timeout per role (2 s for APIs, 5 min for reports), idle_in_transaction_session_timeout 1 min. Monitor cl_waiting and avg_wait_time in PgBouncer, active connections and waits in pg_stat_activity; alert when clients wait > 100 ms.</p>",
    hint: "Multiplex most; isolate the exceptions.",
    stretch: ["How do read replicas fit into this topology?"]
  }
});
