window.LESSONS.push({
  id: 'lag-lead',
  title: 'LAG, LEAD and Friends',
  summary: 'Compare each row with the one before or after it: LAG, LEAD, FIRST_VALUE and LAST_VALUE, for changes, gaps and month-over-month growth.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Looking at the previous row',
      html: `
        <p><code>LAG(col) OVER (ORDER BY …)</code> gives the value of <code>col</code> from the <b>previous</b> row. <code>LEAD(col)</code> gives the <b>next</b> row's. The first row has no previous one, so LAG gives NULL there.</p>
        <p>With them you can compare each row with its neighbour: "how many days since the last order?"</p>`,
      examples: [
        { code: sql`SELECT id, order_date,
       LAG(order_date) OVER (ORDER BY order_date, id) AS previous_order,
       LEAD(order_date) OVER (ORDER BY order_date, id) AS next_order
FROM orders
WHERE order_date < '2024-04-01'
ORDER BY order_date, id;` }
      ]
    },
    {
      heading: 'Changes between rows',
      html: `
        <p>Subtract the previous value to get the change. LAG takes two optional extras: how many rows back (default 1) and a value to use instead of NULL.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT id, customer_id, order_date,
       CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)) AS INTEGER) AS days_since_last
FROM orders
WHERE customer_id IN (1, 3)
ORDER BY customer_id, order_date;`, postgres: sql`SELECT id, customer_id, order_date,
       order_date - LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS days_since_last
FROM orders
WHERE customer_id IN (1, 3)
ORDER BY customer_id, order_date;` } }
      ]
    },
    {
      heading: 'Month-over-month change',
      html: `
        <p>The classic report: revenue per month, the month before, and the change in percent.</p>`,
      examples: [
        { code: { sqlite: sql`WITH monthly AS (
  SELECT strftime('%Y-%m', o.order_date) AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY strftime('%Y-%m', o.order_date)
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS last_month,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS change_pct
FROM monthly
ORDER BY month;`, postgres: sql`WITH monthly AS (
  SELECT to_char(o.order_date, 'YYYY-MM') AS month, SUM(oi.quantity * oi.unit_price) AS revenue
  FROM orders o JOIN order_items oi ON oi.order_id = o.id
  GROUP BY to_char(o.order_date, 'YYYY-MM')
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS last_month,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS change_pct
FROM monthly
ORDER BY month;` } }
      ]
    },
    {
      heading: 'FIRST_VALUE and LAST_VALUE',
      html: `
        <p><code>FIRST_VALUE(col)</code> gives the first value in the window: "each customer's first order date on every row". <code>LAST_VALUE</code> is trickier: with the default frame (which ends at the current row) the "last" value is just the current row. Give it the full frame:</p>
        <pre>LAST_VALUE(col) OVER (PARTITION BY … ORDER BY …
  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)</pre>`,
      examples: [
        { code: sql`SELECT customer_id, id, order_date,
       FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) AS first_order,
       LAST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date
                                    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS latest_order
FROM orders
WHERE customer_id IN (1, 6)
ORDER BY customer_id, order_date;` }
      ]
    }
  ],
  mistakes: [
    'Forgetting ORDER BY inside OVER: "previous" means nothing without an order.',
    'Forgetting PARTITION BY, so the first order of customer 3 is compared with the last order of customer 2.',
    'LAST_VALUE with the default frame: it just returns the current row.',
    'Dividing by LAG(...) without thinking about the NULL (and 0) on the first row.'
  ],
  recap: [
    'LAG(col) = previous row\'s value; LEAD(col) = next row\'s.',
    'LAG(col, n, default) looks n rows back and replaces NULL with default.',
    'Use PARTITION BY so neighbours stay within the same group.',
    'FIRST_VALUE is easy; LAST_VALUE needs a frame to UNBOUNDED FOLLOWING.'
  ],
  exercises: [
    {
      id: 'lag-price-step',
      title: 'Price steps',
      instructions: `<p>List the <b>Science Fiction</b> books from cheapest to dearest (then by title) with <code>title</code>, <code>price</code> and <code>cheaper_one</code>: the price of the book just before it in that order.</p>`,
      starter: sql`SELECT title, price
FROM books
WHERE genre = 'Science Fiction'
ORDER BY price, title;`,
      hint: 'LAG(price) OVER (ORDER BY price, title) AS cheaper_one',
      solution: sql`SELECT title, price, LAG(price) OVER (ORDER BY price, title) AS cheaper_one
FROM books
WHERE genre = 'Science Fiction'
ORDER BY price, title;`,
      tests: `await expectSolution({ ordered: true });
test('Uses LAG', () => assert(uses('LAG'), 'Use LAG.'));`
    },
    {
      id: 'lag-next-order',
      title: 'What came next?',
      instructions: `<p>For customer <b>1</b>'s orders, show <code>id</code>, <code>order_date</code> and <code>next_order</code> (the date of their following order, NULL for the last). Sort by order_date.</p>`,
      starter: sql`SELECT id, order_date
FROM orders
WHERE customer_id = 1
ORDER BY order_date;`,
      hint: 'LEAD(order_date) OVER (ORDER BY order_date) AS next_order',
      solution: sql`SELECT id, order_date, LEAD(order_date) OVER (ORDER BY order_date) AS next_order
FROM orders
WHERE customer_id = 1
ORDER BY order_date;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'lag-streaming-gaps',
      title: 'First and latest song',
      db: 'streaming',
      instructions: `<p>For user <b>1</b> (nova), show every play in <b>January 2025</b>: <code>played_at</code>, <code>song_id</code>, and <code>first_song</code>: the song_id of their <b>first</b> play that month (the same on every row). Sort by played_at.</p>`,
      starter: sql`SELECT played_at, song_id
FROM plays
WHERE user_id = 1 AND played_at >= '2025-01-01' AND played_at < '2025-02-01'
ORDER BY played_at;`,
      hint: 'FIRST_VALUE(song_id) OVER (ORDER BY played_at) AS first_song',
      solution: sql`SELECT played_at, song_id, FIRST_VALUE(song_id) OVER (ORDER BY played_at) AS first_song
FROM plays
WHERE user_id = 1 AND played_at >= '2025-01-01' AND played_at < '2025-02-01'
ORDER BY played_at;`,
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'What does LAG(x) give on the first row?', options: ['0', 'The first value', 'NULL (unless you give a default)', 'An error'], answer: 2, explain: 'There is no previous row.' },
    { q: 'LEAD(price) means…', options: ['The highest price', 'The next row\'s price', 'The previous row\'s price', 'The first price'], answer: 1, explain: 'LEAD looks ahead, LAG looks back.' },
    { q: 'Why does LAST_VALUE often return the current row\'s value?', options: ['It is broken', 'The default frame ends at the current row', 'It needs GROUP BY', 'It only works on dates'], answer: 1, explain: 'Use ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.' },
    { q: 'To compare each customer\'s orders only with their own earlier orders, add…', options: ['GROUP BY customer_id', 'PARTITION BY customer_id inside OVER', 'WHERE customer_id = customer_id', 'DISTINCT'], answer: 1, explain: 'Each partition has its own neighbours.' }
  ],
  project: {
    id: 'lag-churn',
    title: 'Project: Listening streaks',
    db: 'streaming',
    instructions: `<p>For each user, look at the <b>days</b> they played something and find the longest gap between two listening days.</p>
      <ol>
        <li>CTE <code>days</code>: distinct (user_id, day) pairs, where day is the date part of played_at</li>
        <li>CTE <code>gaps</code>: each row with <code>gap</code> = days since that user's previous listening day (use LAG)</li>
        <li>Final: <code>username</code> and <code>longest_gap</code> (the MAX gap), for users with at least one gap. Longest first, then username.</li>
      </ol>`,
    starter: sql`SELECT user_id, played_at
FROM plays
ORDER BY user_id, played_at
LIMIT 20;`,
    hint: { sqlite: "days: SELECT DISTINCT user_id, date(played_at) AS day FROM plays; gaps: CAST(julianday(day) - julianday(LAG(day) OVER (PARTITION BY user_id ORDER BY day)) AS INTEGER) AS gap", postgres: 'days: SELECT DISTINCT user_id, CAST(played_at AS DATE) AS day FROM plays; gaps: day - LAG(day) OVER (PARTITION BY user_id ORDER BY day) AS gap' },
    solution: {
      sqlite: sql`WITH days AS (
  SELECT DISTINCT user_id, date(played_at) AS day FROM plays
),
gaps AS (
  SELECT user_id, day,
         CAST(julianday(day) - julianday(LAG(day) OVER (PARTITION BY user_id ORDER BY day)) AS INTEGER) AS gap
  FROM days
)
SELECT u.username, MAX(g.gap) AS longest_gap
FROM gaps g JOIN users u ON u.id = g.user_id
WHERE g.gap IS NOT NULL
GROUP BY u.id, u.username
ORDER BY longest_gap DESC, u.username;`,
      postgres: sql`WITH days AS (
  SELECT DISTINCT user_id, CAST(played_at AS DATE) AS day FROM plays
),
gaps AS (
  SELECT user_id, day,
         day - LAG(day) OVER (PARTITION BY user_id ORDER BY day) AS gap
  FROM days
)
SELECT u.username, MAX(g.gap) AS longest_gap
FROM gaps g JOIN users u ON u.id = g.user_id
WHERE g.gap IS NOT NULL
GROUP BY u.id, u.username
ORDER BY longest_gap DESC, u.username;`
    },
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Show the dates where each user\'s longest gap started and ended.']
  }
});
