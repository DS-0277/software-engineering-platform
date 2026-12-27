window.LESSONS.push({
  id: 'groups-hide',
  title: 'When groups hide the truth',
  summary: 'Simpson\'s paradox, mix effects, and always checking the parts.',
  sections: [
    {
      heading: 'Better in every part, worse in total',
      html: `
<p>Two greenhouses sow seeds. Greenhouse A is better with easy seeds <b>and</b> better with difficult seeds. In total, more seeds come up in greenhouse B. How is this possible?</p>
<p>Greenhouse A gets mostly the difficult seeds. Its total is a mixture with many difficult ones, that of B with many easy ones. The totals don't compare the greenhouses, but the <b>mixtures</b>.</p>
<p>This is called <b>Simpson's paradox</b>. It isn't a trick with numbers and not rare either: it shows up wherever groups of different sizes are thrown together.</p>
`
    },
    {
      heading: 'The mix effect',
      html: `
<p>The smaller brother of the paradox happens every day. The <b>average order</b> falls from $32 to $29. Do people buy less? Not necessarily:</p>
<div class="tbl"><table><tr><th></th><th>Shops</th><th>Online</th><th>Together</th></tr><tr><td>2025</td><td>300 orders at $35</td><td>100 at $23</td><td>$32.00</td></tr><tr><td>2026</td><td>300 orders at $36</td><td>300 at $24</td><td>$30.00</td></tr></table></div>
<p>Both have risen by one dollar. The total has fallen, because there are now more of the small online orders. The <b>mix</b> has changed, not the behaviour.</p>
<p>Whenever an average or a rate changes, ask: have the <b>parts</b> changed, or their <b>weights</b>?</p>
`
    },
    {
      heading: 'Which number is right?',
      html: `
<p>That depends on the question:</p>
<ul><li>"Which greenhouse should get the next difficult seeds?" The parts: A.</li><li>"How many plants came up?" The total.</li><li>"Do the customers buy less per order?" The parts: no.</li></ul>
<p>There is no rule that always holds. But there is a habit that always helps: <b>before you explain a total, split it up once</b>, by shop, product, customer group, month.</p>
`,
      tip: 'Three splits are enough for a start: by place, by product, by kind of customer. If the parts say the same as the total, you can sleep well.'
    }
  ],
  exercises: [
    {
      id: 'groups-hide-1',
      title: 'The average order falls. Really?',
      instructions: `<p>In 2025 and 2026 there were orders in the shops and online. Work out:</p>
<ol><li><code>D2:D5</code>: the sales.</li><li><code>C8</code> and <code>C9</code>: the average order of the whole company in 2025 and in 2026.</li><li><code>C10</code>: the average order in 2026 <b>if the mix had stayed as in 2025</b> (300 shop orders, 100 online, but with the values of 2026).</li></ol>`,
      kind: 'sheet',
      sheet: `Year and kind | Orders | Average order | Sales
2025 shops | 300 | 35
2025 online | 100 | 23
2026 shops | 300 | 36
2026 online | 300 | 24
.
. | . | Average order
Company 2025
Company 2026
2026 with the mix of 2025
!format D2:D5 #,##0
!format C8:C10 $0.00
!width A 220
!width C 120
!input D2:D5
!input C8:C10`,
      goals: [
      { t: 'The sales of the four groups', f: function (s, h) { return (h.is('D2', 10500) && h.is('D3', 2300) && h.is('D4', 10800) && h.is('D5', 7200)); } },
      { t: 'The company in both years', f: function (s, h) { return (h.is('C8', 32) && h.is('C9', 30)); } },
      { t: '2026 with the old mix', f: function (s, h) { return (h.is('C10', 33)); } }
    ],
      ask: [
      { q: 'What do you tell Rosa?', options: [['"The average order is $30, everything is fine."', 'She will ask why it was $32 last year.'], ['"Our customers buy less and less."', 'In both groups they buy more than before.'], ['"Shop customers and online customers each spend a dollar more. The total falls because there are three times as many online orders."', 'Both the number and the reason.']], answer: 2 }
    ],
      hint: 'Company = all sales of a year divided by all orders of this year. For the old mix: <code>(300*36 + 100*24) / 400</code>.',
      solution: `D2: =B2*C2
fill D2 to D3:D5
C8: =SUM(D2:D3)/SUM(B2:B3)
C9: =SUM(D4:D5)/SUM(B4:B5)
C10: =(B2*C4+B3*C5)/(B2+B3)`
    },
    {
      id: 'groups-hide-2',
      title: 'Which doctor is better?',
      instructions: `<p>Doctor A: 80% of the operations successful. Doctor B: 90%. You have a difficult illness. With difficult cases, A has a success rate of 70%, B of 50%. Whom do you choose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It doesn\'t matter', why: '20 percentage points difference with your kind of case.' },
      { text: 'The average of both', why: 'You need one doctor, not a mixture.' },
      { text: 'B, with 90% in total', why: 'B mostly gets easy cases. That lifts the total.' },
      { text: 'A, since your case is a difficult one', why: 'The question decides which number counts.' }
    ],
      answer: 3,
      explain: 'The total mixes easy and difficult cases, and each doctor has another mixture.'
    }
  ],
  quiz: [
    { q: 'A rate falls in total, but rises in each group. What is the reason?', options: ['A mistake in the calculation', 'The groups have different sizes than before', 'The groups are too small', 'Rounding'], answer: 1, explain: 'The weights have moved to the group with the lower rate.' },
    { q: 'What do you do before you explain a change in a total?', options: ['Look for the culprit', 'Round it', 'Split it by one or two groups', 'Wait for a month'], answer: 2, explain: 'If the parts say something else, the total has a mix effect.' },
    { q: 'Is the total always the wrong number?', options: ['Yes', 'No, it depends on the question', 'Only with more than two groups', 'Only with percentages'], answer: 1, explain: '"How many plants came up?" can only be answered with the total.' }
  ],
  project:
  {
    id: 'groups-hide-p',
    title: 'Is Station Road weaker everywhere?',
    instructions: `<p>Station Road (shop 3) lost sales in spring 2026. But does this hold for <b>all</b> categories? Compare March to May 2026 with March to May 2025.</p>
<p>One row per category: <code>category</code>, <code>sales_2025</code>, <code>sales_2026</code> (0 decimals) and <code>change</code> in percent (1 decimal). Only shop 3, only complete orders. Sorted by <code>change</code>, the worst first.</p>`,
    kind: 'sql',
    start: "SELECT p.category,\n       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN products AS p ON p.product_id = l.product_id\nWHERE o.shop_id = 3 AND o.status = 'complete'\nGROUP BY p.category;", chart: { type: 'bar', x: 'category', y: 'change' },
    goals: [
    { t: 'Six categories with the change, the worst first', sql: `WITH parts AS (
  SELECT p.category,
         SUM(CASE WHEN o.order_date BETWEEN '2025-03-01' AND '2025-05-31' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS a,
         SUM(CASE WHEN o.order_date BETWEEN '2026-03-01' AND '2026-05-31' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS b
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.shop_id = 3 AND o.status = 'complete'
  GROUP BY p.category
)
SELECT category, ROUND(a) AS sales_2025, ROUND(b) AS sales_2026,
       ROUND(100.0 * (b - a) / a, 1) AS change
FROM parts
ORDER BY 100.0 * (b - a) / a;`, ordered: true }
  ],
    ask: [
    { q: 'All six categories have fallen, and by a similar order of size. What does that speak for?', options: [['For a reason that affects the whole shop, such as fewer visitors', 'The split has ruled out one explanation: it isn\'t the range.'], ['For wrong data', 'Possible, but the other shops look normal.'], ['For a problem with one supplier', 'Then a single category would have fallen.']], answer: 0 }
  ],
    hint: 'Two sums with <code>CASE WHEN</code> for the two periods, in a <code>WITH</code> query. Then the change.',
    solution: `WITH parts AS (
  SELECT p.category,
         SUM(CASE WHEN o.order_date BETWEEN '2025-03-01' AND '2025-05-31' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS a,
         SUM(CASE WHEN o.order_date BETWEEN '2026-03-01' AND '2026-05-31' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS b
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.shop_id = 3 AND o.status = 'complete'
  GROUP BY p.category
)
SELECT category, ROUND(a) AS sales_2025, ROUND(b) AS sales_2026,
       ROUND(100.0 * (b - a) / a, 1) AS change
FROM parts
ORDER BY 100.0 * (b - a) / a;`
  }
});
