// Data Engineering · Chapter 1 · The data engineer's role and stack
window.LESSONS.push({
  id: "role",
  title: "The data engineer's role and stack",
  summary: "See what a data engineer actually builds, the layers of a modern data platform, and why each kind of source needs its own way in.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A new company has five sources of data: its orders database, a payments API, an app clickstream, a CSV file a partner drops every night, and a CRM. Someone writes one script that copies everything at midnight. It works for a month. Then deleted orders still show up in reports, the live dashboard is a day behind, and one morning the partner report is empty because the script ran before the file arrived.</p><p>A data engineer's job is to make data <b>arrive</b>, <b>correct</b> and <b>on time</b>, for every consumer, and to keep it that way as sources change.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A data platform has a few layers. Each one has a clear job:</p><ul><li><b>Sources.</b> Operational databases, SaaS apps, APIs, files, event streams.</li><li><b>Ingestion.</b> The method depends on the source: <b>change data capture</b> for a database, <b>API pulls</b> for a service, a <b>stream</b> for high-volume events, a <b>file load</b> for drops, a <b>managed connector</b> for SaaS apps.</li><li><b>Storage.</b> A data lake for raw files and a warehouse or lakehouse for tables.</li><li><b>Transformation.</b> SQL or code that cleans and models the data.</li><li><b>Serving.</b> Dashboards, notebooks, machine learning features, reverse exports into other apps.</li><li><b>Orchestration and governance</b> run across all layers: schedules, dependencies, retries, access control, quality checks and catalogs.</li></ul><p>In the diorama, wire the five sources with one nightly script, then pick a method per source, and switch the orchestrator off to see what breaks.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>The right ingestion method follows from two questions: <b>how does the source change</b>, and <b>how fresh do consumers need it</b>?</p><table class="tbl"><tr><th>Source</th><th>How it changes</th><th>Usual method</th></tr><tr><td>Orders database</td><td>Rows inserted, updated, deleted</td><td>Change data capture from the database log</td></tr><tr><td>Payments API</td><td>New records, paged responses</td><td>Incremental API pull with a cursor</td></tr><tr><td>Clickstream</td><td>Thousands of events per second</td><td>Event stream</td></tr><tr><td>Partner file</td><td>One file per day</td><td>File sensor, then load</td></tr><tr><td>CRM</td><td>Records edited by people</td><td>Managed connector, daily</td></tr></table><p>An <b>orchestrator</b> runs jobs in dependency order, waits for inputs such as a file to exist, retries failures and alerts a person when something stays broken.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>A nightly full copy of a 50 GB orders table moves 50 GB every day, and still misses deletes because a deleted row simply is not there to copy. Change data capture reads the database's change log instead: if 2% of rows change per day, it moves about 1 GB, and it sees every delete as an event.</p><p>50 GB ÷ 1 GB = 50 times less data moved, with fresher results.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Before building anything, look at what a source really holds. Count the sample orders by status.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Ingestion: <b>Debezium</b> for change data capture, <b>Fivetran</b> or <b>Airbyte</b> for connectors, <b>Kafka</b> or <b>Kinesis</b> for streams. Storage: <b>S3</b>, <b>ADLS</b>, <b>GCS</b>, with warehouses such as <b>Snowflake</b>, <b>BigQuery</b>, <b>Redshift</b> or <b>Databricks</b>. Transformation: <b>dbt</b> and <b>Spark</b>. Orchestration: <b>Airflow</b>, <b>Dagster</b>, <b>Prefect</b>. Most teams combine a handful of these; the layers matter more than the brands.</p><p>Data engineers work closely with <b>analysts</b> (who ask questions of the data), <b>data scientists</b> (who build models) and <b>software engineers</b> (who own the sources).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>One method for every source.</b> A nightly copy cannot see deletes or meet real-time needs.</li><li><b>Cron jobs with no dependencies.</b> A job runs before its input exists and silently loads nothing.</li><li><b>Skipping the raw layer.</b> Without raw copies, a bug in transformation means re-extracting from sources that may have changed.</li><li><b>Building before asking.</b> Freshness and accuracy needs differ per consumer; ask first.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>List each source with how it changes and how fresh its consumers need it.</li><li>Choose the ingestion method per source.</li><li>Land raw data first, then transform.</li><li>Run everything through an orchestrator that knows dependencies and retries.</li></ol>`
    }
  ],
  recap: [
    "A data engineer makes data arrive correct and on time, and keeps it that way.",
    "Layers: sources, ingestion, storage, transformation, serving; orchestration and governance across all.",
    "Pick the ingestion method from how a source changes and how fresh it must be.",
    "Change data capture sees deletes that a nightly copy misses.",
    "An orchestrator waits for inputs, runs dependencies in order and retries."
  ],
  exercises: [
    {
      kind: "scenario",
      type: "sort",
      id: "role-sort",
      title: "Match source to method",
      instructions: "<p>Sort each source into the ingestion method that fits it best.</p>",
      buckets: ["Change data capture", "Event stream", "File load"],
      items: [
        { text: "A PostgreSQL orders table where rows get updated and deleted", bucket: "Change data capture", why: "The database log records every insert, update and delete." },
        { text: "Mobile app taps, 5,000 per second", bucket: "Event stream", why: "High-volume, continuous events need a stream." },
        { text: "A supplier's price list delivered as a CSV each morning", bucket: "File load", why: "One file per day: wait for it, then load it." },
        { text: "IoT temperature readings every second from 10,000 sensors", bucket: "Event stream", why: "Continuous high-rate data belongs on a stream." },
        { text: "A MySQL customers table that must reflect deletions", bucket: "Change data capture", why: "Deletes only show up in the change log." }
      ],
      hint: "Ask how the source changes."
    },
    {
      kind: "estimate",
      id: "role-volume",
      title: "Full copy or changes only",
      instructions: "<p>A 200 GB table changes 1.5% of its rows a day. Change data capture moves only changed rows. How many GB a day does it move?</p>",
      unit: "GB",
      answer: 3,
      range: [2.99, 3.01],
      steps: "200 × 1.5 ÷ 100 = 3 GB a day, versus 200 GB for a full copy.",
      hint: "Take 1.5% of 200 GB."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "role-orch",
      title: "The empty report",
      instructions: "<p>A load job runs at 01:00 every night. The partner's file usually lands at 00:50, but last night it landed at 01:20. The report was empty and nobody was told. What fixes the cause?</p>",
      options: [
        { text: "Let an orchestrator wait for the file, run the load when it appears, and alert if it has not appeared by a deadline", why: "Correct. The job depends on the input, not on a clock." },
        { text: "Move the job to 03:00", why: "It works until the file is later than 03:00. The timing is still a guess." },
        { text: "Run the job every 5 minutes all night", why: "It would load partial or repeated data, and still not alert anyone." }
      ],
      answer: 0,
      hint: "Make the job depend on the file, not the clock."
    }
  ],
  quiz: [
    { q: "Which layer keeps an unchanged copy of source data?", options: ["The dashboard", "Raw storage in the lake", "The orchestrator"], answer: 1, explain: "Raw storage is the replayable record of what arrived." },
    { q: "Why can a nightly full copy miss deletes?", options: ["A deleted row is simply not there to copy", "Deletes are encrypted", "Copies are always partial"], answer: 0, explain: "Only the change log records that a row was deleted." },
    { q: "Which source most needs an event stream?", options: ["A monthly spreadsheet", "Clickstream at thousands of events per second", "A CRM edited by hand"], answer: 1, explain: "Continuous high-volume events fit a stream." },
    { q: "What does an orchestrator add over cron?", options: ["Dependencies, waiting for inputs, retries and alerts", "Faster SQL", "Cheaper storage"], answer: 0, explain: "It runs jobs in the right order when inputs are ready." },
    { q: "What two questions choose an ingestion method?", options: ["Which cloud and which language", "How the source changes and how fresh it must be", "Who owns it and its size only"], answer: 1, explain: "Change pattern and freshness drive the method." },
    { q: "Which tool is a common change data capture engine?", options: ["Tableau", "Debezium", "Excel"], answer: 1, explain: "Debezium reads database logs and emits change events." }
  ],
  project: {
    id: "role-project",
    title: "Design a first data platform",
    kind: "decision",
    instructions: "<p>A startup has a PostgreSQL app database, Stripe payments, a mobile app sending events, and a weekly CSV from a logistics partner. The CEO wants a daily revenue dashboard and the support team wants to see app errors within 5 minutes. Sketch the platform.</p>",
    prompts: [
      { label: "For each source: ingestion method and freshness.", rows: 4 },
      { label: "Storage, transformation and orchestration choices, and why.", rows: 4 }
    ],
    checklist: ["I chose a method per source.", "I matched each consumer's freshness need.", "I included raw storage and an orchestrator."],
    model: "<p>PostgreSQL via change data capture into the lake every few minutes; Stripe via an incremental API pull (or a managed connector) hourly; app events via a stream, with the error events routed to a near-real-time view for support; the logistics CSV via a file sensor and load. Land everything raw in object storage, model it with SQL in a warehouse, and run all jobs in an orchestrator that waits for inputs, retries and alerts. The revenue dashboard refreshes daily; the error view streams.</p>",
    hint: "Two consumers, two very different freshness needs.",
    stretch: ["What would you postpone until the company is larger?"]
  }
});
