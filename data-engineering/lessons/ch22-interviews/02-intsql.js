// Data Engineering · Chapter 22 · The SQL interview
window.LESSONS.push({
  id: "intsql",
  title: "The SQL interview",
  summary: "Prepare for live SQL rounds: the common problem patterns (top-N per group, gaps and islands, running totals, deduplication, retention), handling ties and NULLs, writing readable queries, and testing aloud.",
  sections: [
    {
      heading: "The problem",
      html: `<p>Live SQL rounds look simple: a schema, a question, 20 minutes. Candidates fail on details rather than syntax: top three overall instead of per category, ties broken arbitrarily, products without sales silently dropped, and no checking. Interviewers want correct, readable SQL and evidence that you think about edge cases.</p>`
    },
    {
      heading: "How it works",
      html: `<p>A routine for every question:</p><ol><li><b>Restate</b> the question and the expected output columns.</li><li><b>Ask</b> about ties, NULLs, missing rows and duplicates.</li><li><b>Plan</b> in CTEs: one step per idea.</li><li><b>Write</b> the query, naming things clearly.</li><li><b>Test</b> mentally on a tiny example, including an edge case.</li><li><b>Discuss</b> performance: indexes, partitions, window vs self-join.</li></ol><p>Patterns that cover most questions (chapter 10):</p><ul><li><b>Top-N per group</b>: ROW_NUMBER/RANK/DENSE_RANK over PARTITION BY.</li><li><b>Running totals and moving averages</b>: SUM/AVG OVER with frames.</li><li><b>Deduplication</b>: ROW_NUMBER over the key, keep 1.</li><li><b>Gaps and islands</b>: row number differences to group consecutive values.</li><li><b>Retention and funnels</b>: self-joins or conditional aggregation on dates.</li><li><b>Anti-joins</b>: NOT EXISTS for "never" questions.</li></ul><p>In the diorama, answer a top-N question.</p>`
    },
    {
      heading: "Under the hood",
      html: `<p>Ties: ROW_NUMBER picks one arbitrarily (nondeterministic unless you add a tie-breaker), RANK keeps ties and skips numbers, DENSE_RANK keeps ties without gaps. Say which the business wants.</p><p>NULLs: aggregates ignore NULLs; COUNT(*) counts rows; NOT IN with a NULL in the subquery returns nothing (use NOT EXISTS); sorting puts NULLs first or last depending on the database. LEFT JOIN keeps rows without matches, but a WHERE on the right table turns it back into an inner join.</p><p>Readability matters: CTEs with meaningful names, one column per line in long selects, consistent aliases. If asked about performance, mention indexes that match filters and sorts, and that window functions avoid repeated scans of correlated subqueries.</p>`
    },
    {
      heading: "Worked example",
      html: `<ul><li>GROUP BY … LIMIT 3: wrong, three overall.</li><li>Correlated subquery: correct but slow and harder to read.</li><li>Window function with DENSE_RANK, LEFT JOIN for products without sales, assumptions stated: strong hire.</li></ul>`
    },
    {
      heading: "SQL workshop",
      html: `<p>Return each customer's highest-value order, keeping ties.</p>`
    },
    {
      heading: "In real tools",
      html: `<p>Practice platforms: DataLemur, StrataScratch, LeetCode database problems, SQLZoo, Mode's SQL tutorial; local practice with DuckDB or SQLite; this course's SQL workshops.</p>`
    },
    {
      heading: "Common mistakes",
      html: `<ul><li><b>Global LIMIT</b> for per-group questions.</li><li><b>Arbitrary tie-breaking.</b></li><li><b>NOT IN with NULLs.</b></li><li><b>Inner joins</b> that drop zero-activity rows.</li><li><b>No testing</b> before saying "done".</li></ul>`
    },
    {
      heading: "Best practices",
      html: `<ol><li>Restate and ask about ties, NULLs and missing rows.</li><li>Use CTEs to break problems into steps.</li><li>Know the core window-function patterns.</li><li>Test on a tiny example aloud.</li><li>Mention performance when relevant.</li></ol>`
    }
  ],
  recap: [
    "Most SQL questions use a handful of patterns.",
    "Window functions solve top-N, running totals and dedupe.",
    "Decide ties explicitly.",
    "Watch NULLs and joins that drop rows.",
    "Test aloud before finishing."
  ],
  exercises: [
    {
      kind: "estimate",
      id: "intsql-rank",
      title: "Ranks with ties",
      instructions: "<p>Revenues in one category: 900, 700, 700, 500. With DENSE_RANK and rank ≤ 3, how many products are returned?</p>",
      unit: "products",
      answer: 4,
      range: [4, 4],
      steps: "DENSE_RANK: 1, 2, 2, 3 → all 4 have rank ≤ 3.",
      hint: "Ties share a rank; no gaps."
    },
    {
      kind: "scenario",
      type: "sort",
      id: "intsql-pattern",
      title: "Which pattern?",
      instructions: "<p>Match each question to a pattern.</p>",
      buckets: ["Top-N per group", "Running total", "Gaps and islands", "Anti-join"],
      items: [
        { text: "Best-selling 2 products per store", bucket: "Top-N per group", why: "Rank within group." },
        { text: "Cumulative signups by day", bucket: "Running total", why: "SUM OVER." },
        { text: "Longest streak of consecutive login days per user", bucket: "Gaps and islands", why: "Consecutive runs." },
        { text: "Customers who never ordered", bucket: "Anti-join", why: "NOT EXISTS." }
      ],
      hint: "Rank, accumulate, streak, or never?"
    },
    {
      kind: "scenario",
      type: "choice",
      id: "intsql-notin",
      title: "Empty result",
      instructions: "<p><code>SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)</code> returns nothing, though some customers never ordered. Why?</p>",
      options: [
        { text: "orders.customer_id contains a NULL, so NOT IN is never true; use NOT EXISTS", why: "Correct." },
        { text: "NOT IN is not valid SQL", why: "It is valid." },
        { text: "The customers table is empty", why: "It is not." }
      ],
      answer: 0,
      hint: "Three-valued logic."
    }
  ],
  quiz: [
    { q: "Top 3 per category needs:", options: ["LIMIT 3", "DISTINCT", "A window function partitioned by category"], answer: 2, explain: "Per group." },
    { q: "Which keeps ties without gaps?", options: ["ROW_NUMBER", "DENSE_RANK", "RANK"], answer: 1, explain: "1, 2, 2, 3." },
    { q: "Safest 'never' query:", options: ["NOT IN", "LEFT JOIN with WHERE on right column = value", "NOT EXISTS"], answer: 2, explain: "NULL-safe." },
    { q: "A WHERE on the right table after LEFT JOIN:", options: ["Has no effect", "Can turn it into an inner join", "Is invalid"], answer: 1, explain: "Put it in ON." },
    { q: "Running totals use:", options: ["GROUP BY only", "HAVING", "SUM() OVER (ORDER BY …)"], answer: 2, explain: "Window frame." },
    { q: "Before saying 'done' you should:", options: ["Submit immediately", "Test on a tiny example", "Add more joins"], answer: 1, explain: "Check aloud." }
  ],
  project: {
    id: "intsql-project",
    title: "Practice set: five interview questions",
    kind: "decision",
    instructions: "<p>Write SQL (in words or code) for five questions on an orders(id, customer_id, order_date, amount) and customers(id, signup_date) schema: (1) second-highest order per customer; (2) 7-day moving average of revenue; (3) customers who ordered in their first 30 days; (4) longest streak of consecutive order days; (5) month-1 retention by signup month.</p>",
    prompts: [
      { label: "Queries 1–3 with assumptions.", rows: 6 },
      { label: "Queries 4–5 with assumptions.", rows: 6 }
    ],
    checklist: ["DENSE_RANK = 2 for second highest.", "Window frame for moving average with all days.", "Date arithmetic join.", "Gaps-and-islands with row numbers.", "Cohort conditional aggregation."],
    model: "<p>(1) DENSE_RANK() OVER (PARTITION BY customer_id ORDER BY amount DESC) = 2. (2) Daily revenue from a calendar LEFT JOIN, then AVG(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). (3) JOIN orders o ON o.customer_id = c.id AND o.order_date < c.signup_date + 30, DISTINCT customers. (4) Distinct order days per customer, day − ROW_NUMBER() days as group key, COUNT per group, MAX. (5) Cohort = month(signup); retained if any order in the next month; COUNT(DISTINCT retained)/COUNT(DISTINCT customers) per cohort.</p>",
    hint: "Name the pattern first.",
    stretch: ["Which of these would need an index to be fast?"]
  }
});
