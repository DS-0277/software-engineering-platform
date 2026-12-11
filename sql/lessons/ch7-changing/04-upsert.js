window.LESSONS.push({
  id: 'upsert',
  title: 'UPSERT',
  summary: 'Insert a row, or update it if it already exists, in one statement: INSERT ... ON CONFLICT DO UPDATE / DO NOTHING (and SQLite\'s INSERT OR REPLACE).',
  db: 'bookshop',
  sections: [
    {
      heading: 'Insert or update?',
      html: `
        <p>A shop gets a stock feed: "book 3 now has 25 copies, book 99 (new) has 4". For each line you want to <b>update the row if it exists, otherwise insert it</b>. Checking first and then choosing is two statements, and another user could sneak in between.</p>
        <p>An <b>upsert</b> does it in one go. It needs a UNIQUE or PRIMARY KEY column to detect the clash:</p>
        <pre>INSERT INTO t (key, value) VALUES (…)
ON CONFLICT (key) DO UPDATE SET value = excluded.value;</pre>
        <p><code>excluded</code> is the row you <b>tried</b> to insert. Both SQLite and PostgreSQL use this exact syntax.</p>`,
      examples: [
        { code: sql`CREATE TABLE stock_levels (book_id INTEGER PRIMARY KEY, copies INTEGER NOT NULL);
INSERT INTO stock_levels VALUES (3, 20), (4, 0);
INSERT INTO stock_levels (book_id, copies) VALUES (3, 25), (99, 4)
ON CONFLICT (book_id) DO UPDATE SET copies = excluded.copies;
SELECT * FROM stock_levels ORDER BY book_id;`, db: 'empty' }
      ]
    },
    {
      heading: 'DO NOTHING',
      html: `
        <p>Sometimes a clash just means "already there, fine". <code>ON CONFLICT DO NOTHING</code> skips those rows quietly instead of failing the whole statement.</p>`,
      examples: [
        { code: sql`INSERT INTO customers (id, name, email, city, joined) VALUES
  (1, 'Amara Okafor', 'amara@example.com', 'London', '2023-01-14'),
  (13, 'Quinn Ray', 'quinn@example.com', 'York', '2025-01-20')
ON CONFLICT (id) DO NOTHING;
SELECT id, name FROM customers WHERE id IN (1, 13);` }
      ]
    },
    {
      heading: 'Adding to the existing value',
      html: `
        <p>In <code>DO UPDATE</code>, you can use both the existing row (by table name) and <code>excluded</code>. A view counter or a shopping basket adds to what's there:</p>`,
      examples: [
        { db: 'empty', code: sql`CREATE TABLE basket (customer_id INTEGER, book_id INTEGER, qty INTEGER NOT NULL,
                     PRIMARY KEY (customer_id, book_id));
INSERT INTO basket VALUES (1, 3, 1);
INSERT INTO basket VALUES (1, 3, 2)
ON CONFLICT (customer_id, book_id) DO UPDATE SET qty = basket.qty + excluded.qty;
SELECT * FROM basket;` },
        { caption: 'Only update when something changed (a WHERE on DO UPDATE):', db: 'empty', code: sql`CREATE TABLE prices (sku TEXT PRIMARY KEY, price NUMERIC(10,2), changed INTEGER DEFAULT 0);
INSERT INTO prices VALUES ('A1', 9.99, 0), ('B2', 5.00, 0);
INSERT INTO prices (sku, price) VALUES ('A1', 9.99), ('B2', 4.50)
ON CONFLICT (sku) DO UPDATE SET price = excluded.price, changed = prices.changed + 1
WHERE prices.price <> excluded.price;
SELECT * FROM prices ORDER BY sku;` }
      ]
    },
    {
      heading: 'SQLite\'s INSERT OR REPLACE',
      html: `
        <p class="only-sqlite"><span class="engine-tag sqlite">SQLite</span> also has <code>INSERT OR REPLACE</code> (and <code>INSERT OR IGNORE</code>). Careful: REPLACE <b>deletes</b> the old row and inserts a new one, so columns you didn't give are reset to defaults, and ON DELETE actions fire. ON CONFLICT DO UPDATE is usually what you want.</p>
        <p class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> also has a standard <code>MERGE</code> statement for complex "insert, update or delete" syncs. ON CONFLICT is simpler for everyday upserts. (SQLite users will also meet <code>INSERT OR REPLACE</code>, which deletes and re-inserts the row.)</p>`,
      examples: [
        { db: 'empty', only: 'sqlite', code: sql`CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT, note TEXT);
INSERT INTO settings VALUES ('theme', 'light', 'chosen at signup');
INSERT OR REPLACE INTO settings (key, value) VALUES ('theme', 'dark');
SELECT * FROM settings;` }
      ]
    }
  ],
  mistakes: [
    'ON CONFLICT on a column with no UNIQUE or PRIMARY KEY: an error, because there is nothing to clash on.',
    'Forgetting excluded. and writing SET copies = copies (which keeps the old value).',
    'Using INSERT OR REPLACE and losing columns you didn\'t mention.',
    'Checking with a SELECT and then inserting, which can race with other users.'
  ],
  recap: [
    'INSERT ... ON CONFLICT (key) DO UPDATE SET col = excluded.col;',
    'excluded is the row you tried to insert; the table name is the existing row.',
    'ON CONFLICT DO NOTHING skips duplicates.',
    'INSERT OR REPLACE (SQLite) deletes and re-inserts; prefer DO UPDATE.'
  ],
  exercises: [
    {
      id: 'ups-stock',
      title: 'Apply a stock feed',
      instructions: `<p>Apply this stock feed to <code>books</code>: book <b>4</b> now has <b>12</b> copies and book <b>14</b> has <b>7</b>, using one <code>INSERT ... ON CONFLICT (id) DO UPDATE</code> (give title 'x' for the insert part; it won't be used because both books exist). Then show <code>id</code> and <code>stock</code> of books 4 and 14.</p>`,
      starter: sql`SELECT id, stock FROM books WHERE id IN (4, 14) ORDER BY id;`,
      hint: "INSERT INTO books (id, title, stock) VALUES (4, 'x', 12), (14, 'x', 7) ON CONFLICT (id) DO UPDATE SET stock = excluded.stock;",
      solution: sql`INSERT INTO books (id, title, stock) VALUES (4, 'x', 12), (14, 'x', 7)
ON CONFLICT (id) DO UPDATE SET stock = excluded.stock;
SELECT id, stock FROM books WHERE id IN (4, 14) ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Titles were not overwritten', async () => {
  const r = await query("SELECT COUNT(*) FROM books WHERE title = 'x'");
  assertEqual(Number(r.rows[0][0]), 0, 'Only update stock in DO UPDATE.');
});`
    },
    {
      id: 'ups-ignore',
      title: 'Skip duplicates',
      setup: sql`CREATE TABLE newsletter (email TEXT PRIMARY KEY, joined DATE);
INSERT INTO newsletter VALUES ('amara@example.com', '2024-05-01');`,
      instructions: `<p>A <code>newsletter</code> table has <code>email</code> as its primary key (amara is already signed up). Sign up <code>amara@example.com</code>, <code>ben.c@example.com</code> and <code>kofi@example.com</code> with joined <code>'2025-01-15'</code> in one INSERT that <b>skips</b> anyone already there. Then show all rows sorted by email.</p>`,
      starter: sql`INSERT INTO newsletter VALUES
  ('amara@example.com', '2025-01-15'),
  ('ben.c@example.com', '2025-01-15'),
  ('kofi@example.com', '2025-01-15');
SELECT * FROM newsletter ORDER BY email;`,
      hint: 'Add ON CONFLICT (email) DO NOTHING',
      solution: sql`INSERT INTO newsletter VALUES
  ('amara@example.com', '2025-01-15'),
  ('ben.c@example.com', '2025-01-15'),
  ('kofi@example.com', '2025-01-15')
ON CONFLICT (email) DO NOTHING;
SELECT * FROM newsletter ORDER BY email;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ups-counter',
      title: 'Count page views',
      setup: sql`CREATE TABLE page_views (page TEXT PRIMARY KEY, views INTEGER NOT NULL);
INSERT INTO page_views VALUES ('/home', 10);`,
      instructions: `<p>A <code>page_views</code> table counts views per page (<code>/home</code> has 10). Record one view each for <code>/home</code> and <code>/about</code> in one statement: new pages start at 1, existing ones go up by 1. Then show all rows sorted by page.</p>`,
      starter: sql`INSERT INTO page_views VALUES ('/home', 1), ('/about', 1)
ON CONFLICT (page) DO NOTHING;
SELECT * FROM page_views ORDER BY page;`,
      hint: 'ON CONFLICT (page) DO UPDATE SET views = page_views.views + 1',
      solution: sql`INSERT INTO page_views VALUES ('/home', 1), ('/about', 1)
ON CONFLICT (page) DO UPDATE SET views = page_views.views + 1;
SELECT * FROM page_views ORDER BY page;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does an upsert do?', options: ['Inserts upside down', 'Inserts, or updates the existing row on a key clash', 'Updates every row', 'Deletes and inserts'], answer: 1, explain: 'One statement, no race.' },
    { q: 'In ON CONFLICT DO UPDATE, what is <code>excluded</code>?', options: ['Rows that were deleted', 'The row you tried to insert', 'The existing row', 'A table of errors'], answer: 1, explain: 'excluded.col is the new value; table.col is the existing one.' },
    { q: 'What does ON CONFLICT need?', options: ['An index on any column', 'A UNIQUE or PRIMARY KEY constraint on the conflict column(s)', 'A trigger', 'Nothing'], answer: 1, explain: 'Otherwise there is no conflict to detect.' },
    { q: 'Why can INSERT OR REPLACE lose data?', options: ['It deletes the old row and inserts a new one, resetting unmentioned columns', 'It skips rows', 'It updates every row', 'It can\'t'], answer: 0, explain: 'Prefer ON CONFLICT DO UPDATE.' }
  ],
  project: {
    id: 'ups-sync',
    title: 'Project: Sync a price list',
    setup: sql`CREATE TABLE supplier_feed (id INTEGER, title TEXT, price NUMERIC(10,2));
INSERT INTO supplier_feed VALUES
  (1, 'Pride and Prejudice', 9.49),
  (2, 'Emma', 7.50),
  (21, 'Persuasion', 8.25),
  (22, 'Mansfield Park', 8.75);`,
    instructions: `<p>A supplier sends <code>supplier_feed</code> (id, title, price). Sync it into <code>books</code> with <b>one</b> statement:</p>
      <ul>
        <li>new ids are inserted with their title and price, author 1, genre 'Classic' and stock 0</li>
        <li>existing ids get the new price, but <b>only if it changed</b> (a WHERE on DO UPDATE)</li>
      </ul>
      <p>Use <code>INSERT INTO books (...) SELECT ... FROM supplier_feed ON CONFLICT ...</code> and <code>RETURNING id, title, price</code> to list the rows that were inserted or changed.</p>`,
    starter: sql`SELECT * FROM supplier_feed;`,
    hint: "INSERT INTO books (id, title, author_id, genre, price, stock) SELECT id, title, 1, 'Classic', price, 0 FROM supplier_feed WHERE true ON CONFLICT (id) DO UPDATE SET price = excluded.price WHERE books.price <> excluded.price RETURNING id, title, price;",
    solution: sql`INSERT INTO books (id, title, author_id, genre, price, stock)
SELECT id, title, 1, 'Classic', price, 0 FROM supplier_feed WHERE true
ON CONFLICT (id) DO UPDATE SET price = excluded.price
WHERE books.price <> excluded.price
RETURNING id, title, price;`,
    tests: `test('Three rows were inserted or changed (Emma\\'s price was the same)', () => {
  assert(result, 'Add RETURNING id, title, price.');
  assertEqual(result.rows.map((r) => Number(r[0])).sort((a, b) => a - b), [1, 21, 22]);
});
test('The new books are there', async () => assertEqual(await count('books'), 22));
test('Pride and Prejudice has the new price', async () => {
  const r = await query('SELECT price FROM books WHERE id = 1');
  assertEqual(Number(r.rows[0][0]), 9.49);
});`,
    stretch: ['Count how many rows were inserted and how many updated (hint: RETURNING a CASE on the old stock).']
  }
});
