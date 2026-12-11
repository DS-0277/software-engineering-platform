window.LESSONS.push({
  id: 'in-exists',
  title: 'IN, EXISTS and NOT EXISTS',
  summary: 'Subqueries that return a list: keep rows that have (or don\'t have) a match somewhere else, and dodge the NOT IN with NULL trap.',
  db: 'bookshop',
  sections: [
    {
      heading: 'IN with a subquery',
      html: `
        <p>You've used <code>IN (1, 2, 3)</code> with a fixed list. The list can come from a subquery that returns <b>one column</b> of many rows:</p>
        <pre>SELECT name FROM customers
WHERE id IN (SELECT customer_id FROM orders WHERE status = 'pending');</pre>
        <p>"Customers whose id is in the list of customers with a pending order." Unlike a join, each customer appears <b>once</b>, however many pending orders they have. This is called a <b>semi join</b>.</p>`,
      examples: [
        { code: sql`SELECT name
FROM customers
WHERE id IN (SELECT customer_id FROM orders WHERE status = 'pending')
ORDER BY name;` },
        { caption: 'Books that appear in any order from December 2024:', code: sql`SELECT title
FROM books
WHERE id IN (
  SELECT oi.book_id
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE o.order_date >= '2024-12-01' AND o.order_date < '2025-01-01'
)
ORDER BY title;` }
      ]
    },
    {
      heading: 'EXISTS',
      html: `
        <p><code>EXISTS (subquery)</code> is true if the subquery returns <b>at least one row</b>. What it selects doesn't matter (people often write <code>SELECT 1</code>).</p>
        <p>The subquery usually refers to the outer row, like <code>o.customer_id = c.id</code>. That makes it a <b>correlated</b> subquery: think "for each customer, is there any order with their id?" (more on how that runs in the next lesson).</p>`,
      examples: [
        { code: sql`SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'pending'
)
ORDER BY c.name;` }
      ]
    },
    {
      heading: 'NOT EXISTS: finding what is missing',
      html: `
        <p><code>NOT EXISTS</code> keeps rows with <b>no</b> match: an <b>anti join</b>. It does the same job as <code>LEFT JOIN ... WHERE right.id IS NULL</code>, and many people find it easier to read.</p>`,
      examples: [
        { caption: 'Authors with no books in the shop:', code: sql`SELECT a.name
FROM authors a
WHERE NOT EXISTS (SELECT 1 FROM books b WHERE b.author_id = a.id);` },
        { caption: 'Customers who never had an order delivered:', code: sql`SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'delivered'
)
ORDER BY c.name;` }
      ]
    },
    {
      heading: 'The NOT IN with NULL trap',
      html: `
        <p><code>NOT IN</code> looks like the obvious way to say "not in that list". But if the list contains even <b>one NULL</b>, <code>NOT IN</code> returns <b>nothing at all</b>.</p>
        <p>Why? <code>x NOT IN (1, NULL)</code> means <code>x &lt;&gt; 1 AND x &lt;&gt; NULL</code>. Anything compared with NULL is UNKNOWN, so the whole condition is never TRUE.</p>
        <p><code>books.author_id</code> has a NULL (the untitled manuscript). Watch:</p>`,
      examples: [
        { caption: 'Looks right, returns no rows:', code: sql`SELECT name FROM authors
WHERE id NOT IN (SELECT author_id FROM books);` },
        { caption: 'NOT EXISTS gets it right:', code: sql`SELECT name FROM authors a
WHERE NOT EXISTS (SELECT 1 FROM books b WHERE b.author_id = a.id);` }
      ],
      tip: 'Prefer NOT EXISTS over NOT IN with a subquery. If you must use NOT IN, add WHERE col IS NOT NULL inside the subquery.'
    }
  ],
  mistakes: [
    'Using NOT IN with a subquery whose column can be NULL: the result is silently empty.',
    'A subquery after IN that returns two columns. IN needs exactly one column.',
    'Using a JOIN when you only wanted to filter, then getting duplicates. IN / EXISTS never duplicate the outer rows.'
  ],
  recap: [
    'col IN (subquery) keeps rows whose value appears in the subquery\'s column.',
    'EXISTS (subquery) is true when the subquery returns any row.',
    'NOT EXISTS finds rows with no match (anti join).',
    'NOT IN breaks if the list contains NULL; prefer NOT EXISTS.'
  ],
  exercises: [
    {
      id: 'ie-bought-sf',
      title: 'Science fiction readers',
      instructions: `<p>Show the <code>name</code> of every customer who has bought at least one <b>Science Fiction</b> book. Each name once, sorted.</p>`,
      starter: sql`SELECT name
FROM customers
ORDER BY name;`,
      hint: "WHERE id IN (SELECT o.customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN books b ON b.id = oi.book_id WHERE b.genre = 'Science Fiction')",
      solution: sql`SELECT name
FROM customers
WHERE id IN (
  SELECT o.customer_id
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN books b ON b.id = oi.book_id
  WHERE b.genre = 'Science Fiction'
)
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ie-never-sold',
      title: 'Never sold',
      instructions: `<p>Using <code>NOT EXISTS</code>, show the <code>title</code> of every book that does not appear in any order line.</p>`,
      starter: sql`SELECT b.title
FROM books b;`,
      hint: 'WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = b.id)',
      solution: sql`SELECT b.title
FROM books b
WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = b.id);`,
      tests: `await expectSolution();
test('Uses NOT EXISTS', () => assert(uses('NOT EXISTS'), 'Use NOT EXISTS.'));`
    },
    {
      id: 'ie-fix-not-in',
      title: 'Fix the NOT IN',
      instructions: `<p>This query should list authors with no books, but it returns nothing. Fix it <b>keeping NOT IN</b>, by excluding NULLs inside the subquery.</p>`,
      starter: sql`SELECT name FROM authors
WHERE id NOT IN (SELECT author_id FROM books);`,
      hint: 'SELECT author_id FROM books WHERE author_id IS NOT NULL',
      solution: sql`SELECT name FROM authors
WHERE id NOT IN (SELECT author_id FROM books WHERE author_id IS NOT NULL);`,
      tests: `await expectSolution();
test('Still uses NOT IN', () => assert(uses('NOT IN'), 'Keep NOT IN and fix the NULL problem.'));`
    },
    {
      id: 'ie-unenrolled',
      title: 'Not enrolled anywhere',
      db: 'school',
      instructions: `<p>In the <b>school</b> database, show the <code>name</code> and <code>year</code> of students who are not enrolled in <b>any</b> course.</p>`,
      starter: sql`SELECT s.name, s.year
FROM students s;`,
      hint: 'WHERE NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.id)',
      solution: sql`SELECT s.name, s.year
FROM students s
WHERE NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.id);`,
      tests: `await expectSolution();`
    }
  ],
  quiz: [
    { q: 'What does <code>EXISTS (subquery)</code> test?', options: ['That the subquery returns TRUE', 'That it returns at least one row', 'That a table exists', 'That a column is not NULL'], answer: 1, explain: 'Any row at all makes it true.' },
    { q: 'The subquery after <code>NOT IN</code> returns 1, 2, NULL. How many rows pass?', options: ['All except 1 and 2', 'None', 'All', 'Only NULLs'], answer: 1, explain: 'x <> NULL is UNKNOWN, so NOT IN is never TRUE.' },
    { q: 'Customers with at least one order: JOIN or IN?', options: ['JOIN, it never duplicates', 'IN/EXISTS, each customer appears once', 'They are always identical', 'Neither works'], answer: 1, explain: 'A join gives one row per order; IN/EXISTS just filters.' },
    { q: 'NOT EXISTS is called…', options: ['a semi join', 'an anti join', 'a cross join', 'a self join'], answer: 1, explain: 'It keeps rows with no match.' }
  ],
  project: {
    id: 'ie-win-back',
    title: 'Project: Win-back list',
    instructions: `<p>Marketing want to email customers who have ordered before but have <b>nothing on the way</b>. Show <code>name</code> and <code>email</code> for customers who:</p>
      <ul>
        <li>have at least one <b>delivered</b> order, and</li>
        <li>have <b>no</b> pending or shipped orders, and</li>
        <li>have an email address.</li>
      </ul>
      <p>Sort by name.</p>`,
    starter: sql`SELECT c.name, c.email
FROM customers c
ORDER BY c.name;`,
    hint: "EXISTS (... status = 'delivered') AND NOT EXISTS (... status IN ('pending', 'shipped')) AND c.email IS NOT NULL",
    solution: sql`SELECT c.name, c.email
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'delivered')
  AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status IN ('pending', 'shipped'))
  AND c.email IS NOT NULL
ORDER BY c.name;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Also require that their last delivered order was in 2024 or earlier.']
  }
});
