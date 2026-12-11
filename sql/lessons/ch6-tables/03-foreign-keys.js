window.LESSONS.push({
  id: 'foreign-keys',
  title: 'Foreign Keys',
  summary: 'REFERENCES links a column to another table\'s key and stops broken links. ON DELETE decides what happens to children when a parent row goes.',
  db: 'empty',
  sections: [
    {
      heading: 'REFERENCES',
      html: `
        <p>In Chapter 4 you used foreign keys that already existed. To create one, add <code>REFERENCES other_table(column)</code> to a column:</p>
        <pre>CREATE TABLE posts (
  id        INTEGER PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES authors(id),
  title     TEXT NOT NULL
);</pre>
        <p>Now the database checks every <code>author_id</code>: it must match an existing author (or be NULL, unless the column is NOT NULL). This is called <b>referential integrity</b>: no links to nowhere.</p>`,
      examples: [
        { code: sql`CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE posts (
  id        INTEGER PRIMARY KEY,
  author_id INTEGER NOT NULL REFERENCES authors(id),
  title     TEXT NOT NULL
);
INSERT INTO authors VALUES (1, 'Ada');
INSERT INTO posts VALUES (10, 1, 'Hello');
INSERT INTO posts VALUES (11, 99, 'Orphan');`, expectError: true }
      ],
      tip: 'SQLite only enforces foreign keys when PRAGMA foreign_keys = ON. This course turns it on for you; in your own SQLite apps, run that PRAGMA every time you connect.'
    },
    {
      heading: 'Deleting a parent row',
      html: `
        <p>What should happen to Ada's posts if Ada is deleted? You choose with <code>ON DELETE</code>:</p>
        <table class="tbl">
          <tr><th>Option</th><th>Effect</th></tr>
          <tr><td><code>NO ACTION</code> / <code>RESTRICT</code> (the default)</td><td>refuse to delete Ada while she still has posts</td></tr>
          <tr><td><code>CASCADE</code></td><td>delete her posts too</td></tr>
          <tr><td><code>SET NULL</code></td><td>keep the posts, set author_id to NULL</td></tr>
          <tr><td><code>SET DEFAULT</code></td><td>set author_id to its default value</td></tr>
        </table>
        <p><code>ON UPDATE</code> works the same way for changes to the parent's key (rarely needed if keys never change).</p>`,
      examples: [
        { caption: 'Default: the delete is refused.', code: sql`CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE posts (id INTEGER PRIMARY KEY, author_id INTEGER REFERENCES authors(id), title TEXT);
INSERT INTO authors VALUES (1, 'Ada');
INSERT INTO posts VALUES (10, 1, 'Hello'), (11, 1, 'Again');
DELETE FROM authors WHERE id = 1;`, expectError: true },
        { caption: 'CASCADE: the posts go too.', code: sql`CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE posts (id INTEGER PRIMARY KEY, author_id INTEGER REFERENCES authors(id) ON DELETE CASCADE, title TEXT);
INSERT INTO authors VALUES (1, 'Ada'), (2, 'Ben');
INSERT INTO posts VALUES (10, 1, 'Hello'), (11, 1, 'Again'), (12, 2, 'Hi');
DELETE FROM authors WHERE id = 1;
SELECT * FROM posts;` },
        { caption: 'SET NULL: the posts stay, unlinked.', code: sql`CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE posts (id INTEGER PRIMARY KEY, author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL, title TEXT);
INSERT INTO authors VALUES (1, 'Ada'), (2, 'Ben');
INSERT INTO posts VALUES (10, 1, 'Hello'), (11, 1, 'Again'), (12, 2, 'Hi');
DELETE FROM authors WHERE id = 1;
SELECT * FROM posts;` }
      ]
    },
    {
      heading: 'Which one to choose?',
      html: `
        <ul>
          <li><b>CASCADE</b> when the child can't exist without the parent: order lines of an order, comments of a deleted post.</li>
          <li><b>SET NULL</b> when the child still makes sense alone: a task whose assignee left the company.</li>
          <li><b>RESTRICT / default</b> when deleting the parent would be a mistake: a customer with invoices. Make the user deal with the children first.</li>
        </ul>
        <p>Cascades can chain (deleting a customer deletes orders, which deletes order lines), so use them deliberately.</p>`,
      examples: []
    },
    {
      heading: 'Table-level foreign keys',
      html: `
        <p>You can also write a foreign key after the columns, which is needed when it covers several columns, and lets you name it:</p>`,
      examples: [
        { code: sql`CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE players (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL,
  team_id INTEGER,
  CONSTRAINT players_team_fk FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL
);
INSERT INTO teams VALUES (1, 'Red');
INSERT INTO players VALUES (1, 'Ada', 1), (2, 'Ben', NULL);
SELECT p.name, t.name AS team FROM players p LEFT JOIN teams t ON t.id = p.team_id;` }
      ]
    }
  ],
  mistakes: [
    'Creating the child table before the parent it references.',
    'Forgetting that a foreign key column can still be NULL unless you add NOT NULL.',
    'CASCADE everywhere: one delete can wipe out far more than you meant.',
    'In your own SQLite apps: forgetting PRAGMA foreign_keys = ON.'
  ],
  recap: [
    'col TYPE REFERENCES parent(id) creates a foreign key.',
    'The database refuses links to rows that don\'t exist.',
    'ON DELETE: default/RESTRICT refuses, CASCADE deletes children, SET NULL unlinks them.',
    'FOREIGN KEY (col) REFERENCES t(id) can go after the columns.'
  ],
  exercises: [
    {
      id: 'fk-comments',
      title: 'Comments belong to posts',
      setup: sql`CREATE TABLE posts (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
INSERT INTO posts VALUES (1, 'Hello world'), (2, 'Second post');`,
      instructions: `<p>A <code>posts</code> table already exists (ids 1 and 2). Create a table <code>comments</code> with <code>id</code> (primary key), <code>post_id</code> (required, references posts) and <code>body</code> (required text). When a post is deleted, its comments must be <b>deleted too</b>. Add one comment on post 1.</p>`,
      starter: sql`CREATE TABLE comments (
  id INTEGER PRIMARY KEY,
  post_id INTEGER,
  body TEXT
);`,
      hint: 'post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE',
      solution: sql`CREATE TABLE comments (
  id      INTEGER PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  body    TEXT NOT NULL
);
INSERT INTO comments VALUES (1, 1, 'Nice post!');`,
      tests: `test('One comment', async () => assertEqual(await count('comments'), 1));
test('A comment on a missing post is refused', async () => assert(await rejects("INSERT INTO comments VALUES (50, 99, 'Lost')"), 'post_id must REFERENCES posts(id).'));
test('post_id is required', async () => assert(await rejects("INSERT INTO comments VALUES (51, NULL, 'No post')"), 'Make post_id NOT NULL.'));
test('Deleting a post deletes its comments', async () => {
  await query('DELETE FROM posts WHERE id = 1');
  assertEqual(await count('comments'), 0, 'Use ON DELETE CASCADE.');
});`
    },
    {
      id: 'fk-set-null',
      title: 'Tasks outlive their owner',
      setup: sql`CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO staff VALUES (1, 'Ada'), (2, 'Ben');`,
      instructions: `<p>A <code>staff</code> table exists (Ada = 1, Ben = 2). Create <code>tasks</code> with <code>id</code> (primary key), <code>title</code> (required) and <code>owner_id</code> (references staff). If a staff member is deleted, their tasks must <b>stay</b>, with no owner. Insert two tasks owned by Ada.</p>`,
      starter: sql`CREATE TABLE tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  owner_id INTEGER REFERENCES staff(id)
);
INSERT INTO tasks VALUES (1, 'Write report', 1), (2, 'Book room', 1);`,
      hint: 'owner_id INTEGER REFERENCES staff(id) ON DELETE SET NULL',
      solution: sql`CREATE TABLE tasks (
  id       INTEGER PRIMARY KEY,
  title    TEXT NOT NULL,
  owner_id INTEGER REFERENCES staff(id) ON DELETE SET NULL
);
INSERT INTO tasks VALUES (1, 'Write report', 1), (2, 'Book room', 1);`,
      tests: `test('Two tasks', async () => assertEqual(await count('tasks'), 2));
test('Deleting Ada keeps her tasks, with no owner', async () => {
  const refused = await rejects('DELETE FROM staff WHERE id = 1');
  assert(!refused, 'Deleting Ada was refused. Use ON DELETE SET NULL.');
  await query('DELETE FROM staff WHERE id = 1');
  assertEqual(await count('tasks'), 2, 'The tasks should stay.');
  const r = await query('SELECT COUNT(*) FROM tasks WHERE owner_id IS NULL');
  assertEqual(Number(r.rows[0][0]), 2, 'Their owner_id should now be NULL.');
});`
    },
    {
      id: 'fk-order',
      title: 'Children first',
      setup: sql`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id));
INSERT INTO customers VALUES (1, 'Ada');
INSERT INTO orders VALUES (1, 1);`,
      instructions: `<p>The database has <code>customers</code> and <code>orders</code> (orders reference customers). This clean-up script fails because it drops the tables in the wrong order: the database won't drop a parent that children still point at. Fix the order so both tables are dropped.</p>`,
      starter: sql`DROP TABLE customers;
DROP TABLE orders;`,
      hint: 'Drop the child (orders) first, then the parent (customers).',
      solution: sql`DROP TABLE orders;
DROP TABLE customers;`,
      tests: `const left = await tables();
test('Both tables are gone', () => assert(!left.includes('customers') && !left.includes('orders'), 'Drop orders first, then customers.'));`
    }
  ],
  quiz: [
    { q: 'What does REFERENCES do?', options: ['Copies the other table', 'Makes the database check the value exists in the other table', 'Creates an index only', 'Joins the tables'], answer: 1, explain: 'It enforces the link.' },
    { q: 'Order lines when their order is deleted: which option fits?', options: ['SET NULL', 'CASCADE', 'RESTRICT', 'SET DEFAULT'], answer: 1, explain: 'A line can\'t exist without its order.' },
    { q: 'What happens by default when you delete a parent that still has children?', options: ['Children are deleted', 'Children get NULL', 'The delete is refused', 'Nothing is checked'], answer: 2, explain: 'NO ACTION / RESTRICT refuses it.' },
    { q: 'Can a foreign key column hold NULL?', options: ['Never', 'Yes, unless it is NOT NULL', 'Only with CASCADE', 'Only in SQLite'], answer: 1, explain: 'NULL means "no link". Add NOT NULL to require one.' }
  ],
  project: {
    id: 'fk-library',
    title: 'Project: A tiny library',
    instructions: `<p>Create a three-table library:</p>
      <ul>
        <li><code>members</code>: <code>id</code> (primary key), <code>name</code> (required)</li>
        <li><code>books</code>: <code>id</code> (primary key), <code>title</code> (required)</li>
        <li><code>loans</code>: <code>id</code> (primary key), <code>member_id</code> and <code>book_id</code> (both required, both foreign keys), <code>due</code> (a required date)</li>
      </ul>
      <p>Rules: deleting a <b>member</b> must be <b>refused</b> while they have loans. Deleting a <b>book</b> deletes its loans. Then add one member, one book and one loan.</p>`,
    starter: sql`-- members, books, loans
`,
    hint: 'loans: member_id INTEGER NOT NULL REFERENCES members(id), book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE',
    solution: sql`CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE loans (
  id        INTEGER PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members(id),
  book_id   INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  due       DATE NOT NULL
);
INSERT INTO members VALUES (1, 'Ada');
INSERT INTO books VALUES (1, 'Emma');
INSERT INTO loans VALUES (1, 1, 1, '2025-04-01');`,
    tests: `test('Three tables with one row each', async () => {
  for (const t of ['members', 'books', 'loans']) assertEqual(await count(t), 1, t + ':');
});
test('A loan for a missing member or book is refused', async () => assert(await rejects("INSERT INTO loans VALUES (2, 99, 1, '2025-04-01')") && await rejects("INSERT INTO loans VALUES (3, 1, 99, '2025-04-01')"), 'Both member_id and book_id must be foreign keys.'));
test('due is required', async () => assert(await rejects('INSERT INTO loans VALUES (4, 1, 1, NULL)'), 'Make due NOT NULL.'));
test('A member with loans can\\'t be deleted', async () => assert(await rejects('DELETE FROM members WHERE id = 1'), 'Leave member_id without CASCADE so the delete is refused.'));
test('Deleting a book deletes its loans', async () => {
  await query('DELETE FROM books WHERE id = 1');
  assertEqual(await count('loans'), 0, 'Use ON DELETE CASCADE on book_id.');
});`,
    stretch: ['Add a returned date that can be NULL, and a CHECK that it is not before the loan was made.']
  }
});
