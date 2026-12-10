window.LESSONS.push({
  id: 'expressions',
  title: 'Expressions and Aliases',
  summary: 'Calculated columns with arithmetic, joining text with ||, naming result columns with AS, and where an alias can be used.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Calculated columns',
      html: `
        <p>The SELECT list can hold <b>expressions</b>, not just column names. The engine works out the expression for every row and shows the answer as a new column. The table itself does not change.</p>
        <table class="tbl">
          <tr><th>Operator</th><th>Meaning</th><th>Example</th></tr>
          <tr><td><code>+ - * /</code></td><td>add, subtract, multiply, divide</td><td><code>price * 1.2</code></td></tr>
          <tr><td><code>%</code></td><td>remainder</td><td><code>pages % 100</code></td></tr>
          <tr><td><code>||</code></td><td>join text together</td><td><code>title || ' (' || genre || ')'</code></td></tr>
        </table>`,
      examples: [
        { code: sql`SELECT title, price, price * 1.2
FROM books
WHERE price IS NOT NULL;` },
        { caption: 'The value of the stock on the shelf, per book:', code: sql`SELECT title, price * stock
FROM books;` }
      ]
    },
    {
      heading: 'Naming columns with AS',
      html: `
        <p>A calculated column gets an ugly name like <code>price * 1.2</code> (SQLite) or <code>?column?</code> (PostgreSQL). Give it a proper name, an <b>alias</b>, with <code>AS</code>:</p>
        <pre>SELECT title, price * 1.2 AS price_with_tax</pre>
        <p>You can rename plain columns too. The word <code>AS</code> is optional (<code>price * 1.2 price_with_tax</code> works), but writing it makes the query much clearer, and prevents the "missing comma" bug from Lesson 1.2.</p>`,
      examples: [
        { code: sql`SELECT title AS book,
       price AS old_price,
       ROUND(price * 0.9, 2) AS sale_price
FROM books
WHERE price IS NOT NULL;` }
      ],
      tip: 'Use simple aliases: lower case, underscores, no spaces. An alias with spaces needs double quotes: <code>AS "Sale price"</code>.'
    },
    {
      heading: 'Joining text with ||',
      html: `
        <p><code>||</code> glues pieces of text together. Numbers are turned into text automatically. This is useful for labels, full names, and tidy report lines.</p>
        <p class="only-sqlite">SQLite also has <code>concat(a, b, ...)</code>, which treats NULL as empty text.</p>
        <p class="only-postgres">PostgreSQL also has <code>concat(a, b, ...)</code>, which treats NULL as empty text.</p>`,
      examples: [
        { code: sql`SELECT title || ' by author #' || author_id AS label
FROM books
WHERE author_id IS NOT NULL;` },
        { code: sql`SELECT name || ' <' || email || '>' AS mail_to
FROM customers;` }
      ],
      tip: 'If any piece is NULL, the whole <code>||</code> result is NULL (look at Diana and Lena above). Lesson 1.6 shows how to fix that with COALESCE.'
    },
    {
      heading: 'Literal values',
      html: `
        <p>An expression can be just a fixed value. Every row then gets the same value. This is handy for labels, or when you combine results later.</p>`,
      examples: [
        { code: sql`SELECT 'book' AS kind, title, 'GBP' AS currency, price
FROM books
LIMIT 4;` }
      ]
    },
    {
      heading: 'Where you can use an alias',
      html: `
        <p>Here is a surprise. This fails:</p>
        <pre>SELECT title, price * stock AS stock_value
FROM books
WHERE stock_value &gt; 100;   -- error!</pre>
        <p>The engine does not run the clauses in the order you write them. It runs <code>FROM</code>, then <code>WHERE</code>, and only then works out the SELECT list. When WHERE runs, <code>stock_value</code> does not exist yet. (Lesson 3.4 shows the full order.)</p>
        <ul>
          <li>In <b>WHERE</b>, repeat the expression: <code>WHERE price * stock &gt; 100</code>.</li>
          <li>In <b>ORDER BY</b>, the alias works, because ORDER BY runs after SELECT.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE price * stock > 100
ORDER BY stock_value DESC;` },
        { caption: 'This one fails on PostgreSQL. (SQLite is lenient and allows it, but do not rely on that: it is not standard SQL.)', code: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE stock_value > 100;`, only: 'postgres', expectError: true }
      ]
    },
    {
      heading: 'Arithmetic gotchas',
      html: `
        <ul>
          <li><b>Whole-number division</b>: <code>7 / 2</code> is <code>3</code> in SQLite and PostgreSQL, because both numbers are integers. Write <code>7.0 / 2</code> or <code>7 * 1.0 / 2</code> to get <code>3.5</code>. Chapter 2 covers this in detail.</li>
          <li><b>NULL spreads</b>: <code>NULL + 5</code> is NULL. Any arithmetic with a missing value gives a missing value.</li>
          <li><b>Rounding</b>: <code>ROUND(x, 2)</code> rounds to 2 decimal places.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT 7 / 2 AS whole, 7.0 / 2 AS exact, 7 % 2 AS remainder, NULL + 5 AS unknown;` }
      ]
    }
  ],
  mistakes: [
    'Using an alias from SELECT in WHERE. Repeat the expression instead.',
    'Forgetting that <code>5 / 2</code> is 2 with whole numbers.',
    'Writing <code>+</code> to join text. In SQL, <code>+</code> is only for numbers; text uses <code>||</code>.',
    'Aliases with spaces and no quotes: <code>AS sale price</code> fails. Use <code>sale_price</code>.'
  ],
  recap: [
    'Expressions in SELECT make calculated columns: <code>+ - * / %</code> for numbers, <code>||</code> for text.',
    '<code>AS name</code> names a result column (an alias).',
    'Aliases work in ORDER BY but not in WHERE, because WHERE runs before SELECT.',
    'Whole-number division drops the fraction; NULL in any arithmetic gives NULL.'
  ],
  exercises: [
    {
      id: 'expr-tax',
      title: 'Price with tax',
      instructions: `<p>Show each book's <code>title</code>, its <code>price</code>, and its price with 20% tax as a column named <code>with_tax</code> (that is <code>price * 1.2</code>, rounded to 2 decimal places). Leave out books with no price.</p>`,
      starter: sql`SELECT title, price
FROM books
WHERE price IS NOT NULL;`,
      hint: 'Add a third column: ROUND(price * 1.2, 2) AS with_tax',
      solution: sql`SELECT title, price, ROUND(price * 1.2, 2) AS with_tax
FROM books
WHERE price IS NOT NULL;`,
      tests: `await expectSolution();`
    },
    {
      id: 'expr-stock-value',
      title: 'Most valuable stock',
      instructions: `<p>For each book, work out <code>price * stock</code> as <code>stock_value</code>. Show <code>title</code> and <code>stock_value</code> for books whose stock value is <b>more than 100</b>, biggest first.</p>`,
      starter: sql`SELECT title, price * stock AS stock_value
FROM books;`,
      hint: 'WHERE price * stock > 100 (not the alias!), then ORDER BY stock_value DESC.',
      solution: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE price * stock > 100
ORDER BY stock_value DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'expr-label',
      title: 'Shelf labels',
      instructions: `<p>Make a shelf label for every book that has a genre, in a column called <code>label</code>, like this:</p>
        <pre>Emma [Classic]</pre>
        <p>Sort the labels alphabetically.</p>`,
      starter: sql`SELECT title
FROM books
WHERE genre IS NOT NULL;`,
      hint: "title || ' [' || genre || ']' AS label, then ORDER BY label",
      solution: sql`SELECT title || ' [' || genre || ']' AS label
FROM books
WHERE genre IS NOT NULL
ORDER BY label;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'expr-age',
      title: 'Age when published',
      instructions: `<p>The <code>authors</code> table has the year each author was <code>born</code>. Show each author's <code>name</code> and the age they would be in <b>2025</b> as <code>age_in_2025</code>. Leave out authors with no birth year, and sort youngest first.</p>`,
      starter: sql`SELECT name, born
FROM authors;`,
      hint: '2025 - born AS age_in_2025, WHERE born IS NOT NULL, ORDER BY age_in_2025',
      solution: sql`SELECT name, 2025 - born AS age_in_2025
FROM authors
WHERE born IS NOT NULL
ORDER BY age_in_2025;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does <code>SELECT price * 2 AS double_price FROM books</code> change in the table?', options: ['Doubles every price', 'Nothing: it only shows a calculated column', 'Adds a new column to the table', 'Deletes the old prices'], answer: 1, explain: 'A SELECT never changes data. The calculation only exists in the result.' },
    { q: 'How do you join text in SQL?', options: ['+', '&', '||', '.'], answer: 2, explain: '|| is the standard text-joining operator.' },
    { q: 'Why does <code>WHERE stock_value &gt; 100</code> fail when stock_value is an alias?', options: ['Aliases must be in capitals', 'WHERE runs before the SELECT list is worked out', 'Aliases only work with numbers', 'You need double quotes'], answer: 1, explain: 'The engine runs FROM, then WHERE, then SELECT. The alias does not exist yet at WHERE.' },
    { q: 'What is <code>9 / 2</code> on SQLite or PostgreSQL?', options: ['4.5', '4', '5', 'An error'], answer: 1, explain: 'Both numbers are integers, so the result is a whole number: 4.' },
    { q: 'What is <code>\'Hi \' || NULL</code>?', options: ["'Hi '", 'NULL', "'Hi NULL'", 'An error'], answer: 1, explain: 'Any operation with NULL gives NULL.' }
  ],
  project: {
    id: 'expr-invoice-lines',
    title: 'Project: Invoice lines',
    instructions: `<p>Accounts need the lines for invoice <b>order 11</b>. From <code>order_items</code>, show for each line of order 11:</p>
      <ul>
        <li><code>book_id</code></li>
        <li><code>quantity</code></li>
        <li><code>unit_price</code></li>
        <li><code>line_total</code>: quantity × unit price</li>
        <li><code>vat</code>: 20% of the line total, rounded to 2 decimals</li>
        <li><code>description</code>: text like <code>1 x book 5</code> (the quantity, <code>' x book '</code>, the book id)</li>
      </ul>
      <p>Sort by <code>book_id</code>.</p>`,
    starter: sql`SELECT book_id, quantity, unit_price
FROM order_items
WHERE order_id = 11;`,
    hint: "quantity * unit_price AS line_total, ROUND(quantity * unit_price * 0.2, 2) AS vat, quantity || ' x book ' || book_id AS description",
    solution: sql`SELECT book_id,
       quantity,
       unit_price,
       quantity * unit_price AS line_total,
       ROUND(quantity * unit_price * 0.2, 2) AS vat,
       quantity || ' x book ' || book_id AS description
FROM order_items
WHERE order_id = 11
ORDER BY book_id;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add a <code>with_vat</code> column: the line total plus the VAT.']
  }
});
