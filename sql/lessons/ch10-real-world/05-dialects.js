window.LESSONS.push({
  id: 'dialects',
  title: 'Dialect Tour',
  summary: 'SQLite, PostgreSQL, MySQL and SQL Server side by side: limits, auto-numbering, text, dates, upserts and NULL helpers, and how to write SQL that travels.',
  db: 'bookshop',
  sections: [
    {
      heading: 'One language, four accents',
      html: `
        <p>SQL is a standard, but every database adds its own words and skips some others, like accents of one language. About 90% of what you've learned works everywhere. The rest differs in predictable places:</p>
        <table class="w-tbl small">
          <thead><tr><th>Task</th><th>SQLite</th><th>PostgreSQL</th><th>MySQL</th><th>SQL Server</th></tr></thead>
          <tbody>
            <tr><td>First 5 rows</td><td>LIMIT 5</td><td>LIMIT 5</td><td>LIMIT 5</td><td>TOP 5 / OFFSET … FETCH</td></tr>
            <tr><td>Auto-numbered id</td><td>INTEGER PRIMARY KEY</td><td>GENERATED … AS IDENTITY</td><td>AUTO_INCREMENT</td><td>IDENTITY(1,1)</td></tr>
            <tr><td>Join text</td><td>a || b</td><td>a || b</td><td>CONCAT(a, b)</td><td>a + b / CONCAT</td></tr>
            <tr><td>Replace NULL</td><td>COALESCE / IFNULL</td><td>COALESCE</td><td>COALESCE / IFNULL</td><td>COALESCE / ISNULL</td></tr>
            <tr><td>Today</td><td>date('now')</td><td>CURRENT_DATE</td><td>CURDATE()</td><td>CAST(GETDATE() AS DATE)</td></tr>
            <tr><td>Upsert</td><td>ON CONFLICT</td><td>ON CONFLICT</td><td>ON DUPLICATE KEY UPDATE</td><td>MERGE</td></tr>
            <tr><td>Quote a name</td><td>"name"</td><td>"name"</td><td>\`name\`</td><td>[name]</td></tr>
            <tr><td>True/false</td><td>1 / 0</td><td>TRUE / FALSE</td><td>1 / 0 (TINYINT)</td><td>BIT 1 / 0</td></tr>
          </tbody>
        </table>
        <p>You'll find these differences quickly with the error message and a search. The ideas (joins, grouping, windows, transactions) are the same everywhere.</p>`
    },
    {
      heading: 'The first rows',
      html: `
        <p>LIMIT is the most common way, but the official standard is <code>FETCH FIRST n ROWS ONLY</code>, which PostgreSQL, SQL Server (with OFFSET), Oracle and DB2 understand. SQLite only knows LIMIT.</p>`,
      examples: [
        { code: sql`SELECT title, price FROM books ORDER BY price DESC LIMIT 3;` },
        { only: 'postgres', code: sql`-- the SQL standard way
SELECT title, price FROM books ORDER BY price DESC
FETCH FIRST 3 ROWS ONLY;` }
      ]
    },
    {
      heading: 'Text and NULL helpers',
      html: `
        <p><code>||</code> joins text in SQLite, PostgreSQL and Oracle (and in standard SQL). <code>COALESCE</code> is standard and works everywhere; IFNULL, ISNULL and NVL are each one database's own name for it.</p>`,
      examples: [
        { code: sql`SELECT name || ' from ' || COALESCE(city, 'somewhere') AS who
FROM customers
ORDER BY id
LIMIT 4;` }
      ]
    },
    {
      heading: 'Dates are the most different',
      html: `
        <p>Date functions vary the most. SQLite stores dates as text and uses <code>date()</code>, <code>strftime()</code> and <code>julianday()</code>. PostgreSQL has real date types, <code>EXTRACT</code>, <code>date_trunc</code> and <code>INTERVAL</code>. MySQL has <code>DATE_FORMAT</code> and <code>DATE_ADD</code>; SQL Server <code>DATEPART</code> and <code>DATEADD</code>.</p>
        <p>The portable habits: store dates as <code>YYYY-MM-DD</code>, and filter with plain comparisons such as <code>order_date &gt;= '2024-03-01'</code>, which work everywhere.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT order_date,
       strftime('%Y', order_date) AS year,
       date(order_date, '+30 days') AS due
FROM orders ORDER BY id LIMIT 3;`, postgres: sql`SELECT order_date,
       EXTRACT(YEAR FROM order_date) AS year,
       order_date + INTERVAL '30 days' AS due
FROM orders ORDER BY id LIMIT 3;` } }
      ]
    },
    {
      heading: 'Writing SQL that travels',
      html: `
        <ul>
          <li>Prefer standard words: COALESCE, CASE, CAST, JOIN … ON, ||, CURRENT_DATE where you can.</li>
          <li>Use double quotes (or no quotes) for names, single quotes for text.</li>
          <li>Keep dates as ISO text or real DATE columns, and compare them plainly.</li>
          <li>Keep database-specific bits (upserts, date maths, JSON) in a few known places.</li>
        </ul>
        <p>Every lesson in this course runs on two engines, so you've been writing portable SQL all along.</p>`
    }
  ],
  mistakes: [
    'Copying TOP, ISNULL or + for text from SQL Server examples into PostgreSQL or SQLite.',
    'Backtick `quotes` from MySQL: PostgreSQL and SQL Server reject them.',
    "Double quotes around text: \"London\" is a column name in standard SQL; 'London' is text.",
    'Assuming date functions are the same everywhere.'
  ],
  recap: [
    'The core of SQL is shared; limits, ids, text, dates and upserts differ.',
    'COALESCE, CASE, CAST and || are the portable choices.',
    'Single quotes for text, double quotes for names.',
    'Plain comparisons on ISO dates work in every database.'
  ],
  exercises: [
    {
      id: 'port-coalesce',
      title: 'COALESCE, not IFNULL',
      instructions: `<p>This query uses <code>IFNULL</code>, which PostgreSQL doesn't have. Rewrite it with the standard <b>COALESCE</b> so it works on both engines.</p>`,
      starter: sql`SELECT title, IFNULL(genre, 'Unknown') AS genre
FROM books
ORDER BY title;`,
      hint: "COALESCE(genre, 'Unknown')",
      solution: sql`SELECT title, COALESCE(genre, 'Unknown') AS genre
FROM books
ORDER BY title;`,
      tests: `await expectSolution({ ordered: true });
test('No IFNULL', () => assert(!uses('IFNULL') && uses('COALESCE'), 'Use COALESCE instead of IFNULL.'));`
    },
    {
      id: 'port-top',
      title: 'From SQL Server: TOP',
      instructions: `<p>This query came from a SQL Server tutorial. Make it work here: the <b>3</b> most expensive books, <code>title</code> and <code>price</code>.</p>`,
      starter: sql`SELECT TOP 3 title, price
FROM books
ORDER BY price DESC;`,
      hint: 'Drop TOP 3 and add LIMIT 3 at the end.',
      solution: sql`SELECT title, price
FROM books
ORDER BY price DESC
LIMIT 3;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'port-quotes',
      title: 'From MySQL: backticks',
      instructions: `<p>This MySQL query quotes names with backticks and text with double quotes. Fix the quoting so it is standard SQL: no backticks, and <b>single</b> quotes for the text.</p>`,
      starter: 'SELECT `name`, `city`\nFROM `customers`\nWHERE `city` = "London"\nORDER BY `name`;',
      hint: "SELECT name, city FROM customers WHERE city = 'London' ORDER BY name;",
      solution: sql`SELECT name, city
FROM customers
WHERE city = 'London'
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });
test('No backticks', () => assert(!code.includes('\`'), 'Remove the backticks.'));
test('No double-quoted text', () => assert(!code.includes('"London"'), "Use single quotes: 'London'."));`
    }
  ],
  quiz: [
    { q: 'Which way of joining text works in SQLite and PostgreSQL?', options: ['a + b', 'a || b', 'a & b', 'JOIN(a, b)'], answer: 1, explain: '+ is SQL Server; || is standard SQL.' },
    { q: 'Which NULL helper is standard and works everywhere?', options: ['IFNULL', 'ISNULL', 'NVL', 'COALESCE'], answer: 3, explain: 'The others are each one database\'s own.' },
    { q: 'In standard SQL, "London" (double quotes) means…', options: ['The text London', 'A column or table named London', 'A comment', 'A date'], answer: 1, explain: "Text uses single quotes: 'London'." },
    { q: 'SQL Server writes "the first 5 rows" as…', options: ['LIMIT 5', 'TOP 5', 'FIRST 5', 'ROWNUM 5'], answer: 1, explain: 'Or OFFSET 0 ROWS FETCH NEXT 5 ROWS ONLY.' },
    { q: 'Which part of SQL differs most between databases?', options: ['SELECT and FROM', 'JOINs', 'Date functions', 'GROUP BY'], answer: 2, explain: 'Compare plain ISO dates to stay portable.' }
  ],
  project: {
    id: 'port-report',
    title: 'Project: Port a SQL Server report',
    instructions: `<p>A colleague sends this SQL Server report. Rewrite it in <b>portable</b> SQL that runs on both SQLite and PostgreSQL, with the same columns and rows:</p>
      <pre>SELECT TOP 5
       c.name + ' (' + ISNULL(c.city, 'unknown') + ')' AS customer,
       COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.city
ORDER BY orders DESC, c.name;</pre>`,
    starter: sql`SELECT TOP 5
       c.name + ' (' + ISNULL(c.city, 'unknown') + ')' AS customer,
       COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.city
ORDER BY orders DESC, c.name;`,
    hint: "|| to join text, COALESCE instead of ISNULL, LIMIT 5 at the end.",
    solution: sql`SELECT c.name || ' (' || COALESCE(c.city, 'unknown') || ')' AS customer,
       COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.city
ORDER BY orders DESC, c.name
LIMIT 5;`,
    tests: `await expectSolution({ ordered: true });
test('No SQL Server words', () => assert(!uses('TOP') && !uses('ISNULL'), 'Replace TOP and ISNULL.'));
test('Joins text with ||', () => assert(/\\|\\|/.test(code), 'Use || to join text.'));`,
    stretch: ['Write the same report the standard way with FETCH FIRST 5 ROWS ONLY and run it on PostgreSQL.']
  }
});
