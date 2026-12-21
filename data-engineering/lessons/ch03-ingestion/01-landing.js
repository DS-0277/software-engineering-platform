// Data Engineering · Chapter 3 · Landing files in object storage
window.LESSONS.push({
  id: "landing",
  title: "Landing files in object storage",
  summary: "Load files that partners and systems drop into buckets: layouts, completeness markers, idempotent loads with a ledger, and the raw zone.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A partner uploads order files to a bucket every night. One morning the dashboard shows half a day of sales as if it were the whole day. The next week revenue doubles for one day. Nothing failed. The loader picked up a file that was still uploading, and later loaded a re-sent file a second time.</p><p>Files are the oldest and still the most common way data moves between companies. Loading them safely takes three ideas: know when a set of files is <b>complete</b>, remember what you have <b>already loaded</b>, and keep the <b>raw copy</b> untouched.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Object storage</b> (Amazon S3, Google Cloud Storage, Azure Blob Storage) stores files as <b>objects</b> under <b>keys</b> such as <code>landing/orders/day=2025-03-01/part-0.csv</code>. There are no real folders: a "folder" is a shared key prefix.</p><ul><li><b>Layout</b>: put the date in the key (<code>day=2025-03-01/</code>). Readers list one prefix instead of the whole bucket, and the date is visible without opening the file.</li><li><b>Completeness</b>: the writer adds a marker when a batch is done, such as an empty <code>_SUCCESS</code> object or a <b>manifest</b> listing every file and its row count. The loader waits for it.</li><li><b>Ledger</b>: the loader records every file it loads with its path and checksum (the <b>ETag</b>). A file already in the ledger is skipped, so running the loader twice changes nothing. This property is called <b>idempotency</b>.</li><li><b>Raw zone</b>: files are copied as they arrived, never edited. If a later step has a bug, you can re-run it from the raw copy.</li></ul><p>In the diorama, six objects land: two complete day 1 files and their marker, two day 2 files (one still uploading), and a re-sent day 1 file. Choose when to load and whether to keep a ledger.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Uploads of large objects are often done in parts. Most object stores make an object visible only when the upload completes, but many partner tools write a temporary name and rename, or write files one after another. From the outside, you cannot tell "the day is done" from "file 3 of 7 has landed". Only the writer knows, so the writer must say so.</p><p>Events help with timing: S3 and GCS can notify a queue when an object is created, so the loader reacts in seconds instead of listing the bucket every hour. Events can arrive twice or out of order, which is another reason for the ledger.</p><p>Formats matter too. CSV has no types and can contain commas inside values; agree on quoting, encoding (UTF-8), header rows and a null marker. Prefer Parquet or Avro when the partner can produce them.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>Day 1 has files of 120 and 80 rows and a <code>_SUCCESS</code> marker. Day 2 has a complete 150-row file and a file that is 90 of 140 rows into its upload. The partner re-sends the 120-row file.</p><table><tr><th>Policy</th><th>Rows loaded</th><th>Problem</th></tr><tr><td>Load anything, no ledger</td><td>120 + 80 + 150 + 90 + 120 = 560</td><td>half day 2, cut-off file, duplicates</td></tr><tr><td>Wait for marker, no ledger</td><td>120 + 80 + 120 = 320</td><td>120 duplicate rows</td></tr><tr><td>Wait for marker, with ledger</td><td><b>200</b></td><td>none</td></tr></table>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A load check compares what arrived with what was expected. Count orders per day, including days that loaded nothing. A <code>LEFT JOIN</code> from a calendar keeps the empty days visible.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Snowflake</b> <code>COPY INTO</code> and <b>Snowpipe</b> keep load metadata for 64 days and skip files already loaded. <b>Databricks Auto Loader</b> tracks seen files in a checkpoint. <b>BigQuery</b> load jobs and the <b>Storage Transfer Service</b> load from GCS. <b>Airflow</b> has sensors that wait for a key or marker to exist. <b>Spark</b> and Hadoop jobs write <code>_SUCCESS</code> by default.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Loading on arrival</b> when files of one batch land over several minutes.</li><li><b>No load record</b>, so re-runs and re-sent files double the data.</li><li><b>Editing files in the landing zone</b>, losing the original.</li><li><b>Listing the whole bucket</b> every run instead of one dated prefix.</li><li><b>Trusting file names</b> instead of checksums: the same name can hold new content.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Agree a layout with dates in the key, and a completeness marker or manifest.</li><li>Keep a ledger of path, checksum, row count and load time.</li><li>Land raw files read-only; transform into new tables.</li><li>Check row counts against the manifest after each load.</li><li>Use object-created events for speed, and the ledger for correctness.</li></ol>`
    }
  ],
  recap: [
    "Object stores hold objects under keys; folders are just key prefixes.",
    "Put dates in keys so readers list only what they need.",
    "Wait for a _SUCCESS marker or manifest before loading a batch.",
    "A ledger of loaded files makes the load idempotent.",
    "Keep the raw copy untouched so any later step can be re-run."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "landing-dupes",
      title: "Rows after a re-run",
      instructions: "<p>A loader with no ledger loads 3 files of 400 rows each. The job fails after loading them, and the scheduler re-runs it. How many rows are in the table?</p>",
      unit: "rows",
      answer: 2400,
      range: [2399, 2401],
      steps: "3 × 400 = 1,200 per run. Two runs, no ledger: 2,400.",
      hint: "Without a ledger, the re-run loads everything again."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "landing-marker",
      title: "Half a day",
      instructions: "<p>A partner writes 8 files per day over 20 minutes. The loader runs every 5 minutes and loads any new file. Reports sometimes show half a day. What is the best fix?</p>",
      options: [
        { text: "Run the loader every minute", why: "That makes partial days more likely, not less." },
        { text: "Ask the partner to write a manifest or _SUCCESS marker last, and load a day only when it exists", why: "Correct. Only the writer knows when the batch is complete." },
        { text: "Load only files bigger than 1 MB", why: "Size says nothing about whether the batch is complete." }
      ],
      answer: 1,
      hint: "Who knows when the day is complete?"
    },
    {
      kind: "scenario",
      type: "sort",
      id: "landing-zones",
      title: "Raw or curated?",
      instructions: "<p>Sort each item into the zone where it belongs.</p>",
      buckets: ["Raw zone", "Curated zone"],
      items: [
        { text: "The partner's CSV file exactly as received", bucket: "Raw zone", why: "Raw keeps the original for replays." },
        { text: "Orders with types fixed and duplicates removed", bucket: "Curated zone", why: "Cleaned data is a new, curated table." },
        { text: "The JSON response from an API call", bucket: "Raw zone", why: "Store the response as received." },
        { text: "A daily revenue table for finance", bucket: "Curated zone", why: "Modelled for use." },
        { text: "The manifest file listing the batch", bucket: "Raw zone", why: "It arrived with the batch; keep it with the raw files." }
      ],
      hint: "Raw is what arrived; curated is what you made from it."
    }
  ],
  quiz: [
    { q: "What is a 'folder' in object storage?", options: ["A separate disk", "A shared key prefix", "A database table"], answer: 1, explain: "Keys are flat; prefixes act like folders." },
    { q: "Why does a writer add a _SUCCESS marker?", options: ["To compress the files", "To say the batch is complete", "To encrypt the files"], answer: 1, explain: "Readers wait for it before loading." },
    { q: "What makes a file load idempotent?", options: ["Loading faster", "Recording loaded files and skipping repeats", "Using CSV"], answer: 1, explain: "Running twice must not change the result." },
    { q: "Why keep the raw zone unchanged?", options: ["Because edits are slow", "To save storage", "So later steps can be re-run from the original"], answer: 2, explain: "Raw data is your replay source." },
    { q: "Why include the date in the object key?", options: ["Object stores require it", "Readers can list just one day's prefix", "It makes files smaller"], answer: 1, explain: "Listing one prefix is far cheaper than the whole bucket." },
    { q: "Why compare checksums, not just file names?", options: ["A file with the same name can hold different content", "Names are case-sensitive", "Checksums are shorter"], answer: 0, explain: "The ETag identifies the content." }
  ],
  project: {
    id: "landing-project",
    title: "Design a partner file intake",
    kind: "decision",
    instructions: "<p>Three partners will send daily order files: one sends a single CSV, one sends 20 Parquet parts, one sometimes re-sends corrected files for past days. Design the intake.</p>",
    prompts: [
      { label: "What key layout, completeness signal and formats will you agree with partners?", rows: 4 },
      { label: "How will the loader stay idempotent, and how will a corrected past day be handled?", rows: 4 }
    ],
    checklist: ["I used dated key prefixes.", "I required a marker or manifest.", "I kept a ledger with checksums.", "I handled corrected files by replacing that day."],
    model: "<p>Keys like <code>landing/&lt;partner&gt;/orders/day=YYYY-MM-DD/</code>, with a manifest written last listing files, row counts and checksums. Load a day only when its manifest exists. Record each file's path and ETag in a ledger and skip repeats. A corrected file arrives with a new manifest version: delete that day's rows for that partner and reload the day, in one transaction, so the table never shows a mix.</p>",
    hint: "Treat a correction as 'replace this day', not 'append more rows'.",
    stretch: ["How would you alert when a partner's file has not arrived by 06:00?"]
  }
});
