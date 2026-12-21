// Data Engineering · Chapter 13 · B-tree indexes and composite keys
window.LESSONS.push({
  id: "btree",
  title: "B-tree indexes and composite keys",
  summary: "How a B+tree finds a row in a handful of page reads, why fan-out keeps trees shallow, how composite indexes follow the leftmost-prefix rule, covering indexes, and what indexes cost.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A customer support screen looks up one order among 200 million. Without an index, the database reads every page of the table: tens of gigabytes for one row. With the right index, it reads four pages. With the wrong one, created on the wrong column order, it still reads everything. Indexes are the single biggest lever on database performance, and the B-tree is the one you will use most.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>B+tree</b> index keeps keys sorted in pages arranged as a tree:</p><ul><li>The <b>root</b> and <b>branch</b> pages hold separator keys that say which child to visit.</li><li>The <b>leaf</b> pages hold every key with a pointer to its row (or, in a clustered index, the row itself), and are linked to their neighbours.</li></ul><p>A lookup reads one page per level from root to leaf, then the table page. A range query finds the first key and walks sideways along the leaves. Because each page holds hundreds of keys (the <b>fan-out</b>), the tree is very shallow: with 300 keys per page, 3 levels hold 27 million keys and 4 levels 8 billion.</p><p>In the diorama, find orders with and without the index, and change the fan-out.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><b>Composite indexes</b> sort by the first column, then the second within it, like a phone book (surname, first name). They serve queries that filter on a <b>leftmost prefix</b>: an index on <code>(customer_id, created_at)</code> serves <code>customer_id = 42</code> and <code>customer_id = 42 AND created_at &gt; …</code>, but not <code>created_at &gt; …</code> alone. Put equality columns first, then the range or sort column.</p><p>A <b>covering index</b> contains every column a query needs (PostgreSQL <code>INCLUDE</code>, or simply extra key columns), so the table is never visited: an index-only scan. <b>Partial indexes</b> (<code>WHERE status = 'open'</code>) index only the rows that matter.</p><p>Costs: every insert, update of indexed columns and delete must also change each index; indexes take space and memory. When a query returns a large fraction of the table, a sequential scan is cheaper than following pointers to random pages, so the optimizer ignores the index (chapter 14).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No index: finding order 87 reads all 15 table pages and checks 120 rows.</li><li>Index with fan-out 4: 4 index levels plus 1 table page.</li><li>Fan-out 12: the tree has only 2 levels.</li><li>A range of ids 40–55 walks across linked leaves, then fetches the table pages.</li><li><code>amount &gt; 800</code> cannot use an index on order_id: full scan.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>A primary-key lookup: the textbook B-tree query.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL: B-tree is the default (<code>CREATE INDEX</code>), with <code>INCLUDE</code>, partial and expression indexes, <code>CREATE INDEX CONCURRENTLY</code>, and deduplication of repeated keys. MySQL InnoDB: the primary key is a clustered B+tree; secondary indexes store the primary key as their pointer. SQL Server: clustered and nonclustered indexes. Tools: <code>pg_stat_user_indexes</code> to find unused indexes, <code>EXPLAIN</code> to see whether one is used.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Wrong column order</b> in composite indexes.</li><li><b>Indexing every column</b> separately, slowing writes.</li><li><b>Functions on indexed columns</b> (chapter 10).</li><li><b>Unused or duplicate indexes</b> left in place.</li><li><b>Random UUIDv4 primary keys</b> on clustered indexes, scattering inserts across pages (prefer time-ordered UUIDv7 or bigint).</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Index for your most frequent and critical queries.</li><li>Order composite columns: equality first, then range or sort.</li><li>Use covering and partial indexes where they pay.</li><li>Drop unused indexes.</li><li>Check plans with EXPLAIN after adding an index.</li></ol>`
    }
  ],
  recap: [
    "A B+tree finds a key in one page read per level.",
    "High fan-out keeps trees 3–4 levels deep for billions of rows.",
    "Leaves are linked for range scans.",
    "Composite indexes follow the leftmost-prefix rule.",
    "Indexes speed reads and cost writes and space."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "btree-levels",
      title: "Tree depth",
      instructions: "<p>Each index page holds 400 keys. What is the smallest number of levels that can index 50 million rows?</p>",
      unit: "levels",
      answer: 3,
      range: [3, 3],
      steps: "400² = 160,000 (too few); 400³ = 64,000,000 ≥ 50 million. So 3 levels.",
      hint: "Fan-out to the power of levels."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "btree-prefix",
      title: "Can index (customer_id, created_at) help?",
      instructions: "<p>Which queries can use this composite index efficiently?</p>",
      buckets: ["Uses the index", "Cannot use it efficiently"],
      items: [
        { text: "WHERE customer_id = 42", bucket: "Uses the index", why: "Leftmost column." },
        { text: "WHERE customer_id = 42 AND created_at > '2026-12-01'", bucket: "Uses the index", why: "Prefix plus range." },
        { text: "WHERE created_at > '2026-12-01'", bucket: "Cannot use it efficiently", why: "Skips the leftmost column." },
        { text: "WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10", bucket: "Uses the index", why: "Already sorted within the customer." }
      ],
      hint: "Leftmost prefix."
    },
    {
      kind: "scenario",
      type: "choice",
      id: "btree-ignore",
      title: "Why is my index ignored?",
      instructions: "<p>An index on <code>status</code> exists, but <code>WHERE status = 'delivered'</code> uses a sequential scan. 90% of rows are delivered. Why?</p>",
      options: [
        { text: "Reading 90% of rows through the index means random page reads; a sequential scan is cheaper", why: "Correct. Low selectivity." },
        { text: "The index is corrupt", why: "Unlikely; this is expected." },
        { text: "Indexes never work on text", why: "They do." }
      ],
      answer: 0,
      hint: "What fraction of rows match?"
    }
  ],
  quiz: [
    { q: "Where are a B+tree's keys with row pointers stored?", options: ["In the leaf pages", "Only in the root", "In the WAL"], answer: 0, explain: "Branches hold separators." },
    { q: "Why are B-trees shallow?", options: ["They store few keys", "High fan-out per page", "They are hashed"], answer: 1, explain: "Hundreds of keys per page." },
    { q: "How does a range scan proceed?", options: ["Scan the root repeatedly", "Find the first key, then follow leaf links", "Hash each key"], answer: 1, explain: "Sideways on leaves." },
    { q: "Index (a, b) helps WHERE b = 5 alone?", options: ["Not efficiently", "Always", "Only on Sundays"], answer: 0, explain: "Leftmost prefix." },
    { q: "What is a covering index?", options: ["An index on every column", "One containing all columns a query needs", "A backup index"], answer: 1, explain: "Index-only scan." },
    { q: "A cost of indexes is:", options: ["Slower point reads", "Slower writes and more space", "Data loss"], answer: 1, explain: "Each index is maintained." }
  ],
  project: {
    id: "btree-project",
    title: "Index an orders table",
    kind: "decision",
    instructions: "<p>An orders table (300M rows) serves: a customer's orders newest first (most frequent); order by id; open orders for the warehouse (1% of rows); daily revenue reports over all orders. Writes: 2,000 a second. Design the indexes.</p>",
    prompts: [
      { label: "Indexes with column order and type.", rows: 4 },
      { label: "Which queries do not get an index, and why.", rows: 3 }
    ],
    checklist: ["Primary key on id.", "Composite (customer_id, created_at DESC).", "Partial index on open orders.", "Reports left to the warehouse or a scan.", "Write cost considered."],
    model: "<p>Primary key B-tree on id (bigint or UUIDv7). (customer_id, created_at DESC) INCLUDE (status, total) for the customer page as an index-only scan. Partial index ON (created_at) WHERE status = 'open' for the warehouse queue: small, since 1% of rows. Daily revenue reports scan most rows, so no index helps; run them in the warehouse via CDC. Three indexes keep write overhead moderate at 2,000 writes/s.</p>",
    hint: "Index for the frequent queries only.",
    stretch: ["When would a BRIN index on created_at make sense here?"]
  }
});
