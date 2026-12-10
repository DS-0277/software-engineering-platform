window.LESSONS.push({
  id: 'select',
  title: 'Your First SELECT',
  summary: 'Pick the columns you want, in the order you want, from one table. SELECT *, named columns, and statements.',
  db: 'bookshop',
  sections: [
    {
      heading: 'SELECT ... FROM ...',
      html: `
        <p>Almost every query you will ever write starts with two clauses:</p>
        <pre>SELECT <i>which columns</i>
FROM <i>which table</i>;</pre>
        <p><code>FROM</code> names the table to read. <code>SELECT</code> lists the columns you want back, separated by commas. The result has exactly those columns, in exactly that order, with one row for every row in the table.</p>`,
      examples: [
        { code: sql`SELECT title, price
FROM books;`, expectRows: 20 },
        { caption: 'The order you list columns in is the order you get them:', code: sql`SELECT price, title
FROM books;` }
      ]
    },
    {
      heading: 'SELECT * and why to avoid it',
      html: `
        <p><code>SELECT *</code> means "every column, in the table's order". It is perfect for a quick look at a table, as you did in the last lesson.</p>
        <p>In real code, list the columns you need instead:</p>
        <ul>
          <li><b>Clearer</b>: anyone reading the query sees exactly what it returns.</li>
          <li><b>Faster</b>: the engine reads and sends less data. A table may have 50 columns, some holding big text or images.</li>
          <li><b>Safer</b>: if someone adds a column to the table later, your program does not suddenly get data it did not expect.</li>
        </ul>`,
      examples: [
        { caption: 'Fine for exploring:', code: sql`SELECT * FROM authors;` },
        { caption: 'Better in an app: only what you need.', code: sql`SELECT name, country FROM authors;` }
      ],
      tip: 'Use <code>SELECT *</code> to explore, then replace the star with the columns you need before the query goes into an app or a report.'
    },
    {
      heading: 'Columns can repeat, and order is yours',
      html: `
        <p>The SELECT list is not tied to the table's layout. You can choose any subset of columns, put them in any order, and even list the same column twice. You can also select from a table and show only one column.</p>`,
      examples: [
        { code: sql`SELECT genre FROM books;` },
        { code: sql`SELECT name, name, id FROM customers;` }
      ]
    },
    {
      heading: 'Values without a table',
      html: `
        <p>A SELECT can also compute values that do not come from any table. This is handy for trying things out, like a calculator:</p>`,
      examples: [
        { code: sql`SELECT 2 + 3, 'hello', 10 * 4;` },
        { caption: 'Today\'s date (this works on both SQLite and PostgreSQL):', code: sql`SELECT CURRENT_DATE;` }
      ],
      tip: 'On PostgreSQL and SQLite, <code>FROM</code> is optional when you do not need a table. Some databases (Oracle) always want a FROM, and use a dummy table called <code>dual</code>.'
    },
    {
      heading: 'Names with spaces or capitals',
      html: `
        <p>Table and column names are normally simple: lower case letters, digits and underscores. If a name ever has spaces, capitals you want to keep, or clashes with a keyword, wrap it in <b>double quotes</b>:</p>
        <pre>SELECT "Order Date" FROM "Sales 2024";</pre>
        <p>That is why text values must use single quotes: double quotes already mean "this is a name". Good table design avoids needing quotes at all.</p>`
    },
    {
      heading: 'Under the hood',
      html: `
        <p>For <code>SELECT title, price FROM books</code>, the engine walks through the <code>books</code> table one row at a time and, for each row, keeps only the two columns you asked for. The output is a brand-new table that exists only as your result.</p>
        <p>Nothing in the database changes. A SELECT only <b>reads</b>, which is why you can run them freely, even on a live system.</p>`
    }
  ],
  mistakes: [
    'Missing comma: <code>SELECT title price FROM books</code> does not fail. It returns one column, <code>title</code>, renamed to "price"! (You will meet aliases in Lesson 1.5.)',
    'A comma after the last column: <code>SELECT title, price, FROM books</code> is a syntax error.',
    'Misspelling a column (<code>titel</code>). The error says "no such column" (SQLite) or "column ... does not exist" (PostgreSQL). Press Tables to check the names.',
    'Putting FROM before SELECT. The clauses have a fixed order: SELECT, FROM, then WHERE, ORDER BY and LIMIT.'
  ],
  recap: [
    '<code>SELECT columns FROM table</code> returns those columns for every row.',
    '<code>*</code> means all columns: good for exploring, avoid it in real code.',
    'The SELECT list sets the result\'s columns and their order.',
    'SELECT never changes data. It only reads.'
  ],
  exercises: [
    {
      id: 'sel-titles',
      title: 'Just the titles',
      instructions: `<p>Show only the <code>title</code> column of every book.</p>`,
      starter: sql`SELECT * FROM books;`,
      hint: 'Replace the * with the column name: SELECT title FROM books;',
      solution: sql`SELECT title FROM books;`,
      tests: `await expectSolution();`
    },
    {
      id: 'sel-title-price',
      title: 'Price list',
      instructions: `<p>Show each book's <code>title</code>, <code>genre</code> and <code>price</code>, in that order.</p>`,
      starter: sql`SELECT title FROM books;`,
      hint: 'List the three columns separated by commas: SELECT title, genre, price FROM books;',
      solution: sql`SELECT title, genre, price FROM books;`,
      tests: `await expectSolution();`
    },
    {
      id: 'sel-customer-contact',
      title: 'Contact sheet',
      instructions: `<p>Make a contact sheet: the <code>name</code>, <code>email</code> and <code>city</code> of every customer.</p>`,
      starter: sql`-- name, email and city of every customer
`,
      hint: 'The table is customers. SELECT name, email, city FROM customers;',
      solution: sql`SELECT name, email, city FROM customers;`,
      tests: `await expectSolution();
test('No SELECT *', () => assert(!/\\*/.test(code), 'Name the three columns instead of using *.'));`
    },
    {
      id: 'sel-reorder',
      title: 'Columns in your order',
      instructions: `<p>Show the authors with their <code>country</code> first, then <code>name</code>, then <code>born</code>.</p>`,
      starter: sql`SELECT name, country, born FROM authors;`,
      hint: 'The order in the SELECT list is the order of the result: country, name, born.',
      solution: sql`SELECT country, name, born FROM authors;`,
      tests: `await expectSolution();`
    },
    {
      id: 'sel-calc',
      title: 'SQL as a calculator',
      instructions: `<p>Without using any table, SELECT the result of <code>17 * 3</code> and give the column the name <code>answer</code> by writing <code>AS answer</code> after it.</p>`,
      starter: sql`SELECT 17 * 3;`,
      hint: 'SELECT 17 * 3 AS answer;',
      solution: sql`SELECT 17 * 3 AS answer;`,
      tests: `await expectSolution();`
    }
  ],
  quiz: [
    { q: 'What does <code>SELECT name, city FROM customers;</code> return?', options: ['Every column of customers', 'Two columns, name and city, for every customer', 'Only the first customer', 'An error'], answer: 1, explain: 'SELECT lists the columns; FROM names the table. You get those two columns for every row.' },
    { q: 'Why avoid <code>SELECT *</code> in an app?', options: ['It is a syntax error', 'It reads every column, which can be slow and fragile when tables change', 'It deletes data', 'It only works in SQLite'], answer: 1, explain: 'Listing columns is clearer, sends less data, and does not change when the table gets new columns.' },
    { q: 'What is wrong with <code>SELECT title, price, FROM books;</code>?', options: ['Nothing', 'The comma before FROM', 'FROM must come first', 'price is a keyword'], answer: 1, explain: 'There must be no comma after the last column.' },
    { q: 'What does <code>SELECT title price FROM books;</code> do?', options: ['An error', 'Shows title and price', 'Shows only title, with the column renamed to price', 'Shows only price'], answer: 2, explain: 'Without the comma, "price" is read as a new name (an alias) for title. A sneaky bug!' },
    { q: 'Does a SELECT change the data in the table?', options: ['Yes, it removes the rows it reads', 'Yes, it sorts the table', 'No, it only reads', 'Only with *'], answer: 2, explain: 'SELECT only reads. INSERT, UPDATE and DELETE change data.' }
  ],
  project: {
    id: 'sel-catalogue',
    title: 'Project: The shop catalogue',
    instructions: `<p>The shop is printing a catalogue. Write one query that returns, for every book: <code>title</code>, <code>genre</code>, <code>pages</code>, <code>published</code> and <code>price</code>, in that order.</p>
      <p>Then, below it, a second query for the stock check: <code>id</code>, <code>title</code> and <code>stock</code>. The checks look at the stock query (your last one).</p>`,
    starter: sql`-- the catalogue

-- the stock check
`,
    hint: 'Two SELECTs, each ending with a semicolon. Use the column names exactly as they are in the books table.',
    solution: sql`-- the catalogue
SELECT title, genre, pages, published, price FROM books;
-- the stock check
SELECT id, title, stock FROM books;`,
    tests: `await expectSolution();
test('The catalogue comes first, with 5 columns', () => assert(results.length === 2 && results[0].columns.join(',').toLowerCase() === 'title,genre,pages,published,price', 'The first query should return title, genre, pages, published, price.'));`,
    stretch: ['Add a third query: every author\'s name and the year they were born.']
  }
});
