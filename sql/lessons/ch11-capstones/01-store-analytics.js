// "sales" = the order lines that count as revenue (cancelled orders never do)
var STORE_MONTH = { sqlite: "strftime('%Y-%m', o.order_date)", postgres: "to_char(o.order_date, 'YYYY-MM')" };
function storeSql(s) { return { sqlite: s.replace(/MONTH\(o\)/g, STORE_MONTH.sqlite), postgres: s.replace(/MONTH\(o\)/g, STORE_MONTH.postgres) }; }

window.LESSONS.push({
  id: 'capstone-store',
  title: 'Capstone 1: Online Store Analytics',
  summary: 'Answer ten business questions for the bookshop owner: revenue by month, best customers, repeat buyers, books that never sell, growth and more, ending with a one-query dashboard.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Welcome to the capstones',
      html: `
        <p>You've learned SQL piece by piece. Now you'll use it the way analysts and developers do: on whole problems. There are three capstones:</p>
        <ol>
          <li><b>Online Store Analytics</b> (this one): ten questions from the bookshop owner, answered with joins, aggregates, CTEs and window functions.</li>
          <li><b>Library Management System</b>: design a database from a written brief, then write the transactions, triggers and indexes that run it.</li>
          <li><b>Music Streaming Insights</b>: active users, streaks, cohorts and a JSON export from the play history.</li>
        </ol>
        <p>Each capstone has worked steps, then <b>milestones</b> (graded like exercises) and a final project. Use the Tables button often, and build every answer in small CTE steps.</p>`
    },
    {
      heading: 'The owner\'s questions',
      html: `
        <p>The bookshop owner wants answers to these questions about 2024:</p>
        <ol>
          <li>How much did we sell each month?</li>
          <li>Which month was our best?</li>
          <li>What does an average order look like?</li>
          <li>Who are our five best customers? <i>(milestone 1)</i></li>
          <li>How many customers came back for a second order? <i>(milestone 2)</i></li>
          <li>Which books have never sold? <i>(milestone 3)</i></li>
          <li>How did revenue change month over month? <i>(milestone 4)</i></li>
          <li>What is the best seller in each genre? <i>(milestone 5)</i></li>
          <li>Which genres bring in the money? <i>(milestone 6)</i></li>
          <li>Can we have it all on one dashboard? <i>(final project)</i></li>
        </ol>
        <p>One rule for every question: <b>cancelled orders never count</b> as sales.</p>`
    },
    {
      heading: 'Step 1: A reusable "sales" step',
      html: `
        <p>Almost every question starts from the same rows: order lines of non-cancelled orders, with their revenue. Write that once as a CTE and build on it. Questions 1 and 2:</p>`,
      examples: [
        { code: storeSql(`WITH sales AS (
  SELECT o.id AS order_id, o.customer_id, o.order_date,
         MONTH(o) AS month,
         oi.book_id, oi.quantity, oi.quantity * oi.unit_price AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
)
SELECT month, COUNT(DISTINCT order_id) AS orders, SUM(revenue) AS revenue
FROM sales
GROUP BY month
ORDER BY revenue DESC;`) }
      ]
    },
    {
      heading: 'Step 2: Order-level numbers',
      html: `
        <p>Question 3 needs one row per <b>order</b> first (its total and number of copies), then averages over orders. Averaging the order lines directly would weight big orders wrongly.</p>`,
      examples: [
        { code: sql`WITH order_totals AS (
  SELECT o.id, SUM(oi.quantity) AS copies, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY o.id
)
SELECT COUNT(*) AS orders,
       ROUND(AVG(total), 2) AS avg_order_value,
       ROUND(AVG(copies), 2) AS avg_copies,
       MAX(total) AS biggest_order
FROM order_totals;` }
      ]
    },
    {
      heading: 'Step 3: Check your answers',
      html: `
        <p>Analysts sanity-check every number: does the monthly revenue add up to the yearly total? Do customer totals add up too? When two routes give the same total, you can trust both.</p>`,
      examples: [
        { code: sql`SELECT
  (SELECT SUM(oi.quantity * oi.unit_price)
     FROM orders o JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status <> 'cancelled') AS total_from_lines,
  (SELECT SUM(t) FROM (
     SELECT SUM(oi.quantity * oi.unit_price) AS t
     FROM orders o JOIN order_items oi ON oi.order_id = o.id
     WHERE o.status <> 'cancelled'
     GROUP BY o.customer_id) per_customer) AS total_from_customers;` }
      ]
    }
  ],
  mistakes: [
    'Forgetting to leave out cancelled orders in one of the steps.',
    'Averaging order lines when the question is about orders.',
    'Counting orders with COUNT(*) after joining order_items (use COUNT(DISTINCT order_id)).',
    'Answering with numbers you never cross-checked.'
  ],
  recap: [
    'Start from one shared CTE (here: sales) and build each answer on it.',
    'Get the grain right: lines, orders, customers or months.',
    'Window functions answer growth and best-in-group questions.',
    'Cross-check totals two ways.'
  ],
  exercises: [
    {
      id: 'cap1-best-customers',
      title: 'Milestone 1: Best customers',
      instructions: `<p>List the <b>five</b> customers who spent the most (non-cancelled orders): <code>name</code>, <code>orders</code> (number of distinct orders) and <code>spent</code>. Highest spent first, then name.</p>`,
      starter: sql`SELECT c.name
FROM customers c
LIMIT 5;`,
      hint: 'Join customers, orders and order_items; COUNT(DISTINCT o.id) for orders; SUM(quantity * unit_price) for spent.',
      solution: sql`SELECT c.name,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY c.id, c.name
ORDER BY spent DESC, c.name
LIMIT 5;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap1-repeat-rate',
      title: 'Milestone 2: Repeat buyers',
      instructions: `<p>Of the customers with at least one non-cancelled order, how many placed <b>two or more</b>? Show <code>buyers</code>, <code>repeat_buyers</code> and <code>repeat_rate</code> (percent, rounded to 1 place).</p>`,
      starter: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE status <> 'cancelled'
GROUP BY customer_id;`,
      hint: 'Put the starter in a CTE, then COUNT(*), SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END), and 100.0 * … / COUNT(*).',
      solution: sql`WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS orders
  FROM orders
  WHERE status <> 'cancelled'
  GROUP BY customer_id
)
SELECT COUNT(*) AS buyers,
       SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,
       ROUND(100.0 * SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS repeat_rate
FROM per_customer;`,
      tests: `await expectSolution();`
    },
    {
      id: 'cap1-never-sold',
      title: 'Milestone 3: Books that never sold',
      instructions: `<p>Which books have <b>never</b> been part of a non-cancelled order? Show <code>id</code>, <code>title</code> and <code>stock</code>, by id. (A book only in cancelled orders counts as never sold.)</p>`,
      starter: sql`SELECT id, title, stock
FROM books
ORDER BY id;`,
      hint: "NOT EXISTS (SELECT 1 FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE oi.book_id = b.id AND o.status <> 'cancelled')",
      solution: sql`SELECT b.id, b.title, b.stock
FROM books b
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status <> 'cancelled'
)
ORDER BY b.id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap1-growth',
      title: 'Milestone 4: Month over month',
      instructions: `<p>For each month of 2024 show <code>month</code> (as <code>YYYY-MM</code>), <code>revenue</code>, <code>previous</code> (last month's revenue) and <code>change_pct</code> (the change in percent, rounded to 1 place; NULL for the first month). Cancelled orders don't count. Sort by month.</p>`,
      starter: storeSql(`SELECT MONTH(o) AS month, SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY MONTH(o)
ORDER BY month;`),
      hint: 'Put the starter in a CTE called monthly, then LAG(revenue) OVER (ORDER BY month).',
      solution: storeSql(`WITH monthly AS (
  SELECT MONTH(o) AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY MONTH(o)
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS previous,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS change_pct
FROM monthly
ORDER BY month;`),
      tests: `await expectSolution({ ordered: true });
test('Uses LAG', () => assert(uses('LAG'), 'Use LAG to get the previous month.'));`
    },
    {
      id: 'cap1-genre-best',
      title: 'Milestone 5: Best seller per genre',
      instructions: `<p>For each genre, find the book that sold the most <b>copies</b> (non-cancelled orders; ties broken by title). Show <code>genre</code>, <code>title</code> and <code>copies</code>, by genre.</p>`,
      starter: sql`SELECT b.genre, b.title, SUM(oi.quantity) AS copies
FROM books b
JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.genre, b.title;`,
      hint: 'Filter cancelled orders, then ROW_NUMBER() OVER (PARTITION BY genre ORDER BY copies DESC, title) and keep 1.',
      solution: sql`WITH book_sales AS (
  SELECT b.genre, b.title, SUM(oi.quantity) AS copies
  FROM books b
  JOIN order_items oi ON oi.book_id = b.id
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status <> 'cancelled'
  GROUP BY b.id, b.genre, b.title
),
ranked AS (
  SELECT genre, title, copies,
         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY copies DESC, title) AS rn
  FROM book_sales
)
SELECT genre, title, copies
FROM ranked
WHERE rn = 1
ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cap1-genre-share',
      title: 'Milestone 6: Revenue by genre',
      instructions: `<p>Show each genre's <code>revenue</code> and its <code>share_pct</code> of all revenue (rounded to 1 place), highest first. Cancelled orders don't count.</p>`,
      starter: sql`SELECT b.genre, SUM(oi.quantity * oi.unit_price) AS revenue
FROM books b
JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.genre;`,
      hint: 'SUM(revenue) OVER () is the grand total on every row.',
      solution: sql`WITH genre_revenue AS (
  SELECT b.genre, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM books b
  JOIN order_items oi ON oi.book_id = b.id
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status <> 'cancelled'
  GROUP BY b.genre
)
SELECT genre, revenue,
       ROUND(100.0 * revenue / SUM(revenue) OVER (), 1) AS share_pct
FROM genre_revenue
ORDER BY revenue DESC;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Why build every answer on one shared "sales" CTE?', options: ['It is required by SQL', 'The rules (like leaving out cancelled orders) live in one place', 'It makes queries shorter to type only', 'CTEs are always faster'], answer: 1, explain: 'One definition, used everywhere, means consistent numbers.' },
    { q: 'After joining orders to order_items, how do you count orders?', options: ['COUNT(*)', 'COUNT(DISTINCT o.id)', 'SUM(o.id)', 'MAX(o.id)'], answer: 1, explain: 'Each order appears once per line.' },
    { q: 'SUM(revenue) OVER () gives…', options: ['A running total', 'The grand total on every row', 'The previous row', 'An error without PARTITION BY'], answer: 1, explain: 'An empty OVER () is the whole result.' },
    { q: 'A good way to trust a total is to…', options: ['Round it', 'Get it two different ways and compare', 'Use DISTINCT', 'Sort it'], answer: 1, explain: 'Cross-checks catch join and filter mistakes.' }
  ],
  project: {
    id: 'cap1-dashboard',
    title: 'Final project: The owner\'s dashboard',
    instructions: `<p>Build a one-row dashboard for 2024 with these columns (cancelled orders never count):</p>
      <ul>
        <li><code>revenue</code>: total revenue</li>
        <li><code>orders</code>: number of orders</li>
        <li><code>customers</code>: number of different customers who ordered</li>
        <li><code>avg_order_value</code>: revenue per order, rounded to 2</li>
        <li><code>best_month</code>: the <code>YYYY-MM</code> with the highest revenue</li>
        <li><code>top_customer</code>: the name of the customer who spent most</li>
      </ul>
      <p>Use CTEs: one for the sales lines, and small ones for each piece.</p>`,
    starter: sql`WITH sales AS (
  SELECT o.id AS order_id, o.customer_id, o.order_date, oi.quantity * oi.unit_price AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
)
SELECT SUM(revenue) AS revenue
FROM sales;`,
    hint: 'Make CTEs totals (one row), by_month (ORDER BY revenue DESC LIMIT 1) and by_customer (same), then CROSS JOIN the three one-row results.',
    solution: storeSql(`WITH sales AS (
  SELECT o.id AS order_id, o.customer_id, MONTH(o) AS month,
         oi.quantity * oi.unit_price AS revenue
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
),
totals AS (
  SELECT SUM(revenue) AS revenue,
         COUNT(DISTINCT order_id) AS orders,
         COUNT(DISTINCT customer_id) AS customers
  FROM sales
),
best_month AS (
  SELECT month FROM sales GROUP BY month ORDER BY SUM(revenue) DESC LIMIT 1
),
top_customer AS (
  SELECT c.name
  FROM sales s JOIN customers c ON c.id = s.customer_id
  GROUP BY c.id, c.name
  ORDER BY SUM(s.revenue) DESC
  LIMIT 1
)
SELECT t.revenue, t.orders, t.customers,
       ROUND(t.revenue / t.orders, 2) AS avg_order_value,
       m.month AS best_month,
       c.name AS top_customer
FROM totals t
CROSS JOIN best_month m
CROSS JOIN top_customer c;`),
    tests: `await expectSolution();
test('Built from CTEs', () => assert(uses('WITH'), 'Build the dashboard from CTEs.'));`,
    stretch: ['Add the repeat-purchase rate from milestone 2 as another column.']
  }
});
