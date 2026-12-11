window.LESSONS.push({
  id: 'null',
  title: 'NULL and Three-Valued Logic',
  summary: 'What NULL means, why = NULL never matches, IS NULL, TRUE/FALSE/UNKNOWN logic, COALESCE and NULLIF.',
  db: 'bookshop',
  sections: [
    {
      heading: 'NULL means "unknown"',
      html: `
        <p>Sometimes a value is missing. We do not know Diana's email. Order 26 has not shipped yet, so it has no shipped date. SQL marks a missing value with <b>NULL</b>.</p>
        <p>NULL is not zero, and not empty text. It means "<b>there is no value here; it is unknown</b>". Zero is a number you know; <code>''</code> is text you know is empty; NULL is "we don't know".</p>`,
      examples: [
        { code: sql`SELECT name, email, city FROM customers;` },
        { code: sql`SELECT id, status, shipped_date FROM orders WHERE status = 'pending';` }
      ]
    },
    {
      heading: 'Why = NULL never works',
      html: `
        <p>Try to find customers with no email:</p>
        <pre>SELECT name FROM customers WHERE email = NULL;</pre>
        <p>It returns <b>nothing</b>, without an error. Here is why: "is this unknown value equal to another unknown value?" The honest answer is "I don't know". So <code>email = NULL</code> is not true and not false: it is <b>UNKNOWN</b> (which SQL also shows as NULL). WHERE only keeps rows where the condition is <b>true</b>, so every row is dropped.</p>
        <p>The right tools are <code>IS NULL</code> and <code>IS NOT NULL</code>. They always answer true or false.</p>`,
      examples: [
        { caption: 'Returns no rows (no error!):', code: sql`SELECT name FROM customers WHERE email = NULL;`, expectRows: 0 },
        { caption: 'The right way:', code: sql`SELECT name FROM customers WHERE email IS NULL;`, expectRows: 2 },
        { code: sql`SELECT id, order_date FROM orders WHERE shipped_date IS NOT NULL ORDER BY id LIMIT 5;` }
      ]
    },
    {
      heading: 'TRUE, FALSE and UNKNOWN',
      html: `
        <p>Because of NULL, SQL logic has <b>three</b> values: TRUE, FALSE and UNKNOWN. Any comparison with NULL (<code>=, &lt;, &gt;, &lt;&gt;</code>) gives UNKNOWN. Then AND, OR and NOT follow common sense about "not knowing":</p>
        <ul>
          <li><code>FALSE AND UNKNOWN</code> is FALSE: if one side is false, it does not matter what the other is.</li>
          <li><code>TRUE OR UNKNOWN</code> is TRUE: one true side is enough.</li>
          <li><code>TRUE AND UNKNOWN</code> is UNKNOWN; <code>NOT UNKNOWN</code> is UNKNOWN.</li>
        </ul>
        <p>Try every combination in the table below.</p>`,
      examples: [
        { code: sql`SELECT NULL = NULL AS equal,
       NULL <> 1 AS not_equal,
       NULL IS NULL AS is_null,
       (1 = 1) OR (NULL = 1) AS true_or_unknown,
       (1 = 2) AND (NULL = 1) AS false_and_unknown;` }
      ]
    },
    {
      heading: 'The NOT IN and <> traps',
      html: `
        <p>Three-valued logic bites in everyday queries. Which customers do <b>not</b> live in London?</p>
        <pre>SELECT name FROM customers WHERE city &lt;&gt; 'London';</pre>
        <p>Hana has no city (NULL). <code>NULL &lt;&gt; 'London'</code> is UNKNOWN, so Hana is <b>left out</b>, even though she is not known to live in London. If you want her, say so:</p>
        <pre>WHERE city &lt;&gt; 'London' OR city IS NULL</pre>`,
      examples: [
        { code: sql`SELECT name, city FROM customers WHERE city <> 'London';` },
        { code: sql`SELECT name, city FROM customers WHERE city <> 'London' OR city IS NULL;` }
      ],
      tip: 'Whenever you write <code>&lt;&gt;</code>, <code>NOT IN</code> or <code>NOT</code>, ask: "what should happen to rows where this column is NULL?"'
    },
    {
      heading: 'COALESCE: a value instead of NULL',
      html: `
        <p><code>COALESCE(a, b, c, ...)</code> returns the <b>first value that is not NULL</b>. It is the standard way to put a default in place of a missing value.</p>`,
      examples: [
        { code: sql`SELECT name, COALESCE(email, 'no email') AS email
FROM customers;` },
        { caption: 'Fixing the || problem from Lesson 1.5:', code: sql`SELECT name || ' <' || COALESCE(email, '?') || '>' AS mail_to
FROM customers;` },
        { caption: 'Try several fallbacks in order:', code: sql`SELECT id, COALESCE(shipped_date, order_date) AS last_update
FROM orders
ORDER BY id DESC
LIMIT 4;` }
      ]
    },
    {
      heading: 'NULLIF: NULL on purpose',
      html: `
        <p><code>NULLIF(a, b)</code> returns NULL when <code>a = b</code>, and <code>a</code> otherwise. Its favourite use is to avoid dividing by zero: <code>x / NULLIF(y, 0)</code> gives NULL instead of an error (PostgreSQL) or a silent NULL (SQLite) when <code>y</code> is 0.</p>`,
      examples: [
        { code: sql`SELECT title, price, stock, ROUND(price / NULLIF(stock, 0), 2) AS price_per_copy_in_stock
FROM books
WHERE price IS NOT NULL;` }
      ]
    },
    {
      heading: 'NULL in sorting and in functions',
      html: `
        <ul>
          <li><b>Sorting</b>: NULLs go first or last depending on the engine (Lesson 1.4). Use <code>NULLS FIRST</code> or <code>NULLS LAST</code>.</li>
          <li><b>Arithmetic and ||</b>: NULL in, NULL out.</li>
          <li><b>Counting and totals</b>: <code>COUNT(col)</code>, <code>SUM</code> and <code>AVG</code> skip NULLs (Chapter 3). <code>COUNT(*)</code> counts every row.</li>
          <li><b>DISTINCT</b> treats all NULLs as one value.</li>
        </ul>
        <p>Best practice when designing tables: allow NULL only where "unknown" really makes sense. A <code>NOT NULL</code> rule (Chapter 6) stops missing values at the door.</p>`
    }
  ],
  mistakes: [
    'Writing <code>= NULL</code> or <code>&lt;&gt; NULL</code>. They are never true. Use <code>IS NULL</code> / <code>IS NOT NULL</code>.',
    'Forgetting that <code>col &lt;&gt; \'x\'</code> also drops rows where col is NULL.',
    'Treating NULL as 0 or as empty text. Use <code>COALESCE(col, 0)</code> when you really want 0.',
    'Building text with <code>||</code> from columns that may be NULL, and getting a NULL result.'
  ],
  recap: [
    'NULL means unknown or missing. It is not 0 and not empty text.',
    'Comparisons with NULL are UNKNOWN; WHERE keeps only TRUE rows.',
    'Use <code>IS NULL</code> and <code>IS NOT NULL</code>.',
    '<code>COALESCE(a, b, ...)</code> picks the first non-NULL value; <code>NULLIF(a, b)</code> turns a into NULL when it equals b.'
  ],
  exercises: [
    {
      id: 'null-no-email',
      title: 'Customers without email',
      instructions: `<p>Show the <code>name</code> and <code>city</code> of customers who have <b>no email</b>.</p>`,
      starter: sql`SELECT name, city
FROM customers
WHERE email = NULL;`,
      hint: '= NULL never matches. Use IS NULL.',
      solution: sql`SELECT name, city
FROM customers
WHERE email IS NULL;`,
      tests: `await expectSolution();
test('Uses IS NULL', () => assert(uses('IS NULL'), 'Use IS NULL.'));`
    },
    {
      id: 'null-not-shipped',
      title: 'Not shipped yet',
      instructions: `<p>Show the <code>id</code>, <code>order_date</code> and <code>status</code> of orders that have <b>no shipped date</b>, oldest first.</p>`,
      starter: sql`SELECT id, order_date, status
FROM orders;`,
      hint: 'WHERE shipped_date IS NULL ORDER BY order_date',
      solution: sql`SELECT id, order_date, status
FROM orders
WHERE shipped_date IS NULL
ORDER BY order_date;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'null-not-london',
      title: 'Outside London (or unknown)',
      instructions: `<p>Show the <code>name</code> of every customer who is <b>not known to live in London</b>: any other city, <b>or no city at all</b>. Sort by name.</p>`,
      starter: sql`SELECT name
FROM customers
WHERE city <> 'London'
ORDER BY name;`,
      hint: "Add OR city IS NULL. With ORDER BY at the end, no brackets are needed here.",
      solution: sql`SELECT name
FROM customers
WHERE city <> 'London' OR city IS NULL
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'null-coalesce',
      title: 'Fill the gaps',
      instructions: `<p>Show every author's <code>name</code> and their <code>country</code>, but show <code>'Unknown'</code> instead of NULL. Name that column <code>country</code>. Sort by name.</p>`,
      starter: sql`SELECT name, country
FROM authors
ORDER BY name;`,
      hint: "COALESCE(country, 'Unknown') AS country",
      solution: sql`SELECT name, COALESCE(country, 'Unknown') AS country
FROM authors
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does NULL mean?', options: ['Zero', 'Empty text', 'The value is unknown or missing', 'False'], answer: 2, explain: 'NULL is the absence of a value. 0 and \'\' are known values.' },
    { q: 'How many rows does <code>WHERE email = NULL</code> return?', options: ['The rows with no email', 'None', 'All rows', 'It is an error'], answer: 1, explain: 'email = NULL is UNKNOWN for every row, so WHERE keeps none.' },
    { q: 'What is <code>TRUE OR UNKNOWN</code>?', options: ['TRUE', 'FALSE', 'UNKNOWN', 'An error'], answer: 0, explain: 'One true side is enough for OR.' },
    { q: 'What is <code>FALSE AND UNKNOWN</code>?', options: ['TRUE', 'FALSE', 'UNKNOWN', 'NULL'], answer: 1, explain: 'If one side of AND is false, the result is false whatever the other side is.' },
    { q: 'What does <code>COALESCE(NULL, NULL, \'c\', \'d\')</code> return?', options: ["NULL", "'c'", "'d'", "'cd'"], answer: 1, explain: 'COALESCE returns the first value that is not NULL.' },
    { q: 'Why is <code>NULLIF(y, 0)</code> useful in <code>x / NULLIF(y, 0)</code>?', options: ['It makes y bigger', 'It avoids dividing by zero by turning 0 into NULL', 'It rounds the answer', 'It removes NULLs'], answer: 1, explain: 'Dividing by NULL gives NULL, not a division-by-zero error.' }
  ],
  project: {
    id: 'null-data-quality',
    title: 'Project: Data quality report',
    instructions: `<p>Before a marketing email goes out, the team wants every customer we <b>cannot fully contact</b>: no email <b>or</b> no city. For each, show:</p>
      <ul>
        <li><code>name</code></li>
        <li><code>email</code>, showing <code>'MISSING'</code> when there is none</li>
        <li><code>city</code>, showing <code>'MISSING'</code> when there is none</li>
      </ul>
      <p>Sort by name.</p>`,
    starter: sql`SELECT name, email, city
FROM customers
ORDER BY name;`,
    hint: "WHERE email IS NULL OR city IS NULL; in SELECT use COALESCE(email, 'MISSING') AS email and the same for city.",
    solution: sql`SELECT name,
       COALESCE(email, 'MISSING') AS email,
       COALESCE(city, 'MISSING') AS city
FROM customers
WHERE email IS NULL OR city IS NULL
ORDER BY name;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Do the same check on <code>authors</code>: who is missing a country or a birth year?']
  }
});
