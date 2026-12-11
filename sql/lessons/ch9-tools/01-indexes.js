window.LESSONS.push({
  id: 'indexes',
  title: 'Indexes',
  summary: 'Make lookups fast with CREATE INDEX: single, composite and unique indexes, what they cost, and a first look at EXPLAIN.',
  db: 'bookshop',
  sections: [
    {
      heading: 'The index at the back of the book',
      html: `
        <p>To find "Foundation" in a table without help, the database reads <b>every row</b> and checks each one: a <b>full table scan</b>. Fine for 20 rows, slow for 20 million.</p>
        <p>An <b>index</b> is like the index at the back of a book: a separate, sorted list of one column's values, each pointing at its row. The database can jump straight to the right place instead of reading everything.</p>
        <pre>CREATE INDEX index_name ON table_name (column);</pre>
        <p>You never mention an index in your SELECT. The database decides by itself when to use one; your query stays exactly the same, it just gets faster.</p>`,
      examples: [
        { code: sql`CREATE INDEX idx_books_genre ON books (genre);

SELECT title, price FROM books WHERE genre = 'Fantasy';` }
      ]
    },
    {
      heading: 'A first look at EXPLAIN',
      html: `
        <p>Put <b>EXPLAIN</b> in front of a query to see the database's <b>plan</b> instead of the answer. SQLite says <code>EXPLAIN QUERY PLAN</code>; PostgreSQL says <code>EXPLAIN</code>.</p>
        <ul>
          <li class="only-sqlite"><b>SCAN books</b> means "read every row". <b>SEARCH books USING INDEX …</b> means "jump in with the index".</li>
          <li class="only-postgres"><b>Seq Scan</b> means "read every row". <b>Index Scan</b> or <b>Bitmap Index Scan</b> means "use the index". The cost numbers are the planner's estimates.</li>
        </ul>`,
      examples: [
        { code: { sqlite: sql`EXPLAIN QUERY PLAN
SELECT * FROM books WHERE genre = 'Fantasy';

CREATE INDEX idx_books_genre ON books (genre);

EXPLAIN QUERY PLAN
SELECT * FROM books WHERE genre = 'Fantasy';`, postgres: sql`EXPLAIN
SELECT * FROM books WHERE genre = 'Fantasy';

CREATE INDEX idx_books_genre ON books (genre);

EXPLAIN
SELECT * FROM books WHERE genre = 'Fantasy';` } }
      ]
    },
    {
      heading: 'Why PostgreSQL may ignore your index',
      html: `
        <p>Run the PostgreSQL version above and the plan still says <b>Seq Scan</b>, even with the index. That is the planner being clever: the table is so small that reading it all is cheaper than going through the index. On a big table the same query would use it.</p>
        <p>To see the index plan on a tiny table you can discourage scans for a moment (only for learning, never in real use):</p>`,
      examples: [
        { only: 'postgres', code: sql`CREATE INDEX idx_books_genre ON books (genre);
SET enable_seqscan = off;
EXPLAIN SELECT * FROM books WHERE genre = 'Fantasy';` },
        { only: 'sqlite', code: sql`-- SQLite uses an index whenever one fits, even on small tables.
-- Without a WHERE on an indexed column, it has to scan:
CREATE INDEX idx_books_genre ON books (genre);
EXPLAIN QUERY PLAN SELECT * FROM books WHERE price > 10;` }
      ]
    },
    {
      heading: 'Composite indexes',
      html: `
        <p>An index can cover several columns, sorted by the first, then the second, like a phone book sorted by last name, then first name.</p>
        <pre>CREATE INDEX idx_orders_customer_date ON orders (customer_id, order_date);</pre>
        <p>It helps queries that filter on <code>customer_id</code>, or on <code>customer_id</code> <b>and</b> <code>order_date</code>. It does <b>not</b> help a query on <code>order_date</code> alone, just as a phone book can't find everyone called "Sam" quickly. Put the column you filter on most (usually with <code>=</code>) first.</p>`,
      examples: [
        { code: { sqlite: sql`CREATE INDEX idx_orders_customer_date ON orders (customer_id, order_date);

EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3 AND order_date >= '2024-06-01';

EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE order_date >= '2024-06-01';`, postgres: sql`CREATE INDEX idx_orders_customer_date ON orders (customer_id, order_date);
SET enable_seqscan = off;

EXPLAIN
SELECT * FROM orders WHERE customer_id = 3 AND order_date >= '2024-06-01';` } }
      ]
    },
    {
      heading: 'Unique indexes',
      html: `
        <p><code>CREATE UNIQUE INDEX</code> speeds up lookups <b>and</b> refuses duplicates, like a UNIQUE constraint. In fact, PRIMARY KEY and UNIQUE constraints quietly create an index for you.</p>`,
      examples: [
        { code: sql`CREATE UNIQUE INDEX idx_authors_name ON authors (name);

INSERT INTO authors (name, country) VALUES ('Jane Austen', 'England');` , expectError: true }
      ]
    },
    {
      heading: 'The cost of an index',
      html: `
        <p>Indexes are not free:</p>
        <ul>
          <li>every INSERT, UPDATE and DELETE must also update each index, so writes get a little slower</li>
          <li>each index takes disk space</li>
        </ul>
        <p>So index the columns you <b>search, join and sort on often</b>: foreign keys (<code>orders.customer_id</code>), columns in frequent WHERE clauses, and columns used to look things up (<code>email</code>). Don't index every column "just in case". <code>DROP INDEX name;</code> removes one.</p>`
    }
  ],
  mistakes: [
    'Indexing every column: writes slow down and most indexes are never used.',
    'Forgetting to index foreign key columns that you join on all the time.',
    'A composite index in the wrong order: (order_date, customer_id) does not help WHERE customer_id = 3.',
    'Judging an index on a tiny table: the planner may rightly ignore it.'
  ],
  recap: [
    'CREATE INDEX name ON table (col); the database picks it up by itself.',
    'EXPLAIN (PostgreSQL) / EXPLAIN QUERY PLAN (SQLite) shows scan vs index.',
    'Composite indexes work left to right.',
    'UNIQUE indexes also block duplicates. Indexes speed reads and slow writes.'
  ],
  exercises: [
    {
      id: 'idx-customer',
      title: 'Index a foreign key',
      instructions: `<p>Queries look up orders by customer all the time. Create an index called <code>idx_orders_customer</code> on <code>orders (customer_id)</code>, then select <code>id</code> and <code>order_date</code> of customer <b>3</b>'s orders, by order_date.</p>`,
      starter: sql`SELECT id, order_date
FROM orders
WHERE customer_id = 3
ORDER BY order_date;`,
      hint: 'CREATE INDEX idx_orders_customer ON orders (customer_id);',
      solution: sql`CREATE INDEX idx_orders_customer ON orders (customer_id);

SELECT id, order_date
FROM orders
WHERE customer_id = 3
ORDER BY order_date;`,
      tests: `await expectSolution({ ordered: true });
const idx = await indexes('orders');
test('idx_orders_customer exists', () => assert(idx.some((i) => i.name === 'idx_orders_customer'), 'Create an index called idx_orders_customer.'));
test('It indexes customer_id', () => assert(idx.some((i) => /\\( ?customer_id ?\\)/.test(i.def)), 'Index the customer_id column.'));`
    },
    {
      id: 'idx-composite',
      title: 'Two columns, in the right order',
      instructions: `<p>The shop page lists a genre's books from cheapest up: <code>WHERE genre = … ORDER BY price</code>. Create a composite index <code>idx_books_genre_price</code> on <b>genre, then price</b>. Then list <code>title</code> and <code>price</code> of the <b>Fantasy</b> books, cheapest first.</p>`,
      starter: sql`SELECT title, price
FROM books
WHERE genre = 'Fantasy'
ORDER BY price;`,
      hint: 'CREATE INDEX idx_books_genre_price ON books (genre, price);',
      solution: sql`CREATE INDEX idx_books_genre_price ON books (genre, price);

SELECT title, price
FROM books
WHERE genre = 'Fantasy'
ORDER BY price;`,
      tests: `await expectSolution({ ordered: true });
const idx = await indexes('books');
test('A (genre, price) index exists', () => assert(idx.some((i) => /\\( ?genre ?, ?price ?\\)/.test(i.def)), 'Create an index on books (genre, price), genre first.'));`
    },
    {
      id: 'idx-unique',
      title: 'One name per user',
      db: 'streaming',
      instructions: `<p>Usernames must be unique. Create a <b>unique</b> index <code>idx_users_username</code> on <code>users (username)</code>. Then show the number of users as <code>users</code>.</p>`,
      starter: sql`SELECT COUNT(*) AS users FROM users;`,
      hint: 'CREATE UNIQUE INDEX idx_users_username ON users (username);',
      solution: sql`CREATE UNIQUE INDEX idx_users_username ON users (username);

SELECT COUNT(*) AS users FROM users;`,
      tests: `await expectSolution();
const idx = await indexes('users');
test('A unique index on username', () => assert(idx.some((i) => /unique/.test(i.def) && /\\( ?username ?\\)/.test(i.def)), 'Use CREATE UNIQUE INDEX on users (username).'));
test('A second "nova" is refused', async () => assert(await rejects("INSERT INTO users (id, username) VALUES (99, 'nova')"), 'The index should refuse a duplicate username.'));`
    }
  ],
  quiz: [
    { q: 'What does an index mainly speed up?', options: ['Inserting rows', 'Finding rows by a column\'s value', 'Creating tables', 'Deleting tables'], answer: 1, explain: 'Reads that search, join or sort on the indexed column get faster.' },
    { q: 'Do you need to name the index in your SELECT to use it?', options: ['Yes, with USING INDEX', 'No, the database chooses by itself', 'Only in SQLite', 'Only for UNIQUE indexes'], answer: 1, explain: 'The planner picks indexes automatically.' },
    { q: 'An index on (customer_id, order_date) helps which WHERE most?', options: ["order_date > '2024-06-01'", 'customer_id = 3', 'status = \'shipped\'', 'price > 10'], answer: 1, explain: 'Composite indexes work from the left column.' },
    { q: 'What do indexes cost?', options: ['Nothing', 'Slower writes and extra space', 'Slower reads', 'They remove NULLs'], answer: 1, explain: 'Every write must update each index too.' },
    { q: 'PostgreSQL shows "Seq Scan" on a 20-row table even with an index. Why?', options: ['The index is broken', 'Reading 20 rows is cheaper than using the index', 'PostgreSQL ignores indexes', 'You forgot COMMIT'], answer: 1, explain: 'The planner compares costs and picks the cheaper plan.' }
  ],
  project: {
    id: 'idx-tune',
    title: 'Project: Tune the streaming app',
    db: 'streaming',
    instructions: `<p>The streaming app runs these queries constantly:</p>
      <ol>
        <li>a user's history: <code>WHERE user_id = ? ORDER BY played_at</code> on plays</li>
        <li>how often a song is played: <code>WHERE song_id = ?</code> on plays</li>
        <li>songs by genre: <code>WHERE genre = ?</code> on songs</li>
      </ol>
      <p>Create one index for each: <code>idx_plays_user_time</code> on plays (user_id, played_at), <code>idx_plays_song</code> on plays (song_id), and <code>idx_songs_genre</code> on songs (genre). Finish with query 1 for user <b>2</b>: <code>song_id</code> and <code>played_at</code>, by played_at.</p>`,
    starter: sql`SELECT song_id, played_at
FROM plays
WHERE user_id = 2
ORDER BY played_at;`,
    hint: 'Three CREATE INDEX statements, then the SELECT.',
    solution: sql`CREATE INDEX idx_plays_user_time ON plays (user_id, played_at);
CREATE INDEX idx_plays_song ON plays (song_id);
CREATE INDEX idx_songs_genre ON songs (genre);

SELECT song_id, played_at
FROM plays
WHERE user_id = 2
ORDER BY played_at;`,
    tests: `await expectSolution({ ordered: true });
const p = await indexes('plays'), s = await indexes('songs');
test('plays (user_id, played_at)', () => assert(p.some((i) => /\\( ?user_id ?, ?played_at ?\\)/.test(i.def)), 'Index plays on (user_id, played_at).'));
test('plays (song_id)', () => assert(p.some((i) => /\\( ?song_id ?\\)/.test(i.def)), 'Index plays on (song_id).'));
test('songs (genre)', () => assert(s.some((i) => /\\( ?genre ?\\)/.test(i.def)), 'Index songs on (genre).'));`,
    stretch: ['Run EXPLAIN on query 1 before and after the index and compare the plans.']
  }
});
