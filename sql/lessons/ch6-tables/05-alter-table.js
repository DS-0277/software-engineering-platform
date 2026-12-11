window.LESSONS.push({
  id: 'alter-table',
  title: 'Changing a Schema',
  summary: 'ALTER TABLE adds, renames and drops columns on a table that already holds data. CREATE TABLE AS makes a new table from a query.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Tables change over time',
      html: `
        <p>Real apps grow: the shop decides to record each book's language, or rename a confusing column. You can't just drop and recreate the table, because it is full of data. <code>ALTER TABLE</code> changes the table in place.</p>
        <p>These examples change the Bookshop database. Don't worry: every Run starts from a fresh copy.</p>`,
      examples: []
    },
    {
      heading: 'Adding a column',
      html: `
        <pre>ALTER TABLE books ADD COLUMN language TEXT DEFAULT 'English';</pre>
        <p>Existing rows get the default (or NULL if there's none). A new <code>NOT NULL</code> column <b>must</b> have a default, or the existing rows would break the rule.</p>`,
      examples: [
        { code: sql`ALTER TABLE books ADD COLUMN language TEXT DEFAULT 'English';
UPDATE books SET language = 'Japanese' WHERE author_id = 4;
SELECT title, language FROM books WHERE id BETWEEN 6 AND 10;` }
      ]
    },
    {
      heading: 'Renaming',
      html: `
        <p>Rename a column or a whole table. Queries that used the old name will break, so search your code first.</p>
        <pre>ALTER TABLE customers RENAME COLUMN joined TO signed_up_on;
ALTER TABLE order_items RENAME TO order_lines;</pre>`,
      examples: [
        { code: sql`ALTER TABLE customers RENAME COLUMN joined TO signed_up_on;
SELECT name, signed_up_on FROM customers LIMIT 3;` }
      ]
    },
    {
      heading: 'Dropping a column',
      html: `
        <p><code>ALTER TABLE t DROP COLUMN c</code> removes a column and its data. Both engines refuse if something depends on it (like an index, a foreign key or a view), which is a useful safety net.</p>`,
      examples: [
        { code: sql`ALTER TABLE authors DROP COLUMN born;
SELECT * FROM authors LIMIT 3;` }
      ],
      tip: '<span class="engine-tag sqlite">SQLite</span> can\'t change a column\'s type or add a constraint to an existing column. The usual recipe is: create a new table with the right definition, copy the rows across with INSERT ... SELECT, drop the old table, rename the new one. <span class="engine-tag postgres">PostgreSQL</span> can do it in place: ALTER TABLE t ALTER COLUMN c TYPE ..., ALTER COLUMN c SET NOT NULL.'
    },
    {
      heading: 'PostgreSQL extras',
      html: `
        <p class="only-postgres">PostgreSQL can change almost anything in place:</p>
        <ul class="only-postgres">
          <li><code>ALTER COLUMN c TYPE NUMERIC(12,2)</code>: change a type</li>
          <li><code>ALTER COLUMN c SET NOT NULL</code> / <code>DROP NOT NULL</code></li>
          <li><code>ALTER COLUMN c SET DEFAULT 0</code></li>
          <li><code>ADD CONSTRAINT name CHECK (...)</code>: refused if existing rows break it</li>
        </ul>
        <p class="only-sqlite">Switch the engine to PostgreSQL in the sidebar to see what it can change in place. On SQLite, use the rebuild recipe in the tip above.</p>`,
      examples: [
        { code: sql`ALTER TABLE books ADD CONSTRAINT price_positive CHECK (price > 0);
ALTER TABLE books ALTER COLUMN stock SET NOT NULL;
UPDATE books SET price = -1 WHERE id = 1;`, only: 'postgres', expectError: true }
      ]
    },
    {
      heading: 'CREATE TABLE AS',
      html: `
        <p><code>CREATE TABLE name AS SELECT …</code> makes a new table from a query's result: handy for snapshots, reports or archiving. The new table copies the column names and types, but <b>not</b> the constraints (no primary key, no NOT NULL).</p>`,
      examples: [
        { code: sql`CREATE TABLE mystery_books AS
SELECT id, title, price FROM books WHERE genre = 'Mystery';
SELECT * FROM mystery_books;` }
      ]
    }
  ],
  mistakes: [
    'Adding a NOT NULL column without a DEFAULT to a table that has rows.',
    'Renaming a column and forgetting the queries (and views) that use it.',
    'Expecting CREATE TABLE AS to copy keys and constraints.',
    'Trying ALTER COLUMN ... TYPE on SQLite. Rebuild the table instead.'
  ],
  recap: [
    'ALTER TABLE t ADD COLUMN c TYPE [DEFAULT ...];',
    'ALTER TABLE t RENAME COLUMN a TO b; ALTER TABLE t RENAME TO new_name;',
    'ALTER TABLE t DROP COLUMN c; (refused if something depends on it)',
    'CREATE TABLE new AS SELECT ...; copies data but not constraints.'
  ],
  exercises: [
    {
      id: 'alt-add',
      title: 'Add a phone column',
      instructions: `<p>Add a text column <code>phone</code> to <code>customers</code>. Then set Amara's (id 1) phone to <code>'07700 900001'</code> and show <code>name</code> and <code>phone</code> for customers 1 to 3, sorted by id.</p>`,
      starter: sql`SELECT name FROM customers WHERE id <= 3 ORDER BY id;`,
      hint: "ALTER TABLE customers ADD COLUMN phone TEXT; UPDATE customers SET phone = '07700 900001' WHERE id = 1;",
      solution: sql`ALTER TABLE customers ADD COLUMN phone TEXT;
UPDATE customers SET phone = '07700 900001' WHERE id = 1;
SELECT name, phone FROM customers WHERE id <= 3 ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
const cols = await columns('customers');
test('customers has a text column phone', () => assert(cols.some((c) => c.name === 'phone' && /text|char/.test(c.type)), 'Add phone TEXT.'));`
    },
    {
      id: 'alt-default',
      title: 'A column with a default',
      instructions: `<p>Add a column <code>featured</code> to <code>books</code>: a BOOLEAN that is <b>required</b> (NOT NULL) and defaults to FALSE. Then mark book 9 as featured and show the <code>title</code>s of featured books.</p>`,
      starter: sql`ALTER TABLE books ADD COLUMN featured BOOLEAN NOT NULL;`,
      hint: 'A NOT NULL column on a table with rows needs a DEFAULT: BOOLEAN NOT NULL DEFAULT FALSE',
      solution: sql`ALTER TABLE books ADD COLUMN featured BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE books SET featured = TRUE WHERE id = 9;
SELECT title FROM books WHERE featured = TRUE;`,
      tests: `await expectSolution();
const c = (await columns('books')).find((x) => x.name === 'featured');
test('featured is required', () => assert(c && c.notNull, 'Make featured NOT NULL.'));`
    },
    {
      id: 'alt-rename',
      title: 'Clearer names',
      instructions: `<p>Rename the <code>stock</code> column of <code>books</code> to <code>copies_in_stock</code>, then show <code>title</code> and <code>copies_in_stock</code> of books with no copies left.</p>`,
      starter: sql`SELECT title, stock FROM books WHERE stock = 0;`,
      hint: 'ALTER TABLE books RENAME COLUMN stock TO copies_in_stock;',
      solution: sql`ALTER TABLE books RENAME COLUMN stock TO copies_in_stock;
SELECT title, copies_in_stock FROM books WHERE copies_in_stock = 0;`,
      tests: `await expectSolution();
test('Renamed with ALTER TABLE', () => assert(uses('RENAME COLUMN'), 'Use ALTER TABLE ... RENAME COLUMN.'));`
    },
    {
      id: 'alt-snapshot',
      title: 'A snapshot table',
      instructions: `<p>Make a table <code>top_customers</code> from a query: <code>customer_id</code> and <code>orders</code> (count) for customers with 3 or more orders. Then select everything from it, sorted by customer_id.</p>`,
      starter: sql`SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 3;`,
      hint: 'CREATE TABLE top_customers AS SELECT ... ; SELECT * FROM top_customers ORDER BY customer_id;',
      solution: sql`CREATE TABLE top_customers AS
SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 3;
SELECT * FROM top_customers ORDER BY customer_id;`,
      tests: `await expectSolution({ ordered: true });
test('top_customers is a real table', async () => assert((await tables()).includes('top_customers'), 'Create it with CREATE TABLE ... AS.'));`
    }
  ],
  quiz: [
    { q: 'Adding a NOT NULL column to a table with rows needs…', options: ['Nothing special', 'A DEFAULT', 'A primary key', 'An index'], answer: 1, explain: 'The existing rows need some value.' },
    { q: 'Does CREATE TABLE AS copy the primary key?', options: ['Yes', 'No, only columns and data', 'Only in PostgreSQL', 'Only with LIKE'], answer: 1, explain: 'Constraints are not copied.' },
    { q: 'How do you change a column\'s type in SQLite?', options: ['ALTER COLUMN TYPE', 'Rebuild: new table, copy rows, drop old, rename', 'MODIFY COLUMN', 'You never need to'], answer: 1, explain: 'SQLite\'s ALTER TABLE is limited; PostgreSQL can do it in place.' },
    { q: 'What happens to existing rows when you ADD COLUMN without a default?', options: ['They are deleted', 'The new column is NULL for them', 'An error always', 'They get 0'], answer: 1, explain: 'NULL, unless a DEFAULT is given.' }
  ],
  project: {
    id: 'alt-migration',
    title: 'Project: A schema migration',
    instructions: `<p>The shop is adding <b>ebooks</b>. Write one migration script that:</p>
      <ol>
        <li>adds a column <code>format</code> to <code>books</code>: required text, default <code>'paperback'</code></li>
        <li>adds a column <code>file_size_mb</code> (REAL) to <code>books</code></li>
        <li>inserts a new book: id 21, title 'Kafka on the Shore (ebook)', author 4, genre 'Fantasy', price 7.99, format 'ebook', file size 2.5</li>
        <li>creates a table <code>formats_report</code> AS a query giving each <code>format</code> and its number of <code>books</code></li>
      </ol>
      <p>End with <code>SELECT * FROM formats_report ORDER BY format;</code></p>`,
    starter: sql`-- 1. format column

-- 2. file_size_mb column

-- 3. the ebook

-- 4. the report table

SELECT * FROM formats_report ORDER BY format;`,
    hint: "ALTER TABLE books ADD COLUMN format TEXT NOT NULL DEFAULT 'paperback'; ... INSERT INTO books (id, title, author_id, genre, price, format, file_size_mb) VALUES (...); CREATE TABLE formats_report AS SELECT format, COUNT(*) AS books FROM books GROUP BY format;",
    solution: sql`ALTER TABLE books ADD COLUMN format TEXT NOT NULL DEFAULT 'paperback';
ALTER TABLE books ADD COLUMN file_size_mb REAL;
INSERT INTO books (id, title, author_id, genre, price, format, file_size_mb)
VALUES (21, 'Kafka on the Shore (ebook)', 4, 'Fantasy', 7.99, 'ebook', 2.5);
CREATE TABLE formats_report AS
SELECT format, COUNT(*) AS books FROM books GROUP BY format;
SELECT * FROM formats_report ORDER BY format;`,
    tests: `await expectSolution({ ordered: true });
const f = (await columns('books')).find((x) => x.name === 'format');
test('format is required', () => assert(f && f.notNull, 'Make format NOT NULL with a DEFAULT.'));`,
    stretch: ['Add a CHECK so format is paperback, hardback or ebook (on PostgreSQL: ALTER TABLE ... ADD CONSTRAINT).']
  }
});
