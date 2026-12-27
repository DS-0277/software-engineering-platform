window.LESSONS.push({
  id: 'against-the-clock',
  title: 'SQL and spreadsheet tasks',
  summary: 'Timed tasks in the style of real interviews.',
  sections: [
    {
      heading: 'How such tasks work',
      html: `
<p>You get one or two tables, a question and 10 to 45 minutes, often with somebody watching. Speed is rarely the point. They look at <b>how you work</b>:</p>
<ol><li><b>Repeat the question</b> in your own words. Ask what is unclear.</li><li><b>Look at the tables:</b> what is one row? Where can values be missing?</li><li><b>Say your plan</b> in two sentences before you type.</li><li><b>Build in small steps</b> and look at each result.</li><li><b>Check:</b> number of rows, a total, one row by hand.</li><li><b>Say what you'd do next</b> if you had more time.</li></ol>
<p>A result that is almost right with a clear way is worth more than a perfect one that fell from the sky.</p>
`
    },
    {
      heading: 'The six patterns',
      html: `
<p>Nearly every SQL task in interviews is one of these, in another costume:</p>
<div class="tbl"><table><tr><th>Pattern</th><th>You recognise it by</th><th>Tool</th></tr><tr><td>Best per group</td><td>"the top product of each category"</td><td><code>ROW_NUMBER() OVER (PARTITION BY ...)</code></td></tr><tr><td>Missing partner</td><td>"customers who never ..."</td><td><code>LEFT JOIN ... WHERE ... IS NULL</code> or <code>NOT EXISTS</code></td></tr><tr><td>Change over time</td><td>"compared with the month before"</td><td><code>LAG</code></td></tr><tr><td>Running total</td><td>"up to this day"</td><td><code>SUM(...) OVER (ORDER BY ...)</code></td></tr><tr><td>First and next</td><td>"between first and second order"</td><td><code>ROW_NUMBER</code> or <code>MIN</code>, then a join</td></tr><tr><td>Counting under a condition</td><td>"the share that ..."</td><td><code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code></td></tr></table></div>
`
    },
    {
      heading: 'With the clock',
      html: `
<p>Each task here has a <b>clock</b>. Start it when you begin to read. If it runs out, simply go on: nothing is lost. Do the task again a few days later. The second time is the one that counts.</p>
`,
      tip: 'In a real interview, talk while you type: "I start with the sum per product, because the ranking needs it." Silence makes the others nervous. And it takes away the help they\'d gladly give.'
    }
  ],
  exercises: [
    {
      id: 'against-the-clock-1',
      title: 'Task 1: Who hasn\'t come back?',
      instructions: `<p>12 minutes. How many known customers bought in <b>2025</b> but have not bought anything in <b>2026</b> so far? Per shop where they bought in 2025: <code>shop</code>, <code>customers_2025</code>, <code>lost</code>, <code>lost_pct</code> (one decimal), sorted by <code>lost_pct</code>, highest first.</p>
<p>Before you start: which question would you ask the interviewer first?</p>`,
      kind: 'sql',
      minutes: 12, tables: ['orders', 'shops'],
      goals: [
      { t: 'Four shops with their lost customers', sql: `WITH y25 AS (
  SELECT DISTINCT shop_id, customer_id FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
    AND order_date BETWEEN '2025-01-01' AND '2025-12-31'
),
y26 AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date >= '2026-01-01'
)
SELECT s.shop, COUNT(*) AS customers_2025,
       SUM(CASE WHEN b.customer_id IS NULL THEN 1 ELSE 0 END) AS lost,
       ROUND(100.0 * SUM(CASE WHEN b.customer_id IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS lost_pct
FROM y25 AS a
JOIN shops AS s ON s.shop_id = a.shop_id
LEFT JOIN y26 AS b ON b.customer_id = a.customer_id
GROUP BY s.shop
ORDER BY lost_pct DESC;`, ordered: true }
    ],
      ask: [
      { q: 'Which remark at the end would impress an interviewer most?', options: [['"One could also do this with NOT EXISTS"', 'True, and a small plus.'], ['"Done, with two minutes left"', 'Good, but not about the result.'], ['"\'Lost\' is too strong a word here: 2026 is only half over. I\'d rather compare with how many of the 2024 customers had come back by the end of June 2025"', 'You have understood what the number means, and what it doesn\'t.']], answer: 2 }
    ],
      hint: 'Two lists of customers, each one once. Then a LEFT JOIN, and count the empty partners.',
      solution: `WITH y25 AS (
  SELECT DISTINCT shop_id, customer_id FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
    AND order_date BETWEEN '2025-01-01' AND '2025-12-31'
),
y26 AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date >= '2026-01-01'
)
SELECT s.shop, COUNT(*) AS customers_2025,
       SUM(CASE WHEN b.customer_id IS NULL THEN 1 ELSE 0 END) AS lost,
       ROUND(100.0 * SUM(CASE WHEN b.customer_id IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS lost_pct
FROM y25 AS a
JOIN shops AS s ON s.shop_id = a.shop_id
LEFT JOIN y26 AS b ON b.customer_id = a.customer_id
GROUP BY s.shop
ORDER BY lost_pct DESC;`
    },
    {
      id: 'against-the-clock-2',
      title: 'Task 2: How long until the second order?',
      instructions: `<p>15 minutes. For the known customers whose <b>first</b> order was in <b>2025</b>: how many days pass until the second order?</p>
<p>One row: <code>customers</code> (all with a first order in 2025), <code>with_second</code> (how many ordered again), <code>avg_days</code> (average days between first and second order, one decimal).</p>`,
      kind: 'sql',
      minutes: 15, tables: ['orders'], start: "-- Two orders on the same day are possible. Sort by order_date, then by order_id.\n",
      goals: [
      { t: 'One row, three numbers', sql: `WITH numbered AS (
  SELECT customer_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS n
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
)
SELECT COUNT(*) AS customers,
       COUNT(b.customer_id) AS with_second,
       ROUND(AVG(JULIANDAY(b.order_date) - JULIANDAY(a.order_date)), 1) AS avg_days
FROM numbered AS a
LEFT JOIN numbered AS b ON b.customer_id = a.customer_id AND b.n = 2
WHERE a.n = 1 AND a.order_date BETWEEN '2025-01-01' AND '2025-12-31';` }
    ],
      ask: [
      { q: 'Why does this average look better than reality?', options: [['It only contains those who have already come back. The slow ones, and those who\'ll never come, are missing', 'That is why "how many ordered again" belongs beside it.'], ['Because the median is always larger', 'It is usually smaller here.'], ['Because of the weekends', 'They are the same for everyone.']], answer: 0 }
    ],
      solution: `WITH numbered AS (
  SELECT customer_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS n
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
)
SELECT COUNT(*) AS customers,
       COUNT(b.customer_id) AS with_second,
       ROUND(AVG(JULIANDAY(b.order_date) - JULIANDAY(a.order_date)), 1) AS avg_days
FROM numbered AS a
LEFT JOIN numbered AS b ON b.customer_id = a.customer_id AND b.n = 2
WHERE a.n = 1 AND a.order_date BETWEEN '2025-01-01' AND '2025-12-31';`
    },
    {
      id: 'against-the-clock-3',
      title: 'Task 3: Fifteen minutes in a spreadsheet',
      instructions: `<p>15 minutes. On the left the orders, on the right the price list. The interviewer says: "Please tell me which category brings the most, and what share it has."</p>
<ol><li><code>D2:D11</code>: the category of the product (with a lookup). <code>E2:E11</code>: the amount, quantity × price.</li><li><code>I2:I4</code>: the sales per category. <code>J2:J4</code>: the share.</li><li><code>I7</code>: the name of the strongest category, found by a formula.</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Product | Quantity | Category | Amount | | | Category | Sales | Share | | Product | Category | Price
1 | Monstera | 1 | | | | | Plants | | | | Monstera | Plants | 24
2 | Clay pot | 4 | | | | | Pots | | | | Clay pot | Pots | 4.5
3 | Lavender | 3 | | | | | Care | | | | Lavender | Plants | 7.5
4 | Plant food | 2 | | | | | | | | | Plant food | Care | 8.5
5 | Glazed pot | 1 | | | | | | | | | Glazed pot | Pots | 18
6 | Monstera | 2 | | | | | The strongest |
7 | Clay pot | 6
8 | Lavender | 5
9 | Glazed pot | 2
10 | Plant food | 1
!format E2:E11 #,##0.00
!format I2:I4 #,##0.00
!format J2:J4 0.0%
!format N2:N6 #,##0.00
!width B 110
!width H 130
!width L 110
!input D2:E11
!input I2:J4
!input I7`,
      minutes: 15,
      goals: [
      { t: 'The category, looked up', f: function (s, h) { return (['2', '3', '6', '11'].every((r) => h.is('D' + r, '=XLOOKUP(B' + r + ',L2:L6,M2:M6)'))); } },
      { t: 'The amount', f: function (s, h) { return (['2', '3', '8', '11'].every((r) => h.is('E' + r, '=C' + r + '*XLOOKUP(B' + r + ',L2:L6,N2:N6)'))); } },
      { t: 'Sales and share per category', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('I' + r, '=SUMIFS(E2:E11,D2:D11,H' + r + ')') && h.is('J' + r, '=SUMIFS(E2:E11,D2:D11,H' + r + ')/SUM(E2:E11)'))); } },
      { t: 'The strongest one, by a formula', f: function (s, h) { return (h.v('I7') === 'Plants' && h.f('I7')[0] === '='); } }
    ],
      ask: [
      { q: 'You have three minutes left. What do you do with them?', options: [['Colour the table', 'Nobody has asked for it.'], ['Check: do the three categories add up to the total of all orders? And change one quantity to see whether everything follows', 'Say aloud that you\'re checking. That is what they remember.'], ['Hand it in quickly', 'Nobody gives points for three minutes saved.']], answer: 1 }
    ],
      hint: 'Lock the ranges with <code>$</code> so that you can fill down: <code>=XLOOKUP(B2,$L$2:$L$6,$M$2:$M$6)</code>',
      solution: `D2: =XLOOKUP(B2,$L$2:$L$6,$M$2:$M$6)
fill D2 to D3:D11
E2: =C2*XLOOKUP(B2,$L$2:$L$6,$N$2:$N$6)
fill E2 to E3:E11
I2: =SUMIFS($E$2:$E$11,$D$2:$D$11,H2)
fill I2 to I3:I4
J2: =I2/SUM($I$2:$I$4)
fill J2 to J3:J4
I7: =XLOOKUP(MAX(I2:I4),I2:I4,H2:H4)`
    },
    {
      id: 'against-the-clock-4',
      title: 'In which order do you work?',
      instructions: `<p>You see the task for the first time, the clock is running.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Repeat the question in your own words, and ask what is unclear', 'Look at the tables: what is one row?', 'Say the plan in two sentences', 'Build the first step and look at the result', 'Build the rest, step by step', 'Check the number of rows and a total', 'Say what the number means, and what you\'d do next']
    }
  ],
  quiz: [
    { q: 'You don\'t quite understand the task. What do you do?', options: ['Begin, and hope it becomes clear', 'Ask, before you type the first line', 'Take the simplest reading without a word', 'Ask for another task'], answer: 1, explain: 'In a real job, you would do so as well. That is what is being tested.' },
    { q: '"For each category, the product with the highest sales." Which pattern is this?', options: ['Running total', 'Best per group: ROW_NUMBER with PARTITION BY', 'Missing partner', 'Change over time'], answer: 1, explain: 'You\'ll meet it as "the last order of each customer" and "the best shop of each month".' },
    { q: 'The time is up and the query doesn\'t run yet. What helps you most?', options: ['Apologising', 'Saying what is finished, where it is stuck, and how you\'d go on', 'Deleting everything', 'Blaming the database'], answer: 1, explain: 'The way counts. Often, somebody then points to the comma that is missing.' }
  ],
  project:
  {
    id: 'against-the-clock-p',
    title: 'Task 4: The month in one table',
    instructions: `<p>20 minutes, the most frequent large task. For each month of <b>2026</b>: <code>month</code> (<code>2026-01</code>), <code>sales</code>, <code>last_year</code> (the same month of 2025), <code>growth</code> in percent (one decimal) and <code>year_to_date</code> (the running total of 2026). Dollars rounded to whole numbers, growth calculated from the exact values. Only complete orders, sorted by month.</p>`,
    kind: 'sql',
    minutes: 20, tables: ['orders', 'order_lines'],
    goals: [
    { t: 'Six months, five columns', sql: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
beside AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS last_year FROM monthly
)
SELECT month, ROUND(sales) AS sales, ROUND(last_year) AS last_year,
       ROUND(100.0 * (sales - last_year) / last_year, 1) AS growth,
       ROUND(SUM(sales) OVER (ORDER BY month)) AS year_to_date
FROM beside
WHERE month >= '2026-01'
ORDER BY month;`, ordered: true }
  ],
    ask: [
    { q: 'You wrote <code>WHERE month &gt;= \'2026-01\'</code> in the same step as <code>LAG</code>, and <code>last_year</code> is empty everywhere. Why?', options: [['<code>LAG</code> doesn\'t work with text', 'It does.'], ['<code>WHERE</code> comes first: 2025 is already gone when <code>LAG</code> looks back', 'So: LAG in one step, the filter in the next one.'], ['The data of 2025 is missing', 'It is there.']], answer: 1 }
  ],
    hint: 'First the months. Then <code>LAG(sales, 12)</code> over all of them. Only afterwards the filter on 2026.',
    solution: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
beside AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS last_year FROM monthly
)
SELECT month, ROUND(sales) AS sales, ROUND(last_year) AS last_year,
       ROUND(100.0 * (sales - last_year) / last_year, 1) AS growth,
       ROUND(SUM(sales) OVER (ORDER BY month)) AS year_to_date
FROM beside
WHERE month >= '2026-01'
ORDER BY month;`
  }
});
