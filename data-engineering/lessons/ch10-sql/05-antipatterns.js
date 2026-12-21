// Data Engineering · Chapter 10 · SQL anti-patterns
window.LESSONS.push({
  id: "antipatterns",
  title: "SQL anti-patterns",
  summary: "Recognise and fix the queries that are wrong or slow: NOT IN with NULLs, functions on indexed columns, SELECT *, implicit casts, OR-heavy filters, DISTINCT as a fix and more.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A report of yesterday's non-refunded orders returns nothing. Not wrong rows: no rows at all. It also scans the whole orders table and ships thirty columns nobody displays. Each problem is a well-known SQL anti-pattern, and each has a simple fix once you can spot it.</p>`
    },
    {
      heading: "How it works",
      html: `<p>Correctness anti-patterns:</p><ul><li><b>NOT IN with a subquery that can return NULL</b>: <code>x NOT IN (1, NULL)</code> is never true, so the result is empty. Use <code>NOT EXISTS</code>.</li><li><b>DISTINCT to hide duplicates</b> from a bad join.</li><li><b>Comparing with NULL</b> using <code>= NULL</code> instead of <code>IS NULL</code>.</li><li><b>Integer division</b>: <code>1 / 2 = 0</code> in many engines.</li><li><b>BETWEEN on timestamps</b> including the next day's midnight; use half-open ranges.</li></ul><p>Performance anti-patterns:</p><ul><li><b>Functions on indexed or partition columns</b> (<code>DATE(created_at) = …</code>) prevent index use and pruning: compare the raw column with a range.</li><li><b>SELECT *</b> reads and ships every column, and breaks when columns change.</li><li><b>Implicit casts</b> (comparing a text column to a number) also disable indexes.</li><li><b>Leading wildcards</b> (<code>LIKE '%abc'</code>) cannot use B-tree indexes.</li><li><b>Correlated subqueries</b> run per row where a join or window would do.</li></ul><p>In the diorama, fix the report one anti-pattern at a time.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>A predicate is <b>sargable</b> (search-argument-able) when the engine can turn it into an index range or partition filter: the bare column compared with constants. <code>created_at &gt;= '2026-12-19' AND created_at &lt; '2026-12-20'</code> is sargable; <code>DATE(created_at) = '2026-12-19'</code> usually is not (unless an expression index exists).</p><p><code>NOT IN</code> is defined as <code>x &lt;&gt; a AND x &lt;&gt; b AND …</code>; one NULL makes the whole expression unknown. <code>NOT EXISTS</code> asks "is there a matching row?", which NULLs cannot spoil, and it plans as an efficient anti-join.</p><p>Other habits that cause trouble: <code>ORDER BY</code> in subqueries (ignored), <code>LIMIT</code> without ORDER BY (arbitrary rows), and huge <code>IN</code> lists built by applications (use a temporary table or array parameter).</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>Original: 0 rows (NOT IN and the NULL refund), 1,000 pages (DATE() on the indexed column).</li><li>NOT EXISTS: 4 rows, still 1,000 pages, 8 KB sent.</li><li>Plus a half-open range: 12 pages via the index.</li><li>Plus 3 columns instead of *: 0.4 KB sent.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Find customers with no orders using NOT EXISTS.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Linters catch many anti-patterns: <b>SQLFluff</b> (with dbt templating), <b>sqlfmt</b> for formatting, and warehouse advisors (Snowflake query insights, BigQuery recommendations). <code>EXPLAIN</code> shows whether an index or pruning was used. PostgreSQL supports expression indexes such as <code>CREATE INDEX ON orders ((created_at::date))</code> when a function is unavoidable.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>NOT IN</b> over nullable columns.</li><li><b>Wrapping columns in functions</b> in WHERE and JOIN.</li><li><b>SELECT *</b> in production models.</li><li><b>DISTINCT</b> instead of fixing a join.</li><li><b>LIMIT without ORDER BY</b> in tests and samples.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Use NOT EXISTS for anti-joins.</li><li>Keep filters sargable: bare columns, half-open ranges.</li><li>Select only needed columns.</li><li>Check plans for scans and pruning.</li><li>Run a linter in CI.</li></ol>`
    }
  ],
  recap: [
    "NOT IN with a NULL returns nothing; use NOT EXISTS.",
    "Functions on columns block indexes and pruning.",
    "SELECT * wastes I/O and breaks on schema changes.",
    "Half-open ranges avoid boundary bugs.",
    "Linters and EXPLAIN catch anti-patterns early."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "antipatterns-io",
      title: "Cost of SELECT *",
      instructions: "<p>A columnar table has 40 columns of similar size, 2 TB in total. A query needs 4 columns. About how many GB does <code>SELECT *</code> read beyond what is needed?</p>",
      unit: "GB",
      answer: 1800,
      range: [1790, 1810],
      steps: "4 of 40 columns = 10% = 200 GB needed. 2,000 − 200 = 1,800 GB wasted.",
      hint: "Columnar engines read only chosen columns."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "antipatterns-sarg",
      title: "Sargable or not?",
      instructions: "<p>With an index on <code>created_at</code> and one on <code>email</code>, which filters can use an index?</p>",
      buckets: ["Can use the index", "Cannot use the index"],
      items: [
        { text: "created_at >= '2026-12-01' AND created_at < '2026-12-02'", bucket: "Can use the index", why: "Bare column range." },
        { text: "EXTRACT(MONTH FROM created_at) = 12", bucket: "Cannot use the index", why: "Function on the column." },
        { text: "email = 'ana@example.com'", bucket: "Can use the index", why: "Equality on the column." },
        { text: "LOWER(email) = 'ana@example.com'", bucket: "Cannot use the index", why: "Needs an expression index." },
        { text: "email LIKE '%@example.com'", bucket: "Cannot use the index", why: "Leading wildcard." }
      ],
      hint: "Is the column bare?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "antipatterns-between",
      title: "Boundary bug",
      instructions: "<p><code>WHERE ts BETWEEN '2026-12-01' AND '2026-12-02'</code> is meant to select December 1st. What is wrong?</p>",
      options: [
        { text: "Nothing", why: "Midnight rows of the next day are included." },
        { text: "It includes rows at exactly midnight on December 2nd; use ts >= '2026-12-01' AND ts < '2026-12-02'", why: "Correct. BETWEEN is inclusive on both ends." },
        { text: "BETWEEN cannot be used with timestamps", why: "It can; it is just inclusive." }
      ],
      answer: 1,
      hint: "Is the upper bound included?"
    }
  ],
  quiz: [
    { q: "x NOT IN (SELECT y …) where y contains a NULL returns:", options: ["All rows", "An error", "No rows"], answer: 2, explain: "Unknown is never true." },
    { q: "What is a sargable predicate?", options: ["A slow predicate", "One the engine can use for an index or pruning", "A JSON filter"], answer: 1, explain: "Bare column vs constants." },
    { q: "Why avoid SELECT * in models?", options: ["Extra I/O and breakage when columns change", "It is invalid SQL", "It locks tables"], answer: 0, explain: "Be explicit." },
    { q: "LIMIT without ORDER BY returns:", options: ["Arbitrary rows", "The first inserted rows", "Sorted rows"], answer: 0, explain: "No guarantee." },
    { q: "How to safely select one day of timestamps?", options: ["BETWEEN day AND next day", "DATE(ts) = day always", ">= day AND < next day"], answer: 2, explain: "Half-open range." },
    { q: "Which tool lints SQL in dbt projects?", options: ["SQLFluff", "Kafka", "Terraform"], answer: 0, explain: "Rules for style and errors." }
  ],
  project: {
    id: "antipatterns-project",
    title: "Review a slow, wrong query",
    kind: "decision",
    instructions: "<p>Review: <code>SELECT DISTINCT * FROM events e, users u WHERE e.user_id = u.id AND CAST(e.ts AS DATE) = CURRENT_DATE - 1 AND u.country NOT IN (SELECT country FROM blocked) ORDER BY e.ts LIMIT 100</code>. List every problem and rewrite it.</p>",
    prompts: [
      { label: "Problems found.", rows: 5 },
      { label: "Your rewritten query.", rows: 5 }
    ],
    checklist: ["DISTINCT * hiding join issues.", "Implicit comma join.", "Function on ts blocks pruning.", "NOT IN with possible NULLs.", "Only needed columns."],
    model: "<p>Problems: DISTINCT * hides fan-out and reads every column; comma join is easy to get wrong; CAST(ts AS DATE) blocks partition pruning; NOT IN breaks if blocked.country has a NULL. Rewrite: SELECT e.event_id, e.ts, e.type, u.id, u.country FROM events e JOIN users u ON u.id = e.user_id WHERE e.ts >= CURRENT_DATE - 1 AND e.ts < CURRENT_DATE AND NOT EXISTS (SELECT 1 FROM blocked b WHERE b.country = u.country) ORDER BY e.ts, e.event_id LIMIT 100;</p>",
    hint: "Look at every clause.",
    stretch: ["What would EXPLAIN show before and after?"]
  }
});
