window.LESSONS.push({
  id: 'delete',
  title: 'DELETE',
  summary: 'Remove rows with DELETE ... WHERE, delete using subqueries, see foreign keys protect you, and keep history with soft deletes instead.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Removing rows',
      html: `
        <pre>DELETE FROM table WHERE condition;</pre>
        <p>Like UPDATE, the WHERE decides which rows go, and <b>no WHERE deletes every row</b>. Same habit: run <code>SELECT * … WHERE …</code> first to preview exactly what will be deleted.</p>`,
      examples: [
        { caption: '1. Preview:', code: sql`SELECT id, status FROM orders WHERE status = 'cancelled';` },
        { caption: '2. Delete (their order lines first, because of the foreign key):', code: sql`DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status = 'cancelled');
DELETE FROM orders WHERE status = 'cancelled';
SELECT status, COUNT(*) FROM orders GROUP BY status;` }
      ]
    },
    {
      heading: 'Foreign keys protect you',
      html: `
        <p>Try to delete a customer who has orders: the foreign key from <code>orders.customer_id</code> refuses, because the orders would point at nobody. You must delete (or reassign) the children first, or the foreign key must say <code>ON DELETE CASCADE</code> (Chapter 6).</p>`,
      examples: [
        { code: sql`DELETE FROM customers WHERE id = 1;`, expectError: true },
        { caption: 'A customer with no orders can go:', code: sql`DELETE FROM customers WHERE id = 12
RETURNING name;` }
      ]
    },
    {
      heading: 'Deleting with subqueries',
      html: `
        <p>Use IN or EXISTS to delete based on other tables, like "delete books nobody has ever ordered":</p>`,
      examples: [
        { code: sql`DELETE FROM books
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = books.id)
RETURNING id, title;` }
      ]
    },
    {
      heading: 'Soft deletes',
      html: `
        <p>Deleted data is gone. Many apps never really delete important rows; instead they add a column like <code>deleted_at</code> and set it. Every query then filters <code>WHERE deleted_at IS NULL</code>.</p>
        <ul>
          <li>✅ You can undo, audit and keep history (old orders still show the customer's name).</li>
          <li>❌ Every query must remember the filter, and the table keeps growing.</li>
        </ul>`,
      examples: [
        { code: sql`ALTER TABLE customers ADD COLUMN deleted_at TIMESTAMP;
UPDATE customers SET deleted_at = CURRENT_TIMESTAMP WHERE id = 1;
SELECT name FROM customers WHERE deleted_at IS NULL ORDER BY name LIMIT 4;` }
      ],
      tip: 'To empty a whole table quickly, PostgreSQL has TRUNCATE table. SQLite has no TRUNCATE; DELETE FROM table with no WHERE does the same job.'
    }
  ],
  mistakes: [
    'DELETE without WHERE: the table is emptied.',
    'Deleting a parent before its children when foreign keys protect them.',
    'Using NOT IN (subquery) with NULLs inside and deleting nothing (or deleting the wrong rows).',
    'Deleting data you\'ll need later. Consider a soft delete.'
  ],
  recap: [
    'DELETE FROM t WHERE condition; preview it with SELECT first.',
    'No WHERE deletes every row.',
    'Foreign keys refuse deletes that would leave orphans.',
    'Soft delete: set deleted_at instead of removing the row.'
  ],
  exercises: [
    {
      id: 'del-cancelled-lines',
      title: 'Clear cancelled orders',
      instructions: `<p>Delete the <b>order lines</b> of cancelled orders, then the cancelled <b>orders</b> themselves. Finish by showing how many orders are left: one column <code>orders</code>.</p>`,
      starter: sql`DELETE FROM orders WHERE status = 'cancelled';
SELECT COUNT(*) AS orders FROM orders;`,
      hint: "First: DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status = 'cancelled');",
      solution: sql`DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status = 'cancelled');
DELETE FROM orders WHERE status = 'cancelled';
SELECT COUNT(*) AS orders FROM orders;`,
      tests: `await expectSolution();
test('No cancelled orders remain', async () => {
  const r = await query("SELECT COUNT(*) FROM orders WHERE status = 'cancelled'");
  assertEqual(Number(r.rows[0][0]), 0);
});`
    },
    {
      id: 'del-unsold',
      title: 'Remove unsellable books',
      instructions: `<p>Delete every book that has <b>no price</b> and has <b>never been ordered</b>, using RETURNING to show the deleted <code>title</code>s.</p>`,
      starter: sql`DELETE FROM books WHERE price IS NULL;`,
      hint: 'WHERE price IS NULL AND NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = books.id) RETURNING title',
      solution: sql`DELETE FROM books
WHERE price IS NULL
  AND NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = books.id)
RETURNING title;`,
      tests: `await expectSolution();
test('19 books remain', async () => assertEqual(await count('books'), 19));`
    },
    {
      id: 'del-soft',
      title: 'A soft delete',
      instructions: `<p>Instead of deleting author <b>9</b> (Elena Ferrante), add a column <code>archived</code> (BOOLEAN, NOT NULL, default FALSE) to <code>authors</code> and set it to TRUE for author 9. Then show the <code>name</code>s of authors that are <b>not</b> archived, sorted.</p>`,
      starter: sql`DELETE FROM authors WHERE id = 9;
SELECT name FROM authors ORDER BY name;`,
      hint: 'ALTER TABLE authors ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE; UPDATE authors SET archived = TRUE WHERE id = 9; SELECT name FROM authors WHERE archived = FALSE ORDER BY name;',
      solution: sql`ALTER TABLE authors ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE authors SET archived = TRUE WHERE id = 9;
SELECT name FROM authors WHERE archived = FALSE ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });
test('Author 9 is still in the table', async () => assertEqual(await count('authors'), 9, 'Archive the author instead of deleting.'));`
    }
  ],
  quiz: [
    { q: 'What does <code>DELETE FROM orders;</code> do?', options: ['Deletes the table', 'Deletes every row', 'Nothing without WHERE', 'Deletes the last row'], answer: 1, explain: 'The table stays, empty. DROP TABLE removes the table itself.' },
    { q: 'Deleting a customer who has orders fails. Why?', options: ['Customers can\'t be deleted', 'The foreign key on orders.customer_id refuses orphans', 'A bug', 'DELETE needs LIMIT'], answer: 1, explain: 'Delete or reassign the orders first, or use ON DELETE CASCADE.' },
    { q: 'A soft delete is…', options: ['A slow delete', 'Marking a row as deleted (e.g. deleted_at) instead of removing it', 'DELETE with LIMIT 1', 'Deleting inside a transaction'], answer: 1, explain: 'The row stays; queries filter it out.' },
    { q: 'DROP TABLE vs DELETE FROM t?', options: ['Same thing', 'DROP removes the table; DELETE removes rows', 'DELETE removes the table', 'DROP keeps the rows'], answer: 1, explain: 'DELETE empties; DROP destroys.' }
  ],
  project: {
    id: 'del-close-account',
    title: 'Project: Close an account',
    instructions: `<p>Customer <b>Julia Santos</b> (id 10) asks to close her account. Company policy:</p>
      <ul>
        <li>her <b>pending</b> orders (and their lines) are deleted</li>
        <li>her other orders are <b>kept</b> for the accounts</li>
        <li>her customer row is kept but anonymised: name becomes <code>'Closed account'</code>, email and city become NULL</li>
      </ul>
      <p>Finish by showing customer 10's <code>name</code>, <code>email</code> and her remaining orders' <code>status</code>es in one query: <code>SELECT c.name, c.email, o.status FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.id = 10 ORDER BY o.id;</code></p>`,
    starter: sql`SELECT c.name, c.email, o.status
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id = 10
ORDER BY o.id;`,
    hint: "Delete order_items of his pending orders, then the pending orders, then UPDATE customers SET name = 'Closed account', email = NULL, city = NULL WHERE id = 10.",
    solution: sql`DELETE FROM order_items
WHERE order_id IN (SELECT id FROM orders WHERE customer_id = 10 AND status = 'pending');
DELETE FROM orders WHERE customer_id = 10 AND status = 'pending';
UPDATE customers SET name = 'Closed account', email = NULL, city = NULL WHERE id = 10;
SELECT c.name, c.email, o.status
FROM customers c JOIN orders o ON o.customer_id = c.id
WHERE c.id = 10
ORDER BY o.id;`,
    tests: `await expectSolution({ ordered: true });
test('Other customers are untouched', async () => {
  const r = await query("SELECT COUNT(*) FROM customers WHERE name = 'Closed account'");
  assertEqual(Number(r.rows[0][0]), 1);
});`,
    stretch: ['Also record the closure in a new account_closures table (customer_id, closed_on).']
  }
});
