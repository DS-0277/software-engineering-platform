window.LESSONS.push({
  id: 'sets',
  title: 'Set Operations',
  summary: 'Stack results on top of each other with UNION and UNION ALL, and compare them with INTERSECT and EXCEPT.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Stacking results: UNION ALL',
      html: `
        <p>A join puts tables <b>side by side</b>. A set operation stacks two query results <b>on top of each other</b>.</p>
        <p><code>UNION ALL</code> simply puts every row of the second result under the first. The rules:</p>
        <ul>
          <li>Both queries must have the <b>same number of columns</b>.</li>
          <li>Matching columns should have compatible types (PostgreSQL is strict about this).</li>
          <li>The column names come from the <b>first</b> query.</li>
          <li>One <code>ORDER BY</code> at the very end sorts the combined result.</li>
        </ul>`,
      examples: [
        { caption: 'One contact list from two tables:', code: sql`SELECT name, 'author' AS kind FROM authors WHERE country = 'England'
UNION ALL
SELECT name, 'customer' AS kind FROM customers WHERE city = 'London'
ORDER BY name;` }
      ]
    },
    {
      heading: 'UNION removes duplicates',
      html: `
        <p><code>UNION</code> (without ALL) stacks the results <b>and removes duplicate rows</b>, like DISTINCT. That takes extra work, so use <code>UNION ALL</code> when you know there are no duplicates or you want to keep them.</p>`,
      examples: [
        { caption: 'UNION ALL: London appears several times.', code: sql`SELECT city FROM customers WHERE id <= 4
UNION ALL
SELECT city FROM customers WHERE id BETWEEN 3 AND 7;` },
        { caption: 'UNION: each city once.', code: sql`SELECT city FROM customers WHERE id <= 4
UNION
SELECT city FROM customers WHERE id BETWEEN 3 AND 7;` }
      ]
    },
    {
      heading: 'INTERSECT and EXCEPT',
      html: `
        <ul>
          <li><code>INTERSECT</code> keeps rows that are in <b>both</b> results.</li>
          <li><code>EXCEPT</code> keeps rows in the <b>first</b> result that are <b>not</b> in the second. (Oracle calls it MINUS.)</li>
        </ul>
        <p>Both remove duplicates and, unlike NOT IN, they treat two NULLs as equal, so there's no NULL trap.</p>`,
      examples: [
        { caption: 'Books ordered in the first quarter of 2024 AND in the last quarter:', code: sql`SELECT oi.book_id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_date < '2024-04-01'
INTERSECT
SELECT oi.book_id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_date >= '2024-10-01'
ORDER BY book_id;` },
        { caption: 'Books never ordered (all book ids EXCEPT ordered ones):', code: sql`SELECT id FROM books
EXCEPT
SELECT book_id FROM order_items;` }
      ]
    },
    {
      heading: 'Building rows from scratch',
      html: `
        <p>UNION ALL of single-row SELECTs is a quick way to type in a small table of values. Both engines also accept the standard <code>VALUES</code> list.</p>`,
      examples: [
        { db: 'empty', code: sql`SELECT 'Gold' AS tier, 100 AS min_spend
UNION ALL SELECT 'Silver', 50
UNION ALL SELECT 'Bronze', 0;` },
        { db: 'empty', code: { sqlite: sql`SELECT column1 AS tier, column2 AS min_spend
FROM (VALUES ('Gold', 100), ('Silver', 50), ('Bronze', 0));`, postgres: sql`SELECT *
FROM (VALUES ('Gold', 100), ('Silver', 50), ('Bronze', 0)) AS t(tier, min_spend);` } }
      ]
    }
  ],
  mistakes: [
    'Different numbers of columns on each side: an error.',
    'Mixing types in a column (text on one side, number on the other): PostgreSQL refuses.',
    'Putting ORDER BY on each part. Only one, at the very end.',
    'Using UNION when UNION ALL would do: extra work removing duplicates you don\'t have.'
  ],
  recap: [
    'UNION ALL stacks results; UNION also removes duplicates.',
    'INTERSECT keeps rows in both; EXCEPT keeps rows only in the first.',
    'Same number of columns, compatible types, names from the first query.',
    'One ORDER BY at the end.'
  ],
  exercises: [
    {
      id: 'set-all-people',
      title: 'Leeds and Japan',
      instructions: `<p>Make one list of everyone connected to <b>Leeds</b> or <b>Japan</b>: customer names with city <code>'Leeds'</code>, and author names with country <code>'Japan'</code>. One column, <code>name</code>, sorted.</p>`,
      starter: sql`SELECT name FROM customers WHERE city = 'Leeds'
ORDER BY name;`,
      hint: "... UNION ALL SELECT name FROM authors WHERE country = 'Japan' ORDER BY name",
      solution: sql`SELECT name FROM customers WHERE city = 'Leeds'
UNION ALL
SELECT name FROM authors WHERE country = 'Japan'
ORDER BY name;`,
      tests: `await expectSolution({ ordered: true });
test('Uses UNION', () => assert(uses('UNION'), 'Stack the two lists with UNION ALL.'));`
    },
    {
      id: 'set-both-years',
      title: 'Customers in both halves',
      instructions: `<p>Using <code>INTERSECT</code>, show the <code>customer_id</code>s that ordered in the <b>first half of 2024</b> (before July) <b>and</b> in the <b>second half of 2024</b>. Sort by customer_id.</p>`,
      starter: sql`SELECT customer_id FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2024-07-01'
ORDER BY customer_id;`,
      hint: "... INTERSECT SELECT customer_id FROM orders WHERE order_date >= '2024-07-01' AND order_date < '2025-01-01'",
      solution: sql`SELECT customer_id FROM orders WHERE order_date >= '2024-01-01' AND order_date < '2024-07-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= '2024-07-01' AND order_date < '2025-01-01'
ORDER BY customer_id;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'set-except',
      title: 'Not sold lately',
      instructions: `<p>Using <code>EXCEPT</code>, show the <code>id</code> of every book that was <b>not ordered in the second half of 2024</b>: all book ids, except those in an order line whose order date is on or after <code>'2024-07-01'</code>. Sort by id.</p>`,
      starter: sql`SELECT id FROM books
ORDER BY id;`,
      hint: "SELECT id FROM books EXCEPT SELECT oi.book_id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_date >= '2024-07-01' ORDER BY id",
      solution: sql`SELECT id FROM books
EXCEPT
SELECT oi.book_id FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_date >= '2024-07-01'
ORDER BY id;`,
      tests: `await expectSolution({ ordered: true });
test('Uses EXCEPT', () => assert(uses('EXCEPT'), 'Use EXCEPT.'));`
    }
  ],
  quiz: [
    { q: 'What is the difference between UNION and UNION ALL?', options: ['None', 'UNION removes duplicates', 'UNION ALL removes duplicates', 'UNION sorts the result'], answer: 1, explain: 'UNION = UNION ALL + DISTINCT.' },
    { q: 'Which keeps rows in the first result but not the second?', options: ['INTERSECT', 'EXCEPT', 'UNION', 'MINUS ALL'], answer: 1, explain: 'EXCEPT (MINUS in Oracle).' },
    { q: 'Where do the column names of a UNION come from?', options: ['The last query', 'The first query', 'Both, joined', 'You must alias every part'], answer: 1, explain: 'The first query names the columns.' },
    { q: 'Can the two sides have different numbers of columns?', options: ['Yes', 'No', 'Only with UNION ALL', 'Only on SQLite'], answer: 1, explain: 'They must match.' }
  ],
  project: {
    id: 'set-activity-feed',
    title: 'Project: Activity feed',
    instructions: `<p>Build a single activity feed for <b>customer 1</b>. Each row is one event with three columns:</p>
      <ul>
        <li><code>happened</code>: the date</li>
        <li><code>event</code>: <code>'joined'</code>, <code>'ordered'</code> or <code>'shipped'</code></li>
        <li><code>detail</code>: for joined, the customer's name; for ordered and shipped, the text <code>'order 4'</code> etc.</li>
      </ul>
      <p>Joined comes from customers.joined; ordered from orders.order_date; shipped from orders.shipped_date (only when not NULL). Newest first; if two events share a date, sort by event.</p>`,
    starter: sql`SELECT joined AS happened, 'joined' AS event, name AS detail
FROM customers WHERE id = 1;`,
    hint: "Three SELECTs with UNION ALL. 'order ' || CAST(id AS TEXT) AS detail. ORDER BY happened DESC, event",
    solution: sql`SELECT joined AS happened, 'joined' AS event, name AS detail
FROM customers WHERE id = 1
UNION ALL
SELECT order_date, 'ordered', 'order ' || CAST(id AS TEXT)
FROM orders WHERE customer_id = 1
UNION ALL
SELECT shipped_date, 'shipped', 'order ' || CAST(id AS TEXT)
FROM orders WHERE customer_id = 1 AND shipped_date IS NOT NULL
ORDER BY happened DESC, event;`,
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add the order total to the detail text.']
  }
});
