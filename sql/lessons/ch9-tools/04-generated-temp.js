window.LESSONS.push({
  id: 'generated-temp',
  title: 'Generated Columns and Temporary Tables',
  summary: 'Columns the database calculates for you with GENERATED ALWAYS AS, scratch tables with CREATE TEMP TABLE, and staging data with CREATE TABLE AS.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Columns that calculate themselves',
      html: `
        <p>A <b>generated column</b> is worked out from other columns in the same row. You never insert into it; the database keeps it right whenever the row changes.</p>
        <pre>line_total NUMERIC GENERATED ALWAYS AS (quantity * unit_price) STORED</pre>
        <p><b>STORED</b> saves the value on disk (fast to read, can be indexed). Both SQLite and PostgreSQL support STORED; SQLite and newer PostgreSQL versions also have <b>VIRTUAL</b>, worked out each time it is read.</p>`,
      examples: [
        { db: 'empty', code: sql`CREATE TABLE basket (
  item TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

INSERT INTO basket (item, quantity, unit_price) VALUES ('Notebook', 3, 2.50), ('Pen', 10, 0.80);
UPDATE basket SET quantity = 4 WHERE item = 'Notebook';
SELECT * FROM basket;` }
      ]
    },
    {
      heading: 'You can\'t write to them',
      html: `
        <p>Trying to set a generated column by hand is an error: it belongs to the database. Generated columns can only use values from <b>the same row</b> (no subqueries, no other tables) and only functions that always give the same answer for the same input (so no "current date").</p>`,
      examples: [
        { db: 'empty', expectError: true, code: sql`CREATE TABLE basket (
  quantity INTEGER, unit_price NUMERIC(10,2),
  line_total NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);
INSERT INTO basket (quantity, unit_price, line_total) VALUES (2, 5.00, 999);` }
      ]
    },
    {
      heading: 'Generated columns for searching',
      html: `
        <p>A handy trick: store a tidied-up version of a column, then index it. For example a lower-case email for case-insensitive lookups.</p>`,
      examples: [
        { db: 'empty', code: sql`CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  email_key TEXT GENERATED ALWAYS AS (lower(trim(email))) STORED
);
CREATE UNIQUE INDEX idx_members_email_key ON members (email_key);

INSERT INTO members (id, email) VALUES (1, 'Ada@Example.com');
INSERT INTO members (id, email) VALUES (2, '  ada@example.COM');   -- refused: same key` , expectError: true }
      ]
    },
    {
      heading: 'Temporary tables',
      html: `
        <p>A <b>temporary table</b> lives only for your current session (connection). It disappears when you disconnect, and other users never see it. Use one as scratch space for a multi-step job.</p>
        <pre>CREATE TEMP TABLE name (…);          -- or
CREATE TEMP TABLE name AS SELECT …;</pre>
        <p>In this course every Run is a fresh session, so a temp table only lasts for that one Run.</p>`,
      examples: [
        { code: sql`CREATE TEMP TABLE big_spenders AS
SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
FROM orders o JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.customer_id
HAVING SUM(oi.quantity * oi.unit_price) > 60;

SELECT c.name, b.spent
FROM big_spenders b JOIN customers c ON c.id = b.customer_id
ORDER BY b.spent DESC;` }
      ]
    },
    {
      heading: 'CREATE TABLE AS for staging',
      html: `
        <p><code>CREATE TABLE name AS SELECT …</code> makes a <b>real</b> table from a query's result: its columns and rows. Data teams use it for <b>staging</b>: copy raw data into a work table, clean it there, then move the clean rows into the real table.</p>
        <p>The copy is a snapshot: later changes to the original don't flow into it (unlike a view). And it copies only columns and data, not keys or constraints.</p>`,
      examples: [
        { code: sql`CREATE TABLE books_2024_snapshot AS
SELECT id, title, price, stock FROM books;

UPDATE books SET price = price * 2;   -- the original changes...

SELECT b.title, s.price AS snapshot_price, b.price AS current_price
FROM books b JOIN books_2024_snapshot s ON s.id = b.id
WHERE b.id <= 3;` }
      ]
    }
  ],
  mistakes: [
    'Inserting a value into a generated column.',
    'Using another table or the current date in a generated column.',
    'Expecting a temp table to still be there in the next session.',
    'Expecting CREATE TABLE AS to copy the primary key and constraints.'
  ],
  recap: [
    'GENERATED ALWAYS AS (expr) STORED keeps a calculated column in sync.',
    'Generated columns use only the same row; you never write to them.',
    'CREATE TEMP TABLE = private scratch space that vanishes after the session.',
    'CREATE TABLE AS SELECT = a snapshot table, handy for staging.'
  ],
  exercises: [
    {
      id: 'gen-total',
      title: 'A line total column',
      db: 'empty',
      instructions: `<p>Create a table <code>invoice_lines</code> with <code>id INTEGER PRIMARY KEY</code>, <code>hours NUMERIC(6,2)</code>, <code>rate NUMERIC(8,2)</code> and a stored generated column <code>amount</code> = hours × rate. Insert (1, 3, 40.00) and (2, 1.5, 60.00), then select <code>id</code> and <code>amount</code> by id.</p>`,
      starter: sql`CREATE TABLE invoice_lines (
  id INTEGER PRIMARY KEY,
  hours NUMERIC(6,2),
  rate NUMERIC(8,2)
);
`,
      hint: 'amount NUMERIC(10,2) GENERATED ALWAYS AS (hours * rate) STORED',
      solution: sql`CREATE TABLE invoice_lines (
  id INTEGER PRIMARY KEY,
  hours NUMERIC(6,2),
  rate NUMERIC(8,2),
  amount NUMERIC(10,2) GENERATED ALWAYS AS (hours * rate) STORED
);
INSERT INTO invoice_lines (id, hours, rate) VALUES (1, 3, 40.00), (2, 1.5, 60.00);
SELECT id, amount FROM invoice_lines ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('amount is generated', () => assert(uses('GENERATED ALWAYS AS'), 'Make amount a GENERATED ALWAYS AS column.'));
test('Changing hours updates amount', async () => {
  await query('UPDATE invoice_lines SET hours = 2 WHERE id = 1');
  const r = await query('SELECT amount FROM invoice_lines WHERE id = 1');
  assertEqual(Number(r.rows[0][0]), 80, 'After hours = 2, amount should be 80.');
});`
    },
    {
      id: 'temp-stage',
      title: 'A scratch table',
      instructions: `<p>Make a <b>temporary</b> table <code>genre_prices</code> holding each genre (books with a genre only) and its <code>avg_price</code> (rounded to 2). Then list the books that cost <b>more than their genre's average</b>: <code>title</code>, <code>price</code>, <code>avg_price</code>, by title.</p>`,
      starter: sql`-- CREATE TEMP TABLE genre_prices AS ...

SELECT b.title, b.price
FROM books b
ORDER BY b.title;`,
      hint: 'CREATE TEMP TABLE genre_prices AS SELECT genre, ROUND(AVG(price), 2) AS avg_price FROM books WHERE genre IS NOT NULL GROUP BY genre; then JOIN it on genre.',
      solution: sql`CREATE TEMP TABLE genre_prices AS
SELECT genre, ROUND(AVG(price), 2) AS avg_price
FROM books
WHERE genre IS NOT NULL
GROUP BY genre;

SELECT b.title, b.price, g.avg_price
FROM books b
JOIN genre_prices g ON g.genre = b.genre
WHERE b.price > g.avg_price
ORDER BY b.title;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a temporary table', () => assert(uses(/create\\s+temp(orary)?\\s+table/i), 'Use CREATE TEMP TABLE.'));`
    },
    {
      id: 'ctas-snapshot',
      title: 'Snapshot before a change',
      instructions: `<p>Before a stock-take, save a snapshot: create a table <code>stock_before</code> with <code>id</code> and <code>stock</code> of every book (CREATE TABLE AS). Then set every book's stock to <b>10</b>. Finally show <code>id</code>, the old stock as <code>old_stock</code> and the change as <code>change</code> (new minus old) for books whose stock changed, by id.</p>`,
      starter: sql`UPDATE books SET stock = 10;
`,
      hint: 'CREATE TABLE stock_before AS SELECT id, stock FROM books; … JOIN stock_before s ON s.id = b.id WHERE b.stock <> s.stock',
      solution: sql`CREATE TABLE stock_before AS
SELECT id, stock FROM books;

UPDATE books SET stock = 10;

SELECT b.id, s.stock AS old_stock, b.stock - s.stock AS change
FROM books b JOIN stock_before s ON s.id = b.id
WHERE b.stock <> s.stock
ORDER BY b.id;`,
      tests: `await expectSolution({ ordered: true });
test('stock_before is a table', async () => assert((await tables()).includes('stock_before'), 'Create the table stock_before with CREATE TABLE AS.'));`
    }
  ],
  quiz: [
    { q: 'A generated column\'s value comes from…', options: ['Whatever you insert', 'An expression on the same row', 'Another table', 'The current time'], answer: 1, explain: 'The database works it out from the row.' },
    { q: 'What happens if you INSERT a value into a generated column?', options: ['It is saved', 'It is ignored silently', 'An error', 'It is added to the result'], answer: 2, explain: 'Generated columns belong to the database.' },
    { q: 'Who can see your temporary table?', options: ['Everyone', 'Only your own session', 'Only admins', 'Nobody, not even you'], answer: 1, explain: 'And it disappears when the session ends.' },
    { q: 'CREATE TABLE copy AS SELECT * FROM books copies…', options: ['Columns and rows, but not constraints', 'Everything, including keys', 'Only the column names', 'A live link to books'], answer: 0, explain: 'It is a snapshot of the data only.' }
  ],
  project: {
    id: 'gen-staging',
    title: 'Project: Stage and load a price list',
    db: 'bookshop',
    instructions: `<p>A supplier sends a price list. Stage it, then load it:</p>
      <ol>
        <li>create a temporary table <code>incoming</code> (book_id INTEGER, new_price NUMERIC(10,2)) and insert: (1, 9.49), (2, 10.99), (3, 0), (99, 5.00)</li>
        <li>delete the bad rows from incoming: prices of 0 or less, and book ids that don't exist in books</li>
        <li>update books from what's left (set price = new_price for matching ids)</li>
        <li>show <code>id</code>, <code>title</code> and <code>price</code> of books 1, 2 and 3, by id</li>
      </ol>`,
    starter: sql`CREATE TEMP TABLE incoming (book_id INTEGER, new_price NUMERIC(10,2));
INSERT INTO incoming VALUES (1, 9.49), (2, 10.99), (3, 0), (99, 5.00);
`,
    hint: 'DELETE FROM incoming WHERE new_price <= 0 OR book_id NOT IN (SELECT id FROM books); then UPDATE books SET price = (SELECT new_price FROM incoming i WHERE i.book_id = books.id) WHERE id IN (SELECT book_id FROM incoming);',
    solution: sql`CREATE TEMP TABLE incoming (book_id INTEGER, new_price NUMERIC(10,2));
INSERT INTO incoming VALUES (1, 9.49), (2, 10.99), (3, 0), (99, 5.00);

DELETE FROM incoming
WHERE new_price <= 0 OR book_id NOT IN (SELECT id FROM books);

UPDATE books
SET price = (SELECT new_price FROM incoming i WHERE i.book_id = books.id)
WHERE id IN (SELECT book_id FROM incoming);

SELECT id, title, price FROM books WHERE id IN (1, 2, 3) ORDER BY id;`,
    tests: `await expectSolution({ ordered: true });
test('Only the two good rows are left in incoming', async () => assertEqual(await count('incoming'), 2));`,
    stretch: ['Keep the rejected rows in a second temp table with a reason column.']
  }
});
