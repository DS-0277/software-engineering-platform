window.LESSONS.push({
  id: 'create-table',
  title: 'CREATE TABLE',
  summary: 'Design and create your own tables: column names and types, naming conventions, IF NOT EXISTS and DROP TABLE.',
  db: 'empty',
  sections: [
    {
      heading: 'Your first table',
      html: `
        <p>So far you've read tables that already existed. Now you'll make your own. This lesson uses an <b>empty</b> database, so open <b>▦ Tables</b> after running to see what you built.</p>
        <pre>CREATE TABLE table_name (
  column_name  TYPE,
  column_name  TYPE,
  …
);</pre>
        <p>Each column gets a name and a type, separated by commas (but no comma after the last one).</p>`,
      examples: [
        { code: sql`CREATE TABLE pets (
  id      INTEGER,
  name    TEXT,
  species TEXT,
  born    DATE
);
INSERT INTO pets VALUES (1, 'Biscuit', 'dog', '2021-04-02');
SELECT * FROM pets;` }
      ]
    },
    {
      heading: 'Choosing types',
      html: `
        <p>Pick the type that matches the meaning of the data, not just what it looks like:</p>
        <table class="tbl">
          <tr><th>Data</th><th>Type</th><th>Why</th></tr>
          <tr><td>counts, ids, years</td><td><code>INTEGER</code></td><td>whole numbers you calculate with</td></tr>
          <tr><td>money</td><td><code>NUMERIC(10,2)</code></td><td>exact decimals</td></tr>
          <tr><td>measurements</td><td><code>REAL</code></td><td>approximate is fine</td></tr>
          <tr><td>names, emails, codes</td><td><code>TEXT</code></td><td>even postcodes and phone numbers: you never add them up, and leading zeros matter</td></tr>
          <tr><td>yes/no</td><td><code>BOOLEAN</code></td><td>true or false</td></tr>
          <tr><td>dates and times</td><td><code>DATE</code>, <code>TIMESTAMP</code></td><td>so date functions and sorting work</td></tr>
        </table>
        <p class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> enforces these types: a TEXT value in an INTEGER column is an error. You'll also see <code>VARCHAR(n)</code> (text with a maximum length) in PostgreSQL code.</p>
        <p class="only-sqlite"><span class="engine-tag sqlite">SQLite</span> treats the type as a preference (type affinity, from Chapter 2). Add <code>STRICT</code> after the closing bracket to make it enforce types like other databases.</p>`,
      examples: [
        { code: sql`CREATE TABLE products (
  id        INTEGER,
  sku       TEXT,
  name      TEXT,
  price     NUMERIC(10,2),
  weight_kg REAL,
  in_stock  BOOLEAN,
  added_on  DATE
);
INSERT INTO products VALUES (1, '00731', 'Desk lamp', 24.99, 1.2, TRUE, '2025-01-10');
SELECT * FROM products;` },
        { code: sql`CREATE TABLE strict_test (id INTEGER, qty INTEGER) STRICT;
INSERT INTO strict_test VALUES (1, 'lots');`, only: 'sqlite', expectError: true }
      ]
    },
    {
      heading: 'Naming conventions',
      html: `
        <p>Good names make every query easier to read. Common conventions (the ones this course uses):</p>
        <ul>
          <li><b>lower_snake_case</b>: <code>order_items</code>, <code>shipped_date</code>. Unquoted names in PostgreSQL are folded to lower case anyway.</li>
          <li><b>Plural table names</b> (<code>customers</code>), <b>singular column names</b> (<code>name</code>).</li>
          <li>The primary key is <code>id</code>; a foreign key is <code>other_table_singular_id</code>: <code>customer_id</code>.</li>
          <li>No spaces or reserved words (<code>order</code>, <code>user</code>, <code>group</code>). They'd need "double quotes" everywhere.</li>
        </ul>`,
      examples: []
    },
    {
      heading: 'IF NOT EXISTS and DROP TABLE',
      html: `
        <p>Creating a table that already exists is an error. <code>CREATE TABLE IF NOT EXISTS</code> quietly does nothing instead, which is handy in setup scripts.</p>
        <p><code>DROP TABLE name</code> deletes a table <b>and all its rows</b>. There's no undo (outside a transaction, Chapter 7), so be careful. <code>DROP TABLE IF EXISTS</code> avoids an error when it's already gone.</p>`,
      examples: [
        { code: sql`CREATE TABLE notes (id INTEGER, body TEXT);
CREATE TABLE notes (id INTEGER, body TEXT);`, expectError: true },
        { code: sql`CREATE TABLE notes (id INTEGER, body TEXT);
CREATE TABLE IF NOT EXISTS notes (id INTEGER, body TEXT);
DROP TABLE notes;
DROP TABLE IF EXISTS notes;
SELECT 'all fine' AS result;` }
      ]
    }
  ],
  mistakes: [
    'A comma after the last column.',
    'Storing numbers you calculate with as TEXT, or codes with leading zeros as INTEGER.',
    'Using reserved words like order or user as table names.',
    'Running DROP TABLE on the wrong table. Read it twice.'
  ],
  recap: [
    'CREATE TABLE name (column TYPE, ...);',
    'Choose types by meaning: INTEGER, NUMERIC, REAL, TEXT, BOOLEAN, DATE, TIMESTAMP.',
    'lower_snake_case, plural tables, id and something_id keys.',
    'IF NOT EXISTS / IF EXISTS avoid errors; DROP TABLE deletes everything.'
  ],
  exercises: [
    {
      id: 'ct-books',
      title: 'A reading list',
      instructions: `<p>Create a table <code>reading_list</code> with these columns, in this order:</p>
        <ul><li><code>id</code> INTEGER</li><li><code>title</code> TEXT</li><li><code>pages</code> INTEGER</li><li><code>started</code> DATE</li></ul>
        <p>Then show its (empty) contents with <code>SELECT * FROM reading_list;</code>.</p>`,
      starter: sql`CREATE TABLE reading_list (
  id INTEGER
);
SELECT * FROM reading_list;`,
      hint: 'Add title TEXT, pages INTEGER, started DATE, separated by commas.',
      solution: sql`CREATE TABLE reading_list (
  id      INTEGER,
  title   TEXT,
  pages   INTEGER,
  started DATE
);
SELECT * FROM reading_list;`,
      tests: `const cols = await columns('reading_list');
test('The table exists', () => assert(cols.length > 0, 'Create a table called reading_list.'));
test('It has the four columns in order', () => assertEqual(cols.map((c) => c.name), ['id', 'title', 'pages', 'started']));
test('pages is an integer column', () => assert(/int/.test(cols[2] && cols[2].type), 'pages should be INTEGER.'));
test('started is a date column', () => assert(/date/.test(cols[3] && cols[3].type), 'started should be DATE.'));`
    },
    {
      id: 'ct-money',
      title: 'The right types',
      instructions: `<p>Create a table <code>invoices</code> with columns <code>id</code> (whole number), <code>customer</code> (text), <code>amount</code> (money, 2 decimal places, exact), <code>paid</code> (yes/no) and <code>issued</code> (a date). Then insert one invoice: id 1, customer 'Acme', amount 120.50, not paid, issued 2025-03-01. Finish with <code>SELECT * FROM invoices;</code></p>`,
      starter: sql`CREATE TABLE invoices (
  id INTEGER,
  customer TEXT,
  amount REAL
);
SELECT * FROM invoices;`,
      hint: 'amount NUMERIC(10,2), paid BOOLEAN, issued DATE; INSERT INTO invoices VALUES (1, \'Acme\', 120.50, FALSE, \'2025-03-01\');',
      solution: sql`CREATE TABLE invoices (
  id       INTEGER,
  customer TEXT,
  amount   NUMERIC(10,2),
  paid     BOOLEAN,
  issued   DATE
);
INSERT INTO invoices VALUES (1, 'Acme', 120.50, FALSE, '2025-03-01');
SELECT * FROM invoices;`,
      tests: `const cols = await columns('invoices');
test('Five columns', () => assertEqual(cols.map((c) => c.name), ['id', 'customer', 'amount', 'paid', 'issued']));
test('amount is exact (NUMERIC)', () => assert(/numeric|decimal/.test(cols[2] && cols[2].type), 'Use NUMERIC(10,2) for money.'));
test('paid is BOOLEAN', () => assert(/bool/.test(cols[3] && cols[3].type), 'Use BOOLEAN for yes/no.'));
test('One invoice', async () => assertEqual(await count('invoices'), 1));`
    },
    {
      id: 'ct-drop',
      title: 'Start again safely',
      instructions: `<p>Write a script that can be run again and again without errors: <b>drop</b> the table <code>scores</code> if it exists, create it with columns <code>player</code> TEXT and <code>points</code> INTEGER, insert one row ('Ada', 10), and select everything.</p>`,
      starter: sql`CREATE TABLE scores (player TEXT, points INTEGER);
INSERT INTO scores VALUES ('Ada', 10);
SELECT * FROM scores;`,
      hint: 'Start with DROP TABLE IF EXISTS scores;',
      solution: sql`DROP TABLE IF EXISTS scores;
CREATE TABLE scores (player TEXT, points INTEGER);
INSERT INTO scores VALUES ('Ada', 10);
SELECT * FROM scores;`,
      tests: `test('Uses DROP TABLE IF EXISTS', () => assert(uses('DROP TABLE IF EXISTS'), 'Begin with DROP TABLE IF EXISTS scores.'));
test('One row in scores', async () => assertEqual(await count('scores'), 1));`
    }
  ],
  quiz: [
    { q: 'Which type suits a UK phone number like 07700 900123?', options: ['INTEGER', 'REAL', 'TEXT', 'NUMERIC'], answer: 2, explain: 'You never calculate with it, and the leading zero matters.' },
    { q: 'What does DROP TABLE do?', options: ['Empties the table', 'Deletes the table and all its rows', 'Hides the table', 'Removes one column'], answer: 1, explain: 'The table is gone, rows and all.' },
    { q: 'Which is a good table name in this course\'s style?', options: ['OrderItems', 'order items', 'order_items', 'ORDER'], answer: 2, explain: 'lower_snake_case and plural.' },
    { q: 'What does IF NOT EXISTS do on CREATE TABLE?', options: ['Replaces the table', 'Does nothing (no error) if it already exists', 'Creates a copy', 'Checks every row'], answer: 1, explain: 'Handy for scripts you run more than once.' },
    { q: 'How do you make SQLite enforce column types?', options: ['It always does', 'Add STRICT after the table definition', 'Use VARCHAR', 'You can\'t'], answer: 1, explain: 'CREATE TABLE t (...) STRICT;' }
  ],
  project: {
    id: 'ct-recipes',
    title: 'Project: A recipe box',
    instructions: `<p>Design and create a table <code>recipes</code> for a recipe app. It must have <b>at least</b> these columns (choose good types):</p>
      <ul>
        <li><code>id</code>, <code>title</code>, <code>servings</code> (a whole number), <code>prep_minutes</code> (a whole number)</li>
        <li><code>vegetarian</code> (yes/no)</li>
        <li><code>added_on</code> (a date)</li>
      </ul>
      <p>Insert <b>three</b> recipes of your choice, then show the vegetarian ones sorted by prep time.</p>`,
    starter: sql`-- Create the recipes table here

-- Insert three recipes

-- Show the vegetarian ones, quickest first
`,
    hint: "CREATE TABLE recipes (id INTEGER, title TEXT, servings INTEGER, prep_minutes INTEGER, vegetarian BOOLEAN, added_on DATE); then three INSERTs; SELECT * FROM recipes WHERE vegetarian ORDER BY prep_minutes;",
    solution: sql`CREATE TABLE recipes (
  id           INTEGER,
  title        TEXT,
  servings     INTEGER,
  prep_minutes INTEGER,
  vegetarian   BOOLEAN,
  added_on     DATE
);
INSERT INTO recipes VALUES (1, 'Tomato soup', 4, 25, TRUE, '2025-02-01');
INSERT INTO recipes VALUES (2, 'Chicken curry', 4, 45, FALSE, '2025-02-03');
INSERT INTO recipes VALUES (3, 'Pancakes', 2, 15, TRUE, '2025-02-08');
SELECT * FROM recipes
WHERE vegetarian = TRUE
ORDER BY prep_minutes;`,
    tests: `const cols = await columns('recipes');
const names = cols.map((c) => c.name);
test('Has the required columns', () => ['id', 'title', 'servings', 'prep_minutes', 'vegetarian', 'added_on'].forEach((n) => assert(names.includes(n), 'Missing column ' + n + '.')));
const type = (n) => (cols.find((c) => c.name === n) || {}).type || '';
test('Whole numbers for servings and prep_minutes', () => assert(/int/.test(type('servings')) && /int/.test(type('prep_minutes')), 'Use INTEGER for servings and prep_minutes.'));
test('vegetarian is BOOLEAN and added_on is DATE', () => assert(/bool/.test(type('vegetarian')) && /date/.test(type('added_on')), 'Use BOOLEAN and DATE.'));
test('Three recipes', async () => assertEqual(await count('recipes'), 3));
test('The last query shows only vegetarian recipes, quickest first', async () => {
  const want = await query('SELECT title FROM recipes WHERE vegetarian = TRUE ORDER BY prep_minutes');
  assert(result && result.rows.length === want.rows.length, 'Show only the vegetarian recipes.');
  const ti = result.columns.map((c) => c.toLowerCase()).indexOf('title');
  assert(ti >= 0, 'Include the title column.');
  assertEqual(result.rows.map((r) => r[ti]), want.rows.map((r) => r[0]), 'Sort by prep_minutes.');
});`,
    stretch: ['Add a NOT NULL rule to title (next lesson!).']
  }
});
