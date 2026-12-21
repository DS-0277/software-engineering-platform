// Data Engineering · Chapter 4 · Idempotency, upserts and MERGE
window.LESSONS.push({
  id: "replay",
  title: "Idempotency, upserts and MERGE",
  summary: "Make every load safe to re-run: append vs overwrite vs MERGE, partition overwrites, deletes, deduplication and backfills.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A daily load crashes halfway. The scheduler retries it, as it should. The next morning day 3 revenue is too high: rows from the first attempt are still there next to rows from the second. Another table still shows an order the source deleted as fraud. Failures and retries are normal; a pipeline that cannot survive them is broken.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A load is <b>idempotent</b> when running it once or five times gives the same table. Three ways to write:</p><ul><li><b>Append</b> (<code>INSERT</code>): adds rows. Re-running duplicates them. Safe only with deduplication downstream.</li><li><b>Overwrite a partition</b>: delete everything for day 3, insert the fresh extract, in one transaction (or <code>INSERT OVERWRITE</code>). Simple and fully idempotent when the extract is the whole truth for that partition.</li><li><b>MERGE</b> (upsert): match rows by key; update matches, insert new keys. Needed when one load touches many partitions, such as CDC. Deletes need an explicit rule: <code>WHEN NOT MATCHED BY SOURCE THEN DELETE</code>, or delete events.</li></ul><p>In the diorama, run 1 wrote three rows and crashed. The source then corrected one order and deleted another. Choose how run 2 writes.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Overwrite must be <b>atomic</b>: readers should see the old partition or the new one, never an empty gap. Warehouses do this inside a transaction; table formats (Iceberg, Delta) swap file lists in one commit.</p><p>MERGE needs a <b>unique key</b> in the source batch. If the batch has two rows for one key, MERGE fails or picks one at random, so deduplicate first: keep the latest by <code>ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated_at DESC)</code>.</p><p>A <b>backfill</b> re-runs a job for many past dates. With partition overwrite, a backfill is just the same job with a different date parameter. This is why jobs should take the date as an input (the <b>logical date</b>) instead of reading the clock.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Run 1 writes 301 ($15), 302 ($9) and 304 ($40), then crashes. The source corrects 302 to $11 and deletes 304. Run 2 extracts 301, 302 and 303 ($7).</p><table><tr><th>Write</th><th>Day 3 ends with</th></tr><tr><td>Append</td><td>6 rows, $97.00</td></tr><tr><td>MERGE</td><td>301, 302 ($11), 303, and stale 304: $73.00</td></tr><tr><td>MERGE + delete missing</td><td>3 rows, <b>$33.00</b></td></tr><tr><td>Overwrite partition</td><td>3 rows, <b>$33.00</b></td></tr></table>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Deduplication before a MERGE: the events table holds one repeated delivery. Keep the first arrival of each event.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><code>MERGE</code> exists in PostgreSQL 15+, Snowflake, BigQuery, SQL Server, Oracle, Databricks and Iceberg tables in Spark and Trino. PostgreSQL also has <code>INSERT ... ON CONFLICT DO UPDATE</code>; SQLite has <code>ON CONFLICT</code> too. <b>dbt</b> incremental models generate MERGE or delete+insert. Spark writes with <code>mode("overwrite")</code> plus dynamic partition overwrite. Airflow passes the logical date as <code>{{ ds }}</code>.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Plain INSERT</b> in jobs that get retried.</li><li><b>Non-atomic overwrite</b>: delete, then a failed insert, leaves an empty day.</li><li><b>MERGE without deduplicating</b> the source batch.</li><li><b>Forgetting deletes</b> in MERGE.</li><li><b>Using now()</b> inside a job, so a backfill of last March loads today's data.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Design every job to be re-run safely.</li><li>Prefer atomic partition overwrite for daily batch outputs.</li><li>Use MERGE by key for change streams; handle deletes explicitly.</li><li>Deduplicate the batch before merging.</li><li>Parameterise jobs by logical date so backfills are trivial.</li></ol>`
    }
  ],
  recap: [
    "Idempotent: running a load again leaves the same result.",
    "Append duplicates rows on re-runs.",
    "Atomic partition overwrite replaces a whole day at once.",
    "MERGE upserts by key; deletes need their own rule.",
    "Take the logical date as a parameter so backfills just work."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "replay-dupes",
      title: "Retries and duplicates",
      instructions: "<p>A job appends 10,000 rows per run. It is retried twice after timeouts, and every attempt actually wrote all its rows. How many rows are in the table for that day?</p>",
      unit: "rows",
      answer: 30000,
      range: [29999, 30001],
      steps: "1 run + 2 retries = 3 attempts × 10,000 = 30,000.",
      hint: "Count attempts, not successes."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "replay-cdc",
      title: "Changes across many days",
      instructions: "<p>Each hourly batch of CDC changes touches orders from many different days. Which write fits?</p>",
      options: [
        { text: "MERGE by order id, applying deletes", why: "Correct. Changes are per key, spread over many partitions." },
        { text: "Overwrite today's partition", why: "The changes are not all for today, and other days would be lost or left stale." },
        { text: "Append", why: "Updates become duplicates." }
      ],
      answer: 0,
      hint: "The batch is not one whole partition."
    },
    {
      kind: "scenario",
      type: "order",
      id: "replay-overwrite",
      title: "An atomic partition overwrite",
      instructions: "<p>Order the steps.</p>",
      items: ["Extract all rows for the logical date", "Begin a transaction", "Delete the partition for that date", "Insert the extracted rows", "Commit"],
      hint: "Readers must never see an empty day.",
      explain: "Extract first, then delete and insert inside one transaction."
    }
  ],
  quiz: [
    { q: "What does idempotent mean for a load?", options: ["Running it again gives the same result", "It runs only once", "It never fails"], answer: 0, explain: "Re-runs are harmless." },
    { q: "Why does append break on retries?", options: ["Append is slow", "Append deletes data", "Rows from earlier attempts stay and new copies are added"], answer: 2, explain: "Duplicates." },
    { q: "What does MERGE need from the source batch?", options: ["Sorted rows", "No nulls anywhere", "At most one row per key"], answer: 2, explain: "Deduplicate first." },
    { q: "How does MERGE handle rows deleted in the source?", options: ["Automatically", "Only with an explicit delete rule or delete events", "It cannot"], answer: 1, explain: "WHEN NOT MATCHED BY SOURCE or 'd' events." },
    { q: "Why pass a logical date into a job?", options: ["For logging only", "So backfills load the right period", "To make it faster"], answer: 1, explain: "The clock says today; a backfill needs March." },
    { q: "What makes a partition overwrite safe for readers?", options: ["Doing it at night", "Doing it atomically", "Doing it twice"], answer: 1, explain: "Old or new, never empty." }
  ],
  project: {
    id: "replay-project",
    title: "Make three jobs idempotent",
    kind: "decision",
    instructions: "<p>Three jobs: (1) a daily export of yesterday's sales into <code>sales_daily</code>; (2) hourly CDC changes into <code>customers</code>; (3) a monthly finance snapshot that must never change once published. Choose a write strategy for each.</p>",
    prompts: [
      { label: "Write strategy and key for each job.", rows: 4 },
      { label: "How would you backfill job 1 for last quarter?", rows: 3 }
    ],
    checklist: ["Job 1 overwrites its date partition atomically.", "Job 2 MERGEs by key with deletes.", "Job 3 writes once and refuses overwrites.", "My backfill passes logical dates."],
    model: "<p>Job 1: atomic overwrite of partition <code>sale_date = :ds</code>. Job 2: deduplicate the batch to the latest change per customer_id, then MERGE with update, insert and delete. Job 3: insert into a new partition for the month only if it does not exist, and fail otherwise, so a published snapshot is immutable. Backfill job 1 by running it for each date of last quarter, a few in parallel, since each run only touches its own partition.</p>",
    hint: "The right write depends on what one batch means.",
    stretch: ["How would you prove a backfill changed only the dates you intended?"]
  }
});
