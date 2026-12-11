window.LESSONS.push({
  id: 'update',
  title: 'UPDATE',
  summary: 'Change existing rows with UPDATE ... SET ... WHERE: calculated values, several columns, values from another table, and the forgotten-WHERE disaster.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Changing rows',
      html: `
        <pre>UPDATE table
SET column = new_value, other = other_value
WHERE condition;</pre>
        <p>WHERE picks the rows to change, exactly as in a SELECT. A good habit: write the <b>SELECT with the same WHERE first</b>, check it finds the right rows, then turn it into the UPDATE.</p>`,
      examples: [
        { caption: '1. Check which rows will change:', code: sql`SELECT id, status, shipped_date FROM orders WHERE id = 26;` },
        { caption: '2. Change them:', code: sql`UPDATE orders
SET status = 'shipped', shipped_date = '2024-12-10'
WHERE id = 26;
SELECT id, status, shipped_date FROM orders WHERE id = 26;` }
      ]
    },
    {
      heading: 'Calculated updates',
      html: `
        <p>The new value can use the old one. <code>SET price = price * 1.10</code> raises a price by 10%. On the right of <code>=</code>, every column means its value <b>before</b> the update.</p>`,
      examples: [
        { code: sql`UPDATE books
SET price = ROUND(price * 1.10, 2)
WHERE genre = 'Science Fiction';
SELECT title, price FROM books WHERE genre = 'Science Fiction';` },
        { caption: 'Sold 2 copies of book 3:', code: sql`UPDATE books SET stock = stock - 2 WHERE id = 3
RETURNING title, stock;` }
      ]
    },
    {
      heading: 'The forgotten WHERE',
      html: `
        <p>An UPDATE <b>without WHERE changes every row</b>. There's no "are you sure?". This is one of the most common real-world database disasters.</p>
        <p>Defences: write the WHERE first, run the SELECT version first, look at the "N rows updated" message, and use a transaction (lesson 7.5) so you can roll back.</p>`,
      examples: [
        { caption: 'Meant to change one customer, changed them all:', code: sql`UPDATE customers SET city = 'Leeds';
SELECT name, city FROM customers LIMIT 5;` }
      ]
    },
    {
      heading: 'Updating from another table',
      html: `
        <p>Often the new value comes from another table. A <b>subquery</b> works everywhere:</p>
        <pre>UPDATE books
SET stock = stock + (SELECT …)
WHERE …;</pre>
        <p>Both SQLite and PostgreSQL also support <code>UPDATE … FROM other_table</code>, which reads like a join.</p>`,
      examples: [
        { caption: 'The Leeds warehouse closed: cancel pending orders from Leeds customers (subquery):', code: sql`UPDATE orders
SET status = 'cancelled'
WHERE status = 'pending'
  AND customer_id IN (SELECT id FROM customers WHERE city = 'Leeds');
SELECT id, customer_id, status FROM orders WHERE customer_id IN (5, 10);` },
        { caption: 'Copy each book\'s current price onto pending order lines (UPDATE ... FROM):', code: sql`UPDATE order_items
SET unit_price = b.price
FROM books b
WHERE b.id = order_items.book_id
  AND order_items.order_id IN (SELECT id FROM orders WHERE status = 'pending');
SELECT order_id, book_id, unit_price FROM order_items WHERE order_id >= 27;` }
      ]
    }
  ],
  mistakes: [
    'Forgetting WHERE: every row changes.',
    'Using AND between assignments: SET a = 1 AND b = 2 is wrong. Use a comma: SET a = 1, b = 2.',
    'A subquery that returns several rows for a single value.',
    'Not checking the "rows updated" count.'
  ],
  recap: [
    'UPDATE t SET col = value, col2 = value2 WHERE condition;',
    'New values can be calculated from old ones.',
    'No WHERE = every row. SELECT first, then UPDATE.',
    'Take values from other tables with a subquery or UPDATE ... FROM.'
  ],
  exercises: [
    {
      id: 'upd-ship',
      title: 'Ship an order',
      instructions: `<p>Order <b>24</b> has just shipped. Set its <code>status</code> to <code>'shipped'</code> and its <code>shipped_date</code> to <code>'2024-12-05'</code>. Then show <code>id</code>, <code>status</code> and <code>shipped_date</code> of orders 23 to 25.</p>`,
      starter: sql`SELECT id, status, shipped_date FROM orders WHERE id BETWEEN 23 AND 25;`,
      hint: "UPDATE orders SET status = 'shipped', shipped_date = '2024-12-05' WHERE id = 24;",
      solution: sql`UPDATE orders SET status = 'shipped', shipped_date = '2024-12-05' WHERE id = 24;
SELECT id, status, shipped_date FROM orders WHERE id BETWEEN 23 AND 25;`,
      tests: `await expectSolution();
test('Only order 24 changed', async () => {
  const r = await query("SELECT COUNT(*) FROM orders WHERE shipped_date = '2024-12-05'");
  assertEqual(Number(r.rows[0][0]), 1, 'Exactly one order should have that date.');
});`
    },
    {
      id: 'upd-sale',
      title: 'Mystery sale',
      instructions: `<p>All <b>Mystery</b> books are 20% off: multiply their price by 0.8 and round to 2 decimals. Then show <code>title</code> and <code>price</code> of the Mystery books, sorted by title.</p>`,
      starter: sql`SELECT title, price FROM books WHERE genre = 'Mystery' ORDER BY title;`,
      hint: "UPDATE books SET price = ROUND(price * 0.8, 2) WHERE genre = 'Mystery';",
      solution: sql`UPDATE books SET price = ROUND(price * 0.8, 2) WHERE genre = 'Mystery';
SELECT title, price FROM books WHERE genre = 'Mystery' ORDER BY title;`,
      tests: `await expectSolution({ ordered: true });
test('Other books kept their price', async () => {
  const r = await query("SELECT price FROM books WHERE id = 1");
  assertEqual(Number(r.rows[0][0]), 8.99, 'Only Mystery books should change.');
});`
    },
    {
      id: 'upd-fix-where',
      title: 'Undo the disaster',
      instructions: `<p>This script was meant to give <b>only customer 4</b> (Diana) an email, but it forgot the WHERE. Fix it, then show <code>name</code> and <code>email</code> of customers 3 to 5.</p>`,
      starter: sql`UPDATE customers SET email = 'diana@example.com';
SELECT name, email FROM customers WHERE id BETWEEN 3 AND 5;`,
      hint: 'Add WHERE id = 4 to the UPDATE.',
      solution: sql`UPDATE customers SET email = 'diana@example.com' WHERE id = 4;
SELECT name, email FROM customers WHERE id BETWEEN 3 AND 5;`,
      tests: `await expectSolution();`
    },
    {
      id: 'upd-restock',
      title: 'Restock from deliveries',
      setup: sql`CREATE TABLE deliveries (book_id INTEGER, copies INTEGER);
INSERT INTO deliveries VALUES (4, 6), (14, 3), (9, 10);`,
      instructions: `<p>A <code>deliveries</code> table lists <code>book_id</code> and <code>copies</code> that just arrived (books 4, 14 and 9). Add each delivery's copies to that book's <code>stock</code> (use a correlated subquery, or UPDATE ... FROM). Then show <code>id</code> and <code>stock</code> for books 4, 9 and 14, sorted by id.</p>`,
      starter: sql`SELECT id, stock FROM books WHERE id IN (4, 9, 14) ORDER BY id;`,
      hint: 'UPDATE books SET stock = stock + (SELECT d.copies FROM deliveries d WHERE d.book_id = books.id) WHERE id IN (SELECT book_id FROM deliveries);',
      solution: sql`UPDATE books
SET stock = stock + (SELECT d.copies FROM deliveries d WHERE d.book_id = books.id)
WHERE id IN (SELECT book_id FROM deliveries);
SELECT id, stock FROM books WHERE id IN (4, 9, 14) ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Books without a delivery are unchanged', async () => {
  const r = await query('SELECT stock FROM books WHERE id = 1');
  assertEqual(Number(r.rows[0][0]), 12, 'Only delivered books should change (check your WHERE).');
});`
    }
  ],
  quiz: [
    { q: 'What does <code>UPDATE books SET stock = 0;</code> do?', options: ['Nothing without WHERE', 'Sets every book\'s stock to 0', 'Asks for confirmation', 'An error'], answer: 1, explain: 'No WHERE means every row.' },
    { q: 'How do you set two columns?', options: ['SET a = 1 AND b = 2', 'SET a = 1, b = 2', 'SET (a = 1)(b = 2)', 'Two UPDATEs only'], answer: 1, explain: 'Separate assignments with commas.' },
    { q: 'In <code>SET price = price * 1.1</code>, which price is on the right?', options: ['The new one', 'The old one, before the update', 'The average', 'NULL'], answer: 1, explain: 'The right side reads the row as it was.' },
    { q: 'A safe habit before an UPDATE is…', options: ['Running the SELECT with the same WHERE first', 'Dropping indexes', 'Adding LIMIT', 'Closing other tabs'], answer: 0, explain: 'See exactly which rows it will touch.' }
  ],
  project: {
    id: 'upd-price-review',
    title: 'Project: Price review',
    instructions: `<p>The shop reviews prices:</p>
      <ul>
        <li>Books with <b>stock above 10</b> get <b>10% off</b> (rounded to 2 decimals)</li>
        <li>Books with <b>stock below 3</b> (but known) go <b>up by 1.00</b></li>
        <li>Everything else stays the same</li>
      </ul>
      <p>Do it in <b>one</b> UPDATE using CASE, leaving books without a price alone. Then show <code>id</code>, <code>stock</code> and <code>price</code> for all books with a price, sorted by id.</p>`,
    starter: sql`SELECT id, stock, price FROM books WHERE price IS NOT NULL ORDER BY id;`,
    hint: 'UPDATE books SET price = CASE WHEN stock > 10 THEN ROUND(price * 0.9, 2) WHEN stock < 3 THEN price + 1 ELSE price END WHERE price IS NOT NULL;',
    solution: sql`UPDATE books
SET price = CASE WHEN stock > 10 THEN ROUND(price * 0.9, 2)
                 WHEN stock < 3 THEN price + 1
                 ELSE price END
WHERE price IS NOT NULL;
SELECT id, stock, price FROM books WHERE price IS NOT NULL ORDER BY id;`,
    tests: `await expectSolution({ ordered: true });
test('One UPDATE statement', () => assertEqual((code.match(/\\bUPDATE\\b/gi) || []).length, 1, 'Use a single UPDATE with CASE.'));`,
    stretch: ['Use RETURNING to list only the books whose price changed.']
  }
});
