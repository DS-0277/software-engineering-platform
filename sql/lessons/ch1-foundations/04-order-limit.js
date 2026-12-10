window.LESSONS.push({
  id: 'order-limit',
  title: 'Sorting and Limiting',
  summary: 'ORDER BY with ASC and DESC, sorting by several columns, LIMIT and OFFSET for top-N lists and pages, and DISTINCT.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Rows have no order until you ask',
      html: `
        <p>A table is a <b>set</b> of rows, not a list. Without instructions, the engine returns rows in whatever order is quickest for it. Today that may look like id order; tomorrow, after an update or on another engine, it may not.</p>
        <p>If the order matters, and it usually does, say so with <code>ORDER BY</code>. It is the only way to guarantee an order.</p>`
    },
    {
      heading: 'ORDER BY',
      html: `
        <p><code>ORDER BY column</code> sorts the result. It goes after WHERE.</p>
        <ul>
          <li><code>ASC</code> (ascending: A to Z, small to big, old to new) is the default.</li>
          <li><code>DESC</code> (descending) reverses it.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT title, price
FROM books
ORDER BY price;` },
        { code: sql`SELECT title, price
FROM books
WHERE price IS NOT NULL
ORDER BY price DESC;` },
        { caption: 'Text sorts alphabetically, dates by time:', code: sql`SELECT name, joined FROM customers ORDER BY joined DESC;` }
      ]
    },
    {
      heading: 'Sorting by several columns',
      html: `
        <p>List several columns, separated by commas. The engine sorts by the first; only when two rows tie on it does it look at the second, and so on. Each column gets its own ASC or DESC.</p>`,
      examples: [
        { caption: 'By genre A to Z, then the most expensive first inside each genre:', code: sql`SELECT genre, title, price
FROM books
WHERE genre IS NOT NULL
ORDER BY genre, price DESC;` }
      ],
      tip: 'When ties are possible and the order matters (for example in a report or a page of results), add a last "tie-breaker" column that is unique, like <code>id</code>. Then the order is always the same.'
    },
    {
      heading: 'Where do NULLs go?',
      html: `
        <p>Missing values (NULL, Lesson 1.6) have to go somewhere when you sort. Engines disagree:</p>
        <table class="tbl">
          <tr><th></th><th>ASC</th><th>DESC</th></tr>
          <tr><td>SQLite</td><td>NULLs first</td><td>NULLs last</td></tr>
          <tr><td>PostgreSQL</td><td>NULLs last</td><td>NULLs first</td></tr>
        </table>
        <p>To be clear on every engine, say what you want with <code>NULLS FIRST</code> or <code>NULLS LAST</code>. Both SQLite and PostgreSQL understand it.</p>`,
      examples: [
        { code: sql`SELECT name, born
FROM authors
ORDER BY born NULLS LAST;` }
      ]
    },
    {
      heading: 'LIMIT: the top N',
      html: `
        <p><code>LIMIT n</code> keeps only the first <i>n</i> rows of the result. Together with ORDER BY it answers "top N" questions: the 3 most expensive books, the 5 newest customers.</p>
        <p>LIMIT is applied <b>last</b>, after sorting. LIMIT without ORDER BY gives you "some" rows, not the first ones in any meaningful sense.</p>`,
      examples: [
        { code: sql`SELECT title, price
FROM books
WHERE price IS NOT NULL
ORDER BY price DESC
LIMIT 3;`, expectRows: 3 }
      ],
      tip: 'Standard SQL also has <code>FETCH FIRST 3 ROWS ONLY</code>, which PostgreSQL supports. SQL Server uses <code>SELECT TOP 3</code>. LIMIT works on SQLite, PostgreSQL and MySQL.'
    },
    {
      heading: 'OFFSET: pages of results',
      html: `
        <p><code>OFFSET k</code> skips the first <i>k</i> rows. Websites use LIMIT and OFFSET for pages: with 5 results per page, page 1 is <code>LIMIT 5 OFFSET 0</code>, page 2 is <code>LIMIT 5 OFFSET 5</code>, page 3 is <code>LIMIT 5 OFFSET 10</code>.</p>
        <p>Under the hood the engine still has to produce and throw away the skipped rows, so very deep pages (OFFSET 100000) get slow. Big sites use "keyset paging" instead: <code>WHERE id &gt; last_seen_id ORDER BY id LIMIT 5</code>.</p>`,
      examples: [
        { caption: 'Page 2, five books per page, in title order:', code: sql`SELECT title
FROM books
ORDER BY title
LIMIT 5 OFFSET 5;` }
      ]
    },
    {
      heading: 'DISTINCT: no duplicates',
      html: `
        <p><code>SELECT DISTINCT</code> removes duplicate rows from the result. With one column you get each value once; with several columns, each <b>combination</b> once.</p>`,
      examples: [
        { code: sql`SELECT DISTINCT genre FROM books ORDER BY genre;` },
        { caption: 'Each (customer, status) pair once:', code: sql`SELECT DISTINCT customer_id, status
FROM orders
ORDER BY customer_id, status;` }
      ],
      tip: 'DISTINCT has to compare rows, which costs time on big results. If you find yourself adding DISTINCT to "fix" duplicates, check whether the query itself is wrong (this happens a lot with joins in Chapter 4).'
    }
  ],
  mistakes: [
    'Relying on the "natural" order of rows. Without ORDER BY, there is no guaranteed order.',
    'Writing LIMIT before ORDER BY. The order of clauses is fixed: SELECT, FROM, WHERE, ORDER BY, LIMIT, OFFSET.',
    'Thinking DESC applies to every column in <code>ORDER BY a, b DESC</code>. It applies only to <code>b</code>; <code>a</code> is still ascending.',
    'Using LIMIT without ORDER BY to get "the top 3". You get 3 rows, but not necessarily the top ones.',
    'Forgetting a tie-breaker, so pages of results show the same row twice or skip one.'
  ],
  recap: [
    'Only ORDER BY guarantees an order. ASC is the default, DESC reverses.',
    'Several sort columns: the next one only breaks ties in the one before.',
    'NULLS FIRST / NULLS LAST makes NULL placement clear on every engine.',
    'LIMIT n keeps the first n rows after sorting; OFFSET k skips k rows.',
    'SELECT DISTINCT removes duplicate rows.'
  ],
  exercises: [
    {
      id: 'ord-pages',
      title: 'Longest books first',
      instructions: `<p>Show the <code>title</code> and <code>pages</code> of every book that has a page count, longest first.</p>`,
      starter: sql`SELECT title, pages
FROM books
WHERE pages IS NOT NULL;`,
      hint: 'Add ORDER BY pages DESC at the end.',
      solution: sql`SELECT title, pages
FROM books
WHERE pages IS NOT NULL
ORDER BY pages DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ord-top3',
      title: 'The three newest customers',
      instructions: `<p>Show the <code>name</code> and <code>joined</code> date of the <b>3 customers who joined most recently</b>, newest first.</p>`,
      starter: sql`SELECT name, joined
FROM customers;`,
      hint: 'ORDER BY joined DESC, then LIMIT 3.',
      solution: sql`SELECT name, joined
FROM customers
ORDER BY joined DESC
LIMIT 3;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ord-two-keys',
      title: 'By author, then by year',
      instructions: `<p>Show <code>author_id</code>, <code>published</code> and <code>title</code> for books that have an author, sorted by <code>author_id</code> (smallest first) and, for the same author, <b>newest book first</b>.</p>`,
      starter: sql`SELECT author_id, published, title
FROM books
WHERE author_id IS NOT NULL
ORDER BY author_id;`,
      hint: 'ORDER BY author_id, published DESC',
      solution: sql`SELECT author_id, published, title
FROM books
WHERE author_id IS NOT NULL
ORDER BY author_id, published DESC;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ord-page3',
      title: 'Page three',
      instructions: `<p>The website shows books in <b>title order</b>, <b>4 per page</b>. Show the <code>title</code>s on <b>page 3</b>.</p>`,
      starter: sql`SELECT title
FROM books
ORDER BY title
LIMIT 4;`,
      hint: 'Page 3 skips the first two pages: OFFSET 8.',
      solution: sql`SELECT title
FROM books
ORDER BY title
LIMIT 4 OFFSET 8;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'ord-distinct-cities',
      title: 'Where are our customers?',
      instructions: `<p>List each <code>city</code> that customers live in <b>once</b>, in alphabetical order. Leave out customers with no city (<code>WHERE city IS NOT NULL</code>).</p>`,
      starter: sql`SELECT city
FROM customers
WHERE city IS NOT NULL;`,
      hint: 'SELECT DISTINCT city ... ORDER BY city',
      solution: sql`SELECT DISTINCT city
FROM customers
WHERE city IS NOT NULL
ORDER BY city;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Without ORDER BY, in what order do rows come back?', options: ['Always by id', 'Alphabetical', 'Any order the engine likes', 'Newest first'], answer: 2, explain: 'Only ORDER BY guarantees an order.' },
    { q: 'In <code>ORDER BY genre, price DESC</code>, how is genre sorted?', options: ['Descending', 'Ascending', 'Not sorted', 'Randomly'], answer: 1, explain: 'DESC only applies to the column right before it. genre uses the default, ASC.' },
    { q: 'Which query gets the 5 cheapest books?', options: ['SELECT * FROM books LIMIT 5', 'SELECT * FROM books ORDER BY price LIMIT 5', 'SELECT * FROM books ORDER BY price DESC LIMIT 5', 'SELECT TOP 5 FROM books'], answer: 1, explain: 'Sort by price ascending, then keep 5.' },
    { q: 'With 10 rows per page, what OFFSET shows page 4?', options: ['4', '30', '40', '10'], answer: 1, explain: 'Skip pages 1 to 3: 3 × 10 = 30 rows.' },
    { q: 'What does <code>SELECT DISTINCT city, status</code> remove?', options: ['Duplicate cities', 'Duplicate statuses', 'Rows where the (city, status) pair repeats', 'NULLs'], answer: 2, explain: 'DISTINCT works on whole rows: each combination appears once.' },
    { q: 'Where do NULLs go with <code>ORDER BY born</code> on SQLite?', options: ['First', 'Last', 'They are removed', 'It is an error'], answer: 0, explain: 'SQLite puts NULLs first when ascending; PostgreSQL puts them last. Use NULLS FIRST/LAST to be sure.' }
  ],
  project: {
    id: 'ord-bestseller-page',
    title: 'Project: The "Shop the classics" page',
    instructions: `<p>The website has a page of affordable books from before 1960. Write the query for it:</p>
      <ul>
        <li>books <b>published before 1960</b> that cost <b>under 10</b></li>
        <li>columns: <code>title</code>, <code>published</code>, <code>price</code></li>
        <li>cheapest first; for the same price, <b>oldest first</b>; then by <code>title</code> as a final tie-breaker</li>
        <li>only the first <b>5</b> rows (the first page)</li>
      </ul>`,
    starter: sql`SELECT title, published, price
FROM books;`,
    hint: 'WHERE published < 1960 AND price < 10, then ORDER BY price, published, title, then LIMIT 5.',
    solution: sql`SELECT title, published, price
FROM books
WHERE published < 1960 AND price < 10
ORDER BY price, published, title
LIMIT 5;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Write the query for page 2 of the same list.']
  }
});
