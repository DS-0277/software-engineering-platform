window.LESSONS.push({
  id: 'checkable-queries',
  title: 'Queries others can check',
  summary: 'Named steps, comments, test totals and a review.',
  sections: [
    {
      heading: 'A query is a text for people',
      html: `
<p>The computer doesn't care how a query looks. But somebody will have to check it, change it and trust it. Often that is you, in three months.</p>
<p>Four habits make the difference:</p>
<ol><li><b>Named steps</b> with <code>WITH</code>: <code>clean_orders</code>, <code>per_month</code>, <code>compared</code>. Each does one thing. You can run each by itself.</li><li><b>Names that say something</b>: <code>sales_after_discount</code>, not <code>x2</code>.</li><li><b>Comments for the why</b>: <code>-- cancelled orders keep their lines, so filter here</code>. Not for the what: <code>-- select the shop</code> helps nobody.</li><li><b>One column per line</b>, and the words of SQL in capitals. Then changes can be seen line by line.</li></ol>
`
    },
    {
      heading: 'Test totals',
      html: `
<p>Before a number leaves your desk, check it against something that <b>doesn't come from the same query</b>:</p>
<ul><li>The total against a simple query without joins.</li><li>The number of rows against what you expect: 4 shops × 6 months = 24.</li><li>One single value by hand: take one order and add it up yourself.</li><li>The sum of the parts against the whole.</li></ul>
<p>You can build such a check in at the end: a line that must be 0.</p>
`,
      examples: [
        { caption: 'Do the parts give the whole?', noRun: true, lang: 'sql', code: `SELECT (SELECT SUM(sales) FROM per_category)
     - (SELECT SUM(sales) FROM clean_lines) AS must_be_zero;` }
      ]
    },
    {
      heading: 'What a review looks for',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Typical finding</th></tr><tr><td>Which orders are included?</td><td>cancelled ones, tests</td></tr><tr><td>What is one row after each join?</td><td>something is multiplied</td></tr><tr><td>Do the periods fit together?</td><td>June of one year against all of last year</td></tr><tr><td><code>LEFT JOIN</code> with a condition in <code>WHERE</code>?</td><td>rows without a partner are lost</td></tr><tr><td>Whole numbers divided?</td><td><code>1 / 3</code> gives 0</td></tr><tr><td>Does it say where it came from?</td><td>nobody knows which definition was used</td></tr></table></div>
`,
      tip: 'Dates between two limits: <code>&gt;= \'2026-06-01\' AND &lt; \'2026-07-01\'</code> is always right, also when the column has a time. <code>BETWEEN \'2026-06-01\' AND \'2026-06-30\'</code> loses 30 June after midnight in that case.'
    }
  ],
  exercises: [
    {
      id: 'checkable-queries-1',
      title: 'Tidy up, without changing the result',
      instructions: `<p>This query is right, but nobody can read it. Rewrite it with the steps <code>clean_lines</code> (one row per line of a complete order from June 2026, with <code>category</code> and <code>sales</code>) and <code>per_category</code>. The result must stay the same: category and sales (0 decimals), largest first.</p>`,
      kind: 'sql',
      start: "select x.c, round(sum(x.s)) from (select p.category c, l.quantity*l.unit_price*(1-(select discount from orders where order_id=l.order_id)) s from order_lines l, products p where p.product_id=l.product_id and l.order_id in (select order_id from orders where status='complete' and order_date>='2026-06-01')) x group by 1 order by 2 desc",
      goals: [
      { t: 'The two named steps are there', js: `assert(uses('clean_lines'), 'Name the first step clean_lines.'); assert(uses('per_category'), 'Name the second step per_category.'); assert(uses('WITH'), 'Start with WITH.');` },
      { t: 'The result is still the same', sql: `WITH clean_lines AS (
  SELECT p.category,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete'   -- cancelled orders keep their lines
    AND o.order_date >= '2026-06-01'
), per_category AS (
  SELECT category, SUM(sales) AS sales
  FROM clean_lines
  GROUP BY category
)
SELECT category, ROUND(sales) AS sales
FROM per_category
ORDER BY sales DESC;`, ordered: true, keep: true }
    ],
      hint: 'The second goal is ticked from the beginning in the old query, too, if you run it. The point is to reach both together.',
      solution: `WITH clean_lines AS (
  SELECT p.category,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete'   -- cancelled orders keep their lines
    AND o.order_date >= '2026-06-01'
), per_category AS (
  SELECT category, SUM(sales) AS sales
  FROM clean_lines
  GROUP BY category
)
SELECT category, ROUND(sales) AS sales
FROM per_category
ORDER BY sales DESC;`
    },
    {
      id: 'checkable-queries-2',
      title: 'Checking a query',
      instructions: `<p>Bring the steps into a sensible order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Read the question that the query is supposed to answer', 'Write down what one row of the result should be', 'Go through the steps from the inside to the outside, with the number of rows', 'Compare the total with an independent number', 'Calculate one single value by hand']
    }
  ],
  quiz: [
    { q: 'What is a good comment?', options: ['<code>-- select the shop</code>', '<code>-- cancelled orders keep their lines, so filter here</code>', '<code>-- important!!!</code>', '<code>-- line 14</code>'], answer: 1, explain: 'It explains why something is there, not what everyone can see.' },
    { q: 'What is an independent check of a total?', options: ['Run the same query twice', 'Round the result', 'A second, simpler query without the joins, or the number from the books', 'Ask a colleague whether it looks right'], answer: 2, explain: 'The same query makes the same mistake again.' },
    { q: '<code>SELECT 1 / 3</code> gives 0. Why?', options: ['SQL can\'t divide', 'Two whole numbers are divided as whole numbers in many databases', 'The result is rounded up', '3 is too large'], answer: 1, explain: 'Write <code>1.0 / 3</code> or <code>100.0 * part / whole</code>.' }
  ],
  project:
  {
    id: 'checkable-queries-p',
    title: 'The table with a built-in check',
    instructions: `<p>Tess gets a table with the sales per shop for May 2026. She trusts it only if it proves itself. Write <b>one</b> query with five rows:</p>
<ol><li>The four shops with <code>name</code> and <code>sales</code> (rounded to 2 decimals), sorted from A to Z.</li><li>As the last row, <code>check</code>, with the difference between the total of all complete orders in May and the sum of the four shops. It must be <code>0</code>.</li></ol>
<p>For the last row, use <code>UNION ALL</code> and work out the total <b>without</b> the table <code>shops</code>.</p>`,
    kind: 'sql',
    start: "WITH clean_lines AS (\n  SELECT o.shop_id,\n         l.quantity * l.unit_price * (1 - o.discount) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete'\n    AND o.order_date >= '2026-05-01' AND o.order_date < '2026-06-01'\n)\nSELECT ROUND(SUM(sales), 2) AS sales\nFROM clean_lines;",
    goals: [
    { t: 'Four shops and the check row', sql: `WITH clean_lines AS (
  SELECT o.shop_id,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
    AND o.order_date >= '2026-05-01' AND o.order_date < '2026-06-01'
), per_shop AS (
  SELECT s.shop AS name, SUM(c.sales) AS sales
  FROM clean_lines AS c
  JOIN shops AS s ON s.shop_id = c.shop_id
  GROUP BY s.shop
), rows_all AS (
  SELECT 1 AS part, name, ROUND(sales, 2) AS sales FROM per_shop
  UNION ALL
  SELECT 2, 'check', ROUND((SELECT SUM(sales) FROM clean_lines) - (SELECT SUM(sales) FROM per_shop), 2)
)
SELECT name, sales
FROM rows_all
ORDER BY part, name;`, ordered: true }
  ],
    hint: 'A helper column <code>part</code> (1 for shops, 2 for the check) keeps the check at the end when sorting.',
    solution: `WITH clean_lines AS (
  SELECT o.shop_id,
         l.quantity * l.unit_price * (1 - o.discount) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
    AND o.order_date >= '2026-05-01' AND o.order_date < '2026-06-01'
), per_shop AS (
  SELECT s.shop AS name, SUM(c.sales) AS sales
  FROM clean_lines AS c
  JOIN shops AS s ON s.shop_id = c.shop_id
  GROUP BY s.shop
), rows_all AS (
  SELECT 1 AS part, name, ROUND(sales, 2) AS sales FROM per_shop
  UNION ALL
  SELECT 2, 'check', ROUND((SELECT SUM(sales) FROM clean_lines) - (SELECT SUM(sales) FROM per_shop), 2)
)
SELECT name, sales
FROM rows_all
ORDER BY part, name;`
  }
});
