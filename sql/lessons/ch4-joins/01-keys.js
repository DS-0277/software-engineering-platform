window.LESSONS.push({
  id: 'keys',
  title: 'Relationships and Keys',
  summary: 'Why data is split across tables, how primary and foreign keys link them, and the two shapes of relationship: one-to-many and many-to-many.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Why split data into tables?',
      html: `
        <p>Imagine one giant table of order lines, with the customer's name, email and city, and the book's title, author and price on every line. Amara has 5 orders: her email would be written 5 times. If she changes it, you must find and fix every copy, and if you miss one, the data disagrees with itself.</p>
        <p>Instead, a database stores <b>each fact once</b>, in the table it belongs to, and links tables with <b>keys</b>. A query then puts the pieces back together. That's what <code>JOIN</code> (next lesson) is for.</p>`,
      examples: [
        { code: sql`SELECT id, customer_id, order_date FROM orders WHERE customer_id = 1;` },
        { caption: 'The customer details live once, in customers:', code: sql`SELECT id, name, email, city FROM customers WHERE id = 1;` }
      ]
    },
    {
      heading: 'Primary keys and foreign keys',
      html: `
        <ul>
          <li>A <b>primary key</b> (PK) is a column whose value is unique and never NULL. It names exactly one row: <code>customers.id</code>, <code>books.id</code>.</li>
          <li>A <b>foreign key</b> (FK) is a column that holds a primary-key value from <b>another</b> table: <code>orders.customer_id</code> holds a <code>customers.id</code>.</li>
        </ul>
        <p>The database can enforce foreign keys: it refuses an order for customer 99 if there is no customer 99. Open the <b>▦ Tables</b> panel on any example to see the keys: 🔑 marks a primary key and → shows where a foreign key points.</p>`,
      examples: [
        { caption: 'Breaking a foreign key is refused:', code: sql`INSERT INTO orders (id, customer_id, order_date, status)
VALUES (99, 999, '2025-01-01', 'pending');`, expectError: true }
      ]
    },
    {
      heading: 'One-to-many',
      html: `
        <p>The most common shape. <b>One</b> customer has <b>many</b> orders; each order belongs to <b>one</b> customer. The foreign key always goes on the "many" side: <code>orders.customer_id</code>.</p>
        <p>The bookshop has several: one author → many books, one customer → many orders, one order → many order lines.</p>`,
      examples: [
        { code: sql`SELECT author_id, COUNT(*) AS books
FROM books
GROUP BY author_id
ORDER BY author_id;` }
      ]
    },
    {
      heading: 'Many-to-many and junction tables',
      html: `
        <p>An order can contain <b>many</b> books, and a book can appear in <b>many</b> orders. You can't put a single foreign key on either side for that.</p>
        <p>The answer is a third table in the middle, a <b>junction table</b> (also called a link or bridge table), with a foreign key to each side. In the bookshop it's <code>order_items</code>: each row says "this order contains this book", plus facts about that pairing (quantity, price paid).</p>
        <p>The school database has another: <code>enrollments</code> links <code>students</code> and <code>courses</code>, and holds the grade. Its primary key is the <b>pair</b> <code>(student_id, course_id)</code>, called a <b>composite key</b>.</p>`,
      examples: [
        { code: sql`SELECT order_id, book_id, quantity FROM order_items WHERE order_id IN (1, 5) ORDER BY order_id, book_id;` },
        { db: 'school', code: sql`SELECT student_id, course_id, grade FROM enrollments WHERE student_id = 1;` }
      ]
    }
  ],
  mistakes: [
    'Copying the same fact into many rows instead of linking with a key.',
    'Putting the foreign key on the "one" side. It goes on the "many" side.',
    'Trying to model many-to-many with one foreign key (or a comma-separated list in a column). Use a junction table.'
  ],
  recap: [
    'Store each fact once; link tables with keys.',
    'A primary key names one row; a foreign key points at another table\'s primary key.',
    'One-to-many: the FK lives on the many side.',
    'Many-to-many: a junction table with two foreign keys.'
  ],
  exercises: [
    {
      id: 'keys-orders-of',
      title: 'Follow a foreign key',
      instructions: `<p>Customer <b>Chen Wei</b> has id 3. Show the <code>id</code> and <code>order_date</code> of all their orders, oldest first.</p>`,
      starter: sql`SELECT id, order_date
FROM orders
ORDER BY order_date;`,
      hint: 'WHERE customer_id = 3',
      solution: sql`SELECT id, order_date
FROM orders
WHERE customer_id = 3
ORDER BY order_date;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'keys-books-per-order',
      title: 'Lines per order',
      instructions: `<p>Using the junction table <code>order_items</code>, show <code>order_id</code> and <code>books</code> (how many different books) for orders that contain <b>more than one</b> book. Sort by order_id.</p>`,
      starter: sql`SELECT order_id, COUNT(*) AS books
FROM order_items
GROUP BY order_id
ORDER BY order_id;`,
      hint: 'HAVING COUNT(DISTINCT book_id) > 1',
      solution: sql`SELECT order_id, COUNT(DISTINCT book_id) AS books
FROM order_items
GROUP BY order_id
HAVING COUNT(DISTINCT book_id) > 1
ORDER BY order_id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'keys-school-courses',
      title: 'How full is each course?',
      db: 'school',
      instructions: `<p>In the <b>school</b> database, show each <code>course_id</code> and the number of <code>students</code> enrolled, biggest first, then by course_id.</p>`,
      starter: sql`SELECT course_id
FROM enrollments;`,
      hint: 'COUNT(*) AS students ... GROUP BY course_id ORDER BY students DESC, course_id',
      solution: sql`SELECT course_id, COUNT(*) AS students
FROM enrollments
GROUP BY course_id
ORDER BY students DESC, course_id;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What is a foreign key?', options: ['A key from another database', 'A column holding a primary-key value of another table', 'An encrypted column', 'A unique column'], answer: 1, explain: 'It points at a row in another table.' },
    { q: 'One customer, many orders. Where does the foreign key go?', options: ['customers.order_id', 'orders.customer_id', 'Both', 'A junction table'], answer: 1, explain: 'On the many side: each order names its customer.' },
    { q: 'Students take many courses; courses have many students. You need…', options: ['A foreign key in students', 'A foreign key in courses', 'A junction table like enrollments', 'A comma-separated list of course ids'], answer: 2, explain: 'Many-to-many needs a table in the middle.' },
    { q: 'Why not store the customer\'s email on every order?', options: ['It uses more space and copies can disagree', 'Emails are not allowed in orders', 'It is slower to type', 'SQL forbids it'], answer: 0, explain: 'Store each fact once; copies drift apart.' },
    { q: 'What is a composite key?', options: ['A key made of two or more columns', 'A key with letters and numbers', 'A foreign key to itself', 'An index'], answer: 0, explain: 'Like (student_id, course_id) in enrollments.' }
  ],
  project: {
    id: 'keys-map',
    title: 'Project: Map the school',
    db: 'school',
    instructions: `<p>Open the <b>▦ Tables</b> panel and study the school database. Then write a query on <code>enrollments</code> that shows, for each <code>student_id</code>:</p>
      <ul>
        <li><code>courses</code>: how many courses they take</li>
        <li><code>graded</code>: how many of those have a grade (not NULL)</li>
        <li><code>best</code>: their highest grade</li>
      </ul>
      <p>Sort by student_id. (In the next lesson you'll show their names instead of ids.)</p>`,
    starter: sql`SELECT student_id
FROM enrollments;`,
    hint: 'COUNT(*), COUNT(grade), MAX(grade) ... GROUP BY student_id',
    solution: sql`SELECT student_id, COUNT(*) AS courses, COUNT(grade) AS graded, MAX(grade) AS best
FROM enrollments
GROUP BY student_id
ORDER BY student_id;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Which student is missing from the result, and why?']
  }
});
