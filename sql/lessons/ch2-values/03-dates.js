window.LESSONS.push({
  id: 'dates',
  title: 'Dates and Times',
  summary: 'Writing dates, today\'s date, comparing and filtering by date, pulling out the year or month, adding days, and the gap between two dates.',
  db: 'bookshop',
  sections: [
    {
      heading: 'Writing dates: ISO 8601',
      html: `
        <p>Always write dates as <code>'YYYY-MM-DD'</code> (year, month, day), and times as <code>'YYYY-MM-DD HH:MM:SS'</code>. This is the international standard <b>ISO 8601</b>. It has two big advantages:</p>
        <ul>
          <li>Every database understands it. <code>'03/04/2024'</code> could mean 3 April or 4 March depending on the country.</li>
          <li>Sorting it as text gives the right time order, because the biggest unit comes first.</li>
        </ul>
        <div class="callout only-sqlite"><span class="engine-tag sqlite">SQLite</span> has no special date type. Dates are stored as ISO text, and a set of <b>date functions</b> (<code>date</code>, <code>strftime</code>, <code>julianday</code>) understands that text.</div>
        <div class="callout only-postgres"><span class="engine-tag postgres">PostgreSQL</span> has real <code>DATE</code>, <code>TIMESTAMP</code> and <code>INTERVAL</code> types. A text value like <code>'2024-03-01'</code> is turned into a date automatically when you compare it with a date column.</div>`,
      examples: [
        { code: sql`SELECT id, order_date, shipped_date FROM orders ORDER BY order_date DESC LIMIT 5;` }
      ]
    },
    {
      heading: "Today's date",
      html: `
        <p><code>CURRENT_DATE</code> and <code>CURRENT_TIMESTAMP</code> work on both engines (and most others). Times are in UTC.</p>`,
      examples: [
        { code: sql`SELECT CURRENT_DATE AS today, CURRENT_TIMESTAMP AS now;` },
        { code: { sqlite: sql`SELECT date('now') AS today, datetime('now') AS now;`, postgres: sql`SELECT NOW() AS now, CURRENT_DATE - 1 AS yesterday;` } }
      ]
    },
    {
      heading: 'Filtering by date',
      html: `
        <p>Compare dates with the usual operators. For a whole month or year, use a <b>half-open range</b>: from the first day, up to but <b>not including</b> the first day of the next period. This works for dates <i>and</i> timestamps.</p>
        <pre>WHERE order_date &gt;= '2024-03-01' AND order_date &lt; '2024-04-01'</pre>`,
      examples: [
        { code: sql`SELECT id, order_date FROM orders
WHERE order_date >= '2024-03-01' AND order_date < '2024-04-01';` },
        { caption: 'Plays on Valentine\'s Day 2025 (timestamps):', db: 'streaming', code: sql`SELECT user_id, song_id, played_at FROM plays
WHERE played_at >= '2025-02-14' AND played_at < '2025-02-15'
ORDER BY played_at;` }
      ]
    },
    {
      heading: 'Parts of a date: year, month, day',
      html: `
        <p>Reports group by year or month all the time. Each engine has its own tool:</p>
        <table class="tbl">
          <tr><th>You want</th><th><span class="engine-tag sqlite">SQLite</span></th><th><span class="engine-tag postgres">PostgreSQL</span></th></tr>
          <tr><td>the year as a number</td><td><code>CAST(strftime('%Y', d) AS INTEGER)</code></td><td><code>EXTRACT(YEAR FROM d)</code></td></tr>
          <tr><td>the month number</td><td><code>CAST(strftime('%m', d) AS INTEGER)</code></td><td><code>EXTRACT(MONTH FROM d)</code></td></tr>
          <tr><td>text like 2024-03</td><td><code>strftime('%Y-%m', d)</code></td><td><code>to_char(d, 'YYYY-MM')</code></td></tr>
          <tr><td>day of the week</td><td><code>strftime('%w', d)</code> (0 = Sunday)</td><td><code>EXTRACT(DOW FROM d)</code> (0 = Sunday)</td></tr>
          <tr><td>first day of the month</td><td><code>date(d, 'start of month')</code></td><td><code>date_trunc('month', d)</code></td></tr>
        </table>
        <p><code>EXTRACT</code> is standard SQL, also used by MySQL, Oracle and others. <code>strftime</code> is SQLite's own.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT id, order_date,
       CAST(strftime('%Y', order_date) AS INTEGER) AS year,
       CAST(strftime('%m', order_date) AS INTEGER) AS month,
       strftime('%Y-%m', order_date) AS year_month
FROM orders
LIMIT 5;`, postgres: sql`SELECT id, order_date,
       EXTRACT(YEAR FROM order_date) AS year,
       EXTRACT(MONTH FROM order_date) AS month,
       to_char(order_date, 'YYYY-MM') AS year_month
FROM orders
LIMIT 5;` } }
      ]
    },
    {
      heading: 'Adding and subtracting time',
      html: `
        <table class="tbl">
          <tr><th>You want</th><th><span class="engine-tag sqlite">SQLite</span></th><th><span class="engine-tag postgres">PostgreSQL</span></th></tr>
          <tr><td>30 days later</td><td><code>date(d, '+30 days')</code></td><td><code>d + 30</code> or <code>d + INTERVAL '30 days'</code></td></tr>
          <tr><td>1 month earlier</td><td><code>date(d, '-1 month')</code></td><td><code>d - INTERVAL '1 month'</code></td></tr>
          <tr><td>2 hours later</td><td><code>datetime(t, '+2 hours')</code></td><td><code>t + INTERVAL '2 hours'</code></td></tr>
        </table>
        <p>Watch out at the end of a month. 31 January + 1 month has no perfect answer: PostgreSQL gives the last day of February, while SQLite rolls over into early March.</p>`,
      examples: [
        { code: { sqlite: sql`SELECT id, order_date,
       date(order_date, '+30 days') AS return_by,
       date(order_date, '+1 month') AS next_month
FROM orders
LIMIT 4;`, postgres: sql`SELECT id, order_date,
       order_date + 30 AS return_by,
       order_date + INTERVAL '1 month' AS next_month
FROM orders
LIMIT 4;` } }
      ]
    },
    {
      heading: 'The gap between two dates',
      html: `
        <div class="only-sqlite"><p><span class="engine-tag sqlite">SQLite</span> <code>julianday(d)</code> turns a date into a day number (with a fraction for the time). Subtract two of them to get the days between, then <code>CAST(... AS INTEGER)</code> for whole days.</p></div>
        <div class="only-postgres"><p><span class="engine-tag postgres">PostgreSQL</span> Subtracting two <code>DATE</code>s gives the number of days as an integer. Subtracting timestamps gives an <code>INTERVAL</code> like <code>2 days 03:00:00</code>.</p></div>`,
      examples: [
        { code: { sqlite: sql`SELECT id, order_date, shipped_date,
       CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) AS days_to_ship
FROM orders
WHERE shipped_date IS NOT NULL
LIMIT 6;`, postgres: sql`SELECT id, order_date, shipped_date,
       shipped_date - order_date AS days_to_ship
FROM orders
WHERE shipped_date IS NOT NULL
LIMIT 6;` } }
      ],
      tip: 'Time zones are a whole topic of their own. A good rule: store timestamps in UTC, and convert to the user\'s local time only when you display them. PostgreSQL\'s <code>TIMESTAMPTZ</code> type helps with this.'
    }
  ],
  mistakes: [
    "Writing dates like '1/3/2024'. Use ISO: '2024-03-01'.",
    "Using BETWEEN '2024-03-01' AND '2024-03-31' on timestamps: it misses everything after midnight on the 31st. Use >= first day AND < next period's first day.",
    "Comparing a year to a date: <code>WHERE order_date = 2024</code>. Extract the year first, or use a date range.",
    'Copying date functions between engines: strftime and julianday are SQLite; EXTRACT, to_char and INTERVAL are PostgreSQL (and standard SQL).'
  ],
  recap: [
    "Write dates as 'YYYY-MM-DD' (ISO 8601).",
    'CURRENT_DATE and CURRENT_TIMESTAMP work everywhere.',
    'Filter periods with a half-open range: >= start AND < next start.',
    'Year / month: strftime (SQLite) or EXTRACT / to_char (PostgreSQL).',
    "Add time: date(d, '+N days') (SQLite) or d + INTERVAL (PostgreSQL). Gaps: julianday difference (SQLite) or date minus date (PostgreSQL)."
  ],
  exercises: [
    {
      id: 'date-q4',
      title: 'Autumn orders',
      instructions: `<p>Show the <code>id</code> and <code>order_date</code> of every order placed in <b>October, November or December 2024</b>, oldest first. Use a half-open range.</p>`,
      starter: sql`SELECT id, order_date
FROM orders
ORDER BY order_date;`,
      hint: "WHERE order_date >= '2024-10-01' AND order_date < '2025-01-01'",
      solution: sql`SELECT id, order_date
FROM orders
WHERE order_date >= '2024-10-01' AND order_date < '2025-01-01'
ORDER BY order_date;`,
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'date-year-month',
      title: 'Year and month',
      instructions: `<p>Show each order's <code>id</code> and a <code>year_month</code> column with text like <code>2024-03</code>, for orders with an id up to 8, sorted by id.</p>
        <p class="only-sqlite">Use <code>strftime('%Y-%m', ...)</code>.</p>
        <p class="only-postgres">Use <code>to_char(..., 'YYYY-MM')</code>.</p>`,
      starter: sql`SELECT id, order_date
FROM orders
WHERE id <= 8
ORDER BY id;`,
      hint: { sqlite: "strftime('%Y-%m', order_date) AS year_month", postgres: "to_char(order_date, 'YYYY-MM') AS year_month" },
      solution: {
        sqlite: sql`SELECT id, strftime('%Y-%m', order_date) AS year_month
FROM orders
WHERE id <= 8
ORDER BY id;`,
        postgres: sql`SELECT id, to_char(order_date, 'YYYY-MM') AS year_month
FROM orders
WHERE id <= 8
ORDER BY id;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'date-joined-2024',
      title: 'Joined in 2024',
      instructions: `<p>Show the <code>name</code> and <code>joined</code> date of customers who joined in <b>2024</b>, by extracting the year from <code>joined</code> (not with a range this time). Sort by joined.</p>`,
      starter: sql`SELECT name, joined
FROM customers
ORDER BY joined;`,
      hint: { sqlite: "WHERE CAST(strftime('%Y', joined) AS INTEGER) = 2024", postgres: 'WHERE EXTRACT(YEAR FROM joined) = 2024' },
      solution: {
        sqlite: sql`SELECT name, joined
FROM customers
WHERE CAST(strftime('%Y', joined) AS INTEGER) = 2024
ORDER BY joined;`,
        postgres: sql`SELECT name, joined
FROM customers
WHERE EXTRACT(YEAR FROM joined) = 2024
ORDER BY joined;`
      },
      tests: `await expectSolution({ ordered: true });
test('Extracts the year', () => assert(uses(engine === 'postgres' ? 'EXTRACT' : 'strftime'), 'Extract the year from the date.'));`
    },
    {
      id: 'date-return-by',
      title: 'Return-by date',
      instructions: `<p>Customers may return books within <b>14 days</b> of delivery. For every order with a <code>shipped_date</code>, show <code>id</code>, <code>shipped_date</code> and <code>return_by</code> (14 days after shipping). Only orders shipped in <b>November 2024</b>, sorted by id.</p>`,
      starter: sql`SELECT id, shipped_date
FROM orders
WHERE shipped_date >= '2024-11-01' AND shipped_date < '2024-12-01'
ORDER BY id;`,
      hint: { sqlite: "date(shipped_date, '+14 days') AS return_by", postgres: 'shipped_date + 14 AS return_by' },
      solution: {
        sqlite: sql`SELECT id, shipped_date, date(shipped_date, '+14 days') AS return_by
FROM orders
WHERE shipped_date >= '2024-11-01' AND shipped_date < '2024-12-01'
ORDER BY id;`,
        postgres: sql`SELECT id, shipped_date, shipped_date + 14 AS return_by
FROM orders
WHERE shipped_date >= '2024-11-01' AND shipped_date < '2024-12-01'
ORDER BY id;`
      },
      tests: `await expectSolution({ ordered: true });`
    },
    {
      id: 'date-slow-shipping',
      title: 'Slow shipping',
      instructions: `<p>Show <code>id</code> and <code>days_to_ship</code> (whole days from <code>order_date</code> to <code>shipped_date</code>) for orders that took <b>3 days or more</b> to ship. Slowest first, then by id.</p>`,
      starter: sql`SELECT id, order_date, shipped_date
FROM orders
WHERE shipped_date IS NOT NULL;`,
      hint: { sqlite: 'CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) AS days_to_ship, and repeat the expression in WHERE', postgres: 'shipped_date - order_date AS days_to_ship, and repeat it in WHERE' },
      solution: {
        sqlite: sql`SELECT id, CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) AS days_to_ship
FROM orders
WHERE CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) >= 3
ORDER BY days_to_ship DESC, id;`,
        postgres: sql`SELECT id, shipped_date - order_date AS days_to_ship
FROM orders
WHERE shipped_date - order_date >= 3
ORDER BY days_to_ship DESC, id;`
      },
      tests: `await expectSolution({ ordered: true });`
    }
  ],
  quiz: [
    { q: 'Which way of writing 1 March 2024 should you use?', options: ["'01/03/2024'", "'2024-03-01'", "'March 1, 2024'", '20240301'], answer: 1, explain: 'ISO 8601 (YYYY-MM-DD) is understood everywhere and sorts correctly.' },
    { q: 'Which filter safely gets every moment of March 2024 in a timestamp column?', options: ["BETWEEN '2024-03-01' AND '2024-03-31'", "= '2024-03'", ">= '2024-03-01' AND < '2024-04-01'", "LIKE '2024-03'"], answer: 2, explain: 'A half-open range includes all of 31 March, up to midnight.' },
    { q: 'Which works on both SQLite and PostgreSQL?', options: ['strftime', 'EXTRACT', 'CURRENT_DATE', 'julianday'], answer: 2, explain: 'CURRENT_DATE is standard. strftime and julianday are SQLite; EXTRACT is PostgreSQL (SQLite does not have it).' },
    { q: 'In PostgreSQL, what is <code>DATE \'2024-03-10\' - DATE \'2024-03-01\'</code>?', options: ['9', "'9 days'", '10', 'An error'], answer: 0, explain: 'Subtracting two dates gives the number of days.' },
    { q: 'Why does ISO date text sort correctly?', options: ['It is stored as a number', 'The biggest unit (year) comes first', 'Databases sort dates specially', 'It does not'], answer: 1, explain: 'Year, then month, then day: alphabetical order equals time order.' }
  ],
  project: {
    id: 'date-shipping-report',
    title: 'Project: The shipping report',
    instructions: `<p>Operations want a report of every <b>delivered</b> order (status <code>'delivered'</code>) from the <b>first half of 2024</b> (January to June). For each, show:</p>
      <ul>
        <li><code>id</code></li>
        <li><code>month</code>: the month number of the order date (1 to 6)</li>
        <li><code>days_to_ship</code>: whole days from ordering to shipping</li>
        <li><code>promise</code>: the date 5 days after the order date (the delivery promise)</li>
      </ul>
      <p>Sort by order date.</p>`,
    starter: sql`SELECT id, order_date, shipped_date
FROM orders
WHERE status = 'delivered';`,
    hint: { sqlite: "CAST(strftime('%m', order_date) AS INTEGER) AS month, CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) AS days_to_ship, date(order_date, '+5 days') AS promise; range: order_date >= '2024-01-01' AND order_date < '2024-07-01'", postgres: "EXTRACT(MONTH FROM order_date) AS month, shipped_date - order_date AS days_to_ship, order_date + 5 AS promise; range: order_date >= '2024-01-01' AND order_date < '2024-07-01'" },
    solution: {
      sqlite: sql`SELECT id,
       CAST(strftime('%m', order_date) AS INTEGER) AS month,
       CAST(julianday(shipped_date) - julianday(order_date) AS INTEGER) AS days_to_ship,
       date(order_date, '+5 days') AS promise
FROM orders
WHERE status = 'delivered'
  AND order_date >= '2024-01-01' AND order_date < '2024-07-01'
ORDER BY order_date;`,
      postgres: sql`SELECT id,
       EXTRACT(MONTH FROM order_date) AS month,
       shipped_date - order_date AS days_to_ship,
       order_date + 5 AS promise
FROM orders
WHERE status = 'delivered'
  AND order_date >= '2024-01-01' AND order_date < '2024-07-01'
ORDER BY order_date;`
    },
    tests: `await expectSolution({ ordered: true });`,
    stretch: ['Add a column that says whether the promise was kept: shipped_date &lt;= promise.']
  }
});
