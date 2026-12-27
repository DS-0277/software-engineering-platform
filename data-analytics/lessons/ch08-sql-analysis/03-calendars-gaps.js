window.LESSONS.push({
  id: 'calendars-gaps',
  title: 'Calendars and missing days',
  summary: 'Date tables, days without a sale, and time zones.',
  sections: [
    {
      heading: 'What isn\'t there doesn\'t show up',
      html: `
<p><code>GROUP BY order_date</code> gives a row for each day <b>on which something was sold</b>. A day without a sale has no rows, so it doesn't appear in the result at all. Not as 0, but not at all.</p>
<p>Station Road is closed on Mondays. If you divide its sales by the number of rows, you get the average per <b>opening</b> day. If you want the average per calendar day, you need the days on which nothing happened. And a line chart draws a straight line over the gap, as if there had been sales on Monday.</p>
`
    },
    {
      heading: 'The calendar as a table',
      html: `
<p>The remedy is a table with <b>every</b> day, whether something happened or not. Many companies have one. If not, you make one with a query that calls itself:</p>
<p>Read it like this: begin with 1 June. Then add one day to the last row, again and again, as long as the day lies before 30 June.</p>
<p>After that: the calendar on the <b>left</b>, the sales on the right, with a <code>LEFT JOIN</code>. For days without a partner the sales are empty (<code>NULL</code>). <code>COALESCE(sales, 0)</code> makes a 0 of it.</p>
<p><b>Careful with the filter.</b> A condition on the right table belongs into <code>ON</code>, not into <code>WHERE</code>. <code>WHERE o.shop_id = 3</code> throws out exactly the days that you have just brought back, because there <code>shop_id</code> is empty.</p>
`,
      examples: [
        { caption: 'All days of June', noRun: true, lang: 'sql', code: `WITH RECURSIVE calendar(day) AS (
  SELECT '2026-06-01'
  UNION ALL
  SELECT DATE(day, '+1 day') FROM calendar WHERE day < '2026-06-30'
)
SELECT day FROM calendar;` }
      ]
    },
    {
      heading: 'Time zones',
      html: `
<p>Databases often store the time as <b>UTC</b>, the world time. An order at 23:40 UTC on 31 May was placed in Berlin at 1:40 on 1 June. In which month does it count?</p>
<p>There is only one rule: <b>decide once, and for everybody.</b> Usually the time of the head office counts. Then convert first, and cut off the date afterwards. If you cut first, the evening orders land on the wrong day, and the totals per month don't agree with the books.</p>
`,
      tip: 'Give your calendar the columns that you always need: year, month, weekday, week, holiday, opening day. Then you never have to work them out again.'
    }
  ],
  exercises: [
    {
      id: 'calendars-gaps-1',
      title: 'Two averages for Milo',
      instructions: `<p>Milo wants to know what Station Road (shop 3) sells per day in June 2026. Give him one row with</p>
<ol><li><code>per_opening_day</code>: sales divided by the days with at least one order</li><li><code>per_calendar_day</code>: sales divided by 30</li></ol>
<p>Both rounded to 2 decimals, only complete orders.</p>`,
      kind: 'sql',
      start: "SELECT o.order_date,\n       SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nWHERE o.shop_id = 3 AND o.status = 'complete'\n  AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30'\nGROUP BY o.order_date;",
      goals: [
      { t: 'Both averages are right', sql: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_date), 2) AS per_opening_day,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / 30, 2) AS per_calendar_day
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.shop_id = 3 AND o.status = 'complete'
  AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30';` }
    ],
      ask: [
      { q: 'Milo plans the staff for the opening days. Which number does he need?', options: [['Per opening day', 'On Mondays nobody works. The other number would be too low for every day on which the shop is open.'], ['Per calendar day', 'That one is good for comparing with the other shops, which open every day.'], ['The average of both', 'That is a number without a meaning.']], answer: 0 }
    ],
      hint: '<code>COUNT(DISTINCT o.order_date)</code> gives the days with orders.',
      solution: `SELECT ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_date), 2) AS per_opening_day,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / 30, 2) AS per_calendar_day
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
WHERE o.shop_id = 3 AND o.status = 'complete'
  AND o.order_date BETWEEN '2026-06-01' AND '2026-06-30';`
    },
    {
      id: 'calendars-gaps-2',
      title: 'Where does the condition belong?',
      instructions: `<p>You want all days of June for Mill Lane (shop 2), also those without an order. <code>FROM calendar c LEFT JOIN orders o ON o.order_date = c.day</code> is already there. Where does the shop go?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Into the ON: AND o.shop_id = 2', why: 'Then days without a partner stay, with empty cells.' },
      { text: 'Into the WHERE: WHERE o.shop_id = 2', why: 'On the missing days o.shop_id is NULL, so these rows are thrown out again.' },
      { text: 'Into the HAVING', why: 'By then the days are already grouped with the orders of all shops.' },
      { text: 'It doesn\'t matter', why: 'With an INNER JOIN it wouldn\'t. With a LEFT JOIN it decides the result.' }
    ],
      answer: 0,
      explain: 'A condition in WHERE on the right table quietly turns a LEFT JOIN into an INNER JOIN.'
    }
  ],
  quiz: [
    { q: 'Why is the Monday missing in "orders per day" of Station Road?', options: ['The query has an error', 'There are no rows for this day, so <code>GROUP BY</code> can\'t make a group', 'Mondays are filtered', 'The date is empty'], answer: 1, explain: 'What didn\'t happen leaves no row.' },
    { q: 'What does <code>COALESCE(sales, 0)</code> do?', options: ['It rounds down', 'It deletes empty rows', 'It gives 0 where <code>sales</code> is NULL', 'It adds 0'], answer: 2, explain: 'It gives the first value that isn\'t NULL.' },
    { q: 'An order from 23:50 UTC on 30 June: which month does it belong to?', options: ['Always June', 'Always July', 'It depends on the time zone that the company has decided on', 'Neither'], answer: 2, explain: 'In London (summer time) it is already 1 July, 0:50.' }
  ],
  project:
  {
    id: 'calendars-gaps-p',
    title: 'Every shop, every month, every category',
    instructions: `<p>Omar wants a table for planning: for the first half of 2026, one row per <b>shop</b> and <b>category</b> with the pieces sold, <b>also where nothing was sold</b>. In a small shop such zeros are the interesting rows.</p>
<p>Columns: <code>shop</code>, <code>category</code>, <code>pieces</code>. Only April 2026 and only complete orders. Sort by <code>shop</code>, then <code>category</code>. There must be 4 shops × 6 categories = 24 rows.</p>`,
    kind: 'sql',
    start: "SELECT s.shop, c.category\nFROM shops AS s\nCROSS JOIN (SELECT DISTINCT category FROM products) AS c\nORDER BY s.shop, c.category;",
    goals: [
    { t: '24 rows with the pieces, and 0 instead of a gap', sql: `WITH sold AS (
  SELECT o.shop_id, p.category, SUM(l.quantity) AS pieces
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-04-01' AND '2026-04-30'
  GROUP BY o.shop_id, p.category
)
SELECT s.shop, c.category, COALESCE(d.pieces, 0) AS pieces
FROM shops AS s
CROSS JOIN (SELECT DISTINCT category FROM products) AS c
LEFT JOIN sold AS d ON d.shop_id = s.shop_id AND d.category = c.category
ORDER BY s.shop, c.category;`, ordered: true }
  ],
    hint: '<code>CROSS JOIN</code> pairs each shop with each category: this is your "calendar". Sum up the sales in a <code>WITH</code> query, then <code>LEFT JOIN</code> on both columns.',
    solution: `WITH sold AS (
  SELECT o.shop_id, p.category, SUM(l.quantity) AS pieces
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-04-01' AND '2026-04-30'
  GROUP BY o.shop_id, p.category
)
SELECT s.shop, c.category, COALESCE(d.pieces, 0) AS pieces
FROM shops AS s
CROSS JOIN (SELECT DISTINCT category FROM products) AS c
LEFT JOIN sold AS d ON d.shop_id = s.shop_id AND d.category = c.category
ORDER BY s.shop, c.category;`
  }
});
