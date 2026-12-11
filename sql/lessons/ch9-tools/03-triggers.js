window.LESSONS.push({
  id: 'triggers',
  title: 'Triggers',
  summary: 'Make the database react on its own: AFTER triggers for audit logs and running totals, BEFORE triggers that refuse bad data, and when not to use them.',
  db: 'bookshop',
  sections: [
    {
      heading: 'SQL that runs by itself',
      html: `
        <p>A <b>trigger</b> is a piece of SQL the database runs <b>automatically</b> when something happens to a table: an INSERT, UPDATE or DELETE. You don't call it; the change sets it off.</p>
        <p>Inside a trigger, <code>NEW</code> is the row as it will be (INSERT, UPDATE) and <code>OLD</code> is the row as it was (UPDATE, DELETE).</p>
        <p class="only-sqlite">In SQLite the trigger's statements go straight between <code>BEGIN</code> and <code>END</code>.</p>
        <p class="only-postgres">In PostgreSQL a trigger calls a <b>trigger function</b>, written in PL/pgSQL between <code>$$ … $$</code>. It ends with <code>RETURN NEW</code> (keep the row) and the trigger says <code>FOR EACH ROW</code>.</p>`,
      examples: [
        { code: { sqlite: sql`CREATE TABLE price_log (book_id INTEGER, old_price NUMERIC, new_price NUMERIC);

CREATE TRIGGER log_price_change
AFTER UPDATE OF price ON books
BEGIN
  INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price);
END;

UPDATE books SET price = 9.99 WHERE id = 1;
SELECT * FROM price_log;`, postgres: sql`CREATE TABLE price_log (book_id INTEGER, old_price NUMERIC, new_price NUMERIC);

CREATE FUNCTION log_price_change() RETURNS trigger AS $$
BEGIN
  INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_price_change
AFTER UPDATE OF price ON books
FOR EACH ROW EXECUTE FUNCTION log_price_change();

UPDATE books SET price = 9.99 WHERE id = 1;
SELECT * FROM price_log;` } }
      ]
    },
    {
      heading: 'Keeping totals in sync',
      html: `
        <p>A classic AFTER trigger: when a book is sold (a row goes into order_items), take the copies off the shelf. Whoever inserts the row, from whichever app, the stock stays right.</p>`,
      examples: [
        { code: { sqlite: sql`CREATE TRIGGER take_stock
AFTER INSERT ON order_items
BEGIN
  UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id;
END;

SELECT stock AS before FROM books WHERE id = 5;
INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 2, 12.50);
SELECT stock AS after FROM books WHERE id = 5;`, postgres: sql`CREATE FUNCTION take_stock() RETURNS trigger AS $$
BEGIN
  UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER take_stock
AFTER INSERT ON order_items
FOR EACH ROW EXECUTE FUNCTION take_stock();

SELECT stock AS before FROM books WHERE id = 5;
INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 2, 12.50);
SELECT stock AS after FROM books WHERE id = 5;` } }
      ]
    },
    {
      heading: 'BEFORE triggers that say no',
      html: `
        <p>A BEFORE trigger runs before the change, so it can <b>stop</b> it. Raising an error cancels the statement, just like a failed constraint.</p>
        <p class="only-sqlite">SQLite: <code>SELECT RAISE(ABORT, 'message')</code>, usually with a <code>WHEN</code> condition on the trigger.</p>
        <p class="only-postgres">PostgreSQL: <code>RAISE EXCEPTION 'message'</code> inside the function. A BEFORE trigger can also <b>change</b> NEW before it is saved, for example to tidy up text.</p>
        <p>For simple rules a CHECK constraint is better (Chapter 6). Use a trigger when the rule needs another table or something a CHECK can't express.</p>`,
      examples: [
        { expectError: true, code: { sqlite: sql`CREATE TRIGGER no_negative_stock
BEFORE UPDATE OF stock ON books
WHEN NEW.stock < 0
BEGIN
  SELECT RAISE(ABORT, 'Not enough copies in stock');
END;

UPDATE books SET stock = stock - 100 WHERE id = 1;`, postgres: sql`CREATE FUNCTION no_negative_stock() RETURNS trigger AS $$
BEGIN
  IF NEW.stock < 0 THEN
    RAISE EXCEPTION 'Not enough copies in stock';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER no_negative_stock
BEFORE UPDATE OF stock ON books
FOR EACH ROW EXECUTE FUNCTION no_negative_stock();

UPDATE books SET stock = stock - 100 WHERE id = 1;` } },
        { only: 'postgres', code: sql`-- a BEFORE trigger can fix the row on its way in
CREATE FUNCTION tidy_email() RETURNS trigger AS $$
BEGIN
  NEW.email := lower(trim(NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tidy_email
BEFORE INSERT OR UPDATE ON customers
FOR EACH ROW EXECUTE FUNCTION tidy_email();

INSERT INTO customers (name, email) VALUES ('Quinn Ray', '  Quinn@Example.COM ');
SELECT name, email FROM customers WHERE name = 'Quinn Ray';` }
      ]
    },
    {
      heading: 'When not to use triggers',
      html: `
        <p>Triggers are hidden: someone reading an INSERT can't see that it also changes three other tables. Too many of them make a database hard to understand and debug.</p>
        <ul>
          <li>Good fits: audit logs, keeping a stored total in sync, rules that involve other tables.</li>
          <li>Better done elsewhere: simple rules (use CHECK, NOT NULL, FOREIGN KEY), business steps like "send an email" (do that in the app), and anything a view could calculate on the fly.</li>
        </ul>
        <p>Remove a trigger with <code>DROP TRIGGER name;</code> <span class="only-postgres">(PostgreSQL: <code>DROP TRIGGER name ON table;</code>)</span></p>`
    }
  ],
  mistakes: [
    'Using OLD in an INSERT trigger (there is no old row) or NEW in a DELETE trigger.',
    'PostgreSQL: forgetting RETURN NEW, or FOR EACH ROW.',
    'A trigger that updates the same table and sets itself off again.',
    'Hiding important business logic in triggers nobody knows about.'
  ],
  recap: [
    'A trigger runs automatically on INSERT, UPDATE or DELETE.',
    'AFTER triggers react (logs, totals); BEFORE triggers can refuse or adjust the row.',
    'OLD = the row before, NEW = the row after.',
    'Prefer constraints for simple rules; keep triggers few and documented.'
  ],
  exercises: [
    {
      id: 'trg-audit',
      title: 'Price audit log',
      instructions: `<p>The table <code>price_log (book_id, old_price, new_price)</code> already exists. Create a trigger <code>log_price</code> that adds a row to it <b>after every price update</b> on books. Then raise all Fantasy prices by 1 and show the log sorted by book_id.</p>`,
      setup: sql`CREATE TABLE price_log (book_id INTEGER, old_price NUMERIC, new_price NUMERIC);`,
      starter: sql`-- your trigger here

UPDATE books SET price = price + 1 WHERE genre = 'Fantasy';
SELECT * FROM price_log ORDER BY book_id;`,
      hint: { sqlite: 'CREATE TRIGGER log_price AFTER UPDATE OF price ON books BEGIN INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price); END;', postgres: 'A function log_price() that inserts (OLD.id, OLD.price, NEW.price) and RETURNs NEW, then CREATE TRIGGER log_price AFTER UPDATE OF price ON books FOR EACH ROW EXECUTE FUNCTION log_price();' },
      solution: { sqlite: sql`CREATE TRIGGER log_price
AFTER UPDATE OF price ON books
BEGIN
  INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price);
END;

UPDATE books SET price = price + 1 WHERE genre = 'Fantasy';
SELECT * FROM price_log ORDER BY book_id;`, postgres: sql`CREATE FUNCTION log_price() RETURNS trigger AS $$
BEGIN
  INSERT INTO price_log VALUES (OLD.id, OLD.price, NEW.price);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_price
AFTER UPDATE OF price ON books
FOR EACH ROW EXECUTE FUNCTION log_price();

UPDATE books SET price = price + 1 WHERE genre = 'Fantasy';
SELECT * FROM price_log ORDER BY book_id;` },
      tests: `await expectSolution({ ordered: true });
test('The trigger is called log_price', async () => assert((await triggers()).includes('log_price'), 'Name the trigger log_price.'));`
    },
    {
      id: 'trg-guard',
      title: 'No negative stock',
      instructions: `<p>Create a trigger <code>check_stock</code> that <b>refuses</b> any update leaving a book's stock below 0. Then sell 3 copies of book 1 (subtract 3 from its stock) and show its <code>title</code> and <code>stock</code>.</p>`,
      starter: sql`-- your trigger here

UPDATE books SET stock = stock - 3 WHERE id = 1;
SELECT title, stock FROM books WHERE id = 1;`,
      hint: { sqlite: 'BEFORE UPDATE OF stock ON books WHEN NEW.stock < 0 BEGIN SELECT RAISE(ABORT, \'...\'); END;', postgres: 'IF NEW.stock < 0 THEN RAISE EXCEPTION \'...\'; END IF; RETURN NEW; then a BEFORE UPDATE OF stock trigger.' },
      solution: { sqlite: sql`CREATE TRIGGER check_stock
BEFORE UPDATE OF stock ON books
WHEN NEW.stock < 0
BEGIN
  SELECT RAISE(ABORT, 'Not enough copies in stock');
END;

UPDATE books SET stock = stock - 3 WHERE id = 1;
SELECT title, stock FROM books WHERE id = 1;`, postgres: sql`CREATE FUNCTION check_stock() RETURNS trigger AS $$
BEGIN
  IF NEW.stock < 0 THEN
    RAISE EXCEPTION 'Not enough copies in stock';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_stock
BEFORE UPDATE OF stock ON books
FOR EACH ROW EXECUTE FUNCTION check_stock();

UPDATE books SET stock = stock - 3 WHERE id = 1;
SELECT title, stock FROM books WHERE id = 1;` },
      tests: `await expectSolution();
test('Selling too many is refused', async () => assert(await rejects('UPDATE books SET stock = stock - 1000 WHERE id = 2'), 'An update that makes stock negative should be refused.'));
test('Normal sales still work', async () => assert(!(await rejects('UPDATE books SET stock = stock - 1 WHERE id = 2')), 'Updates that keep stock at 0 or more must still work.'));`
    }
  ],
  quiz: [
    { q: 'What sets off a trigger?', options: ['A SELECT', 'An INSERT, UPDATE or DELETE on its table', 'A timer', 'Calling it by name'], answer: 1, explain: 'Triggers react to changes on their table.' },
    { q: 'In an UPDATE trigger, OLD.price is…', options: ['The new price', 'The price before the update', 'Always NULL', 'The average price'], answer: 1, explain: 'OLD = before, NEW = after.' },
    { q: 'Which kind of trigger can stop a change?', options: ['AFTER', 'BEFORE', 'Neither', 'Only DELETE triggers'], answer: 1, explain: 'It runs before the row is written and can raise an error. (An AFTER error also cancels the statement, but BEFORE is the usual place.)' },
    { q: 'For "price must be positive", the best tool is…', options: ['A trigger', 'A CHECK constraint', 'A view', 'An index'], answer: 1, explain: 'Simple rules on one row belong in constraints.' }
  ],
  project: {
    id: 'trg-stock-sync',
    title: 'Project: Stock that keeps itself right',
    instructions: `<p>Make stock update itself when sales are recorded or cancelled:</p>
      <ol>
        <li>trigger <code>sell_stock</code>: after a row is <b>inserted</b> into order_items, subtract its quantity from that book's stock</li>
        <li>trigger <code>return_stock</code>: after a row is <b>deleted</b> from order_items, add its quantity back</li>
      </ol>
      <p>Then: insert an item for order <b>26</b>, book <b>5</b>, quantity <b>3</b>, unit price 12.50; insert one for order 26, book <b>1</b>, quantity <b>2</b>, unit price 8.99; delete the book 1 item of order 26 you just added (<code>WHERE order_id = 26 AND book_id = 1 AND quantity = 2</code>). Finally show <code>id</code> and <code>stock</code> of books 1 and 5.</p>`,
    starter: sql`-- your two triggers here

INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 3, 12.50);
INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 1, 2, 8.99);
DELETE FROM order_items WHERE order_id = 26 AND book_id = 1 AND quantity = 2;
SELECT id, stock FROM books WHERE id IN (1, 5) ORDER BY id;`,
    hint: 'In the delete trigger there is no NEW row: use OLD.quantity and OLD.book_id.',
    solution: { sqlite: sql`CREATE TRIGGER sell_stock
AFTER INSERT ON order_items
BEGIN
  UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id;
END;

CREATE TRIGGER return_stock
AFTER DELETE ON order_items
BEGIN
  UPDATE books SET stock = stock + OLD.quantity WHERE id = OLD.book_id;
END;

INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 3, 12.50);
INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 1, 2, 8.99);
DELETE FROM order_items WHERE order_id = 26 AND book_id = 1 AND quantity = 2;
SELECT id, stock FROM books WHERE id IN (1, 5) ORDER BY id;`, postgres: sql`CREATE FUNCTION sell_stock() RETURNS trigger AS $$
BEGIN
  UPDATE books SET stock = stock - NEW.quantity WHERE id = NEW.book_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sell_stock
AFTER INSERT ON order_items
FOR EACH ROW EXECUTE FUNCTION sell_stock();

CREATE FUNCTION return_stock() RETURNS trigger AS $$
BEGIN
  UPDATE books SET stock = stock + OLD.quantity WHERE id = OLD.book_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER return_stock
AFTER DELETE ON order_items
FOR EACH ROW EXECUTE FUNCTION return_stock();

INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 5, 3, 12.50);
INSERT INTO order_items (order_id, book_id, quantity, unit_price) VALUES (26, 1, 2, 8.99);
DELETE FROM order_items WHERE order_id = 26 AND book_id = 1 AND quantity = 2;
SELECT id, stock FROM books WHERE id IN (1, 5) ORDER BY id;` },
    tests: `await expectSolution({ ordered: true });
const names = await triggers();
test('Both triggers exist', () => assert(names.includes('sell_stock') && names.includes('return_stock'), 'Create sell_stock and return_stock.'));`,
    stretch: ['Add a third trigger for UPDATEs of quantity.']
  }
});
