// Data Engineering · Chapter 20 · Data observability and SLOs
window.LESSONS.push({
  id: "observability",
  title: "Data observability and SLOs",
  summary: "Run data like a production service: service level objectives for freshness, completeness and correctness, monitors on the data itself, alert routing and ownership, incident response and error budgets.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Every job in the orchestrator is green. The finance director opens the revenue dashboard and the EU figure is 40% too low. A filter bug shipped yesterday. A job that succeeds can still load wrong data, and if users find the problems before the data team does, trust in the whole platform erodes.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Treat important datasets as products with <b>service level objectives</b> (SLOs), as service teams do:</p><ul><li><b>Freshness</b>: updated by 07:00 on 99% of days.</li><li><b>Completeness</b>: row volumes within expected ranges per segment.</li><li><b>Correctness</b>: tests and distribution checks pass (chapter 4).</li></ul><p><b>Data observability</b> monitors the data itself, not only job status: freshness, volume, schema changes, null rates and value distributions, often with anomaly detection learned from history. Combined with lineage (lesson 20.1) it shows where an incident started and what it affects.</p><p>Alerts go to the <b>owning team's</b> on-call with a runbook; an <b>error budget</b> (1% of days for a 99% SLO) tells teams when to stop shipping features and fix reliability.</p><p>In the diorama, catch four incidents first.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Measure SLIs (indicators) automatically: last-modified time vs deadline, row counts vs a forecast, test pass rates. Publish them on a status page for data consumers.</p><p>Alert quality matters: too many noisy alerts in a shared channel and people stop reading. Tune thresholds, group related alerts via lineage, and page only for SLO-threatening issues. Circuit breakers stop bad data from flowing downstream (write-audit-publish, chapter 4).</p><p>Incident practice from SRE applies: declare an incident, communicate impact to consumers, fix, backfill, and hold a blameless review with action items. Track time to detect and time to resolve.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Job status only: catches the failed job; the 0-row load, NULL amounts and EU drop are found by stakeholders.</li><li>Data monitors in a shared channel: two incidents caught, two ignored.</li><li>Data monitors routed to owners with runbooks: all 4 caught; median fix 30 minutes.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Write a simple volume monitor.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Monte Carlo, Bigeye, Metaplane, Anomalo, Soda, Elementary (dbt-native), Great Expectations; dbt source freshness; Datadog and Grafana for pipeline metrics; PagerDuty and Opsgenie for on-call; OpenLineage for incident blast radius.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Monitoring jobs, not data.</b></li><li><b>Alerts without owners.</b></li><li><b>Too many noisy alerts.</b></li><li><b>No SLOs</b>, so no shared definition of "broken".</li><li><b>No communication</b> to consumers during incidents.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Define SLOs for critical datasets with consumers.</li><li>Monitor freshness, volume, schema and distributions.</li><li>Route alerts to owners with runbooks.</li><li>Use lineage for root cause and blast radius.</li><li>Run blameless reviews and track error budgets.</li></ol>`
    }
  ],
  recap: [
    "Green jobs can carry wrong data.",
    "SLOs define freshness, completeness and correctness.",
    "Observability monitors the data itself.",
    "Owned, routed alerts get acted on.",
    "Error budgets balance features and reliability."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "observability-budget",
      title: "Error budget",
      instructions: "<p>A dataset has a 99.5% freshness SLO measured daily over a year (365 days). How many late days does the error budget allow?</p>",
      unit: "days",
      answer: 1.8,
      range: [1.8, 1.9],
      steps: "365 × 0.005 = 1.825 days.",
      hint: "Days × (1 − SLO)."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "observability-monitor",
      title: "Which monitor catches it?",
      instructions: "<p>Match each problem to a monitor.</p>",
      buckets: ["Freshness", "Volume", "Schema", "Distribution"],
      items: [
        { text: "The table was not updated today", bucket: "Freshness", why: "Last update time." },
        { text: "Only half the usual rows arrived", bucket: "Volume", why: "Row counts." },
        { text: "A column was renamed upstream", bucket: "Schema", why: "Structure change." },
        { text: "Average order value jumped 10×", bucket: "Distribution", why: "Values changed." }
      ],
      hint: "When, how many, what shape, what values?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "observability-noise",
      title: "Alert fatigue",
      instructions: "<p>A team gets 300 data alerts a week and ignores most. What helps first?</p>",
      options: [
        { text: "Add more monitors", why: "More noise." },
        { text: "Tie alerts to SLOs of important datasets, route them to owners, and tune or remove noisy ones", why: "Correct." },
        { text: "Turn off alerts", why: "Back to users finding problems." }
      ],
      answer: 1,
      hint: "Fewer, better, owned."
    }
  ],
  quiz: [
    { q: "Why are job status alerts not enough?", options: ["They are too slow", "Jobs can succeed with wrong data", "They cost money"], answer: 1, explain: "Monitor data." },
    { q: "A freshness SLO could be:", options: ["Updated by 07:00 on 99% of days", "Table has 10 columns", "Uses Parquet"], answer: 0, explain: "Time-based." },
    { q: "An error budget is:", options: ["Money for errors", "Allowed unreliability under the SLO", "A backup"], answer: 1, explain: "1 − SLO." },
    { q: "Lineage helps incidents by:", options: ["Fixing data", "Compressing logs", "Showing root cause and affected consumers"], answer: 2, explain: "Blast radius." },
    { q: "Alerts should go to:", options: ["The owning team's on-call", "A channel nobody owns", "Nobody"], answer: 0, explain: "Ownership." },
    { q: "Which is a distribution monitor?", options: ["Last update time", "Column list", "Null rate of a column"], answer: 2, explain: "Values." }
  ],
  project: {
    id: "observability-project",
    title: "SLOs for a company's top datasets",
    kind: "decision",
    instructions: "<p>Pick SLOs and monitoring for three datasets: board revenue dashboard (daily), fraud features (streaming, used in real time), and marketing attribution (weekly). Define SLIs, targets, alerting and response.</p>",
    prompts: [
      { label: "SLIs and targets per dataset.", rows: 5 },
      { label: "Alerting, ownership and incident response.", rows: 4 }
    ],
    checklist: ["Freshness/completeness per dataset.", "Targets match business need.", "Paging only for critical ones.", "Owners and runbooks.", "Reviews and error budgets."],
    model: "<p>Revenue: fresh by 07:00 on 99.5% of days, volume within ±10% of forecast per region, reconciliation to billing within 0.1%; page the finance-data on-call. Fraud features: end-to-end lag < 60 s at p99 for 99.9% of minutes, null rate < 0.5%; page the ML platform on-call. Attribution: fresh by Monday 09:00 on 95% of weeks; ticket, not page. All: monitors in Monte Carlo/Elementary, lineage-based grouping, runbooks linked in alerts, status page for consumers, monthly SLO review; when budget is spent, reliability work takes priority.</p>",
    hint: "Match strictness to business impact.",
    stretch: ["How would you measure correctness, not just freshness?"]
  }
});
