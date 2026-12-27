window.LESSONS.push({
  id: 'this-and-last',
  title: 'This period and last',
  summary: 'Month on month, year on year, and unfinished months.',
  sections: [
    {
      heading: 'Compared with what?',
      html: `
<p>"June: $17,814" says nothing. Only next to another number does it become a statement:</p>
<ul><li><b>Against the month before</b> (MoM): what is changing right now? But plants have a season. June is always weaker than May.</li><li><b>Against the same month last year</b> (YoY): is it better than usual at this time? The season falls away.</li><li><b>Against the target:</b> is it enough?</li></ul>
<p>For a shop with a season, the comparison with last year is usually the honest one. May to June: −25%. June to June: +12%. Both are true, but only the second answers the question whether business is good.</p>
`
    },
    {
      heading: 'LAG: the row before',
      html: `
<p>A <b>window function</b> calculates with other rows <b>without</b> squeezing them into one. <code>LAG(sales)</code> fetches the value of the row before, <code>LAG(sales, 12)</code> that from 12 rows earlier:</p>
<p><code>OVER (ORDER BY month)</code> says which row is "the one before". With several shops you also need <code>PARTITION BY shop</code>: each shop gets its own list, and the first month of one shop doesn't look back at the last month of another.</p>
<p>The change in percent: <code>100.0 * (sales - year_before) / year_before</code>.</p>
<p><b>LAG counts rows, not months.</b> If a month is missing, "12 rows earlier" is suddenly 13 months ago. That is why the calendar from the last lesson comes first.</p>
`,
      examples: [
        { caption: 'Each month with the month before and the same month last year', noRun: true, lang: 'sql', code: `SELECT month, sales,
       LAG(sales)     OVER (ORDER BY month) AS month_before,
       LAG(sales, 12) OVER (ORDER BY month) AS year_before
FROM monthly;` }
      ]
    },
    {
      heading: 'The unfinished month',
      html: `
<p>On 18 June somebody compares June with May: "−55%!" Of course: June has only 18 days so far.</p>
<p>Compare <b>equal parts</b>: 1 to 18 June with 1 to 18 June last year. Or leave out the running month completely, and say so. Two more traps:</p>
<ul><li>Months have different lengths: February has 10% fewer days than January.</li><li>Weekdays: a month with five Saturdays beats one with four. Compare with 52 weeks earlier (364 days) if single days or weeks matter.</li></ul>
`,
      tip: 'Write the period next to every percentage: "+12% (June 2026 against June 2025)". A percentage without a period is worthless.'
    }
  ],
  exercises: [
    {
      id: 'this-and-last-1',
      title: 'Month and year before',
      instructions: `<p>Write a query with one row per month from January 2026 to June 2026: <code>month</code> (such as <code>2026-01</code>), <code>sales</code> rounded to 0 decimals, and <code>yoy</code>: the change against the same month last year in percent, 1 decimal.</p>
<p>The query <code>monthly</code> is already there, for all months.</p>`,
      kind: 'sql',
      start: "WITH monthly AS (\n  SELECT SUBSTR(o.order_date, 1, 7) AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete'\n  GROUP BY month\n)\nSELECT month, ROUND(sales) AS sales\nFROM monthly\nORDER BY month;",
      goals: [
      { t: 'Six months with sales and the change against last year', sql: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
), compared AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS year_before
  FROM monthly
)
SELECT month, ROUND(sales) AS sales,
       ROUND(100.0 * (sales - year_before) / year_before, 1) AS yoy
FROM compared
WHERE month >= '2026-01'
ORDER BY month;`, ordered: true }
    ],
      ask: [
      { q: 'Why can the filter <code>month &gt;= \'2026-01\'</code> not stand in the same query as the <code>LAG</code>?', options: [['Because of the sorting', 'The sorting doesn\'t matter for this.'], ['<code>LAG</code> doesn\'t work with <code>WHERE</code>', 'It does, but it only sees what is left.'], ['<code>WHERE</code> is carried out first. Then the months of 2025 are gone, and <code>LAG</code> finds nothing', 'So first look back, then filter, in a second step.']], answer: 2 }
    ],
      hint: 'Put the <code>LAG</code> into a second <code>WITH</code> query. Filter only outside.',
      solution: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
), compared AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS year_before
  FROM monthly
)
SELECT month, ROUND(sales) AS sales,
       ROUND(100.0 * (sales - year_before) / year_before, 1) AS yoy
FROM compared
WHERE month >= '2026-01'
ORDER BY month;`
    },
    {
      id: 'this-and-last-2',
      title: 'A fair comparison',
      instructions: `<p>It is 18 June 2026 in this exercise. Rosa asks how June is going. Compare the first 18 days of June 2026 with the first 18 days of June 2025.</p>
<p>One row per shop: <code>shop</code>, <code>last_year</code>, <code>this_year</code> (both rounded to 0 decimals) and <code>change</code> in percent (1 decimal), sorted by <code>shop</code>.</p>`,
      kind: 'sql',
      start: "SELECT s.shop,\n       ROUND(SUM(CASE WHEN o.order_date BETWEEN '2025-06-01' AND '2025-06-30' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS last_year\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN shops AS s ON s.shop_id = o.shop_id\nWHERE o.status = 'complete'\nGROUP BY s.shop\nORDER BY s.shop;",
      goals: [
      { t: 'Both periods have 18 days, and the change is right', sql: `WITH parts AS (
  SELECT s.shop,
         SUM(CASE WHEN o.order_date BETWEEN '2025-06-01' AND '2025-06-18' THEN l.quantity * l.unit_price * (1 - o.discount) END) AS last_year,
         SUM(CASE WHEN o.order_date BETWEEN '2026-06-01' AND '2026-06-18' THEN l.quantity * l.unit_price * (1 - o.discount) END) AS this_year
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
  GROUP BY s.shop
)
SELECT shop, ROUND(last_year) AS last_year, ROUND(this_year) AS this_year,
       ROUND(100.0 * (this_year - last_year) / last_year, 1) AS change
FROM parts
ORDER BY shop;`, ordered: true }
    ],
      hint: '<code>SUM(CASE WHEN ... THEN ... END)</code> adds up only the rows of one period. Build one such column for each year, then calculate the change in a second step from the numbers that aren\'t rounded.',
      solution: `WITH parts AS (
  SELECT s.shop,
         SUM(CASE WHEN o.order_date BETWEEN '2025-06-01' AND '2025-06-18' THEN l.quantity * l.unit_price * (1 - o.discount) END) AS last_year,
         SUM(CASE WHEN o.order_date BETWEEN '2026-06-01' AND '2026-06-18' THEN l.quantity * l.unit_price * (1 - o.discount) END) AS this_year
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
  GROUP BY s.shop
)
SELECT shop, ROUND(last_year) AS last_year, ROUND(this_year) AS this_year,
       ROUND(100.0 * (this_year - last_year) / last_year, 1) AS change
FROM parts
ORDER BY shop;`
    },
    {
      id: 'this-and-last-3',
      title: 'Which comparison fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Same month last year', 'Month before', 'Same days', '364 days earlier'],
      items: [
      { text: 'Is this May better than usual?', bucket: 'Same month last year', why: 'The season falls away.' },
      { text: 'How strong is Christmas this time?', bucket: 'Same month last year', why: 'Nobody compares December with November.' },
      { text: 'Did the new shelf in the shop change anything?', bucket: 'Month before', why: 'Quick and close by. But think of the season.' },
      { text: 'How is the running month going?', bucket: 'Same days', why: 'Only equal parts can be compared.' },
      { text: 'How was last Saturday?', bucket: '364 days earlier', why: '52 weeks exactly, so Saturday meets Saturday.' }
    ]
    }
  ],
  quiz: [
    { q: 'June is 25% below May. What do you say first?', options: ['"Sales are collapsing."', '"June is always weaker than May. Against June last year it is 12% more."', '"The data is wrong."', '"We need a discount."'], answer: 1, explain: 'With a season, the same month last year is the fair comparison.' },
    { q: 'What does <code>PARTITION BY shop</code> do in a window?', options: ['It filters one shop', 'It sorts by shop', 'It starts again for each shop, so that no row looks into another shop', 'It makes one row per shop'], answer: 2, explain: 'Without it, January of Mill Lane would look back at June of Harbour Street.' },
    { q: 'On the 10th of the month, the sales of the month are 65% below last month. Why?', options: ['A crisis', 'A third of the month is compared with a whole one', 'The till is broken', 'The filter is missing'], answer: 1, explain: 'Compare the same days.' }
  ],
  project:
  {
    id: 'this-and-last-p',
    title: 'The monthly table for Rosa',
    instructions: `<p>Rosa gets the same table every month. One row per shop for <b>May 2026</b> with</p>
<ol><li><code>shop</code></li><li><code>sales</code> (0 decimals)</li><li><code>mom</code>: change against April 2026 in percent, 1 decimal</li><li><code>yoy</code>: change against May 2025 in percent, 1 decimal</li></ol>
<p>Sorted by <code>sales</code>, largest first. Use <code>LAG</code> with <code>PARTITION BY</code>.</p>`,
    kind: 'sql',
    start: "WITH monthly AS (\n  SELECT s.shop, SUBSTR(o.order_date, 1, 7) AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  JOIN shops AS s ON s.shop_id = o.shop_id\n  WHERE o.status = 'complete'\n  GROUP BY s.shop, month\n)\nSELECT *\nFROM monthly\nWHERE month = '2026-05';",
    goals: [
    { t: 'Four shops with both changes, largest first', sql: `WITH monthly AS (
  SELECT s.shop, SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
  GROUP BY s.shop, month
), compared AS (
  SELECT shop, month, sales,
         LAG(sales) OVER (PARTITION BY shop ORDER BY month) AS before,
         LAG(sales, 12) OVER (PARTITION BY shop ORDER BY month) AS year_before
  FROM monthly
)
SELECT shop, ROUND(sales) AS sales,
       ROUND(100.0 * (sales - before) / before, 1) AS mom,
       ROUND(100.0 * (sales - year_before) / year_before, 1) AS yoy
FROM compared
WHERE month = '2026-05'
ORDER BY sales DESC;`, ordered: true },
    { t: '<code>PARTITION BY</code> keeps the shops apart', js: `assert(uses('PARTITION BY'), 'Use PARTITION BY shop in the window.');` }
  ],
    ask: [
    { q: 'Which shop needs an explanation in the report?', options: [['Mill Lane, because it is smaller', 'It has always been smaller.'], ['Online, because it grows', 'That is good news, and it has been going on for months.'], ['Station Road: far below last year, while the others grow', 'The road in front of it was dug up until 22 May. This belongs next to the number.']], answer: 2 }
  ],
    solution: `WITH monthly AS (
  SELECT s.shop, SUBSTR(o.order_date, 1, 7) AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete'
  GROUP BY s.shop, month
), compared AS (
  SELECT shop, month, sales,
         LAG(sales) OVER (PARTITION BY shop ORDER BY month) AS before,
         LAG(sales, 12) OVER (PARTITION BY shop ORDER BY month) AS year_before
  FROM monthly
)
SELECT shop, ROUND(sales) AS sales,
       ROUND(100.0 * (sales - before) / before, 1) AS mom,
       ROUND(100.0 * (sales - year_before) / year_before, 1) AS yoy
FROM compared
WHERE month = '2026-05'
ORDER BY sales DESC;`
  }
});
