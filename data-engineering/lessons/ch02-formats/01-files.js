// Data Engineering · Chapter 2 · Files, serialization and compression
window.LESSONS.push({
  id: "files",
  title: "Files, serialization and compression",
  summary: "Compare CSV, JSON, Avro and Parquet, see what compression really buys, and pick a format from how the data will be read.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team saves every order as JSON lines because it is easy to read. A year later the bucket holds 4 TB, the nightly report takes 40 minutes, and the cloud bill keeps rising. The report only needs two of the fields. Nothing is broken, but the format is quietly costing time and money on every single read.</p><p><b>Serialization</b> is how records become bytes in a file. The choice decides how big the files are, how fast they can be read, and whether types survive the trip.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Four formats cover most pipelines:</p><table class="tbl"><tr><th>Format</th><th>Layout</th><th>Types and schema</th><th>Best for</th></tr><tr><td>CSV</td><td>Text rows</td><td>None: everything is text</td><td>Simple exchange with people and spreadsheets</td></tr><tr><td>JSON lines</td><td>Text rows, field names repeated</td><td>Loose; nested data allowed</td><td>APIs and logs with changing fields</td></tr><tr><td>Avro</td><td>Binary rows</td><td>Schema stored with the file</td><td>Event streams and row-by-row writes</td></tr><tr><td>Parquet</td><td>Binary columns</td><td>Schema and statistics stored</td><td>Analytics: reading a few columns of many rows</td></tr></table><p><b>Compression</b> shrinks repeated patterns. Codecs trade speed for size: <b>snappy</b> and <b>lz4</b> are fast with moderate savings; <b>gzip</b> is slower and smaller; <b>zstd</b> is both fast and small, and is the usual modern choice.</p><p>In the diorama, store four daily files in each format and codec, and watch how many megabytes a two-column report must read.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Text formats spend bytes on things that are not data: commas, quotes, digits written as characters and, in JSON, every field name on every row. A number like 1299 is 4 bytes of text but fits in 2 bytes as binary.</p><p>Compression works on blocks of bytes. A whole gzip file usually cannot be split, so one 10 GB <code>.csv.gz</code> file is read by one worker from start to end. Parquet and Avro compress <b>inside</b> the file in blocks, so many workers can read one file in parallel. Aim for files of roughly 100 MB to 1 GB: thousands of tiny files waste time opening files, and a single giant unsplittable file cannot be parallelized.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>A day of orders is 7.5 MB as CSV. gzip compresses text about 4 times: 7.5 × 0.25 ≈ <b>1.9 MB</b>. The same day as Parquet with zstd is about 1.7 MB in total, and a report needing <code>day</code> and <code>amount</code> reads only those two chunks: about <b>0.4 MB</b>, nearly 5 times less than the compressed CSV.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A query engine reading Parquet only touches the columns you name. Practice naming them: select just the day and status of paid orders.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Parquet</b> is the default for data lakes and is read natively by <b>Spark</b>, <b>Trino</b>, <b>DuckDB</b>, <b>Snowflake</b>, <b>BigQuery</b> and <b>Databricks</b>. <b>Avro</b> is common on <b>Kafka</b> with a schema registry. <b>ORC</b> is a columnar format similar to Parquet, common in older Hadoop and Hive stacks. Table formats such as <b>Iceberg</b> and <b>Delta Lake</b> (chapter 7) store their data as Parquet files.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Keeping analytics data as CSV or JSON forever.</b> Every query re-parses text and reads unused fields.</li><li><b>One giant gzip file.</b> It cannot be split across workers.</li><li><b>Millions of tiny files.</b> Opening files becomes slower than reading them.</li><li><b>Trusting CSV types.</b> Leading zeros, dates and decimals get mangled by guessing.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Land data in whatever format the source gives, then convert to Parquet for analytics.</li><li>Use zstd or snappy compression inside the format.</li><li>Keep files around 100 MB to 1 GB.</li><li>Use Avro or Protobuf with a schema registry for event streams.</li></ol>`
    }
  ],
  recap: [
    "Serialization turns records into bytes; the format decides size, speed and types.",
    "CSV and JSON are text rows; Avro is binary rows; Parquet is binary columns.",
    "Parquet lets a query read only the columns it needs.",
    "zstd gives small files at good speed; a whole-file gzip cannot be split.",
    "Aim for files of roughly 100 MB to 1 GB."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "files-gzip",
      title: "Compressed size",
      instructions: "<p>A day of logs is 48 GB of text. gzip shrinks this text to 22% of its size. How many GB are stored?</p>",
      unit: "GB",
      answer: 10.56,
      range: [10.5, 10.6],
      steps: "48 × 22 ÷ 100 = 10.56 GB.",
      hint: "Take 22% of 48."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "files-sort",
      title: "Pick a format",
      instructions: "<p>Sort each use into the best format.</p>",
      buckets: ["CSV", "Avro", "Parquet"],
      items: [
        { text: "A table analysts query by a few columns over billions of rows", bucket: "Parquet", why: "Columnar layout reads only the needed columns." },
        { text: "Events published one at a time to Kafka with a schema registry", bucket: "Avro", why: "Compact binary rows with an attached schema." },
        { text: "A small export a finance manager opens in a spreadsheet", bucket: "CSV", why: "Anyone can open it." },
        { text: "The curated sales table in a data lake", bucket: "Parquet", why: "Analytics reads, compression and statistics." }
      ],
      hint: "How will the data be read?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "files-split",
      title: "The slow file",
      instructions: "<p>A Spark job reads one 30 GB <code>.csv.gz</code> file and uses only 1 of its 200 workers. Why?</p>",
      options: [
        { text: "gzip compresses the whole file as one stream, so it cannot be split", why: "Correct. One worker must read it from start to end." },
        { text: "CSV files are always read by one worker", why: "Uncompressed CSV can be split by line." },
        { text: "Spark limits each job to one worker", why: "Spark runs tasks on many workers." }
      ],
      answer: 0,
      hint: "Can a worker start reading in the middle of a gzip stream?"
    }
  ],
  quiz: [
    { q: "Which format stores data by column?", options: ["CSV", "JSON lines", "Parquet"], answer: 2, explain: "Parquet groups each column's values together." },
    { q: "Why is JSON lines usually the biggest?", options: ["Every row repeats every field name", "It is always compressed badly", "It stores images"], answer: 0, explain: "Field names repeat on every row." },
    { q: "Which codec is a common modern default, fast and small?", options: ["No compression", "zip of zips", "zstd"], answer: 2, explain: "zstd balances speed and size." },
    { q: "What problem does a single huge .gz file cause?", options: ["It cannot be read at all", "It cannot be split across workers", "It loses data"], answer: 1, explain: "gzip is one stream." },
    { q: "Which format is common for events on Kafka?", options: ["Excel", "PDF", "Avro"], answer: 2, explain: "Avro with a schema registry is a common pairing." },
    { q: "What file size range is a good target for lake tables?", options: ["About 100 MB to 1 GB", "About 1 KB", "As large as possible, one file per year"], answer: 0, explain: "Large enough to avoid open overhead, small enough to parallelize." }
  ],
  project: {
    id: "files-project",
    title: "Fix the 4 TB JSON bucket",
    kind: "decision",
    instructions: "<p>A bucket holds a year of orders as uncompressed JSON lines, one file per minute (525,600 files). Reports read two or three fields. Propose a new storage layout and a migration plan.</p>",
    prompts: [
      { label: "Target format, compression and file size, and why.", rows: 4 },
      { label: "How you migrate without breaking current readers.", rows: 3 }
    ],
    checklist: ["I chose a columnar format with compression.", "I fixed the tiny-file problem.", "I planned a safe switch-over."],
    model: "<p>Keep landing raw JSON (it is the audit record) but convert each day into Parquet with zstd, compacted to files of a few hundred MB, partitioned by day. Backfill the year day by day, compare row counts and totals per day between old and new, then point readers at the new table and keep the raw JSON in cheaper storage.</p>",
    hint: "Fix both the format and the number of files.",
    stretch: ["How much storage would you expect to save, roughly?"]
  }
});
