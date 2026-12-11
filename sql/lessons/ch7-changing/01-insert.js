window.LESSONS.push({
  id: 'insert',
  title: 'INSERT',
  summary: 'Add rows: one at a time, many at once, copied from a query with INSERT ... SELECT, and see what was added with RETURNING.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Adding one row',
      html: `
        <pre>INSERT INTO table (col1, col2, …) VALUES (value1, value2, …);</pre>
        <p>Always <b>list the columns</b>. Then the values line up with the names you wrote, columns you leave out get their default (or NULL, or an auto-numbered id), and your INSERT keeps working if someone adds a column later.</p>
        <p>Every Run starts from a fresh Bookshop, so experiment freely.</p>`,
      examples: [
        { code: sql`INSERT INTO authors (name, country, born) VALUES ('Kazuo Ishiguro', 'England', 1954);
SELECT * FROM authors ORDER BY id DESC LIMIT 3;` },
        { caption: 'Without a column list you must give every column, in order. Fragile!', code: sql`INSERT INTO authors VALUES (11, 'Zadie Smith', 'England', 1975);
SELECT * FROM authors WHERE id = 11;` }
      ]
    },
    {
      heading: 'Many rows at once',
      html: `
        <p>Put several value lists after VALUES, separated by commas. It's one statement, so it's faster than many single INSERTs, and either all the rows go in or none do.</p>`,
      examples: [
        { code: sql`INSERT INTO customers (name, email, city, joined) VALUES
  ('Mia Lopez', 'mia@example.com', 'Leeds', '2025-01-03'),
  ('Noah Kim', 'noah@example.com', 'London', '2025-01-04'),
  ('Olu Ade', NULL, 'Bristol', '2025-01-05');
SELECT id, name, city FROM customers WHERE joined >= '2025-01-01';` }
      ]
    },
    {
      heading: 'INSERT ... SELECT',
      html: `
        <p>Instead of VALUES, give a query: every row it returns is inserted. It's the standard way to copy, archive or transform data inside the database.</p>`,
      examples: [
        { code: sql`CREATE TABLE out_of_stock (book_id INTEGER, title TEXT, noted_on DATE);
INSERT INTO out_of_stock (book_id, title, noted_on)
SELECT id, title, CURRENT_DATE FROM books WHERE stock = 0;
SELECT * FROM out_of_stock;` }
      ]
    },
    {
      heading: 'RETURNING: see what you inserted',
      html: `
        <p>Add <code>RETURNING</code> to get columns of the new rows back, like a SELECT. It's perfect for finding out the id the database just gave a row. Both SQLite (3.35+) and PostgreSQL support it, and it works on UPDATE and DELETE too.</p>`,
      examples: [
        { code: sql`INSERT INTO books (title, author_id, genre, price, pages, published, stock)
VALUES ('Never Let Me Go', 10, 'Literary', 9.99, 288, 2005, 4)
RETURNING id, title;`, setup: sql`INSERT INTO authors (id, name, country, born) VALUES (10, 'Kazuo Ishiguro', 'England', 1954);` }
      ]
    }
  ],
  mistakes: [
    'Leaving out the column list, so a new column later breaks the INSERT (or puts values in the wrong place).',
    'Giving values in a different order from the column list.',
    'Inserting the id yourself when the database should number it, and clashing with an existing id.',
    'Inserting a foreign key that points at nothing: refused.'
  ],
  recap: [
    'INSERT INTO t (cols) VALUES (...); always list the columns.',
    'VALUES (...), (...), (...) inserts many rows in one statement.',
    'INSERT INTO t (cols) SELECT ... copies rows from a query.',
    'RETURNING shows the inserted rows, including new ids.'
  ],
  exercises: [
    {
      id: 'ins-author',
      title: 'A new author',
      instructions: `<p>Add the author <b>Octavia Butler</b> from the <code>'USA'</code>, born <b>1947</b>. Let the database choose the id. Then show <code>name</code>, <code>country</code> and <code>born</code> of authors born after 1940, sorted by born.</p>`,
      starter: sql`SELECT name, country, born FROM authors WHERE born > 1940 ORDER BY born;`,
      hint: "INSERT INTO authors (name, country, born) VALUES ('Octavia Butler', 'USA', 1947);",
      solution: sql`INSERT INTO authors (name, country, born) VALUES ('Octavia Butler', 'USA', 1947);
SELECT name, country, born FROM authors WHERE born > 1940 ORDER BY born;`,
      tests: `await expectSolution({ ordered: true });
test('Nine plus one authors', async () => assertEqual(await count('authors'), 10));`
    },
    {
      id: 'ins-many',
      title: 'Three new books',
      instructions: `<p>In <b>one</b> INSERT statement, add three books by Ursula K. Le Guin (author 8), genre 'Fantasy', stock 5: <i>The Tombs of Atuan</i> (price 9.50, 1971), <i>The Farthest Shore</i> (9.50, 1972) and <i>Tehanu</i> (10.50, 1990). Then show <code>title</code>, <code>price</code> and <code>published</code> of author 8's books, sorted by published.</p>`,
      starter: sql`SELECT title, price, published FROM books WHERE author_id = 8 ORDER BY published;`,
      hint: "INSERT INTO books (title, author_id, genre, price, published, stock) VALUES ('The Tombs of Atuan', 8, 'Fantasy', 9.50, 1971, 5), (...), (...);",
      solution: sql`INSERT INTO books (title, author_id, genre, price, published, stock) VALUES
  ('The Tombs of Atuan', 8, 'Fantasy', 9.50, 1971, 5),
  ('The Farthest Shore', 8, 'Fantasy', 9.50, 1972, 5),
  ('Tehanu', 8, 'Fantasy', 10.50, 1990, 5);
SELECT title, price, published FROM books WHERE author_id = 8 ORDER BY published;`,
      tests: `await expectSolution({ ordered: true });
test('One INSERT statement', () => assertEqual((code.match(/\\bINSERT\\b/gi) || []).length, 1, 'Use a single INSERT with three value lists.'));`
    },
    {
      id: 'ins-select',
      title: 'Archive old orders',
      instructions: `<p>Create a table <code>archived_orders</code> with columns <code>order_id</code> INTEGER and <code>order_date</code> DATE. Copy into it every order placed <b>before April 2024</b> using <code>INSERT ... SELECT</code>. Finish with <code>SELECT * FROM archived_orders ORDER BY order_id;</code></p>`,
      starter: sql`CREATE TABLE archived_orders (order_id INTEGER, order_date DATE);
SELECT * FROM archived_orders ORDER BY order_id;`,
      hint: "INSERT INTO archived_orders (order_id, order_date) SELECT id, order_date FROM orders WHERE order_date < '2024-04-01';",
      solution: sql`CREATE TABLE archived_orders (order_id INTEGER, order_date DATE);
INSERT INTO archived_orders (order_id, order_date)
SELECT id, order_date FROM orders WHERE order_date < '2024-04-01';
SELECT * FROM archived_orders ORDER BY order_id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses INSERT ... SELECT', () => assert(/INSERT\\s+INTO\\s+archived_orders[\\s\\S]*?SELECT/i.test(code), 'Fill the table with INSERT ... SELECT.'));`
    },
    {
      id: 'ins-returning',
      title: 'What id did I get?',
      instructions: `<p>Insert a customer named <b>Pat Quinn</b> (email <code>pat@example.com</code>, city <code>'York'</code>, joined <code>'2025-02-01'</code>) and use <code>RETURNING</code> to show the new row's <code>id</code> and <code>name</code>.</p>`,
      starter: sql`INSERT INTO customers (name, email, city, joined)
VALUES ('Pat Quinn', 'pat@example.com', 'York', '2025-02-01');`,
      hint: 'Add RETURNING id, name before the semicolon.',
      solution: sql`INSERT INTO customers (name, email, city, joined)
VALUES ('Pat Quinn', 'pat@example.com', 'York', '2025-02-01')
RETURNING id, name;`,
      tests: `test('RETURNING gives the new id and name', () => {
  assert(result, 'Add RETURNING id, name.');
  assertEqual(result.rows.length, 1);
  assertEqual(Number(result.rows[0][0]), 13, 'The new id should be 13.');
  assertEqual(result.rows[0][1], 'Pat Quinn');
});`
    }
  ],
  quiz: [
    { q: 'Why list the columns in an INSERT?', options: ['It is required', 'Values line up by name, and the INSERT survives new columns', 'It is faster', 'It sorts the rows'], answer: 1, explain: 'Left-out columns get defaults, and order is explicit.' },
    { q: 'What does INSERT ... SELECT do?', options: ['Shows rows before inserting', 'Inserts every row the query returns', 'Inserts one row', 'Copies a table structure'], answer: 1, explain: 'The query\'s result is inserted.' },
    { q: 'What does RETURNING id give you?', options: ['The number of rows', 'The ids of the rows just inserted', 'The last id in the table', 'An error'], answer: 1, explain: 'It returns columns from the affected rows.' },
    { q: 'A multi-row INSERT has one bad row. What happens?', options: ['The good rows go in', 'None of the rows go in', 'Only the bad row is skipped', 'It depends on the order'], answer: 1, explain: 'One statement is all or nothing.' }
  ],
  project: {
    id: 'ins-new-order',
    title: 'Project: Place an order',
    instructions: `<p>Customer <b>Lena Fischer</b> (id 12) buys 2 copies of <i>Foundation</i> (book 15) and 1 of <i>Emma</i> (book 2) on <code>'2025-01-10'</code>. Record it properly:</p>
      <ol>
        <li>insert the order (status <code>'pending'</code>, no shipped date), letting the database choose its id; use <code>RETURNING id</code> to see it</li>
        <li>insert the two order lines, copying each book's <b>current price</b> into <code>unit_price</code> with <code>INSERT ... SELECT</code> (the order's id will be 29)</li>
        <li>show the order's lines: <code>book_id</code>, <code>quantity</code>, <code>unit_price</code>, sorted by book_id</li>
      </ol>`,
    starter: sql`-- 1. the order

-- 2. the lines (order id 29)

-- 3. show them
`,
    hint: "INSERT INTO order_items (order_id, book_id, quantity, unit_price) SELECT 29, id, 2, price FROM books WHERE id = 15; and the same for book 2 with quantity 1.",
    solution: sql`INSERT INTO orders (customer_id, order_date, status)
VALUES (12, '2025-01-10', 'pending')
RETURNING id;
INSERT INTO order_items (order_id, book_id, quantity, unit_price)
SELECT 29, id, 2, price FROM books WHERE id = 15;
INSERT INTO order_items (order_id, book_id, quantity, unit_price)
SELECT 29, id, 1, price FROM books WHERE id = 2;
SELECT book_id, quantity, unit_price FROM order_items WHERE order_id = 29 ORDER BY book_id;`,
    tests: `await expectSolution({ ordered: true });
test('The order belongs to Lena and is pending', async () => {
  const r = await query('SELECT customer_id, status FROM orders WHERE id = 29');
  assertEqual(r.rows.map((x) => [Number(x[0]), x[1]]), [[12, 'pending']]);
});
test('Prices were copied from books', () => assert(/INSERT\\s+INTO\\s+order_items[\\s\\S]*?SELECT/i.test(code), 'Use INSERT ... SELECT to copy the price.'));`,
    stretch: ['Lower the stock of both books by the quantities bought (next lesson: UPDATE).']
  }
});
