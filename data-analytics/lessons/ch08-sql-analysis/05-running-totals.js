window.LESSONS.push({
  id: 'running-totals',
  title: 'Running totals and moving averages',
  summary: 'Smoothing daily noise, and the year to date.',
  sections: [
    {
      heading: 'Two lines that calm things down',
      html: `
<p>Sales per day jump up and down: Saturday 40 orders, Monday 12. Two calculations help to see something in it:</p>
<ul><li><b>Running total</b>: everything from the beginning up to this day. It answers "how far are we?" and is the basis of <b>year to date</b> (YTD).</li><li><b>Moving average</b>: the average of the last 7 days, new for each day. It answers "where is it heading?", since each window contains every weekday exactly once.</li></ul>
`
    },
    {
      heading: 'The frame',
      html: `
<p>Both are window functions with a <b>frame</b>, which says how many rows are included:</p>
<ul><li><code>ORDER BY day</code> alone: from the beginning up to here. That makes the running total.</li><li><code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code>: the six rows before and this one, seven together.</li></ul>
<p>For a total that starts again each year: <code>PARTITION BY SUBSTR(day, 1, 4)</code>.</p>
`,
      examples: [
        { caption: 'Running total and 7-day average', noRun: true, lang: 'sql', code: `SELECT day, orders,
       SUM(orders) OVER (ORDER BY day) AS running,
       AVG(orders) OVER (ORDER BY day
                         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg_7
FROM daily
ORDER BY day;` }
      ]
    },
    {
      heading: 'Read it correctly',
      html: `
<ul><li>A moving average <b>lags behind</b>. If sales suddenly double, the 7-day line needs a week to get there.</li><li>The <b>first six days</b> don't have seven rows yet. Their average rests on fewer days. Leave them out or mark them.</li><li>Seven rows are seven <b>days</b> only if no day is missing. Again: calendar first.</li><li>A running total <b>never falls</b>. It looks like success even if the shop sells less every day. Always compare it with the same line of last year.</li></ul>
`,
      tip: 'For daily data with weekdays, always take 7, 14 or 28 days. With 5 or 10, some weekdays are counted more often than others, and the line wobbles.'
    }
  ],
  exercises: [
    {
      id: 'running-totals-1',
      title: 'Year to date',
      instructions: `<p>Tess wants for 2025 and 2026 the sales per month <b>added up since January</b>: <code>month</code>, <code>sales</code>, <code>ytd</code>, both rounded to 0 decimals, sorted by month. In January 2026 the total must start again.</p>`,
      kind: 'sql',
      start: "WITH monthly AS (\n  SELECT SUBSTR(o.order_date, 1, 7) AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete' AND o.order_date >= '2025-01-01'\n  GROUP BY month\n)\nSELECT month, ROUND(sales) AS sales,\n       ROUND(SUM(sales) OVER (ORDER BY month)) AS ytd\nFROM monthly\nORDER BY month;",
      goals: [
      { t: 'The total starts again in each January', sql: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2025-01-01'
  GROUP BY month
)
SELECT month, ROUND(sales) AS sales,
       ROUND(SUM(sales) OVER (PARTITION BY SUBSTR(month, 1, 4) ORDER BY month)) AS ytd
FROM monthly
ORDER BY month;`, ordered: true }
    ],
      ask: [
      { q: 'At the end of June, 2026 stands at about $106,100 and 2025 stood at about $95,600. What do you tell Rosa?', options: [['"We have sold $106,100 more."', 'That is the total, not the difference.'], ['"After six months we are 11% ahead of last year."', 'Same point in time, one number, one comparison.'], ['"2026 will be 11% better than 2025."', 'Perhaps. But this is a statement about the future. For that you need Chapter 16.']], answer: 1 }
    ],
      hint: 'One word more in the window: <code>PARTITION BY SUBSTR(month, 1, 4)</code>.',
      solution: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2025-01-01'
  GROUP BY month
)
SELECT month, ROUND(sales) AS sales,
       ROUND(SUM(sales) OVER (PARTITION BY SUBSTR(month, 1, 4) ORDER BY month)) AS ytd
FROM monthly
ORDER BY month;`
    },
    {
      id: 'running-totals-2',
      title: 'The line that always rises',
      instructions: `<p>In a presentation somebody shows the running total of new customers since the opening: "Look how we grow!" What do you ask for?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'New customers per month. A running total always rises, even if fewer come each month.', why: 'The slope would show it, but hardly anyone reads the slope.' },
      { text: 'The average since the opening.', why: 'It hides the change as well.' },
      { text: 'A different colour.', why: 'The colour isn\'t the problem.' },
      { text: 'The numbers since 2020.', why: 'Then the line rises even longer.' }
    ],
      answer: 0,
      explain: 'Running totals are good for "how far?", not for "how fast?".'
    }
  ],
  quiz: [
    { q: 'What does <code>SUM(x) OVER (ORDER BY day)</code> give?', options: ['The sum of all days in each row', 'The sum from the first day up to this day', 'The sum of the last 7 days', 'One row with the total'], answer: 1, explain: 'That is the running total.' },
    { q: 'Why 7 days for a moving average of daily sales?', options: ['Because it is a lucky number', 'It is quicker to calculate', 'Each window then contains every weekday once', 'Months have 7 days more'], answer: 2, explain: 'With 5 days, the Saturday would be missing from some of the windows.' },
    { q: 'A 7-day average is still falling although sales have been good for three days. Why?', options: ['The query is wrong', 'It lags behind: four of the seven days are still from the bad time', 'Averages can\'t rise', 'Sundays are missing'], answer: 1, explain: 'It smooths, and it pays for that with a delay.' }
  ],
  project:
  {
    id: 'running-totals-p',
    title: 'How far to the target?',
    instructions: `<p>Rosa asks each week in June: "Are we going to reach the target?" All four shops together have a target of $17,900 for June.</p>
<p>Build a table with one row per day of June 2026: <code>day</code>, <code>sales</code> of the day, <code>running</code>: the total since 1 June, and <code>share</code>: how much of the target has been reached, in percent. All rounded to 1 decimal. Sorted by day.</p>`,
    kind: 'sql',
    start: "SELECT o.order_date AS day,\n       SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nWHERE o.status = 'complete' AND o.order_date >= '2026-06-01'\nGROUP BY o.order_date\nORDER BY day;", chart: { type: 'line', x: 'day', y: 'running', xt: 'time', refs: [{ v: 17900, text: 'target' }] },
    goals: [
    { t: '30 days with the running total and the share', sql: `WITH daily AS (
  SELECT o.order_date AS day,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY o.order_date
)
SELECT day, ROUND(sales, 1) AS sales,
       ROUND(SUM(sales) OVER (ORDER BY day), 1) AS running,
       ROUND(100.0 * SUM(sales) OVER (ORDER BY day) / 17900, 1) AS share
FROM daily
ORDER BY day;`, ordered: true }
  ],
    ask: [
    { q: 'Was the target reached?', options: [['Just missed: 99.5%', '$86 are missing. "Practically reached" is a fair sentence for it.'], ['No, far from it', 'Look at the last row.'], ['Yes, clearly', 'Look at the last row.']], answer: 0 }
  ],
    solution: `WITH daily AS (
  SELECT o.order_date AS day,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY o.order_date
)
SELECT day, ROUND(sales, 1) AS sales,
       ROUND(SUM(sales) OVER (ORDER BY day), 1) AS running,
       ROUND(100.0 * SUM(sales) OVER (ORDER BY day) / 17900, 1) AS share
FROM daily
ORDER BY day;`
  }
});
