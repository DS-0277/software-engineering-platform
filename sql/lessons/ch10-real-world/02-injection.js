var LOGIN_TABLE = sql`CREATE TABLE app_users (id INTEGER PRIMARY KEY, username TEXT NOT NULL, password_hash TEXT NOT NULL, is_admin BOOLEAN NOT NULL);
INSERT INTO app_users VALUES
  (1, 'admin', 'x9$k2...', TRUE),
  (2, 'nova',  'p4#mm...', FALSE),
  (3, 'kai',   'z7!qq...', FALSE);
`;

window.LESSONS.push({
  id: 'injection',
  title: 'SQL Injection and Security',
  summary: 'How SQL injection works, why placeholders stop it, escaping quotes, and least privilege with views, GRANT and REVOKE.',
  db: 'empty',
  sections: [
    {
      heading: 'Gluing strings is dangerous',
      html: `
        <p>Imagine a login form whose code builds SQL by gluing the typed text into a string:</p>
        <pre>sql = "SELECT * FROM app_users WHERE username = '" + typed + "'"</pre>
        <p>If someone types <code>nova</code>, the database gets a normal query. But if they type <code>' OR '1'='1</code>, the quote <b>closes the string early</b> and the rest becomes SQL:</p>
        <pre>SELECT * FROM app_users WHERE username = '' OR '1'='1'</pre>
        <p><code>'1'='1'</code> is always true, so every user comes back, and the app may log the attacker in as the first one: the admin. This is <b>SQL injection</b>, one of the most common and most damaging security bugs on the web.</p>`,
      examples: [
        { code: LOGIN_TABLE + sql`
-- what the glued string becomes when someone types:  ' OR '1'='1
SELECT id, username, is_admin FROM app_users WHERE username = '' OR '1'='1';` }
      ]
    },
    {
      heading: 'It gets worse',
      html: `
        <p>Injection isn't just about logging in. Depending on the app and database, an attacker can read other tables (<code>' UNION SELECT … --</code>), change data, or delete it. The <code>--</code> trick comments out whatever the app added after the value:</p>`,
      examples: [
        { code: LOGIN_TABLE + sql`
-- typed:  admin' --      (the password check after it is commented out)
SELECT id, username FROM app_users WHERE username = 'admin' --' AND password_hash = '...'
;` }
      ]
    },
    {
      heading: 'The fix: placeholders',
      html: `
        <p>With a placeholder the SQL text is fixed and the typed value travels <b>separately</b>. The database treats the whole input as one value, quotes and all, so <code>' OR '1'='1</code> is just a strange username that matches nobody.</p>
        <pre>// safe
db.query("SELECT * FROM app_users WHERE username = $1", [typed]);</pre>
        <p>The effect is the same as if every quote in the input had been doubled. In SQL, a quote inside a string is written as <b>two</b> quotes: <code>'O''Brien'</code>.</p>`,
      examples: [
        { code: LOGIN_TABLE + sql`
-- what a placeholder effectively searches for: the input as one plain value
SELECT id, username FROM app_users WHERE username = ''' OR ''1''=''1';` }
      ]
    },
    {
      heading: 'More layers of defence',
      html: `
        <ul>
          <li><b>Always placeholders</b> for values. Never glue user input into SQL, not even "just numbers".</li>
          <li><b>Allow-lists</b> for things placeholders can't hold, like a column name to sort by: check it against a fixed list in your code.</li>
          <li><b>Least privilege</b>: the app's database account should only be allowed what it needs. A reporting tool doesn't need DELETE.</li>
          <li><b>Views</b> that expose only safe columns (no password hashes, no emails) to tools and people who don't need them.</li>
          <li>Store passwords as slow, salted <b>hashes</b> (bcrypt, argon2), never as plain text.</li>
        </ul>`
    },
    {
      heading: 'GRANT and REVOKE',
      html: `
        <p>Server databases like PostgreSQL have users and roles with permissions. <code>GRANT</code> gives a permission, <code>REVOKE</code> takes it away. SQLite has no users: it is a file, so whoever can open the file can do everything, and you protect it with file permissions instead.</p>`,
      examples: [
        { only: 'postgres', db: 'bookshop', code: sql`CREATE ROLE reporting;
GRANT SELECT ON books, orders, order_items TO reporting;   -- read only, three tables
REVOKE ALL ON customers FROM reporting;                    -- no customer details

SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE grantee = 'reporting'
ORDER BY table_name;` },
        { only: 'sqlite', db: 'bookshop', code: sql`-- SQLite has no GRANT. A view is still a good way to share only safe columns:
CREATE VIEW customer_directory AS
SELECT name, city FROM customers;

SELECT * FROM customer_directory LIMIT 5;` }
      ]
    }
  ],
  mistakes: [
    'Building SQL by gluing in user input, even in "internal" tools.',
    'Escaping quotes by hand instead of using placeholders.',
    'Letting the app connect as a database superuser.',
    'Storing passwords as plain text.'
  ],
  recap: [
    'Injection: input that closes a string and becomes SQL.',
    'Placeholders keep values separate, so input can never become SQL.',
    'Inside SQL strings a quote is written twice: \'O\'\'Brien\'.',
    'Least privilege: GRANT only what is needed; share safe columns through views.'
  ],
  exercises: [
    {
      id: 'inj-quotes',
      title: 'A name with a quote',
      db: 'bookshop',
      instructions: `<p>Add the author <b>Flann O'Brien</b> (country <b>Ireland</b>, born <b>1911</b>), then select the <code>name</code> of authors whose name contains <code>O'Brien</code>. You'll need to write the quote correctly inside the SQL strings.</p>`,
      starter: sql`INSERT INTO authors (name, country, born) VALUES ('Flann O'Brien', 'Ireland', 1911);`,
      hint: "Double the quote inside the string: 'Flann O''Brien'",
      solution: sql`INSERT INTO authors (name, country, born) VALUES ('Flann O''Brien', 'Ireland', 1911);

SELECT name FROM authors WHERE name LIKE '%O''Brien%';`,
      tests: `await expectSolution();`
    },
    {
      id: 'inj-safe-search',
      title: 'What the placeholder sees',
      setup: LOGIN_TABLE,
      instructions: `<p>Someone typed <code>admin' --</code> into the login box. Write the query a <b>safe</b> app effectively runs: select <code>id</code> and <code>username</code> from app_users where username equals that whole input <b>as one value</b> (quote doubled). It should find nobody.</p>`,
      starter: sql`SELECT id, username FROM app_users WHERE username = 'admin' --';`,
      hint: "WHERE username = 'admin'' --'",
      solution: sql`SELECT id, username FROM app_users WHERE username = 'admin'' --';`,
      tests: `await expectSolution();
test('Nobody is found', () => assert(result && result.rows.length === 0, 'The safe query should return no rows.'));`
    }
  ],
  quiz: [
    { q: "Why does typing ' OR '1'='1 log someone in on a badly written site?", options: ['It is the default admin password', 'The quote ends the string and OR \'1\'=\'1\' makes the condition always true', 'It crashes the database', 'It uses a placeholder'], answer: 1, explain: 'The input became part of the SQL.' },
    { q: 'What is the real fix for SQL injection?', options: ['Removing quotes from input', 'Placeholders / parameterized queries', 'Making the table name secret', 'Using uppercase SQL'], answer: 1, explain: 'Values travel separately, so they can never become SQL.' },
    { q: "How do you write the name O'Brien inside a SQL string?", options: ["'O\\'Brien'", "'O''Brien'", '"O\'Brien"', "'O'Brien'"], answer: 1, explain: 'Two single quotes mean one quote character.' },
    { q: 'A sort-by column name comes from the user. Placeholders can\'t hold names, so…', options: ['Glue it in anyway', 'Check it against an allow-list of column names', 'Put it in quotes', 'Use a trigger'], answer: 1, explain: 'Only accept values from a fixed list.' },
    { q: 'Least privilege means…', options: ['Use the admin account everywhere', 'Give each account only the permissions it needs', 'Delete old users', 'Hide the database name'], answer: 1, explain: 'If the app is attacked, the damage is limited.' }
  ],
  project: {
    id: 'inj-safe-view',
    title: 'Project: A safe view for the support team',
    db: 'bookshop',
    instructions: `<p>The support team needs to look up orders, but must not see customer <b>emails</b>. Create a view <code>support_orders</code> with exactly these columns:</p>
      <ul>
        <li><code>order_id</code>, <code>order_date</code>, <code>status</code></li>
        <li><code>customer_name</code> and <code>city</code></li>
        <li><code>items</code>: number of copies in the order</li>
      </ul>
      <p>Then show the <b>pending</b> orders from the view, by order_id.</p>`,
    starter: sql`-- CREATE VIEW support_orders AS ...

SELECT * FROM support_orders WHERE status = 'pending' ORDER BY order_id;`,
    hint: 'Join orders, customers and order_items; GROUP BY the order and customer columns; SUM(oi.quantity) AS items.',
    solution: sql`CREATE VIEW support_orders AS
SELECT o.id AS order_id, o.order_date, o.status,
       c.name AS customer_name, c.city,
       SUM(oi.quantity) AS items
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.order_date, o.status, c.name, c.city;

SELECT * FROM support_orders WHERE status = 'pending' ORDER BY order_id;`,
    tests: `await expectSolution({ ordered: true });
const cols = (await query('SELECT * FROM support_orders LIMIT 1')).columns.map((c) => c.toLowerCase());
test('Exactly the allowed columns', () => assertEqual(cols, ['order_id', 'order_date', 'status', 'customer_name', 'city', 'items']));
test('No email column', () => assert(!cols.includes('email'), 'The view must not include email.'));`,
    stretch: ['On PostgreSQL: create a role support and GRANT it SELECT on the view only.']
  }
});
