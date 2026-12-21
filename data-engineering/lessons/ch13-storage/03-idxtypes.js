// Data Engineering · Chapter 13 · Hash, GIN, GiST, BRIN and bitmap indexes
window.LESSONS.push({
  id: "idxtypes",
  title: "Hash, GIN, GiST, BRIN and bitmap indexes",
  summary: "Index types beyond the B-tree: hash for equality, GIN for values inside documents and text, GiST for geometry and ranges, BRIN for huge naturally ordered tables, and bitmap indexes and scans for combining filters.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A team adds B-tree indexes everywhere. Searching JSON attributes still scans, "restaurants within 1 km" still scans, and the B-tree on a 2 TB log table's timestamp has grown to 400 GB. Different questions need different structures. Knowing the other index types turns these slow queries into lookups, sometimes with indexes a thousand times smaller.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>Hash</b>: stores a hash of each key. Equality only (<code>=</code>), compact for long keys, no ranges or sorting.</li><li><b>GIN</b> (generalised inverted index): one entry per element inside a value, pointing at the rows that contain it. Ideal for JSONB containment (<code>@&gt;</code>), arrays and full-text search.</li><li><b>GiST</b> (generalised search tree) and <b>SP-GiST</b>: balanced trees of bounding boxes or ranges. Geometry (PostGIS), ranges and exclusion constraints (no overlapping bookings), nearest-neighbour search.</li><li><b>BRIN</b> (block range index): the min and max of a column for each range of pages. Tiny, and very effective when the column follows the physical order (timestamps in an append-only table).</li><li><b>Bitmap</b> indexes (Oracle, warehouses) store a bit per row per distinct value, ideal for low-cardinality columns combined with AND/OR. PostgreSQL builds bitmaps on the fly (<b>bitmap index scans</b>) to combine several indexes.</li></ul><p>In the diorama, choose the right index for five queries.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>GIN indexes are slower to update than B-trees, because one row adds many entries; PostgreSQL batches them in a pending list (<code>fastupdate</code>). BRIN summaries are lossy: matching block ranges are read and rows rechecked, so BRIN only helps when ranges are narrow, which requires physical correlation. Check <code>pg_stats.correlation</code>: close to 1 or −1 is good.</p><p>Columnar warehouses rarely use these structures. They rely on <b>zone maps</b> (min/max per micro-partition, the same idea as BRIN), clustering keys, and search optimisation services. Specialised indexes also include vector indexes (HNSW, IVF; chapter 12) and Bloom filters (lesson 4).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>JSONB containment: GIN.</li><li>Last hour of a 2 TB append-only log: BRIN, a few hundred KB instead of a 400 GB B-tree.</li><li>Within 1 km: GiST.</li><li>Equality on long tokens: hash (B-tree is fine too).</li><li>Words in articles: GIN on a tsvector.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Selectivity decides whether an index helps: count distinct values per column.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: <code>USING hash | gin | gist | spgist | brin</code>, plus extensions (pg_trgm GIN/GiST for LIKE and fuzzy matching, btree_gin, btree_gist, pgvector). MySQL: B-tree, full-text (inverted), spatial (R-tree) and hash in MEMORY tables. Oracle: bitmap indexes. Snowflake: search optimisation service; BigQuery: search indexes; ClickHouse: data-skipping indexes (minmax, set, bloom_filter).</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>B-trees on JSON or arrays</b> expecting element search.</li><li><b>BRIN on randomly ordered columns.</b></li><li><b>GIN on write-heavy columns</b> without measuring update cost.</li><li><b>Bitmap indexes on high-write OLTP tables</b> (Oracle locking issues).</li><li><b>LIKE '%x%'</b> without a trigram index.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Match the index type to the operator.</li><li>Use BRIN for huge, naturally ordered tables.</li><li>Use GIN for documents, arrays and text.</li><li>Use GiST for spatial data and ranges.</li><li>Measure size, build time and write cost.</li></ol>`
    }
  ],
  recap: [
    "Hash: equality only.",
    "GIN: elements inside documents, arrays and text.",
    "GiST: geometry, ranges, nearest neighbour.",
    "BRIN: min/max per block range; tiny for ordered data.",
    "Bitmaps combine filters on low-cardinality columns."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "idxtypes-brin",
      title: "BRIN size",
      instructions: "<p>A 2 TB table uses 8 KB pages. BRIN summarises each range of 128 pages with an entry of about 32 bytes. About how many MB is the BRIN index? (1 TB = 10^12 bytes.)</p>",
      unit: "MB",
      answer: 61,
      range: [60, 63],
      steps: "2×10^12 ÷ 8,192 ≈ 244 million pages ÷ 128 ≈ 1.9 million ranges × 32 bytes ≈ 61 MB.",
      hint: "Pages ÷ pages per range × entry size."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "idxtypes-pick",
      title: "Pick the index type",
      instructions: "<p>Match each case with an index type.</p>",
      buckets: ["GIN", "GiST", "BRIN"],
      items: [
        { text: "Array column tags @> '{urgent}'", bucket: "GIN", why: "Elements of an array." },
        { text: "No two room bookings may overlap (exclusion constraint)", bucket: "GiST", why: "Range overlap." },
        { text: "Sensor readings appended in time order, filter by time", bucket: "BRIN", why: "Physical correlation." },
        { text: "Fuzzy LIKE '%smith%' with pg_trgm", bucket: "GIN", why: "Trigram inverted index." }
      ],
      hint: "Inside values, space and ranges, or ordered blocks?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "idxtypes-brinfail",
      title: "BRIN that does not help",
      instructions: "<p>A BRIN index on <code>customer_id</code> of an orders table barely helps. Why?</p>",
      options: [
        { text: "customer_id values are scattered across pages, so every block range spans almost all ids", why: "Correct. BRIN needs correlation with physical order." },
        { text: "BRIN only works on text", why: "It works on many types." },
        { text: "The index needs VACUUM FULL daily", why: "Not the cause." }
      ],
      answer: 0,
      hint: "What does each block range's min/max look like?"
    }
  ],
  quiz: [
    { q: "Which index supports only equality?", options: ["Hash", "B-tree", "GiST"], answer: 0, explain: "No ranges." },
    { q: "GIN is best for:", options: ["Time ranges on ordered data", "Primary keys", "JSONB, arrays and full-text"], answer: 2, explain: "Inverted index." },
    { q: "BRIN stores:", options: ["Min and max per block range", "Every key", "Hashes"], answer: 0, explain: "Tiny, lossy." },
    { q: "Which index supports exclusion constraints on ranges?", options: ["Hash", "BRIN", "GiST"], answer: 2, explain: "Overlap checks." },
    { q: "Bitmap indexes suit:", options: ["Unique ids under heavy writes", "Geometry", "Low-cardinality columns combined with AND/OR"], answer: 2, explain: "Warehouses, Oracle." },
    { q: "Zone maps in warehouses are similar to:", options: ["BRIN", "Hash", "GIN"], answer: 0, explain: "Min/max per partition." }
  ],
  project: {
    id: "idxtypes-project",
    title: "Index a marketplace database",
    kind: "decision",
    instructions: "<p>Tables: listings (title, description, attributes JSONB, location, price, created_at; 50M rows), events (append-only, 5 TB, by time), bookings (room, during tstzrange). Queries: text search, attribute filters, near me, recent events, and no double bookings. Choose indexes.</p>",
    prompts: [
      { label: "Index per query, with type.", rows: 5 },
      { label: "Write cost and size considerations.", rows: 3 }
    ],
    checklist: ["GIN for text and JSONB.", "GiST for location.", "BRIN for events by time.", "GiST exclusion on bookings.", "Costs discussed."],
    model: "<p>listings: GIN on to_tsvector(title || description); GIN (jsonb_path_ops) on attributes for @>; GiST on location (geography); B-tree on (price) if range filters are common. events: BRIN on created_at (append-only, correlated), plus partitioning by month. bookings: EXCLUDE USING gist (room WITH =, during WITH &&) with btree_gist. GIN indexes slow listing updates; batch updates or accept it since listings change rarely.</p>",
    hint: "One operator, one index type.",
    stretch: ["Would you move text search to a search engine? When?"]
  }
});
