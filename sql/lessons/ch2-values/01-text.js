window.LESSONS.push({
  id: 'text',
  title: 'Working with Text',
  summary: 'Pattern matching with LIKE, changing case, trimming, cutting out pieces, replacing, finding, and measuring text.',
  db: 'bookshop',
  sections: [
    {
      heading: 'LIKE: matching a pattern',
      html: `
        <p><code>=</code> needs an exact match. <code>LIKE</code> matches a <b>pattern</b> with two wildcards:</p>
        <table class="tbl">
          <tr><th>Wildcard</th><th>Matches</th><th>Example</th><th>Matches...</th></tr>
          <tr><td><code>%</code></td><td>any run of characters (even none)</td><td><code>'The %'</code></td><td>The ABC Murders, The Dispossessed</td></tr>
          <tr><td><code>_</code></td><td>exactly one character</td><td><code>'Emm_'</code></td><td>Emma</td></tr>
        </table>
        <ul>
          <li><code>'A%'</code>: starts with A. <code>'%s'</code>: ends with s. <code>'%war%'</code>: contains "war" anywhere.</li>
          <li><code>NOT LIKE</code> is the opposite.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT title FROM books WHERE title LIKE 'The %';` },
        { code: sql`SELECT name, email FROM customers WHERE email LIKE '%.%@%';` },
        { caption: 'Titles with exactly 4 characters:', code: sql`SELECT title FROM books WHERE title LIKE '____';` }
      ]
    },
    {
      heading: 'Upper and lower case',
      html: `
        <p>Here SQLite and PostgreSQL behave differently, so read the box for your engine.</p>
        <div class="callout only-sqlite"><span class="engine-tag sqlite">SQLite</span> <code>LIKE</code> ignores the difference between upper and lower case for the letters A to Z: <code>'the %'</code> also finds "The ABC Murders". <code>=</code> is still exact.</div>
        <div class="callout only-postgres"><span class="engine-tag postgres">PostgreSQL</span> <code>LIKE</code> is <b>case-sensitive</b>: <code>'the %'</code> does not find "The ABC Murders". Use <code>ILIKE</code> (the I is for "insensitive") to ignore case.</div>
        <p>The portable way, which works the same on every database, is to change the case of both sides first: <code>LOWER(title) LIKE 'the %'</code>.</p>`,
      examples: [
        { code: sql`SELECT title FROM books WHERE title LIKE 'the %';` },
        { caption: 'Works the same everywhere:', code: sql`SELECT title FROM books WHERE LOWER(title) LIKE '%murder%';` },
        { caption: 'PostgreSQL\'s ILIKE:', code: sql`SELECT title FROM books WHERE title ILIKE '%MURDER%';`, only: 'postgres' }
      ]
    },
    {
      heading: 'Changing text: UPPER, LOWER, TRIM, REPLACE',
      html: `
        <table class="tbl">
          <tr><th>Function</th><th>Does</th><th>Example → result</th></tr>
          <tr><td><code>UPPER(s)</code>, <code>LOWER(s)</code></td><td>change case</td><td><code>UPPER('emma')</code> → EMMA</td></tr>
          <tr><td><code>TRIM(s)</code></td><td>remove spaces at both ends</td><td><code>TRIM('  hi  ')</code> → hi</td></tr>
          <tr><td><code>LTRIM</code>, <code>RTRIM</code></td><td>only the left / right end</td><td><code>RTRIM('hi  ')</code> → hi</td></tr>
          <tr><td><code>REPLACE(s, from, to)</code></td><td>replace every match</td><td><code>REPLACE('a-b-c', '-', '/')</code> → a/b/c</td></tr>
        </table>
        <p>These are the everyday tools of <b>data cleaning</b>: real data arrives with stray spaces and mixed capitals.</p>`,
      examples: [
        { code: sql`SELECT UPPER(name) AS shouting, LOWER(email) AS quiet FROM customers LIMIT 3;` },
        { code: sql`SELECT '[' || TRIM('   Leeds  ') || ']' AS cleaned,
       REPLACE('2024/05/01', '/', '-') AS iso_date;` }
      ]
    },
    {
      heading: 'Pieces of text: SUBSTR and LENGTH',
      html: `
        <p><code>SUBSTR(s, start, length)</code> cuts out a piece. Counting starts at <b>1</b>, not 0. Leave out the length to take everything to the end. <code>LENGTH(s)</code> counts the characters.</p>`,
      examples: [
        { code: sql`SELECT title,
       SUBSTR(title, 1, 3) AS first_three,
       LENGTH(title) AS chars
FROM books
ORDER BY chars DESC
LIMIT 5;` },
        { caption: 'Year and month from a date written as text:', code: sql`SELECT order_date, SUBSTR(CAST(order_date AS TEXT), 1, 7) AS year_month FROM orders LIMIT 3;` }
      ]
    },
    {
      heading: 'Finding text inside text',
      html: `
        <p>To find <b>where</b> a piece of text appears (its position, starting at 1; 0 means "not found"):</p>
        <div class="only-sqlite"><p><span class="engine-tag sqlite">SQLite</span> <code>INSTR(text, piece)</code></p></div>
        <div class="only-postgres"><p><span class="engine-tag postgres">PostgreSQL</span> <code>STRPOS(text, piece)</code>, or the standard <code>POSITION(piece IN text)</code></p></div>
        <p>A classic use: everything before the <code>@</code> in an email address.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT email,
       INSTR(email, '@') AS at_sign,
       SUBSTR(email, 1, INSTR(email, '@') - 1) AS user_name
FROM customers
WHERE email IS NOT NULL;`, postgres: sql`SELECT email,
       STRPOS(email, '@') AS at_sign,
       SUBSTR(email, 1, STRPOS(email, '@') - 1) AS user_name
FROM customers
WHERE email IS NOT NULL;` } }
      ]
    },
    {
      heading: 'More text tools',
      html: `
        <ul>
          <li><b>Padding</b>: PostgreSQL has <code>LPAD(s, 5, '0')</code> (→ 00042). In SQLite, use <code>SUBSTR('00000' || s, -5)</code>.</li>
          <li><b>Regular expressions</b>: PostgreSQL has <code>~</code> (match) and <code>regexp_replace</code>. SQLite has <code>GLOB</code>, a case-sensitive pattern with <code>*</code> and <code>?</code>.</li>
          <li><b>Joining many values</b> into one text, like "Emma, Beloved, Foundation": that needs grouping, in Lesson 3.5.</li>
        </ul>`,
      examples: [
        { code: { sqlite: sql`SELECT title FROM books WHERE title GLOB '*[0-9]*';`, postgres: sql`SELECT title FROM books WHERE title ~ '[0-9]';` } }
      ],
      tip: 'Text functions on a column in WHERE (like <code>LOWER(title) = ...</code>) stop the engine from using a normal index on that column. Fine for small tables; on big ones, store cleaned values or use an expression index.'
    }
  ],
  mistakes: [
    'Using <code>*</code> or <code>?</code> as wildcards in LIKE. LIKE uses <code>%</code> and <code>_</code>.',
    'Forgetting the % at both ends for "contains": <code>LIKE \'war\'</code> only matches the exact text "war".',
    'Counting from 0 in SUBSTR. SQL counts characters from 1.',
    'Assuming LIKE ignores case on every database. It does on SQLite (for A to Z) but not on PostgreSQL. LOWER() on both sides works everywhere.'
  ],
  recap: [
    '<code>LIKE</code> with <code>%</code> (any characters) and <code>_</code> (one character).',
    'Case rules differ: use <code>LOWER(col) LIKE \'...\'</code> to be safe (PostgreSQL also has ILIKE).',
    '<code>UPPER, LOWER, TRIM, REPLACE</code> clean text; <code>SUBSTR</code> and <code>LENGTH</code> cut and measure it.',
    'Find a position with INSTR (SQLite) or STRPOS / POSITION (PostgreSQL).'
  ],
  exercises: [
    {
      id: 'text-starts-the',
      title: 'Titles starting with "The"',
      instructions: `<p>Show the <code>title</code> of every book that starts with <code>The </code> (with a space after it). Sort by title.</p>`,
      starter: sql`SELECT title
FROM books
ORDER BY title;`,
      hint: "WHERE title LIKE 'The %'",
      solution: sql`SELECT title
FROM books
WHERE title LIKE 'The %'
ORDER BY title;`,
      tests: `await expectSolution({ ordered: true });
test('Uses LIKE', () => assert(uses('LIKE'), 'Use LIKE with a % wildcard.'));`
    },
    {
      id: 'text-contains-of',
      title: 'Contains "of"',
      instructions: `<p>Show the <code>title</code> of every book whose title contains the word <code>of</code> surrounded by spaces (<code>' of '</code>), in any case. Use <code>LOWER</code> so it works on every engine.</p>`,
      starter: sql`SELECT title
FROM books
WHERE title LIKE 'of';`,
      hint: "WHERE LOWER(title) LIKE '% of %'",
      solution: sql`SELECT title
FROM books
WHERE LOWER(title) LIKE '% of %';`,
      tests: `await expectSolution();`
    },
    {
      id: 'text-codes',
      title: 'Short codes',
      instructions: `<p>The warehouse labels each book with a code: the <b>first 4 letters of the title in capitals</b>, a dash, and the book's id, like <code>PRID-1</code>. Show <code>id</code> and the <code>code</code> for every book, sorted by id.</p>`,
      starter: sql`SELECT id, title
FROM books
ORDER BY id;`,
      hint: "UPPER(SUBSTR(title, 1, 4)) || '-' || id AS code",
      solution: sql`SELECT id, UPPER(SUBSTR(title, 1, 4)) || '-' || id AS code
FROM books
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'text-domains',
      title: 'Email domains',
      instructions: `<p>For every customer with an email, show <code>name</code> and the <code>domain</code>: the part <b>after</b> the <code>@</code>. Sort by name.</p>
        <p class="only-sqlite">Use <code>INSTR</code> to find the @, then <code>SUBSTR</code> from the character after it.</p>
        <p class="only-postgres">Use <code>STRPOS</code> to find the @, then <code>SUBSTR</code> from the character after it.</p>`,
      starter: sql`SELECT name, email
FROM customers
WHERE email IS NOT NULL
ORDER BY name;`,
      hint: { sqlite: "SUBSTR(email, INSTR(email, '@') + 1) AS domain", postgres: "SUBSTR(email, STRPOS(email, '@') + 1) AS domain" },
      solution: {
        sqlite: sql`SELECT name, SUBSTR(email, INSTR(email, '@') + 1) AS domain
FROM customers
WHERE email IS NOT NULL
ORDER BY name;`,
        postgres: sql`SELECT name, SUBSTR(email, STRPOS(email, '@') + 1) AS domain
FROM customers
WHERE email IS NOT NULL
ORDER BY name;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'text-long-titles',
      title: 'Long titles',
      instructions: `<p>Show <code>title</code> and its length as <code>chars</code> for books whose title is <b>longer than 20 characters</b>, longest first.</p>`,
      starter: sql`SELECT title
FROM books;`,
      hint: 'LENGTH(title) AS chars, WHERE LENGTH(title) > 20, ORDER BY chars DESC',
      solution: sql`SELECT title, LENGTH(title) AS chars
FROM books
WHERE LENGTH(title) > 20
ORDER BY chars DESC;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: "Which titles does <code>LIKE 'A%'</code> match?", options: ['Exactly "A"', 'Titles starting with A', 'Titles ending with A', 'Titles containing A'], answer: 1, explain: '% stands for any characters after the A.' },
    { q: 'What does <code>_</code> match in a LIKE pattern?', options: ['Nothing', 'A space', 'Exactly one character', 'Any number of characters'], answer: 2, explain: '_ is exactly one character; % is any number.' },
    { q: 'What is <code>SUBSTR(\'Database\', 1, 4)</code>?', options: ["'Data'", "'atab'", "'base'", "'Datab'"], answer: 0, explain: 'Start at character 1 and take 4.' },
    { q: 'How do you match text ignoring case on every database?', options: ['Use = instead', "LOWER(col) LIKE 'lower case pattern'", 'Add CASE to the query', 'It is not possible'], answer: 1, explain: 'Lower-case both sides, then compare.' },
    { q: 'What does <code>TRIM(\'  hi  \')</code> return?', options: ["'  hi'", "'hi  '", "'hi'", "' hi '"], answer: 2, explain: 'TRIM removes spaces from both ends.' }
  ],
  project: {
    id: 'text-directory',
    title: 'Project: Customer directory',
    instructions: `<p>Build a tidy directory line for every customer, in one column named <code>entry</code>, like:</p>
      <pre>OKAFOR, Amara (London)</pre>
      <ul>
        <li>The <b>surname</b> (the part after the first space) in capitals, a comma and space, then the first name.</li>
        <li>Then the city in brackets. If the city is missing, show <code>(no city)</code>.</li>
      </ul>
      <p>Sort the entries alphabetically.</p>
      <p class="only-sqlite">Find the space with <code>INSTR(name, ' ')</code>.</p>
      <p class="only-postgres">Find the space with <code>STRPOS(name, ' ')</code>.</p>`,
    starter: sql`SELECT name, city
FROM customers;`,
    hint: { sqlite: "UPPER(SUBSTR(name, INSTR(name, ' ') + 1)) || ', ' || SUBSTR(name, 1, INSTR(name, ' ') - 1) || ' (' || COALESCE(city, 'no city') || ')'", postgres: "UPPER(SUBSTR(name, STRPOS(name, ' ') + 1)) || ', ' || SUBSTR(name, 1, STRPOS(name, ' ') - 1) || ' (' || COALESCE(city, 'no city') || ')'" },
    solution: {
      sqlite: sql`SELECT UPPER(SUBSTR(name, INSTR(name, ' ') + 1)) || ', ' ||
       SUBSTR(name, 1, INSTR(name, ' ') - 1) ||
       ' (' || COALESCE(city, 'no city') || ')' AS entry
FROM customers
ORDER BY entry;`,
      postgres: sql`SELECT UPPER(SUBSTR(name, STRPOS(name, ' ') + 1)) || ', ' ||
       SUBSTR(name, 1, STRPOS(name, ' ') - 1) ||
       ' (' || COALESCE(city, 'no city') || ')' AS entry
FROM customers
ORDER BY entry;`
    },
    tests: `await expectSolution({ ordered: true });
test('Amara is listed as OKAFOR, Amara (London)', () => assert(result && result.rows.some((r) => r[0] === 'OKAFOR, Amara (London)'), 'Look at the example line again.'));`,
    stretch: ['Add the email domain after the city.']
  }
});
