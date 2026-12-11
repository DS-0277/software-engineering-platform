window.LESSONS.push({
  id: 'group-by',
  title: 'GROUP BY',
  summary: 'Split the rows into groups and get one summary row per group: books per genre, orders per month, sales per book.',
  db: 'bookshop',
  sections: [
    {
      heading: 'One summary row per group',
      html: `
        <p>An aggregate on its own gives one row for the whole table. <code>GROUP BY</code> first sorts the rows into <b>groups</b> that share a value, then runs the aggregate <b>once per group</b>.</p>
        <pre>SELECT genre, COUNT(*) AS books
FROM books
GROUP BY genre;</pre>
        <p>Think of buckets: every book is dropped into the bucket for its genre, then each bucket is counted.</p>`,
      examples: [
        { code: sql`SELECT genre, COUNT(*) AS books, SUM(stock) AS copies
FROM books
GROUP BY genre
ORDER BY books DESC, genre;` }
      ]
    },
    {
      heading: 'The golden rule',
      html: `
        <p>With GROUP BY, every column in SELECT must be <b>either</b>:</p>
        <ul>
          <li>in the GROUP BY list (it is the same for the whole group), <b>or</b></li>
          <li>inside an aggregate (it is summarised for the group).</li>
        </ul>
        <p><code>SELECT genre, title, COUNT(*) ... GROUP BY genre</code> breaks the rule: a genre has many titles, so which one? PostgreSQL gives an error. SQLite quietly picks one, which hides bugs.</p>`,
      examples: [
        { code: sql`SELECT genre, title, COUNT(*) FROM books GROUP BY genre;`, only: 'postgres', expectError: true },
        { code: sql`SELECT genre, MIN(title) AS first_title, COUNT(*) AS books
FROM books
GROUP BY genre
ORDER BY genre;` }
      ]
    },
    {
      heading: 'NULL makes its own group',
      html: `
        <p>Rows where the grouped column is NULL all go into <b>one</b> NULL group. Above you can see a row with an empty genre: that's the untitled manuscript.</p>
        <p>If you'd rather show a label, group by <code>COALESCE(genre, 'Unknown')</code>.</p>`,
      examples: [
        { code: sql`SELECT COALESCE(genre, 'Unknown') AS genre, COUNT(*) AS books
FROM books
GROUP BY COALESCE(genre, 'Unknown')
ORDER BY genre;` }
      ]
    },
    {
      heading: 'Grouping by more than one column',
      html: `
        <p>List several columns to make a group for every <b>combination</b>. Orders per status per year:</p>`,
      examples: [
        { code: { sqlite: sql`SELECT strftime('%Y', order_date) AS year, status, COUNT(*) AS orders
FROM orders
GROUP BY strftime('%Y', order_date), status
ORDER BY year, status;`, postgres: sql`SELECT EXTRACT(YEAR FROM order_date) AS year, status, COUNT(*) AS orders
FROM orders
GROUP BY EXTRACT(YEAR FROM order_date), status
ORDER BY year, status;` } }
      ]
    },
    {
      heading: 'Grouping by a calculation',
      html: `
        <p>You can group by any expression, like a month or a CASE band. Repeat the expression in GROUP BY (both engines also accept the column alias in GROUP BY, but repeating it works everywhere).</p>`,
      examples: [
        { code: sql`SELECT CASE WHEN price >= 15 THEN 'Premium'
            WHEN price >= 10 THEN 'Standard'
            ELSE 'Budget' END AS band,
       COUNT(*) AS books
FROM books
WHERE price IS NOT NULL
GROUP BY CASE WHEN price >= 15 THEN 'Premium'
              WHEN price >= 10 THEN 'Standard'
              ELSE 'Budget' END
ORDER BY books DESC;` },
        { caption: 'Copies sold per book, top 5:', code: sql`SELECT book_id, SUM(quantity) AS copies_sold
FROM order_items
GROUP BY book_id
ORDER BY copies_sold DESC, book_id
LIMIT 5;` }
      ],
      tip: 'In Chapter 4 you will join order_items to books, so you can show the title instead of book_id.'
    }
  ],
  mistakes: [
    'Selecting a column that is neither grouped nor aggregated.',
    'Forgetting GROUP BY and getting one row (or an error) instead of one per group.',
    'Expecting groups to come out sorted. Add ORDER BY.',
    'Grouping by too many columns, so every group has one row and the summary tells you nothing.'
  ],
  recap: [
    'GROUP BY col makes one result row per distinct value of col.',
    'Every SELECT column must be grouped or aggregated.',
    'NULLs form one group of their own.',
    'You can group by several columns or by an expression.'
  ],
  exercises: [
    {
      id: 'grp-customers-city',
      title: 'Customers per city',
      instructions: `<p>Show each <code>city</code> and the number of <code>customers</code> there. Biggest first, then by city name. (The NULL city group stays in.)</p>`,
      starter: sql`SELECT city, COUNT(*) AS customers
FROM customers;`,
      hint: 'GROUP BY city, then ORDER BY customers DESC, city',
      solution: sql`SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city
ORDER BY customers DESC, city;`,
      tests: `await expectSolution();
test('Uses GROUP BY', () => assert(uses('GROUP BY'), 'Group the rows with GROUP BY.'));`
    },
    {
      id: 'grp-status',
      title: 'Orders by status',
      instructions: `<p>Count the orders for each <code>status</code>, as columns <code>status</code> and <code>orders</code>, sorted by status.</p>`,
      starter: sql`SELECT status
FROM orders
ORDER BY status;`,
      hint: 'SELECT status, COUNT(*) AS orders ... GROUP BY status',
      solution: sql`SELECT status, COUNT(*) AS orders
FROM orders
GROUP BY status
ORDER BY status;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'grp-genre-price',
      title: 'Price range per genre',
      instructions: `<p>For each genre (leave out books with no genre), show <code>genre</code>, <code>cheapest</code>, <code>dearest</code> and <code>avg_price</code> (2 decimals). Sort by genre.</p>`,
      starter: sql`SELECT genre, MIN(price) AS cheapest
FROM books
GROUP BY genre;`,
      hint: 'WHERE genre IS NOT NULL ... MIN(price), MAX(price), ROUND(AVG(price), 2) ... GROUP BY genre ORDER BY genre',
      solution: sql`SELECT genre, MIN(price) AS cheapest, MAX(price) AS dearest, ROUND(AVG(price), 2) AS avg_price
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'grp-order-totals',
      title: 'Total of each order',
      instructions: `<p>Using <code>order_items</code>, show <code>order_id</code> and <code>total</code> (the sum of <code>quantity * unit_price</code>) for every order, sorted by order_id.</p>`,
      starter: sql`SELECT order_id, quantity * unit_price AS total
FROM order_items
ORDER BY order_id;`,
      hint: 'SUM(quantity * unit_price) AS total ... GROUP BY order_id',
      solution: sql`SELECT order_id, SUM(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
ORDER BY order_id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'grp-month',
      title: 'Orders per month',
      instructions: `<p>Show <code>month</code> (text like <code>2024-03</code>) and <code>orders</code> (how many orders were placed that month), in time order.</p>`,
      starter: sql`SELECT order_date
FROM orders;`,
      hint: { sqlite: "strftime('%Y-%m', order_date) AS month ... GROUP BY strftime('%Y-%m', order_date)", postgres: "to_char(order_date, 'YYYY-MM') AS month ... GROUP BY to_char(order_date, 'YYYY-MM')" },
      solution: {
        sqlite: sql`SELECT strftime('%Y-%m', order_date) AS month, COUNT(*) AS orders
FROM orders
GROUP BY strftime('%Y-%m', order_date)
ORDER BY month;`,
        postgres: sql`SELECT to_char(order_date, 'YYYY-MM') AS month, COUNT(*) AS orders
FROM orders
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;`
      },
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does GROUP BY genre do?', options: ['Sorts by genre', 'Makes one result row per genre', 'Removes NULL genres', 'Counts genres'], answer: 1, explain: 'It groups rows by genre; aggregates then run once per group.' },
    { q: 'With GROUP BY genre, which SELECT is valid?', options: ['SELECT genre, title', 'SELECT genre, COUNT(*)', 'SELECT title, COUNT(*)', 'SELECT *'], answer: 1, explain: 'genre is grouped and COUNT is an aggregate. title is neither.' },
    { q: 'Where do rows with a NULL genre go?', options: ['They are dropped', 'Into one NULL group', 'Each into its own group', 'Into the first group'], answer: 1, explain: 'All the NULLs form one group.' },
    { q: 'GROUP BY city, status makes groups for…', options: ['each city', 'each status', 'each city and status combination', 'nothing; only one column is allowed'], answer: 2, explain: 'One group per combination that appears in the data.' },
    { q: 'Are groups returned in order?', options: ['Yes, always', 'Only on SQLite', 'No, add ORDER BY', 'Only with numbers'], answer: 2, explain: 'Never rely on an order you did not ask for.' }
  ],
  project: {
    id: 'grp-bestsellers',
    title: 'Project: Bestseller board',
    instructions: `<p>Using <code>order_items</code>, build a sales board. For every book that was ordered, show:</p>
      <ul>
        <li><code>book_id</code></li>
        <li><code>orders</code>: how many order lines include it</li>
        <li><code>copies</code>: total quantity</li>
        <li><code>revenue</code>: total of quantity × unit_price</li>
      </ul>
      <p>Highest revenue first; break ties by book_id.</p>`,
    starter: sql`SELECT book_id, quantity, unit_price
FROM order_items;`,
    hint: 'COUNT(*), SUM(quantity), SUM(quantity * unit_price) ... GROUP BY book_id ORDER BY revenue DESC, book_id',
    solution: sql`SELECT book_id, COUNT(*) AS orders, SUM(quantity) AS copies, SUM(quantity * unit_price) AS revenue
FROM order_items
GROUP BY book_id
ORDER BY revenue DESC, book_id;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Also show the average unit price each book sold for (it changed for book 3!).']
  }
});
