window.LESSONS.push({
  id: 'correlated',
  title: 'Correlated Subqueries',
  summary: 'Subqueries that refer to the outer row run once per row. Use them to compare each row with its own group, and know when a join does it better.',
  db: 'bookshop',
  sections: [
    {
      heading: 'A subquery that depends on the row',
      html: `
        <p>"Books that cost more than the average <b>of their own genre</b>." The average changes from row to row, so the inner query must know which genre the outer row has:</p>
        <pre>SELECT b.title, b.genre, b.price
FROM books b
WHERE b.price &gt; (SELECT AVG(x.price) FROM books x WHERE x.genre = b.genre);</pre>
        <p>The inner query mentions <code>b.genre</code> from the outer query. That makes it <b>correlated</b>. Notice the two aliases: <code>b</code> for the outer books, <code>x</code> for the inner ones.</p>`,
      examples: [
        { code: sql`SELECT b.title, b.genre, b.price
FROM books b
WHERE b.price > (SELECT AVG(x.price) FROM books x WHERE x.genre = b.genre)
ORDER BY b.genre, b.price DESC;` }
      ]
    },
    {
      heading: 'How it runs',
      html: `
        <p>Think of two loops:</p>
        <ol>
          <li>The outer query takes the first book (say a Classic).</li>
          <li>The inner query runs <b>for that book</b>: the average price of Classics.</li>
          <li>The comparison decides if the book is kept.</li>
          <li>Next book, and the inner query runs again with its genre.</li>
        </ol>
        <p>Databases are clever about caching and rewriting this, but logically the inner query runs once <b>per outer row</b>.</p>`,
      examples: [
        { caption: 'Correlated subquery in SELECT: the genre average on every row.', code: sql`SELECT b.title, b.genre, b.price,
       ROUND((SELECT AVG(x.price) FROM books x WHERE x.genre = b.genre), 2) AS genre_avg
FROM books b
WHERE b.genre IN ('Mystery', 'Fantasy')
ORDER BY b.genre, b.title;` }
      ]
    },
    {
      heading: 'Counting per row',
      html: `
        <p>A correlated subquery in SELECT is a neat way to add a count from another table without GROUP BY:</p>`,
      examples: [
        { code: sql`SELECT a.name,
       (SELECT COUNT(*) FROM books b WHERE b.author_id = a.id) AS books,
       (SELECT MAX(b.published) FROM books b WHERE b.author_id = a.id) AS latest
FROM authors a
ORDER BY books DESC, a.name;` }
      ]
    },
    {
      heading: 'When a join is better',
      html: `
        <p>The query above can also be written with a LEFT JOIN and GROUP BY. Which should you use?</p>
        <ul>
          <li><b>Correlated subqueries</b> read naturally for "each row compared with its own group", and for one or two extra numbers per row.</li>
          <li><b>Joins + GROUP BY</b> usually scale better when you need many columns from the other table, or the tables are big.</li>
        </ul>
        <p>Both give the same answer. Write the clearest version first; switch if it's slow (Chapter 9 shows you how to check).</p>`,
      examples: [
        { code: sql`SELECT a.name, COUNT(b.id) AS books, MAX(b.published) AS latest
FROM authors a
LEFT JOIN books b ON b.author_id = a.id
GROUP BY a.id, a.name
ORDER BY books DESC, a.name;` }
      ]
    }
  ],
  mistakes: [
    'Forgetting the inner alias, so x.genre = genre compares the inner table with itself (always true).',
    'Using a correlated subquery on a huge table where a join would be much faster.',
    'Expecting a correlated scalar subquery to return several rows.'
  ],
  recap: [
    'A correlated subquery refers to columns of the outer query.',
    'It (logically) runs once per outer row.',
    'Great for "compare each row with its own group".',
    'A join with GROUP BY often does the same job and can be faster.'
  ],
  exercises: [
    {
      id: 'cor-genre-longest',
      title: 'Longest in its genre',
      instructions: `<p>Show the <code>genre</code>, <code>title</code> and <code>pages</code> of the longest book in each genre (ignore books with no genre). Sort by genre.</p>`,
      starter: sql`SELECT b.genre, b.title, b.pages
FROM books b
WHERE b.genre IS NOT NULL
ORDER BY b.genre;`,
      hint: 'WHERE b.pages = (SELECT MAX(x.pages) FROM books x WHERE x.genre = b.genre)',
      solution: sql`SELECT b.genre, b.title, b.pages
FROM books b
WHERE b.genre IS NOT NULL
  AND b.pages = (SELECT MAX(x.pages) FROM books x WHERE x.genre = b.genre)
ORDER BY b.genre;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cor-orders-count',
      title: 'Order count per customer',
      instructions: `<p>Show every customer's <code>name</code> and <code>orders</code> (their number of orders) using a correlated subquery in SELECT. Sort by name.</p>`,
      starter: sql`SELECT c.name
FROM customers c
ORDER BY c.name;`,
      hint: '(SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS orders',
      solution: sql`SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS orders
FROM customers c
ORDER BY c.name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'cor-above-dept',
      title: 'Above their department average',
      db: 'company',
      instructions: `<p>In the <b>company</b> database, show <code>name</code> and <code>salary</code> of employees who earn more than the average salary <b>of their own department</b>. Sort by salary, highest first.</p>`,
      starter: sql`SELECT e.name, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(salary) FROM employees)
ORDER BY e.salary DESC;`,
      hint: 'WHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.department_id = e.department_id)',
      solution: sql`SELECT e.name, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.department_id = e.department_id)
ORDER BY e.salary DESC;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What makes a subquery correlated?', options: ['It uses GROUP BY', 'It refers to a column of the outer query', 'It is in SELECT', 'It returns several rows'], answer: 1, explain: 'It depends on the current outer row.' },
    { q: 'How often does a correlated subquery run (logically)?', options: ['Once', 'Once per outer row', 'Once per group', 'Twice'], answer: 1, explain: 'Each outer row gives it different inputs.' },
    { q: 'Inside <code>(SELECT AVG(x.price) FROM books x WHERE x.genre = b.genre)</code>, what is <code>b</code>?', options: ['The inner books', 'The outer books', 'A different table', 'An error'], answer: 1, explain: 'b is the alias of the outer query\'s books.' }
  ],
  project: {
    id: 'cor-best-student',
    title: 'Project: Top of the class',
    db: 'school',
    instructions: `<p>For each course that has grades, show the student(s) with the <b>highest grade</b> in that course:</p>
      <ul>
        <li><code>course</code>: title</li>
        <li><code>student</code>: name</li>
        <li><code>grade</code></li>
        <li><code>course_avg</code>: the course's average grade, 1 decimal place</li>
      </ul>
      <p>Sort by course.</p>`,
    starter: sql`SELECT c.title AS course, s.name AS student, e.grade
FROM enrollments e
JOIN courses c ON c.id = e.course_id
JOIN students s ON s.id = e.student_id;`,
    hint: 'WHERE e.grade = (SELECT MAX(x.grade) FROM enrollments x WHERE x.course_id = e.course_id); course_avg is another correlated subquery with AVG',
    solution: sql`SELECT c.title AS course, s.name AS student, e.grade,
       ROUND((SELECT AVG(x.grade) FROM enrollments x WHERE x.course_id = e.course_id), 1) AS course_avg
FROM enrollments e
JOIN courses c ON c.id = e.course_id
JOIN students s ON s.id = e.student_id
WHERE e.grade = (SELECT MAX(x.grade) FROM enrollments x WHERE x.course_id = e.course_id)
ORDER BY course;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Show the gap between the top grade and the course average.']
  }
});
