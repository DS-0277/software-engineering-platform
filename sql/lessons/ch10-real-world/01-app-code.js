window.LESSONS.push({
  id: 'app-code',
  title: 'SQL from Application Code',
  summary: 'How apps talk to databases: drivers and connections, placeholders and prepared statements, RETURNING, pagination, and ORMs versus raw SQL.',
  db: 'bookshop',
  sections: [
    {
      heading: 'The round trip',
      html: `
        <p>In a real app, SQL doesn't come from a person typing; it comes from code. The steps are always the same:</p>
        <ol>
          <li>the app opens a <b>connection</b> to the database through a <b>driver</b> (a library such as <code>pg</code> for Node, <code>psycopg</code> for Python, or <code>sqlite3</code>, which is built into Python)</li>
          <li>it sends a SQL string, plus any <b>values</b> separately</li>
          <li>the database runs it and sends rows back, which the driver turns into objects or tuples</li>
        </ol>
        <p>Opening connections is slow, so servers keep a <b>pool</b> of open ones and reuse them.</p>
        <pre>// Node.js with the pg driver
const { rows } = await pool.query(
  'SELECT title, price FROM books WHERE genre = $1 AND price &lt; $2',
  ['Fantasy', 15]
);

# Python with sqlite3
rows = conn.execute(
    "SELECT title, price FROM books WHERE genre = ? AND price &lt; ?",
    ("Fantasy", 15),
).fetchall()</pre>`
    },
    {
      heading: 'Placeholders, not string gluing',
      html: `
        <p>Notice the <code>$1</code> and <code>?</code>: these are <b>placeholders</b>. The values travel <b>separately</b> from the SQL text, so the database never confuses a value with SQL. That is what makes apps safe from SQL injection (next lesson), and it also handles quotes in names like O'Brien for you.</p>
        <ul>
          <li>PostgreSQL drivers: <code>$1, $2, …</code></li>
          <li>SQLite, MySQL and most Python drivers: <code>?</code> (some use <code>%s</code> or <code>:name</code>)</li>
        </ul>
        <p>Never build SQL with <code>"… WHERE name = '" + name + "'"</code>.</p>`
    },
    {
      heading: 'Prepared statements',
      html: `
        <p>A <b>prepared statement</b> is a query the database has parsed and planned once, with placeholders, ready to run many times with different values. Drivers do this for you; PostgreSQL also lets you try it in plain SQL:</p>`,
      examples: [
        { only: 'postgres', code: sql`PREPARE books_in_genre(text, numeric) AS
  SELECT title, price FROM books WHERE genre = $1 AND price < $2 ORDER BY price;

EXECUTE books_in_genre('Fantasy', 15);
EXECUTE books_in_genre('Mystery', 12);` },
        { only: 'sqlite', code: sql`-- SQLite prepares statements through its API (the ? placeholders above),
-- not with a SQL command. This is what one run looks like with the values filled in:
SELECT title, price FROM books WHERE genre = 'Fantasy' AND price < 15 ORDER BY price;` }
      ]
    },
    {
      heading: 'Getting new ids back with RETURNING',
      html: `
        <p>After an INSERT, the app usually needs the new row's id (to show its page, or to insert child rows). <code>RETURNING</code> sends columns of the changed rows straight back, in one round trip. It works on INSERT, UPDATE and DELETE, in both SQLite and PostgreSQL.</p>`,
      examples: [
        { code: sql`INSERT INTO customers (name, email, city, joined)
VALUES ('Quinn Ray', 'quinn@example.com', 'York', '2025-01-20')
RETURNING id, name;` },
        { code: sql`UPDATE books SET price = price * 0.9
WHERE genre = 'Classic'
RETURNING id, title, price AS new_price;` }
      ]
    },
    {
      heading: 'Pagination',
      html: `
        <p>Apps show long lists a page at a time. The simple way is <code>LIMIT</code> and <code>OFFSET</code>: page 3 with 5 per page is <code>LIMIT 5 OFFSET 10</code>. Always sort by something unique, or rows can jump between pages.</p>
        <p>OFFSET gets slow on deep pages (the database still walks past every skipped row) and rows shift if something is inserted meanwhile. <b>Keyset pagination</b> remembers the last row you showed and asks for rows after it, which an index makes fast at any depth:</p>`,
      examples: [
        { code: sql`-- page 2, OFFSET style
SELECT id, title FROM books ORDER BY id LIMIT 5 OFFSET 5;

-- page 2, keyset style: "after the last id on page 1"
SELECT id, title FROM books WHERE id > 5 ORDER BY id LIMIT 5;` }
      ]
    },
    {
      heading: 'ORMs and query builders',
      html: `
        <p>An <b>ORM</b> (Object-Relational Mapper, such as SQLAlchemy, Django ORM, Prisma or Entity Framework) lets you work with objects and writes the SQL for you. A <b>query builder</b> (Knex, jOOQ) builds SQL from code but stays closer to it.</p>
        <ul>
          <li>ORMs: quick for everyday create/read/update/delete, safe placeholders by default, but they can hide slow queries (the "N+1" problem: one query for a list, then one more per item).</li>
          <li>Raw SQL: full control and the best for reports and analytics, but more to write.</li>
        </ul>
        <p>Most teams mix both. Either way, knowing SQL is how you spot what the ORM is really doing: most can log the SQL they send.</p>`
    }
  ],
  mistakes: [
    'Gluing values into SQL strings instead of using placeholders.',
    'Running a second SELECT to find a new id instead of RETURNING.',
    'Paging with LIMIT/OFFSET but no ORDER BY on a unique column.',
    'The N+1 pattern: one query per item in a loop instead of one JOIN.'
  ],
  recap: [
    'Apps send SQL and values separately through a driver, over pooled connections.',
    'Placeholders ($1 or ?) keep values out of the SQL text.',
    'RETURNING gives back new ids and changed values in one trip.',
    'LIMIT/OFFSET for simple paging; keyset (WHERE id > last) for deep pages.'
  ],
  exercises: [
    {
      id: 'app-returning',
      title: 'Insert and get the id',
      instructions: `<p>Add the author <b>Octavia Butler</b> (country <b>USA</b>, born <b>1947</b>) and use RETURNING to get back her <code>id</code> and <code>name</code>.</p>`,
      starter: sql`INSERT INTO authors (name, country, born)
VALUES ('Octavia Butler', 'USA', 1947);`,
      hint: 'Add RETURNING id, name before the semicolon.',
      solution: sql`INSERT INTO authors (name, country, born)
VALUES ('Octavia Butler', 'USA', 1947)
RETURNING id, name;`,
      tests: `await expectSolution();
test('Uses RETURNING', () => assert(uses('RETURNING'), 'Use RETURNING to get the new row back.'));`
    },
    {
      id: 'app-page',
      title: 'Page 3',
      instructions: `<p>The shop lists books <b>4 per page</b>, sorted by <code>title</code> then <code>id</code>. Show <b>page 3</b> with <code>id</code> and <code>title</code>, using LIMIT and OFFSET.</p>`,
      starter: sql`SELECT id, title
FROM books
ORDER BY title, id;`,
      hint: 'Page 3 skips the first 2 pages: OFFSET 8.',
      solution: sql`SELECT id, title
FROM books
ORDER BY title, id
LIMIT 4 OFFSET 8;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'app-keyset',
      title: 'Next page, keyset style',
      instructions: `<p>Orders are listed newest first by <code>id</code>, <b>5</b> per page. The last order on the current page had id <b>19</b>. Get the next page (<code>id</code>, <code>order_date</code>, <code>status</code>) <b>without OFFSET</b>.</p>`,
      starter: sql`SELECT id, order_date, status
FROM orders
ORDER BY id DESC
LIMIT 5;`,
      hint: 'WHERE id < 19 ORDER BY id DESC LIMIT 5',
      solution: sql`SELECT id, order_date, status
FROM orders
WHERE id < 19
ORDER BY id DESC
LIMIT 5;`,
      tests: `await expectSolution({ ordered: true });
test('No OFFSET', () => assert(!uses('OFFSET'), 'Use WHERE id < 19 instead of OFFSET.'));`
    }
  ],
  quiz: [
    { q: 'Why send values separately with placeholders?', options: ['It is shorter', 'The database can never mistake a value for SQL', 'Placeholders are faster to type', 'Only so quotes look nicer'], answer: 1, explain: 'This is the main defence against SQL injection.' },
    { q: 'Which placeholder style do PostgreSQL drivers use?', options: ['?', '$1, $2', '@value', '{1}'], answer: 1, explain: 'SQLite and many others use ?.' },
    { q: 'What does RETURNING do?', options: ['Undoes the change', 'Sends back columns of the changed rows', 'Returns to the previous page', 'Repeats the query'], answer: 1, explain: 'Handy for new ids.' },
    { q: 'Why is keyset pagination faster on deep pages?', options: ['It skips the ORDER BY', 'It jumps to rows after the last one shown, using an index, instead of walking past skipped rows', 'It caches pages', 'It uses OFFSET twice'], answer: 1, explain: 'OFFSET still reads every skipped row.' },
    { q: 'The "N+1" problem is…', options: ['A syntax error', 'One query for a list plus one query per item', 'An off-by-one in LIMIT', 'Too many indexes'], answer: 1, explain: 'One JOIN would fetch it all at once.' }
  ],
  project: {
    id: 'app-checkout',
    title: 'Project: The checkout endpoint',
    instructions: `<p>Write the SQL a checkout endpoint would run for customer <b>12</b> (Lena) buying <b>2</b> copies of book <b>3</b> at <b>9.99</b>:</p>
      <ol>
        <li>in a transaction (BEGIN … COMMIT)</li>
        <li>insert an order for customer 12, dated <code>'2025-01-15'</code>, status <code>'pending'</code></li>
        <li>insert the order item, using the new order's id (it will be <b>29</b>; the app would read it from RETURNING)</li>
        <li>take 2 off book 3's stock</li>
        <li>after COMMIT, return the confirmation: order <code>id</code>, <code>name</code>, <code>items</code> (number of copies) and <code>total</code></li>
      </ol>`,
    starter: sql`BEGIN;

-- your statements here

COMMIT;`,
    hint: 'INSERT INTO orders (customer_id, order_date, status) VALUES (12, \'2025-01-15\', \'pending\') RETURNING id; then INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (29, 3, 2, 9.99); …',
    solution: sql`BEGIN;

INSERT INTO orders (customer_id, order_date, status)
VALUES (12, '2025-01-15', 'pending')
RETURNING id;

INSERT INTO order_items (order_id, book_id, quantity, unit_price)
VALUES (29, 3, 2, 9.99);

UPDATE books SET stock = stock - 2 WHERE id = 3;

COMMIT;

SELECT o.id, c.name, SUM(oi.quantity) AS items, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.id = 29
GROUP BY o.id, c.name;`,
    tests: `await expectSolution();
test('Uses a transaction', () => assert(uses('BEGIN') && uses('COMMIT'), 'Wrap the changes in BEGIN ... COMMIT.'));
test('Gets the id with RETURNING', () => assert(uses('RETURNING'), 'Use RETURNING on the order INSERT.'));
test('Book 3 stock went from 20 to 18', async () => {
  const r = await query('SELECT stock FROM books WHERE id = 3');
  assertEqual(Number(r.rows[0][0]), 18);
});`,
    stretch: ['Make the whole thing fail and roll back if book 3 has fewer than 2 copies.']
  }
});
