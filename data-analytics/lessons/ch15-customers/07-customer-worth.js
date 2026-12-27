window.LESSONS.push({
  id: 'customer-worth',
  title: 'What a customer is worth',
  summary: 'A simple lifetime value, and its limits.',
  sections: [
    {
      heading: 'The question behind it',
      html: `
<p>How much may a new customer cost? Ida could pay $12 per customer on Instagram. If a customer brings only $9 profit in total, each new one is a loss. If it is $40, she should spend more.</p>
<p><b>Lifetime value (LTV)</b>: the gross profit that a customer brings over the whole time.</p>
<p>Three ways, from simple to better:</p>
<ol><li><b>With an assumption</b>: average order × margin × purchases per year × years. Quick, but the years are guessed.</li><li><b>With churn</b>: profit per month ÷ churn. For subscriptions.</li><li><b>By observation</b>: take a cohort that is old enough, and add up what it has really brought after 12 months. No guessing, but only for the past.</li></ol>
`
    },
    {
      heading: 'LTV and CAC',
      html: `
<ul><li><b>LTV ÷ CAC</b> should be clearly above 1. Many companies aim for 3, since wages and rent have to be paid from it as well.</li><li><b>Payback time</b>: after how many months has the customer brought in what they cost? Until then, you lend money. A small company can go bankrupt with excellent customers whose payback takes two years.</li></ul>
`
    },
    {
      heading: 'The limits',
      html: `
<ul><li>An <b>average</b> hides that most bring little and a few bring a lot. The best 10% bring 40%.</li><li>Old cohorts came through other channels. New customers may be different.</li><li>Profit in three years is worth less than profit today, and less certain.</li><li>Always gross <b>profit</b>, never sales. Sales make every customer look good.</li></ul>
<p>So give a range, and say how long you have looked: "$46 profit in the first 12 months, observed".</p>
`,
      tip: 'The observed 12-month value is the number I would trust. Whoever shows a "lifetime" of 7 years in a company that is 3 years old is guessing.'
    }
  ],
  exercises: [
    {
      id: 'customer-worth-1',
      title: 'What do they bring in a year?',
      instructions: `<p>Take the customers whose first purchase was in the first half of 2025, and add up what they brought within <b>365 days</b> after it. One row: <code>customers</code>, <code>sales</code> per customer and <code>profit</code> per customer (both rounded to 2 decimals).</p>
<p>Profit = sales − quantity × cost.</p>`,
      kind: 'sql',
      start: "WITH first AS (\n  SELECT customer_id, MIN(order_date) AS started\n  FROM orders\n  WHERE status = 'complete' AND customer_id IS NOT NULL\n  GROUP BY customer_id\n)\nSELECT *\nFROM first\nWHERE started BETWEEN '2025-01-01' AND '2025-06-30'\nLIMIT 10;", tables: ['orders', 'order_lines', 'products'],
      goals: [
      { t: 'The observed value of the first year', sql: `WITH first AS (
  SELECT customer_id, MIN(order_date) AS started
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT COUNT(DISTINCT f.customer_id) AS customers,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT f.customer_id), 2) AS sales,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount) - l.quantity * p.cost) / COUNT(DISTINCT f.customer_id), 2) AS profit
FROM first AS f
JOIN orders AS o ON o.customer_id = f.customer_id AND o.status = 'complete'
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE f.started BETWEEN '2025-01-01' AND '2025-06-30'
  AND JULIANDAY(o.order_date) - JULIANDAY(f.started) < 365;` }
    ],
      ask: [
      { q: 'Why not the customers from the second half of 2025 as well?', options: [['They haven\'t had a full year yet, and would pull the value down', 'Same age for everybody, as with cohorts.'], ['They bought too much at Christmas', 'Then one would leave out every year.'], ['There are too few of them', 'There are over 500.']], answer: 0 }
    ],
      hint: 'Join <code>first</code> with <code>orders</code>, and only keep orders for which <code>JULIANDAY(order_date) - JULIANDAY(started) &lt; 365</code>.',
      solution: `WITH first AS (
  SELECT customer_id, MIN(order_date) AS started
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT COUNT(DISTINCT f.customer_id) AS customers,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount)) / COUNT(DISTINCT f.customer_id), 2) AS sales,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount) - l.quantity * p.cost) / COUNT(DISTINCT f.customer_id), 2) AS profit
FROM first AS f
JOIN orders AS o ON o.customer_id = f.customer_id AND o.status = 'complete'
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE f.started BETWEEN '2025-01-01' AND '2025-06-30'
  AND JULIANDAY(o.order_date) - JULIANDAY(f.started) < 365;`
    },
    {
      id: 'customer-worth-2',
      title: 'Which channel is worth it?',
      instructions: `<p>Cost per new customer from Chapter 14, and the observed profit of the first 12 months.</p>
<ol><li><code>D2:D4</code>: ratio of value to cost. 2. <code>E2:E4</code>: months until payback (cost ÷ profit per month).</li><li><code>F2:F4</code>: <code>"more"</code> if the ratio is at least 3, <code>"stop"</code> if it is below 1, otherwise <code>"keep"</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `Channel | Cost per customer | Profit in 12 months | Ratio | Payback in months | What to do
Search: houseplants | 15.6 | 48
Instagram | 9.2 | 31
Flyers in Westbury | 31.8 | 28
!format B2:C4 0.00
!format D2:D4 0.0
!format E2:E4 0.0
!width A 180
!width B 150
!width C 160
!width E 150
!input D2:F4`,
      goals: [
      { t: 'The ratio', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('D' + r, '=C' + r + '/B' + r))); } },
      { t: 'The payback time', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('E' + r, '=B' + r + '/(C' + r + '/12)'))); } },
      { t: 'What to do', f: function (s, h) { return (h.vals('F2:F4').join() === 'more,more,stop' && h.f('F2')[0] === '='); } }
    ],
      solution: `D2: =C2/B2
fill D2 to D3:D4
E2: =B2/(C2/12)
fill E2 to E3:E4
F2: =IF(D2>=3,"more",IF(D2<1,"stop","keep"))
fill F2 to F3:F4`
    },
    {
      id: 'customer-worth-3',
      title: 'Twice the budget',
      instructions: `<p>Instagram: ratio 3.4 at $480 a month. Ida doubles the budget. What do you expect?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Twice as many customers at the same price', why: 'Only if the audience were endless.' },
      { text: 'More customers, but each additional one costs more: the easiest ones have already been won', why: 'So raise it in steps, and look at the cost of the <b>additional</b> customers, not of the average.' },
      { text: 'The same number', why: 'Probably a little more.' },
      { text: 'Fewer', why: 'There is no reason for that.' }
    ],
      answer: 1,
      explain: 'The average of the past isn\'t the price of the next one.'
    }
  ],
  quiz: [
    { q: 'Which money belongs into the lifetime value?', options: ['Sales', 'Gross profit', 'Sales plus tax', 'Net profit after tax'], answer: 1, explain: 'From sales, the goods haven\'t been paid yet.' },
    { q: 'LTV $30, CAC $36. What does this mean?', options: ['A good channel', 'Each new customer costs more than they bring', 'Payback after 36 months', 'One needs more customers'], answer: 1, explain: 'With more customers, the loss grows.' },
    { q: 'Why is the observed value of the first 12 months so useful?', options: ['It is the highest number', 'It is measured, not guessed', 'It includes the future', 'It is the same for all'], answer: 1, explain: 'Everything beyond that is an assumption, and must be marked as one.' }
  ],
  project:
  {
    id: 'customer-worth-p',
    title: 'How much may a customer cost?',
    instructions: `<p>Rosa: "Ida wants up to $25 per new customer. Yes or no?" You know: observed gross profit in the first 12 months is about $46 per customer (half of them bring less than $36). Today, a new customer costs $11 on average.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Answer in one sentence', placeholder: '...', rows: 4 }, { label: 'The calculation behind it', placeholder: '...', rows: 4 }, { label: 'What speaks against it', placeholder: '...', rows: 4 }, { label: 'The condition under which you agree', placeholder: '...', rows: 4 }],
    checklist: ['It works with gross profit, not with sales', 'The average is compared with the typical customer (median)', 'Rent and wages are mentioned', 'The condition can be checked: a number and a date'],
    model: `<p><b>Answer.</b> Yes, up to $15 now, and $25 only as a test for eight weeks.</p>
<p><b>Calculation.</b> $46 gross profit in 12 months against $25: 21 remain for wages and rent, a ratio of 1.8. At today's $11 it is 4.2.</p>
<p><b>Against it.</b> The $46 are an average. Half of the customers bring less than $36, and many of them would never pay back $25. And the additional customers are usually less interested than the first ones.</p>
<p><b>Condition.</b> We follow the customers won in these eight weeks separately. If they have brought less than $15 gross profit on average after three months, we go back to $15.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
