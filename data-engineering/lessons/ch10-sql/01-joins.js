// Data Engineering · Chapter 10 · Joins, NULLs and cardinality
window.LESSONS.push({
  id: "joins",
  title: "Joins, NULLs and cardinality",
  summary: "Join types and what they keep, three-valued logic with NULL, ON versus WHERE in outer joins, join fan-out, and checking cardinality before trusting a result.",
  sections: [
    {
      heading: "The problem",
      html: `<p>A revenue report lists customers and what they paid. Two customers with no orders are missing, although the query uses a LEFT JOIN. Another customer's revenue is double what finance expects. No error, no warning: just wrong numbers. Most SQL bugs in pipelines are joins that keep, drop or multiply rows in ways the author did not intend.</p>`
    },
    {
      heading: "How it works",
      html: `<ul><li><b>INNER JOIN</b>: keeps pairs of rows that match on both sides.</li><li><b>LEFT JOIN</b>: keeps every row on the left; when nothing matches, the right side's columns are NULL.</li><li><b>RIGHT</b> and <b>FULL OUTER JOIN</b>: the mirror image, and both sides.</li><li><b>CROSS JOIN</b>: every combination.</li><li><b>Semi-join</b> (<code>EXISTS</code>) and <b>anti-join</b> (<code>NOT EXISTS</code>): filter by whether a match exists, without adding rows.</li></ul><p>SQL uses <b>three-valued logic</b>: comparisons with NULL are <i>unknown</i>, and WHERE keeps only <i>true</i>. So in a LEFT JOIN, a condition on the right table in <b>WHERE</b> removes the NULL rows the join just added, turning it into an inner join. Put such conditions in <b>ON</b>.</p><p><b>Cardinality</b>: if a key is not unique on the side you thought it was, every match multiplies rows (<b>fan-out</b>), and SUMs inflate.</p><p>In the diorama, choose the join and where the filter goes, then add a duplicate customer.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Before writing a join, state the relationship: one-to-one, one-to-many or many-to-many, and which side is unique. Then check it: <code>SELECT key, COUNT(*) … GROUP BY key HAVING COUNT(*) &gt; 1</code>. Compare row counts before and after each join.</p><p>Joining two one-to-many children of the same parent (orders and payments of a customer) multiplies them against each other: aggregate each child to the parent's grain first, then join.</p><p>NULL keys never match, even to other NULLs. <code>COUNT(*)</code> counts rows; <code>COUNT(col)</code> skips NULLs; <code>SUM</code> of no rows is NULL, so use <code>COALESCE</code>. <code>IS DISTINCT FROM</code> compares values treating NULLs as equal.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>INNER JOIN: customers 4 and 5 (no orders) disappear: 3 of 5.</li><li>LEFT JOIN with <code>WHERE status = 'paid'</code>: the padded NULL rows fail the WHERE: still 3 of 5.</li><li>LEFT JOIN with the condition in ON: 5 customers, $57.73.</li><li>A duplicate customer 2 row: total $62.48, customer 2 counted twice.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Write the correct report: every customer with paid cents, zero when none.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>dbt tests <code>unique</code> and <code>relationships</code> catch fan-out and orphans before they reach reports. dbt-utils has <code>equal_rowcount</code> and <code>cardinality_equality</code>. Some engines support <code>QUALIFY</code>, <code>ANTI JOIN</code> and <code>SEMI JOIN</code> keywords (DuckDB, Spark). Query profiles show rows in and out of each join: a join that outputs far more rows than its inputs deserves a look.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Right-table conditions in WHERE</b> after a LEFT JOIN.</li><li><b>Assuming uniqueness</b> without checking.</li><li><b>Joining two child tables</b> at once and summing.</li><li><b>SUM without COALESCE</b>, giving NULL instead of 0.</li><li><b>Using DISTINCT</b> to hide fan-out instead of fixing it.</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Write down each join's cardinality.</li><li>Test key uniqueness and compare row counts.</li><li>Put right-side filters of outer joins in ON.</li><li>Aggregate children to the parent grain before joining.</li><li>Handle NULLs explicitly with COALESCE and IS DISTINCT FROM.</li></ol>`
    }
  ],
  recap: [
    "Inner joins drop unmatched rows; left joins keep them with NULLs.",
    "NULL comparisons are unknown, and WHERE drops unknown.",
    "Filters on the right table of a left join belong in ON.",
    "Duplicate keys fan out and inflate sums.",
    "Check cardinality before trusting a join."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "joins-fanout",
      title: "Fan-out size",
      instructions: "<p>A customer has 8 orders and 5 support tickets. A query joins customers to orders and to tickets on customer_id in one statement. How many rows does this customer produce?</p>",
      unit: "rows",
      answer: 40,
      range: [40, 40],
      steps: "Each order pairs with each ticket: 8 × 5 = 40 rows. Summing order amounts would count each order 5 times.",
      hint: "Two one-to-many joins multiply."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "joins-type",
      title: "Pick the join",
      instructions: "<p>Choose the join for each question.</p>",
      buckets: ["INNER JOIN", "LEFT JOIN", "NOT EXISTS (anti-join)"],
      items: [
        { text: "Orders with their customer's region (every order has a customer)", bucket: "INNER JOIN", why: "Matches on both sides." },
        { text: "All products with their sales, including unsold ones", bucket: "LEFT JOIN", why: "Keep every product." },
        { text: "Customers who never ordered", bucket: "NOT EXISTS (anti-join)", why: "Only those without a match." },
        { text: "Every employee with their manager's name, if any", bucket: "LEFT JOIN", why: "The CEO has none." }
      ],
      hint: "Keep all, only matches, or only non-matches?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "joins-null",
      title: "Why no rows?",
      instructions: "<p><code>SELECT * FROM a JOIN b ON a.code = b.code</code> returns nothing for rows where code is NULL on both sides. Why?</p>",
      options: [
        { text: "The join is broken", why: "It follows SQL's rules." },
        { text: "NULL = NULL is unknown, not true, so the rows never match", why: "Correct. Use IS NOT DISTINCT FROM if NULLs should match." },
        { text: "NULL rows are deleted on insert", why: "They are stored." }
      ],
      answer: 1,
      hint: "What does NULL = NULL return?"
    }
  ],
  quiz: [
    { q: "What does a LEFT JOIN keep?", options: ["Every left row, with NULLs where nothing matches", "Only matches", "Only unmatched rows"], answer: 0, explain: "Padded with NULLs." },
    { q: "A right-table condition in WHERE after a LEFT JOIN:", options: ["Has no effect", "Adds rows", "Removes the unmatched rows, like an inner join"], answer: 2, explain: "Unknown is not true." },
    { q: "What is fan-out?", options: ["A network problem", "A type of index", "A join multiplying rows because a key repeats"], answer: 2, explain: "Inflated sums." },
    { q: "NULL = NULL evaluates to:", options: ["True", "Unknown", "False"], answer: 1, explain: "Three-valued logic." },
    { q: "SUM over no rows returns:", options: ["NULL", "0", "An error"], answer: 0, explain: "Use COALESCE." },
    { q: "How do you safely combine orders and payments per customer?", options: ["Aggregate each to customer grain, then join", "Join all three at once", "Use DISTINCT"], answer: 0, explain: "Avoid multiplying children." }
  ],
  project: {
    id: "joins-project",
    title: "Audit a revenue query",
    kind: "decision",
    instructions: "<p>A dashboard query joins customers, orders, order_lines, payments and a region table, filters <code>WHERE payments.status = 'settled'</code> after LEFT JOINs, and sums order_lines.amount. Finance says totals are too high for some customers and some customers are missing. Explain and fix.</p>",
    prompts: [
      { label: "What is wrong, join by join?", rows: 4 },
      { label: "The corrected approach and the checks you add.", rows: 4 }
    ],
    checklist: ["Payments × order_lines fan-out identified.", "WHERE on payments turning left joins into inner joins.", "Aggregate each child before joining.", "Uniqueness and row-count tests added."],
    model: "<p>Joining both order_lines and payments to orders multiplies lines by payments (orders paid in two instalments count their lines twice). The WHERE on payments.status removes customers without settled payments, which the LEFT JOIN meant to keep. Fix: aggregate lines to order grain (SUM amount), aggregate settled payments to order grain (with the status in the subquery), then join both to orders and customers with LEFT JOINs, using COALESCE for zeros. Add tests: unique order_id in each aggregate; row count of the final result equals the number of customers.</p>",
    hint: "Two children of one parent.",
    stretch: ["How would you write a test that fails on fan-out?"]
  }
});
