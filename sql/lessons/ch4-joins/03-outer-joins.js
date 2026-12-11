window.LESSONS.push({
  id: 'outer-joins',
  title: 'Outer Joins',
  summary: 'LEFT, RIGHT and FULL OUTER JOIN keep rows that have no match, filling the gaps with NULL. Use them to find what is missing, and avoid the ON-vs-WHERE trap.',
  db: 'bookshop',
  sections: [
    {
      heading: 'LEFT JOIN keeps every row on the left',
      html: `
        <p>An INNER JOIN drops rows with no partner. Elena Ferrante (author 9) has no books in our shop, so she vanishes from an inner join of authors and books.</p>
        <p><code>LEFT JOIN</code> keeps <b>every row of the left table</b> (the one after FROM). When a row has no match, the right table's columns are filled with <code>NULL</code>.</p>`,
      examples: [
        { caption: 'INNER: 8 authors appear.', code: sql`SELECT a.name, b.title
FROM authors a
JOIN books b ON b.author_id = a.id
ORDER BY a.id, b.title;` },
        { caption: 'LEFT: all 9 authors, Elena with NULL.', code: sql`SELECT a.name, b.title
FROM authors a
LEFT JOIN books b ON b.author_id = a.id
ORDER BY a.id, b.title;` }
      ]
    },
    {
      heading: 'Finding what is missing',
      html: `
        <p>A LEFT JOIN plus <code>WHERE right_table.id IS NULL</code> finds rows that have <b>no</b> match. This pattern answers many real questions:</p>
        <ul>
          <li>Customers who never ordered</li>
          <li>Books that never sold</li>
          <li>Students not enrolled in anything</li>
        </ul>`,
      examples: [
        { caption: 'Customers with no orders:', code: sql`SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;` },
        { caption: 'Books never ordered:', code: sql`SELECT b.id, b.title
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
WHERE oi.id IS NULL;` }
      ]
    },
    {
      heading: 'Counting with a LEFT JOIN',
      html: `
        <p>To count orders per customer <b>including</b> customers with zero, use a LEFT JOIN and count a column from the right side: <code>COUNT(o.id)</code>. <code>COUNT(*)</code> would count the NULL-filled row as 1.</p>`,
      examples: [
        { code: sql`SELECT c.name, COUNT(o.id) AS orders, COUNT(*) AS wrong
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders, c.name
LIMIT 4;` }
      ]
    },
    {
      heading: 'RIGHT and FULL OUTER JOIN',
      html: `
        <ul>
          <li><code>RIGHT JOIN</code> keeps every row of the <b>right</b> table. <code>A RIGHT JOIN B</code> is the same as <code>B LEFT JOIN A</code>, so most people just use LEFT JOIN and put the "keep everything" table first.</li>
          <li><code>FULL OUTER JOIN</code> keeps unmatched rows from <b>both</b> sides.</li>
        </ul>
        <p>Both work on SQLite (since 3.39) and PostgreSQL. In the company database, Donald Knuth has no department, and the Research department has nobody in it yet. A FULL JOIN shows both:</p>`,
      examples: [
        { db: 'company', code: sql`SELECT e.name, d.name AS department
FROM employees e
FULL OUTER JOIN departments d ON e.department_id = d.id
WHERE e.id IS NULL OR d.id IS NULL;` }
      ]
    },
    {
      heading: 'The ON vs WHERE trap',
      html: `
        <p>With an outer join, <b>where</b> you put a condition changes the answer:</p>
        <ul>
          <li>A condition in <code>ON</code> decides which rows <b>match</b>. Unmatched left rows are still kept.</li>
          <li>A condition in <code>WHERE</code> runs <b>after</b> the join and can throw away the NULL-filled rows, silently turning your LEFT JOIN into an INNER JOIN.</li>
        </ul>
        <p>"Every customer, with their <b>pending</b> orders (if any)":</p>`,
      examples: [
        { caption: 'Right: the filter is in ON, so every customer stays.', code: sql`SELECT c.name, o.id AS pending_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'pending'
ORDER BY c.id;` },
        { caption: 'Wrong: WHERE removes customers with no pending order.', code: sql`SELECT c.name, o.id AS pending_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'pending'
ORDER BY c.id;` }
      ]
    }
  ],
  mistakes: [
    'Using COUNT(*) with a LEFT JOIN: unmatched rows count as 1. Count a column from the right table.',
    'Filtering the right table in WHERE, which undoes the LEFT JOIN. Put it in ON.',
    'Mixing up which side is "left": it is the table written first (after FROM).',
    'Checking a nullable column for IS NULL to find missing matches. Check the right table\'s primary key.'
  ],
  recap: [
    'LEFT JOIN keeps all left rows, with NULLs where nothing matched.',
    'LEFT JOIN ... WHERE right.id IS NULL finds rows with no match.',
    'RIGHT JOIN mirrors LEFT; FULL OUTER JOIN keeps both sides.',
    'Conditions on the right table go in ON, not WHERE.'
  ],
  exercises: [
    {
      id: 'oj-all-authors',
      title: 'Every author, even without books',
      instructions: `<p>Show every author's <code>name</code> and how many <code>books</code> they have in the shop, <b>including 0</b>. Sort by books (most first), then name.</p>`,
      starter: sql`SELECT a.name, COUNT(*) AS books
FROM authors a
JOIN books b ON b.author_id = a.id
GROUP BY a.id, a.name
ORDER BY books DESC, a.name;`,
      hint: 'LEFT JOIN, and COUNT(b.id) instead of COUNT(*)',
      solution: sql`SELECT a.name, COUNT(b.id) AS books
FROM authors a
LEFT JOIN books b ON b.author_id = a.id
GROUP BY a.id, a.name
ORDER BY books DESC, a.name;`,
      tests: `await expectSolution({ ordered: true });
test('Elena Ferrante has 0', () => assert(result.rows.some((r) => r[0] === 'Elena Ferrante' && Number(r[1]) === 0), 'Elena Ferrante should be listed with 0 books.'));`
    },
    {
      id: 'oj-no-students',
      title: 'Empty courses',
      db: 'school',
      instructions: `<p>In the <b>school</b> database, find courses with <b>no enrollments</b>. Show their <code>title</code>.</p>`,
      starter: sql`SELECT c.title
FROM courses c
JOIN enrollments e ON e.course_id = c.id;`,
      hint: 'LEFT JOIN enrollments e ON e.course_id = c.id WHERE e.student_id IS NULL',
      solution: sql`SELECT c.title
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
WHERE e.student_id IS NULL;`,
      tests: `await expectSolution();`
    },
    {
      id: 'oj-teachers',
      title: 'Courses and their teachers',
      db: 'school',
      instructions: `<p>Show every course <code>title</code> and its <code>teacher</code> (name). Courses with no teacher must still appear (with NULL). Sort by title.</p>`,
      starter: sql`SELECT c.title, t.name AS teacher
FROM courses c
JOIN teachers t ON c.teacher_id = t.id
ORDER BY c.title;`,
      hint: 'Change JOIN to LEFT JOIN.',
      solution: sql`SELECT c.title, t.name AS teacher
FROM courses c
LEFT JOIN teachers t ON c.teacher_id = t.id
ORDER BY c.title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'oj-on-trap',
      title: 'Fix the ON vs WHERE trap',
      instructions: `<p>The query below should list <b>every</b> customer with the number of orders they placed in <b>the second half of 2024</b> (from July) (0 if none). It drops customers instead. Fix it. Sort by name.</p>`,
      starter: sql`SELECT c.name, COUNT(o.id) AS orders_h2
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.order_date >= '2024-07-01'
GROUP BY c.id, c.name
ORDER BY c.name;`,
      hint: "Move the date condition into ON: ON o.customer_id = c.id AND o.order_date >= '2024-07-01'",
      solution: sql`SELECT c.name, COUNT(o.id) AS orders_h2
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.order_date >= '2024-07-01'
GROUP BY c.id, c.name
ORDER BY c.name;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'In <code>FROM a LEFT JOIN b</code>, which rows are always kept?', options: ['All rows of a', 'All rows of b', 'Only matches', 'All rows of both'], answer: 0, explain: 'LEFT keeps everything from the left (first) table.' },
    { q: 'How do you find customers with no orders?', options: ['INNER JOIN ... WHERE o.id IS NULL', 'LEFT JOIN ... WHERE o.id IS NULL', 'LEFT JOIN ... WHERE o.id IS NOT NULL', 'RIGHT JOIN customers'], answer: 1, explain: 'LEFT JOIN, then keep the NULL-filled rows.' },
    { q: 'Why does <code>COUNT(*)</code> give 1 for a customer with no orders after a LEFT JOIN?', options: ['A bug', 'The NULL-filled row is still a row', 'COUNT(*) skips NULLs', 'It does not'], answer: 1, explain: 'Count a right-side column, e.g. COUNT(o.id).' },
    { q: '<code>A RIGHT JOIN B</code> is the same as…', options: ['A LEFT JOIN B', 'B LEFT JOIN A', 'A FULL JOIN B', 'A INNER JOIN B'], answer: 1, explain: 'Swap the tables and use LEFT.' },
    { q: 'A LEFT JOIN followed by <code>WHERE right.col = \'x\'</code> behaves like…', options: ['A FULL JOIN', 'An INNER JOIN', 'A CROSS JOIN', 'Nothing changes'], answer: 1, explain: 'WHERE throws away the NULL rows. Put the condition in ON.' }
  ],
  project: {
    id: 'oj-customer-activity',
    title: 'Project: Customer activity',
    instructions: `<p>Marketing want a list of <b>every</b> customer with:</p>
      <ul>
        <li><code>name</code> and <code>city</code></li>
        <li><code>orders</code>: number of <b>non-cancelled</b> orders (0 if none)</li>
        <li><code>last_order</code>: date of their latest non-cancelled order (NULL if none)</li>
      </ul>
      <p>Sort so customers with the most orders come first, then by name.</p>`,
    starter: sql`SELECT c.name, c.city, COUNT(*) AS orders, MAX(o.order_date) AS last_order
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.city;`,
    hint: "LEFT JOIN orders o ON o.customer_id = c.id AND o.status <> 'cancelled', and COUNT(o.id)",
    solution: sql`SELECT c.name, c.city, COUNT(o.id) AS orders, MAX(o.order_date) AS last_order
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status <> 'cancelled'
GROUP BY c.id, c.name, c.city
ORDER BY orders DESC, c.name;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the total they have spent, using order_items (careful: lesson 4.6 shows why this can go wrong).']
  }
});
