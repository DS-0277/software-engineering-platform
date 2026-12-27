window.LESSONS.push({
  id: 'spring-question',
  title: 'Project 2: The spring question',
  summary: 'A vague remark by the owner, five queries, one page.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p><i>"Spring was good, wasn't it? The total was above last year. But Milo looks so tired. Can you have a look whether everything is all right? I'm meeting the three managers on Thursday. Rosa"</i></p>
<p>There is no question mark at the right place in this message, and no clear question. That is normal. You decide what has to be found out so that Rosa can go into the meeting well prepared.</p>
<p><b>Spring</b> at Fern & Field means March to May. Today is 30 June 2026.</p>
`
    },
    {
      heading: 'From the remark to the plan',
      html: `
<p>Translate first, on paper:</p>
<div class="tbl"><table><tr><th>Rosa says</th><th>You ask</th></tr><tr><td>"Spring was good"</td><td>Is that so for each shop, or only for the sum?</td></tr><tr><td>"Milo looks tired"</td><td>What happened at Station Road: fewer customers, or smaller purchases?</td></tr><tr><td>"whether everything is all right"</td><td>Since when, and is it over?</td></tr><tr><td>(she doesn't say it)</td><td>What did it cost, and what should she do on Thursday?</td></tr></table></div>
<p>Each row becomes a query. If the first answer had been "all shops grew", you'd be finished after one.</p>
`
    },
    {
      heading: 'What a query can\'t tell',
      html: `
<p>The table shows <b>that</b> something happened, <b>when</b> and <b>how much</b>. It doesn't show <b>why</b>. The reason has to come from people: from Milo, from the town's website, from a walk past the shop.</p>
<p>Milo says: "The street in front of us was dug up from the beginning of March. The bus stop was moved. In the last week of May, they were done."</p>
<p>Now you have a suspicion. Check it: do beginning and end fit? Did the other shops have the same drop? Is there another explanation?</p>
`,
      tip: 'Write down beforehand what you\'d have to see if the suspicion were <b>wrong</b>. "If it is the roadworks, sales must recover in June." That was a real test: it could have gone against you.'
    }
  ],
  exercises: [
    {
      id: 'spring-question-1',
      title: 'Query 1: is spring good everywhere?',
      instructions: `<p>Compare spring 2026 with spring 2025 (1 March to 31 May), per shop: <code>shop</code>, <code>y2025</code>, <code>y2026</code> (rounded to whole dollars) and <code>change</code> in percent with one decimal. The worst change comes first. Only complete orders.</p>`,
      kind: 'sql',
      tables: ['orders', 'order_lines', 'shops'], start: "SELECT s.shop\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN shops AS s ON s.shop_id = o.shop_id\nWHERE o.status = 'complete'\nGROUP BY s.shop;",
      goals: [
      { t: 'Four shops with their change', sql: `WITH spring AS (
  SELECT s.shop, SUBSTR(o.order_date, 1, 4) AS year,
         l.quantity * l.unit_price * (1 - o.discount) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
    AND SUBSTR(o.order_date, 6, 2) IN ('03', '04', '05')
),
both AS (
  SELECT shop,
         SUM(CASE WHEN year = '2025' THEN amount END) AS a,
         SUM(CASE WHEN year = '2026' THEN amount END) AS b
  FROM spring GROUP BY shop
)
SELECT shop, ROUND(a) AS y2025, ROUND(b) AS y2026, ROUND(100.0 * (b - a) / a, 1) AS change
FROM both
ORDER BY change;`, ordered: true }
    ],
      ask: [
      { q: 'The total rose by 8%. What do you tell Rosa about "spring was good"?', options: [['The total rose because Online grew strongly. Two shops stood still, and Station Road lost a third', 'The sum hid it.'], ['No, it was bad', 'Three of four didn\'t lose anything.'], ['Yes, 8%', 'That is the sum of two very different stories.']], answer: 0 }
    ],
      solution: `WITH spring AS (
  SELECT s.shop, SUBSTR(o.order_date, 1, 4) AS year,
         l.quantity * l.unit_price * (1 - o.discount) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
    AND SUBSTR(o.order_date, 6, 2) IN ('03', '04', '05')
),
both AS (
  SELECT shop,
         SUM(CASE WHEN year = '2025' THEN amount END) AS a,
         SUM(CASE WHEN year = '2026' THEN amount END) AS b
  FROM spring GROUP BY shop
)
SELECT shop, ROUND(a) AS y2025, ROUND(b) AS y2026, ROUND(100.0 * (b - a) / a, 1) AS change
FROM both
ORDER BY change;`
    },
    {
      id: 'spring-question-2',
      title: 'Query 2: fewer customers or smaller baskets?',
      instructions: `<p>Only Station Road, spring 2025 and 2026: <code>year</code>, <code>orders</code>, <code>sales</code> (rounded) and <code>average</code> (sales per order, two decimals).</p>`,
      kind: 'sql',
      tables: ['orders', 'order_lines', 'shops'],
      goals: [
      { t: 'Two rows, orders counted once', sql: `SELECT SUBSTR(o.order_date, 1, 4) AS year,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_id), 2) AS average
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN shops AS s ON s.shop_id = o.shop_id
WHERE o.status = 'complete' AND s.shop = 'Station Road'
  AND SUBSTR(o.order_date, 6, 2) IN ('03', '04', '05')
  AND o.order_date >= '2025-01-01'
GROUP BY year
ORDER BY year;`, ordered: true }
    ],
      ask: [
      { q: 'Which statement does the result support?', options: [['Milo sells badly', 'Nothing here speaks for that.'], ['The range got worse, people buy less each time', 'The average purchase even rose.'], ['Fewer people came. Whoever came, bought as before or a little more', 'So look at the way to the shop, not at the shelves.']], answer: 2 }
    ],
      hint: 'One order has several lines. <code>COUNT(DISTINCT o.order_id)</code>.',
      solution: `SELECT SUBSTR(o.order_date, 1, 4) AS year,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT o.order_id), 2) AS average
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN shops AS s ON s.shop_id = o.shop_id
WHERE o.status = 'complete' AND s.shop = 'Station Road'
  AND SUBSTR(o.order_date, 6, 2) IN ('03', '04', '05')
  AND o.order_date >= '2025-01-01'
GROUP BY year
ORDER BY year;`
    },
    {
      id: 'spring-question-3',
      title: 'Query 3: since when, and is it over?',
      instructions: `<p>Sales of Station Road per <b>week</b> from Monday 2 February to Sunday 28 June 2026, and beside them the same week of the year before: <code>week</code> (its Monday), <code>sales</code> and <code>last_year</code> (both rounded).</p>
<p>"The same week of last year" is exactly 364 days earlier, so that Monday meets Monday.</p>`,
      kind: 'sql',
      tables: ['orders', 'order_lines', 'shops'], start: "-- The Monday of a date:  DATE(order_date, 'weekday 0', '-6 days')\n-- 364 days later:         DATE(order_date, '+364 days')\nSELECT DATE('2026-06-30', 'weekday 0', '-6 days') AS monday;", chart: { type: 'line', x: 'week', y: ['sales', 'last_year'] },
      goals: [
      { t: '21 weeks with last year beside them', sql: `WITH daily AS (
  SELECT o.order_date AS day, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND s.shop = 'Station Road'
  GROUP BY o.order_date
),
this_year AS (
  SELECT DATE(day, 'weekday 0', '-6 days') AS week, SUM(sales) AS sales
  FROM daily WHERE day BETWEEN '2026-02-02' AND '2026-06-28' GROUP BY week
),
year_before AS (
  SELECT DATE(day, '+364 days', 'weekday 0', '-6 days') AS week, SUM(sales) AS sales
  FROM daily WHERE DATE(day, '+364 days') BETWEEN '2026-02-02' AND '2026-06-28' GROUP BY week
)
SELECT t.week, ROUND(t.sales) AS sales, ROUND(y.sales) AS last_year
FROM this_year AS t
LEFT JOIN year_before AS y ON y.week = t.week
ORDER BY t.week;`, ordered: true }
    ],
      ask: [
      { q: 'What do you read from the line?', options: [['Chance: some weeks are better, others worse', 'Nearly twelve weeks in a row below. Chance would change its mind now and then.'], ['A slow decline since February', 'February runs close to last year.'], ['From the beginning of March to about 22 May, the shop is far below last year. From the last week of May on, it is back', 'Beginning and end fit what Milo says about the street.']], answer: 2 }
    ],
      hint: 'First one row per day, then two sums per week: one with the real date, one with the date + 364 days. Join them by the week.',
      solution: `WITH daily AS (
  SELECT o.order_date AS day, SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND s.shop = 'Station Road'
  GROUP BY o.order_date
),
this_year AS (
  SELECT DATE(day, 'weekday 0', '-6 days') AS week, SUM(sales) AS sales
  FROM daily WHERE day BETWEEN '2026-02-02' AND '2026-06-28' GROUP BY week
),
year_before AS (
  SELECT DATE(day, '+364 days', 'weekday 0', '-6 days') AS week, SUM(sales) AS sales
  FROM daily WHERE DATE(day, '+364 days') BETWEEN '2026-02-02' AND '2026-06-28' GROUP BY week
)
SELECT t.week, ROUND(t.sales) AS sales, ROUND(y.sales) AS last_year
FROM this_year AS t
LEFT JOIN year_before AS y ON y.week = t.week
ORDER BY t.week;`
    },
    {
      id: 'spring-question-4',
      title: 'Query 4: do the customers come back?',
      instructions: `<p>The most important question for the future. Take the known customers who bought in spring 2025, for each shop. How many of them bought again in spring 2026 (<code>back_spring</code>), how many in June 2026 (<code>back_june</code>)? Both in percent as whole numbers. Columns: <code>shop</code>, <code>customers</code>, <code>back_spring</code>, <code>back_june</code>, sorted by <code>shop</code>.</p>`,
      kind: 'sql',
      tables: ['orders', 'shops'],
      goals: [
      { t: 'Four shops with two shares', sql: `WITH base AS (
  SELECT DISTINCT shop_id, customer_id FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
    AND order_date BETWEEN '2025-03-01' AND '2025-05-31'
),
spring AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date BETWEEN '2026-03-01' AND '2026-05-31'
),
june AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date BETWEEN '2026-06-01' AND '2026-06-30'
)
SELECT s.shop, COUNT(*) AS customers,
       CAST(ROUND(100.0 * COUNT(p.customer_id) / COUNT(*)) AS INTEGER) AS back_spring,
       CAST(ROUND(100.0 * COUNT(j.customer_id) / COUNT(*)) AS INTEGER) AS back_june
FROM base AS b
JOIN shops AS s ON s.shop_id = b.shop_id
LEFT JOIN spring AS p ON p.customer_id = b.customer_id
LEFT JOIN june AS j ON j.customer_id = b.customer_id
GROUP BY s.shop
ORDER BY s.shop;`, ordered: true }
    ],
      ask: [
      { q: 'What do the two columns say about Station Road?', options: [['In spring, fewer came back than elsewhere (33% against 45% and 49%). In June, the share is as high as in the other shops, or a little higher', 'Good news for Milo. But 29 people are a small number, so stay careful.'], ['They now buy in the other shops', 'This table doesn\'t show it. In spring, only 51 of the 155 bought anywhere.'], ['The customers are gone for good', 'Then June would have to be low, too.']], answer: 0 }
    ],
      hint: 'Make three lists of customers (each one once), then join them with LEFT JOIN and count.',
      solution: `WITH base AS (
  SELECT DISTINCT shop_id, customer_id FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
    AND order_date BETWEEN '2025-03-01' AND '2025-05-31'
),
spring AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date BETWEEN '2026-03-01' AND '2026-05-31'
),
june AS (
  SELECT DISTINCT customer_id FROM orders
  WHERE status = 'complete' AND order_date BETWEEN '2026-06-01' AND '2026-06-30'
)
SELECT s.shop, COUNT(*) AS customers,
       CAST(ROUND(100.0 * COUNT(p.customer_id) / COUNT(*)) AS INTEGER) AS back_spring,
       CAST(ROUND(100.0 * COUNT(j.customer_id) / COUNT(*)) AS INTEGER) AS back_june
FROM base AS b
JOIN shops AS s ON s.shop_id = b.shop_id
LEFT JOIN spring AS p ON p.customer_id = b.customer_id
LEFT JOIN june AS j ON j.customer_id = b.customer_id
GROUP BY s.shop
ORDER BY s.shop;`
    },
    {
      id: 'spring-question-5',
      title: 'What did it cost?',
      instructions: `<p>Without the roadworks, Station Road would probably have developed like the other two shops. Estimate it.</p>
<ol><li><code>D2:D4</code>: growth of each shop. <code>D5</code>: growth of the other two shops <b>together</b>.</li><li><code>B8</code>: what Station Road would have sold with this growth. <code>B9</code>: the lost sales.</li><li><code>B10</code>: the lost gross profit, at a margin of 58%.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | Spring 2025 | Spring 2026 | Growth
Harbour Street | 20361 | 20643
Mill Lane | 15830 | 16011
Station Road | 10257 | 6664
The other two together | =B2+B3 | =C2+C3
.
Estimate for Station Road |
Expected sales |
Lost sales |
Lost gross profit |
!format B2:C5 #,##0
!format D2:D5 0.0%
!format B8:B10 #,##0
!width A 210
!width B 120
!width C 120
!input D2:D5
!input B8:B10`,
      goals: [
      { t: 'Growth per shop, and of the two together', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('D' + r, '=C' + r + '/B' + r + '-1'))); } },
      { t: 'Expected and lost sales', f: function (s, h) { return (h.is('B8', '=B4*C5/B5') && h.is('B9', '=B4*C5/B5-C4')); } },
      { t: 'The lost gross profit', f: function (s, h) { return (h.is('B10', '=(B4*C5/B5-C4)*0.58')); } }
    ],
      ask: [
      { q: 'You write "about $3,700 of sales". Why "about"?', options: [['Because nobody knows what would have been. The comparison with the other shops is a good guess, not a measurement', 'That is why it says "about", and why the assumption stands beside it.'], ['Because cents don\'t matter', 'They really don\'t, but that isn\'t the reason.'], ['Because your calculation may be wrong', 'You checked it.']], answer: 0 }
    ],
      solution: `D2: =C2/B2-1
fill D2 to D3:D5
B8: =B4*(1+D5)
B9: =B8-C4
B10: =B9*0.58`
    }
  ],
  quiz: [
    { q: 'The total rises, and one part collapses. How do you find such things?', options: ['By looking at the total more closely', 'By breaking down each good total at least once, by the most important parts', 'With a larger chart', 'Not at all'], answer: 1, explain: 'A sum can hide opposite movements.' },
    { q: 'Which observation would have spoken <b>against</b> the roadworks?', options: ['June is back to normal', 'Mill Lane and Harbour Street lost just as much in the same weeks', 'The number of orders fell', 'The drop begins in March'], answer: 1, explain: 'Then it would have to be something that concerns all shops.' },
    { q: 'Why compare with 364 instead of 365 days earlier?', options: ['Because of leap years', 'So that weekdays meet: a week with a Saturday against a week with a Saturday', 'It is quicker', 'The data begins there'], answer: 1, explain: '364 is 52 whole weeks.' }
  ],
  project:
  {
    id: 'spring-question-p',
    title: 'One page for Rosa',
    instructions: `<p>Write the page that Rosa reads on Wednesday evening. Not more than 200 words. She doesn't know the word "query".</p>`,
    kind: 'decision',
    prompts: [{ label: 'Headline: the answer in one sentence', placeholder: '...', rows: 4 }, { label: 'Three findings, each with a number', placeholder: '...', rows: 4 }, { label: 'The likely reason, and how sure you are', placeholder: '...', rows: 4 }, { label: 'What does it cost?', placeholder: '...', rows: 4 }, { label: 'What do you suggest for Thursday?', placeholder: '...', rows: 4 }, { label: 'What remains open?', placeholder: '...', rows: 4 }],
    checklist: ['The headline is an answer, not a topic', 'The good total and the bad shop both occur', 'A reason is called likely, and what supports it is named', 'Milo isn\'t blamed, and the page says why not', 'The suggestion can be decided on Thursday', 'At most 200 words'],
    model: `<p><b>Station Road lost a third of its spring sales to the roadworks, and has recovered since.</b></p>
<ul><li>All in all, spring was 8% above last year, but only because Online grew by 64%. Harbour Street and Mill Lane stayed level (+1% each). Station Road fell by 35%, from $10,257 to $6,664.</li><li>Fewer people came: 242 purchases instead of 411. Those who came bought a little more than before. So it isn't Milo's range or service.</li><li>In June, the shop is back at last year's level ($2,962 against $2,913).</li></ul>
<p><b>Reason, very likely:</b> the closed street from March to 22 May. Beginning and end fit to the week, and the other two shops had no such drop.</p>
<p><b>Cost:</b> about $3,700 of sales, or $2,200 of gross profit, estimated by the growth of the other shops.</p>
<p><b>For Thursday:</b> 1. Tell Milo that his numbers are fine. 2. Write to the 104 known customers who stayed away this spring: "The street is open again." 3. Ask the town whether shops can get compensation.</p>
<p><b>Open:</b> whether the customers without a name come back as well. I'll look again at the end of August.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
