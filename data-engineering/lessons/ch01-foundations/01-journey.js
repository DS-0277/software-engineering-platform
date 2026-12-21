// Data Engineering · Chapter 1 · The lifecycle of a record
window.LESSONS.push({
  id: "journey",
  title: "The lifecycle of a record",
  summary: "Follow one order from the checkout button to a dashboard total, and learn why the meaning of a row (its grain) matters more than any tool.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A shop's dashboard says it made <b>5 sales</b> yesterday. Finance counts <b>3</b>. Nobody lost any data: every record on the dashboard really arrived. The difference is what each row <i>means</i>.</p><p>The checkout app sends an <b>event</b> each time an order changes: created, paid, cancelled. A flaky network can also send the same event twice. If the dashboard counts events, it counts status changes and retries as sales. Data engineering starts with a question that has nothing to do with tools: <b>what does one row represent?</b></p>`
    },
    {
      heading: "How it works",
      html: `<p>Almost every data platform moves a record through the same five stages:</p><ol><li><b>Produce.</b> An application creates the record: a checkout event, a database row, a sensor reading.</li><li><b>Ingest.</b> A pipeline copies it out of the source system.</li><li><b>Store raw.</b> An unchanged copy lands in cheap storage. If later logic is wrong, you can rebuild from here.</li><li><b>Transform.</b> Clean, deduplicate, join and reshape into tables with a clear meaning.</li><li><b>Serve.</b> Dashboards, machine learning features, exports and applications read the result.</li></ol><p>The <b>grain</b> is the exact meaning of one row in a table: one event, one order, one order line, one customer per day. Pick the grain first. Every count and sum depends on it.</p><p>In the diorama below, eight checkout events ride the conveyor. Try one row per event, then one row per order, and turn deduplication on and off until the table matches finance.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Three ideas keep this lifecycle trustworthy:</p><ul><li><b>Immutable raw data.</b> The event log and raw landing zone are append-only. You never edit them; you rebuild the tables downstream. This is what makes mistakes recoverable.</li><li><b>Identity.</b> Every event needs a stable <code>event_id</code>. A retry reuses it, so the pipeline can recognize the copy. Without an id, two identical-looking purchases and one retried purchase are indistinguishable.</li><li><b>Lineage.</b> Record which inputs and which code produced each table. When a number looks wrong, lineage tells you where to look.</li></ul><p>To turn events into orders, keep the latest event per order: rank the events of each order by arrival time and keep rank 1. That is the <code>ROW_NUMBER()</code> pattern you will use all through this course.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Eight events arrive: four orders created (101 to 104), one retry copy of 101's creation, 101 paid, 103 paid, and 102 cancelled.</p><table class="tbl"><tr><th>Grain</th><th>Rows counted</th><th>Revenue</th></tr><tr><td>One row per created event, no dedupe</td><td>5</td><td>$67.97</td></tr><tr><td>One row per created event, deduped</td><td>4</td><td>$54.98</td></tr><tr><td>One row per order, latest status, cancelled removed</td><td>3</td><td>$46.98</td></tr></table><p>Deduplication fixed the retry, but only the right grain noticed that order 102 was cancelled later.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>The sample database has an <code>events</code> table with one row per arrival. Count the arrivals and the distinct orders they describe. The gap between those two numbers is exactly the trap in this lesson.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Events usually travel through a log such as <b>Apache Kafka</b>, <b>Amazon Kinesis</b> or <b>Google Pub/Sub</b>. Raw copies land in object storage (<b>Amazon S3</b>, <b>Azure Data Lake Storage</b>, <b>Google Cloud Storage</b>). Transformations run in a warehouse such as <b>Snowflake</b>, <b>BigQuery</b> or <b>Redshift</b>, often written as SQL models in <b>dbt</b>. Lineage tools such as <b>OpenLineage</b> record what fed what. The stages stay the same whichever names you pick.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Counting events as business facts.</b> A status change is not a new sale.</li><li><b>Editing raw data in place.</b> You lose the ability to replay and prove what arrived.</li><li><b>No event id.</b> Retries become impossible to tell apart from real repeat purchases.</li><li><b>Mixing grains in one table.</b> Orders and order lines in the same table double count totals.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write the grain at the top of every table's documentation: "one row per order, latest status".</li><li>Keep raw data immutable and transform into new tables.</li><li>Require a unique id on every event, and deduplicate on it.</li><li>Reconcile a few totals against the source of truth (finance, the app) before trusting a dashboard.</li></ol>`
    }
  ],
  recap: [
    "Records move through produce, ingest, store raw, transform and serve.",
    "The grain is the meaning of one row; choose it before you count anything.",
    "Raw data stays unchanged so you can rebuild when logic is wrong.",
    "A stable event_id lets you remove retried copies.",
    "Keeping the latest event per order turns an event stream into an orders table."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "journey-rows",
      title: "Events per day",
      instructions: "<p>A shop takes 2,000 orders a day. Each order produces 3 status events on average, and 2% of events are retried once. How many event rows land per day?</p>",
      unit: "rows",
      answer: 6120,
      range: [6119, 6121],
      steps: "2,000 × 3 = 6,000 events. 2% retried adds 120 copies. 6,000 + 120 = 6,120 rows.",
      hint: "Count the events, then add the retried copies."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "journey-grain",
      title: "Pick the grain",
      instructions: "<p>Finance wants daily revenue. Your table has one row per order line (each product in an order). One order can have 4 lines. Which is right?</p>",
      options: [
        { text: "SUM of line amounts gives revenue; COUNT(DISTINCT order_id) gives orders", why: "Correct. Amounts add up at line grain, while orders need a distinct count." },
        { text: "COUNT(*) of the table gives the number of orders", why: "That counts lines, not orders. An order with 4 lines counts 4 times." },
        { text: "Convert the table to one row per event first", why: "Events are a finer, noisier grain. That makes the problem worse." }
      ],
      answer: 0,
      hint: "Ask what one row means before choosing COUNT or SUM."
    },
    {
      kind: "scenario",
      type: "order",
      id: "journey-order",
      title: "The lifecycle in order",
      instructions: "<p>Put the stages of a record's life in order.</p>",
      items: ["The checkout app emits an event", "A pipeline ingests it", "An unchanged copy lands in raw storage", "A transformation builds the orders table", "The dashboard reads the orders table"],
      hint: "Raw storage comes before any cleaning.",
      explain: "Produce, ingest, store raw, transform, serve."
    }
  ],
  quiz: [
    { q: "What is the grain of a table?", options: ["How fast the table loads", "What one row represents", "The table's storage format"], answer: 1, explain: "Grain is the meaning of a row, such as one order or one event." },
    { q: "Why keep raw data unchanged?", options: ["So you can rebuild tables when logic was wrong", "Because storage cannot be edited", "It makes queries faster"], answer: 0, explain: "Immutable raw data makes mistakes recoverable by replay." },
    { q: "A retry sends the same event twice. What lets you remove the copy?", options: ["The order amount", "The time it arrived", "A stable event_id"], answer: 2, explain: "The retry reuses the event's id, so you can deduplicate on it." },
    { q: "Eight events describe four orders. What does COUNT(*) on the events table measure?", options: ["Orders", "Customers", "Arrivals"], answer: 2, explain: "Each row is one arrival, so COUNT(*) counts arrivals." },
    { q: "How do you turn events into one row per order?", options: ["Keep the latest event for each order", "Sum every event", "Delete the events table"], answer: 0, explain: "Rank events per order by time and keep rank 1." },
    { q: "What does lineage record?", options: ["Who viewed a dashboard", "Which inputs and code produced a table", "The size of each file"], answer: 1, explain: "Lineage traces a table back to its sources and logic." }
  ],
  project: {
    id: "journey-project",
    title: "Reconcile the sales dashboard",
    kind: "decision",
    instructions: "<p>The dashboard shows 1,240 sales for last week. The payment provider reports 1,180 settled payments. You have an events table (created, paid, cancelled, refunded) and raw files for every day. Plan how you would find and fix the difference.</p>",
    prompts: [
      { label: "What grain should the sales table have, and how would you build it?", rows: 4 },
      { label: "Which checks would prove the fixed number is right?", rows: 3 }
    ],
    checklist: ["I named the grain explicitly.", "I handled duplicates, cancellations and refunds.", "I reconciled against an outside source."],
    model: "<p>Define the grain as one row per order with its latest status, built by keeping the latest event per order_id (deduplicated on event_id). Count a sale only when the latest status is paid, and subtract refunds. Rebuild last week from raw files so the result does not depend on old logic. Then reconcile daily totals with the payment provider and list any order that is paid on one side but not the other.</p>",
    hint: "Retries, cancellations and refunds each explain part of the gap.",
    stretch: ["How would you keep the dashboard and the provider reconciled every day automatically?"]
  }
});
