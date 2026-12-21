// Data Engineering · Chapter 4 · Data quality gates and quarantine
window.LESSONS.push({
  id: "quality",
  title: "Data quality gates and quarantine",
  summary: "Catch bad data before people see it: row checks, batch checks, write-audit-publish, quarantine versus blocking, and alerting.",
  sections: [
    {
      heading: "The problem",
      html: `<p>On Monday the sales dashboard shows revenue down 60%. Executives call a meeting. The cause: an upstream export broke and sent only 8 of about 20 orders, and the pipeline published them as a complete day. Each row was valid. The batch was not. Quality is about rows <b>and</b> about the batch as a whole.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Two families of checks:</p><ul><li><b>Row checks</b> (also called tests or expectations): <code>not_null</code>, <code>unique</code>, accepted values, ranges, and <b>referential integrity</b> (every customer_id exists in customers).</li><li><b>Batch checks</b>: row count compared with recent history (<b>volume</b>), <b>freshness</b> (how old is the newest row), totals and distributions (does the sum of amounts look normal).</li></ul><p>Then decide what a failure does:</p><ul><li><b>Quarantine</b> a bad row: move it aside with the reason, publish the rest. Good for isolated row problems.</li><li><b>Block</b> (hold) the batch: publish nothing new; yesterday's data stays and someone is alerted. Right when the batch as a whole is wrong.</li><li><b>Warn</b>: publish and notify. Only for checks that are informative, not critical.</li></ul><p>In the diorama, an incomplete batch with two bad rows arrives. Pick checks and actions, then let upstream re-send the full day.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The pattern that makes blocking safe is <b>write-audit-publish</b> (WAP): write the new data to a staging table or branch, run the checks there, and only then swap it into the published table in one step. Readers never see unchecked data. Iceberg branches, Delta table clones, dbt's <code>build</code> order and a simple "staging then rename" all implement it.</p><p>Thresholds for batch checks come from history: for example, today's row count must be within 0.7× to 1.5× of the median of the same weekday over the last 4 weeks. Static thresholds break with growth and seasonality.</p><p>Every check needs an <b>owner</b> and a <b>severity</b>. A failing check that nobody reads is worse than none, because it teaches people to ignore alerts.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Batch of 8 (usual 20), with one duplicate id and one unknown customer.</p><ul><li>No checks: 8 rows published, 2 bad, and the day looks 60% down.</li><li>Row checks + quarantine: 6 good rows published, still looks 60% down.</li><li>Row + batch checks: the volume check holds the batch; yesterday's table stays; an alert goes to the owner.</li><li>After the re-send (20 rows): quarantine publishes 18 good rows; block would hold all 20 because of 2 bad rows.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A referential-integrity check is an anti-join. Return orders whose customer does not exist.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>dbt tests</b> (built-in and the <code>dbt_utils</code> and <code>dbt_expectations</code> packages), <b>Great Expectations</b>, <b>Soda</b>, <b>Deequ</b> on Spark and Delta Live Tables <b>expectations</b> run checks in pipelines. <b>Monte Carlo</b>, <b>Bigeye</b> and <b>Elementary</b> learn volume and freshness baselines automatically. Iceberg and Nessie branches support write-audit-publish.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Only row checks</b>: an incomplete batch passes every one.</li><li><b>Blocking everything</b> for one bad row.</li><li><b>Checking after publishing</b>, so people see bad data first.</li><li><b>Static thresholds</b> that fire every holiday.</li><li><b>Alerts without owners</b>, quickly ignored.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Check rows and batches.</li><li>Quarantine isolated bad rows; hold batches that are wrong as a whole.</li><li>Use write-audit-publish so readers only see checked data.</li><li>Base thresholds on history.</li><li>Give every critical check an owner and a runbook.</li></ol>`
    }
  ],
  recap: [
    "Row checks: not null, unique, accepted values, relationships.",
    "Batch checks: volume, freshness, totals and distributions.",
    "Quarantine bad rows; hold a batch that is wrong as a whole.",
    "Write-audit-publish checks data before readers see it.",
    "Every critical check needs an owner and a sensible threshold."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "quality-threshold",
      title: "Volume threshold",
      instructions: "<p>The last four Mondays had 18,000, 20,000, 21,000 and 22,000 orders. The rule holds a batch below 0.7 × the median. Below how many orders is Monday's batch held?</p>",
      unit: "orders",
      answer: 14350,
      range: [14340, 14360],
      steps: "Median of 18,000, 20,000, 21,000, 22,000 = (20,000 + 21,000) ÷ 2 = 20,500. 0.7 × 20,500 = 14,350.",
      hint: "With four values, the median is the mean of the middle two."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "quality-action",
      title: "Quarantine or hold?",
      instructions: "<p>Choose the action for each failure.</p>",
      buckets: ["Quarantine the rows", "Hold the batch"],
      items: [
        { text: "3 of 50,000 rows have a negative quantity", bucket: "Quarantine the rows", why: "Isolated rows; the rest is fine." },
        { text: "Today's batch has 40% of the usual rows", bucket: "Hold the batch", why: "The batch is incomplete." },
        { text: "Every amount is 100× too large after a unit change", bucket: "Hold the batch", why: "The whole batch is wrong." },
        { text: "One row has an unknown country code", bucket: "Quarantine the rows", why: "Isolated." },
        { text: "The newest row is 30 hours old", bucket: "Hold the batch", why: "Freshness failure: nothing new is real." }
      ],
      hint: "Is the problem in a few rows or in the whole batch?"
    },
    {
      kind: "scenario",
      type: "order",
      id: "quality-wap",
      title: "Write-audit-publish",
      instructions: "<p>Order the steps.</p>",
      items: ["Write the new batch to a staging table", "Run row and batch checks on staging", "Swap staging into the published table", "Readers query the published table"],
      hint: "Readers come last.",
      explain: "Write → audit → publish; readers only ever see checked data."
    }
  ],
  quiz: [
    { q: "Which check catches an incomplete batch?", options: ["not_null", "A volume check against history", "unique"], answer: 1, explain: "Each row can be valid while the batch is short." },
    { q: "What is quarantine?", options: ["Deleting the table", "Encrypting data", "Moving bad rows aside with the reason, publishing the rest"], answer: 2, explain: "Isolate, do not block everything." },
    { q: "What does write-audit-publish ensure?", options: ["Writes are faster", "No data is stored", "Readers only see data that passed checks"], answer: 2, explain: "Check before swap." },
    { q: "A referential-integrity check asks:", options: ["Does every foreign key match an existing row?", "Is every value unique?", "Is the table sorted?"], answer: 0, explain: "Relationships test." },
    { q: "Why base thresholds on history?", options: ["Volumes grow and vary by season and weekday", "History is free", "It is required by SQL"], answer: 0, explain: "Static numbers go stale." },
    { q: "What is a freshness check?", options: ["How fast the query is", "Whether data is encrypted", "How old the newest data is"], answer: 2, explain: "Catches silent stops." }
  ],
  project: {
    id: "quality-project",
    title: "A quality plan for the orders mart",
    kind: "decision",
    instructions: "<p>The orders mart feeds the CEO's dashboard every morning at 08:00. Write its quality plan.</p>",
    prompts: [
      { label: "List row checks and batch checks, with thresholds.", rows: 5 },
      { label: "For each check: severity, action (warn, quarantine, hold) and owner.", rows: 4 }
    ],
    checklist: ["Row checks on keys and relationships.", "Volume and freshness checks based on history.", "Actions match the scope of each failure.", "Write-audit-publish before 08:00.", "Owners and alert routes named."],
    model: "<p>Row: unique and not_null order_id; not_null customer_id and amount; amount ≥ 0; status in (created, paid, cancelled, refunded); customer_id exists in customers (quarantine). Batch: row count within 0.7–1.5× of the same weekday's 4-week median (hold); newest order less than 2 hours old at 07:00 (hold); total amount within 0.5–2× of median (warn). Build in staging at 06:00, audit, swap at 07:30. The data engineer on call owns holds; the sales-ops analyst owns warnings.</p>",
    hint: "Think rows, batches, then actions.",
    stretch: ["How would you tell the CEO the dashboard shows yesterday's data because of a hold?"]
  }
});
