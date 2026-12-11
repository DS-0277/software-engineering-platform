window.LESSONS.push({
  id: 'readable',
  title: 'Readable SQL',
  summary: 'Write SQL other people (and future you) can read: layout, naming, comments, CTEs instead of deep nesting, and the anti-patterns to avoid.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Same query, two ways',
      html: `
        <p>The database doesn't care how your SQL looks. People do. Both of these give the same answer; which one would you rather fix at 5 pm on a Friday?</p>`,
      examples: [
        { code: sql`select c.name,sum(oi.quantity*oi.unit_price) from customers c,orders o,order_items oi where o.customer_id=c.id and oi.order_id=o.id and o.status<>'cancelled' group by 1 order by 2 desc limit 3;` },
        { code: sql`-- Top 3 customers by money spent (cancelled orders don't count)
SELECT
    c.name,
    SUM(oi.quantity * oi.unit_price) AS total_spent
FROM customers AS c
JOIN orders AS o       ON o.customer_id = c.id
JOIN order_items AS oi ON oi.order_id = o.id
WHERE o.status <> 'cancelled'
GROUP BY c.id, c.name
ORDER BY total_spent DESC
LIMIT 3;` }
      ]
    },
    {
      heading: 'Layout',
      html: `
        <ul>
          <li><b>Keywords in capitals</b> (SELECT, FROM, WHERE), names in lower case.</li>
          <li><b>One clause per line</b>, and one column per line when there are several.</li>
          <li><b>Indent</b> what belongs to a clause, and line up conditions after WHERE with AND at the start of each line, so you can comment one out easily.</li>
          <li>Spaces around operators: <code>quantity * unit_price</code>, not <code>quantity*unit_price</code>.</li>
        </ul>
        <p>Whatever style you pick, use it everywhere. A team style is better than a perfect one.</p>`
    },
    {
      heading: 'Naming',
      html: `
        <ul>
          <li><b>Name every calculated column</b> with AS: <code>total_spent</code>, not <code>SUM(oi.quantity*oi.unit_price)</code>.</li>
          <li><b>Short but meaningful aliases</b>: <code>c</code> for customers is fine in a short query; <code>t1</code>, <code>t2</code>, <code>x</code> tell the reader nothing.</li>
          <li><b>snake_case</b> for tables and columns, and the same name for the same thing everywhere (<code>customer_id</code> in every table).</li>
          <li><b>Order by names</b>, not positions: <code>ORDER BY total_spent</code> survives someone adding a column; <code>ORDER BY 2</code> doesn't.</li>
        </ul>`
    },
    {
      heading: 'Comments',
      html: `
        <p><code>-- to the end of the line</code> and <code>/* … */</code> for several lines. Comment the <b>why</b>, not the what: "cancelled orders don't count as revenue (finance rule, 2024)" helps; "filter status" repeats the code.</p>`
    },
    {
      heading: 'CTEs instead of deep nesting',
      html: `
        <p>Subqueries inside subqueries read inside-out. A chain of CTEs reads top to bottom, and each step has a name that says what it is.</p>`,
      examples: [
        { code: sql`-- nested: read from the middle outwards
SELECT name, spent FROM (
  SELECT c.name, t.spent FROM customers c JOIN (
    SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.customer_id
  ) t ON t.customer_id = c.id
) x WHERE spent > 50 ORDER BY spent DESC;` },
        { code: sql`-- the same, as named steps
WITH spend_per_customer AS (
    SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders AS o
    JOIN order_items AS oi ON oi.order_id = o.id
    GROUP BY o.customer_id
)
SELECT c.name, s.spent
FROM spend_per_customer AS s
JOIN customers AS c ON c.id = s.customer_id
WHERE s.spent > 50
ORDER BY s.spent DESC;` }
      ]
    },
    {
      heading: 'Anti-patterns to avoid',
      html: `
        <ul>
          <li><b>Comma joins</b> (<code>FROM a, b WHERE a.id = b.a_id</code>): forget the WHERE and you get a cross join. Write JOIN … ON.</li>
          <li><b>SELECT *</b> in saved queries and views.</li>
          <li><b>ORDER BY 1, 2</b> and <b>GROUP BY 1</b>: positions break silently when columns move.</li>
          <li><b>NOT IN with a subquery</b> that can return NULL (use NOT EXISTS).</li>
          <li><b>Magic values</b> with no explanation: <code>WHERE status_id = 7</code>. Add a comment or join to the lookup table.</li>
          <li><b>DISTINCT to hide a bad join</b>: fix the join instead.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Leaving calculated columns unnamed.',
    'Aliases like t1, t2, x that mean nothing.',
    'Comma joins and ORDER BY positions.',
    'Nesting subqueries three deep instead of using CTEs.'
  ],
  recap: [
    'Capital keywords, one clause per line, consistent indents.',
    'Name every calculated column and use meaningful aliases.',
    'Comment the why; use CTEs for steps.',
    'Avoid comma joins, SELECT *, ORDER BY positions and DISTINCT band-aids.'
  ],
  exercises: [
    {
      id: 'read-joins',
      title: 'Proper joins',
      instructions: `<p>Rewrite this query with <b>JOIN … ON</b> instead of comma joins, give the calculated column the name <code>copies_sold</code>, and order by <b>names</b>, not positions. The result must stay the same apart from the column name.</p>`,
      starter: sql`select b.title, sum(oi.quantity)
from books b, order_items oi
where oi.book_id = b.id
group by b.id, b.title
order by 2 desc, 1;`,
      hint: 'FROM books AS b JOIN order_items AS oi ON oi.book_id = b.id … ORDER BY copies_sold DESC, b.title',
      solution: sql`SELECT
    b.title,
    SUM(oi.quantity) AS copies_sold
FROM books AS b
JOIN order_items AS oi ON oi.book_id = b.id
GROUP BY b.id, b.title
ORDER BY copies_sold DESC, b.title;`,
      tests: `await expectSolution({ ordered: true });
test('No comma joins', () => assert(uses('JOIN') && !uses(/from\\s+\\w+(\\s+(as\\s+)?\\w+)?\\s*,/i), 'Use JOIN ... ON instead of FROM a, b.'));
test('No ORDER BY positions', () => assert(!uses(/order\\s+by\\s+\\d/i), 'Order by column names, not numbers.'));`
    },
    {
      id: 'read-cte',
      title: 'Untangle the nesting',
      instructions: `<p>Rewrite this nested query as a <b>CTE</b> called <code>genre_stats</code> followed by a simple SELECT. Same columns, same rows, same order.</p>`,
      starter: sql`SELECT genre, books, avg_price FROM (
  SELECT genre, COUNT(*) AS books, ROUND(AVG(price), 2) AS avg_price
  FROM (SELECT * FROM books WHERE genre IS NOT NULL) b
  GROUP BY genre
) g
WHERE books >= 2
ORDER BY avg_price DESC;`,
      hint: 'WITH genre_stats AS (SELECT genre, COUNT(*) AS books, ... FROM books WHERE genre IS NOT NULL GROUP BY genre) SELECT ... FROM genre_stats WHERE books >= 2 ...',
      solution: sql`WITH genre_stats AS (
    SELECT
        genre,
        COUNT(*) AS books,
        ROUND(AVG(price), 2) AS avg_price
    FROM books
    WHERE genre IS NOT NULL
    GROUP BY genre
)
SELECT genre, books, avg_price
FROM genre_stats
WHERE books >= 2
ORDER BY avg_price DESC;`,
      tests: `await expectSolution({ ordered: true });
test('Uses a CTE called genre_stats', () => assert(uses(/with\\s+genre_stats\\s+as/i), 'Start with WITH genre_stats AS (...).'));
test('No subquery in FROM', () => assert(!uses(/from\\s*\\(/i), 'Replace the nested subqueries with the CTE.'));`
    }
  ],
  quiz: [
    { q: 'Why is ORDER BY total_spent better than ORDER BY 2?', options: ['It is faster', 'It still works when columns are added or moved', 'ORDER BY 2 is an error', 'It sorts descending'], answer: 1, explain: 'Positions break silently when the SELECT list changes.' },
    { q: 'What is the danger of FROM a, b WHERE …?', options: ['None', 'Forget the WHERE and you get every combination (a cross join)', 'It only works in SQLite', 'It removes NULLs'], answer: 1, explain: 'JOIN … ON keeps the join condition next to the join.' },
    { q: 'A good comment explains…', options: ['What each keyword does', 'Why the query does something', 'Who wrote it', 'Nothing; never comment SQL'], answer: 1, explain: 'The code already says what; comments say why.' },
    { q: 'Deeply nested subqueries are usually clearer as…', options: ['Triggers', 'A chain of CTEs', 'One long line', 'Temporary indexes'], answer: 1, explain: 'CTEs read top to bottom with named steps.' }
  ],
  project: {
    id: 'read-cleanup',
    title: 'Project: Clean up a legacy report',
    instructions: `<p>This old report shows, for each <b>city</b>, how many customers there and how much they spent on non-cancelled orders. It works, but it's hard to read. Rewrite it so that:</p>
      <ul>
        <li>it uses a CTE called <code>customer_spend</code> for the per-customer totals</li>
        <li>all joins are JOIN … ON (no comma joins)</li>
        <li>columns are named <code>city</code>, <code>customers</code>, <code>total_spent</code></li>
        <li>ORDER BY uses names: highest total_spent first, then city</li>
        <li>keywords are in capitals</li>
      </ul>
      <p>The rows must stay the same.</p>`,
    starter: sql`select c.city, count(*), sum(x.s)
from customers c, (select o.customer_id cid, sum(oi.quantity*oi.unit_price) s from orders o, order_items oi where oi.order_id=o.id and o.status<>'cancelled' group by o.customer_id) x
where x.cid=c.id
group by c.city
order by 3 desc, 1;`,
    hint: 'WITH customer_spend AS (SELECT o.customer_id, SUM(...) AS spent FROM orders AS o JOIN order_items AS oi ON ... WHERE ... GROUP BY o.customer_id) SELECT c.city, COUNT(*) AS customers, SUM(s.spent) AS total_spent FROM customer_spend AS s JOIN customers AS c ON ...',
    solution: sql`-- Spending per city; cancelled orders don't count
WITH customer_spend AS (
    SELECT
        o.customer_id,
        SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders AS o
    JOIN order_items AS oi ON oi.order_id = o.id
    WHERE o.status <> 'cancelled'
    GROUP BY o.customer_id
)
SELECT
    c.city,
    COUNT(*) AS customers,
    SUM(s.spent) AS total_spent
FROM customer_spend AS s
JOIN customers AS c ON c.id = s.customer_id
GROUP BY c.city
ORDER BY total_spent DESC, c.city;`,
    tests: `await expectSolution({ ordered: true });
test('A CTE called customer_spend', () => assert(uses(/with\\s+customer_spend\\s+as/i), 'Use WITH customer_spend AS (...).'));
test('No comma joins', () => assert(!uses(/from\\s+\\w+(\\s+(as\\s+)?\\w+)?\\s*,/i), 'Use JOIN ... ON.'));
test('No ORDER BY positions', () => assert(!uses(/order\\s+by\\s+\\d/i), 'Order by names.'));
test('Keywords in capitals', () => assert(!/\\b(select|from|where|group by|order by|join)\\b/.test(code.replace(/--.*$/gm, '')), 'Write SQL keywords in capitals.'));`,
    stretch: ['Add a comment that explains why cancelled orders are left out.']
  }
});
