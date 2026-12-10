window.LESSONS.push({
  id: 'where',
  title: 'Filtering with WHERE',
  summary: 'Keep only the rows you want: comparisons, AND, OR, NOT, brackets, IN and BETWEEN.',
  db: 'bookshop',
  sections: [
    {
      heading: 'WHERE keeps the rows that pass a test',
      html: `
        <p><code>WHERE</code> comes after <code>FROM</code>. It holds a <b>condition</b>. The engine checks the condition on every row and keeps only the rows where it is <b>true</b>.</p>
        <pre>SELECT title, price
FROM books
WHERE price &lt; 9;</pre>
        <p>The condition can use any column of the table, even one you do not SELECT.</p>`,
      examples: [
        { code: sql`SELECT title, price
FROM books
WHERE price < 9;`, expectRows: 6 },
        { caption: 'Filter on a column you do not show:', code: sql`SELECT title
FROM books
WHERE stock = 0;` }
      ]
    },
    {
      heading: 'Comparison operators',
      html: `
        <table class="tbl">
          <tr><th>Operator</th><th>Meaning</th><th>Example</th></tr>
          <tr><td><code>=</code></td><td>equal (one = sign in SQL)</td><td><code>genre = 'Mystery'</code></td></tr>
          <tr><td><code>&lt;&gt;</code> or <code>!=</code></td><td>not equal</td><td><code>genre &lt;&gt; 'Classic'</code></td></tr>
          <tr><td><code>&lt;</code> <code>&gt;</code></td><td>less / greater than</td><td><code>pages &gt; 400</code></td></tr>
          <tr><td><code>&lt;=</code> <code>&gt;=</code></td><td>or equal</td><td><code>published &gt;= 2000</code></td></tr>
        </table>
        <p>Comparisons work on numbers, on text (alphabetical order) and on dates. Dates are written as text in the form <code>'YYYY-MM-DD'</code>, which sorts correctly.</p>
        <p>Text comparisons with <code>=</code> are <b>exact</b>: <code>'mystery'</code> does not match <code>'Mystery'</code>.</p>`,
      examples: [
        { code: sql`SELECT title, genre FROM books WHERE genre = 'Mystery';` },
        { code: sql`SELECT title, genre FROM books WHERE genre <> 'Classic';` },
        { caption: 'Dates compare like dates:', code: sql`SELECT id, order_date FROM orders WHERE order_date >= '2024-10-01';` },
        { caption: 'Text compares alphabetically:', code: sql`SELECT name FROM customers WHERE name < 'D';` }
      ]
    },
    {
      heading: 'AND, OR and NOT',
      html: `
        <ul>
          <li><code>a AND b</code>: keep the row only if <b>both</b> are true.</li>
          <li><code>a OR b</code>: keep the row if <b>at least one</b> is true.</li>
          <li><code>NOT a</code>: flip true and false.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT title, genre, price
FROM books
WHERE genre = 'Science Fiction' AND price < 11;` },
        { code: sql`SELECT title, genre
FROM books
WHERE genre = 'Mystery' OR genre = 'Fantasy';` },
        { code: sql`SELECT name, city
FROM customers
WHERE NOT city = 'London';` }
      ]
    },
    {
      heading: 'Brackets and precedence',
      html: `
        <p><code>AND</code> is stronger than <code>OR</code>, just like × is stronger than + in maths. So</p>
        <pre>WHERE genre = 'Science Fiction' OR genre = 'Fantasy' AND price &lt; 10</pre>
        <p>means <code>genre = 'Science Fiction' OR (genre = 'Fantasy' AND price &lt; 10)</code>: every science fiction book, at any price. If you meant "cheap books that are science fiction or fantasy", you need brackets:</p>
        <pre>WHERE (genre = 'Science Fiction' OR genre = 'Fantasy') AND price &lt; 10</pre>`,
      examples: [
        { caption: 'Without brackets (probably not what you meant):', code: sql`SELECT title, genre, price FROM books
WHERE genre = 'Science Fiction' OR genre = 'Fantasy' AND price < 10;` },
        { caption: 'With brackets:', code: sql`SELECT title, genre, price FROM books
WHERE (genre = 'Science Fiction' OR genre = 'Fantasy') AND price < 10;` }
      ],
      tip: 'Whenever you mix AND and OR, add brackets. They cost nothing and make your meaning obvious.'
    },
    {
      heading: 'IN: one of a list',
      html: `
        <p><code>col IN (a, b, c)</code> is a short way to write <code>col = a OR col = b OR col = c</code>. <code>NOT IN</code> is the opposite.</p>`,
      examples: [
        { code: sql`SELECT title, genre FROM books
WHERE genre IN ('Mystery', 'Fantasy', 'Historical');` },
        { code: sql`SELECT name, city FROM customers
WHERE city NOT IN ('London', 'Manchester');` }
      ]
    },
    {
      heading: 'BETWEEN: a range',
      html: `
        <p><code>col BETWEEN low AND high</code> means <code>col &gt;= low AND col &lt;= high</code>. Both ends are <b>included</b>.</p>`,
      examples: [
        { code: sql`SELECT title, price FROM books
WHERE price BETWEEN 9 AND 12;` },
        { code: sql`SELECT id, order_date FROM orders
WHERE order_date BETWEEN '2024-03-01' AND '2024-03-31';` }
      ],
      tip: 'For dates with a time of day, BETWEEN can miss the last day: <code>\'2024-03-31 15:00\'</code> is after <code>\'2024-03-31\'</code>. The safe pattern is <code>&gt;= \'2024-03-01\' AND &lt; \'2024-04-01\'</code>.'
    },
    {
      heading: 'How WHERE works inside',
      html: `
        <p>Think of WHERE as a gate. The engine takes each row from the FROM table, evaluates the condition with that row's values, and lets the row through only if the answer is <b>true</b>. Rows that give false (or unknown, as you will see with NULL in Lesson 1.6) are dropped.</p>
        <p>On big tables, scanning every row is slow. An <b>index</b> (Chapter 9) lets the engine jump straight to matching rows, like the index at the back of a book. Your WHERE stays exactly the same: the engine decides on its own to use the index.</p>`
    }
  ],
  mistakes: [
    'Using <code>==</code>. SQL uses a single <code>=</code> for comparison.',
    'Forgetting quotes around text: <code>WHERE genre = Mystery</code> makes the engine look for a column called Mystery.',
    'Mixing AND and OR without brackets, and getting more rows than you expected.',
    'Writing <code>WHERE price &gt; 5 AND &lt; 10</code>. Each side needs the column: <code>price &gt; 5 AND price &lt; 10</code> (or <code>BETWEEN</code>).',
    'Expecting <code>= \'london\'</code> to match \'London\'. Text equality is exact.'
  ],
  recap: [
    'WHERE keeps the rows where the condition is true.',
    'Compare with <code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code>; text and dates in single quotes.',
    'Combine with AND, OR, NOT. AND binds tighter than OR, so use brackets.',
    '<code>IN (...)</code> for a list of values, <code>BETWEEN a AND b</code> for an inclusive range.'
  ],
  exercises: [
    {
      id: 'where-cheap',
      title: 'Under 10',
      instructions: `<p>Show the <code>title</code> and <code>price</code> of books that cost <b>less than 10</b>.</p>`,
      starter: sql`SELECT title, price
FROM books;`,
      hint: 'Add a line: WHERE price < 10',
      solution: sql`SELECT title, price
FROM books
WHERE price < 10;`,
      tests: `await expectSolution();`
    },
    {
      id: 'where-london',
      title: 'Londoners',
      instructions: `<p>Show the <code>name</code> and <code>email</code> of customers whose <code>city</code> is London.</p>`,
      starter: sql`SELECT name, email
FROM customers;`,
      hint: "Text needs single quotes: WHERE city = 'London'",
      solution: sql`SELECT name, email
FROM customers
WHERE city = 'London';`,
      tests: `await expectSolution();`
    },
    {
      id: 'where-scifi-long',
      title: 'Long science fiction',
      instructions: `<p>Show the <code>title</code> and <code>pages</code> of <b>Science Fiction</b> books with <b>more than 300</b> pages.</p>`,
      starter: sql`SELECT title, pages
FROM books
WHERE genre = 'Science Fiction';`,
      hint: 'Join the two conditions with AND: ... AND pages > 300',
      solution: sql`SELECT title, pages
FROM books
WHERE genre = 'Science Fiction' AND pages > 300;`,
      tests: `await expectSolution();`
    },
    {
      id: 'where-in',
      title: 'Three genres',
      instructions: `<p>Show the <code>title</code> and <code>genre</code> of every book whose genre is <b>Classic</b>, <b>Literary</b> or <b>Historical</b>. Use <code>IN</code>.</p>`,
      starter: sql`SELECT title, genre
FROM books;`,
      hint: "WHERE genre IN ('Classic', 'Literary', 'Historical')",
      solution: sql`SELECT title, genre
FROM books
WHERE genre IN ('Classic', 'Literary', 'Historical');`,
      tests: `await expectSolution();
test('Uses IN', () => assert(uses('IN'), 'Use IN with a list of the three genres.'));`
    },
    {
      id: 'where-between-dates',
      title: 'Summer orders',
      instructions: `<p>Show the <code>id</code> and <code>order_date</code> of orders placed from <b>1 June 2024</b> to <b>31 August 2024</b>, both days included.</p>`,
      starter: sql`SELECT id, order_date
FROM orders;`,
      hint: "WHERE order_date BETWEEN '2024-06-01' AND '2024-08-31'",
      solution: sql`SELECT id, order_date
FROM orders
WHERE order_date BETWEEN '2024-06-01' AND '2024-08-31';`,
      tests: `await expectSolution();`
    },
    {
      id: 'where-brackets',
      title: 'Brackets matter',
      instructions: `<p>Show the <code>title</code>, <code>genre</code> and <code>price</code> of books that are <b>Science Fiction or Fantasy</b> and cost <b>less than 10</b>.</p>`,
      starter: sql`SELECT title, genre, price
FROM books
WHERE genre = 'Science Fiction' OR genre = 'Fantasy' AND price < 10;`,
      hint: 'Put brackets around the two genre tests: (genre = ... OR genre = ...) AND price < 10',
      solution: sql`SELECT title, genre, price
FROM books
WHERE (genre = 'Science Fiction' OR genre = 'Fantasy') AND price < 10;`,
      tests: `await expectSolution();`
    }
  ],
  quiz: [
    { q: 'Which rows does WHERE keep?', options: ['Rows where the condition is true', 'Rows where it is false', 'The first row only', 'All rows, sorted'], answer: 0, explain: 'Only rows where the condition is true pass the gate.' },
    { q: 'Which is the SQL "not equal" operator?', options: ['=/=', '<>', '!==', 'NOT ='], answer: 1, explain: '<> is standard SQL. != also works in most databases.' },
    { q: 'How is <code>a OR b AND c</code> read?', options: ['(a OR b) AND c', 'a OR (b AND c)', 'It is an error', 'Left to right, whatever happens'], answer: 1, explain: 'AND binds tighter than OR.' },
    { q: '<code>price BETWEEN 5 AND 10</code> includes...', options: ['5 and 10', 'Neither 5 nor 10', 'Only 5', 'Only 10'], answer: 0, explain: 'BETWEEN includes both ends.' },
    { q: 'What does <code>WHERE genre = Mystery</code> (no quotes) do?', options: ['Finds Mystery books', 'Looks for a column named Mystery, and fails', 'Finds nothing, quietly', 'Finds books in any genre'], answer: 1, explain: 'Without quotes, Mystery is read as a column name.' },
    { q: 'Which is the same as <code>genre IN (\'A\', \'B\')</code>?', options: ["genre = 'A' AND genre = 'B'", "genre = 'A' OR genre = 'B'", "genre BETWEEN 'A' AND 'B'", "genre = 'AB'"], answer: 1, explain: 'IN is a short form of several ORs.' }
  ],
  project: {
    id: 'where-restock',
    title: 'Project: The restock list',
    instructions: `<p>The shop manager wants a <b>restock list</b>: every book that is worth reordering. A book is on the list when:</p>
      <ul>
        <li>its <code>stock</code> is <b>3 or fewer</b>, and</li>
        <li>it has a price (its <code>price</code> is greater than 0), and</li>
        <li>its genre is <b>not</b> Classic (classics are bought from a different supplier).</li>
      </ul>
      <p>Show <code>id</code>, <code>title</code>, <code>genre</code> and <code>stock</code>.</p>`,
    starter: sql`SELECT id, title, genre, stock
FROM books
WHERE stock <= 3;`,
    hint: "Three conditions joined with AND: stock <= 3 AND price > 0 AND genre <> 'Classic'",
    solution: sql`SELECT id, title, genre, stock
FROM books
WHERE stock <= 3
  AND price > 0
  AND genre <> 'Classic';`,
    tests: `await expectSolution();`,
    stretch: ['Change the list to also include any book with fewer than 5 in stock that is a Mystery. You will need OR and brackets.']
  }
});
