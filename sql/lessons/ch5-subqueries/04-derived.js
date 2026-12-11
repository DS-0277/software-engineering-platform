window.LESSONS.push({
  id: 'derived',
  title: 'Derived Tables',
  summary: 'A subquery in FROM acts as a temporary table: aggregate first, then join or filter the summary. Plus a classic: the top N rows of each group.',
  db: 'bookshop',
  sections: [
    {
      heading: 'A subquery in FROM',
      html: `
        <p>A query's result is a table, so you can put a whole query in <code>FROM</code> and query <b>its</b> result. This is a <b>derived table</b>. Give it an alias. Many databases insist on one (PostgreSQL did until version 16), and you need it to refer to its columns:</p>
        <pre>SELECT …
FROM (SELECT …) AS summary</pre>
        <p>Think of it as a pipeline: the inner query makes an intermediate result grid, and the outer query works on that.</p>`,
      examples: [
        { caption: 'Order totals first, then the average order value:', code: sql`SELECT COUNT(*) AS orders, ROUND(AVG(total), 2) AS avg_order, MAX(total) AS biggest
FROM (
  SELECT order_id, SUM(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
) AS t;` }
      ]
    },
    {
      heading: 'Aggregate, then join',
      html: `
        <p>Remember fan-out from Chapter 4? The fix is to <b>aggregate each "many" table in its own derived table</b>, then join the one-row-per-key summaries together. Nothing gets multiplied.</p>`,
      examples: [
        { db: 'company', caption: 'Salaries and projects per department, both correct:', code: sql`SELECT d.name, s.salaries, p.projects
FROM departments d
LEFT JOIN (SELECT department_id, SUM(salary) AS salaries FROM employees GROUP BY department_id) AS s
       ON s.department_id = d.id
LEFT JOIN (SELECT department_id, COUNT(*) AS projects FROM projects GROUP BY department_id) AS p
       ON p.department_id = d.id
ORDER BY d.name;` }
      ]
    },
    {
      heading: 'Filtering on a calculated column',
      html: `
        <p>A derived table also solves the alias-in-WHERE problem from Chapter 3: compute the column inside, then filter on its name outside.</p>`,
      examples: [
        { code: sql`SELECT title, stock_value
FROM (SELECT title, price * stock AS stock_value FROM books) AS v
WHERE stock_value > 120
ORDER BY stock_value DESC;` }
      ]
    },
    {
      heading: 'Top N per group',
      html: `
        <p>"The 2 most expensive books in each genre" is a famous puzzle. One way with what you know: keep a book if <b>fewer than 2</b> books in its genre cost more.</p>
        <p>(Chapter 8's window functions make this much easier, with <code>ROW_NUMBER()</code>.)</p>`,
      examples: [
        { code: sql`SELECT b.genre, b.title, b.price
FROM books b
WHERE b.genre IS NOT NULL
  AND (SELECT COUNT(*) FROM books x WHERE x.genre = b.genre AND x.price > b.price) < 2
ORDER BY b.genre, b.price DESC;` }
      ]
    }
  ],
  mistakes: [
    'Forgetting the alias after the derived table: MySQL, SQL Server and older PostgreSQL give an error.',
    'Aggregating two "many" tables in one join instead of in separate derived tables.',
    'Nesting so deeply nobody can read it. Lesson 5.6 (CTEs) gives you a cleaner way to write the same thing.'
  ],
  recap: [
    'FROM (SELECT ...) AS name uses a query result as a table.',
    'Aggregate in a derived table, then join: no fan-out.',
    'Compute a column inside, filter on it outside.',
    'Top N per group: count how many rows beat each row.'
  ],
  exercises: [
    {
      id: 'der-avg-items',
      title: 'Average lines per order',
      instructions: `<p>Using a derived table that counts the lines of each order, show <code>avg_lines</code>: the average number of lines per order, rounded to 2 decimals.</p>`,
      starter: sql`SELECT order_id, COUNT(*) AS lines
FROM order_items
GROUP BY order_id;`,
      hint: 'SELECT ROUND(AVG(lines), 2) AS avg_lines FROM (SELECT order_id, COUNT(*) AS lines FROM order_items GROUP BY order_id) AS t',
      solution: sql`SELECT ROUND(AVG(lines), 2) AS avg_lines
FROM (
  SELECT order_id, COUNT(*) AS lines
  FROM order_items
  GROUP BY order_id
) AS t;`,
      tests: `await expectSolution();`
    },
    {
      id: 'der-big-spenders',
      title: 'Big spenders',
      instructions: `<p>Show <code>name</code> and <code>spent</code> for customers who spent <b>more than £40</b> in total. Build the totals per customer in a derived table, then join to customers. Highest first.</p>`,
      starter: sql`SELECT c.name
FROM customers c;`,
      hint: 'FROM (SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent FROM orders o JOIN order_items oi ON oi.order_id = o.id GROUP BY o.customer_id) AS t JOIN customers c ON c.id = t.customer_id WHERE t.spent > 40',
      solution: sql`SELECT c.name, t.spent
FROM (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  GROUP BY o.customer_id
) AS t
JOIN customers c ON c.id = t.customer_id
WHERE t.spent > 40
ORDER BY t.spent DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'der-top-sellers',
      title: 'Top seller per genre',
      instructions: `<p>Show the <b>cheapest</b> book in each genre: <code>genre</code>, <code>title</code>, <code>price</code>. Use the "count how many beat it" idea (a book is kept if <b>no</b> book in its genre is cheaper). Ignore NULL genres; sort by genre, then title.</p>`,
      starter: sql`SELECT b.genre, b.title, b.price
FROM books b
WHERE b.genre IS NOT NULL
ORDER BY b.genre, b.title;`,
      hint: 'AND (SELECT COUNT(*) FROM books x WHERE x.genre = b.genre AND x.price < b.price) = 0',
      solution: sql`SELECT b.genre, b.title, b.price
FROM books b
WHERE b.genre IS NOT NULL
  AND (SELECT COUNT(*) FROM books x WHERE x.genre = b.genre AND x.price < b.price) = 0
ORDER BY b.genre, b.title;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What is a derived table?', options: ['A table made with CREATE TABLE', 'A subquery used in FROM', 'A view', 'A copy of a table'], answer: 1, explain: 'A query result used as a table in FROM.' },
    { q: 'Why give a derived table an alias, as in <code>(SELECT ...) AS t</code>?', options: ['It makes the query faster', 'Many databases require it, and you use it to name its columns (t.total)', 'It sorts the result', 'It is never needed'], answer: 1, explain: 'MySQL, SQL Server and PostgreSQL before 16 refuse a derived table without one.' },
    { q: 'How do derived tables help with fan-out?', options: ['They remove NULLs', 'Each "many" table is summarised to one row per key before joining', 'They sort the rows', 'They don\'t'], answer: 1, explain: 'Aggregate first, then join.' }
  ],
  project: {
    id: 'der-genre-share',
    title: 'Project: Genre sales share',
    instructions: `<p>Show each genre's share of all <b>revenue</b> (quantity × unit_price from order_items):</p>
      <ul>
        <li><code>genre</code></li>
        <li><code>revenue</code>: that genre's revenue</li>
        <li><code>share</code>: its percentage of total revenue, 1 decimal place</li>
      </ul>
      <p>Build revenue per genre in a derived table; get the overall total with a scalar subquery. Highest revenue first.</p>`,
    starter: sql`SELECT b.genre, oi.quantity * oi.unit_price AS revenue
FROM order_items oi
JOIN books b ON b.id = oi.book_id;`,
    hint: 'FROM (SELECT b.genre, SUM(oi.quantity * oi.unit_price) AS revenue FROM order_items oi JOIN books b ON b.id = oi.book_id GROUP BY b.genre) AS g; share = ROUND(100.0 * revenue / (SELECT SUM(quantity * unit_price) FROM order_items), 1)',
    solution: sql`SELECT g.genre, g.revenue,
       ROUND(100.0 * g.revenue / (SELECT SUM(quantity * unit_price) FROM order_items), 1) AS share
FROM (
  SELECT b.genre, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM order_items oi
  JOIN books b ON b.id = oi.book_id
  GROUP BY b.genre
) AS g
ORDER BY g.revenue DESC;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add how many different customers bought from each genre.']
  }
});
