window.LESSONS.push({
  id: 'advanced-agg',
  title: 'Advanced Aggregation',
  summary: 'DISTINCT inside aggregates, joining text from a group into a list, conditional aggregation to build pivot tables, and the FILTER clause.',
  db: 'bookshop',
  sections: [
    {
      heading: 'DISTINCT inside an aggregate',
      html: `
        <p>You've met <code>COUNT(DISTINCT col)</code>. DISTINCT works in <code>SUM</code> and <code>AVG</code> too, adding each different value only once. It's mostly useful for counting: "how many different customers ordered each month?"</p>`,
      examples: [
        { code: { sqlite: sql`SELECT strftime('%Y-%m', order_date) AS month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS customers
FROM orders
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month
LIMIT 6;`, postgres: sql`SELECT to_char(order_date, 'YYYY-MM') AS month,
       COUNT(*) AS orders,
       COUNT(DISTINCT customer_id) AS customers
FROM orders
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month
LIMIT 6;` } }
      ]
    },
    {
      heading: 'A list of values per group',
      html: `
        <p>Sometimes you want the group's values joined into one piece of text, like "every title in this genre".</p>
        <table class="tbl">
          <tr><th><span class="engine-tag sqlite">SQLite</span></th><td><code>group_concat(title, ', ')</code></td></tr>
          <tr><th><span class="engine-tag postgres">PostgreSQL</span></th><td><code>string_agg(title, ', ')</code></td></tr>
        </table>
        <p>Both accept an <code>ORDER BY</code> inside the brackets to control the order of the list. (SQLite 3.44+ also understands <code>string_agg</code>, but <code>group_concat</code> is the name you'll see in SQLite code.)</p>`,
      examples: [
        { code: { sqlite: sql`SELECT genre, group_concat(title, ', ' ORDER BY title) AS titles
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`, postgres: sql`SELECT genre, string_agg(title, ', ' ORDER BY title) AS titles
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;` } }
      ]
    },
    {
      heading: 'Conditional aggregation: pivot tables',
      html: `
        <p>Put a CASE <b>inside</b> an aggregate to count or sum only some rows of each group. Each CASE becomes its own column. This turns rows into columns, called a <b>pivot</b>:</p>
        <pre>SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered</pre>
        <p>This works on every SQL database.</p>`,
      examples: [
        { caption: 'Orders per customer, split by status:', code: sql`SELECT customer_id,
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped,
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM orders
GROUP BY customer_id
ORDER BY customer_id;` }
      ]
    },
    {
      heading: 'The FILTER clause',
      html: `
        <p>Standard SQL has a neater way to write the same thing: <code>COUNT(*) FILTER (WHERE condition)</code>. Both SQLite and PostgreSQL support it.</p>`,
      examples: [
        { code: sql`SELECT genre,
       COUNT(*) AS books,
       COUNT(*) FILTER (WHERE stock = 0) AS sold_out,
       SUM(stock) FILTER (WHERE price < 10) AS cheap_copies
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;` }
      ],
      tip: 'FILTER is not available in every database (MySQL lacks it). SUM(CASE ...) works everywhere.'
    }
  ],
  mistakes: [
    'Using group_concat on PostgreSQL or string_agg on old SQLite.',
    'Writing ELSE NULL in a SUM(CASE ...) pivot and getting NULL instead of 0 for empty groups. Use ELSE 0.',
    'Forgetting that COUNT(CASE WHEN ... THEN 1 END) counts non-NULLs: without ELSE that works, but with ELSE 0 it counts everything!'
  ],
  recap: [
    'COUNT(DISTINCT col) counts different values per group.',
    'group_concat (SQLite) / string_agg (PostgreSQL) join a group\'s values into text.',
    'SUM(CASE WHEN ... THEN 1 ELSE 0 END) counts some rows per group: the pivot pattern.',
    'COUNT(*) FILTER (WHERE ...) is the standard shorthand.'
  ],
  exercises: [
    {
      id: 'adv-authors-per-genre',
      title: 'Authors per genre',
      instructions: `<p>For each genre (not NULL), show <code>genre</code>, <code>books</code> and <code>authors</code> (how many different authors). Sort by genre.</p>`,
      starter: sql`SELECT genre, COUNT(*) AS books, COUNT(author_id) AS authors
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`,
      hint: 'COUNT(DISTINCT author_id)',
      solution: sql`SELECT genre, COUNT(*) AS books, COUNT(DISTINCT author_id) AS authors
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'adv-list-cities',
      title: 'Who lives where?',
      instructions: `<p>For each city (not NULL), show <code>city</code> and <code>names</code>: the customers' names joined with <code>', '</code> in alphabetical order. Sort by city.</p>`,
      starter: sql`SELECT city, name
FROM customers
WHERE city IS NOT NULL
ORDER BY city, name;`,
      hint: { sqlite: "group_concat(name, ', ' ORDER BY name) AS names ... GROUP BY city", postgres: "string_agg(name, ', ' ORDER BY name) AS names ... GROUP BY city" },
      solution: {
        sqlite: sql`SELECT city, group_concat(name, ', ' ORDER BY name) AS names
FROM customers
WHERE city IS NOT NULL
GROUP BY city
ORDER BY city;`,
        postgres: sql`SELECT city, string_agg(name, ', ' ORDER BY name) AS names
FROM customers
WHERE city IS NOT NULL
GROUP BY city
ORDER BY city;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'adv-pivot-status',
      title: 'Status pivot per month',
      instructions: `<p>For each month of <b>2024</b> (<code>month</code> as text like <code>2024-03</code>), show <code>delivered</code> and <code>other</code>: how many orders were delivered, and how many were not. Use conditional aggregation. In time order.</p>`,
      starter: { sqlite: sql`SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS delivered
FROM orders
WHERE order_date < '2025-01-01'
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;`, postgres: sql`SELECT to_char(order_date, 'YYYY-MM') AS month, COUNT(*) AS delivered
FROM orders
WHERE order_date < '2025-01-01'
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;` },
      hint: "SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered, SUM(CASE WHEN status <> 'delivered' THEN 1 ELSE 0 END) AS other",
      solution: {
        sqlite: sql`SELECT strftime('%Y-%m', order_date) AS month,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status <> 'delivered' THEN 1 ELSE 0 END) AS other
FROM orders
WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;`,
        postgres: sql`SELECT to_char(order_date, 'YYYY-MM') AS month,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       SUM(CASE WHEN status <> 'delivered' THEN 1 ELSE 0 END) AS other
FROM orders
WHERE order_date >= '2024-01-01' AND order_date < '2025-01-01'
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'adv-filter',
      title: 'With FILTER',
      instructions: `<p>Using <code>FILTER</code>, show per <code>genre</code> (not NULL): <code>books</code>, <code>before_1950</code> (published before 1950) and <code>from_1950</code> (published 1950 or later). Sort by genre.</p>`,
      starter: sql`SELECT genre, COUNT(*) AS books
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`,
      hint: 'COUNT(*) FILTER (WHERE published < 1950) AS before_1950',
      solution: sql`SELECT genre, COUNT(*) AS books,
       COUNT(*) FILTER (WHERE published < 1950) AS before_1950,
       COUNT(*) FILTER (WHERE published >= 1950) AS from_1950
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });
test('Uses FILTER', () => assert(uses('FILTER'), 'Use the FILTER clause.'));`
    }
  ],
  quiz: [
    { q: 'Which joins a group\'s titles into one text on PostgreSQL?', options: ['group_concat', 'string_agg', 'concat_all', 'LISTAGG only'], answer: 1, explain: 'string_agg(value, separator). SQLite\'s name is group_concat.' },
    { q: 'What does <code>SUM(CASE WHEN status = \'pending\' THEN 1 ELSE 0 END)</code> give per group?', options: ['The number of pending orders', 'The total of all orders', '1 or 0', 'NULL'], answer: 0, explain: 'Each pending row adds 1, the rest add 0.' },
    { q: 'Which is the standard shorthand for a conditional count?', options: ['COUNT IF', 'COUNT(*) FILTER (WHERE ...)', 'COUNTIF()', 'COUNT(*) WHERE ...'], answer: 1, explain: 'FILTER (WHERE ...) after an aggregate.' },
    { q: 'Turning row values into columns is called…', options: ['grouping', 'pivoting', 'joining', 'casting'], answer: 1, explain: 'A pivot spreads values across columns.' }
  ],
  project: {
    id: 'adv-customer-report',
    title: 'Project: Customer report card',
    instructions: `<p>One row per customer who has ordered, with:</p>
      <ul>
        <li><code>customer_id</code></li>
        <li><code>orders</code>: number of orders</li>
        <li><code>completed</code>: delivered orders (use FILTER or CASE)</li>
        <li><code>open</code>: orders that are pending or shipped</li>
        <li><code>first_order</code> and <code>last_order</code> dates</li>
      </ul>
      <p>Sort by orders (most first), then customer_id.</p>`,
    starter: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id;`,
    hint: "COUNT(*) FILTER (WHERE status = 'delivered') AS completed, COUNT(*) FILTER (WHERE status IN ('pending', 'shipped')) AS open, MIN(order_date), MAX(order_date)",
    solution: sql`SELECT customer_id,
       COUNT(*) AS orders,
       COUNT(*) FILTER (WHERE status = 'delivered') AS completed,
       COUNT(*) FILTER (WHERE status IN ('pending', 'shipped')) AS open,
       MIN(order_date) AS first_order,
       MAX(order_date) AS last_order
FROM orders
GROUP BY customer_id
ORDER BY orders DESC, customer_id;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the list of statuses as text, like "delivered, delivered, pending".']
  }
});
