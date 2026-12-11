window.LESSONS.push({
  id: 'join-pitfalls',
  title: 'Join Pitfalls',
  summary: 'Row fan-out, double counting after a join, duplicate rows, and the USING and NATURAL JOIN shortcuts (and why NATURAL is risky).',
  db: 'bookshop',
  sections: [
    {
      heading: 'Fan-out: joins can multiply rows',
      html: `
        <p>Joining a row to a table where it has <b>3</b> matches gives <b>3</b> rows. That's the point of a join, but it bites when you then add things up.</p>
        <p>Order 1 has 2 lines in <code>order_items</code>. Join orders to order_items and order 1 now appears twice.</p>`,
      examples: [
        { code: sql`SELECT o.id, o.status, oi.book_id
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.id IN (1, 2);` }
      ]
    },
    {
      heading: 'Double counting',
      html: `
        <p>"How many orders has each customer placed, and how many books did they buy?" If you join customers → orders → order_items and then <code>COUNT(o.id)</code>, every order is counted <b>once per line</b>, not once.</p>
        <p>Two fixes:</p>
        <ul>
          <li>Count <b>distinct</b> ids: <code>COUNT(DISTINCT o.id)</code>.</li>
          <li>Aggregate each table <b>before</b> joining (with a subquery, Chapter 5).</li>
        </ul>
        <p><code>SUM</code> is worse: there's no "SUM DISTINCT" that does the right thing if two lines have the same value. Aggregate first, then join.</p>`,
      examples: [
        { caption: 'Wrong: orders counted once per line.', code: sql`SELECT c.name, COUNT(o.id) AS orders, SUM(oi.quantity) AS copies
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE c.id IN (1, 3)
GROUP BY c.id, c.name;` },
        { caption: 'Right:', code: sql`SELECT c.name, COUNT(DISTINCT o.id) AS orders, SUM(oi.quantity) AS copies
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE c.id IN (1, 3)
GROUP BY c.id, c.name;` }
      ]
    },
    {
      heading: 'Two "many" sides at once',
      html: `
        <p>The worst fan-out comes from joining <b>two</b> one-to-many tables onto the same row. In the company database, a department has many employees <b>and</b> many projects. Join both and every employee is paired with every project: a hidden cross join.</p>`,
      examples: [
        { caption: 'Wrong: Engineering\'s salary total is doubled (2 projects).', code: sql`SELECT d.name, SUM(e.salary) AS salaries, COUNT(p.id) AS projects
FROM departments d
JOIN employees e ON e.department_id = d.id
JOIN projects p ON p.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`, db: 'company' },
        { caption: 'Right: only one "many" table per aggregate.', code: sql`SELECT d.name, SUM(e.salary) AS salaries
FROM departments d
JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`, db: 'company' }
      ]
    },
    {
      heading: 'USING and NATURAL JOIN',
      html: `
        <p>When both columns have the <b>same name</b>, <code>USING (col)</code> is a short way to write the ON condition, and the column appears once in the result:</p>
        <pre>FROM enrollments JOIN students USING (???)</pre>
        <p>That only works when the names match, which they don't in our databases (<code>student_id</code> vs <code>id</code>). The example below makes two tables that do match.</p>
        <p><code>NATURAL JOIN</code> goes further: it joins on <b>every</b> column with the same name, automatically. Avoid it: if someone later adds a column like <code>name</code> or <code>updated_at</code> to both tables, your join silently changes.</p>`,
      examples: [
        { db: 'empty', code: sql`CREATE TABLE shelves (shelf_id INTEGER PRIMARY KEY, room TEXT);
CREATE TABLE copies (copy_id INTEGER PRIMARY KEY, shelf_id INTEGER, title TEXT);
INSERT INTO shelves VALUES (1, 'Front'), (2, 'Back');
INSERT INTO copies VALUES (10, 1, 'Emma'), (11, 2, 'Beloved'), (12, 1, '1Q84');
SELECT shelf_id, room, title
FROM copies
JOIN shelves USING (shelf_id)
ORDER BY title;` }
      ]
    }
  ],
  mistakes: [
    'Summing a column after a join that multiplied its rows.',
    'Joining two different one-to-many tables onto the same parent and aggregating both.',
    'Hiding duplicates with DISTINCT instead of fixing the join.',
    'Using NATURAL JOIN in real code.'
  ],
  recap: [
    'A join gives one row per match, so rows can multiply (fan-out).',
    'Use COUNT(DISTINCT id) or aggregate before joining to avoid double counting.',
    'Never aggregate across two unrelated "many" tables in one join.',
    'USING (col) is a shortcut when names match; avoid NATURAL JOIN.'
  ],
  exercises: [
    {
      id: 'jp-orders-and-copies',
      title: 'Orders and copies, counted right',
      instructions: `<p>For each customer who ordered, show <code>name</code>, <code>orders</code> (number of different orders) and <code>copies</code> (total quantity of books). Sort by name.</p>`,
      starter: sql`SELECT c.name, COUNT(o.id) AS orders, SUM(oi.quantity) AS copies
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name
ORDER BY c.name;`,
      hint: 'COUNT(DISTINCT o.id)',
      solution: sql`SELECT c.name, COUNT(DISTINCT o.id) AS orders, SUM(oi.quantity) AS copies
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
GROUP BY c.id, c.name
ORDER BY c.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'jp-dept-projects',
      title: 'Projects per department',
      db: 'company',
      instructions: `<p>The query below tries to count employees and projects per department, but the numbers are inflated. Fix it so <code>employees</code> and <code>projects</code> are both right, using <code>COUNT(DISTINCT ...)</code>. Keep the inner joins (only departments with both). Sort by name.</p>`,
      starter: sql`SELECT d.name, COUNT(e.id) AS employees, COUNT(p.id) AS projects
FROM departments d
JOIN employees e ON e.department_id = d.id
JOIN projects p ON p.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`,
      hint: 'COUNT(DISTINCT e.id), COUNT(DISTINCT p.id)',
      solution: sql`SELECT d.name, COUNT(DISTINCT e.id) AS employees, COUNT(DISTINCT p.id) AS projects
FROM departments d
JOIN employees e ON e.department_id = d.id
JOIN projects p ON p.department_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'jp-distinct-titles',
      title: 'Each title once',
      instructions: `<p>List the titles that customer <b>1</b> (Amara) has ever ordered, each <b>once</b>, sorted by title.</p>`,
      starter: sql`SELECT b.title
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.customer_id = 1
ORDER BY b.title;`,
      hint: 'SELECT DISTINCT b.title',
      solution: sql`SELECT DISTINCT b.title
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.customer_id = 1
ORDER BY b.title;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'An order has 3 lines. After joining orders to order_items, how many rows does it have?', options: ['1', '3', '0', 'It depends on GROUP BY'], answer: 1, explain: 'One row per matching line.' },
    { q: 'Which fixes double-counted orders after a join to order_items?', options: ['COUNT(*)', 'COUNT(DISTINCT o.id)', 'SUM(o.id)', 'LEFT JOIN'], answer: 1, explain: 'Count each order id once.' },
    { q: 'Why avoid NATURAL JOIN?', options: ['It is slow', 'It joins on every same-named column, which can change when tables change', 'It is not standard', 'It drops NULLs'], answer: 1, explain: 'A new shared column silently changes the join.' },
    { q: 'A department has many employees and many projects. Joining both and SUMming salary…', options: ['Is correct', 'Multiplies salaries by the number of projects', 'Gives NULL', 'Is an error'], answer: 1, explain: 'Every employee pairs with every project.' }
  ],
  project: {
    id: 'jp-author-board',
    title: 'Project: Author leaderboard, done right',
    instructions: `<p>Show each author who has sold anything, with:</p>
      <ul>
        <li><code>author</code>: name</li>
        <li><code>titles_sold</code>: how many <b>different</b> books of theirs were ordered</li>
        <li><code>orders</code>: how many <b>different</b> orders included their books</li>
        <li><code>copies</code>: total quantity</li>
      </ul>
      <p>Sort by copies (most first), then author.</p>`,
    starter: sql`SELECT a.name AS author, COUNT(*) AS titles_sold, COUNT(*) AS orders, SUM(oi.quantity) AS copies
FROM authors a
JOIN books b ON b.author_id = a.id
JOIN order_items oi ON oi.book_id = b.id
GROUP BY a.id, a.name;`,
    hint: 'COUNT(DISTINCT b.id), COUNT(DISTINCT oi.order_id), SUM(oi.quantity)',
    solution: sql`SELECT a.name AS author,
       COUNT(DISTINCT b.id) AS titles_sold,
       COUNT(DISTINCT oi.order_id) AS orders,
       SUM(oi.quantity) AS copies
FROM authors a
JOIN books b ON b.author_id = a.id
JOIN order_items oi ON oi.book_id = b.id
GROUP BY a.id, a.name
ORDER BY copies DESC, author;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add revenue per author.']
  }
});
