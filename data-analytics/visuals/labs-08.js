/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('fill-the-gaps', {
    kind: 'sql',
    text: `<p>Change the query so that <b>all 14 days</b> appear, with <code>0</code> where nothing was sold. Click <b>Chart</b> and compare.</p>`,
    start: "SELECT o.order_date AS day,\n       COUNT(*) AS orders\nFROM orders AS o\nWHERE o.shop_id = 3\n  AND o.order_date BETWEEN '2026-06-01' AND '2026-06-14'\nGROUP BY o.order_date\nORDER BY day;", tables: ['orders', 'shops'], chart: { type: 'column', x: 'day', y: 'orders' },
    goals: [
      { t: '14 rows, with a 0 on both Mondays', sql: `WITH RECURSIVE calendar(day) AS (
  SELECT '2026-06-01'
  UNION ALL
  SELECT DATE(day, '+1 day') FROM calendar WHERE day < '2026-06-14'
)
SELECT c.day, COUNT(o.order_id) AS orders
FROM calendar AS c
LEFT JOIN orders AS o ON o.order_date = c.day AND o.shop_id = 3
GROUP BY c.day
ORDER BY c.day;`, ordered: true }
    ],
    hint: 'Put the calendar in front with <code>WITH RECURSIVE</code>, then <code>FROM calendar AS c LEFT JOIN orders AS o ON o.order_date = c.day AND o.shop_id = 3</code>. Count <code>o.order_id</code>, not <code>*</code>.',
    solution: `WITH RECURSIVE calendar(day) AS (
  SELECT '2026-06-01'
  UNION ALL
  SELECT DATE(day, '+1 day') FROM calendar WHERE day < '2026-06-14'
)
SELECT c.day, COUNT(o.order_id) AS orders
FROM calendar AS c
LEFT JOIN orders AS o ON o.order_date = c.day AND o.shop_id = 3
GROUP BY c.day
ORDER BY c.day;`
  });

  DESK.lab('smooth-the-week', {
    kind: 'sql',
    text: `<p>Add a third column <code>avg_7</code>: the average of the last 7 days, rounded to 1 decimal. Then click <b>Chart</b>.</p>`,
    start: "WITH daily AS (\n  SELECT order_date AS day, COUNT(*) AS orders\n  FROM orders\n  WHERE order_date BETWEEN '2026-05-01' AND '2026-06-30'\n  GROUP BY order_date\n)\nSELECT day, orders\nFROM daily\nORDER BY day;", tables: ['orders'], chart: { type: 'line', x: 'day', y: ['orders', 'avg_7'], xt: 'time' },
    goals: [
      { t: 'Orders per day and their 7-day average', sql: `WITH daily AS (
  SELECT order_date AS day, COUNT(*) AS orders
  FROM orders
  WHERE order_date BETWEEN '2026-05-01' AND '2026-06-30'
  GROUP BY order_date
)
SELECT day, orders,
       ROUND(AVG(orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg_7
FROM daily
ORDER BY day;`, ordered: true }
    ],
    hint: '<code>ROUND(AVG(orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg_7</code>',
    solution: `WITH daily AS (
  SELECT order_date AS day, COUNT(*) AS orders
  FROM orders
  WHERE order_date BETWEEN '2026-05-01' AND '2026-06-30'
  GROUP BY order_date
)
SELECT day, orders,
       ROUND(AVG(orders) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS avg_7
FROM daily
ORDER BY day;`
  });

  DESK.lab('eighty-twenty', {
    kind: 'sql',
    text: `<p>Rank the products by sales since July 2025. Columns: <code>product</code>, <code>sales</code> (0 decimals) and <code>up_to_here</code>: the share of this and all better products together, in percent, 1 decimal. Best first.</p>`,
    start: "WITH per_product AS (\n  SELECT p.product,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  JOIN products AS p ON p.product_id = l.product_id\n  WHERE o.status = 'complete' AND o.order_date >= '2025-07-01'\n  GROUP BY p.product\n)\nSELECT product, ROUND(sales) AS sales\nFROM per_product\nORDER BY sales DESC;",
    goals: [
      { t: 'The products with their running share, best first', sql: `WITH per_product AS (
  SELECT p.product,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date >= '2025-07-01'
  GROUP BY p.product
)
SELECT product, ROUND(sales) AS sales,
       ROUND(100.0 * SUM(sales) OVER (ORDER BY sales DESC) / SUM(sales) OVER (), 1) AS up_to_here
FROM per_product
ORDER BY per_product.sales DESC;`, ordered: true }
    ],
    ask: [
      { q: 'Is 20% of the products enough for 80% of the sales here?', options: [['No. The first 7 products bring only about a third, and it takes around 23 for 80%', 'The rule is an observation, not a law. This shop lives from its variety.'], ['That can\'t be seen', 'It stands in the third column.'], ['Yes, as everywhere', '20% would be 7 products. Look at row 7.']], answer: 0 }
    ],
    hint: '<code>100.0 * SUM(sales) OVER (ORDER BY sales DESC) / SUM(sales) OVER ()</code>: the running total, divided by the grand total.',
    solution: `WITH per_product AS (
  SELECT p.product,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date >= '2025-07-01'
  GROUP BY p.product
)
SELECT product, ROUND(sales) AS sales,
       ROUND(100.0 * SUM(sales) OVER (ORDER BY sales DESC) / SUM(sales) OVER (), 1) AS up_to_here
FROM per_product
ORDER BY per_product.sales DESC;`
  });
})();
