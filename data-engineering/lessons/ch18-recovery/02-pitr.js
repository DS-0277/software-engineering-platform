// Data Engineering · Chapter 18 · Point-in-time recovery
window.LESSONS.push({
  id: "pitr",
  title: "Point-in-time recovery",
  summary: "Recover a database to any moment: base backups plus continuous WAL archiving, recovery targets, monitoring the archive, and restoring beside production to repair human mistakes.",
  sections: [
    {
      heading: "The problem",
      html: `<p>At 14:32 a migration drops the payments table. Last night's backup would bring it back, along with the loss of twelve hours of every other change. Restoring "to the latest" brings back the drop too. What you need is the database as it was at 14:31:59.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Point-in-time recovery</b> (PITR) combines:</p><ul><li>A <b>base backup</b>: a copy of the data files at some moment.</li><li>A continuous <b>WAL archive</b>: every write-ahead log segment since (chapter 13), shipped to durable storage.</li></ul><p>To recover, restore the base backup on a new instance and replay archived WAL until a <b>recovery target</b>: a time, a transaction ID, a log position or a named restore point. Recovery then pauses (to inspect) or promotes the instance.</p><p>RPO becomes the time since the last archived WAL segment (seconds to a minute), and RTO is restore time plus replay time, so frequent base backups shorten recovery.</p><p>In the diorama, undo a dropped table.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>For human mistakes, restore to a <b>separate instance</b> beside production, then copy the lost data back (for example with <code>pg_dump -t payments</code> or INSERT … SELECT over a foreign data wrapper). This avoids rolling back everything else that happened since.</p><p>The archive is only useful if it is complete: monitor <code>pg_stat_archiver</code> (failed_count, last_archived_time) and alert within minutes. A failing archive_command also makes WAL pile up on the primary's disk.</p><p>Managed services provide PITR as a feature (RDS restore to point in time, Aurora backtrack, Cloud SQL and Azure PITR), typically within the retention window. Warehouses and lake formats offer the same idea as <b>time travel</b>: <code>SELECT … AT (TIMESTAMP => …)</code> in Snowflake, <code>FOR SYSTEM_TIME AS OF</code> in BigQuery, and Delta and Iceberg snapshots (chapter 7).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Nightly backup only: payments back, 752 minutes of other changes lost.</li><li>WAL archive, target latest or 14:33: the DROP is replayed.</li><li>Target 14:31:59: payments back, 1 minute lost.</li><li>A silent archive gap since 11:00: 212 minutes lost.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find the latest good restore point for each day.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL <code>archive_command</code>/<code>archive_library</code>, <code>restore_command</code>, <code>recovery_target_time</code>, <code>pg_create_restore_point()</code>; pgBackRest, WAL-G, Barman; MySQL binlog-based PITR; RDS/Aurora restore to point in time and Aurora backtrack; Snowflake time travel and UNDROP; BigQuery time travel; Delta <code>RESTORE TABLE … TO TIMESTAMP AS OF</code>.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Restoring to "latest"</b> after a human error.</li><li><b>Overwriting production</b> instead of restoring beside it.</li><li><b>Unmonitored WAL archiving.</b></li><li><b>Infrequent base backups</b>, making replay long.</li><li><b>Not knowing the exact time</b> of the mistake: check logs first.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Archive WAL continuously and alert on failures.</li><li>Take base backups often enough to meet RTO.</li><li>Find the mistake's time in logs, then target just before it.</li><li>Restore beside production and copy data back.</li><li>Create named restore points before risky changes.</li></ol>`
    }
  ],
  recap: [
    "PITR = base backup + continuous WAL archive.",
    "Recover to a target time just before the mistake.",
    "Restore beside production to repair human errors.",
    "Monitor the archive: gaps limit recovery.",
    "Warehouses and lakes offer time travel."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "pitr-replay",
      title: "Replay time",
      instructions: "<p>The base backup is from 02:00 and the target is 14:31. The database writes 6 GB of WAL an hour and replay runs at 30 GB an hour. Roughly how many minutes of replay?</p>",
      unit: "minutes",
      answer: 150,
      range: [145, 155],
      steps: "12.5 h × 6 GB = 75 GB ÷ 30 GB/h = 2.5 h = 150 minutes.",
      hint: "WAL volume ÷ replay speed."
    },
    {
      kind: "scenario",
      type: "order",
      id: "pitr-steps",
      title: "Undo a mistake",
      instructions: "<p>Order the steps to recover a dropped table.</p>",
      items: ["Find the exact time of the DROP in the logs", "Restore the base backup to a new instance", "Replay WAL to just before the DROP", "Verify the table and copy it back to production", "Review why the migration ran unchecked"],
      hint: "Time, restore, replay, repair, learn.",
      explain: "Restoring beside production keeps everything else that happened since."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "pitr-gap",
      title: "Archive alert",
      instructions: "<p>pg_stat_archiver shows failed_count rising since 11:00. What is at risk?</p>",
      options: [
        { text: "PITR cannot go past 11:00, and WAL is filling the primary's disk", why: "Correct. Fix the archive now." },
        { text: "Nothing: the primary is fine", why: "Recovery and disk space are at risk." },
        { text: "Only read replicas", why: "This concerns the archive." }
      ],
      answer: 0,
      hint: "Gaps and disk."
    }
  ],
  quiz: [
    { q: "PITR needs:", options: ["A base backup and continuous WAL archive", "Only nightly dumps", "A read replica"], answer: 0, explain: "Replay to any time." },
    { q: "After a DROP at 14:32, target:", options: ["Just before 14:32", "Latest", "14:33"], answer: 0, explain: "Before the mistake." },
    { q: "Why restore beside production?", options: ["It is faster always", "To keep other changes made since", "Production cannot be restored"], answer: 1, explain: "Copy back what was lost." },
    { q: "Which view monitors WAL archiving?", options: ["pg_stat_statements", "pg_locks", "pg_stat_archiver"], answer: 2, explain: "failed_count." },
    { q: "More frequent base backups shorten:", options: ["RPO only", "Retention", "Replay time (RTO)"], answer: 2, explain: "Less WAL to replay." },
    { q: "Warehouse equivalent of PITR:", options: ["Clustering", "Time travel", "Materialized views"], answer: 1, explain: "Snowflake, BigQuery." }
  ],
  project: {
    id: "pitr-project",
    title: "A recovery runbook for human error",
    kind: "decision",
    instructions: "<p>Write a runbook for 'someone deleted or corrupted data in production PostgreSQL' covering how to find the time, how to restore, how to repair, and how to communicate. Target RTO for the repair: 2 hours.</p>",
    prompts: [
      { label: "Steps with commands or tools.", rows: 5 },
      { label: "Prevention and rehearsal.", rows: 3 }
    ],
    checklist: ["Freeze further damage.", "Locate the time in logs.", "PITR to a new instance.", "Selective repair.", "Prevention: restore points, reviews, rehearsals."],
    model: "<p>1. Stop the damage (disable the job, revoke the role). 2. Find the time: application logs, pg logs (log_statement = ddl), audit. 3. pgBackRest restore --type=time --target='…' to a new instance with recovery_target_action=pause; verify. 4. Copy the affected rows/tables back (pg_dump -t or INSERT … SELECT via postgres_fdw) in a transaction; reconcile changes made since. 5. Communicate status every 30 minutes. Prevention: pg_create_restore_point before migrations, reviewed migrations, least privilege; rehearse quarterly and record actual RTO.</p>",
    hint: "Stop, find, restore beside, repair.",
    stretch: ["How would you handle rows that changed again after the mistake?"]
  }
});
