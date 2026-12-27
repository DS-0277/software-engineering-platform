window.LESSONS.push({
  id: 'sql-tickets',
  title: 'Fix-it set: five wrong numbers',
  summary: 'Queries that run without an error and still give wrong numbers.',
  sections: [
    {
      heading: 'No error, wrong answer',
      html: `
<p>All five queries in this lesson run. All five give a number. All five are wrong. This is the normal case at work: the database only checks the grammar, not the meaning.</p>
<p>Go through the same list each time:</p>
<ol><li>What is the question? What should one row be?</li><li>How many rows are there before and after each join?</li><li>Which orders are included, and for which period?</li><li>Is something divided or averaged that shouldn't be?</li></ol>
`
    },
    {
      heading: 'Then repair it at the root',
      html: `
<p>Resist the temptation to divide by 2 because the result is twice as large. It fits today, and next month it doesn't.</p>
`,
      tip: 'Note down each mistake that you have made yourself. After half a year you will have a personal checklist that is worth more than any book.'
    }
  ],
  exercises: [
    {
      id: 'sql-tickets-1',
      title: 'Ticket 1: too many sales in May',
      instructions: `<p>Omar: "The books say $23,635 for May. Your query says more."</p>
<p>Repair the query so that it gives the sales of May 2026, rounded to 2 decimals.</p>`,
      kind: 'sql',
      start: "SELECT ROUND(SUM(l.quantity * l.unit_price), 2) AS sales\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nWHERE o.order_date BETWEEN '2026-05-01' AND '2026-05-31';",
      goals: [
      { t: 'The sales of May agree with the books', sql: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)), 2) AS sales
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.status = 'complete'
  AND o.order_date BETWEEN '2026-05-01' AND '2026-05-31';` }
    ],
      hint: 'Two things are missing: the discount and the cancelled orders.',
      solution: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)), 2) AS sales
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.status = 'complete'
  AND o.order_date BETWEEN '2026-05-01' AND '2026-05-31';`
    },
    {
      id: 'sql-tickets-2',
      title: 'Ticket 2: products that nobody bought',
      instructions: `<p>Omar wants a list of <b>all</b> 37 products with the pieces sold by Station Road (shop 3) in June 2026, also those with 0. Only some of them appear. Repair it: <code>product</code>, <code>pieces</code>, sorted by <code>pieces</code>, then <code>product</code>.</p>`,
      kind: 'sql',
      start: "SELECT p.product, SUM(l.quantity) AS pieces\nFROM products AS p\nLEFT JOIN order_lines AS l ON l.product_id = p.product_id\nLEFT JOIN orders AS o ON o.order_id = l.order_id\nWHERE o.shop_id = 3 AND o.status = 'complete' AND o.order_date >= '2026-06-01'\nGROUP BY p.product\nORDER BY pieces, p.product;",
      goals: [
      { t: 'All 37 products, with 0 where nothing was sold', sql: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS pieces
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.shop_id = 3 AND o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY l.product_id
)
SELECT p.product, COALESCE(s.pieces, 0) AS pieces
FROM products AS p
LEFT JOIN sold AS s ON s.product_id = p.product_id
ORDER BY pieces, p.product;`, ordered: true }
    ],
      hint: 'The conditions in <code>WHERE</code> throw out the products without a partner. Sum up the sales first in a <code>WITH</code> query, then <code>LEFT JOIN</code>.',
      solution: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS pieces
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.shop_id = 3 AND o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY l.product_id
)
SELECT p.product, COALESCE(s.pieces, 0) AS pieces
FROM products AS p
LEFT JOIN sold AS s ON s.product_id = p.product_id
ORDER BY pieces, p.product;`
    },
    {
      id: 'sql-tickets-3',
      title: 'Ticket 3: the share is always 0',
      instructions: `<p>Tess: "According to this, not a single order was cancelled in any shop."</p>
<p>Repair the query: <code>shop_id</code> and <code>cancelled_share</code> in percent with 2 decimals, sorted by <code>shop_id</code>.</p>`,
      kind: 'sql',
      start: "SELECT shop_id,\n       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*) * 100 AS cancelled_share\nFROM orders\nGROUP BY shop_id\nORDER BY shop_id;",
      goals: [
      { t: 'The share of cancelled orders per shop', sql: `SELECT shop_id,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 2) AS cancelled_share
FROM orders
GROUP BY shop_id
ORDER BY shop_id;`, ordered: true }
    ],
      hint: 'Whole number divided by whole number gives a whole number. Put <code>100.0 *</code> in front.',
      solution: `SELECT shop_id,
       ROUND(100.0 * SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) / COUNT(*), 2) AS cancelled_share
FROM orders
GROUP BY shop_id
ORDER BY shop_id;`
    },
    {
      id: 'sql-tickets-4',
      title: 'Ticket 4: the average of averages',
      instructions: `<p>Rosa: "The average order in 2026 is $27.34, says the report. Tess says it's less."</p>
<p>The query takes the average per shop and month and then the average of these 24 numbers. A quiet January then counts as much as a busy May. Repair it: one number, the average amount of all complete orders since 1 January 2026, 2 decimals.</p>`,
      kind: 'sql',
      start: "WITH amounts AS (\n  SELECT o.order_id, o.shop_id, SUBSTR(o.order_date, 1, 7) AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'\n  GROUP BY o.order_id, o.shop_id, month\n), per_month AS (\n  SELECT shop_id, month, AVG(amount) AS average\n  FROM amounts\n  GROUP BY shop_id, month\n)\nSELECT ROUND(AVG(average), 2) AS average_order\nFROM per_month;",
      goals: [
      { t: 'The average over all orders', sql: `WITH amounts AS (
  SELECT o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY o.order_id
)
SELECT ROUND(AVG(amount), 2) AS average_order
FROM amounts;` }
    ],
      hint: 'Leave out the step in between.',
      solution: `WITH amounts AS (
  SELECT o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY o.order_id
)
SELECT ROUND(AVG(amount), 2) AS average_order
FROM amounts;`
    },
    {
      id: 'sql-tickets-5',
      title: 'Ticket 5: growth in the wrong place',
      instructions: `<p>Ida: "January at Mill Lane: −51% against the month before?"</p>
<p>One row looks into another shop. Repair the query: <code>shop_id</code>, <code>month</code>, <code>sales</code> (0 decimals), <code>before</code> (0 decimals), only for 2026, sorted by <code>shop_id</code>, <code>month</code>. The month before January 2026 is December 2025.</p>`,
      kind: 'sql',
      start: "WITH monthly AS (\n  SELECT o.shop_id, SUBSTR(o.order_date, 1, 7) AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'\n  GROUP BY o.shop_id, month\n)\nSELECT shop_id, month, ROUND(sales) AS sales,\n       ROUND(LAG(sales) OVER (ORDER BY shop_id, month)) AS before\nFROM monthly\nORDER BY shop_id, month;",
      goals: [
      { t: 'Each shop looks back only at itself, and January at December', sql: `WITH monthly AS (
  SELECT o.shop_id, SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY o.shop_id, month
), compared AS (
  SELECT shop_id, month, sales,
         LAG(sales) OVER (PARTITION BY shop_id ORDER BY month) AS before
  FROM monthly
)
SELECT shop_id, month, ROUND(sales) AS sales, ROUND(before) AS before
FROM compared
WHERE month >= '2026-01'
ORDER BY shop_id, month;`, ordered: true }
    ],
      hint: '<code>PARTITION BY shop_id</code>, and the filter on 2026 only after the <code>LAG</code>.',
      solution: `WITH monthly AS (
  SELECT o.shop_id, SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY o.shop_id, month
), compared AS (
  SELECT shop_id, month, sales,
         LAG(sales) OVER (PARTITION BY shop_id ORDER BY month) AS before
  FROM monthly
)
SELECT shop_id, month, ROUND(sales) AS sales, ROUND(before) AS before
FROM compared
WHERE month >= '2026-01'
ORDER BY shop_id, month;`
    }
  ],
  quiz: [
    { q: 'The database reports no error. What does that prove?', options: ['The result is right', 'The grammar is right', 'The tables are complete', 'The joins are right'], answer: 1, explain: 'It doesn\'t know your question.' },
    { q: 'Why is the average of 24 averages usually wrong?', options: ['It is rounded too often', 'Small groups count as much as large ones', '24 is too few', '<code>AVG</code> ignores zeros'], answer: 1, explain: 'Calculate from the single rows, or weight by the number.' },
    { q: 'A total is exactly twice as large as it should be. What do you do?', options: ['Divide by 2', 'Use <code>DISTINCT</code>', 'Look for the join or the file that brings each row in twice', 'Ask for new data'], answer: 2, explain: 'Divide by 2, and next month the factor is 3.' }
  ],
  project:
  {
    id: 'sql-tickets-p',
    title: 'The returned plants',
    instructions: `<p>Omar has noticed that a lot of Calatheas come back. <code>returned</code> in <code>order_lines</code> is 1 if the line was returned.</p>
<p>Write a query for all complete orders since 1 October 2025 with one row per product: <code>product</code>, <code>lines_sold</code>, <code>returned</code>, <code>return_rate</code> in percent (1 decimal). Only products with at least 100 lines. Highest rate first, then by product. Show the first 5.</p>`,
    kind: 'sql',
    start: "SELECT p.product, COUNT(*) AS lines_sold\nFROM order_lines AS l\nJOIN products AS p ON p.product_id = l.product_id\nGROUP BY p.product\nLIMIT 5;",
    goals: [
    { t: 'The five products with the highest return rate', sql: `SELECT p.product,
       COUNT(*) AS lines_sold,
       SUM(l.returned) AS returned,
       ROUND(100.0 * SUM(l.returned) / COUNT(*), 1) AS return_rate
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE o.status = 'complete' AND o.order_date >= '2025-10-01'
GROUP BY p.product
HAVING COUNT(*) >= 100
ORDER BY 100.0 * SUM(l.returned) / COUNT(*) DESC, p.product
LIMIT 5;`, ordered: true }
  ],
    ask: [
    { q: 'Why only products with at least 100 lines?', options: [['To make the query faster', 'That isn\'t the reason.'], ['With 3 sales, a single return is already 33%', 'Small numbers jump. Chapter 10 comes back to this.'], ['Because others are never returned', 'They are, but the rate says little.']], answer: 1 }
  ],
    solution: `SELECT p.product,
       COUNT(*) AS lines_sold,
       SUM(l.returned) AS returned,
       ROUND(100.0 * SUM(l.returned) / COUNT(*), 1) AS return_rate
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE o.status = 'complete' AND o.order_date >= '2025-10-01'
GROUP BY p.product
HAVING COUNT(*) >= 100
ORDER BY 100.0 * SUM(l.returned) / COUNT(*) DESC, p.product
LIMIT 5;`
  }
});
