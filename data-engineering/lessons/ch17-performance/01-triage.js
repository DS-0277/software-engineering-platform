// Data Engineering · Chapter 17 · Monitoring and incident triage
window.LESSONS.push({
  id: "triage",
  title: "Monitoring and incident triage",
  summary: "What to monitor on a database (latency, throughput, errors, saturation), the statistics views that explain it, and a calm triage routine for incidents: observe, find the change, act, verify.",
  sections: [
    {
      heading: "The problem",
      html: `<p>At 10:05 the API slows to a crawl and the database CPU is pinned. Someone restarts the database; it is slow again ten minutes later. Someone else doubles the instance; it is merely slow, and twice as expensive. Thirty minutes in, nobody has looked at which queries are running. Good triage is the habit of looking before acting.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Monitor the golden signals for each database:</p><ul><li><b>Latency</b>: query and transaction times (p50, p95, p99), not averages.</li><li><b>Traffic</b>: queries and transactions per second, connections.</li><li><b>Errors</b>: failed connections, deadlocks, timeouts, serialization failures.</li><li><b>Saturation</b>: CPU, memory, IOPS, disk space, connection slots, replication lag, lock waits.</li></ul><p>Then explain them with the database's own statistics: <code>pg_stat_statements</code> (time per normalized query), <code>pg_stat_activity</code> (what is running and waiting right now), <code>pg_locks</code>, table and index statistics, and slow-query logs.</p><p>A triage routine: confirm impact; find what changed (deploys, traffic, data, config); look at the top queries and waits; apply the smallest safe fix; verify; then write it up.</p><p>In the diorama, handle an incident after a release.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Database time is the key unit: total time spent executing queries. A query that takes 5 ms but runs 10,000 times a second costs more than a 30-second report run once an hour. Sort <code>pg_stat_statements</code> by <code>total_exec_time</code>, not mean time.</p><p>Wait events (<code>pg_stat_activity.wait_event_type</code>: Lock, LWLock, IO, Client) show what sessions are waiting for: CPU-bound queries, lock contention, slow storage or slow clients. Managed services expose the same through Performance Insights, Query Insights and Query Store.</p><p>Fast mitigations, in order of safety: cancel a runaway query, add an index concurrently, roll back the release, rate-limit a client, fail over. Restarts discard caches and evidence; scaling up hides problems that will return as traffic grows.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Restart without evidence: p95 950 ms after 30 minutes, on a cold cache.</li><li>Scale up 2×: p95 420 ms, $1,000 more a month.</li><li>Look first: pg_stat_statements shows a new coupon_code query at 70% of DB time; index it: p95 42 ms.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A monitoring query: find days with late or missing deliveries.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: pg_stat_statements, pg_stat_activity, auto_explain, log_min_duration_statement, pgBadger. Exporters for Prometheus (postgres_exporter) with Grafana dashboards. Datadog Database Monitoring, pganalyze, AWS Performance Insights, Cloud SQL Query Insights, Azure Query Store. Warehouses: query history, account usage views, and resource monitors.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Averages instead of percentiles.</b></li><li><b>Restarting first</b>, destroying evidence.</li><li><b>Scaling up</b> to hide a bad query.</li><li><b>No link between deploys and dashboards.</b></li><li><b>Alerting on everything</b>, so real alerts are ignored.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Track latency percentiles, traffic, errors and saturation.</li><li>Enable pg_stat_statements and slow-query logging everywhere.</li><li>Annotate dashboards with deploys and config changes.</li><li>Follow a written triage runbook.</li><li>Run blameless post-incident reviews.</li></ol>`
    }
  ],
  recap: [
    "Monitor latency, traffic, errors and saturation.",
    "pg_stat_statements shows where database time goes.",
    "Wait events show what sessions wait for.",
    "Find what changed before acting.",
    "Prefer precise fixes over restarts and bigger servers."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "triage-dbtime",
      title: "Which query costs more?",
      instructions: "<p>Query A takes 4 ms and runs 3,000 times a second. Query B takes 40 s and runs once a minute. How many seconds of database time per minute does A use?</p>",
      unit: "seconds per minute",
      answer: 720,
      range: [720, 720],
      steps: "4 ms × 3,000 × 60 = 720,000 ms = 720 s per minute (12 busy cores). B uses 40 s.",
      hint: "Time × calls."
    },
    {
      kind: "scenario",
      type: "order",
      id: "triage-steps",
      title: "Triage routine",
      instructions: "<p>Order the steps.</p>",
      items: ["Confirm user impact and when it started", "Check what changed (deploys, traffic, config)", "Look at top queries and wait events", "Apply the smallest safe fix", "Verify recovery and write a post-incident review"],
      hint: "Observe before acting.",
      explain: "Evidence first, then the narrowest fix, then learning."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "triage-wait",
      title: "Read the wait events",
      instructions: "<p>What does each dominant wait suggest?</p>",
      buckets: ["Lock contention", "Storage bottleneck", "CPU-bound queries"],
      items: [
        { text: "wait_event_type = Lock, many sessions on one table", bucket: "Lock contention", why: "Sessions blocked by others." },
        { text: "wait_event_type = IO, DataFileRead dominant", bucket: "Storage bottleneck", why: "Waiting on disk reads." },
        { text: "Most active sessions with no wait event, CPU at 100%", bucket: "CPU-bound queries", why: "Busy computing." },
        { text: "Sessions waiting on transactionid behind one long UPDATE", bucket: "Lock contention", why: "Row locks held by another transaction." }
      ],
      hint: "What are sessions waiting on?"
    }
  ],
  quiz: [
    { q: "Why use percentiles like p95?", options: ["Averages hide slow requests", "They are easier", "Databases only report them"], answer: 0, explain: "Tail latency matters." },
    { q: "pg_stat_statements should usually be sorted by:", options: ["Total execution time", "Query length", "Alphabet"], answer: 0, explain: "Database time." },
    { q: "pg_stat_activity shows:", options: ["Historical backups", "Table definitions", "What is running and waiting now"], answer: 2, explain: "Live sessions." },
    { q: "Why avoid restarting first?", options: ["It is illegal", "It destroys evidence and empties caches", "It is too fast"], answer: 1, explain: "Look first." },
    { q: "Which is a saturation signal?", options: ["Replication lag or full connection slots", "Number of tables", "Query text"], answer: 0, explain: "Resources running out." },
    { q: "What should dashboards be annotated with?", options: ["Deploys and config changes", "Developer names", "Nothing"], answer: 0, explain: "Find what changed." }
  ],
  project: {
    id: "triage-project",
    title: "Write a database incident runbook",
    kind: "decision",
    instructions: "<p>Write a runbook for 'database latency high' for an on-call engineer who did not build the system: what to check, in what order, with which queries and dashboards, and which mitigations are allowed without approval.</p>",
    prompts: [
      { label: "Checks in order, with tools or queries.", rows: 5 },
      { label: "Allowed mitigations and escalation.", rows: 4 }
    ],
    checklist: ["Impact confirmation.", "Change check (deploys, traffic).", "Top queries and waits.", "Safe mitigations listed.", "Escalation and post-incident review."],
    model: "<p>1. Confirm impact: API p95/p99 and error rate dashboards; note start time. 2. What changed: deploy log, traffic graph, recent migrations. 3. Saturation: CPU, IOPS, connections, replica lag, disk space. 4. pg_stat_statements top 5 by total time (delta since the incident) and pg_stat_activity grouped by wait_event. 5. Mitigate: cancel runaway queries (pg_cancel_backend), roll back the release, CREATE INDEX CONCURRENTLY if obvious, rate-limit a client. Restarts, failovers and scaling need the database owner's approval. Escalate after 15 minutes without progress. Post-incident review within 3 days.</p>",
    hint: "Observe, change, saturation, queries, act.",
    stretch: ["Which alerts would page someone, and which just open a ticket?"]
  }
});
