window.LESSONS.push({
  id: 'subqueries',
  title: 'Subqueries',
  summary: 'A query inside a query. Use a single-value (scalar) subquery in WHERE or SELECT to compare each row with an overall figure.',
  db: 'bookshop',
  sections: [
    {
      heading: 'A query inside a query',
      html: `
        <p>"Which books cost more than the average price?" needs two steps: work out the average, then compare each book with it. A <b>subquery</b> does both in one statement. Put the inner query in brackets:</p>
        <pre>SELECT title, price
FROM books
WHERE price &gt; (SELECT AVG(price) FROM books);</pre>
        <p>The database runs the inner query first, gets one number, then uses it in the outer query. Picture nested boxes evaluated from the inside out.</p>`,
      examples: [
        { code: sql`SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;` },
        { caption: 'The inner query on its own:', code: sql`SELECT AVG(price) FROM books;` }
      ]
    },
    {
      heading: 'Scalar subqueries',
      html: `
        <p>A subquery that returns <b>exactly one row and one column</b> is called <b>scalar</b>. You can use it anywhere a single value fits: in WHERE, in SELECT, in a calculation.</p>
        <p>If it returns <b>no rows</b>, its value is NULL. If it returns <b>more than one row</b>, PostgreSQL stops with an error (SQLite quietly uses the first row, which hides bugs).</p>`,
      examples: [
        { caption: 'The most expensive book (the proper answer to Chapter 3\'s puzzle):', code: sql`SELECT title, price
FROM books
WHERE price = (SELECT MAX(price) FROM books);` },
        { caption: 'More than one row: an error on PostgreSQL.', code: sql`SELECT title FROM books WHERE author_id = (SELECT id FROM authors WHERE country = 'England');`, only: 'postgres', expectError: true }
      ]
    },
    {
      heading: 'Subqueries in SELECT',
      html: `
        <p>A scalar subquery in SELECT adds the same overall figure to every row, so you can compare. Here each book's price is shown next to the average and the difference:</p>`,
      examples: [
        { code: sql`SELECT title, price,
       ROUND((SELECT AVG(price) FROM books), 2) AS average,
       ROUND(price - (SELECT AVG(price) FROM books), 2) AS difference
FROM books
WHERE genre = 'Mystery';` },
        { caption: 'Share of all copies in stock:', code: sql`SELECT title, stock,
       ROUND(100.0 * stock / (SELECT SUM(stock) FROM books), 1) AS pct_of_stock
FROM books
ORDER BY stock DESC
LIMIT 5;` }
      ]
    },
    {
      heading: 'Subqueries from another table',
      html: `
        <p>The inner query can read a different table. "Books by the author born earliest" or "orders from the newest customer":</p>`,
      examples: [
        { code: sql`SELECT title
FROM books
WHERE author_id = (SELECT id FROM authors ORDER BY born LIMIT 1);` },
        { code: sql`SELECT id, order_date, status
FROM orders
WHERE customer_id = (SELECT id FROM customers ORDER BY joined DESC LIMIT 1);` }
      ],
      tip: 'Make sure a scalar subquery can only ever return one row: use an aggregate (MAX, COUNT...), a unique column, or LIMIT 1 with ORDER BY.'
    }
  ],
  mistakes: [
    'Forgetting the brackets around the subquery.',
    'A "scalar" subquery that can return several rows: an error on PostgreSQL, a silent pick on SQLite.',
    'Comparing with = to a subquery that returns no rows: the result is NULL, so nothing matches.'
  ],
  recap: [
    'A subquery is a query in brackets inside another query.',
    'A scalar subquery returns one value and can go anywhere a value fits.',
    'The inner query runs first (for non-correlated subqueries).',
    'Use aggregates or LIMIT 1 to guarantee a single row.'
  ],
  exercises: [
    {
      id: 'sub-long-books',
      title: 'Longer than average',
      instructions: `<p>Show <code>title</code> and <code>pages</code> of books with more pages than the average. Sort by pages, longest first.</p>`,
      starter: sql`SELECT title, pages
FROM books
WHERE pages > 300
ORDER BY pages DESC;`,
      hint: 'WHERE pages > (SELECT AVG(pages) FROM books)',
      solution: sql`SELECT title, pages
FROM books
WHERE pages > (SELECT AVG(pages) FROM books)
ORDER BY pages DESC;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a subquery', () => assert(/\\(\\s*SELECT/i.test(code), 'Work out the average with a subquery.'));`
    },
    {
      id: 'sub-cheapest',
      title: 'The cheapest book',
      instructions: `<p>Show the <code>title</code> and <code>price</code> of the cheapest book (or books, if there's a tie).</p>`,
      starter: sql`SELECT title, price
FROM books
ORDER BY price
LIMIT 1;`,
      hint: 'WHERE price = (SELECT MIN(price) FROM books)',
      solution: sql`SELECT title, price
FROM books
WHERE price = (SELECT MIN(price) FROM books);`,
      tests: `await expectSolution();
test('Uses a subquery', () => assert(/\\(\\s*SELECT/i.test(code), 'Find the minimum with a subquery.'));`
    },
    {
      id: 'sub-vs-avg',
      title: 'Compared with the average',
      instructions: `<p>For every <b>Science Fiction</b> book, show <code>title</code>, <code>stock</code> and <code>vs_avg</code>: its stock minus the average stock of <b>all</b> books, rounded to 1 decimal place. Sort by title.</p>`,
      starter: sql`SELECT title, stock
FROM books
WHERE genre = 'Science Fiction'
ORDER BY title;`,
      hint: 'ROUND(stock - (SELECT AVG(stock) FROM books), 1) AS vs_avg',
      solution: sql`SELECT title, stock, ROUND(stock - (SELECT AVG(stock) FROM books), 1) AS vs_avg
FROM books
WHERE genre = 'Science Fiction'
ORDER BY title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'sub-first-order',
      title: 'The first order ever',
      instructions: `<p>Show the <code>name</code> of the customer who placed the <b>earliest</b> order. Use a subquery to find that order's customer_id.</p>`,
      starter: sql`SELECT name
FROM customers;`,
      hint: 'WHERE id = (SELECT customer_id FROM orders ORDER BY order_date LIMIT 1)',
      solution: sql`SELECT name
FROM customers
WHERE id = (SELECT customer_id FROM orders ORDER BY order_date LIMIT 1);`,
      tests: `await expectSolution();`
    }
  ],
  quiz: [
    { q: 'What is a scalar subquery?', options: ['A subquery in FROM', 'A subquery that returns one value', 'A subquery with GROUP BY', 'A subquery that returns a list'], answer: 1, explain: 'One row, one column.' },
    { q: 'A scalar subquery returns no rows. Its value is…', options: ['0', 'NULL', "''", 'An error'], answer: 1, explain: 'No row means no value: NULL.' },
    { q: 'Which finds the most expensive book(s)?', options: ['WHERE price = MAX(price)', 'WHERE price = (SELECT MAX(price) FROM books)', 'HAVING MAX(price)', 'ORDER BY MAX(price)'], answer: 1, explain: 'Aggregates need their own query here.' },
    { q: 'A "scalar" subquery returns 3 rows on PostgreSQL. What happens?', options: ['The first is used', 'An error', 'The average is used', 'All three are compared'], answer: 1, explain: 'PostgreSQL refuses: more than one row returned by a subquery used as an expression.' }
  ],
  project: {
    id: 'sub-price-report',
    title: 'Project: Price check',
    instructions: `<p>The manager wants a price check of books that cost <b>more than the average</b> price. Show:</p>
      <ul>
        <li><code>title</code> and <code>price</code></li>
        <li><code>above_avg</code>: how much more than the average it costs (2 decimals)</li>
        <li><code>pct_of_max</code>: its price as a percentage of the most expensive book, rounded to a whole number</li>
      </ul>
      <p>Sort by price, highest first.</p>`,
    starter: sql`SELECT title, price
FROM books;`,
    hint: 'Three subqueries: AVG in WHERE and in above_avg, MAX in pct_of_max. ROUND(100.0 * price / (SELECT MAX(price) FROM books)) AS pct_of_max',
    solution: sql`SELECT title, price,
       ROUND(price - (SELECT AVG(price) FROM books), 2) AS above_avg,
       ROUND(100.0 * price / (SELECT MAX(price) FROM books)) AS pct_of_max
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the genre average too (you\'ll need a correlated subquery: lesson 5.3).']
  }
});
