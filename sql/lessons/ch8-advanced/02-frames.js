window.LESSONS.push({
  id: 'frames',
  title: 'Running Totals and Frames',
  summary: 'Add ORDER BY inside OVER to get running totals, and use window frames (ROWS BETWEEN ...) for moving averages and sliding windows.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Running totals',
      html: `
        <p>Put <code>ORDER BY</code> inside OVER and an aggregate becomes <b>cumulative</b>: <code>SUM(x) OVER (ORDER BY date)</code> adds up everything from the first row to the current one.</p>`,
      examples: [
        { code: sql`WITH daily AS (
  SELECT o.order_date, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.order_date < '2024-04-01'
  GROUP BY o.order_date
)
SELECT order_date, revenue,
       SUM(revenue) OVER (ORDER BY order_date) AS running_total
FROM daily
ORDER BY order_date;` }
      ]
    },
    {
      heading: 'The window frame',
      html: `
        <p>With ORDER BY, each row's window is a <b>frame</b>: a range of rows around it. You can say exactly which:</p>
        <pre>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</pre>
        <table class="tbl">
          <tr><th>Boundary</th><th>Means</th></tr>
          <tr><td><code>UNBOUNDED PRECEDING</code></td><td>the first row of the partition</td></tr>
          <tr><td><code>n PRECEDING</code></td><td>n rows before</td></tr>
          <tr><td><code>CURRENT ROW</code></td><td>this row</td></tr>
          <tr><td><code>n FOLLOWING</code></td><td>n rows after</td></tr>
          <tr><td><code>UNBOUNDED FOLLOWING</code></td><td>the last row of the partition</td></tr>
        </table>
        <p>A 3-row <b>moving average</b> smooths out bumps: the average of this row and the two before.</p>`,
      examples: [
        { db: 'streaming', code: { sqlite: sql`WITH daily AS (
  SELECT date(played_at) AS day, COUNT(*) AS plays
  FROM plays
  WHERE played_at < '2025-01-15'
  GROUP BY date(played_at)
)
SELECT day, plays,
       ROUND(AVG(plays) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS moving_avg_3
FROM daily
ORDER BY day;`, postgres: sql`WITH daily AS (
  SELECT CAST(played_at AS DATE) AS day, COUNT(*) AS plays
  FROM plays
  WHERE played_at < '2025-01-15'
  GROUP BY CAST(played_at AS DATE)
)
SELECT day, plays,
       ROUND(AVG(plays) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 1) AS moving_avg_3
FROM daily
ORDER BY day;` } }
      ]
    },
    {
      heading: 'ROWS vs RANGE (the default frame)',
      html: `
        <p>If you give ORDER BY but no frame, the default is <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. <b>RANGE</b> treats rows with the <b>same ORDER BY value</b> as one step, so tied rows all get the same running total. <b>ROWS</b> counts physical rows one by one.</p>
        <p>Two orders on the same day show the difference:</p>`,
      examples: [
        { code: sql`SELECT id, order_date,
       COUNT(*) OVER (ORDER BY order_date) AS range_default,
       COUNT(*) OVER (ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_frame
FROM orders
WHERE order_date BETWEEN '2024-11-01' AND '2024-11-30'
ORDER BY order_date, id;` }
      ],
      tip: 'For running totals over unique dates, the default is fine. If the ORDER BY column can tie, say ROWS explicitly and add a tie-breaker (ORDER BY order_date, id).'
    },
    {
      heading: 'Running totals per group',
      html: `
        <p>Combine PARTITION BY and ORDER BY: the running total restarts in each partition. Here, each customer's spending builds up order by order:</p>`,
      examples: [
        { code: sql`WITH totals AS (
  SELECT o.id, o.customer_id, o.order_date, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.id, o.customer_id, o.order_date
)
SELECT customer_id, order_date, total,
       SUM(total) OVER (PARTITION BY customer_id ORDER BY order_date, id
                        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS spent_so_far
FROM totals
WHERE customer_id IN (1, 3)
ORDER BY customer_id, order_date;` }
      ]
    }
  ],
  mistakes: [
    'Expecting a running total without ORDER BY inside OVER: you get the grand total on every row.',
    'Using the default RANGE frame when the ORDER BY column has ties.',
    'Writing ROWS BETWEEN CURRENT ROW AND 2 PRECEDING (backwards): the start must come first.',
    'Forgetting PARTITION BY, so the running total doesn\'t restart for each group.'
  ],
  recap: [
    'SUM(x) OVER (ORDER BY ...) gives a running total.',
    'ROWS BETWEEN start AND end sets the frame; e.g. 2 PRECEDING AND CURRENT ROW.',
    'Default frame: RANGE ... CURRENT ROW, which lumps ties together.',
    'PARTITION BY restarts the running calculation per group.'
  ],
  exercises: [
    {
      id: 'frm-running-count',
      title: 'Running customer count',
      instructions: `<p>Show each customer's <code>name</code>, <code>joined</code> date and <code>members_so_far</code>: how many customers had joined up to and including that date. Sort by joined.</p>`,
      starter: sql`SELECT name, joined
FROM customers
ORDER BY joined;`,
      hint: 'COUNT(*) OVER (ORDER BY joined) AS members_so_far',
      solution: sql`SELECT name, joined, COUNT(*) OVER (ORDER BY joined) AS members_so_far
FROM customers
ORDER BY joined;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'frm-moving-avg',
      title: 'Moving average of order values',
      instructions: `<p>Using a CTE <code>totals</code> with each order's <code>id</code>, <code>order_date</code> and <code>total</code> (sum of its lines), show <code>id</code>, <code>total</code> and <code>avg_last_3</code>: the average total of this order and the <b>2 orders before it</b> (by order_date, then id), rounded to 2 decimals. Sort by order_date, then id.</p>`,
      starter: sql`WITH totals AS (
  SELECT o.id, o.order_date, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.id, o.order_date
)
SELECT id, total
FROM totals
ORDER BY order_date, id;`,
      hint: 'ROUND(AVG(total) OVER (ORDER BY order_date, id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_last_3',
      solution: sql`WITH totals AS (
  SELECT o.id, o.order_date, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.id, o.order_date
)
SELECT id, total,
       ROUND(AVG(total) OVER (ORDER BY order_date, id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_last_3
FROM totals
ORDER BY order_date, id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'frm-pct-of-total',
      title: 'Cumulative share',
      instructions: `<p>Sort books with a price by <b>stock value</b> (price × stock, biggest first, then id). Show <code>title</code>, <code>stock_value</code> and <code>cumulative_pct</code>: the running total of stock value as a percentage of the grand total, rounded to 1 decimal. (Hint: divide a running SUM by a <code>SUM(...) OVER ()</code>.)</p>`,
      starter: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE price IS NOT NULL
ORDER BY stock_value DESC, id;`,
      hint: 'ROUND(100.0 * SUM(price * stock) OVER (ORDER BY price * stock DESC, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(price * stock) OVER (), 1)',
      solution: sql`SELECT title, price * stock AS stock_value,
       ROUND(100.0 * SUM(price * stock) OVER (ORDER BY price * stock DESC, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
             / SUM(price * stock) OVER (), 1) AS cumulative_pct
FROM books
WHERE price IS NOT NULL
ORDER BY stock_value DESC, id;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does <code>SUM(x) OVER (ORDER BY d)</code> give?', options: ['The grand total', 'A running total in d order', 'The sum per d', 'An error'], answer: 1, explain: 'ORDER BY inside OVER makes it cumulative.' },
    { q: 'Which frame is a 3-row moving window ending at this row?', options: ['ROWS BETWEEN 3 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'ROWS 3', 'RANGE 3 FOLLOWING'], answer: 1, explain: 'Two before plus the current row = 3 rows.' },
    { q: 'Two rows tie on the ORDER BY date. With the default frame, their running totals are…', options: ['Different', 'The same', 'NULL', 'An error'], answer: 1, explain: 'RANGE treats ties as one step.' },
    { q: 'What makes a running total restart for each customer?', options: ['GROUP BY customer_id', 'PARTITION BY customer_id inside OVER', 'ORDER BY customer_id outside', 'DISTINCT'], answer: 1, explain: 'Each partition gets its own running total.' }
  ],
  project: {
    id: 'frm-monthly-growth',
    title: 'Project: Monthly revenue dashboard',
    instructions: `<p>Build a monthly revenue table for 2024:</p>
      <ul>
        <li><code>month</code> (text like <code>2024-03</code>) and <code>revenue</code> (sum of quantity × unit_price for non-cancelled orders that month)</li>
        <li><code>ytd</code>: year-to-date revenue (running total)</li>
        <li><code>avg_3m</code>: 3-month moving average, rounded to 2 decimals</li>
      </ul>
      <p>In month order.</p>`,
    starter: { sqlite: sql`SELECT strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY strftime('%Y-%m', o.order_date)
ORDER BY month;`, postgres: sql`SELECT to_char(o.order_date, 'YYYY-MM') AS month, SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY to_char(o.order_date, 'YYYY-MM')
ORDER BY month;` },
    hint: 'Put the monthly revenue in a CTE (filtering out cancelled orders), then SUM(revenue) OVER (ORDER BY month) AS ytd and ROUND(AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3m.',
    solution: {
      sqlite: sql`WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY strftime('%Y-%m', o.order_date)
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS ytd,
       ROUND(AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3m
FROM monthly
ORDER BY month;`,
      postgres: sql`WITH monthly AS (
  SELECT to_char(o.order_date, 'YYYY-MM') AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY to_char(o.order_date, 'YYYY-MM')
)
SELECT month, revenue,
       SUM(revenue) OVER (ORDER BY month) AS ytd,
       ROUND(AVG(revenue) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3m
FROM monthly
ORDER BY month;`
    },
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add each month\'s share of the year\'s revenue.']
  }
});
