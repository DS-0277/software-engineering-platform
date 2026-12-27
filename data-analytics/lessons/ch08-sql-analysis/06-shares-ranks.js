window.LESSONS.push({
  id: 'shares-ranks',
  title: 'Shares, ranks and percentiles',
  summary: 'Top products per shop, share of the total, and the median.',
  sections: [
    {
      heading: 'Share of the total',
      html: `
<p>For "how much of it is Online?" you need two numbers in one row: the part and the whole. A window without anything in the brackets gives the total of <b>all</b> rows:</p>
<p><code>OVER ()</code> is the grand total. <code>OVER (PARTITION BY shop)</code> is the total of the shop. So you get the share of the category <b>within</b> each shop.</p>
`,
      examples: [
        { caption: 'Each shop with its share', noRun: true, lang: 'sql', code: `SELECT shop, sales,
       ROUND(100.0 * sales / SUM(sales) OVER (), 1) AS share
FROM per_shop;` }
      ]
    },
    {
      heading: 'Ranks: three ways with ties',
      html: `
<div class="tbl"><table><tr><th>Sales</th><th><code>ROW_NUMBER</code></th><th><code>RANK</code></th><th><code>DENSE_RANK</code></th></tr><tr><td>90</td><td>1</td><td>1</td><td>1</td></tr><tr><td>70</td><td>2</td><td>2</td><td>2</td></tr><tr><td>70</td><td>3</td><td>2</td><td>2</td></tr><tr><td>50</td><td>4</td><td>4</td><td>3</td></tr></table></div>
<p><code>ROW_NUMBER</code> is for "exactly one per group". With <code>RANK</code>, both get second place, and nobody is third.</p>
<p>The most frequent question of all is <b>the top 3 per group</b>. The rank can't be filtered in the same query, so it needs two steps:</p>
`,
      examples: [
        { caption: 'The top 3 products of each shop', noRun: true, lang: 'sql', code: `SELECT *
FROM (
  SELECT shop, product, sales,
         RANK() OVER (PARTITION BY shop ORDER BY sales DESC) AS place
  FROM per_product
)
WHERE place <= 3;` }
      ]
    },
    {
      heading: 'The median and the percentiles',
      html: `
<p>The average is pulled up by a few large orders. The <b>median</b> is the value in the middle: half lie below, half above. Large databases have <code>PERCENTILE_CONT(0.5)</code> for it. SQLite and MySQL don't have it, so you count yourself: sort, number the rows, take the middle.</p>
<p>With an odd number of rows, both formulas give the same row. With an even number, they give the two in the middle, and <code>AVG</code> takes the mean. It works because whole numbers are divided without a remainder.</p>
`,
      examples: [
        { caption: 'The median without a special function', noRun: true, lang: 'sql', code: `WITH numbered AS (
  SELECT amount,
         ROW_NUMBER() OVER (ORDER BY amount) AS n,
         COUNT(*) OVER () AS total
  FROM order_amounts
)
SELECT AVG(amount) AS median
FROM numbered
WHERE n IN ((total + 1) / 2, (total + 2) / 2);` }
      ],
      tip: '<code>NTILE(4) OVER (ORDER BY amount)</code> divides the rows into four groups of equal size. It is the quickest way to "the best quarter of the customers".'
    }
  ],
  exercises: [
    {
      id: 'shares-ranks-1',
      title: 'The top 3 of each shop',
      instructions: `<p>For the first half of 2026: <code>shop</code>, <code>product</code>, <code>sales</code> (0 decimals), <code>place</code>. Only places 1 to 3, sorted by <code>shop</code> and <code>place</code>.</p>`,
      kind: 'sql',
      start: "WITH per_product AS (\n  SELECT s.shop, p.product,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  JOIN products AS p ON p.product_id = l.product_id\n  JOIN shops AS s ON s.shop_id = o.shop_id\n  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'\n  GROUP BY s.shop, p.product\n)\nSELECT *\nFROM per_product\nORDER BY sales DESC\nLIMIT 3;",
      goals: [
      { t: 'Twelve rows: three for each shop', sql: `WITH per_product AS (
  SELECT s.shop, p.product,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY s.shop, p.product
), ranked AS (
  SELECT shop, product, sales,
         RANK() OVER (PARTITION BY shop ORDER BY sales DESC) AS place
  FROM per_product
)
SELECT shop, product, ROUND(sales) AS sales, place
FROM ranked
WHERE place <= 3
ORDER BY shop, place;`, ordered: true }
    ],
      hint: '<code>LIMIT 3</code> gives three rows altogether. You need <code>RANK() OVER (PARTITION BY shop ORDER BY sales DESC)</code> and a filter one step further outside.',
      solution: `WITH per_product AS (
  SELECT s.shop, p.product,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-01-01'
  GROUP BY s.shop, p.product
), ranked AS (
  SELECT shop, product, sales,
         RANK() OVER (PARTITION BY shop ORDER BY sales DESC) AS place
  FROM per_product
)
SELECT shop, product, ROUND(sales) AS sales, place
FROM ranked
WHERE place <= 3
ORDER BY shop, place;`
    },
    {
      id: 'shares-ranks-2',
      title: 'Which kind of rank?',
      instructions: `<p>You need for each customer exactly their <b>latest</b> order. Some have ordered twice on the same day. Which function?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'ROW_NUMBER, sorted by date and then by order number, then number = 1', why: 'Always exactly one row per customer, and always the same one.' },
      { text: 'MAX(order_date)', why: 'This gives the date, but not the order with all its columns.' },
      { text: 'DENSE_RANK, then place = 1', why: 'The same problem as with RANK.' },
      { text: 'RANK, then place = 1', why: 'On a day with two orders, both get place 1, and the customer appears twice.' }
    ],
      answer: 0,
      explain: 'A second column in ORDER BY decides ties. Without it the database may choose a different row each time.'
    }
  ],
  quiz: [
    { q: 'What does <code>SUM(sales) OVER ()</code> give?', options: ['The grand total, in every row', 'The running total', 'An error, because the brackets are empty', 'The sum per group'], answer: 0, explain: 'With it, each row can be divided by the whole.' },
    { q: 'Two products share second place. Which numbers does <code>RANK</code> give?', options: ['1, 2, 3, 4', '1, 2, 2, 4', '1, 2, 2, 3', '1, 1, 2, 3'], answer: 1, explain: '<code>DENSE_RANK</code> would go on with 3.' },
    { q: 'Why does "top 3 per shop" need two steps?', options: ['To be faster', 'A window function is worked out after <code>WHERE</code>, so its result can only be filtered further outside', 'Because of the ties', '<code>LIMIT</code> needs a <code>WITH</code>'], answer: 1, explain: 'First number, then filter.' }
  ],
  project:
  {
    id: 'shares-ranks-p',
    title: 'The middle order',
    instructions: `<p>Ida prices a gift voucher. She wants to know what a <b>typical</b> order is, for each shop. Write a query for June 2026, complete orders: <code>shop</code>, <code>average</code> and <code>median</code> of the order amount, both rounded to 2 decimals, sorted by <code>shop</code>.</p>`,
    kind: 'sql',
    start: "WITH amounts AS (\n  SELECT s.shop, o.order_id,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  JOIN shops AS s ON s.shop_id = o.shop_id\n  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'\n  GROUP BY s.shop, o.order_id\n)\nSELECT shop, ROUND(AVG(amount), 2) AS average\nFROM amounts\nGROUP BY shop\nORDER BY shop;",
    goals: [
    { t: 'Average and median for the four shops', sql: `WITH amounts AS (
  SELECT s.shop, o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY s.shop, o.order_id
), numbered AS (
  SELECT shop, amount,
         ROW_NUMBER() OVER (PARTITION BY shop ORDER BY amount) AS n,
         COUNT(*) OVER (PARTITION BY shop) AS total
  FROM amounts
)
SELECT shop, ROUND(AVG(amount), 2) AS average,
       ROUND(AVG(CASE WHEN n IN ((total + 1) / 2, (total + 2) / 2) THEN amount END), 2) AS median
FROM numbered
GROUP BY shop
ORDER BY shop;`, ordered: true }
  ],
    ask: [
    { q: 'Which value is right for "a voucher that covers a typical order"?', options: [['The median: half of the orders cost no more than this', 'This is what "typical" means.'], ['The largest order', 'That is the least typical one.'], ['The average, because it is higher', 'It is pulled up by a few large orders.']], answer: 0 }
  ],
    hint: 'Number the orders <b>per shop</b>: <code>ROW_NUMBER() OVER (PARTITION BY shop ORDER BY amount)</code> and <code>COUNT(*) OVER (PARTITION BY shop)</code>. In the last step, <code>AVG(CASE WHEN n IN (...) THEN amount END)</code>.',
    solution: `WITH amounts AS (
  SELECT s.shop, o.order_id,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS amount
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN shops AS s ON s.shop_id = o.shop_id
  WHERE o.status = 'complete' AND o.order_date >= '2026-06-01'
  GROUP BY s.shop, o.order_id
), numbered AS (
  SELECT shop, amount,
         ROW_NUMBER() OVER (PARTITION BY shop ORDER BY amount) AS n,
         COUNT(*) OVER (PARTITION BY shop) AS total
  FROM amounts
)
SELECT shop, ROUND(AVG(amount), 2) AS average,
       ROUND(AVG(CASE WHEN n IN ((total + 1) / 2, (total + 2) / 2) THEN amount END), 2) AS median
FROM numbered
GROUP BY shop
ORDER BY shop;`
  }
});
