// Data Engineering · Chapter 7 · Partitioning, clustering and pruning
window.LESSONS.push({
  id: "pruning",
  title: "Partitioning, clustering and pruning",
  summary: "Make big tables fast by reading less: partition pruning, file statistics, clustering and Z-ordering, choosing partition keys, and the small-files problem.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Support asks for one customer's clicks over the last three days. The events table holds 30 GB. The query takes 30 seconds and costs real money, every single time, because the engine has no way to know where those rows are. It reads everything.</p>`
    },
    {
      heading: "How it works",
      html: `<p>The fastest data to read is data you skip. Engines skip in two ways:</p><ul><li><b>Partition pruning</b>: the table is split into partitions by a column, often stored as folders such as <code>day=2026-12-20/</code>. A filter on that column skips whole partitions by name.</li><li><b>File and row-group statistics</b>: each file (and each Parquet row group) records min and max per column. If the filter value is outside the range, the file is skipped. This only helps when similar values are stored together, which is what <b>clustering</b> (sorting) does.</li></ul><p>In the diorama, partition the table and cluster it, then run support's query.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Choose a partition column that most queries filter on and that has a moderate number of values: a date is the classic choice. Too many partitions create the <b>small-files problem</b>: thousands of tiny files, each with open and metadata costs, too small to compress or skip well. A good target is files of roughly 128 MB to 1 GB.</p><p>Within partitions, <b>cluster</b> by columns used in filters and joins. Sorting by one column gives perfect ranges for that column; <b>Z-ordering</b> or <b>Hilbert curves</b> interleave several columns so each gets some benefit. Modern formats add <b>hidden partitioning</b> (Iceberg derives the day from a timestamp, so queries need not mention the partition column) and <b>liquid clustering</b> (Delta) that adapts without rewriting partitions.</p><p>Warehouses do the same: BigQuery partitions and clusters tables, Snowflake keeps micro-partitions with statistics and optional clustering keys, Redshift uses sort keys.</p>`
    },
    {
      heading: "Worked example",
      html: `<p>30 GB over 10 days; reading at 1 GB/s plus 50 ms per file.</p><ul><li>No partitions: 30 GB, 30.5 s.</li><li>By day: days 8–10 only, 9 GB in 12 files: 9.6 s.</li><li>By day and clustered by customer: 1 of 4 files per day, 2.25 GB in 3 files: 2.4 s.</li><li>By day and hour: still 9 GB, but 72 files: 12.6 s. Each tiny file holds every customer, so clustering cannot help.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Write a query that only needs recent partitions: count orders and sum cents for day 3 onward.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Iceberg: <code>PARTITIONED BY (days(event_ts))</code>, sort orders, <code>rewrite_data_files</code> with Z-order. Delta: <code>PARTITIONED BY</code>, <code>OPTIMIZE … ZORDER BY</code>, liquid clustering. BigQuery: <code>PARTITION BY DATE(ts) CLUSTER BY customer_id</code>. Snowflake: clustering keys. Spark: <code>partitionBy</code> and <code>sortWithinPartitions</code>. Check pruning with <code>EXPLAIN</code> or query profiles ("partitions scanned").</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Partitioning by a high-cardinality column</b> such as user_id.</li><li><b>Filters that hide the partition column</b> in a function, so pruning cannot happen.</li><li><b>Many tiny files</b> from streaming or over-partitioning.</li><li><b>Clustering by columns nobody filters on.</b></li><li><b>Never checking</b> how many partitions a query scans.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Partition by a low-to-medium cardinality column used in most filters, usually date.</li><li>Cluster within partitions by common filter or join columns.</li><li>Keep files between about 128 MB and 1 GB; compact regularly.</li><li>Write filters directly on partition columns.</li><li>Check scanned bytes in query plans.</li></ol>`
    }
  ],
  recap: [
    "Reading less is the main way to make big queries fast.",
    "Partition pruning skips whole partitions by name.",
    "Min/max statistics skip files, when data is clustered.",
    "Too many partitions create small files.",
    "Check plans for partitions and bytes scanned."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "pruning-scan",
      title: "Bytes scanned",
      instructions: "<p>A table holds 365 daily partitions of 4 GB each. A query filters on the last 7 days, and clustering lets it skip 90% of files in those days. About how many GB does it read?</p>",
      unit: "GB",
      answer: 2.8,
      range: [2.7, 2.9],
      steps: "7 × 4 GB = 28 GB after partition pruning; 10% of that = 2.8 GB.",
      hint: "Prune partitions first, then files."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "pruning-key",
      title: "Choose a partition column",
      instructions: "<p>Almost every query on a 5-year events table filters by date range, and many also filter by country (60 values) and user_id (40 million values). How do you lay it out?</p>",
      options: [
        { text: "Partition by user_id", why: "40 million partitions: a small-files disaster." },
        { text: "Partition by date; cluster by country and user_id", why: "Correct. Date prunes most; clustering handles the rest." },
        { text: "Partition by date, country and user_id", why: "Far too many partitions." }
      ],
      answer: 1,
      hint: "Low cardinality for partitions, the rest for clustering."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "pruning-prunes",
      title: "Will it prune?",
      instructions: "<p>The table is partitioned by <code>event_date</code>. Which filters let the engine skip partitions?</p>",
      buckets: ["Prunes partitions", "Scans every partition"],
      items: [
        { text: "WHERE event_date >= '2026-12-01'", bucket: "Prunes partitions", why: "A direct filter on the partition column." },
        { text: "WHERE CAST(event_date AS TEXT) LIKE '2026-12%'", bucket: "Scans every partition", why: "The function hides the column from many engines." },
        { text: "WHERE customer_id = 42", bucket: "Scans every partition", why: "Not the partition column (file stats might still help)." },
        { text: "WHERE event_date BETWEEN '2026-12-01' AND '2026-12-07'", bucket: "Prunes partitions", why: "A range on the partition column." }
      ],
      hint: "Is the partition column filtered directly?"
    }
  ],
  quiz: [
    { q: "What is partition pruning?", options: ["Skipping partitions that cannot match a filter", "Deleting old partitions", "Compressing data"], answer: 0, explain: "Skip by name." },
    { q: "When do min/max statistics help most?", options: ["When data is clustered by the filtered column", "When data is random", "Never"], answer: 0, explain: "Narrow ranges per file." },
    { q: "What causes the small-files problem?", options: ["Too many partitions or tiny writes", "Too few rows", "Compression"], answer: 0, explain: "Overhead per file." },
    { q: "What does Z-ordering do?", options: ["Sorts alphabetically only", "Clusters data by several columns at once", "Encrypts data"], answer: 1, explain: "Interleaves columns." },
    { q: "A good partition column is:", options: ["Unique per row", "Used in most filters, with moderate cardinality", "Never filtered"], answer: 1, explain: "Usually a date." },
    { q: "Where can you see whether pruning happened?", options: ["The file name", "Nowhere", "The query plan or profile"], answer: 2, explain: "Partitions and bytes scanned." }
  ],
  project: {
    id: "pruning-project",
    title: "Speed up the events table",
    kind: "decision",
    instructions: "<p>An events table of 80 TB is partitioned by <code>event_hour</code> and has 2 million files averaging 40 MB. Most queries filter by date range and by tenant_id (5,000 tenants). Queries are slow and costly. Redesign it.</p>",
    prompts: [
      { label: "New partitioning and clustering.", rows: 3 },
      { label: "How to migrate and keep it healthy.", rows: 4 }
    ],
    checklist: ["Partition by day, not hour.", "Cluster by tenant_id.", "Compact to large files.", "Migrate without downtime.", "Monitor file sizes and bytes scanned."],
    model: "<p>Repartition by day (Iceberg hidden partitioning on days(event_ts)) and cluster by tenant_id within each day, targeting 512 MB files: about 160,000 files instead of 2 million. Migrate by writing a new table with CTAS per month, validating counts, then switching readers through a view; or use Iceberg partition evolution so new data uses the new layout while old partitions are rewritten in the background. Schedule daily compaction of the latest partitions and alert when average file size drops below 128 MB.</p>",
    hint: "Fewer, larger, better-sorted files.",
    stretch: ["How would you prove the change cut cost?"]
  }
});
