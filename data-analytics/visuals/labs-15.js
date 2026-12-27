/* Tools inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('build-visits', {
    kind: 'sql',
    text: `<p>Count the visits. One row with <code>visitors</code> (different visitors), <code>visits</code> and <code>events_per_visit</code> (one decimal).</p>
<p>The first step is done for you: <code>minutes</code> since the previous event of the same visitor. A visit starts when <code>minutes</code> is empty or more than 30.</p>`,
    start: "WITH gaps AS (\n  SELECT *,\n         (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 AS minutes\n  FROM events\n)\nSELECT visitor, at, event, page, minutes\nFROM gaps\nORDER BY visitor, at\nLIMIT 20;", tables: ['events'], get setup() { return CASES.sql('events', CASES.events()); },
    goals: [
      { t: 'Visitors, visits, and events per visit', sql: `WITH gaps AS (
  SELECT *,
         (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 AS minutes
  FROM events
)
SELECT COUNT(DISTINCT visitor) AS visitors,
       SUM(CASE WHEN minutes IS NULL OR minutes > 30 THEN 1 ELSE 0 END) AS visits,
       ROUND(1.0 * COUNT(*) / SUM(CASE WHEN minutes IS NULL OR minutes > 30 THEN 1 ELSE 0 END), 1) AS events_per_visit
FROM gaps;` }
    ],
    ask: [
      { q: 'With a limit of 4 hours, there would be fewer visits. Would the shop be worse then?', options: [['No, only the rule is different. That is why visits may only be compared if the same rule applies', 'If the tool changes its rule, the curve breaks without anything having happened.'], ['That can\'t be', 'Try it: 240 instead of 30.'], ['Yes, fewer visits are bad', 'Not one person has behaved differently.']], answer: 0 }
    ],
    hint: 'You don\'t need to number the visits: it is enough to count their beginnings.',
    solution: `WITH gaps AS (
  SELECT *,
         (JULIANDAY(at) - JULIANDAY(LAG(at) OVER (PARTITION BY visitor ORDER BY at))) * 1440 AS minutes
  FROM events
)
SELECT COUNT(DISTINCT visitor) AS visitors,
       SUM(CASE WHEN minutes IS NULL OR minutes > 30 THEN 1 ELSE 0 END) AS visits,
       ROUND(1.0 * COUNT(*) / SUM(CASE WHEN minutes IS NULL OR minutes > 30 THEN 1 ELSE 0 END), 1) AS events_per_visit
FROM gaps;`
  });

  DESK.lab('retention-triangle', {
    kind: 'sql',
    text: `<p>Build the triangle for those who first bought in 2025. One row per <code>cohort</code> (<code>2025 Q1</code> to <code>2025 Q4</code>) with <code>size</code>, and the share in percent (whole numbers) that bought again exactly <code>q1</code> and <code>q2</code> quarters later.</p>
<p>Two steps are done: <code>visits</code> has for each customer the quarters with a purchase as a running number, and <code>first</code> their first quarter.</p>`,
    start: "WITH visits AS (\n  SELECT DISTINCT customer_id,\n         CAST(SUBSTR(order_date, 1, 4) AS INTEGER) * 4 + (CAST(SUBSTR(order_date, 6, 2) AS INTEGER) - 1) / 3 AS q\n  FROM orders\n  WHERE status = 'complete' AND customer_id IS NOT NULL\n),\nfirst AS (\n  SELECT customer_id, MIN(q) AS q0 FROM visits GROUP BY customer_id\n)\nSELECT f.customer_id, f.q0, v.q - f.q0 AS later\nFROM first AS f\nJOIN visits AS v ON v.customer_id = f.customer_id\nWHERE f.q0 BETWEEN 2025 * 4 AND 2025 * 4 + 3\nLIMIT 15;", tables: ['orders'],
    goals: [
      { t: 'Four cohorts with their return', sql: `WITH visits AS (
  SELECT DISTINCT customer_id,
         CAST(SUBSTR(order_date, 1, 4) AS INTEGER) * 4 + (CAST(SUBSTR(order_date, 6, 2) AS INTEGER) - 1) / 3 AS q
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
),
first AS (
  SELECT customer_id, MIN(q) AS q0 FROM visits GROUP BY customer_id
)
SELECT '2025 Q' || (f.q0 % 4 + 1) AS cohort,
       COUNT(DISTINCT f.customer_id) AS size,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN v.q - f.q0 = 1 THEN f.customer_id END) / COUNT(DISTINCT f.customer_id)) AS INTEGER) AS q1,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN v.q - f.q0 = 2 THEN f.customer_id END) / COUNT(DISTINCT f.customer_id)) AS INTEGER) AS q2
FROM first AS f
JOIN visits AS v ON v.customer_id = f.customer_id
WHERE f.q0 BETWEEN 2025 * 4 AND 2025 * 4 + 3
GROUP BY f.q0
ORDER BY f.q0;`, ordered: true }
    ],
    hint: '<code>COUNT(DISTINCT CASE WHEN v.q - f.q0 = 1 THEN f.customer_id END)</code> counts those who returned one quarter later.',
    solution: `WITH visits AS (
  SELECT DISTINCT customer_id,
         CAST(SUBSTR(order_date, 1, 4) AS INTEGER) * 4 + (CAST(SUBSTR(order_date, 6, 2) AS INTEGER) - 1) / 3 AS q
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
),
first AS (
  SELECT customer_id, MIN(q) AS q0 FROM visits GROUP BY customer_id
)
SELECT '2025 Q' || (f.q0 % 4 + 1) AS cohort,
       COUNT(DISTINCT f.customer_id) AS size,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN v.q - f.q0 = 1 THEN f.customer_id END) / COUNT(DISTINCT f.customer_id)) AS INTEGER) AS q1,
       CAST(ROUND(100.0 * COUNT(DISTINCT CASE WHEN v.q - f.q0 = 2 THEN f.customer_id END) / COUNT(DISTINCT f.customer_id)) AS INTEGER) AS q2
FROM first AS f
JOIN visits AS v ON v.customer_id = f.customer_id
WHERE f.q0 BETWEEN 2025 * 4 AND 2025 * 4 + 3
GROUP BY f.q0
ORDER BY f.q0;`
  });

  DESK.lab('pots-with-plants', {
    kind: 'sql',
    text: `<p>For every order (complete ones), the list <code>baskets</code> has each product group once. Work out the pair <b>Pots and Houseplants</b> in one row:</p>
<p><code>both</code> (orders with both), <code>support</code> (percent of all orders, one decimal), <code>confidence</code> (of the orders with pots, how many also have houseplants, in percent, one decimal) and <code>lift</code> (two decimals).</p>`,
    start: "WITH baskets AS (\n  SELECT DISTINCT o.order_id, p.category\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  JOIN products AS p ON p.product_id = l.product_id\n  WHERE o.status = 'complete'\n)\nSELECT category, COUNT(*) AS orders\nFROM baskets\nGROUP BY category;", tables: ['orders', 'order_lines', 'products'],
    goals: [
      { t: 'The pair in one row', sql: `WITH baskets AS (
  SELECT DISTINCT o.order_id, p.category
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete'
),
flags AS (
  SELECT order_id,
         MAX(category = 'Pots') AS pots,
         MAX(category = 'Houseplants') AS plants
  FROM baskets
  GROUP BY order_id
)
SELECT SUM(pots * plants) AS "both",
       ROUND(100.0 * SUM(pots * plants) / COUNT(*), 1) AS support,
       ROUND(100.0 * SUM(pots * plants) / SUM(pots), 1) AS confidence,
       ROUND(1.0 * SUM(pots * plants) * COUNT(*) / (SUM(pots) * SUM(plants)), 2) AS lift
FROM flags;` }
    ],
    ask: [
      { q: '44% of those who buy a pot also buy a houseplant. The lift is 0.98. What do you tell Rosa?', options: [['"Pots and plants belong together: 44%!"', 'How many buy a houseplant anyway? 44.5%.'], ['"Whoever buys a pot buys a houseplant exactly as often as everybody else. Nothing links them"', 'A surprise worth a sentence: perhaps the pots stand at the wrong end of the shop. All other pairs of groups are even below 1.'], ['"Pots keep people from buying plants"', 'Then the lift would be clearly below 1.']], answer: 1 }
    ],
    hint: 'A table with one row per order and two columns with 0 or 1 makes it easy: <code>MAX(category = \'Pots\')</code>. Then <code>SUM(pots * plants)</code> counts both.',
    solution: `WITH baskets AS (
  SELECT DISTINCT o.order_id, p.category
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete'
),
flags AS (
  SELECT order_id,
         MAX(category = 'Pots') AS pots,
         MAX(category = 'Houseplants') AS plants
  FROM baskets
  GROUP BY order_id
)
SELECT SUM(pots * plants) AS "both",
       ROUND(100.0 * SUM(pots * plants) / COUNT(*), 1) AS support,
       ROUND(100.0 * SUM(pots * plants) / SUM(pots), 1) AS confidence,
       ROUND(1.0 * SUM(pots * plants) * COUNT(*) / (SUM(pots) * SUM(plants)), 2) AS lift
FROM flags;`
  });
})();
