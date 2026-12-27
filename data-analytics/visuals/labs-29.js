/* Tools inside the lessons of chapter 29 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('warm-up-clock', {
    kind: 'sql',
    text: `<p>For each <code>category</code>, the product with the highest sales in the <b>first half of 2026</b>: <code>category</code>, <code>product</code>, <code>sales</code> (rounded to whole dollars). Only complete orders. Sorted by <code>sales</code>, highest first.</p>`,
    minutes: 8, tables: ['products', 'order_lines', 'orders'],
    goals: [
      { t: 'Six categories with their best product', sql: `WITH totals AS (
  SELECT p.category, p.product, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY p.category, p.product
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY sales DESC) AS place FROM totals
)
SELECT category, product, ROUND(sales) AS sales
FROM ranked WHERE place = 1
ORDER BY sales DESC;`, ordered: true }
    ],
    hint: 'First the sum per product. Then number the products within each category. Then keep only place 1.',
    solution: `WITH totals AS (
  SELECT p.category, p.product, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY p.category, p.product
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY sales DESC) AS place FROM totals
)
SELECT category, product, ROUND(sales) AS sales
FROM ranked WHERE place = 1
ORDER BY sales DESC;`
  });
})();
