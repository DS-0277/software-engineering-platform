window.LESSONS.push({
  id: 'bands-buckets',
  title: 'Bands and buckets',
  summary: 'Price bands, age groups and histograms in SQL.',
  sections: [
    {
      heading: 'From a number to a group',
      html: `
<p>"Average order $27.41" doesn't tell you whether most customers buy for $27 or whether half buy for $5 and half for $50. For this, you sort the values into <b>bands</b> and count each:</p>
<p><code>CASE</code> takes the first condition that is true. So the limits only need an upper end. The number in front of the name keeps the order right: as a text, "$100" would come before "$25".</p>
`,
      examples: [
        { caption: 'Bands with CASE', noRun: true, lang: 'sql', code: `SELECT CASE WHEN amount < 10  THEN '1: under $10'
            WHEN amount < 25  THEN '2: $10 to $25'
            WHEN amount < 50  THEN '3: $25 to $50'
            WHEN amount < 100 THEN '4: $50 to $100'
            ELSE                   '5: $100 and more' END AS band,
       COUNT(*) AS orders
FROM order_amounts
GROUP BY band
ORDER BY band;` }
      ]
    },
    {
      heading: 'Equal steps: a histogram',
      html: `
<p>For a histogram you need bands of equal width. Divide, cut off, multiply back:</p>
<p><code>CAST(amount / 10 AS INTEGER) * 10</code> turns 27.41 into 20. All values from 20 to under 30 get the same number.</p>
<p>Always say to which band the limit belongs. "$10 to $25" and "$25 to $50": where is an order of exactly $25? Here in the third band, since <code>25 &lt; 25</code> is false. Write "$10 to under $25" if it matters.</p>
`
    },
    {
      heading: 'Good limits',
      html: `
<ul><li><b>Round numbers</b> that people know: 10, 25, 50, 100. Nobody thinks in bands of $17.30.</li><li><b>Limits with a meaning</b>: free delivery from $50, a discount from $100.</li><li><b>Four to seven bands.</b> With two you see nothing, with twenty you see noise.</li><li><b>The same limits in every report.</b> Otherwise nobody can compare last month's with this one's.</li><li>Show <b>orders and sales</b>. A small band of large orders can bring in most of the money.</li></ul>
`,
      tip: 'Empty bands disappear, just like empty days. If you need all of them, make a small table with the bands and join on the left.'
    }
  ],
  exercises: [
    {
      id: 'bands-buckets-1',
      title: 'What do our baskets look like?',
      instructions: `<p>For all complete orders of the first half of 2026: <code>band</code> (names exactly as in the example above), <code>orders</code>, <code>sales</code> (0 decimals) and <code>share</code>: the share of the sales in percent, 1 decimal. Sorted by band.</p>`,
      kind: 'sql',
      start: "WITH amounts AS (\n  SELECT o.order_id,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'\n  GROUP BY o.order_id\n)\nSELECT COUNT(*) AS orders, ROUND(SUM(amount)) AS sales\nFROM amounts;", chart: { type: 'column', x: 'band', y: 'share' },
      goals: [
      { t: 'Five bands with orders, sales and share', sql: `WITH amounts AS (
  SELECT o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY o.order_id
), banded AS (
  SELECT CASE WHEN amount < 10 THEN '1: under $10'
              WHEN amount < 25 THEN '2: $10 to $25'
              WHEN amount < 50 THEN '3: $25 to $50'
              WHEN amount < 100 THEN '4: $50 to $100'
              ELSE '5: $100 and more' END AS band, amount
  FROM amounts
)
SELECT band, COUNT(*) AS orders, ROUND(SUM(amount)) AS sales,
       ROUND(100.0 * SUM(amount) / SUM(SUM(amount)) OVER (), 1) AS share
FROM banded
GROUP BY band
ORDER BY band;`, ordered: true }
    ],
      ask: [
      { q: 'Ida wants free delivery from $50. How many of the orders reach that today?', options: [['About half', 'Compare the numbers of orders in bands 4 and 5 with all of them.'], ['None', 'There are some. Look at bands 4 and 5.'], ['About 1 in 10, and they bring in almost a quarter of the sales', '388 of 3,949 orders. The limit is far above the usual basket, so think about $35 as well.']], answer: 2 }
    ],
      hint: 'First the band with <code>CASE</code> in a <code>WITH</code> query, then group. For the share, <code>SUM(SUM(amount)) OVER ()</code> is the total over all groups.',
      solution: `WITH amounts AS (
  SELECT o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY o.order_id
), banded AS (
  SELECT CASE WHEN amount < 10 THEN '1: under $10'
              WHEN amount < 25 THEN '2: $10 to $25'
              WHEN amount < 50 THEN '3: $25 to $50'
              WHEN amount < 100 THEN '4: $50 to $100'
              ELSE '5: $100 and more' END AS band, amount
  FROM amounts
)
SELECT band, COUNT(*) AS orders, ROUND(SUM(amount)) AS sales,
       ROUND(100.0 * SUM(amount) / SUM(SUM(amount)) OVER (), 1) AS share
FROM banded
GROUP BY band
ORDER BY band;`
    },
    {
      id: 'bands-buckets-2',
      title: 'Histogram of the delivery time',
      instructions: `<p>Omar wants to know how long parcels take. For all online orders with a delivery date: <code>days</code> (between ordering and delivery) and <code>parcels</code>. Sorted by <code>days</code>.</p>
<p>The difference between two dates in days: <code>JULIANDAY(delivered) - JULIANDAY(order_date)</code>. Turn it into a whole number with <code>CAST(... AS INTEGER)</code>.</p>`,
      kind: 'sql',
      start: "SELECT order_id, order_date, delivered\nFROM orders\nWHERE delivered IS NOT NULL\nLIMIT 10;", tables: ['orders'], chart: { type: 'column', x: 'days', y: 'parcels' },
      goals: [
      { t: 'The number of parcels for each delivery time', sql: `SELECT CAST(JULIANDAY(delivered) - JULIANDAY(order_date) AS INTEGER) AS days,
       COUNT(*) AS parcels
FROM orders
WHERE delivered IS NOT NULL
GROUP BY days
ORDER BY days;`, ordered: true }
    ],
      ask: [
      { q: 'What does the picture show that the average hides?', options: [['Most arrive within a few days, but there is a tail of late ones', 'The customers in the tail are the ones who write complaints.'], ['Delivery is getting slower', 'For this you would need the time on the x axis.'], ['All parcels take the same time', 'Then there would be only one column.']], answer: 0 }
    ],
      solution: `SELECT CAST(JULIANDAY(delivered) - JULIANDAY(order_date) AS INTEGER) AS days,
       COUNT(*) AS parcels
FROM orders
WHERE delivered IS NOT NULL
GROUP BY days
ORDER BY days;`
    },
    {
      id: 'bands-buckets-3',
      title: 'Good band or bad band?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good limits', 'Bad limits'],
      items: [
      { text: 'under 18, 18 to 64, 65 and older, for ticket prices', bucket: 'Good limits', why: 'These are exactly the limits of the price list.' },
      { text: '$0, $25, $50, $75, for a histogram of orders', bucket: 'Good limits', why: 'Equal steps, round numbers.' },
      { text: '$0 to $10, $10 to $20, $15 to $30', bucket: 'Bad limits', why: 'They overlap. An order of $17 would be in two bands.' },
      { text: 'under $1,000 and from $1,000, for orders in a plant shop', bucket: 'Bad limits', why: 'Everything falls into the first one.' },
      { text: '$0 to $17.30, $17.30 to $34.60', bucket: 'Bad limits', why: 'Nobody can remember that.' }
    ]
    }
  ],
  quiz: [
    { q: 'In which band is an order of exactly $25 with <code>WHEN amount &lt; 25 THEN \'B\' WHEN amount &lt; 50 THEN \'C\'</code>?', options: ['B', 'C', 'In both', 'In none'], answer: 1, explain: '25 isn\'t smaller than 25, so the second condition decides.' },
    { q: 'How do you group values into steps of 10?', options: ['<code>ROUND(amount, 10)</code>', '<code>CAST(amount / 10 AS INTEGER) * 10</code>', '<code>amount % 10</code>', '<code>LEFT(amount, 1)</code>'], answer: 1, explain: 'It cuts off the decimals and multiplies back: 27.41 becomes 20.' },
    { q: 'Why do names of bands often begin with a number, such as "2: $10 to $25"?', options: ['For the total', 'Databases require it', 'So that sorting by the name gives the right order', 'To save space'], answer: 2, explain: 'As a text, "$100" comes before "$25".' }
  ],
  project:
  {
    id: 'bands-buckets-p',
    title: 'How often do they come?',
    instructions: `<p>Ida wants to divide the customers by the number of their complete orders. The bands: <code>1 order</code>, <code>2 to 3</code>, <code>4 to 9</code>, <code>10 and more</code>.</p>
<p>Columns: <code>band</code>, <code>customers</code>, <code>orders</code> (all orders of these customers) and <code>share</code>: their share of all these orders in percent, 1 decimal. In the order given above. Only orders with a customer.</p>`,
    kind: 'sql',
    start: "WITH per_customer AS (\n  SELECT customer_id, COUNT(*) AS n\n  FROM orders\n  WHERE status = 'complete' AND customer_id IS NOT NULL\n  GROUP BY customer_id\n)\nSELECT *\nFROM per_customer\nLIMIT 10;", tables: ['orders', 'customers'],
    goals: [
    { t: 'Four bands in the right order', sql: `WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS n
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
), banded AS (
  SELECT CASE WHEN n = 1 THEN '1 order' WHEN n <= 3 THEN '2 to 3' WHEN n <= 9 THEN '4 to 9' ELSE '10 and more' END AS band, n
  FROM per_customer
)
SELECT band, COUNT(*) AS customers, SUM(n) AS orders,
       ROUND(100.0 * SUM(n) / SUM(SUM(n)) OVER (), 1) AS share
FROM banded
GROUP BY band
ORDER BY MIN(n);`, ordered: true }
  ],
    hint: 'Sorting by the name would put "10 and more" first. <code>ORDER BY MIN(n)</code> sorts by the smallest number in the band.',
    solution: `WITH per_customer AS (
  SELECT customer_id, COUNT(*) AS n
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
), banded AS (
  SELECT CASE WHEN n = 1 THEN '1 order' WHEN n <= 3 THEN '2 to 3' WHEN n <= 9 THEN '4 to 9' ELSE '10 and more' END AS band, n
  FROM per_customer
)
SELECT band, COUNT(*) AS customers, SUM(n) AS orders,
       ROUND(100.0 * SUM(n) / SUM(SUM(n)) OVER (), 1) AS share
FROM banded
GROUP BY band
ORDER BY MIN(n);`
  }
});
