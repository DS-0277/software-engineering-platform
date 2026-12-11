window.LESSONS.push({
  id: 'ctes',
  title: 'Common Table Expressions',
  summary: 'WITH gives a subquery a name at the top of your query, so complex questions read as clear, step-by-step recipes.',
  db: 'bookshop',
  sections: [
    {
      heading: 'WITH: name a step',
      html: `
        <p>A <b>common table expression</b> (CTE) is a derived table that you write <b>first</b> and give a name:</p>
        <pre>WITH order_totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT AVG(total) FROM order_totals;</pre>
        <p>It means exactly the same as putting the subquery in FROM, but it reads top to bottom: "first work out the order totals, then average them".</p>`,
      examples: [
        { code: sql`WITH order_totals AS (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT COUNT(*) AS orders, ROUND(AVG(total), 2) AS avg_order, MAX(total) AS biggest
FROM order_totals;` }
      ]
    },
    {
      heading: 'Several steps',
      html: `
        <p>List several CTEs separated by commas. Each one can use the ones before it. Your query becomes a recipe with named steps:</p>`,
      examples: [
        { code: sql`WITH order_totals AS (
  SELECT o.id, o.customer_id, SUM(oi.quantity * oi.unit_price) AS total
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY o.id, o.customer_id
),
customer_totals AS (
  SELECT customer_id, COUNT(*) AS orders, SUM(total) AS spent
  FROM order_totals
  GROUP BY customer_id
)
SELECT c.name, ct.orders, ct.spent
FROM customer_totals ct
JOIN customers c ON c.id = ct.customer_id
ORDER BY ct.spent DESC
LIMIT 5;` }
      ]
    },
    {
      heading: 'Using a CTE more than once',
      html: `
        <p>A CTE can be used several times in the main query, which saves repeating a subquery. Here <code>genre_stats</code> is used once for each book (joined) and once to find the best genre:</p>`,
      examples: [
        { code: sql`WITH genre_stats AS (
  SELECT genre, AVG(price) AS avg_price
  FROM books
  WHERE genre IS NOT NULL
  GROUP BY genre
)
SELECT b.title, b.genre, b.price, ROUND(g.avg_price, 2) AS genre_avg
FROM books b
JOIN genre_stats g ON g.genre = b.genre
WHERE g.avg_price = (SELECT MAX(avg_price) FROM genre_stats)
ORDER BY b.price DESC;` }
      ]
    },
    {
      heading: 'CTE or subquery?',
      html: `
        <p>Both give the same results, and modern SQLite and PostgreSQL usually run them equally fast. Choose by readability:</p>
        <ul>
          <li>A tiny one-off filter: a subquery is fine.</li>
          <li>Two or more steps, or a step you use twice: CTEs, with good names.</li>
        </ul>
        <p>CTEs also unlock <b>recursive</b> queries (walking trees like the org chart), which you'll meet in Chapter 8.</p>`,
      examples: []
    }
  ],
  mistakes: [
    'A comma after the last CTE, before the main SELECT.',
    'Writing WITH again before each CTE. One WITH, then name AS (...), name AS (...).',
    'Forgetting that a CTE only exists for the one statement it belongs to.'
  ],
  recap: [
    'WITH name AS (query) names a step; the main query uses it like a table.',
    'Separate several CTEs with commas; later ones can use earlier ones.',
    'A CTE can be used more than once in the query.',
    'Choose CTEs when they make the query easier to read.'
  ],
  exercises: [
    {
      id: 'cte-rewrite',
      title: 'Rewrite as a CTE',
      instructions: `<p>Rewrite this derived-table query using <code>WITH</code>. The result must stay the same: <code>title</code> and <code>stock_value</code> of books worth more than 120 in stock, highest first.</p>`,
      starter: sql`SELECT title, stock_value
FROM (SELECT title, price * stock AS stock_value FROM books) AS v
WHERE stock_value > 120
ORDER BY stock_value DESC;`,
      hint: 'WITH v AS (SELECT title, price * stock AS stock_value FROM books) SELECT title, stock_value FROM v WHERE ...',
      solution: sql`WITH v AS (
  SELECT title, price * stock AS stock_value
  FROM books
)
SELECT title, stock_value
FROM v
WHERE stock_value > 120
ORDER BY stock_value DESC;`,
      tests: `await expectSolution({ ordered: true });
test('Uses WITH', () => assert(/^\\s*WITH\\b/i.test(code.replace(/--.*$/gm, '')), 'Start the query with WITH.'));`
    },
    {
      id: 'cte-busy-months',
      title: 'Above-average months',
      instructions: `<p>With a CTE <code>monthly</code> that counts orders per month (as <code>month</code> text like <code>2024-03</code> and <code>orders</code>), show the months with <b>more orders than the average month</b>. In time order.</p>`,
      starter: sql`SELECT order_date
FROM orders;`,
      hint: { sqlite: "WITH monthly AS (SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders FROM orders GROUP BY strftime('%Y-%m', order_date)) SELECT month, orders FROM monthly WHERE orders > (SELECT AVG(orders) FROM monthly) ORDER BY month", postgres: "WITH monthly AS (SELECT to_char(order_date, 'YYYY-MM') AS month, COUNT(*) AS orders FROM orders GROUP BY to_char(order_date, 'YYYY-MM')) SELECT month, orders FROM monthly WHERE orders > (SELECT AVG(orders) FROM monthly) ORDER BY month" },
      solution: {
        sqlite: sql`WITH monthly AS (
  SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders
  FROM orders
  GROUP BY strftime('%Y-%m', order_date)
)
SELECT month, orders
FROM monthly
WHERE orders > (SELECT AVG(orders) FROM monthly)
ORDER BY month;`,
        postgres: sql`WITH monthly AS (
  SELECT to_char(order_date, 'YYYY-MM') AS month, COUNT(*) AS orders
  FROM orders
  GROUP BY to_char(order_date, 'YYYY-MM')
)
SELECT month, orders
FROM monthly
WHERE orders > (SELECT AVG(orders) FROM monthly)
ORDER BY month;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cte-two-steps',
      title: 'Two steps: lines, then customers',
      instructions: `<p>Write two CTEs: <code>lines</code> (each order line with its <code>customer_id</code> and <code>amount</code> = quantity × unit_price), then <code>per_customer</code> (customer_id and total <code>spent</code>). Finally show <code>name</code> and <code>spent</code> for the <b>top 3</b> customers.</p>`,
      starter: sql`WITH lines AS (
  SELECT o.customer_id, oi.quantity * oi.unit_price AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
)
SELECT * FROM lines;`,
      hint: 'per_customer AS (SELECT customer_id, SUM(amount) AS spent FROM lines GROUP BY customer_id), then join to customers, ORDER BY spent DESC LIMIT 3',
      solution: sql`WITH lines AS (
  SELECT o.customer_id, oi.quantity * oi.unit_price AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
),
per_customer AS (
  SELECT customer_id, SUM(amount) AS spent
  FROM lines
  GROUP BY customer_id
)
SELECT c.name, p.spent
FROM per_customer p
JOIN customers c ON c.id = p.customer_id
ORDER BY p.spent DESC
LIMIT 3;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What keyword starts a CTE?', options: ['CTE', 'WITH', 'DEFINE', 'LET'], answer: 1, explain: 'WITH name AS (...).' },
    { q: 'How do you separate two CTEs?', options: ['A semicolon', 'A comma', 'Another WITH', 'AND'], answer: 1, explain: 'WITH a AS (...), b AS (...) SELECT ...' },
    { q: 'Can a later CTE use an earlier one?', options: ['Yes', 'No', 'Only in PostgreSQL', 'Only if recursive'], answer: 0, explain: 'That is how you build step-by-step recipes.' },
    { q: 'How long does a CTE last?', options: ['Until the database closes', 'For the one statement it belongs to', 'Until you DROP it', 'For the session'], answer: 1, explain: 'It is part of a single query. (For something that lasts, see views in Chapter 8.)' }
  ],
  project: {
    id: 'cte-customer-tiers',
    title: 'Project: Loyalty tiers',
    instructions: `<p>Put every customer into a loyalty tier based on how much they've spent on <b>non-cancelled</b> orders:</p>
      <ul>
        <li><code>'Gold'</code>: £50 or more</li>
        <li><code>'Silver'</code>: £25 or more</li>
        <li><code>'Bronze'</code>: anything above 0</li>
        <li><code>'New'</code>: nothing spent yet</li>
      </ul>
      <p>Show <code>name</code>, <code>spent</code> (0 when nothing) and <code>tier</code>. Use CTEs for the steps. Sort by spent, highest first, then name.</p>`,
    starter: sql`WITH spend AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.customer_id
)
SELECT * FROM spend;`,
    hint: "Filter status <> 'cancelled' inside spend; then LEFT JOIN customers to spend, COALESCE(s.spent, 0) AS spent, and a CASE for the tier.",
    solution: sql`WITH spend AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status <> 'cancelled'
  GROUP BY o.customer_id
),
tiers AS (
  SELECT c.name, COALESCE(s.spent, 0) AS spent
  FROM customers c
  LEFT JOIN spend s ON s.customer_id = c.id
)
SELECT name, spent,
       CASE WHEN spent >= 50 THEN 'Gold'
            WHEN spent >= 25 THEN 'Silver'
            WHEN spent > 0 THEN 'Bronze'
            ELSE 'New' END AS tier
FROM tiers
ORDER BY spent DESC, name;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Count how many customers are in each tier.']
  }
});
