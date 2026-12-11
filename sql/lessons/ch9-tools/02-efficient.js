window.LESSONS.push({
  id: 'efficient',
  title: 'Writing Efficient SQL',
  summary: 'Habits that keep queries fast as data grows: filter early, keep indexed columns bare, pick EXISTS, IN or JOIN on purpose, and ask only for what you need.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Filter early',
      html: `
        <p>The less data flows through a query, the faster it is. Throw rows away as early as you can:</p>
        <ul>
          <li>filter rows in <b>WHERE</b>, not in HAVING. HAVING runs <b>after</b> grouping, so every row gets grouped first and thrown away later</li>
          <li>keep HAVING for conditions on aggregates like <code>COUNT(*) &gt; 2</code></li>
        </ul>
        <p>Both queries below give the same answer; the first groups every book, the second only the two genres it needs.</p>`,
      examples: [
        { code: sql`-- slower: group everything, then drop most groups
SELECT genre, COUNT(*) AS books
FROM books
GROUP BY genre
HAVING genre IN ('Fantasy', 'Mystery');

-- faster: drop rows first, then group what is left
SELECT genre, COUNT(*) AS books
FROM books
WHERE genre IN ('Fantasy', 'Mystery')
GROUP BY genre;` }
      ]
    },
    {
      heading: 'Keep indexed columns bare',
      html: `
        <p>An index on <code>order_date</code> is sorted by order_date. Wrap the column in a function and the database can't use that order any more, because it would have to work out the function for every row first:</p>
        <pre>WHERE strftime('%Y', order_date) = '2024'      -- can't use the index
WHERE order_date >= '2024-01-01'
  AND order_date &lt;  '2025-01-01'               -- can use the index</pre>
        <p>The same goes for maths: write <code>price &gt; 20 / 1.2</code> rather than <code>price * 1.2 &gt; 20</code>. Move the work to the <b>other side</b> of the comparison.</p>`,
      examples: [
        { code: { sqlite: sql`CREATE INDEX idx_orders_date ON orders (order_date);

EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE strftime('%Y-%m', order_date) = '2024-03';

EXPLAIN QUERY PLAN
SELECT id FROM orders WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01';`, postgres: sql`CREATE INDEX idx_orders_date ON orders (order_date);
SET enable_seqscan = off;

EXPLAIN
SELECT id FROM orders WHERE to_char(order_date, 'YYYY-MM') = '2024-03';

EXPLAIN
SELECT id FROM orders WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01';` } }
      ]
    },
    {
      heading: 'EXISTS, IN or JOIN?',
      html: `
        <p>"Customers who bought something" can be written three ways:</p>
        <ul>
          <li><b>JOIN</b> gives one row per <b>order</b>, so you need DISTINCT to undo the duplicates: extra work</li>
          <li><b>IN</b> builds the list of customer ids, then checks each customer against it</li>
          <li><b>EXISTS</b> stops at the <b>first</b> matching order for each customer</li>
        </ul>
        <p>Modern planners often turn IN and EXISTS into the same plan, so pick the one that reads best. But don't JOIN and then DISTINCT when you only want to <b>check</b> for a match: that is a common, avoidable slowdown. (And remember NOT IN's NULL trap from Chapter 5: prefer NOT EXISTS.)</p>`,
      examples: [
        { code: sql`-- JOIN + DISTINCT: builds every (customer, order) pair, then removes duplicates
SELECT DISTINCT c.name FROM customers c JOIN orders o ON o.customer_id = c.id;

-- EXISTS: one check per customer, stops at the first order
SELECT c.name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);` }
      ]
    },
    {
      heading: 'Ask only for what you need',
      html: `
        <ul>
          <li><b>Avoid SELECT *</b> in real code: name the columns. Less data moves, the query doesn't break when someone adds a column, and an index can sometimes answer the whole query on its own (a "covering" index).</li>
          <li><b>UNION ALL</b> instead of UNION when duplicates can't happen or don't matter: UNION has to sort or hash everything to remove them.</li>
          <li><b>LIMIT</b> when you only want a preview.</li>
          <li><b>COUNT(*)</b> to count rows, not <code>SELECT *</code> and counting in your app.</li>
        </ul>`,
      examples: [
        { code: { sqlite: sql`CREATE INDEX idx_books_genre_title ON books (genre, title);

-- the index holds genre and title, so the table is never read
EXPLAIN QUERY PLAN
SELECT title FROM books WHERE genre = 'Fantasy';`, postgres: sql`CREATE INDEX idx_books_genre_title ON books (genre, title);
SET enable_seqscan = off;
VACUUM books;   -- lets PostgreSQL trust its index for index-only scans

-- the index holds genre and title, so the table is never read
EXPLAIN
SELECT title FROM books WHERE genre = 'Fantasy';` } }
      ]
    },
    {
      heading: 'Measure, don\'t guess',
      html: `
        <p>Speed rules of thumb are a start, but the plan is the truth. When a query feels slow: run EXPLAIN, look for full scans of big tables, add or fix an index, and check the plan again. PostgreSQL's <code>EXPLAIN ANALYZE</code> actually runs the query and shows real times next to the estimates.</p>`,
      examples: [
        { only: 'postgres', code: sql`EXPLAIN ANALYZE
SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.name;` }
      ]
    }
  ],
  mistakes: [
    'Filtering ordinary columns in HAVING instead of WHERE.',
    'Wrapping an indexed column in a function or calculation inside WHERE.',
    'JOIN + DISTINCT when EXISTS would just check for a match.',
    'SELECT * everywhere, and UNION where UNION ALL would do.'
  ],
  recap: [
    'Filter rows in WHERE; HAVING is for aggregates.',
    'Keep the indexed column bare: compare it to a range or an expression on the other side.',
    'Use EXISTS / IN to check for matches; JOIN when you need the other table\'s columns.',
    'Name your columns, use UNION ALL and LIMIT when you can, and check plans with EXPLAIN.'
  ],
  exercises: [
    {
      id: 'eff-range',
      title: 'Bare dates',
      instructions: `<p>This query finds the orders from <b>March 2024</b>, but it wraps order_date in a function, so an index on order_date can't help. Rewrite it with a <b>date range</b> on the bare column. Same columns, same order.</p>`,
      starter: { sqlite: sql`SELECT id, customer_id, order_date
FROM orders
WHERE strftime('%Y-%m', order_date) = '2024-03'
ORDER BY order_date, id;`, postgres: sql`SELECT id, customer_id, order_date
FROM orders
WHERE to_char(order_date, 'YYYY-MM') = '2024-03'
ORDER BY order_date, id;` },
      hint: "WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01'",
      solution: sql`SELECT id, customer_id, order_date
FROM orders
WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01'
ORDER BY order_date, id;`,
      tests: `await expectSolution({ ordered: true });
test('No function around order_date', () => assert(!uses(/(strftime|to_char|date_part|extract|substr|date)\\s*\\(/i), 'Compare the bare order_date column to a range.'));`
    },
    {
      id: 'eff-where',
      title: 'WHERE, not HAVING',
      instructions: `<p>This report filters genres in HAVING, after grouping every book. Move the genre filter to <b>WHERE</b> so rows are dropped first. Keep the <code>HAVING</code> only if it tests an aggregate (here it doesn't need one at all).</p>`,
      starter: sql`SELECT genre, COUNT(*) AS books, ROUND(AVG(price), 2) AS avg_price
FROM books
GROUP BY genre
HAVING genre IN ('Science Fiction', 'Fantasy', 'Classic')
ORDER BY genre;`,
      hint: "WHERE genre IN (...) goes between FROM and GROUP BY.",
      solution: sql`SELECT genre, COUNT(*) AS books, ROUND(AVG(price), 2) AS avg_price
FROM books
WHERE genre IN ('Science Fiction', 'Fantasy', 'Classic')
GROUP BY genre
ORDER BY genre;`,
      tests: `await expectSolution({ ordered: true });
test('Filters in WHERE', () => assert(uses('WHERE') && !uses('HAVING'), 'Filter the genres in WHERE and drop the HAVING.'));`
    },
    {
      id: 'eff-exists',
      title: 'Check, don\'t join',
      instructions: `<p>This query lists books that have been ordered at least once, using JOIN and then DISTINCT to remove the duplicates. Rewrite it with <b>EXISTS</b> (no DISTINCT). Show <code>title</code>, sorted by title.</p>`,
      starter: sql`SELECT DISTINCT b.title
FROM books b
JOIN order_items oi ON oi.book_id = b.id
ORDER BY b.title;`,
      hint: 'WHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = b.id)',
      solution: sql`SELECT b.title
FROM books b
WHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.book_id = b.id)
ORDER BY b.title;`,
      tests: `await expectSolution({ ordered: true });
test('Uses EXISTS without DISTINCT', () => assert(uses('EXISTS') && !uses('DISTINCT'), 'Use EXISTS and drop DISTINCT.'));`
    }
  ],
  quiz: [
    { q: 'Why is WHERE better than HAVING for genre = \'Fantasy\'?', options: ['HAVING is not allowed there', 'WHERE drops rows before grouping, so less work', 'WHERE sorts the rows', 'There is no difference at all'], answer: 1, explain: 'HAVING runs after every row has been grouped.' },
    { q: "Which WHERE can use an index on order_date?", options: ["strftime('%Y', order_date) = '2024'", "order_date >= '2024-01-01' AND order_date < '2025-01-01'", "order_date || '' = '2024-01-01'", "UPPER(order_date) = '2024'"], answer: 1, explain: 'The column must stay bare.' },
    { q: 'You only need to know whether a customer has any order. Best choice?', options: ['JOIN + DISTINCT', 'EXISTS', 'CROSS JOIN', 'UNION'], answer: 1, explain: 'EXISTS stops at the first match.' },
    { q: 'When is UNION ALL faster than UNION?', options: ['Never', 'Always, because it skips removing duplicates', 'Only in SQLite', 'Only with ORDER BY'], answer: 1, explain: 'UNION must find and remove duplicates.' },
    { q: 'What does PostgreSQL\'s EXPLAIN ANALYZE add?', options: ['It rewrites the query', 'It runs the query and shows real times', 'It creates indexes', 'It vacuums the table'], answer: 1, explain: 'EXPLAIN alone only estimates.' }
  ],
  project: {
    id: 'eff-rewrite',
    title: 'Project: Speed up a slow report',
    instructions: `<p>A colleague wrote this report of <b>2024 revenue per customer from delivered orders</b>, for customers with more than <b>40</b> of revenue. It gives the right answer but breaks four efficiency habits. Rewrite it so that:</p>
      <ul>
        <li>there is no <code>SELECT *</code></li>
        <li>order_date is compared as a bare column (a range for 2024)</li>
        <li>the delivered-only filter is in WHERE, not HAVING</li>
        <li>HAVING is used only for the revenue condition</li>
      </ul>
      <p>Keep the same columns and order: <code>name</code>, <code>revenue</code>, highest revenue first.</p>`,
    starter: { sqlite: sql`SELECT name, revenue FROM (
  SELECT *
  FROM (
    SELECT c.name, o.status, SUM(oi.quantity * oi.unit_price) AS revenue
    FROM customers c
    JOIN orders o ON o.customer_id = c.id
    JOIN order_items oi ON oi.order_id = o.id
    WHERE strftime('%Y', o.order_date) = '2024'
    GROUP BY c.id, c.name, o.status
    HAVING o.status = 'delivered'
  ) t
) x
WHERE revenue > 40
ORDER BY revenue DESC;`, postgres: sql`SELECT name, revenue FROM (
  SELECT *
  FROM (
    SELECT c.name, o.status, SUM(oi.quantity * oi.unit_price) AS revenue
    FROM customers c
    JOIN orders o ON o.customer_id = c.id
    JOIN order_items oi ON oi.order_id = o.id
    WHERE to_char(o.order_date, 'YYYY') = '2024'
    GROUP BY c.id, c.name, o.status
    HAVING o.status = 'delivered'
  ) t
) x
WHERE revenue > 40
ORDER BY revenue DESC;` },
    hint: "One query: WHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01' AND o.status = 'delivered' ... GROUP BY c.id, c.name HAVING SUM(...) > 40",
    solution: sql`SELECT c.name, SUM(oi.quantity * oi.unit_price) AS revenue
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.order_date >= '2024-01-01' AND o.order_date < '2025-01-01'
  AND o.status = 'delivered'
GROUP BY c.id, c.name
HAVING SUM(oi.quantity * oi.unit_price) > 40
ORDER BY revenue DESC;`,
    tests: `await expectSolution({ ordered: true });
test('No SELECT *', () => assert(!uses(/select\\s+\\*/i), 'Name the columns instead of SELECT *.'));
test('Bare order_date', () => assert(!uses(/(strftime|to_char|date_part|extract|substr)\\s*\\(/i), 'Compare order_date to a range.'));
test('Status filtered in WHERE', () => assert(!uses(/having[^;]*status/i), 'Filter the status in WHERE.'));
test('HAVING checks the revenue', () => assert(uses(/having\\s+sum\\s*\\(/i), 'Use HAVING SUM(...) > 40 for the revenue condition.'));`,
    stretch: ['Add an index that would help this report on a big table, and check the plan.']
  }
});
