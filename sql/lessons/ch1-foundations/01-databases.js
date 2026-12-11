window.LESSONS.push({
  id: 'databases',
  title: 'What Is a Database?',
  summary: 'Tables, rows and columns; why apps keep data in a database; what SQL is and how a query travels to the engine and back.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Data, everywhere',
      html: `
        <p>Every app you use keeps <b>data</b>: your messages, your playlists, the items in your basket, your bank balance. That data has to live somewhere safe, where many people can read and change it at once without losing anything. That place is a <b>database</b>.</p>
        <p>A database is an organised collection of data, looked after by a program called a <b>database management system</b> (DBMS), or simply a <b>database engine</b>. You never open the data files yourself. You send the engine a request, and it does the work: finds the rows, keeps them consistent, and sends back the answer.</p>
        <p>Most business data lives in <b>relational databases</b>, which store data in <b>tables</b>. The language you use to talk to every relational database is <b>SQL</b> (Structured Query Language, said "S-Q-L" or "sequel").</p>
        <table class="tbl">
          <tr><th>Engine</th><th>Where you meet it</th></tr>
          <tr><td>SQLite</td><td>Inside your phone, your browser and countless apps. A whole database in one file. The most widely deployed database in the world.</td></tr>
          <tr><td>PostgreSQL</td><td>Web apps and companies of every size. Powerful, strict and free.</td></tr>
          <tr><td>MySQL / MariaDB</td><td>Many websites (WordPress runs on it).</td></tr>
          <tr><td>SQL Server, Oracle</td><td>Large companies and banks.</td></tr>
        </table>
        <p>This course runs a <b>real engine</b> right in your browser: <span class="only-sqlite">SQLite</span><span class="only-postgres">PostgreSQL</span>. You can switch between SQLite and PostgreSQL in the menu at any time. About 90% of what you learn works the same on both, and the lessons point out the differences.</p>`
    },
    {
      heading: 'Tables, rows and columns',
      html: `
        <p>A <b>table</b> holds one kind of thing: books, customers, orders. It looks like a spreadsheet, but it is much stricter:</p>
        <ul>
          <li>Each <b>column</b> has a name and a <b>type</b> (whole number, text, date...). Every value in the column follows that type.</li>
          <li>Each <b>row</b> is one thing: one book, one customer, one order.</li>
          <li>A <b>primary key</b> is a column (usually <code>id</code>) whose value is different for every row, so every row can be found exactly.</li>
          <li>A <b>foreign key</b> is a column that points at a row in another table. <code>books.author_id</code> holds the <code>id</code> of the book's author in the <code>authors</code> table.</li>
        </ul>
        <p>Splitting data into tables that point at each other means each fact is stored <b>once</b>. The author's country is written in one place, not copied onto every one of their books. Change it once and every book "sees" the change.</p>`,
      examples: [
        { caption: 'Run this to see the whole authors table:', code: sql`SELECT * FROM authors;` }
      ]
    },
    {
      heading: 'The Bookshop database',
      html: `
        <p>Most of the first chapters use a small online bookshop. It has five tables. Press <b>Tables</b> under any code box to see them, with their columns, types and keys.</p>
        <table class="tbl">
          <tr><th>Table</th><th>One row is...</th><th>Points at</th></tr>
          <tr><td><code>authors</code></td><td>a writer</td><td></td></tr>
          <tr><td><code>books</code></td><td>a book for sale</td><td><code>author_id</code> → authors</td></tr>
          <tr><td><code>customers</code></td><td>a person with an account</td><td></td></tr>
          <tr><td><code>orders</code></td><td>one checkout</td><td><code>customer_id</code> → customers</td></tr>
          <tr><td><code>order_items</code></td><td>one book line in an order</td><td><code>order_id</code> → orders, <code>book_id</code> → books</td></tr>
        </table>
        <p>Every Run starts from a fresh copy of the database, so you can experiment freely: nothing you do can break it.</p>`,
      examples: [
        { caption: 'Two queries in one go. Each SELECT shows its own result:', code: sql`SELECT * FROM books;
SELECT * FROM customers;` }
      ]
    },
    {
      heading: 'SQL is declarative',
      html: `
        <p>In most programming languages you say <b>how</b> to do something, step by step: loop over the books, check each price, add it to a list. SQL is <b>declarative</b>: you say <b>what</b> you want, and the engine works out how to get it.</p>
        <pre>SELECT title, price
FROM books
WHERE price &lt; 9;</pre>
        <p>This reads almost like English: "give me the title and price from books where the price is under 9". You did not say which file to open, which order to check rows in, or whether to use an index. The engine's <b>query planner</b> decides all of that, and it is very good at it.</p>
        <p>SQL has a few families of statements:</p>
        <table class="tbl">
          <tr><th>Family</th><th>Statements</th><th>What it does</th></tr>
          <tr><td>Querying</td><td><code>SELECT</code></td><td>read data (most of this course)</td></tr>
          <tr><td>Changing data</td><td><code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code></td><td>add, change and remove rows</td></tr>
          <tr><td>Defining tables</td><td><code>CREATE</code>, <code>ALTER</code>, <code>DROP</code></td><td>make and change tables</td></tr>
          <tr><td>Transactions</td><td><code>BEGIN</code>, <code>COMMIT</code>, <code>ROLLBACK</code></td><td>group changes so they all happen or none do</td></tr>
        </table>`,
      examples: [
        { code: sql`SELECT title, price
FROM books
WHERE price < 9;` }
      ]
    },
    {
      heading: 'From your query to the answer',
      html: `
        <p>When you press Run, your SQL takes a trip:</p>
        <ol>
          <li><b>Parse</b>: the engine reads your text and checks the grammar. A typo stops here with a "syntax error".</li>
          <li><b>Bind</b>: it checks that the tables and columns you named really exist ("no such column").</li>
          <li><b>Plan</b>: the planner chooses the fastest way to find the rows.</li>
          <li><b>Execute</b>: it reads the rows and builds the result.</li>
          <li><b>Return</b>: the result comes back as a table of rows and columns, which is what you see under the editor.</li>
        </ol>
        <p>The answer to a query is <b>itself a table</b>. That small idea is very powerful: later you will feed the result of one query into another.</p>`
    },
    {
      heading: 'How to write SQL',
      html: `
        <ul>
          <li><b>Keywords</b> like <code>SELECT</code> and <code>FROM</code> work in any case: <code>select</code> is fine. Writing them in CAPITALS is a popular convention that makes queries easier to read.</li>
          <li>Table and column names are usually written in lower case with underscores: <code>order_items</code>, <code>shipped_date</code>.</li>
          <li>Text values go in <b>single quotes</b>: <code>'London'</code>. Numbers do not: <code>9.99</code>.</li>
          <li>A statement ends with a <b>semicolon</b> <code>;</code>. With one statement it is optional, but with several it is required.</li>
          <li>Spaces and new lines do not matter. Put each clause on its own line so long queries stay readable.</li>
          <li><code>-- this is a comment</code> to the end of the line, and <code>/* this */</code> for longer comments.</li>
        </ul>`,
      examples: [
        { caption: 'Same query, two styles. Both work:', code: sql`select title from books where genre = 'Mystery';

-- easier to read:
SELECT title
FROM books
WHERE genre = 'Mystery';` }
      ],
      tip: 'If something goes wrong, read the error message slowly. It names the line and usually the exact word the engine did not understand.'
    }
  ],
  mistakes: [
    'Putting text in double quotes: <code>WHERE city = "London"</code>. In SQL, text goes in single quotes: <code>\'London\'</code>. Double quotes are for names of tables and columns.',
    'Forgetting the semicolon between two statements, so the engine reads them as one broken statement.',
    'Thinking the order you see rows in is guaranteed. Without <code>ORDER BY</code> (Lesson 1.4), the engine may return rows in any order.',
    'Treating a database like a spreadsheet and copying the same fact into many rows. Each fact should live in one place.'
  ],
  recap: [
    'A database engine stores data safely and answers requests. Relational databases keep data in tables.',
    'A table has typed columns and one row per thing. A primary key identifies each row; a foreign key points at a row in another table.',
    'SQL is declarative: you describe the result, the engine plans how to get it.',
    'The result of a query is itself a table.',
    'Keywords can be any case, text goes in single quotes, statements end with a semicolon.'
  ],
  exercises: [
    {
      id: 'db-all-books',
      title: 'Show every book',
      instructions: `<p>Write a query that shows <b>every column</b> of <b>every row</b> in the <code>books</code> table. (Use <code>*</code> to mean "all columns".)</p>`,
      starter: sql`-- Show everything in the books table
`,
      hint: 'SELECT * FROM books;',
      solution: sql`SELECT * FROM books;`,
      tests: `await expectSolution();`
    },
    {
      id: 'db-customers',
      title: 'Meet the customers',
      instructions: `<p>Show every column of every row in the <code>customers</code> table.</p>`,
      starter: sql`SELECT * FROM`,
      hint: 'Finish the line with the table name: SELECT * FROM customers;',
      solution: sql`SELECT * FROM customers;`,
      tests: `await expectSolution();`
    },
    {
      id: 'db-two-queries',
      title: 'Two queries at once',
      instructions: `<p>Write <b>two</b> statements. First show all of <code>authors</code>, then all of <code>orders</code>. Remember the semicolon between them. (The checks look at your <b>last</b> result.)</p>`,
      starter: sql`SELECT * FROM authors`,
      hint: 'SELECT * FROM authors;  then on the next line  SELECT * FROM orders;',
      solution: sql`SELECT * FROM authors;
SELECT * FROM orders;`,
      tests: `await expectSolution();
test('Your code has two SELECT statements', () => assert(results.length === 2, 'Expected 2 result tables, got ' + results.length + '.'));
test('The first one shows the authors', () => assert(results[0] && results[0].rows.length === 9, 'The first SELECT should show all 9 authors.'));`
    }
  ],
  quiz: [
    { q: 'What does a database engine (DBMS) do?', options: ['Draws charts of your data', 'Stores data and answers requests to read and change it', 'Turns SQL into Python', 'Only makes backups'], answer: 1, explain: 'The engine looks after the data: it stores it, keeps it consistent and answers your queries.' },
    { q: 'In a table, what is one <b>row</b>?', options: ['One kind of value, like all the prices', 'One thing, like one book', 'The name of the table', 'A list of all the tables'], answer: 1, explain: 'A row is one thing (one book). A column is one kind of value (all the prices).' },
    { q: 'What makes a <b>primary key</b> special?', options: ['It is always text', 'Its value is different in every row', 'It points to another table', 'It is the first column'], answer: 1, explain: 'A primary key uniquely identifies each row, so no two rows share it.' },
    { q: 'What does <code>books.author_id</code> hold?', options: ['The author\'s name', 'The id of a row in the authors table', 'The number of books by that author', 'A random number'], answer: 1, explain: 'It is a foreign key: it points at the author\'s row in the authors table.' },
    { q: 'SQL is "declarative". What does that mean?', options: ['You describe what you want, and the engine works out how', 'You must declare every variable', 'You write loops to read each row', 'It only works on one database'], answer: 0, explain: 'You state the result you want; the planner chooses how to get it.' },
    { q: 'Which is the right way to write text in SQL?', options: ['"London"', '\'London\'', 'London', '`London`'], answer: 1, explain: 'Text values go in single quotes. Double quotes are for names of tables or columns.' }
  ],
  project: {
    id: 'db-explore',
    title: 'Project: Explore the bookshop',
    instructions: `<p>A new colleague wants to see what the shop's database holds. Write a short script that shows, in this order:</p>
      <ol>
        <li>every row of <code>order_items</code></li>
        <li>every row of <code>books</code></li>
      </ol>
      <p>Add a comment line above each query saying what it shows. Then look at the two results: can you see how <code>order_items.book_id</code> points into <code>books</code>?</p>`,
    starter: sql`-- 1. every item in every order

-- 2. every book
`,
    hint: 'Two SELECT * FROM ... statements, each with a -- comment above it, and a semicolon after each.',
    solution: sql`-- 1. every item in every order
SELECT * FROM order_items;
-- 2. every book
SELECT * FROM books;`,
    tests: `await expectSolution();
test('The first result is the order items', () => assert(results.length >= 2 && results[0].rows.length === 40, 'Show all 40 rows of order_items first.'));
test('You wrote comments', () => assert(/--/.test(code), 'Add a -- comment above each query.'));`,
    stretch: ['Pick one row in <code>order_items</code> and find its book by eye in the books result. Later, a JOIN will do this for you.']
  }
});
