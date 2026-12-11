window.LESSONS.push({
  id: 'inner-join',
  title: 'INNER JOIN',
  summary: 'Put the pieces back together: JOIN ... ON matches rows from two tables, with table aliases and qualified column names.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Matching rows with JOIN ... ON',
      html: `
        <p>A join puts two tables side by side and keeps the pairs of rows that <b>match</b>. You say what "match" means with <code>ON</code>:</p>
        <pre>SELECT books.title, authors.name
FROM books
JOIN authors ON books.author_id = authors.id;</pre>
        <p>For every book, the database finds the author whose <code>id</code> equals the book's <code>author_id</code>, and glues the two rows together into one result row.</p>
        <p><code>JOIN</code> and <code>INNER JOIN</code> mean the same thing. "Inner" means only matching pairs are kept: a book with no author, or an author with no books, does not appear.</p>`,
      examples: [
        { code: sql`SELECT books.title, authors.name
FROM books
JOIN authors ON books.author_id = authors.id
ORDER BY authors.name, books.title;` }
      ]
    },
    {
      heading: 'Table aliases',
      html: `
        <p>Writing table names in full gets long. Give each table a short <b>alias</b> after its name and use that instead:</p>
        <pre>FROM books AS b
JOIN authors AS a ON b.author_id = a.id</pre>
        <p>The <code>AS</code> is optional for tables: <code>FROM books b</code> works too. Pick short but meaningful aliases: <code>b</code> for books, <code>c</code> for customers.</p>`,
      examples: [
        { code: sql`SELECT b.title, a.name AS author, a.country
FROM books AS b
JOIN authors AS a ON b.author_id = a.id
WHERE a.country = 'England'
ORDER BY b.title;` }
      ]
    },
    {
      heading: 'Qualified column names',
      html: `
        <p>Both <code>books</code> and <code>authors</code> have a column called <code>id</code>. If you write just <code>id</code>, the database doesn't know which you mean and stops with an <b>ambiguous column</b> error.</p>
        <p>Write <code>table.column</code> (or <code>alias.column</code>) to say exactly which. It's a good habit to qualify <b>every</b> column in a join, even unambiguous ones, so readers know where each comes from.</p>`,
      examples: [
        { code: sql`SELECT id, title, name
FROM books b
JOIN authors a ON b.author_id = a.id;`, expectError: true },
        { code: sql`SELECT b.id, b.title, a.name
FROM books b
JOIN authors a ON b.author_id = a.id
ORDER BY b.id
LIMIT 5;` }
      ]
    },
    {
      heading: 'Joins with WHERE, GROUP BY and ORDER BY',
      html: `
        <p>A join just makes a bigger table to work on. Everything you've learned still applies afterwards: filter it, group it, sort it.</p>`,
      examples: [
        { caption: 'Orders per customer, with names:', code: sql`SELECT c.name, COUNT(*) AS orders
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;` },
        { caption: 'Copies sold per title:', code: sql`SELECT b.title, SUM(oi.quantity) AS copies
FROM order_items oi
JOIN books b ON oi.book_id = b.id
GROUP BY b.id, b.title
ORDER BY copies DESC, b.title
LIMIT 5;` }
      ],
      tip: 'Group by the id as well as the name (GROUP BY c.id, c.name). Two different customers could share a name, and grouping by id keeps them apart.'
    }
  ],
  mistakes: [
    'Forgetting ON. Without it you get every pair of rows (a CROSS JOIN, lesson 4.5).',
    'Joining on the wrong columns, like books.id = authors.id. Join the foreign key to the primary key it points at.',
    'Unqualified column names that exist in both tables: "ambiguous column".',
    'Expecting unmatched rows to show up. INNER JOIN drops them; that is what outer joins are for.'
  ],
  recap: [
    'JOIN t2 ON t1.fk = t2.pk pairs up matching rows.',
    'INNER JOIN (or just JOIN) keeps only rows with a match on both sides.',
    'Use table aliases and qualify columns: b.title, a.name.',
    'WHERE, GROUP BY, HAVING and ORDER BY all work on the joined rows.'
  ],
  exercises: [
    {
      id: 'ij-orders-names',
      title: 'Orders with names',
      instructions: `<p>Show each order's <code>id</code>, <code>order_date</code> and the customer's <code>name</code>, for orders placed in <b>December 2024</b>. Sort by order date.</p>`,
      starter: sql`SELECT o.id, o.order_date, o.customer_id
FROM orders o
WHERE o.order_date >= '2024-12-01' AND o.order_date < '2025-01-01'
ORDER BY o.order_date;`,
      hint: 'JOIN customers c ON o.customer_id = c.id, and select c.name',
      solution: sql`SELECT o.id, o.order_date, c.name
FROM orders o
JOIN customers c ON o.customer_id = c.id
WHERE o.order_date >= '2024-12-01' AND o.order_date < '2025-01-01'
ORDER BY o.order_date;`,
      tests: `await expectSolution({ ordered: true });
test('Uses JOIN', () => assert(uses('JOIN'), 'Join orders to customers.'));`
    },
    {
      id: 'ij-usa-books',
      title: 'American authors',
      instructions: `<p>Show <code>title</code> and <code>author</code> (the author's name) for books by authors from the <code>'USA'</code>. Sort by author, then title.</p>`,
      starter: sql`SELECT title
FROM books;`,
      hint: "JOIN authors a ON b.author_id = a.id WHERE a.country = 'USA'",
      solution: sql`SELECT b.title, a.name AS author
FROM books b
JOIN authors a ON b.author_id = a.id
WHERE a.country = 'USA'
ORDER BY author, b.title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ij-order-lines',
      title: 'What was in order 5?',
      instructions: `<p>Show <code>title</code>, <code>quantity</code> and <code>unit_price</code> for every line of order <b>5</b>, sorted by title.</p>`,
      starter: sql`SELECT book_id, quantity, unit_price
FROM order_items
WHERE order_id = 5;`,
      hint: 'JOIN books b ON oi.book_id = b.id',
      solution: sql`SELECT b.title, oi.quantity, oi.unit_price
FROM order_items oi
JOIN books b ON oi.book_id = b.id
WHERE oi.order_id = 5
ORDER BY b.title;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ij-author-sales',
      title: 'Copies sold per author',
      instructions: `<p>Show each <code>author</code> name and <code>copies</code> sold (sum of quantity in order_items). You'll need to join <code>order_items</code> to <code>books</code> and <code>books</code> to <code>authors</code>: write two JOINs one after the other. Most copies first, then by author.</p>`,
      starter: sql`SELECT oi.book_id, SUM(oi.quantity) AS copies
FROM order_items oi
GROUP BY oi.book_id;`,
      hint: 'FROM order_items oi JOIN books b ON oi.book_id = b.id JOIN authors a ON b.author_id = a.id GROUP BY a.id, a.name',
      solution: sql`SELECT a.name AS author, SUM(oi.quantity) AS copies
FROM order_items oi
JOIN books b ON oi.book_id = b.id
JOIN authors a ON b.author_id = a.id
GROUP BY a.id, a.name
ORDER BY copies DESC, author;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ij-school-grades',
      title: 'Grades with names',
      db: 'school',
      instructions: `<p>In the <b>school</b> database, show <code>student</code> (name), <code>course</code> (title) and <code>grade</code> for every enrollment with a grade of <b>90 or more</b>. Sort by grade, highest first.</p>`,
      starter: sql`SELECT student_id, course_id, grade
FROM enrollments
WHERE grade >= 90;`,
      hint: 'JOIN students s ON e.student_id = s.id JOIN courses c ON e.course_id = c.id',
      solution: sql`SELECT s.name AS student, c.title AS course, e.grade
FROM enrollments e
JOIN students s ON e.student_id = s.id
JOIN courses c ON e.course_id = c.id
WHERE e.grade >= 90
ORDER BY e.grade DESC;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does INNER JOIN keep?', options: ['Every row of both tables', 'Only pairs of rows that match the ON condition', 'Only rows of the first table', 'Rows with NULLs'], answer: 1, explain: 'Inner = matches only.' },
    { q: 'Which ON is right for books and authors?', options: ['books.id = authors.id', 'books.author_id = authors.id', 'books.title = authors.name', 'books.author_id = authors.author_id'], answer: 1, explain: 'The foreign key equals the primary key it points to.' },
    { q: 'Why does <code>SELECT id FROM books JOIN authors ...</code> fail?', options: ['id is a reserved word', 'Both tables have an id column: it is ambiguous', 'You can\'t select ids in a join', 'Missing GROUP BY'], answer: 1, explain: 'Qualify it: books.id or authors.id.' },
    { q: 'Is <code>JOIN</code> the same as <code>INNER JOIN</code>?', options: ['Yes', 'No, JOIN is an outer join', 'Only in SQLite', 'Only in PostgreSQL'], answer: 0, explain: 'INNER is the default kind of join.' },
    { q: 'An author has no books. Does an INNER JOIN of books and authors show them?', options: ['Yes, with NULLs', 'No', 'Only if you GROUP BY', 'Only on PostgreSQL'], answer: 1, explain: 'No book row matches them, so they are dropped.' }
  ],
  project: {
    id: 'ij-invoice',
    title: 'Project: An invoice',
    instructions: `<p>Print an invoice for order <b>13</b>. One row per line, with:</p>
      <ul>
        <li><code>customer</code>: the customer's name</li>
        <li><code>order_date</code></li>
        <li><code>title</code> and <code>author</code></li>
        <li><code>quantity</code>, <code>unit_price</code> and <code>line_total</code> (quantity × unit_price)</li>
      </ul>
      <p>You need five tables: order_items, orders, customers, books and authors. Sort by title.</p>`,
    starter: sql`SELECT *
FROM order_items
WHERE order_id = 13;`,
    hint: 'FROM order_items oi JOIN orders o ON oi.order_id = o.id JOIN customers c ON o.customer_id = c.id JOIN books b ON oi.book_id = b.id JOIN authors a ON b.author_id = a.id',
    solution: sql`SELECT c.name AS customer, o.order_date, b.title, a.name AS author,
       oi.quantity, oi.unit_price, oi.quantity * oi.unit_price AS line_total
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
JOIN customers c ON o.customer_id = c.id
JOIN books b ON oi.book_id = b.id
JOIN authors a ON b.author_id = a.id
WHERE oi.order_id = 13
ORDER BY b.title;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Write a second query that gives the invoice total.']
  }
});
