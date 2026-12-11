window.LESSONS.push({
  id: 'views',
  title: 'Views',
  summary: 'Save a query under a name with CREATE VIEW, use it like a table, build views on views, and know when a CTE is the better fit.',
  db: 'bookshop',
  sections: [
    {
      heading: 'A saved query with a name',
      html: `
        <p>A <b>view</b> is a query stored in the database under a name. You use it exactly like a table, but it holds no data of its own: every time you select from it, the database runs its query on the current data.</p>
        <pre>CREATE VIEW name AS
SELECT …;</pre>`,
      examples: [
        { code: sql`CREATE VIEW order_totals AS
SELECT o.id AS order_id, o.customer_id, o.order_date, o.status,
       SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.customer_id, o.order_date, o.status;

SELECT * FROM order_totals WHERE total > 60 ORDER BY total DESC;` }
      ]
    },
    {
      heading: 'Always up to date',
      html: `
        <p>Because a view re-runs its query, changes to the tables show up straight away. Nothing needs refreshing.</p>`,
      examples: [
        { code: sql`CREATE VIEW cheap_books AS
SELECT id, title, price FROM books WHERE price < 10;

SELECT COUNT(*) AS before_change FROM cheap_books;
UPDATE books SET price = 9.50 WHERE id = 1;
SELECT COUNT(*) AS after_change FROM cheap_books;` }
      ]
    },
    {
      heading: 'Views on views',
      html: `
        <p>A view can select from another view, so you can build in layers: a clean base view, then reports on top. Each layer stays short and readable.</p>`,
      examples: [
        { code: sql`CREATE VIEW order_totals AS
SELECT o.id AS order_id, o.customer_id, o.status, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.customer_id, o.status;

CREATE VIEW customer_spend AS
SELECT c.name, COUNT(*) AS orders, SUM(t.total) AS spent
FROM order_totals t JOIN customers c ON c.id = t.customer_id
WHERE t.status <> 'cancelled'
GROUP BY c.id, c.name;

SELECT * FROM customer_spend ORDER BY spent DESC LIMIT 5;` }
      ]
    },
    {
      heading: 'Changing and removing views',
      html: `
        <p><code>DROP VIEW name;</code> removes it (the tables are untouched). <code>DROP VIEW IF EXISTS</code> is safe to run twice. To change a view, drop it and create it again. PostgreSQL also has <code>CREATE OR REPLACE VIEW</code>, which works when you only add columns at the end.</p>
        <p>You cannot drop a table that a PostgreSQL view depends on without dropping the view first (or adding <code>CASCADE</code>).</p>`
    },
    {
      heading: 'View or CTE?',
      html: `
        <ul>
          <li><b>CTE</b>: a name that lives for <b>one query</b>. Great for breaking up a single report.</li>
          <li><b>View</b>: a name stored <b>in the database</b>, shared by every query and every person who uses it. Great for definitions the whole team should agree on, like "what counts as revenue".</li>
        </ul>
        <p>Neither stores data. (PostgreSQL has <b>materialized views</b> that do store a snapshot, refreshed with <code>REFRESH MATERIALIZED VIEW</code>; SQLite does not have them.)</p>`,
      examples: [
        { only: 'postgres', code: sql`CREATE MATERIALIZED VIEW genre_stock AS
SELECT genre, SUM(stock) AS copies FROM books GROUP BY genre;

UPDATE books SET stock = stock + 100 WHERE genre = 'Fantasy';
SELECT * FROM genre_stock WHERE genre = 'Fantasy';   -- old snapshot

REFRESH MATERIALIZED VIEW genre_stock;
SELECT * FROM genre_stock WHERE genre = 'Fantasy';   -- now updated` }
      ]
    }
  ],
  mistakes: [
    'Expecting a view to store data: it runs its query every time.',
    'Putting ORDER BY inside a view and relying on it: sort in the query that uses the view.',
    'Using a view name that clashes with a table name.',
    'Making a long chain of views nobody can follow. Two or three layers is plenty.'
  ],
  recap: [
    'CREATE VIEW name AS SELECT …; then SELECT from it like a table.',
    'A view always shows current data; it stores only the query.',
    'Views can build on other views.',
    'CTE = one query; view = shared and stored in the database.'
  ],
  exercises: [
    {
      id: 'view-in-stock',
      title: 'In-stock view',
      instructions: `<p>Create a view <code>in_stock</code> with <code>id</code>, <code>title</code> and <code>stock</code> of books that have <b>more than 0</b> copies. Then select everything from it, sorted by stock (largest first), then title.</p>`,
      starter: sql`-- CREATE VIEW in_stock AS ...

SELECT * FROM in_stock ORDER BY stock DESC, title;`,
      hint: 'CREATE VIEW in_stock AS SELECT id, title, stock FROM books WHERE stock > 0;',
      solution: sql`CREATE VIEW in_stock AS
SELECT id, title, stock FROM books WHERE stock > 0;

SELECT * FROM in_stock ORDER BY stock DESC, title;`,
      tests: `await expectSolution({ ordered: true });
test('in_stock is a view in the database', async () => assert((await tables()).includes('in_stock'), 'Create a view called in_stock.'));`
    },
    {
      id: 'view-genre-summary',
      title: 'Genre summary',
      instructions: `<p>Create a view <code>genre_summary</code> with <code>genre</code>, <code>books</code> (how many) and <code>avg_price</code> (rounded to 2 places), for books that have a genre. Then show the genres with <b>at least 3</b> books, by genre.</p>`,
      starter: sql`-- CREATE VIEW genre_summary AS ...
`,
      hint: 'SELECT * FROM genre_summary WHERE books >= 3 ORDER BY genre;',
      solution: sql`CREATE VIEW genre_summary AS
SELECT genre, COUNT(*) AS books, ROUND(AVG(price), 2) AS avg_price
FROM books
WHERE genre IS NOT NULL
GROUP BY genre;

SELECT * FROM genre_summary WHERE books >= 3 ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });
test('genre_summary is a view in the database', async () => assert((await tables()).includes('genre_summary'), 'Create a view called genre_summary.'));`
    },
    {
      id: 'view-layer',
      title: 'A view on a view',
      instructions: `<p>The view <code>order_totals</code> (order_id, customer_id, total) already exists. Create a view <code>big_orders</code> on top of it with the orders whose total is <b>over 50</b>, then select <code>order_id</code> and <code>total</code> from big_orders, by order_id.</p>`,
      setup: sql`CREATE VIEW order_totals AS
SELECT o.id AS order_id, o.customer_id, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.customer_id;`,
      starter: sql`SELECT * FROM order_totals ORDER BY order_id;`,
      hint: 'CREATE VIEW big_orders AS SELECT * FROM order_totals WHERE total > 50;',
      solution: sql`CREATE VIEW big_orders AS
SELECT * FROM order_totals WHERE total > 50;

SELECT order_id, total FROM big_orders ORDER BY order_id;`,
      tests: `await expectSolution({ ordered: true });
test('big_orders is a view', async () => assert((await tables()).includes('big_orders'), 'Create a view called big_orders.'));
test('It reads from order_totals', () => assert(uses('order_totals'), 'Build big_orders from the order_totals view.'));`
    }
  ],
  quiz: [
    { q: 'What does a view store?', options: ['A copy of the rows', 'Only its query', 'An index', 'Nothing at all, not even the query'], answer: 1, explain: 'It runs the query each time you use it.' },
    { q: 'You update a table that a view reads from. The view shows…', options: ['The old data until refreshed', 'The new data straight away', 'An error', 'Nothing'], answer: 1, explain: 'Ordinary views always run on current data.' },
    { q: 'When is a view better than a CTE?', options: ['When only one query needs it', 'When many queries and people should share the same definition', 'When you need it to be faster', 'Never'], answer: 1, explain: 'A view is stored in the database for everyone.' },
    { q: 'Which stores a snapshot that you refresh by hand?', options: ['A CTE', 'A view', 'A PostgreSQL materialized view', 'A subquery'], answer: 2, explain: 'REFRESH MATERIALIZED VIEW updates it.' }
  ],
  project: {
    id: 'view-reporting-layer',
    title: 'Project: A reporting layer',
    instructions: `<p>Build two views for the sales team, then use them.</p>
      <ol>
        <li><code>sales_lines</code>: one row per order item from <b>non-cancelled</b> orders, with <code>order_date</code>, <code>genre</code> and <code>revenue</code> (quantity × unit_price)</li>
        <li><code>genre_sales</code>: built on sales_lines, with <code>genre</code>, <code>revenue</code> (the total, rounded to 2 places) and <code>lines</code> (how many rows)</li>
        <li>Finally select everything from genre_sales, highest revenue first</li>
      </ol>`,
    starter: sql`-- CREATE VIEW sales_lines AS ...

-- CREATE VIEW genre_sales AS ...

SELECT * FROM genre_sales ORDER BY revenue DESC;`,
    hint: 'sales_lines joins orders, order_items and books; WHERE o.status <> \'cancelled\'.',
    solution: sql`CREATE VIEW sales_lines AS
SELECT o.order_date, b.genre, oi.quantity * oi.unit_price AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.status <> 'cancelled';

CREATE VIEW genre_sales AS
SELECT genre, ROUND(SUM(revenue), 2) AS revenue, COUNT(*) AS lines
FROM sales_lines
GROUP BY genre;

SELECT * FROM genre_sales ORDER BY revenue DESC;`,
    tests: `await expectSolution({ ordered: true });
const names = await tables();
test('Both views exist', () => assert(names.includes('sales_lines') && names.includes('genre_sales'), 'Create both views.'));
test('genre_sales is built on sales_lines', () => assert(/genre_sales[\\s\\S]*from\\s+sales_lines/i.test(code), 'Build genre_sales from sales_lines.'));`,
    stretch: ['Add a monthly_sales view on top of sales_lines.']
  }
});
