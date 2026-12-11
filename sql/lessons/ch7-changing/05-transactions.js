window.LESSONS.push({
  id: 'transactions',
  title: 'Transactions and ACID',
  summary: 'Group changes so they all happen or none do: BEGIN, COMMIT, ROLLBACK and SAVEPOINT, and what the ACID promises mean for you.',
  db: 'bookshop',
  sections: [
    {
      heading: 'All or nothing',
      html: `
        <p>Placing an order takes several statements: insert the order, insert its lines, lower the stock. If the third fails (say, stock would go negative), you don't want a half-finished order left behind.</p>
        <p>A <b>transaction</b> groups statements into one unit:</p>
        <pre>BEGIN;
  … several statements …
COMMIT;     -- keep everything
-- or
ROLLBACK;   -- undo everything since BEGIN</pre>
        <p>Until COMMIT, other users don't see your changes. Without BEGIN, each statement is its own little transaction ("autocommit").</p>`,
      examples: [
        { code: sql`BEGIN;
UPDATE books SET stock = stock - 1 WHERE id = 3;
INSERT INTO orders (customer_id, order_date, status) VALUES (2, '2025-01-12', 'pending');
COMMIT;
SELECT stock FROM books WHERE id = 3;` }
      ]
    },
    {
      heading: 'ROLLBACK undoes it all',
      html: `
        <p>Changed your mind, or something went wrong? <code>ROLLBACK</code> puts everything back as it was at BEGIN. This is your safety net for risky UPDATEs and DELETEs: run them inside a transaction, check the result, then COMMIT or ROLLBACK.</p>`,
      examples: [
        { code: sql`BEGIN;
DELETE FROM order_items;
SELECT COUNT(*) AS lines_inside_transaction FROM order_items;
ROLLBACK;
SELECT COUNT(*) AS lines_after_rollback FROM order_items;` }
      ]
    },
    {
      heading: 'SAVEPOINT: a checkpoint inside',
      html: `
        <p>A <b>savepoint</b> marks a point inside a transaction you can roll back to, without throwing away everything before it:</p>`,
      examples: [
        { code: sql`BEGIN;
UPDATE books SET price = price + 1 WHERE id = 1;
SAVEPOINT before_risky;
UPDATE books SET price = 0;
ROLLBACK TO SAVEPOINT before_risky;
COMMIT;
SELECT id, price FROM books WHERE id <= 3 ORDER BY id;` }
      ]
    },
    {
      heading: 'ACID',
      html: `
        <p>Databases promise four things about transactions, remembered as <b>ACID</b>:</p>
        <table class="tbl">
          <tr><th></th><th>Promise</th><th>In plain words</th></tr>
          <tr><td><b>A</b>tomicity</td><td>all or nothing</td><td>no half-finished orders</td></tr>
          <tr><td><b>C</b>onsistency</td><td>rules always hold</td><td>constraints are true before and after; a transaction that breaks one is refused</td></tr>
          <tr><td><b>I</b>solation</td><td>transactions don't see each other's unfinished work</td><td>two people buying the last copy don't both get it</td></tr>
          <tr><td><b>D</b>urability</td><td>committed means saved</td><td>a crash after COMMIT doesn't lose it</td></tr>
        </table>
        <p>How databases achieve these (locks, logs, isolation levels) belongs to a databases course. For writing SQL, the rule is simple: <b>if several changes must happen together, wrap them in a transaction</b>.</p>`,
      examples: [],
      tip: 'In PostgreSQL, once a statement inside a transaction fails, the whole transaction is "aborted": every later statement is refused until you ROLLBACK. SQLite only undoes the failing statement. Either way, ROLLBACK after an error.'
    }
  ],
  mistakes: [
    'Forgetting COMMIT, so your changes are thrown away when the connection closes.',
    'Running a risky UPDATE outside a transaction, so there is no undo.',
    'Keeping a transaction open for a long time (while waiting for a user), blocking others.',
    'Carrying on after an error inside a PostgreSQL transaction instead of rolling back.'
  ],
  recap: [
    'BEGIN starts a transaction; COMMIT keeps it; ROLLBACK undoes it.',
    'SAVEPOINT name and ROLLBACK TO SAVEPOINT name undo part of one.',
    'ACID: atomic, consistent, isolated, durable.',
    'Wrap changes that belong together in one transaction.'
  ],
  exercises: [
    {
      id: 'tx-rollback',
      title: 'Try it, then undo it',
      instructions: `<p>Inside a transaction, set every book's <code>stock</code> to 0 and show the total stock (it should be 0). Then <b>roll back</b>, and show the total stock again as <code>total</code> (it should be back to normal).</p>`,
      starter: sql`UPDATE books SET stock = 0;
SELECT SUM(stock) AS total FROM books;`,
      hint: 'BEGIN; UPDATE ...; SELECT ...; ROLLBACK; SELECT SUM(stock) AS total FROM books;',
      solution: sql`BEGIN;
UPDATE books SET stock = 0;
SELECT SUM(stock) AS total FROM books;
ROLLBACK;
SELECT SUM(stock) AS total FROM books;`,
      tests: `test('Inside the transaction the total was 0', () => assert(results.length >= 2 && Number(results[0].rows[0][0]) === 0, 'Show the total inside the transaction first.'));
test('After ROLLBACK the stock is back', async () => {
  assertEqual(Number(result.rows[0][0]), 146, 'The final total should be the original 146.');
  assertEqual(Number((await query('SELECT SUM(stock) FROM books')).rows[0][0]), 146);
});`
    },
    {
      id: 'tx-commit',
      title: 'Move stock between books',
      instructions: `<p>Move <b>3</b> copies of stock from book <b>12</b> to book <b>14</b> (a shelving correction) in one transaction: lower one, raise the other, commit. Then show <code>id</code> and <code>stock</code> of both, sorted by id.</p>`,
      starter: sql`UPDATE books SET stock = stock - 3 WHERE id = 12;
SELECT id, stock FROM books WHERE id IN (12, 14) ORDER BY id;`,
      hint: 'BEGIN; UPDATE ... id = 12; UPDATE ... id = 14; COMMIT; SELECT ...',
      solution: sql`BEGIN;
UPDATE books SET stock = stock - 3 WHERE id = 12;
UPDATE books SET stock = stock + 3 WHERE id = 14;
COMMIT;
SELECT id, stock FROM books WHERE id IN (12, 14) ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a transaction', () => assert(uses('BEGIN') && uses('COMMIT'), 'Wrap both updates in BEGIN ... COMMIT.'));`
    },
    {
      id: 'tx-savepoint',
      title: 'Keep the good part',
      instructions: `<p>In one transaction: raise the price of book <b>1</b> by 1.00, set a savepoint called <code>sp</code>, then (by mistake) set every book's price to 0. Roll back to the savepoint, commit, and show <code>id</code> and <code>price</code> of books 1 and 2.</p>`,
      starter: sql`BEGIN;
UPDATE books SET price = price + 1 WHERE id = 1;
UPDATE books SET price = 0;
COMMIT;
SELECT id, price FROM books WHERE id IN (1, 2) ORDER BY id;`,
      hint: 'SAVEPOINT sp; before the mistake, and ROLLBACK TO SAVEPOINT sp; after it.',
      solution: sql`BEGIN;
UPDATE books SET price = price + 1 WHERE id = 1;
SAVEPOINT sp;
UPDATE books SET price = 0;
ROLLBACK TO SAVEPOINT sp;
COMMIT;
SELECT id, price FROM books WHERE id IN (1, 2) ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a savepoint', () => assert(uses('SAVEPOINT'), 'Set a savepoint and roll back to it.'));`
    }
  ],
  quiz: [
    { q: 'What does ROLLBACK do?', options: ['Undoes the last statement only', 'Undoes everything since BEGIN', 'Deletes the table', 'Restarts the database'], answer: 1, explain: 'The whole transaction is undone.' },
    { q: 'Which ACID letter means "all or nothing"?', options: ['A: Atomicity', 'C: Consistency', 'I: Isolation', 'D: Durability'], answer: 0, explain: 'Atomic: it can\'t be split.' },
    { q: 'Which means "committed data survives a crash"?', options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], answer: 3, explain: 'Durable.' },
    { q: 'Without BEGIN, each statement…', options: ['Is never saved', 'Is its own transaction and saved straight away', 'Waits for COMMIT', 'Is rolled back'], answer: 1, explain: 'That is autocommit.' },
    { q: 'What does ROLLBACK TO SAVEPOINT sp do?', options: ['Ends the transaction', 'Undoes changes after sp, keeping earlier ones', 'Deletes sp', 'Commits up to sp'], answer: 1, explain: 'The transaction carries on from the savepoint.' }
  ],
  project: {
    id: 'tx-checkout',
    title: 'Project: A safe checkout',
    instructions: `<p>Customer <b>3</b> checks out on <code>'2025-01-15'</code> with 1 copy of book <b>9</b> and 2 copies of book <b>3</b>. Write the checkout as <b>one transaction</b>:</p>
      <ol>
        <li><code>BEGIN</code></li>
        <li>insert the order (status <code>'pending'</code>); it will get id 29</li>
        <li>insert its two lines with <code>INSERT ... SELECT</code>, copying each book's current price</li>
        <li>lower both books' stock</li>
        <li><code>COMMIT</code></li>
      </ol>
      <p>Then show <code>id</code> and <code>stock</code> of books 3 and 9. (If any step failed, you would ROLLBACK instead, and nothing would be half-done.)</p>`,
    starter: sql`INSERT INTO orders (customer_id, order_date, status) VALUES (3, '2025-01-15', 'pending');
SELECT id, stock FROM books WHERE id IN (3, 9) ORDER BY id;`,
    hint: 'BEGIN; INSERT INTO orders ...; INSERT INTO order_items (order_id, book_id, quantity, unit_price) SELECT 29, id, 1, price FROM books WHERE id = 9; (same for book 3 with 2); UPDATE books SET stock = stock - 1 WHERE id = 9; UPDATE books SET stock = stock - 2 WHERE id = 3; COMMIT;',
    solution: sql`BEGIN;
INSERT INTO orders (customer_id, order_date, status) VALUES (3, '2025-01-15', 'pending');
INSERT INTO order_items (order_id, book_id, quantity, unit_price)
  SELECT 29, id, 1, price FROM books WHERE id = 9;
INSERT INTO order_items (order_id, book_id, quantity, unit_price)
  SELECT 29, id, 2, price FROM books WHERE id = 3;
UPDATE books SET stock = stock - 1 WHERE id = 9;
UPDATE books SET stock = stock - 2 WHERE id = 3;
COMMIT;
SELECT id, stock FROM books WHERE id IN (3, 9) ORDER BY id;`,
    tests: `await expectSolution({ ordered: true });
test('Uses BEGIN and COMMIT', () => assert(uses('BEGIN') && uses('COMMIT'), 'Wrap the checkout in a transaction.'));
test('Order 29 has two lines', async () => {
  const r = await query('SELECT COUNT(*), SUM(quantity) FROM order_items WHERE order_id = 29');
  assertEqual([Number(r.rows[0][0]), Number(r.rows[0][1])], [2, 3]);
});`,
    stretch: ['Add a CHECK (stock >= 0) to a copy of the books table and see a too-big order fail; then ROLLBACK.']
  }
});
