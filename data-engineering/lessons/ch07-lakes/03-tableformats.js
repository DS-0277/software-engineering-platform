// Data Engineering · Chapter 7 · Open table formats
window.LESSONS.push({
  id: "tableformats",
  title: "Open table formats: Iceberg, Delta and Hudi",
  summary: "How table formats turn folders of files into real tables: metadata, snapshots, atomic commits, time travel, schema evolution and table maintenance.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A job fixes wrong prices by rewriting three of six Parquet files in a folder. For a few minutes the folder holds both the old and the new files, and a dashboard that reads it in that moment counts those orders twice. When the job crashes halfway, the extra file stays forever. And once the old files are deleted, nobody can see what the table looked like yesterday.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>table format</b> keeps a layer of <b>metadata</b> next to the data files that says exactly which files make up the table.</p><ul><li>Each change (insert, update, delete, compaction) writes new data files and then a new <b>snapshot</b>: a list of the files that form the table now.</li><li>A <b>commit</b> swaps the table's current pointer to the new snapshot in one atomic step. Readers see either the old snapshot or the new one, never a mix.</li><li>A crashed writer never commits, so its half-written files are simply not listed. They become orphans that clean-up removes.</li><li>Old snapshots stay until they expire, so you can query the table <b>as of</b> a time or version: <b>time travel</b>.</li></ul><p>In the diorama, rewrite three files while a reader reads, crash the writer, and travel back to yesterday.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Apache Iceberg</b> keeps a tree: table metadata → manifest list (one per snapshot) → manifest files → data files, with column statistics at each level for pruning. A catalog (REST catalog, Glue, Polaris, Nessie, Unity) stores the pointer to the current metadata file and performs the atomic swap. <b>Delta Lake</b> keeps an ordered transaction log (<code>_delta_log/</code>) of JSON commits with periodic checkpoints. <b>Apache Hudi</b> focuses on fast upserts with a timeline, offering copy-on-write and merge-on-read tables.</p><p>Concurrent writers use <b>optimistic concurrency</b>: both write files, the first to commit wins, and the second checks for conflicts and retries.</p><p>Updates and deletes either rewrite whole files (<b>copy-on-write</b>: slower writes, fast reads) or write small delete files that readers merge (<b>merge-on-read</b>: fast writes, slower reads until compaction).</p><p>Tables need <b>maintenance</b>: compact small files, expire old snapshots, and remove orphan files.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Plain folder, read during the rewrite: 8,000 rows (old and new copies of 2,000 orders).</li><li>Plain folder, crash: 7,000 rows until someone cleans up by hand.</li><li>Table format: always 6,000 rows from one snapshot; after a crash, snapshot 1 stays current and part-4b is an orphan.</li><li>Time travel to yesterday: snapshot 1, possible only with a table format.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Readers always use the latest committed snapshot. In the versions table, find each item's current version.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Iceberg: <code>SELECT * FROM orders FOR TIMESTAMP AS OF '…'</code> (Spark, Trino), <code>CALL system.rewrite_data_files</code>, <code>expire_snapshots</code>, <code>remove_orphan_files</code>. Delta: <code>VERSION AS OF</code>, <code>OPTIMIZE</code>, <code>VACUUM</code>, <code>DESCRIBE HISTORY</code>. Hudi: upserts with record keys, clustering and cleaning services. Snowflake, BigQuery, Databricks, Athena, Trino, Flink and DuckDB read Iceberg; Delta UniForm and Apache XTable translate metadata between formats.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Writing files into a table folder directly</b>, bypassing the format.</li><li><b>Never expiring snapshots</b>, so storage grows forever and deleted data lingers.</li><li><b>Vacuuming too aggressively</b>, breaking time travel and long-running readers.</li><li><b>Skipping compaction</b> on streaming tables full of tiny files.</li><li><b>Several catalogs</b> each believing they own a table.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Always write through the table format.</li><li>Schedule compaction, snapshot expiry and orphan clean-up.</li><li>Keep enough history for audits and rollbacks, no more.</li><li>Use one catalog as the source of truth.</li><li>Pick copy-on-write for read-heavy tables, merge-on-read for frequent updates.</li></ol>`
    }
  ],
  recap: [
    "Table formats list a table's files in metadata snapshots.",
    "Commits swap snapshots atomically: readers never see half a change.",
    "Crashed writes are never committed.",
    "Old snapshots enable time travel until they expire.",
    "Tables need compaction, expiry and orphan clean-up."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "tableformats-files",
      title: "Small files after a month",
      instructions: "<p>A streaming job commits to an Iceberg table every minute, writing 4 small files per commit. With no compaction, how many data files does the table have after 30 days?</p>",
      unit: "files",
      answer: 172800,
      range: [172000, 173000],
      steps: "4 × 60 × 24 × 30 = 172,800 files. Compaction would merge them into a few hundred.",
      hint: "Files per minute × minutes in 30 days."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "tableformats-why",
      title: "Why no double counts?",
      instructions: "<p>A dashboard queries an Iceberg table while a job rewrites half its files. Why does it never see duplicates?</p>",
      options: [
        { text: "Iceberg locks the folder", why: "It does not lock readers." },
        { text: "Parquet removes duplicates", why: "Parquet knows nothing about duplicates." },
        { text: "It reads only the files listed in the snapshot that was current when it started", why: "Correct. New files are invisible until the commit." }
      ],
      answer: 2,
      hint: "How does a reader decide which files to read?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "tableformats-cow",
      title: "Copy-on-write or merge-on-read?",
      instructions: "<p>Pick the update strategy.</p>",
      buckets: ["Copy-on-write", "Merge-on-read"],
      items: [
        { text: "A dashboard table updated once a night", bucket: "Copy-on-write", why: "Rare writes, many reads." },
        { text: "A CDC table receiving updates every minute", bucket: "Merge-on-read", why: "Frequent small updates." },
        { text: "A large fact table read by hundreds of queries", bucket: "Copy-on-write", why: "Reads must be fast." },
        { text: "Streaming upserts with compaction every hour", bucket: "Merge-on-read", why: "Cheap writes, compacted later." }
      ],
      hint: "Are writes or reads more frequent?"
    }
  ],
  quiz: [
    { q: "What is a snapshot in a table format?", options: ["A screenshot", "The list of files that form the table at one moment", "A backup tape"], answer: 1, explain: "Metadata, not a copy." },
    { q: "What makes a commit atomic?", options: ["Writing files slowly", "Locking all readers", "Swapping the current-snapshot pointer in one step"], answer: 2, explain: "Readers see old or new." },
    { q: "What happens to files from a crashed write?", options: ["They appear as duplicates", "They corrupt the table", "They are never listed, and clean-up removes them"], answer: 2, explain: "Orphans." },
    { q: "What does time travel need?", options: ["Old snapshots that have not expired", "A time machine", "A second table"], answer: 0, explain: "History in metadata." },
    { q: "Merge-on-read makes which faster?", options: ["Reads", "Writes", "Neither"], answer: 1, explain: "Readers merge delete files until compaction." },
    { q: "Why expire old snapshots?", options: ["To control storage and really remove deleted data", "To break queries", "It is not needed"], answer: 0, explain: "Old files stay while snapshots reference them." }
  ],
  project: {
    id: "tableformats-project",
    title: "Maintenance plan for a lakehouse",
    kind: "decision",
    instructions: "<p>You run 400 Iceberg tables: 20 streaming tables updated every minute, the rest daily. Auditors need 30 days of history; legal needs deleted customers gone within 35 days. Write the maintenance plan.</p>",
    prompts: [
      { label: "Compaction and update strategy per kind of table.", rows: 3 },
      { label: "Snapshot expiry, orphan clean-up and how deletes meet the 35 days.", rows: 4 }
    ],
    checklist: ["Streaming tables compacted often.", "Snapshots kept 30 days, then expired.", "Orphan files removed after a safety margin.", "Deleted rows physically gone within 35 days."],
    model: "<p>Streaming tables: merge-on-read with hourly compaction into ~512 MB files. Daily tables: copy-on-write, compaction weekly. Expire snapshots older than 30 days daily, so files only referenced by expired snapshots are deleted, which removes deleted customers' rows within 31 days. Remove orphan files older than 3 days weekly. Monitor file counts and average file size per table, and alert on tables with more than 10,000 files.</p>",
    hint: "History is what keeps deleted data around.",
    stretch: ["What breaks if a long query is still reading an expired snapshot?"]
  }
});
