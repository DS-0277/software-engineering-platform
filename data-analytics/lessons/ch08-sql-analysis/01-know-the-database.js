window.LESSONS.push({
  id: 'know-the-database',
  title: 'Getting to know a database',
  summary: 'Grain, keys and row counts in tables you did not design.',
  sections: [
    {
      heading: 'The first hour with a new database',
      html: `
<p>A spreadsheet shows you everything. A database shows you nothing until you ask. So the first questions aren't about sales, but about the database itself:</p>
<ol><li><b>Which tables are there?</b> Look at the names, the columns and the first rows.</li><li><b>How many rows</b> does each have, and does this fit what you know about the company?</li><li><b>What is one row?</b> This is the <b>grain</b> from Chapter 3: one order, one product in an order, one shop in one month.</li><li><b>What is the key?</b> The column (or columns) that name each row exactly once.</li><li><b>From when to when</b> does the data run?</li><li><b>Which special values</b> exist: cancelled, test, empty?</li></ol>
<p>These six answers belong at the top of your notes. You will look at them every week.</p>
`
    },
    {
      heading: 'Three queries that you always need',
      html: `
<p>If the first query gives two different numbers, <code>order_id</code> isn't the key, and one row is something else than you thought. <code>COUNT(*)</code> counts rows, <code>COUNT(column)</code> counts only rows where something stands in the column. The difference is the number of gaps.</p>
`,
      examples: [
        { caption: 'How many rows, and is the key really unique?', noRun: true, lang: 'sql', code: `SELECT COUNT(*) AS rows_total,
       COUNT(DISTINCT order_id) AS different_ids
FROM orders;` },
        { caption: 'From when to when, and how many gaps?', noRun: true, lang: 'sql', code: `SELECT MIN(order_date) AS first_day,
       MAX(order_date) AS last_day,
       COUNT(*) - COUNT(customer_id) AS without_customer
FROM orders;` },
        { caption: 'Which values occur, and how often?', noRun: true, lang: 'sql', code: `SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY orders DESC;` }
      ],
      tip: 'This chapter builds on <code>SELECT</code>, <code>WHERE</code>, <code>GROUP BY</code> and <code>JOIN</code>. If these words are new, do the first chapters of the <a href="../sql/">SQL course</a> first, then come back.'
    },
    {
      heading: 'What isn\'t in the data model',
      html: `
<p>Nobody tells you that cancelled orders are still in the table, with all their lines. Or that a quantity can be returned later. Or that <code>discount</code> is a share (0.2), not dollars.</p>
<p>You find such rules in two ways: by looking at rare values, and by asking the person who enters the data. Write them down as sentences: <i>"Sales = quantity × unit price × (1 − discount), only for orders with status 'complete'."</i> This sentence is the most valuable thing you take from the first day.</p>
`
    }
  ],
  exercises: [
    {
      id: 'know-the-database-1',
      title: 'Three keys, three grains',
      instructions: `<p>Click <b>Tables</b> and look at the columns. Then write <b>one</b> query with one row that has these three columns:</p>
<ol><li>the number of rows in <code>order_lines</code></li><li>the number of different <code>order_id</code> in it</li><li>the number of rows <b>without</b> a delivery date in <code>orders</code> of the shop 4 (Online)</li></ol>
<p>Tip: a small query in brackets can stand in the place of a column: <code>(SELECT COUNT(*) FROM ...)</code>.</p>`,
      kind: 'sql',
      start: 'SELECT\n  (SELECT COUNT(*) FROM order_lines) AS line_rows,\n  0 AS different_orders,\n  0 AS online_not_delivered;',
      goals: [
      { t: 'The three numbers are right', sql: `SELECT
  (SELECT COUNT(*) FROM order_lines) AS line_rows,
  (SELECT COUNT(DISTINCT order_id) FROM order_lines) AS different_orders,
  (SELECT COUNT(*) - COUNT(delivered) FROM orders WHERE shop_id = 4) AS online_not_delivered;` }
    ],
      ask: [
      { q: 'What is one row in <code>order_lines</code>?', options: [['One product', 'There are only 37 products.'], ['One product in one order', 'Right. An order with three products has three rows.'], ['One order', 'There are 31,479 rows, but only 16,699 different orders.']], answer: 1 }
    ],
      hint: '<code>(SELECT COUNT(*) - COUNT(delivered) FROM orders WHERE shop_id = 4)</code>',
      solution: `SELECT
  (SELECT COUNT(*) FROM order_lines) AS line_rows,
  (SELECT COUNT(DISTINCT order_id) FROM order_lines) AS different_orders,
  (SELECT COUNT(*) - COUNT(delivered) FROM orders WHERE shop_id = 4) AS online_not_delivered;`
    },
    {
      id: 'know-the-database-2',
      title: 'What is the grain?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One row per event', 'One row per thing', 'One row per thing and month'],
      items: [
      { text: 'orders', bucket: 'One row per event', why: 'Each purchase is an event at a point in time.' },
      { text: 'order_lines', bucket: 'One row per event', why: 'A finer event: one product in a purchase.' },
      { text: 'customers', bucket: 'One row per thing', why: 'A person, no matter how often they buy.' },
      { text: 'products', bucket: 'One row per thing', why: 'One plant or pot, with its price.' },
      { text: 'targets', bucket: 'One row per thing and month', why: 'One target per shop and month.' },
      { text: 'stock', bucket: 'One row per thing and month', why: 'The stock of each product, counted at the end of each month.' }
    ]
    }
  ],
  quiz: [
    { q: '<code>COUNT(*)</code> gives 16,699 and <code>COUNT(customer_id)</code> gives 11,845. What does this mean?', options: ['There are 11,845 customers', 'In 4,854 orders the customer is missing', '4,854 rows are double', 'The database is damaged'], answer: 1, explain: '<code>COUNT(column)</code> skips the empty cells.' },
    { q: 'How do you check that a column is really the key?', options: ['Sort it and look', 'Compare the number of rows with the number of different values', 'Ask whether the name ends with "_id"', 'Look at the first ten rows'], answer: 1, explain: 'If the two numbers are equal and no value is empty, it is the key.' },
    { q: 'Which sentence helps most on the second day?', options: ['"The database has eight tables."', '"The largest table has 31,479 rows."', '"Sales = quantity × unit price × (1 − discount), without cancelled orders."', '"Dates are written year-month-day."'], answer: 2, explain: 'A definition that everybody uses the same way.' }
  ],
  project:
  {
    id: 'know-the-database-p',
    title: 'The fact sheet',
    instructions: `<p>Write one query that gives a small fact sheet: one row per <b>shop</b>, with</p>
<ol><li><code>shop</code> (the name)</li><li><code>orders</code>: number of all orders</li><li><code>cancelled</code>: how many of them were cancelled</li><li><code>first_day</code>: the first order</li><li><code>without_customer</code>: share of the orders without a customer, as a percentage rounded to 1 decimal</li></ol>
<p>Sorted by <code>shop_id</code>.</p>`,
    kind: 'sql',
    start: 'SELECT s.shop,\n       COUNT(*) AS orders\nFROM orders AS o\nJOIN shops AS s ON s.shop_id = o.shop_id\nGROUP BY s.shop_id, s.shop\nORDER BY s.shop_id;',
    goals: [
    { t: 'The five columns are right for all four shops', sql: `SELECT s.shop,
       COUNT(*) AS orders,
       SUM(o.status = 'cancelled') AS cancelled,
       MIN(o.order_date) AS first_day,
       ROUND(100.0 * (COUNT(*) - COUNT(o.customer_id)) / COUNT(*), 1) AS without_customer
FROM orders AS o
JOIN shops AS s ON s.shop_id = o.shop_id
GROUP BY s.shop_id, s.shop
ORDER BY s.shop_id;`, ordered: true }
  ],
    ask: [
    { q: 'Why does Online have no order without a customer?', options: [['Because it has the fewest orders', 'The number has nothing to do with it.'], ['The filter leaves them out', 'There is no filter in the query.'], ['Whoever orders online has to give a name and an address', 'The gap has a reason. For questions about customers, shop orders are only partly visible.']], answer: 2 }
  ],
    hint: '<code>SUM(CASE WHEN o.status = \'cancelled\' THEN 1 ELSE 0 END)</code> counts only the cancelled ones. For the share, multiply by <code>100.0</code>, not by <code>100</code>, or whole numbers are divided.',
    solution: `SELECT s.shop,
       COUNT(*) AS orders,
       SUM(o.status = 'cancelled') AS cancelled,
       MIN(o.order_date) AS first_day,
       ROUND(100.0 * (COUNT(*) - COUNT(o.customer_id)) / COUNT(*), 1) AS without_customer
FROM orders AS o
JOIN shops AS s ON s.shop_id = o.shop_id
GROUP BY s.shop_id, s.shop
ORDER BY s.shop_id;`
  }
});
