window.LESSONS.push({
  id: 'case',
  title: 'Making Choices with CASE',
  summary: 'CASE turns values into labels, buckets numbers into bands, and can be used anywhere a value can: in SELECT, ORDER BY and WHERE.',
  db: 'bookshop',
  sections: [
    {
      heading: 'IF/ELSE for SQL',
      html: `
        <p>SQL has no <code>if</code> statement inside a query. Instead it has the <code>CASE</code> <b>expression</b>, which works out to one value per row:</p>
        <pre>CASE
  WHEN condition1 THEN result1
  WHEN condition2 THEN result2
  ELSE fallback
END</pre>
        <p>The conditions are tried <b>from top to bottom</b>, and the first one that is true wins. If none is true, you get the <code>ELSE</code> value, or <code>NULL</code> if there is no <code>ELSE</code>.</p>`,
      examples: [
        { code: sql`SELECT title, stock,
       CASE
         WHEN stock = 0 THEN 'Sold out'
         WHEN stock < 5 THEN 'Low'
         ELSE 'In stock'
       END AS availability
FROM books
ORDER BY stock;` }
      ]
    },
    {
      heading: 'Order matters',
      html: `
        <p>Because the first true condition wins, put the <b>narrowest</b> condition first. Here the second query is wrong: a price of 20 is also <code>&gt; 10</code>, so it never reaches the "Premium" line.</p>`,
      examples: [
        { caption: 'Right:', code: sql`SELECT title, price,
       CASE WHEN price >= 15 THEN 'Premium'
            WHEN price >= 10 THEN 'Standard'
            ELSE 'Budget' END AS band
FROM books WHERE price IS NOT NULL ORDER BY price DESC LIMIT 6;` },
        { caption: 'Wrong (nothing is ever Premium):', code: sql`SELECT title, price,
       CASE WHEN price >= 10 THEN 'Standard'
            WHEN price >= 15 THEN 'Premium'
            ELSE 'Budget' END AS band
FROM books WHERE price IS NOT NULL ORDER BY price DESC LIMIT 6;` }
      ]
    },
    {
      heading: 'The short form: matching one value',
      html: `
        <p>When every condition is "this column equals that value", there is a shorter form:</p>
        <pre>CASE status
  WHEN 'delivered' THEN 'Done'
  WHEN 'shipped'   THEN 'On the way'
  ELSE 'Waiting'
END</pre>
        <p>The short form can't test for <code>NULL</code> (because <code>NULL = NULL</code> is not true). Use the long form with <code>WHEN x IS NULL</code> for that.</p>`,
      examples: [
        { code: sql`SELECT id, status,
       CASE status
         WHEN 'delivered' THEN 'Done'
         WHEN 'shipped' THEN 'On the way'
         WHEN 'cancelled' THEN 'Cancelled'
         ELSE 'Waiting'
       END AS customer_sees
FROM orders
WHERE id >= 22;` }
      ]
    },
    {
      heading: 'CASE in ORDER BY and WHERE',
      html: `
        <p>A CASE is just a value, so it can go anywhere a value can. A favourite trick is a <b>custom sort order</b>: put pending orders first, then shipped, then the rest.</p>`,
      examples: [
        { code: sql`SELECT id, status, order_date
FROM orders
ORDER BY CASE status
           WHEN 'pending' THEN 1
           WHEN 'shipped' THEN 2
           ELSE 3
         END,
         order_date
LIMIT 8;` }
      ],
      tip: 'All the THEN values should be the same type. PostgreSQL refuses to mix text and numbers in one CASE; SQLite allows it, but it makes the column confusing.'
    },
    {
      heading: 'Handy shortcuts: COALESCE and NULLIF',
      html: `
        <p>You met <code>COALESCE</code> in Chapter 1. It is really a short CASE: <code>COALESCE(a, b)</code> means <code>CASE WHEN a IS NOT NULL THEN a ELSE b END</code>.</p>
        <p>Its opposite is <code>NULLIF(a, b)</code>: it gives <code>NULL</code> when <code>a = b</code>, otherwise <code>a</code>. Its classic use is avoiding division by zero: <code>x / NULLIF(y, 0)</code> gives <code>NULL</code> instead of an error (or a silent NULL) when y is 0.</p>`,
      examples: [
        { code: sql`SELECT title, price, stock,
       ROUND(price / NULLIF(stock, 0), 2) AS price_per_copy_in_stock
FROM books
WHERE id IN (3, 4, 14, 15);` }
      ]
    }
  ],
  mistakes: [
    'Forgetting END. Every CASE must finish with END.',
    'Putting the wide condition first, so later WHEN lines are never reached.',
    "Using the short form to catch NULL: CASE x WHEN NULL THEN ... never matches. Write CASE WHEN x IS NULL THEN ...",
    'Leaving out ELSE and being surprised by NULLs.'
  ],
  recap: [
    'CASE WHEN ... THEN ... ELSE ... END gives one value per row.',
    'Conditions are checked top to bottom; the first true one wins.',
    'The short form CASE col WHEN value THEN ... compares with =.',
    'CASE works in SELECT, WHERE and ORDER BY (custom sort orders).',
    'COALESCE and NULLIF are handy CASE shortcuts.'
  ],
  exercises: [
    {
      id: 'case-size',
      title: 'Short or long?',
      instructions: `<p>Show each book's <code>title</code>, <code>pages</code> and a <code>size</code> column: <code>'Short'</code> under 260 pages, <code>'Medium'</code> under 400, otherwise <code>'Long'</code>. Leave out books with no page count. Sort by pages.</p>`,
      starter: sql`SELECT title, pages
FROM books
WHERE pages IS NOT NULL
ORDER BY pages;`,
      hint: "CASE WHEN pages < 260 THEN 'Short' WHEN pages < 400 THEN 'Medium' ELSE 'Long' END AS size",
      solution: sql`SELECT title, pages,
       CASE WHEN pages < 260 THEN 'Short'
            WHEN pages < 400 THEN 'Medium'
            ELSE 'Long' END AS size
FROM books
WHERE pages IS NOT NULL
ORDER BY pages, title;`,
      tests: `await expectSolution({ ordered: false });
test('Uses CASE', () => assert(uses('CASE'), 'Use a CASE expression.'));`
    },
    {
      id: 'case-era',
      title: 'Which century?',
      instructions: `<p>Show <code>title</code>, <code>published</code> and <code>era</code> for books with a published year: <code>'19th century'</code> for 1801 to 1900, <code>'20th century'</code> for 1901 to 2000, and <code>'21st century'</code> after that. Sort by published.</p>`,
      starter: sql`SELECT title, published
FROM books
WHERE published IS NOT NULL
ORDER BY published;`,
      hint: "CASE WHEN published <= 1900 THEN '19th century' WHEN published <= 2000 THEN '20th century' ELSE '21st century' END AS era",
      solution: sql`SELECT title, published,
       CASE WHEN published <= 1900 THEN '19th century'
            WHEN published <= 2000 THEN '20th century'
            ELSE '21st century' END AS era
FROM books
WHERE published IS NOT NULL
ORDER BY published;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'case-status-label',
      title: 'Friendly status',
      instructions: `<p>Using the <b>short form</b> of CASE, show <code>id</code>, <code>status</code> and <code>label</code> for orders 20 to 28: <code>'delivered'</code> → <code>'Delivered'</code>, <code>'shipped'</code> → <code>'On its way'</code>, <code>'pending'</code> → <code>'Being packed'</code>, anything else → <code>'Cancelled'</code>. Sort by id.</p>`,
      starter: sql`SELECT id, status
FROM orders
WHERE id BETWEEN 20 AND 28
ORDER BY id;`,
      hint: "CASE status WHEN 'delivered' THEN 'Delivered' WHEN ... ELSE 'Cancelled' END AS label",
      solution: sql`SELECT id, status,
       CASE status
         WHEN 'delivered' THEN 'Delivered'
         WHEN 'shipped' THEN 'On its way'
         WHEN 'pending' THEN 'Being packed'
         ELSE 'Cancelled'
       END AS label
FROM orders
WHERE id BETWEEN 20 AND 28
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'case-sort',
      title: 'Customers with a city first',
      instructions: `<p>List customer <code>name</code> and <code>city</code>, with customers who have <b>no city at the end</b>, and the rest sorted by city then name. Use a CASE in ORDER BY so it works the same on both engines.</p>`,
      starter: sql`SELECT name, city
FROM customers
ORDER BY city, name;`,
      hint: 'ORDER BY CASE WHEN city IS NULL THEN 1 ELSE 0 END, city, name',
      solution: sql`SELECT name, city
FROM customers
ORDER BY CASE WHEN city IS NULL THEN 1 ELSE 0 END, city, name;`,
      tests: `await expectSolution({ ordered: true });
test('Uses CASE', () => assert(uses('CASE'), 'Use CASE in ORDER BY.'));`
    }
  ],
  quiz: [
    { q: 'What does a CASE with no ELSE give when no WHEN matches?', options: ['0', "''", 'NULL', 'An error'], answer: 2, explain: 'Without ELSE the result is NULL.' },
    { q: 'For price 20, what does <code>CASE WHEN price &gt; 10 THEN \'A\' WHEN price &gt; 15 THEN \'B\' END</code> give?', options: ["'A'", "'B'", 'Both', 'NULL'], answer: 0, explain: 'The first true condition wins, so B is never reached.' },
    { q: 'Which word must close every CASE?', options: ['STOP', 'END', 'DONE', 'ENDCASE'], answer: 1, explain: 'CASE ... END.' },
    { q: 'What is <code>NULLIF(5, 5)</code>?', options: ['5', '0', 'NULL', 'TRUE'], answer: 2, explain: 'NULLIF gives NULL when the two values are equal.' },
    { q: 'Where can you use CASE?', options: ['Only in SELECT', 'Only in WHERE', 'Anywhere a value is allowed', 'Only with GROUP BY'], answer: 2, explain: 'It is an expression, so SELECT, WHERE, ORDER BY and more.' }
  ],
  project: {
    id: 'case-stock-dashboard',
    title: 'Project: Stock dashboard',
    instructions: `<p>The shop manager wants one list of all titled books (leave out books with no price) showing:</p>
      <ul>
        <li><code>title</code></li>
        <li><code>stock_status</code>: <code>'Reorder now'</code> if stock is 0, <code>'Reorder soon'</code> if stock is under 5, otherwise <code>'OK'</code></li>
        <li><code>price_band</code>: <code>'Premium'</code> from 15, <code>'Standard'</code> from 10, otherwise <code>'Budget'</code></li>
      </ul>
      <p>Sort so that <b>Reorder now</b> comes first, then <b>Reorder soon</b>, then <b>OK</b>; inside each group, by title.</p>`,
    starter: sql`SELECT title, stock, price
FROM books
WHERE price IS NOT NULL;`,
    hint: 'Two CASE expressions in SELECT, and a third (giving 1, 2, 3) in ORDER BY, followed by title.',
    solution: sql`SELECT title,
       CASE WHEN stock = 0 THEN 'Reorder now'
            WHEN stock < 5 THEN 'Reorder soon'
            ELSE 'OK' END AS stock_status,
       CASE WHEN price >= 15 THEN 'Premium'
            WHEN price >= 10 THEN 'Standard'
            ELSE 'Budget' END AS price_band
FROM books
WHERE price IS NOT NULL
ORDER BY CASE WHEN stock = 0 THEN 1 WHEN stock < 5 THEN 2 ELSE 3 END, title;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add a column that is TRUE only for Premium books that need reordering.']
  }
});
