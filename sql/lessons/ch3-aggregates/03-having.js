window.LESSONS.push({
  id: 'having',
  title: 'HAVING',
  summary: 'WHERE filters rows before grouping; HAVING filters groups after. Use both to answer questions like "genres with more than three books".',
  db: 'bookshop',
  sections: [
    {
      heading: 'Filtering groups',
      html: `
        <p>"Which genres have more than 3 books?" You can't write <code>WHERE COUNT(*) &gt; 3</code>: WHERE looks at one row at a time, before any counting has happened.</p>
        <p><code>HAVING</code> is a filter that runs <b>after</b> GROUP BY, on the groups. It can use aggregates.</p>`,
      examples: [
        { code: sql`SELECT genre, COUNT(*) AS books
FROM books
GROUP BY genre
HAVING COUNT(*) > 3
ORDER BY books DESC;` },
        { caption: 'Trying it with WHERE fails:', code: sql`SELECT genre, COUNT(*) FROM books WHERE COUNT(*) > 3 GROUP BY genre;`, expectError: true }
      ]
    },
    {
      heading: 'WHERE and HAVING together',
      html: `
        <p>Picture a two-stage filter:</p>
        <ol>
          <li><b>WHERE</b> throws away rows you don't want counted.</li>
          <li><b>GROUP BY</b> makes the groups from what's left.</li>
          <li><b>HAVING</b> throws away groups you don't want shown.</li>
        </ol>
        <p>"Genres with at least 2 books that are in stock": the in-stock rule is about single books (WHERE), the at-least-2 rule is about the group (HAVING).</p>`,
      examples: [
        { code: sql`SELECT genre, COUNT(*) AS in_stock_books
FROM books
WHERE stock > 0
GROUP BY genre
HAVING COUNT(*) >= 2
ORDER BY genre;` }
      ],
      tip: 'Rule of thumb: if the condition uses an aggregate (COUNT, SUM, AVG...), it goes in HAVING. Otherwise it goes in WHERE, which is also faster because fewer rows get grouped.'
    },
    {
      heading: 'HAVING with other aggregates',
      html: `
        <p>HAVING can test any aggregate, even one you don't show:</p>`,
      examples: [
        { caption: 'Customers who placed 3 or more orders:', code: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 3
ORDER BY orders DESC, customer_id;` },
        { caption: 'Orders worth more than £30:', code: sql`SELECT order_id, SUM(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
HAVING SUM(quantity * unit_price) > 30
ORDER BY total DESC;` }
      ]
    }
  ],
  mistakes: [
    'Putting an aggregate in WHERE. Aggregates belong in HAVING.',
    'Putting plain row conditions in HAVING. It works on some engines, but WHERE is clearer and faster.',
    'Using a SELECT alias in HAVING: HAVING total > 30 works in SQLite but not PostgreSQL. Repeat the aggregate.'
  ],
  recap: [
    'WHERE filters rows before grouping; HAVING filters groups after.',
    'HAVING can use aggregates; WHERE cannot.',
    'A query can use both.'
  ],
  exercises: [
    {
      id: 'hav-cities',
      title: 'Busy cities',
      instructions: `<p>Show the <code>city</code> and number of <code>customers</code> for cities with <b>at least 2</b> customers. Sort by city.</p>`,
      starter: sql`SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city
ORDER BY city;`,
      hint: 'HAVING COUNT(*) >= 2',
      solution: sql`SELECT city, COUNT(*) AS customers
FROM customers
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY city;`,
      tests: `await expectSolution({ ordered: true });
test('Uses HAVING', () => assert(uses('HAVING'), 'Filter the groups with HAVING.'));`
    },
    {
      id: 'hav-popular-books',
      title: 'Books sold more than twice',
      instructions: `<p>From <code>order_items</code> show <code>book_id</code> and <code>copies</code> (total quantity) for books with <b>more than 2</b> copies sold. Most copies first, then by book_id.</p>`,
      starter: sql`SELECT book_id, SUM(quantity) AS copies
FROM order_items
GROUP BY book_id
ORDER BY copies DESC, book_id;`,
      hint: 'HAVING SUM(quantity) > 2',
      solution: sql`SELECT book_id, SUM(quantity) AS copies
FROM order_items
GROUP BY book_id
HAVING SUM(quantity) > 2
ORDER BY copies DESC, book_id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'hav-pricey-genres',
      title: 'Pricey genres',
      instructions: `<p>Show each <code>genre</code> whose average price is <b>above 12</b>, with <code>avg_price</code> rounded to 2 decimals. Sort by avg_price, highest first.</p>`,
      starter: sql`SELECT genre, ROUND(AVG(price), 2) AS avg_price
FROM books
GROUP BY genre;`,
      hint: 'HAVING AVG(price) > 12 ORDER BY avg_price DESC',
      solution: sql`SELECT genre, ROUND(AVG(price), 2) AS avg_price
FROM books
GROUP BY genre
HAVING AVG(price) > 12
ORDER BY avg_price DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'hav-where-both',
      title: 'Loyal customers in 2024',
      instructions: `<p>Count only orders that were <b>not cancelled</b>, placed in <b>2024</b>. Show <code>customer_id</code> and <code>orders</code> for customers with <b>3 or more</b> such orders, sorted by customer_id.</p>`,
      starter: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
ORDER BY customer_id;`,
      hint: "WHERE status <> 'cancelled' AND order_date >= '2024-01-01' AND order_date < '2025-01-01' ... HAVING COUNT(*) >= 3",
      solution: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
WHERE status <> 'cancelled' AND order_date >= '2024-01-01' AND order_date < '2025-01-01'
GROUP BY customer_id
HAVING COUNT(*) >= 3
ORDER BY customer_id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses WHERE and HAVING', () => assert(uses('WHERE') && uses('HAVING'), 'Rows are filtered with WHERE, groups with HAVING.'));`
    }
  ],
  quiz: [
    { q: 'Which clause filters groups?', options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], answer: 1, explain: 'HAVING runs after grouping.' },
    { q: 'Where does <code>COUNT(*) &gt; 3</code> belong?', options: ['WHERE', 'HAVING', 'SELECT only', 'FROM'], answer: 1, explain: 'Conditions on aggregates go in HAVING.' },
    { q: 'Where does <code>stock &gt; 0</code> best belong when counting books per genre?', options: ['WHERE', 'HAVING', 'GROUP BY', 'Either, same speed'], answer: 0, explain: 'It is about single rows, so WHERE (and fewer rows get grouped).' },
    { q: 'Which runs first?', options: ['HAVING', 'WHERE', 'They run together', 'Whichever is written first'], answer: 1, explain: 'WHERE → GROUP BY → HAVING.' }
  ],
  project: {
    id: 'hav-restock-genres',
    title: 'Project: Genres to restock',
    instructions: `<p>The buyer wants genres that need attention. Only look at books <b>with a genre</b>. Show each <code>genre</code> with:</p>
      <ul>
        <li><code>titles</code>: number of books</li>
        <li><code>low_or_out</code>: how many have stock under 5</li>
        <li><code>copies</code>: total stock</li>
      </ul>
      <p>Only keep genres where <b>at least 2</b> titles have stock under 5, <b>or</b> total stock is under 20. Sort by copies, lowest first.</p>`,
    starter: sql`SELECT genre, COUNT(*) AS titles
FROM books
GROUP BY genre;`,
    hint: 'SUM(CASE WHEN stock < 5 THEN 1 ELSE 0 END) AS low_or_out ... HAVING SUM(CASE WHEN stock < 5 THEN 1 ELSE 0 END) >= 2 OR SUM(stock) < 20',
    solution: sql`SELECT genre, COUNT(*) AS titles,
       SUM(CASE WHEN stock < 5 THEN 1 ELSE 0 END) AS low_or_out,
       SUM(stock) AS copies
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
HAVING SUM(CASE WHEN stock < 5 THEN 1 ELSE 0 END) >= 2 OR SUM(stock) < 20
ORDER BY copies;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the value of the stock in each genre.']
  }
});
