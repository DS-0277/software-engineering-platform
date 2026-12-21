// Data Engineering · Chapter 10 · CTEs and window functions
window.LESSONS.push({
  id: "windowfn",
  title: "CTEs and window functions",
  summary: "Readable multi-step SQL with CTEs, and window functions for ranking, deduplication, running totals, gaps and comparisons with previous rows.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A pipeline keeps the latest status per order with <code>ROW_NUMBER() … = 1</code>. Most days it is fine. Some days an order flips between "paid" and "refunded" from one run to the next, because two events share the same timestamp and the database is free to pick either. Window functions are the most useful tool in analytical SQL, and their ordering rules are where the subtle bugs live.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A <b>CTE</b> (<code>WITH name AS (…)</code>) names a step of a query, so complex logic reads top to bottom like a pipeline.</p><p>A <b>window function</b> computes a value for each row from a set of related rows, without collapsing them like GROUP BY:</p><pre>fn(...) OVER (PARTITION BY key ORDER BY col ROWS BETWEEN … )</pre><ul><li><b>PARTITION BY</b> splits rows into independent groups.</li><li><b>ORDER BY</b> orders rows inside each partition.</li><li>A <b>frame</b> (ROWS/RANGE BETWEEN) limits which rows an aggregate sees.</li></ul><p>Families: ranking (<code>ROW_NUMBER</code>, <code>RANK</code>, <code>DENSE_RANK</code>, <code>NTILE</code>), offsets (<code>LAG</code>, <code>LEAD</code>, <code>FIRST_VALUE</code>), and aggregates (<code>SUM</code>, <code>AVG</code>, <code>COUNT</code> over a window).</p><p>In the diorama, keep the latest event per order and break the tie.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p><code>ROW_NUMBER</code> gives tied rows different numbers in an undefined order; <code>RANK</code> gives ties the same number and skips the next (1, 1, 3); <code>DENSE_RANK</code> does not skip (1, 1, 2). For deduplication, use ROW_NUMBER with an ORDER BY that is <b>unique</b>, adding a tie-breaker column such as an event id or ingestion sequence.</p><p>Default frames surprise people: with ORDER BY, an aggregate's default frame is <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>, so rows with equal ORDER BY values are summed together. For row-by-row running totals, say <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>.</p><p>Window functions run after WHERE and GROUP BY, so you cannot filter on them directly; wrap them in a CTE, or use <code>QUALIFY</code> where supported (Snowflake, BigQuery, Databricks, DuckDB). Each distinct window definition may need its own sort, which is costly on big tables.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>No PARTITION BY: one row in total, the latest event in the table.</li><li>PARTITION BY order_id, ROW_NUMBER, ORDER BY ts: 4 rows, but order 102's 09:10 tie is broken arbitrarily.</li><li>RANK instead: 5 rows, order 102 twice.</li><li>Add <code>event_id DESC</code> as a tie-breaker: 4 rows, always "refunded" for 102.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Compute a running total of paid cents per customer in day order.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>All major engines support window functions (PostgreSQL, MySQL 8, SQLite 3.25+, SQL Server, Oracle, every warehouse). <code>QUALIFY</code> in Snowflake, BigQuery, Databricks, DuckDB and Teradata. dbt-utils offers <code>deduplicate</code>. Spark's DataFrame API has <code>Window.partitionBy(...).orderBy(...)</code>.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Non-unique ORDER BY</b> in ROW_NUMBER deduplication.</li><li><b>Forgetting PARTITION BY.</b></li><li><b>Default RANGE frames</b> lumping equal values together.</li><li><b>Filtering on a window function</b> in WHERE.</li><li><b>Self-joins</b> where LAG or LEAD would do.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Name steps with CTEs.</li><li>Make ORDER BY unique with a tie-breaker.</li><li>State frames explicitly for running aggregates.</li><li>Use QUALIFY or a CTE to filter on window results.</li><li>Reuse one window definition where possible.</li></ol>`
    }
  ],
  recap: [
    "CTEs name the steps of a query.",
    "Window functions compute per row without collapsing rows.",
    "ROW_NUMBER needs a unique ORDER BY to be deterministic.",
    "RANK keeps ties; DENSE_RANK does not skip numbers.",
    "Say ROWS frames explicitly for running totals."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "windowfn-rank",
      title: "RANK numbering",
      instructions: "<p>Scores 90, 85, 85, 85, 70 are ranked with RANK() in descending order. What rank does 70 get?</p>",
      unit: "rank",
      answer: 5,
      range: [5, 5],
      steps: "90 → 1; three 85s → 2; RANK skips to 2 + 3 = 5 for 70. DENSE_RANK would give 3.",
      hint: "RANK skips numbers after ties."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "windowfn-which",
      title: "Which window function?",
      instructions: "<p>Pick the function for each task.</p>",
      buckets: ["ROW_NUMBER", "LAG", "SUM OVER"],
      items: [
        { text: "Keep one row per customer, the latest", bucket: "ROW_NUMBER", why: "Number and keep 1." },
        { text: "Days since the customer's previous order", bucket: "LAG", why: "Previous row's date." },
        { text: "Cumulative revenue by day", bucket: "SUM OVER", why: "Running total." },
        { text: "Change in price from the last update", bucket: "LAG", why: "Previous value." }
      ],
      hint: "Pick, compare with previous, or accumulate?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "windowfn-filter",
      title: "Filtering on a window",
      instructions: "<p><code>SELECT *, ROW_NUMBER() OVER (…) AS rn FROM t WHERE rn = 1</code> fails. Why?</p>",
      options: [
        { text: "WHERE runs before window functions are computed; filter in an outer query or with QUALIFY", why: "Correct." },
        { text: "ROW_NUMBER is not allowed in SELECT", why: "It is." },
        { text: "rn must be quoted", why: "Quoting does not change the order of evaluation." }
      ],
      answer: 0,
      hint: "When is WHERE evaluated?"
    }
  ],
  quiz: [
    { q: "How does a window function differ from GROUP BY?", options: ["It keeps every row", "It deletes rows", "It sorts the table"], answer: 0, explain: "Values per row." },
    { q: "Why add a tie-breaker to ROW_NUMBER's ORDER BY?", options: ["To speed it up", "It is required syntax", "To make the result deterministic"], answer: 2, explain: "Ties are broken arbitrarily otherwise." },
    { q: "LAG(col) returns:", options: ["The value from the previous row in the window", "The next row", "The first row"], answer: 0, explain: "LEAD is next." },
    { q: "What does PARTITION BY do?", options: ["Creates table partitions", "Splits rows into independent windows", "Sorts output"], answer: 1, explain: "Like GROUP BY, but rows remain." },
    { q: "What is QUALIFY?", options: ["A data type", "A join", "A clause that filters on window results"], answer: 2, explain: "Snowflake, BigQuery, DuckDB…" },
    { q: "DENSE_RANK of 10, 10, 8 descending gives:", options: ["1, 1, 2", "1, 1, 3", "1, 2, 3"], answer: 0, explain: "No gaps." }
  ],
  project: {
    id: "windowfn-project",
    title: "Sessionize clickstream",
    kind: "decision",
    instructions: "<p>Clicks have user_id and ts. A session ends after 30 minutes without a click. Write the approach (in words or SQL) to assign a session number to each click and compute session length.</p>",
    prompts: [
      { label: "Steps with window functions.", rows: 5 },
      { label: "Edge cases and determinism.", rows: 3 }
    ],
    checklist: ["LAG to find the gap to the previous click.", "A flag when the gap exceeds 30 minutes.", "A running SUM of flags as session number.", "MIN and MAX ts per session for length.", "Ties on ts handled."],
    model: "<p>CTE 1: gap = ts − LAG(ts) OVER (PARTITION BY user_id ORDER BY ts, click_id). CTE 2: new_session = CASE WHEN gap IS NULL OR gap > 30 minutes THEN 1 ELSE 0 END. CTE 3: session_no = SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts, click_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). Final: GROUP BY user_id, session_no with MIN(ts), MAX(ts), COUNT(*). click_id breaks timestamp ties.</p>",
    hint: "Gaps → flags → running sum.",
    stretch: ["How would you do this incrementally each hour?"]
  }
});
