// Data Engineering · Chapter 12 · OLTP, OLAP, HTAP and caches
window.LESSONS.push({
  id: "oltpolap",
  title: "OLTP, OLAP, HTAP and caches",
  summary: "Why transactional and analytical workloads want different engines (row vs column storage), how to connect them with ETL or CDC, what HTAP databases combine, and where caches fit.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Every Monday at 9:00 the finance team runs a two-year revenue report on the production database. Checkout latency jumps from 20 ms to 2 seconds and carts are abandoned. Moving reports to a warehouse fixed that, but the new fraud dashboard reads data loaded at 2:00 a.m. and misses today's attacks. Transactional and analytical work pull databases in opposite directions.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>OLTP</b> (online transaction processing): many small reads and writes touching a few rows each, high concurrency, strict consistency. Engines store data <b>row by row</b> with B-tree indexes: PostgreSQL, MySQL, SQL Server, Oracle.</li><li><b>OLAP</b> (online analytical processing): few large queries scanning millions of rows but few columns. Engines store data <b>column by column</b>, compressed, and process it in vectorised batches: Snowflake, BigQuery, Redshift, Databricks SQL, ClickHouse, DuckDB.</li><li><b>HTAP</b> (hybrid transactional/analytical processing): one system keeping row storage for transactions and columnar copies for analytics, synced from the log: TiDB (TiFlash), SingleStore, AlloyDB columnar engine, Oracle In-Memory, SQL Server columnstore indexes.</li></ul><p>The common pattern is OLTP for the application, connected to OLAP by batch ETL (hours) or CDC streaming (seconds to minutes).</p><p>In the diorama, serve four workloads with different architectures.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Why columns win scans: a query summing one amount column over 500 million rows reads only that column (one fortieth of the data in a 40-column table), compressed well because values in one column are similar, and processed with SIMD instructions. Why rows win transactions: inserting or reading one order touches one place on disk instead of forty column files, and indexes find it in a few page reads.</p><p><b>Caches</b> sit in front of either: an application cache (Redis, Valkey, Memcached) holds hot results to cut latency and database load. Patterns: <b>cache-aside</b> (read from cache, on miss load from the database and store), <b>write-through</b> (write both), and TTL-based expiry. The hard part is invalidation: stale prices or stock levels. Databases also have their own caches (buffer pools, chapter 13), and warehouses cache query results.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>OLTP only: checkout and lookups fine; the report and dashboard slow down checkout (2 of 4).</li><li>Warehouse only: fast reports, but 2,000 single-row inserts a second and point lookups struggle (2 of 4).</li><li>OLTP + nightly ETL: 3 of 4, dashboard a day old.</li><li>OLTP + CDC to a warehouse: 4 of 4, about a minute behind, 2 systems.</li><li>HTAP: 4 of 4, seconds behind, 1 system.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A typical OLAP query: revenue per day with a running total.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>OLTP: PostgreSQL, MySQL, SQL Server, Oracle, Aurora, Cloud SQL. OLAP: Snowflake, BigQuery, Redshift, Databricks, ClickHouse, Druid, Pinot, DuckDB. HTAP: TiDB, SingleStore, AlloyDB, Oracle Database In-Memory, SQL Server with columnstore indexes. CDC: Debezium, Fivetran, AWS DMS, Datastream. Caches: Redis, Valkey, Memcached, ElastiCache, Memorystore.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Heavy analytics on the production OLTP database.</b></li><li><b>Using a warehouse as an application backend</b> for single-row writes.</li><li><b>Nightly batches</b> for decisions that need minutes.</li><li><b>Caching without an invalidation plan.</b></li><li><b>Assuming HTAP removes all contention</b> at any scale.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Separate OLTP and OLAP workloads.</li><li>Feed analytics by CDC where freshness matters.</li><li>Consider HTAP when one system and fresh analytics outweigh specialisation.</li><li>Cache hot, read-heavy data with clear TTLs and invalidation.</li><li>Measure freshness and contention, not just query speed.</li></ol>`
    }
  ],
  recap: [
    "OLTP: small, concurrent row operations; row storage.",
    "OLAP: big scans of few columns; columnar storage.",
    "ETL or CDC connects them; CDC gives minutes of freshness.",
    "HTAP keeps row and column copies in one system.",
    "Caches cut latency but need invalidation."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "oltpolap-cols",
      title: "Columns read",
      instructions: "<p>A 50-column, 1 TB table (columns of similar size). A report reads 3 columns. How many GB does a column store read, before compression?</p>",
      unit: "GB",
      answer: 60,
      range: [60, 60],
      steps: "3 ÷ 50 × 1,000 GB = 60 GB. A row store reads all 1,000 GB.",
      hint: "Fraction of columns × size."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "oltpolap-kind",
      title: "OLTP or OLAP?",
      instructions: "<p>Classify each query.</p>",
      buckets: ["OLTP", "OLAP"],
      items: [
        { text: "Insert a new order and its lines", bucket: "OLTP", why: "Small transactional write." },
        { text: "Average basket size by country for 3 years", bucket: "OLAP", why: "Big scan and aggregate." },
        { text: "Update one customer's address", bucket: "OLTP", why: "One row." },
        { text: "Monthly cohort retention", bucket: "OLAP", why: "Analytics over history." }
      ],
      hint: "A few rows or millions?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "oltpolap-cache",
      title: "Product page load",
      instructions: "<p>Product pages are read 30,000 times a second; products change a few times a day. The database is at 85% CPU. What helps most?</p>",
      options: [
        { text: "Move products to the warehouse", why: "Warehouses are not built for 30,000 point reads a second." },
        { text: "Add more columns to the products table", why: "Unrelated." },
        { text: "Cache-aside product data in Redis with a TTL, invalidated when a product changes", why: "Correct. Most reads never reach the database." }
      ],
      answer: 2,
      hint: "Read-heavy, rarely changing."
    }
  ],
  quiz: [
    { q: "OLTP workloads are mostly:", options: ["Large scans", "Small, concurrent reads and writes", "Backups"], answer: 1, explain: "Transactions." },
    { q: "Why do column stores suit analytics?", options: ["They lock less", "They read only needed columns, compressed", "They have no indexes"], answer: 1, explain: "Less I/O." },
    { q: "What does HTAP combine?", options: ["Two clouds", "Graphs and documents", "Transactional and analytical processing"], answer: 2, explain: "Row and column copies." },
    { q: "CDC to a warehouse gives freshness of about:", options: ["A day", "A week", "Seconds to minutes"], answer: 2, explain: "Streaming changes." },
    { q: "Cache-aside means:", options: ["Write only to cache", "Never expire", "Read cache, load from DB on miss and store"], answer: 2, explain: "Most common pattern." },
    { q: "The hard part of caching is:", options: ["Reading", "Invalidation", "Installing Redis"], answer: 1, explain: "Stale data." }
  ],
  project: {
    id: "oltpolap-project",
    title: "Separate workloads for a ticketing site",
    kind: "decision",
    instructions: "<p>A concert ticketing site runs everything on one MySQL database. On sale days, 100,000 users hit event pages, seat selection must be exact, organisers watch live sales dashboards, and finance runs yearly reports. Redesign the data architecture.</p>",
    prompts: [
      { label: "Where each workload runs, and why.", rows: 4 },
      { label: "Data flows, freshness and cache invalidation.", rows: 4 }
    ],
    checklist: ["Seat holds and purchases in OLTP with transactions.", "Event pages cached.", "Live dashboards fed by CDC.", "Finance on the warehouse.", "Invalidation for availability counts."],
    model: "<p>Seat selection and orders stay in MySQL (row locks or atomic conditional updates). Event pages (description, venue, prices) are cached in Redis/CDN with TTLs and purged on edit; availability counts cached for a few seconds with a short TTL, never used to sell. Binlog CDC (Debezium) streams orders to Kafka → a real-time OLAP store (ClickHouse/Pinot) for organiser dashboards within seconds, and → the warehouse for finance. Reports never touch MySQL.</p>",
    hint: "Exactness for seats, speed for pages, freshness for dashboards.",
    stretch: ["How would HTAP change this design?"]
  }
});
