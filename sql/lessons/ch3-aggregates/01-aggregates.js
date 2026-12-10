window.LESSONS.push({
  id: 'aggregates',
  title: 'Aggregate Functions',
  summary: 'COUNT, SUM, AVG, MIN and MAX squash many rows into one summary row. Learn how each one treats NULL.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Many rows in, one row out',
      html: `
        <p>So far every query gave back one result row per table row. An <b>aggregate function</b> works the other way: it reads a whole column and gives back <b>one value</b>.</p>
        <table class="tbl">
          <tr><th>Function</th><th>Gives</th></tr>
          <tr><td><code>COUNT(*)</code></td><td>how many rows</td></tr>
          <tr><td><code>SUM(col)</code></td><td>the total</td></tr>
          <tr><td><code>AVG(col)</code></td><td>the average (mean)</td></tr>
          <tr><td><code>MIN(col)</code> / <code>MAX(col)</code></td><td>the smallest / largest</td></tr>
        </table>
        <p>"How many books do we have? What is the total stock? What is the cheapest price?" are all one-row answers.</p>`,
      examples: [
        { code: sql`SELECT COUNT(*) AS books,
       SUM(stock) AS copies,
       MIN(price) AS cheapest,
       MAX(price) AS dearest,
       ROUND(AVG(price), 2) AS average_price
FROM books;` }
      ]
    },
    {
      heading: 'WHERE runs first',
      html: `
        <p>WHERE picks the rows, <b>then</b> the aggregate summarises what is left. So "how many Mystery books, and their total stock?" is:</p>`,
      examples: [
        { code: sql`SELECT COUNT(*) AS mysteries, SUM(stock) AS copies
FROM books
WHERE genre = 'Mystery';` },
        { caption: 'MIN and MAX work on text and dates too:', code: sql`SELECT MIN(order_date) AS first_order, MAX(order_date) AS latest_order,
       MIN(status) AS first_status_alphabetically
FROM orders;` }
      ]
    },
    {
      heading: 'COUNT(*) vs COUNT(column)',
      html: `
        <p>These look alike but count different things:</p>
        <ul>
          <li><code>COUNT(*)</code> counts <b>rows</b>, whatever is in them.</li>
          <li><code>COUNT(email)</code> counts rows where <code>email</code> is <b>not NULL</b>.</li>
          <li><code>COUNT(DISTINCT city)</code> counts the <b>different</b> non-NULL values.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT COUNT(*) AS customers,
       COUNT(email) AS with_email,
       COUNT(city) AS with_city,
       COUNT(DISTINCT city) AS different_cities
FROM customers;` }
      ]
    },
    {
      heading: 'Aggregates skip NULL',
      html: `
        <p>Every aggregate except <code>COUNT(*)</code> simply <b>ignores</b> NULLs. That matters most for <code>AVG</code>: the average is taken over the rows that <i>have</i> a value, not over all rows.</p>
        <p>Book 20 (the untitled manuscript) has no price, so the average price is over 19 books, not 20. If you wanted missing prices to count as 0, you would write <code>AVG(COALESCE(price, 0))</code>, but think hard: usually skipping is what you want.</p>
        <p>And when there are <b>no rows at all</b>, <code>COUNT</code> gives 0 but <code>SUM</code>, <code>AVG</code>, <code>MIN</code> and <code>MAX</code> give <code>NULL</code>.</p>`,
      examples: [
        { code: sql`SELECT ROUND(AVG(price), 2) AS skips_null,
       ROUND(AVG(COALESCE(price, 0)), 2) AS null_as_zero,
       ROUND(SUM(price) / COUNT(*), 2) AS also_null_as_zero
FROM books;` },
        { caption: 'No rows match: COUNT is 0, SUM is NULL.', code: sql`SELECT COUNT(*) AS how_many, SUM(stock) AS total
FROM books
WHERE genre = 'Poetry';` }
      ]
    },
    {
      heading: "You can't mix rows and summaries",
      html: `
        <p>This doesn't make sense: <code>SELECT title, MAX(price) FROM books;</code>. There are 20 titles but only one maximum. Which title should go next to it?</p>
        <p>PostgreSQL (and most databases) refuse with an error. SQLite allows it as a special case and shows the title of the row that has the maximum, but don't rely on it. In the next lesson GROUP BY gives you the proper way to mix the two, and in Chapter 5 you'll find "the book with the highest price" with a subquery.</p>`,
      examples: [
        { code: sql`SELECT title, MAX(price) FROM books;`, only: 'sqlite' },
        { code: sql`SELECT title, MAX(price) FROM books;`, only: 'postgres', expectError: true }
      ]
    }
  ],
  mistakes: [
    'Expecting COUNT(column) to count every row. It skips NULLs; use COUNT(*) for rows.',
    'Forgetting that AVG ignores NULLs, so the average is over fewer rows.',
    'Putting a normal column next to an aggregate without GROUP BY.',
    'Writing COUNT (*) with odd spacing is fine, but COUNT() with nothing inside is an error.'
  ],
  recap: [
    'COUNT, SUM, AVG, MIN and MAX turn many rows into one value.',
    'WHERE filters rows before they are aggregated.',
    'COUNT(*) counts rows; COUNT(col) counts non-NULL values; COUNT(DISTINCT col) counts different values.',
    'Aggregates skip NULL. With no rows, SUM/AVG/MIN/MAX give NULL and COUNT gives 0.'
  ],
  exercises: [
    {
      id: 'agg-count-books',
      title: 'How many Science Fiction books?',
      instructions: `<p>Count the books in the <code>'Science Fiction'</code> genre. Call the column <code>books</code>.</p>`,
      starter: sql`SELECT COUNT(*) AS books
FROM books;`,
      hint: "Add WHERE genre = 'Science Fiction'.",
      solution: sql`SELECT COUNT(*) AS books
FROM books
WHERE genre = 'Science Fiction';`,
      tests: `await expectSolution();
test('The answer is 5', () => assertEqual(result.rows[0][0], 5));`
    },
    {
      id: 'agg-stock-value',
      title: 'Stock value',
      instructions: `<p>What is all our stock worth? Show one column <code>stock_value</code>: the sum of <code>price * stock</code> over all books.</p>`,
      starter: sql`SELECT SUM(stock) AS stock_value
FROM books;`,
      hint: 'SUM(price * stock)',
      solution: sql`SELECT SUM(price * stock) AS stock_value
FROM books;`,
      tests: `await expectSolution();`
    },
    {
      id: 'agg-order-range',
      title: 'Order statistics',
      instructions: `<p>For the <code>order_items</code> table show four columns: <code>lines</code> (number of rows), <code>copies</code> (total quantity), <code>smallest</code> and <code>largest</code> (the lowest and highest <code>unit_price</code>).</p>`,
      starter: sql`SELECT COUNT(*) AS lines
FROM order_items;`,
      hint: 'COUNT(*), SUM(quantity), MIN(unit_price), MAX(unit_price)',
      solution: sql`SELECT COUNT(*) AS lines, SUM(quantity) AS copies,
       MIN(unit_price) AS smallest, MAX(unit_price) AS largest
FROM order_items;`,
      tests: `await expectSolution({ columns: true });`
    },
    {
      id: 'agg-counts',
      title: 'Counting with and without NULL',
      instructions: `<p>From <code>books</code> show <code>all_books</code> (every row), <code>with_genre</code> (rows with a genre) and <code>genres</code> (how many different genres).</p>`,
      starter: sql`SELECT COUNT(*) AS all_books
FROM books;`,
      hint: 'COUNT(*), COUNT(genre), COUNT(DISTINCT genre)',
      solution: sql`SELECT COUNT(*) AS all_books, COUNT(genre) AS with_genre, COUNT(DISTINCT genre) AS genres
FROM books;`,
      tests: `await expectSolution({ columns: true });
test('Uses DISTINCT', () => assert(uses('DISTINCT'), 'Count different genres with COUNT(DISTINCT ...).'));`
    },
    {
      id: 'agg-avg-pages',
      title: 'Average length of a classic',
      instructions: `<p>Show the average number of <code>pages</code> of <code>'Classic'</code> books, rounded to 1 decimal place, as <code>avg_pages</code>.</p>`,
      starter: sql`SELECT AVG(pages) AS avg_pages
FROM books;`,
      hint: "ROUND(AVG(pages), 1) ... WHERE genre = 'Classic'",
      solution: sql`SELECT ROUND(AVG(pages), 1) AS avg_pages
FROM books
WHERE genre = 'Classic';`,
      tests: `await expectSolution();`
    }
  ],
  quiz: [
    { q: 'How many rows does <code>SELECT COUNT(*) FROM books</code> return?', options: ['One per book', 'One', 'None', 'It depends on NULLs'], answer: 1, explain: 'An aggregate without GROUP BY gives a single summary row.' },
    { q: 'A column has values 4, NULL, 8. What is AVG?', options: ['4', '6', 'NULL', '12'], answer: 1, explain: 'NULL is skipped, so it is (4 + 8) / 2 = 6.' },
    { q: 'Which counts customers who have an email?', options: ['COUNT(*)', 'COUNT(email)', 'SUM(email)', 'COUNT(DISTINCT *)'], answer: 1, explain: 'COUNT(col) counts non-NULL values.' },
    { q: 'What does SUM give when WHERE matches no rows?', options: ['0', 'NULL', 'An error', 'An empty string'], answer: 1, explain: 'SUM of nothing is NULL. Use COALESCE(SUM(x), 0) if you want 0.' },
    { q: 'Does WHERE run before or after aggregating?', options: ['Before', 'After', 'At the same time', 'WHERE can\'t be used with aggregates'], answer: 0, explain: 'WHERE filters rows first; the aggregate summarises the rows that are left.' }
  ],
  project: {
    id: 'agg-shop-summary',
    title: 'Project: The shop at a glance',
    instructions: `<p>Write one query that gives the owner a one-row summary of the catalogue, using only books that <b>have a price</b>:</p>
      <ul>
        <li><code>titles</code>: how many books</li>
        <li><code>authors</code>: how many different authors</li>
        <li><code>copies</code>: total stock</li>
        <li><code>avg_price</code>: average price, 2 decimal places</li>
        <li><code>out_of_stock</code>: how many have stock 0 (hint: <code>SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END)</code>)</li>
      </ul>`,
    starter: sql`SELECT COUNT(*) AS titles
FROM books;`,
    hint: 'COUNT(*), COUNT(DISTINCT author_id), SUM(stock), ROUND(AVG(price), 2), and the SUM(CASE ...) trick, with WHERE price IS NOT NULL.',
    solution: sql`SELECT COUNT(*) AS titles,
       COUNT(DISTINCT author_id) AS authors,
       SUM(stock) AS copies,
       ROUND(AVG(price), 2) AS avg_price,
       SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock
FROM books
WHERE price IS NOT NULL;`,
    tests: `await expectSolution({ columns: true });`,
    stretch: ['Add the total value of the stock (price × stock).']
  }
});
