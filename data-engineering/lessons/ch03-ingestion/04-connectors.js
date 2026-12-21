// Data Engineering · Chapter 3 · Connectors, sync modes and schema drift
window.LESSONS.push({
  id: "connectors",
  title: "Connectors, sync modes and schema drift",
  summary: "Use managed and open-source connectors well: build or buy, sync modes, schema drift policies, reconciliation and what to watch.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team connects 30 SaaS tools to the warehouse in an afternoon with a managed connector. Three months later the discount report is quietly wrong: the vendor added a coupon field and the connector was set to drop new columns. Another table has been stale for two weeks because a sync paused on a type change and nobody was alerted. Connectors save months of work, but their settings decide what happens when the source changes.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>connector</b> knows how to read one source (Salesforce, Stripe, a database) and write to a destination. You configure:</p><ul><li><b>Sync mode</b>: <b>full refresh</b> (replace everything), <b>incremental append</b> (add new rows), or <b>incremental deduped</b> (merge by primary key, keeping the latest version).</li><li><b>Schedule</b>: every 5 minutes to once a day, traded against API limits and cost.</li><li><b>Schema drift policy</b>: when the source adds a column, drops one or changes a type, the connector can <b>pause</b>, <b>ignore</b> (drop or coerce), or <b>evolve</b> the destination (add the column).</li></ul><p>Adding a column is usually safe to evolve. A <b>type change</b> is different: guessing silently corrupts data. Rows that do not fit should be <b>quarantined</b> with an alert.</p><p>In the diorama, a sync meets a new column and then a type change. Choose the drift policy and whether to quarantine.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Most connectors follow the same loop: read the saved <b>state</b> (a cursor per table), request changes from the source, write them to staging, merge into the destination, and save the new state. Many write extra columns such as <code>_synced_at</code> and a deleted flag so you can see when each row arrived and whether the source removed it.</p><p><b>Build or buy?</b> Buy (or use open source) for common SaaS APIs and databases: someone else tracks API changes. Build when the source is internal, unusual, very high volume, or needs logic no connector offers. Either way, the warehouse side should not trust the connector blindly: add freshness checks and row-count reconciliation.</p><p>Cost models matter. Managed connectors often bill per row changed; a full refresh of a big table every hour can cost more than the warehouse.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Six rows: three normal, two with a new coupon column, one where amount arrives as the text "12.99".</p><table><tr><th>Policy</th><th>Result</th></tr><tr><td>Pause</td><td>3 rows synced, then stuck; data goes stale</td></tr><tr><td>Ignore</td><td>6 rows synced; 1 coupon dropped and 1 amount turned to NULL, silently</td></tr><tr><td>Evolve + quarantine</td><td>5 rows synced with coupons; 1 row quarantined with an alert</td></tr></table>`
    },
    {
      heading: "SQL workshop",
      html: `<p>The simplest reconciliation compares row counts in source and destination. Return both side by side.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Fivetran</b> and <b>Stitch</b> are managed; <b>Airbyte</b> and <b>Meltano</b> (Singer taps) are open source with a hosted option; <b>dlt</b> is a Python library for writing your own. Cloud vendors offer their own: <b>AWS AppFlow</b>, <b>Azure Data Factory</b>, <b>BigQuery Data Transfer Service</b>. All expose sync modes and schema change settings; read their defaults before connecting anything important.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Accepting default drift settings</b> without knowing what they do.</li><li><b>Coercing type changes</b> into NULLs.</li><li><b>No freshness alert</b>, so a paused sync goes unnoticed.</li><li><b>Full refresh on large tables</b>, burning API quota and money.</li><li><b>Building connectors</b> for standard SaaS sources instead of using maintained ones.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use incremental deduped mode with a primary key where the source allows it.</li><li>Evolve on added columns; quarantine and alert on type changes.</li><li>Alert on freshness: "no new rows in 2 hours".</li><li>Reconcile counts with the source on a schedule.</li><li>Land connector output in a raw schema and model on top, never edit it in place.</li></ol>`
    }
  ],
  recap: [
    "Connectors read a source and write a destination, with saved state per table.",
    "Sync modes: full refresh, incremental append, incremental deduped.",
    "Drift policies: pause, ignore, or evolve the destination.",
    "Quarantine type changes instead of guessing.",
    "Watch freshness and reconcile counts; do not trust any connector blindly."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "connectors-cost",
      title: "Rows billed per month",
      instructions: "<p>A connector bills per row synced. A 2-million-row table is synced with full refresh every hour for 30 days. How many million rows are billed?</p>",
      unit: "million rows",
      answer: 1440,
      range: [1439, 1441],
      steps: "2 million × 24 syncs × 30 days = 1,440 million.",
      hint: "Full refresh re-sends every row each time."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "connectors-type",
      title: "Amount became text",
      instructions: "<p>A source starts sending <code>amount</code> as text in dollars instead of an integer of cents. What should the connector setup do?</p>",
      options: [
        { text: "Cast to integer and write NULL when it fails", why: "Silent data loss." },
        { text: "Change the column to text automatically", why: "Every sum and join downstream breaks." },
        { text: "Quarantine the rows that do not fit and alert the owner", why: "Correct. Nothing is guessed, nothing is lost, and someone is told." }
      ],
      answer: 2,
      hint: "Type changes need a person's decision."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "connectors-mode",
      title: "Pick a sync mode",
      instructions: "<p>Choose the best sync mode for each table.</p>",
      buckets: ["Full refresh", "Incremental append", "Incremental deduped"],
      items: [
        { text: "A 50-row list of plan types", bucket: "Full refresh", why: "Tiny and changes rarely." },
        { text: "An append-only stream of email open events", bucket: "Incremental append", why: "Events never change." },
        { text: "CRM contacts that are edited often, with an id", bucket: "Incremental deduped", why: "Merge by id to keep the latest version." },
        { text: "Subscriptions whose status changes over time", bucket: "Incremental deduped", why: "Updates must replace old versions." }
      ],
      hint: "Do rows change after they are created?"
    }
  ],
  quiz: [
    { q: "What does incremental deduped mode do?", options: ["Appends every version", "Merges changes by primary key, keeping the latest", "Copies everything each time"], answer: 1, explain: "It keeps one current row per key." },
    { q: "Which schema change is usually safe to evolve automatically?", options: ["An added column", "A changed type", "A renamed key"], answer: 0, explain: "Old rows get NULL in the new column." },
    { q: "Why is 'ignore' risky as a drift policy?", options: ["New fields are dropped and bad types coerced, silently", "It is slow", "It pauses syncs"], answer: 0, explain: "Silent loss is the worst kind." },
    { q: "What is a freshness alert?", options: ["An alert when no new data has arrived for too long", "A spell checker", "A cost report"], answer: 0, explain: "It catches paused or broken syncs." },
    { q: "When should you build your own connector?", options: ["Always", "Never", "For internal or unusual sources no maintained connector covers well"], answer: 2, explain: "Use maintained ones for common SaaS." },
    { q: "Why can full refresh be expensive?", options: ["It re-reads and re-bills every row each sync", "It compresses badly", "It needs more users"], answer: 0, explain: "Cost scales with table size × frequency." }
  ],
  project: {
    id: "connectors-project",
    title: "Set up connectors you can trust",
    kind: "decision",
    instructions: "<p>Marketing wants HubSpot, Stripe and Zendesk in the warehouse by next week. Decide tool, sync modes, drift policy and monitoring.</p>",
    prompts: [
      { label: "Which tool, and which sync mode and schedule for each source?", rows: 4 },
      { label: "What drift policy, alerts and reconciliation will you set up?", rows: 4 }
    ],
    checklist: ["I chose a maintained connector.", "I picked sync modes per table.", "I evolve on added columns and quarantine type changes.", "I added freshness alerts and count checks.", "I landed data in a raw schema."],
    model: "<p>Use a managed or open-source connector (Fivetran, Airbyte) for all three. Contacts, deals and tickets use incremental deduped; Stripe events use incremental append; small reference tables use full refresh. Sync hourly. Allow added columns; block and alert on type changes. Land in <code>raw_hubspot</code>, <code>raw_stripe</code>, <code>raw_zendesk</code>; model on top. Add freshness tests (no new rows in 3 hours) and a daily row-count comparison with each API's totals.</p>",
    hint: "Defaults decide what happens on the bad day.",
    stretch: ["How would you estimate the monthly connector bill before turning it on?"]
  }
});
