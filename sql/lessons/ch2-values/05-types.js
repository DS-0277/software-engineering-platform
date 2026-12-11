window.LESSONS.push({
  id: 'types',
  title: 'Types and CAST',
  summary: 'The main SQL data types, how to see a value\'s type, converting with CAST, and how SQLite\'s relaxed typing differs from PostgreSQL\'s strict typing.',
  db: 'bookshop',
  sections: [
    {
      heading: 'The everyday types',
      html: `
        <p>Every column has a <b>type</b> that says what kind of value it holds. These cover almost everything you will need:</p>
        <table class="tbl">
          <tr><th>Type</th><th>Holds</th><th>Example</th></tr>
          <tr><td><code>INTEGER</code> / <code>BIGINT</code></td><td>whole numbers</td><td><code>42</code></td></tr>
          <tr><td><code>NUMERIC(p, s)</code></td><td>exact decimals (money)</td><td><code>12.50</code></td></tr>
          <tr><td><code>REAL</code> / <code>DOUBLE PRECISION</code></td><td>approximate decimals (measurements)</td><td><code>3.14159</code></td></tr>
          <tr><td><code>TEXT</code> / <code>VARCHAR(n)</code></td><td>text</td><td><code>'Emma'</code></td></tr>
          <tr><td><code>BOOLEAN</code></td><td>true or false</td><td><code>TRUE</code></td></tr>
          <tr><td><code>DATE</code> / <code>TIMESTAMP</code></td><td>dates and moments</td><td><code>'2024-03-01'</code></td></tr>
        </table>`,
      examples: []
    },
    {
      heading: 'What type is this value?',
      html: `
        <p class="only-sqlite"><span class="engine-tag sqlite">SQLite</span> <code>typeof(x)</code> tells you how a value is stored: <code>integer</code>, <code>real</code>, <code>text</code>, <code>blob</code> or <code>null</code>.</p>
        <p class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> <code>pg_typeof(x)</code> tells you a value's type, such as <code>integer</code>, <code>numeric</code>, <code>text</code> or <code>date</code>.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT typeof(42), typeof(4.2), typeof('42'), typeof(NULL), typeof(price), typeof(order_date)
FROM books, orders
WHERE books.id = 1 AND orders.id = 1;`, postgres: sql`SELECT pg_typeof(42), pg_typeof(4.2), pg_typeof('42'::text), pg_typeof(price), pg_typeof(order_date)
FROM books, orders
WHERE books.id = 1 AND orders.id = 1;` } }
      ]
    },
    {
      heading: 'Converting with CAST',
      html: `
        <p><code>CAST(value AS type)</code> converts a value. It is standard SQL and works on both engines.</p>
        <ul>
          <li><code>CAST('42' AS INTEGER)</code> → 42 (text to number)</li>
          <li><code>CAST(42 AS TEXT)</code> → '42' (number to text)</li>
          <li><code>CAST(9.99 AS INTEGER)</code> → see below: the engines differ!</li>
        </ul>
        <p class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> also has a short form: <code>'42'::integer</code>. You will see it a lot in PostgreSQL code, but <code>CAST</code> is portable.</p>`,
      examples: [
        { code: sql`SELECT CAST('42' AS INTEGER) + 1 AS from_text,
       CAST(42 AS TEXT) || ' books' AS to_text,
       CAST(9.99 AS INTEGER) AS decimal_to_int;` },
        { caption: 'Numbers stored as text sort as text: "10" comes before "9". CAST fixes it.', code: sql`SELECT code FROM (
  SELECT '9' AS code UNION ALL SELECT '10' UNION ALL SELECT '100'
) AS t
ORDER BY CAST(code AS INTEGER);` }
      ],
      tip: 'Decimal to integer: SQLite <b>cuts off</b> the fraction (9.99 → 9), PostgreSQL <b>rounds</b> (9.99 → 10). If it matters, say which you want with ROUND, FLOOR or CEIL first.'
    },
    {
      heading: 'Relaxed vs strict typing',
      html: `
        <p>This is the biggest difference between the two engines you can switch between.</p>
        <div class="only-sqlite"><p><span class="engine-tag sqlite">SQLite</span> is <b>relaxed</b>. A column's type is a preference (called <i>type affinity</i>), and it will try to convert what you give it. If it can't, it usually stores the value anyway. <code>'5' + 3</code> is 8, and text that doesn't look like a number counts as 0 in arithmetic.</p>
        <p>If you want SQLite to refuse wrong types, create the table with the <code>STRICT</code> keyword (you will do this in Chapter 6).</p></div>
        <div class="only-postgres"><p><span class="engine-tag postgres">PostgreSQL</span> is <b>strict</b>. A column only accepts values of its type, and mixing types in a calculation gives an error unless PostgreSQL knows a safe conversion. That catches mistakes early, at the cost of a few more CASTs.</p></div>
        <p>Try the same query on both engines with the switch in the sidebar!</p>`,
      examples: [
        { code: sql`SELECT '5' + 3 AS mixed;`, only: 'sqlite' },
        { code: sql`SELECT 'abc' + 1 AS nonsense;`, only: 'sqlite' },
        { code: sql`SELECT '5' + 3 AS mixed;`, only: 'postgres' },
        { code: sql`SELECT 'abc' + 1 AS nonsense;`, only: 'postgres', expectError: true }
      ]
    },
    {
      heading: 'Booleans',
      html: `
        <p>A comparison like <code>stock = 0</code> is itself a value: true or false. You can select it as a column.</p>
        <p class="only-sqlite"><span class="engine-tag sqlite">SQLite</span> has no separate boolean type: true is stored as <code>1</code> and false as <code>0</code>. The words <code>TRUE</code> and <code>FALSE</code> work as names for 1 and 0.</p>
        <p class="only-postgres"><span class="engine-tag postgres">PostgreSQL</span> has a real <code>BOOLEAN</code> type, shown as <code>true</code> / <code>false</code>.</p>`,
      examples: [
        { code: sql`SELECT title, stock, stock = 0 AS sold_out
FROM books
WHERE id <= 5;` }
      ]
    }
  ],
  mistakes: [
    "Storing numbers as text, so '10' sorts before '9'. Store numbers in number columns, or CAST before sorting.",
    'Assuming CAST(9.99 AS INTEGER) gives 9 everywhere. PostgreSQL rounds to 10.',
    'Relying on SQLite\'s relaxed typing. The same query may fail on PostgreSQL (or any other database).',
    'Using REAL for money. Use NUMERIC.'
  ],
  recap: [
    'Main types: INTEGER, NUMERIC, REAL, TEXT, BOOLEAN, DATE, TIMESTAMP.',
    'typeof(x) in SQLite, pg_typeof(x) in PostgreSQL.',
    'CAST(x AS type) converts; PostgreSQL also has x::type.',
    'SQLite is relaxed (type affinity, STRICT tables optional); PostgreSQL is strict.',
    'Comparisons are booleans: 1/0 in SQLite, true/false in PostgreSQL.'
  ],
  exercises: [
    {
      id: 'type-cast-text',
      title: 'Number to text',
      instructions: `<p>For books with an id up to 5, show <code>id</code> and a <code>label</code> like <code>Pride and Prejudice (1813)</code>, by joining the title, <code>' ('</code>, the published year as text, and <code>')'</code>. Use <code>CAST</code> for the year. Sort by id.</p>`,
      starter: sql`SELECT id, title, published
FROM books
WHERE id <= 5
ORDER BY id;`,
      hint: "title || ' (' || CAST(published AS TEXT) || ')' AS label",
      solution: sql`SELECT id, title || ' (' || CAST(published AS TEXT) || ')' AS label
FROM books
WHERE id <= 5
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses CAST', () => assert(uses('CAST'), 'Convert the year with CAST.'));`
    },
    {
      id: 'type-sort-codes',
      title: 'Sort codes properly',
      instructions: `<p>This query makes a little table of shelf codes stored as <b>text</b>. Sort it in proper <b>number</b> order (2, 9, 10, 21, 100) by casting in ORDER BY.</p>`,
      starter: sql`SELECT code FROM (
  SELECT '10' AS code UNION ALL SELECT '9' UNION ALL SELECT '100'
  UNION ALL SELECT '2' UNION ALL SELECT '21'
) AS shelves
ORDER BY code;`,
      hint: 'ORDER BY CAST(code AS INTEGER)',
      solution: sql`SELECT code FROM (
  SELECT '10' AS code UNION ALL SELECT '9' UNION ALL SELECT '100'
  UNION ALL SELECT '2' UNION ALL SELECT '21'
) AS shelves
ORDER BY CAST(code AS INTEGER);`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'type-whole-price',
      title: 'Whole pounds, rounded down',
      instructions: `<p>Show <code>title</code>, <code>price</code> and <code>whole</code>: the price rounded <b>down</b> to a whole number, as an integer. It must give the same answer on both engines, so use <code>FLOOR</code> before casting. Books with id 1 to 6, sorted by id.</p>`,
      starter: sql`SELECT title, price, CAST(price AS INTEGER) AS whole
FROM books
WHERE id <= 6
ORDER BY id;`,
      hint: 'CAST(FLOOR(price) AS INTEGER) AS whole',
      solution: sql`SELECT title, price, CAST(FLOOR(price) AS INTEGER) AS whole
FROM books
WHERE id <= 6
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses FLOOR', () => assert(uses('FLOOR'), 'Round down with FLOOR first.'));`
    },
    {
      id: 'type-flag',
      title: 'True or false columns',
      instructions: `<p>Show <code>title</code>, <code>stock</code>, and a boolean column <code>low_stock</code> that is true when stock is under 5. Only Mystery books, sorted by title.</p>`,
      starter: sql`SELECT title, stock
FROM books
WHERE genre = 'Mystery'
ORDER BY title;`,
      hint: 'stock < 5 AS low_stock',
      solution: sql`SELECT title, stock, stock < 5 AS low_stock
FROM books
WHERE genre = 'Mystery'
ORDER BY title;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Which type should hold prices?', options: ['REAL', 'TEXT', 'NUMERIC(10,2)', 'INTEGER'], answer: 2, explain: 'NUMERIC is exact, so pennies never drift.' },
    { q: 'How do you convert text \'42\' to a number in standard SQL?', options: ["NUMBER('42')", "CAST('42' AS INTEGER)", "'42'.toInt()", "INT('42')"], answer: 1, explain: 'CAST(value AS type) is standard SQL.' },
    { q: "Text codes '9', '10', '100' sorted as text come out as…", options: ['9, 10, 100', '10, 100, 9', '100, 10, 9', 'An error'], answer: 1, explain: "Text sorts character by character, and '1' comes before '9'." },
    { q: 'Which engine refuses <code>\'abc\' + 1</code>?', options: ['SQLite', 'PostgreSQL', 'Both', 'Neither'], answer: 1, explain: 'PostgreSQL is strict; SQLite treats non-numeric text as 0.' },
    { q: 'In SQLite, what does <code>SELECT 3 &gt; 2</code> show?', options: ['true', '1', "'yes'", 'NULL'], answer: 1, explain: 'SQLite stores booleans as 1 and 0.' }
  ],
  project: {
    id: 'type-clean-export',
    title: 'Project: A clean export line',
    instructions: `<p>A partner shop wants one text line per in-stock <b>Science Fiction</b> book, in exactly this format:</p>
      <pre>3|Nineteen Eighty-Four|9.99|20</pre>
      <p>That is <code>id|title|price|stock</code> joined with <code>|</code>, in a single column called <code>line</code>. Only books with stock above 0, sorted by id. Use CAST for every number so it works on both engines.</p>`,
    starter: sql`SELECT id, title, price, stock
FROM books
WHERE genre = 'Science Fiction';`,
    hint: "CAST(id AS TEXT) || '|' || title || '|' || CAST(price AS TEXT) || '|' || CAST(stock AS TEXT) AS line",
    solution: sql`SELECT CAST(id AS TEXT) || '|' || title || '|' || CAST(price AS TEXT) || '|' || CAST(stock AS TEXT) AS line
FROM books
WHERE genre = 'Science Fiction' AND stock > 0
ORDER BY id;`,
    tests: `await expectSolution({ ordered: true });
test('First line is right', () => assertEqual(result.rows[0][0], '3|Nineteen Eighty-Four|9.99|20'));`,
    stretch: ["Make the price always show two decimals, e.g. 12.00 instead of 12, using printf('%.2f', price) in SQLite or to_char in PostgreSQL."]
  }
});
