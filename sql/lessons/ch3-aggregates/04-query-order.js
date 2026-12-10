window.LESSONS.push({
  id: 'query-order',
  title: 'How a Query Really Runs',
  summary: 'You write SELECT first, but the database runs it almost last. Knowing the real order explains which names you can use where.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Written order vs running order',
      html: `
        <p>You <b>write</b> a query in this order:</p>
        <pre>SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT …</pre>
        <p>But the database works through it (logically) in this order:</p>
        <ol>
          <li><b>FROM</b>: which table(s)?</li>
          <li><b>WHERE</b>: keep only some rows</li>
          <li><b>GROUP BY</b>: make groups</li>
          <li><b>HAVING</b>: keep only some groups</li>
          <li><b>SELECT</b>: work out the output columns (and their aliases)</li>
          <li><b>DISTINCT</b>: remove duplicate rows</li>
          <li><b>ORDER BY</b>: sort</li>
          <li><b>LIMIT / OFFSET</b>: keep the first few</li>
        </ol>
        <p>(The engine may take shortcuts to be fast, but the answer is always as if it went in this order.)</p>`,
      examples: [
        { code: sql`SELECT genre, COUNT(*) AS books
FROM books
WHERE price < 12
GROUP BY genre
HAVING COUNT(*) >= 2
ORDER BY books DESC
LIMIT 3;` }
      ]
    },
    {
      heading: 'Why an alias fails in WHERE',
      html: `
        <p>A column alias is made in step 5 (SELECT). WHERE is step 2, so by the strict rules the alias doesn't exist yet.</p>
        <p>ORDER BY is step 7, after SELECT, so an alias always works there.</p>
        <div class="callout"><span class="engine-tag postgres">PostgreSQL</span> follows the rule and says the column doesn't exist. <span class="engine-tag sqlite">SQLite</span> is lenient and lets you use aliases in WHERE, GROUP BY and HAVING. Code that relies on that breaks on other databases, so repeat the expression instead.</div>`,
      examples: [
        { caption: 'Alias in ORDER BY: fine everywhere.', code: sql`SELECT title, price * stock AS stock_value
FROM books
ORDER BY stock_value DESC
LIMIT 3;` },
        { caption: 'Alias in WHERE: error on PostgreSQL.', code: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE stock_value > 150;`, only: 'postgres', expectError: true },
        { caption: 'Alias in WHERE: SQLite allows it, but it is not portable.', code: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE stock_value > 150;`, only: 'sqlite' },
        { caption: 'The portable way: repeat the expression.', code: sql`SELECT title, price * stock AS stock_value
FROM books
WHERE price * stock > 150;` }
      ]
    },
    {
      heading: 'Other things the order explains',
      html: `
        <ul>
          <li>Aggregates can't go in WHERE: groups don't exist yet at step 2.</li>
          <li>ORDER BY can sort by an aggregate or alias: it runs after SELECT.</li>
          <li>LIMIT comes last, so <code>ORDER BY … LIMIT 3</code> gives the top 3 of the <b>sorted</b> result.</li>
          <li>DISTINCT runs after SELECT, so it removes duplicates of the output columns, not of whole table rows.</li>
        </ul>`,
      examples: [
        { code: sql`SELECT DISTINCT genre
FROM books
WHERE stock > 10
ORDER BY genre;` }
      ]
    }
  ],
  mistakes: [
    'Using a SELECT alias in WHERE (fails on PostgreSQL and most databases).',
    'Thinking LIMIT runs before ORDER BY and gives "any 3 rows, then sorted".',
    'Putting an aggregate in WHERE.'
  ],
  recap: [
    'Running order: FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.',
    'Aliases exist from SELECT onward, so use them in ORDER BY, not in WHERE.',
    'Repeat the expression in WHERE/HAVING to be portable.'
  ],
  exercises: [
    {
      id: 'qo-fix-alias',
      title: 'Fix the portable way',
      instructions: `<p>This query uses an alias in WHERE. It works in SQLite but fails in PostgreSQL. Rewrite it so it works on <b>both</b>: show <code>title</code> and <code>discounted</code> (price × 0.8, rounded to 2 decimals) for books whose discounted price is under 8. Sort by discounted, then title.</p>`,
      starter: sql`SELECT title, ROUND(price * 0.8, 2) AS discounted
FROM books
WHERE discounted < 8
ORDER BY discounted;`,
      hint: 'WHERE ROUND(price * 0.8, 2) < 8 (or simply price * 0.8 < 8)',
      solution: sql`SELECT title, ROUND(price * 0.8, 2) AS discounted
FROM books
WHERE price * 0.8 < 8
ORDER BY discounted, title;`,
      tests: `await expectSolution({ ordered: true });
test('No alias in WHERE', () => assert(!/WHERE[^;]*\\bdiscounted\\b/i.test(code.replace(/ORDER BY[\\s\\S]*/i, '')), 'Repeat the calculation in WHERE instead of using the alias.'));`
    },
    {
      id: 'qo-top-genres',
      title: 'Top 2 genres by stock',
      instructions: `<p>Show the <b>2</b> genres with the most copies in stock: <code>genre</code> and <code>copies</code>. Leave out the NULL genre. Use an alias in ORDER BY.</p>`,
      starter: sql`SELECT genre, SUM(stock) AS copies
FROM books
GROUP BY genre
LIMIT 2;`,
      hint: 'WHERE genre IS NOT NULL ... ORDER BY copies DESC LIMIT 2',
      solution: sql`SELECT genre, SUM(stock) AS copies
FROM books
WHERE genre IS NOT NULL
GROUP BY genre
ORDER BY copies DESC
LIMIT 2;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'qo-order-steps',
      title: 'Put it all together',
      instructions: `<p>Using <code>orders</code>: leave out cancelled orders, group by customer, keep customers with <b>more than 2</b> orders, show <code>customer_id</code>, <code>orders</code> and <code>last_order</code> (their latest order date). Sort by last_order, newest first, and show only the top 3.</p>`,
      starter: sql`SELECT customer_id, COUNT(*) AS orders, MAX(order_date) AS last_order
FROM orders
GROUP BY customer_id;`,
      hint: "WHERE status <> 'cancelled' ... HAVING COUNT(*) > 2 ORDER BY last_order DESC LIMIT 3",
      solution: sql`SELECT customer_id, COUNT(*) AS orders, MAX(order_date) AS last_order
FROM orders
WHERE status <> 'cancelled'
GROUP BY customer_id
HAVING COUNT(*) > 2
ORDER BY last_order DESC
LIMIT 3;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Which runs first?', options: ['SELECT', 'WHERE', 'ORDER BY', 'HAVING'], answer: 1, explain: 'FROM, then WHERE, comes before the rest.' },
    { q: 'Why does an alias fail in WHERE on PostgreSQL?', options: ['Aliases are only for ORDER BY', 'SELECT (which makes the alias) runs after WHERE', 'WHERE cannot use expressions', 'It is a bug'], answer: 1, explain: 'The alias is created in the SELECT step, which runs later.' },
    { q: 'Which runs last?', options: ['ORDER BY', 'LIMIT', 'HAVING', 'SELECT'], answer: 1, explain: 'LIMIT keeps the first rows of the final, sorted result.' },
    { q: 'Where can you always use a SELECT alias?', options: ['WHERE', 'GROUP BY', 'ORDER BY', 'FROM'], answer: 2, explain: 'ORDER BY runs after SELECT.' },
    { q: 'Put in order: HAVING, GROUP BY, WHERE.', options: ['WHERE, GROUP BY, HAVING', 'GROUP BY, WHERE, HAVING', 'HAVING, WHERE, GROUP BY', 'WHERE, HAVING, GROUP BY'], answer: 0, explain: 'Filter rows, make groups, filter groups.' }
  ],
  project: {
    id: 'qo-pipeline',
    title: 'Project: The full pipeline',
    instructions: `<p>Write one query that uses <b>every</b> clause: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY and LIMIT.</p>
      <p>Using <code>order_items</code>: ignore lines with a unit price under 9. Per <code>book_id</code>, show <code>lines</code> (how many lines) and <code>revenue</code> (sum of quantity × unit_price). Keep books with <b>at least 2</b> lines. Sort by revenue, highest first (then book_id), and show the top 4.</p>`,
    starter: sql`SELECT book_id
FROM order_items;`,
    hint: 'WHERE unit_price >= 9 GROUP BY book_id HAVING COUNT(*) >= 2 ORDER BY revenue DESC, book_id LIMIT 4',
    solution: sql`SELECT book_id, COUNT(*) AS lines, SUM(quantity * unit_price) AS revenue
FROM order_items
WHERE unit_price >= 9
GROUP BY book_id
HAVING COUNT(*) >= 2
ORDER BY revenue DESC, book_id
LIMIT 4;`,
    tests: `await expectSolution({ ordered: true });
test('Uses every clause', () => ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'].forEach((c) => assert(uses(c), 'Use ' + c + '.')));`,
    stretch: ['Number each clause in a comment with the step it runs at.']
  }
});
