window.LESSONS.push({
  id: 'totals-that-double',
  title: 'Totals that don\'t double',
  summary: 'Joins that multiply rows, and how to catch them.',
  sections: [
    {
      heading: 'The most expensive mistake in SQL',
      html: `
<p>A join pairs rows. If one row on the left has three partners on the right, it appears <b>three times</b> in the result. This is what a join is for. It becomes a mistake when you then add up something that belongs to the left side.</p>
<p>Example: <code>targets</code> has one target per shop and month. <code>orders</code> has hundreds of orders per shop and month. Join them, add up the target, and the target of $5,600 is counted once <b>for every order</b>.</p>
<p>This is called <b>fan-out</b>. There is no error message. The number is just much too large, and sometimes only a little too large, which is worse.</p>
`
    },
    {
      heading: 'Three questions before every SUM',
      html: `
<ol><li><b>What is one row</b> after this join?</li><li><b>To what does the column belong</b> that I add up: to exactly this row, or to something larger?</li><li><b>Is the key unique</b> on the side that I join?</li></ol>
<div class="tbl"><table><tr><th>You add up</th><th>It belongs to</th><th>After a join with <code>order_lines</code></th></tr><tr><td><code>quantity</code></td><td>the line</td><td>correct</td></tr><tr><td>shipping costs of the order</td><td>the order</td><td>too large, once per line</td></tr><tr><td><code>target</code></td><td>shop and month</td><td>far too large</td></tr></table></div>
`
    },
    {
      heading: 'The repair: first sum up, then join',
      html: `
<p>Bring both sides to the <b>same grain</b> first. Each gets its own small query with <code>GROUP BY</code>, and only the results are joined:</p>
<p>And counting orders after a join with the lines? <code>COUNT(DISTINCT order_id)</code>, never <code>COUNT(*)</code>.</p>
`,
      examples: [
        { caption: 'Sales and target, each summed up by itself', noRun: true, lang: 'sql', code: `WITH sales AS (
  SELECT o.shop_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY o.shop_id
)
SELECT t.shop_id, s.sales, t.target
FROM targets AS t
JOIN sales AS s ON s.shop_id = t.shop_id
WHERE t.month = '2026-06-01';` }
      ],
      tip: 'Run the query once without the join and once with it, both times with <code>COUNT(*)</code>. If the number of rows goes up, you know that you have to be careful.'
    }
  ],
  exercises: [
    {
      id: 'totals-that-double-1',
      title: 'The target that grew',
      instructions: `<p>This query says that Harbour Street had a target of over a million dollars in June. Repair it: <code>shop_id</code>, <code>sales</code> (rounded to 2 decimals), <code>target</code>, sorted by <code>shop_id</code>.</p>`,
      kind: 'sql',
      start: "SELECT o.shop_id,\n       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)), 2) AS sales,\n       SUM(t.target) AS target\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN targets AS t ON t.shop_id = o.shop_id AND t.month = '2026-06-01'\nWHERE o.status = 'complete' AND o.order_date >= '2026-06-01'\nGROUP BY o.shop_id\nORDER BY o.shop_id;",
      goals: [
      { t: 'Sales and target are right for all four shops', sql: `WITH sales AS (
  SELECT o.shop_id, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY o.shop_id
)
SELECT t.shop_id, ROUND(s.sales, 2) AS sales, t.target
FROM targets AS t
JOIN sales AS s ON s.shop_id = t.shop_id
WHERE t.month = '2026-06-01'
ORDER BY t.shop_id;`, ordered: true }
    ],
      ask: [
      { q: 'Were the sales in the first version wrong, too?', options: [['Yes, they were much too large as well', 'Compare them: they are the same.'], ['Yes, they were too small', 'Compare them.'], ['No. The join with <code>targets</code> adds exactly one partner per row, so the lines weren\'t multiplied', 'Right. Only the target was counted once per line.']], answer: 2 }
    ],
      hint: 'Put the sales into a <code>WITH</code> query with one row per shop. The table <code>targets</code> already has one row per shop and month.',
      solution: `WITH sales AS (
  SELECT o.shop_id, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY o.shop_id
)
SELECT t.shop_id, ROUND(s.sales, 2) AS sales, t.target
FROM targets AS t
JOIN sales AS s ON s.shop_id = t.shop_id
WHERE t.month = '2026-06-01'
ORDER BY t.shop_id;`
    },
    {
      id: 'totals-that-double-2',
      title: 'Orders, not lines',
      instructions: `<p>Ida asks: "How many orders did we have in each shop in May 2026, and how much was in an average order?"</p>
<p>Columns: <code>shop_id</code>, <code>orders</code>, <code>average_order</code> (rounded to 2 decimals), sorted by <code>shop_id</code>. Only complete orders. The start query counts the lines.</p>`,
      kind: 'sql',
      start: "SELECT o.shop_id,\n       COUNT(*) AS orders,\n       ROUND(AVG(l.quantity * l.unit_price * (1 - o.discount)), 2) AS average_order\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nWHERE o.status = 'complete' AND o.order_date BETWEEN '2026-05-01' AND '2026-05-31'\nGROUP BY o.shop_id\nORDER BY o.shop_id;",
      goals: [
      { t: 'Orders and the average order are right', sql: `SELECT o.shop_id,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_id), 2) AS average_order
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-05-01' AND '2026-05-31'
GROUP BY o.shop_id
ORDER BY o.shop_id;`, ordered: true }
    ],
      hint: 'Average order = sum of the sales, divided by the number of <b>different</b> orders.',
      solution: `SELECT o.shop_id,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_id), 2) AS average_order
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-05-01' AND '2026-05-31'
GROUP BY o.shop_id
ORDER BY o.shop_id;`
    },
    {
      id: 'totals-that-double-3',
      title: 'DISTINCT as a plaster',
      instructions: `<p>A colleague notices the doubled rows and writes <code>SELECT DISTINCT</code> in front. The number of rows is right again. Is the query repaired?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Not for certain. It hides the reason, and it can throw out rows that belong there.', why: 'Find the join that multiplies, and repair it there.' },
      { text: 'Yes, but only for small tables.', why: 'The size doesn\'t matter.' },
      { text: 'No, DISTINCT makes it slower.', why: 'That would be the smallest problem.' },
      { text: 'Yes, DISTINCT removes duplicates.', why: 'It also removes two real orders that happen to look the same.' }
    ],
      answer: 0,
      explain: 'Two customers buy a cactus for $4.50 in the same shop on the same day. Without the order number these rows look the same.'
    }
  ],
  quiz: [
    { q: 'One order has 4 lines and shipping costs of $5. After the join with the lines you add up the shipping costs. What comes out?', options: ['$5', '$20', '$1.25', 'An error'], answer: 1, explain: 'The $5 stand in each of the four rows.' },
    { q: 'What is the safe way to combine two tables with different grains?', options: ['<code>SELECT DISTINCT</code> at the end', 'A <code>LEFT JOIN</code> instead of a <code>JOIN</code>', 'Bring each to the same grain with <code>GROUP BY</code>, then join', 'Divide the result by the number of rows'], answer: 2, explain: 'Then each row has one partner at most.' },
    { q: 'How do you count orders after joining them with the lines?', options: ['<code>COUNT(*)</code>', '<code>COUNT(order_id)</code>', '<code>COUNT(DISTINCT order_id)</code>', '<code>SUM(order_id)</code>'], answer: 2, explain: '<code>COUNT(order_id)</code> would count each line.' }
  ],
  project:
  {
    id: 'totals-that-double-p',
    title: 'Customers and their two lives',
    instructions: `<p>Rosa asks: "Our subscribers, do they also buy in the shops? What do they spend besides the subscription?"</p>
<p>A customer can have several subscriptions <b>and</b> many orders. Both joined at once would multiply each other. Write a query for the customers who have ever had a subscription, with one row per customer:</p>
<ol><li><code>customer_id</code></li><li><code>subscriptions</code>: number of their subscriptions</li><li><code>orders</code>: number of their complete orders</li><li><code>sales</code>: their sales, rounded to 2 decimals</li></ol>
<p>Only customers with at least one complete order. Sort by <code>sales</code>, largest first, then by <code>customer_id</code>. Show the first 10.</p>`,
    kind: 'sql',
    start: "WITH subs AS (\n  SELECT customer_id, COUNT(*) AS subscriptions\n  FROM subscriptions\n  GROUP BY customer_id\n)\nSELECT *\nFROM subs\nLIMIT 10;",
    goals: [
    { t: 'The ten customers with the highest sales are right', sql: `WITH subs AS (
  SELECT customer_id, COUNT(*) AS subscriptions
  FROM subscriptions
  GROUP BY customer_id
), bought AS (
  SELECT o.customer_id,
         COUNT(DISTINCT o.order_id) AS orders,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY o.customer_id
)
SELECT s.customer_id, s.subscriptions, b.orders, ROUND(b.sales, 2) AS sales
FROM subs AS s
JOIN bought AS b ON b.customer_id = s.customer_id
ORDER BY b.sales DESC, s.customer_id
LIMIT 10;`, ordered: true }
  ],
    hint: 'A second <code>WITH</code> query <code>bought</code> with one row per customer, then join the two.',
    solution: `WITH subs AS (
  SELECT customer_id, COUNT(*) AS subscriptions
  FROM subscriptions
  GROUP BY customer_id
), bought AS (
  SELECT o.customer_id,
         COUNT(DISTINCT o.order_id) AS orders,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY o.customer_id
)
SELECT s.customer_id, s.subscriptions, b.orders, ROUND(b.sales, 2) AS sales
FROM subs AS s
JOIN bought AS b ON b.customer_id = s.customer_id
ORDER BY b.sales DESC, s.customer_id
LIMIT 10;`
  }
});
