// Data Engineering · Chapter 21 · Capstone 3: lead a database incident
window.LESSONS.push({
  id: "capincident",
  title: "Capstone: lead a database incident",
  summary: "Lead a production database incident end to end: declaring it, assigning roles, diagnosing with locks and waits, mitigating safely, communicating, and running a blameless review that prevents a repeat.",
  sections: [
    {
      heading: "The problem",
      html: `<p>18:02 on a sale day: checkout requests time out. Dashboards show database connections at the limit and CPU low. Three engineers join the call; one wants to restart the database, another to fail over, a third starts reading logs. Nobody tells support what is happening. Technical skill matters, but so does running the response. This capstone combines chapters 15–18 with incident leadership.</p>`
    },
    {
      heading: "How it works",
      html: `<p>An incident response has a shape:</p><ol><li><b>Declare</b> early, with a severity, a channel and a commander.</li><li><b>Roles</b>: the <b>incident commander</b> coordinates and decides; <b>investigators</b> diagnose and act; a <b>communicator</b> updates the status page, support and stakeholders on a schedule.</li><li><b>Diagnose</b>: low CPU with saturated connections suggests waiting, not working. <code>pg_stat_activity</code> and <code>pg_locks</code> show sessions waiting on a lock, and <code>pg_blocking_pids()</code> leads to an <code>ALTER TABLE</code> queued behind a long report, with every new query queued behind it (chapters 15–16).</li><li><b>Mitigate</b> with the narrowest safe action: cancel the blocking DDL. Restarts and failovers do not remove the cause.</li><li><b>Resolve and review</b>: confirm recovery, then hold a blameless review with action items.</li></ol><p>In the diorama, lead the response.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The lock queue effect: an ACCESS EXCLUSIVE lock request waits for the report's ACCESS SHARE lock; all later requests, even plain SELECTs, queue behind the waiting request. Fixes: <code>lock_timeout</code> on DDL with retries, running migrations outside peak, and statement timeouts for reports (chapter 16).</p><p>Communication cadence: first update within 5–10 minutes, then every 15–30 minutes, even if nothing changed. Keep a timeline in the incident channel; it becomes the review's backbone.</p><p>A blameless review asks how the system allowed the failure, not who caused it: why could a migration run at peak without a lock timeout, why didn't CI flag it, why did detection take minutes? Action items get owners and dates, and are tracked to completion.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Restart without roles: 36 minutes down, and it recurs when the migration reruns.</li><li>Cancel the migration without roles: 16 minutes.</li><li>Roles + cancel + updates + review: 6 minutes, customers informed, and migrations now use lock_timeout.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find the sessions that block others.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL pg_stat_activity, pg_locks, pg_blocking_pids, pg_cancel_backend/pg_terminate_backend; incident tools such as PagerDuty, incident.io, FireHydrant, Rootly; status pages (Statuspage, Instatus); migration linters (squawk, strong_migrations).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>No commander</b>: everyone acts at once.</li><li><b>Restart first</b>, losing evidence.</li><li><b>Silence</b> towards customers and support.</li><li><b>Blame</b> instead of system fixes.</li><li><b>Action items never done.</b></li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Declare early and assign roles.</li><li>Diagnose with waits and locks before acting.</li><li>Use the narrowest safe mitigation.</li><li>Communicate on a fixed cadence.</li><li>Run blameless reviews and track actions.</li></ol>`
    }
  ],
  recap: [
    "Declare incidents early with a commander.",
    "Low CPU and full connections suggest waiting on locks.",
    "Cancel the blocker rather than restart.",
    "Communicate on a schedule.",
    "Blameless reviews fix the system."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "capincident-cost",
      title: "Cost of downtime",
      instructions: "<p>Checkout handles $3,000 of orders per minute on a sale day. How much revenue is at risk if a 36-minute outage is cut to 6 minutes?</p>",
      unit: "$",
      answer: 90000,
      range: [90000, 90000],
      steps: "(36 − 6) × $3,000 = $90,000.",
      hint: "Minutes saved × rate."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "capincident-role",
      title: "Who does what?",
      instructions: "<p>Assign each task to a role.</p>",
      buckets: ["Incident commander", "Investigator", "Communicator"],
      items: [
        { text: "Decide whether to cancel the migration", bucket: "Incident commander", why: "Decisions." },
        { text: "Query pg_locks and find the blocking pid", bucket: "Investigator", why: "Diagnosis." },
        { text: "Post a status page update", bucket: "Communicator", why: "Updates." },
        { text: "Brief support with a customer script", bucket: "Communicator", why: "Stakeholders." }
      ],
      hint: "Decide, diagnose, inform."
    },
    {
      kind: "scenario",
      type: "order",
      id: "capincident-flow",
      title: "Incident flow",
      instructions: "<p>Order the response.</p>",
      items: ["Declare the incident and assign a commander", "Post a first status update", "Diagnose with pg_stat_activity and pg_locks", "Cancel the blocking migration and confirm recovery", "Hold a blameless review and assign action items"],
      hint: "Organise, inform, diagnose, fix, learn.",
      explain: "Early declaration and communication run in parallel with diagnosis."
    }
  ],
  quiz: [
    { q: "The incident commander's main job:", options: ["Write all fixes", "Coordinate and decide", "Talk to customers only"], answer: 1, explain: "Coordination." },
    { q: "Low CPU with saturated connections suggests:", options: ["CPU-bound queries", "Sessions waiting, e.g. on locks", "Disk full"], answer: 1, explain: "Waiting." },
    { q: "Why can a waiting ALTER TABLE block SELECTs?", options: ["SELECTs need exclusive locks", "Later lock requests queue behind it", "It deletes rows"], answer: 1, explain: "Lock queue." },
    { q: "pg_blocking_pids() returns:", options: ["All sessions", "Sessions blocking a given session", "Locks on disk"], answer: 1, explain: "Find the blocker." },
    { q: "A blameless review focuses on:", options: ["Who to blame", "How the system allowed the failure", "Closing quickly"], answer: 1, explain: "System fixes." },
    { q: "Status updates should be:", options: ["Only at the end", "Never", "Regular, even without news"], answer: 2, explain: "Cadence." }
  ],
  project: {
    id: "capincident-project",
    title: "Write the post-incident review",
    kind: "decision",
    instructions: "<p>Write a blameless review of the checkout outage: summary, impact, timeline, root cause and contributing factors, what went well, what did not, and action items with owners.</p>",
    prompts: [
      { label: "Summary, impact, timeline and root cause.", rows: 6 },
      { label: "Contributing factors and action items.", rows: 4 }
    ],
    checklist: ["Impact quantified.", "Timeline with detection and mitigation times.", "Root cause: lock queue from DDL.", "Contributing factors (no lock_timeout, peak deploy, no CI lint).", "Owned, dated actions."],
    model: "<p>Summary: checkout unavailable 18:02–18:08 during the sale. Impact: ~6 min, ~2,400 failed checkouts, ~$18k delayed revenue. Timeline: 18:00 deploy pipeline runs migration; 18:02 alerts; 18:03 incident declared; 18:05 pg_locks shows ALTER waiting behind report pid; 18:06 cancelled; 18:08 recovered. Root cause: ALTER TABLE requiring ACCESS EXCLUSIVE queued behind a 20-min report; all checkout queries queued behind it. Contributing: no lock_timeout, migrations allowed during peak, report with no statement_timeout, no DDL linting. Actions: lock_timeout + retry in migration tool (DB team, 1 week); squawk in CI (platform, 2 weeks); deploy freeze during sales (eng manager, now); statement_timeout for report role (DB team, 1 week).</p>",
    hint: "Facts, causes, fixes with owners.",
    stretch: ["Which alert would have detected it a minute earlier?"]
  }
});
