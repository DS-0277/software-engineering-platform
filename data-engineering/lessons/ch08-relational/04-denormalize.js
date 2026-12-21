// Data Engineering · Chapter 8 · When to denormalize
window.LESSONS.push({
  id: "denormalize",
  title: "When to denormalize",
  summary: "Trading write complexity for read speed: stored counters and summaries, materialized views, caches, JSON columns, and keeping copies correct.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A product page counts reviews with <code>COUNT(*)</code> over a two-million-row table on every view. It is correct and slow. The team adds a <code>review_count</code> column and the page becomes fast. A month later, a support agent notices counts that do not match the reviews shown: a bulk import adds reviews without touching the counter.</p>`
    },
    {
      heading: "How it works",
      html: `<p><b>Denormalization</b> stores derived or repeated data on purpose, to make frequent reads cheap. Common forms:</p><ul><li><b>Counters and summaries</b> on a parent row (review_count, order_total, last_login_at).</li><li><b>Copied attributes</b> to avoid a join (customer_name on orders, for a list screen).</li><li><b>Materialized views</b>: a stored query result, refreshed on a schedule or incrementally.</li><li><b>Read models</b> built for one screen or API, often in another store (a search index, a cache, a document).</li><li><b>JSON columns</b> holding a nested structure that is always read together.</li></ul><p>Each copy needs an answer to: <b>who updates it, and how stale may it be?</b> Options: the same transaction as the write (app code or a <b>trigger</b>), an asynchronous job, or a scheduled refresh.</p><p>In the diorama, choose how the page gets its count, then add a bulk import.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Triggers keep a copy correct for every write path, inside the same transaction, but add work to every write and can create lock contention on hot rows (thousands of reviews per second on one product all updating one counter row). High-volume counters are sometimes sharded into several rows and summed on read.</p><p>Materialized views trade freshness for speed. PostgreSQL's <code>REFRESH MATERIALIZED VIEW CONCURRENTLY</code> recomputes the whole view without blocking readers; some engines (Oracle, Snowflake dynamic tables, BigQuery materialized views, Materialize, RisingWave) maintain views incrementally.</p><p>Event-driven designs (CDC into a read model, CQRS) move denormalization out of the database: the source of truth stays normalized, and derived views are rebuilt from the change stream, so a bug can be fixed by replaying.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>COUNT(*) on every view: always right, 120 ms, over the 50 ms target.</li><li>review_count updated by the app: 2 ms, right until the bulk import; then 2 views are wrong.</li><li>review_count updated by a trigger: 2 ms and right for every write path.</li><li>Materialized view refreshed every 5 minutes: 3 ms, but the views at 1:00 and 3:00 show stale counts.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Compute what a summary table would store: paid orders and paid cents per customer. Recomputing it like this is also how you check a stored copy.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>PostgreSQL triggers and materialized views; MySQL triggers; <b>Redis</b> for cached counts; <b>Elasticsearch/OpenSearch</b> as a denormalized search model; <b>Debezium</b> CDC to build read models; Snowflake dynamic tables and BigQuery materialized views; dbt incremental models for analytical summaries.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Denormalizing before measuring</b>: an index might have been enough.</li><li><b>Copies updated only by app code</b>, missed by imports and scripts.</li><li><b>No reconciliation</b> job to detect drift.</li><li><b>Hot counter rows</b> locking under heavy writes.</li><li><b>Unclear freshness</b>: users assume numbers are live.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Measure first; try indexes and better queries.</li><li>Keep the normalized data as the source of truth.</li><li>Maintain copies in the database (triggers, materialized views) or from CDC, not scattered app code.</li><li>Reconcile copies against the source regularly.</li><li>Document how stale each copy may be.</li></ol>`
    }
  ],
  recap: [
    "Denormalization stores derived data to speed up reads.",
    "Every copy needs an owner and a freshness rule.",
    "Triggers cover every write path; app code may not.",
    "Materialized views are fast but stale between refreshes.",
    "Reconcile copies against the source of truth."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "denormalize-saving",
      title: "Time saved",
      instructions: "<p>A page is viewed 3 million times a day. Counting live costs 120 ms of database time; reading a stored counter costs 2 ms. How many hours of database time a day does the counter save?</p>",
      unit: "hours",
      answer: 98.3,
      range: [97, 100],
      steps: "118 ms × 3,000,000 = 354,000 s ÷ 3,600 ≈ 98.3 hours of database time a day.",
      hint: "Saving per view × views."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "denormalize-how",
      title: "How should the copy be maintained?",
      instructions: "<p>Pick a maintenance method.</p>",
      buckets: ["Trigger in the same transaction", "Scheduled refresh", "From a change stream (CDC)"],
      items: [
        { text: "An account balance that must always match its transactions", bucket: "Trigger in the same transaction", why: "Must never be wrong." },
        { text: "A daily sales summary for managers", bucket: "Scheduled refresh", why: "Daily freshness is fine." },
        { text: "A search index of products in Elasticsearch", bucket: "From a change stream (CDC)", why: "Another system, near real time." },
        { text: "Top-10 products this week on the homepage", bucket: "Scheduled refresh", why: "Minutes of staleness are fine." }
      ],
      hint: "How fresh, and where does the copy live?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "denormalize-first",
      title: "Before you denormalize",
      instructions: "<p>An order history page is slow. EXPLAIN shows a sequential scan of orders filtered by customer_id. What first?</p>",
      options: [
        { text: "Add an index on orders(customer_id)", why: "Correct. A missing index is not a reason to copy data." },
        { text: "Copy all orders into a JSON column on customers", why: "Complex and unnecessary." },
        { text: "Add a cache in front of the page", why: "Hides the problem." }
      ],
      answer: 0,
      hint: "What does the plan say?"
    }
  ],
  quiz: [
    { q: "What is denormalization?", options: ["Storing derived or repeated data on purpose for faster reads", "Deleting tables", "Encrypting data"], answer: 0, explain: "A trade-off." },
    { q: "Why maintain a counter with a trigger rather than app code?", options: ["Triggers are free", "Every write path updates it, including imports", "Apps cannot write"], answer: 1, explain: "No bypass." },
    { q: "A materialized view refreshed hourly can be:", options: ["Always live", "Never stale", "Up to an hour stale"], answer: 2, explain: "Between refreshes." },
    { q: "What should you try before denormalizing?", options: ["Indexes and better queries", "A new database", "Nothing"], answer: 0, explain: "Measure first." },
    { q: "What is a reconciliation job?", options: ["A check that copies still match the source", "A backup", "A migration"], answer: 0, explain: "Detects drift." },
    { q: "A risk of one hot counter row is:", options: ["Too much disk", "Lock contention under heavy writes", "No risk"], answer: 1, explain: "Every write waits for it." }
  ],
  project: {
    id: "denormalize-project",
    title: "Speed up a social feed",
    kind: "decision",
    instructions: "<p>A feed shows posts with author name, like count and comment count. Normalized queries take 400 ms. Likes arrive at 5,000 per second at peak, mostly on a few viral posts. Design the denormalization.</p>",
    prompts: [
      { label: "What you copy or precompute, and where.", rows: 4 },
      { label: "How each copy stays correct, and how stale it may be.", rows: 4 }
    ],
    checklist: ["Counts precomputed.", "Hot posts handled without one locked row.", "Author name handled (join or copy with updates).", "Freshness stated per field.", "A reconciliation job."],
    model: "<p>Keep posts, likes and comments normalized. Like counts: increment sharded counters (for example 16 rows per post, summed on read, or Redis INCR) and flush to posts.like_count every few seconds; seconds of staleness are fine. Comment counts: trigger on insert/delete (low volume). Author name: join on read with an index (it changes rarely) or copy into a feed read model rebuilt from CDC when a name changes. A nightly job recomputes counts from likes and fixes drift.</p>",
    hint: "Different fields can have different freshness.",
    stretch: ["What would you show if the counter store is down?"]
  }
});
