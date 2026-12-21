// Data Engineering · Chapter 2 · Inside Parquet: row groups, statistics and encodings
window.LESSONS.push({
  id: "parquet",
  title: "Inside Parquet: row groups and statistics",
  summary: "Open a Parquet file: row groups, column chunks, pages, encodings and the footer statistics that let engines skip data they do not need.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Two teams store the same orders in Parquet. One team's query for a single day reads 2% of the file. The other team's identical query reads the whole file. Same format, same data. The difference is how the rows were <b>ordered</b> when the file was written.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A Parquet file is built in layers:</p><ul><li><b>Row groups</b>: horizontal slices of the rows, often 64 MB to 1 GB each.</li><li><b>Column chunks</b>: inside each row group, each column is stored on its own.</li><li><b>Pages</b>: each column chunk is split into small pages that are encoded and compressed.</li><li><b>Footer</b>: at the end of the file, the schema plus <b>statistics</b> for every column chunk: minimum, maximum, null count.</li></ul><p>A reader opens the footer first. For <code>WHERE day = 5</code>, any row group whose day statistics are, say, min 1 and max 3 cannot contain day 5, so it is skipped without reading a byte of its data. This is called <b>predicate pushdown</b> or <b>data skipping</b>.</p><p>In the diorama, change the number of row groups, sort the rows by day, and switch between naming one column and <code>SELECT *</code>.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Statistics only help when values are clustered. If every row group contains every day, every min is 1 and every max is 10, and nothing can be skipped. Sorting (or clustering) by the column you filter on makes each group's range narrow.</p><p>Encodings shrink column data before compression:</p><ul><li><b>Dictionary</b>: store each distinct value once (paid, cancelled) and replace values with small codes.</li><li><b>Run-length</b>: store "paid × 500" instead of 500 copies.</li><li><b>Delta</b>: store differences between sorted numbers, such as timestamps.</li></ul><p>Sorting helps here too: sorted columns have long runs and small deltas.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>12,000 rows over 10 days, written as 10 row groups. Unsorted, each row group holds all days, so all 10 are read. Sorted by day, each row group holds one day, so 9 of 10 are skipped. Reading only <code>day</code> and <code>amount</code> from the one remaining group costs (0.02 + 0.9) ÷ 10 ≈ <b>0.09 MB</b> instead of 4.47 MB for the whole file.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A filter like this one is what an engine pushes down to Parquet statistics. Return the orders from day 2.</p>`
    },
    {
      heading: "In real tools",
      html: `<p><b>Spark</b>, <b>Trino</b>, <b>DuckDB</b>, <b>Snowflake</b> and <b>BigQuery</b> all push filters down to Parquet statistics. Table formats add another layer of statistics per file (chapter 7). Tools such as <b>parquet-tools</b> or DuckDB's <code>parquet_metadata()</code> show row groups and their min and max values. Delta Lake's <b>Z-ordering</b> and Iceberg's <b>sort orders</b> cluster data across several columns at once.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Writing in arrival order.</b> Rows for every day end up in every row group.</li><li><b>Tiny row groups.</b> Too many footers and seeks; too little to compress.</li><li><b>Filtering on a function of a column.</b> <code>WHERE YEAR(day) = 2025</code> may stop pushdown on some engines; filter on the raw column.</li><li><b>SELECT *.</b> Reads every column chunk.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Sort or cluster by the columns you filter on most.</li><li>Keep row groups large: 128 MB to 512 MB is common.</li><li>Filter on plain columns so statistics can be used.</li><li>Check the plan or metadata to confirm row groups are being skipped.</li></ol>`
    }
  ],
  recap: [
    "Parquet files hold row groups; each row group holds one chunk per column.",
    "The footer stores min, max and null counts for every column chunk.",
    "Readers skip row groups whose statistics rule out the filter.",
    "Statistics only help when data is sorted or clustered by the filter column.",
    "Dictionary, run-length and delta encodings shrink columns before compression."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "parquet-skip",
      title: "Row groups read",
      instructions: "<p>A file has 40 row groups, sorted by date, covering 20 days evenly. A query asks for 3 days. About how many row groups are read?</p>",
      unit: "row groups",
      answer: 6,
      range: [5.9, 6.1],
      steps: "40 ÷ 20 = 2 row groups per day. 3 days × 2 = 6.",
      hint: "How many row groups hold one day?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "parquet-sorted",
      title: "Nothing is skipped",
      instructions: "<p>A query filters <code>WHERE customer_id = 42</code>, but the engine reads every row group. The data was written in order of arrival. What helps most?</p>",
      options: [
        { text: "Use gzip instead of snappy", why: "Compression does not change which row groups are read." },
        { text: "Add more row groups", why: "Unsorted, every group still contains every customer range." },
        { text: "Rewrite the data sorted (or clustered) by customer_id", why: "Correct. Each row group's min and max become narrow, so most can be skipped." }
      ],
      answer: 2,
      hint: "Statistics need clustered values."
    },
    {
      kind: "scenario",
      type: "order",
      id: "parquet-read",
      title: "How a reader opens Parquet",
      instructions: "<p>Put the steps in order.</p>",
      items: ["Read the footer at the end of the file", "Compare each row group's statistics with the filter", "Skip row groups that cannot match", "Read and decode the needed column chunks"],
      hint: "The footer comes first, even though it is at the end.",
      explain: "Footer → statistics check → skip → read the needed chunks."
    }
  ],
  quiz: [
    { q: "Where are Parquet statistics stored?", options: ["In a separate CSV", "Nowhere", "In the footer"], answer: 2, explain: "The footer holds schema and statistics." },
    { q: "What is a row group?", options: ["A horizontal slice of rows", "One column across the whole file", "A database index"], answer: 0, explain: "Each row group holds a slice of rows, split into column chunks." },
    { q: "Why can sorting by day make a day query faster?", options: ["Each row group's min and max become narrow, so others are skipped", "Sorted files are smaller always", "Sorting removes columns"], answer: 0, explain: "Narrow ranges let statistics rule groups out." },
    { q: "What does dictionary encoding do?", options: ["Encrypts the file", "Sorts the file", "Stores distinct values once and replaces values with codes"], answer: 2, explain: "Great for low-cardinality columns." },
    { q: "What is predicate pushdown?", options: ["Pushing data to a dashboard", "Applying the filter while reading, to skip data", "Deleting old rows"], answer: 1, explain: "The filter reaches the file reader." },
    { q: "Which filter may prevent pushdown on some engines?", options: ["WHERE YEAR(day) = 2025", "WHERE day >= '2025-01-01'", "WHERE status = 'paid'"], answer: 0, explain: "Functions on columns can hide the raw value from statistics." }
  ],
  project: {
    id: "parquet-project",
    title: "Make day queries skip data",
    kind: "decision",
    instructions: "<p>A 2 TB Parquet table of events is written in arrival order. Almost every query filters on event_date and often on country. Queries read the whole table. Propose how to rewrite it.</p>",
    prompts: [
      { label: "How would you order or cluster the data, and how big should row groups and files be?", rows: 4 },
      { label: "How would you prove the change worked?", rows: 3 }
    ],
    checklist: ["I clustered by the filter columns.", "I chose sensible row group and file sizes.", "I verified skipping with metadata or plans."],
    model: "<p>Rewrite the table partitioned or sorted by event_date, and within each day sorted by country, with row groups around 256 MB inside files of about 512 MB to 1 GB. Compare a typical day-and-country query before and after: bytes scanned, files and row groups read, using the engine's plan and Parquet metadata.</p>",
    hint: "Order by the columns you filter on.",
    stretch: ["What happens to skipping when new data keeps arriving unsorted every hour?"]
  }
});
