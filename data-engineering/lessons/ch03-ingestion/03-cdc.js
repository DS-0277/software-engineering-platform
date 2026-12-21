// Data Engineering · Chapter 3 · Change data capture
window.LESSONS.push({
  id: "cdc",
  title: "Change data capture",
  summary: "Copy changes from an operational database: full snapshots, watermark queries and log-based CDC, and why deletes and late commits decide between them.",
  sections: [
    {
      heading: "The problem",
      html: `<p>The analytics copy of the orders table is "refreshed every 15 minutes" with <code>WHERE updated_at &gt; last_run</code>. Months later finance finds cancelled orders that were deleted in production still counted as sales, and a handful of orders missing entirely. The query is correct SQL. It simply cannot see deleted rows, and it misses rows whose transaction committed after the run started.</p>`
    },
    {
      heading: "How it works",
      html: `<p>There are three ways to copy a changing table:</p><ul><li><b>Full snapshot</b>: copy every row every time. Always right, but cost grows with table size, not with the number of changes.</li><li><b>Watermark query</b>: select rows with <code>updated_at</code> after the last run. Cheap, but it misses <b>hard deletes</b> (the row is gone), rows whose <code>updated_at</code> is not maintained, and rows that <b>commit late</b>.</li><li><b>Log-based CDC</b>: read the database's own change log (PostgreSQL's write-ahead log, MySQL's binlog, SQL Server's transaction log). Every insert, update and delete arrives in <b>commit order</b>, with before and after values.</li></ul><p>The target applies changes with a <b>MERGE</b> (upsert) by primary key: insert new keys, update existing ones, delete removed ones.</p><p>In the diorama, six changes happen, including a delete and an insert inside a long transaction. Choose the capture method and an overlap window.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Why do watermark queries miss late commits? A transaction sets <code>updated_at = 10:15</code> when its statement runs, but commits at 10:17. The 10:16 run cannot see the uncommitted row. The 10:20 run asks for rows after 10:16, and 10:15 is earlier. The row falls in the gap. An <b>overlap</b> (re-reading the last few minutes) closes most such gaps, as long as transactions are shorter than the overlap.</p><p>Log-based CDC reads changes by <b>log position</b> (PostgreSQL calls it the LSN), not by timestamp, so commit order is exact. The database keeps log segments until the reader confirms it has them, through a <b>replication slot</b>. A stalled reader makes the log grow on the primary's disk, so slots need monitoring.</p><p>A CDC pipeline starts with an <b>initial snapshot</b>, remembers the log position at that moment, and streams changes from there.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Changes: insert 201 (10:10), update 101 (10:12), delete 102 (10:14), update 103 (10:15), insert 202 (stamped 10:15, committed 10:17), update 104 (10:18). Runs at 10:16 and 10:20.</p><ul><li>Watermark: 10:16 gets 201, 101, 103; 10:20 gets 104. <b>Misses</b> the delete and 202. 4 of 6.</li><li>Watermark with 5-minute overlap: 10:20 re-reads from 10:11 and finds 202. Still misses the delete. 5 of 6.</li><li>Log CDC: all 6, in commit order, reading 6 change records instead of 20,000 rows.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>CDC readers resume from a position. When the position has two parts, ties on the first part must be broken by the second. Return the changes after (event_min 12, seq 2).</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Debezium</b> reads PostgreSQL, MySQL, SQL Server, Oracle and MongoDB logs and publishes changes to Kafka. Managed options include <b>AWS DMS</b>, <b>Google Datastream</b>, <b>Fivetran</b> and <b>Airbyte</b> CDC connectors. PostgreSQL uses <b>logical replication</b> with the <code>pgoutput</code> plugin; MySQL needs <code>binlog_format=ROW</code>. Warehouses apply changes with <code>MERGE</code>; Snowflake streams and Databricks change data feed expose table changes the same way.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Watermarks on tables with hard deletes.</b> Use soft deletes (<code>deleted_at</code>) or log CDC.</li><li><b>Trusting an updated_at</b> that some code paths do not set.</li><li><b>No overlap</b> for long transactions.</li><li><b>Unmonitored replication slots</b> filling the primary's disk.</li><li><b>Applying changes out of order</b>, so an old update overwrites a newer one.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use log-based CDC for important tables with deletes and high change rates.</li><li>If you must use watermarks, add an overlap and MERGE by key.</li><li>Apply changes in log order; keep the log position with the data.</li><li>Alert on replication slot lag and size.</li><li>Reconcile row counts and checksums between source and copy regularly.</li></ol>`
    }
  ],
  recap: [
    "Full snapshots are simple and right, but cost grows with table size.",
    "Watermark queries miss hard deletes and late-committing rows.",
    "Log-based CDC reads every change in commit order from the database log.",
    "Apply changes with MERGE by primary key.",
    "Monitor replication slots: a stalled reader fills the primary's disk."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "cdc-rows",
      title: "Rows read per day",
      instructions: "<p>A 50-million-row table gets 200,000 changes per day. A full snapshot runs 4 times a day. How many times more rows does it read per day than log CDC?</p>",
      unit: "times more",
      answer: 1000,
      range: [999, 1001],
      steps: "Snapshots: 4 × 50,000,000 = 200,000,000. CDC: 200,000. 200,000,000 ÷ 200,000 = 1,000.",
      hint: "Compare rows read, not rows changed."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "cdc-deletes",
      title: "Ghost orders",
      instructions: "<p>Deleted orders still appear in the warehouse copy. Extraction uses <code>WHERE updated_at &gt; :last_run</code>. What fixes it?</p>",
      options: [
        { text: "Run the query more often", why: "More runs still cannot see a row that is gone." },
        { text: "Add an index on updated_at", why: "Faster, but still blind to deletes." },
        { text: "Log-based CDC, or soft deletes with deleted_at that the query can see", why: "Correct. A hard-deleted row leaves nothing for the query to find." }
      ],
      answer: 2,
      hint: "What does a deleted row look like to a SELECT?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "cdc-method",
      title: "Which method fits?",
      instructions: "<p>Pick the most sensible capture method for each table.</p>",
      buckets: ["Full snapshot", "Watermark query", "Log-based CDC"],
      items: [
        { text: "A 200-row country lookup table", bucket: "Full snapshot", why: "Tiny: copying it all is simplest." },
        { text: "A 2-billion-row orders table with deletes", bucket: "Log-based CDC", why: "Large, changing, with deletes." },
        { text: "An append-only audit table with a reliable created_at, loaded daily", bucket: "Watermark query", why: "No updates or deletes: a watermark is enough." },
        { text: "A payments table where the fraud model needs changes within seconds", bucket: "Log-based CDC", why: "Low latency and every change." },
        { text: "A small vendor table you can only reach with SELECT", bucket: "Full snapshot", why: "No log access; small enough to copy." }
      ],
      hint: "Size, deletes, and how fresh it must be."
    }
  ],
  quiz: [
    { q: "What can a watermark query on updated_at not see?", options: ["Inserted rows", "Hard-deleted rows", "Updated rows"], answer: 1, explain: "A deleted row is gone." },
    { q: "Where does log-based CDC read changes from?", options: ["The database's write-ahead or binary log", "The application's logs", "Daily backups"], answer: 0, explain: "The transaction log records every change." },
    { q: "Why can a watermark miss a row that was not deleted?", options: ["Indexes hide it", "Timestamps are rounded", "Its transaction committed after the run that its timestamp belongs to"], answer: 2, explain: "Late commits fall into the gap." },
    { q: "How are changes applied to the target?", options: ["Append only", "MERGE by primary key", "DROP and recreate"], answer: 1, explain: "Insert, update or delete per key." },
    { q: "What risk does a stalled replication slot create?", options: ["Data is encrypted", "Log files pile up on the primary's disk", "Queries get faster"], answer: 1, explain: "The database keeps the log until the reader confirms it." },
    { q: "What does a CDC pipeline do first?", options: ["Take an initial snapshot and remember the log position", "Delete the source", "Wait for a week"], answer: 0, explain: "Snapshot, then stream from that position." }
  ],
  project: {
    id: "cdc-project",
    title: "Replace a nightly copy with CDC",
    kind: "decision",
    instructions: "<p>A nightly job copies a 300 GB PostgreSQL orders database (40 tables) into the warehouse and takes 5 hours. Analysts want data within 10 minutes, and deletes must be reflected. Plan the move to CDC.</p>",
    prompts: [
      { label: "Which tool and setup on the database side? How does the initial load work?", rows: 4 },
      { label: "How will changes be applied, monitored and reconciled?", rows: 4 }
    ],
    checklist: ["I used logical replication with a slot.", "I planned the snapshot and log position hand-off.", "I applied changes by key in log order.", "I monitored slot lag.", "I reconciled counts."],
    model: "<p>Enable logical replication (<code>wal_level=logical</code>), create a publication for the 40 tables and a replication slot. Run Debezium (or a managed service) to snapshot each table and then stream changes from the recorded LSN into Kafka or straight to staging. Every few minutes MERGE staged changes into warehouse tables by primary key in LSN order, deleting on 'd' events. Alert when slot lag passes 1 GB or 10 minutes. Nightly, compare row counts and a checksum per table.</p>",
    hint: "Snapshot, then stream from the snapshot's position.",
    stretch: ["What happens when someone adds a column to a source table?"]
  }
});
