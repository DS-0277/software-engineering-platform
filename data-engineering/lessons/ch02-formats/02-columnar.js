// Data Engineering · Chapter 2 · Row vs columnar storage
window.LESSONS.push({
  id: "columnar",
  title: "Row stores vs column stores",
  summary: "Understand why the app's database stores whole rows together while the warehouse stores each column on its own, and what each layout is bad at.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Finance runs <code>SELECT AVG(amount) FROM orders</code> on the production database. It takes minutes and slows checkout for everyone. The same query on the warehouse takes a second. Copy one customer's whole order history into the warehouse app view, though, and that is the slow one.</p><p>The same data, stored two different ways, is fast at opposite things.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>row store</b> keeps all the columns of a row next to each other on disk. Reading one whole order is one read. This suits <b>OLTP</b> (online transaction processing): many small reads and writes of individual records, such as an app saving and loading orders.</p><p>A <b>column store</b> keeps all values of one column together. Reading one column over millions of rows touches only that column. This suits <b>OLAP</b> (online analytical processing): fewer, bigger queries that scan many rows but few columns.</p><p>In the diorama, store 8,000 orders both ways and run the app's lookup and the report's average against each layout.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Column stores win analytics for three reasons:</p><ul><li><b>Less I/O.</b> Only the named columns are read.</li><li><b>Better compression.</b> A column holds similar values (all statuses, all dates), so encodings such as dictionary and run-length shrink it a lot.</li><li><b>Vectorized execution.</b> The CPU processes a batch of values of one type at a time, which modern processors do very fast.</li></ul><p>They lose at point lookups and updates: rebuilding one row means visiting every column file, and changing one value means rewriting a compressed block. That is why warehouses batch their writes and why apps keep a row store.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>8,000 rows × 8 columns, 1 MB per 1,000 rows. Average one column:</p><ul><li>Row store: read all 8 MB; 12.5% of it is useful.</li><li>Column store: read the amount column only, 8 × 125 KB = <b>1 MB</b>, 8 times less.</li></ul><p>Fetch order 2207: the row store reads 1 block; the column store makes 8 separate reads, one per column, and stitches the row together.</p>`
    },
    {
      heading: "SQL workshop",
      html: `<p>An analytic query touches one column of many rows. Compute the average known order amount as a whole number of cents.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Row stores: <b>PostgreSQL</b>, <b>MySQL</b>, <b>SQL Server</b>, <b>Oracle</b>. Column stores: <b>Snowflake</b>, <b>BigQuery</b>, <b>Redshift</b>, <b>ClickHouse</b>, <b>DuckDB</b>, and Parquet files in a lake. Some databases offer both: SQL Server columnstore indexes, Oracle's in-memory column store, and <b>HTAP</b> systems (chapter 12) such as TiDB or SingleStore that keep a column copy next to the row data.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Running heavy reports on the production row store.</b> They compete with customers for the same disks and CPU.</li><li><b>Using the warehouse as an app backend.</b> Single-row lookups and frequent updates are slow and expensive there.</li><li><b>SELECT * in a column store.</b> It throws away the main advantage.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Keep the app on a row store; copy data to a column store for analytics.</li><li>Name only the columns a query needs.</li><li>Load the warehouse in batches rather than row by row.</li><li>If you need both on one system, look at HTAP or a read replica for light reporting.</li></ol>`
    }
  ],
  recap: [
    "Row stores keep whole rows together: fast single-row reads and writes (OLTP).",
    "Column stores keep each column together: fast scans of few columns (OLAP).",
    "Column stores compress better and process values in batches.",
    "Column stores are slow at single-row lookups and updates.",
    "Most platforms copy data from a row store to a column store."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "columnar-read",
      title: "Bytes saved",
      instructions: "<p>A table has 20 columns of equal size and takes 400 GB. A query reads 2 columns. How many GB does a column store read?</p>",
      unit: "GB",
      answer: 40,
      range: [39.9, 40.1],
      steps: "400 ÷ 20 = 20 GB per column. 2 columns = 40 GB (before compression).",
      hint: "Find the size of one column first."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "columnar-sort",
      title: "OLTP or OLAP?",
      instructions: "<p>Sort each workload.</p>",
      buckets: ["Row store (OLTP)", "Column store (OLAP)"],
      items: [
        { text: "Save a new order when a customer clicks Buy", bucket: "Row store (OLTP)", why: "A single-row write." },
        { text: "Revenue by month for the last 3 years", bucket: "Column store (OLAP)", why: "A scan of a few columns over many rows." },
        { text: "Show one customer's profile page", bucket: "Row store (OLTP)", why: "A single-row lookup." },
        { text: "Top 100 products by units sold this quarter", bucket: "Column store (OLAP)", why: "Aggregation over many rows." }
      ],
      hint: "One record, or many records and few columns?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "columnar-prod",
      title: "Reports on production",
      instructions: "<p>A daily report on the production PostgreSQL database makes checkout slow for 10 minutes. What is the best first fix?</p>",
      options: [
        { text: "Run the report on a column-store warehouse fed from production", why: "Correct. Analytics moves off the app's database and onto a layout built for it." },
        { text: "Add more indexes to the orders table", why: "Indexes help lookups, not a full-table aggregate, and slow writes." },
        { text: "Run the report at noon instead", why: "That moves the pain to peak time." }
      ],
      answer: 0,
      hint: "Separate the workloads."
    }
  ],
  quiz: [
    { q: "Which layout reads one whole row in a single read?", options: ["Row store", "Column store", "Both equally"], answer: 0, explain: "Columns of a row sit together." },
    { q: "Why do column stores compress well?", options: ["Each block holds similar values of one column", "They delete data", "They store fewer rows"], answer: 0, explain: "Similar values encode compactly." },
    { q: "Which workload is OLAP?", options: ["Revenue by region over five years", "Saving a new order", "Updating a password"], answer: 0, explain: "Analytics scans many rows." },
    { q: "What is a column store slow at?", options: ["Aggregating one column", "Compression", "Single-row updates"], answer: 2, explain: "Changing one value rewrites compressed blocks." },
    { q: "What is vectorized execution?", options: ["Drawing charts", "Processing a batch of same-type values at once", "Encrypting columns"], answer: 1, explain: "It uses the CPU efficiently on column batches." },
    { q: "Which of these is a column store?", options: ["MySQL", "SQLite", "ClickHouse"], answer: 2, explain: "ClickHouse is columnar." }
  ],
  project: {
    id: "columnar-project",
    title: "Split the workloads",
    kind: "decision",
    instructions: "<p>A marketplace runs both its app and all analytics on one PostgreSQL server. Propose how to separate them, and what each side will be good and bad at.</p>",
    prompts: [
      { label: "Where does each workload run, and how does data move between them?", rows: 4 },
      { label: "What will the app team and the analysts each need to change?", rows: 3 }
    ],
    checklist: ["I kept OLTP on a row store.", "I moved analytics to a column store.", "I described how data is copied and how fresh it is."],
    model: "<p>The app stays on PostgreSQL. Changes stream out with change data capture into the lake and a column-store warehouse every few minutes. Analysts query the warehouse; dashboards are built there. The app team stops running reports on production; analysts accept data a few minutes old and stop using SELECT *.</p>",
    hint: "Copying data is cheaper than slow checkouts.",
    stretch: ["When would a read replica be enough instead of a warehouse?"]
  }
});
