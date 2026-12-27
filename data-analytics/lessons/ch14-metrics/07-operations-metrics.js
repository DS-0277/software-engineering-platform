window.LESSONS.push({
  id: 'operations-metrics',
  title: 'Operations metrics',
  summary: 'Stock turns, days of cover, waste, on-time delivery.',
  sections: [
    {
      heading: 'Money on the shelf',
      html: `
<p>Stock is money that is standing around. In a plant shop, it also dies. Too little is just as bad: whoever finds an empty shelf goes elsewhere.</p>
<ul><li><b>Days of cover</b> = stock ÷ sales per day. "The geraniums last for another 37 days."</li><li><b>Stock turns</b> = cost of goods sold in a year ÷ average stock at cost. "The stock is sold six times a year."</li><li><b>Waste</b> = thrown away ÷ received, in percent</li><li><b>Out of stock</b> = share of days on which a product was missing</li></ul>
<p>Days of cover must be compared with the <b>delivery time</b>. If the supplier needs 10 days and there is stock for 6, it is already too late.</p>
`
    },
    {
      heading: 'Reliable delivery',
      html: `
<ul><li><b>On time</b>: delivered by the promised day ÷ all deliveries.</li><li><b>In full</b>: complete ÷ all deliveries.</li><li><b>OTIF</b> (on time, in full): both at once.</li></ul>
<p>Two rates of 90% each can give an OTIF of only 81%. If three parts must fit, it is 73%. Chains are weaker than their links.</p>
<p>And the promise is part of the metric: whoever promises 10 days is always on time.</p>
`,
      tip: 'For stock, never add up the end of each month. Stock is a level, not a flow: take the <b>average</b> or the last value.'
    }
  ],
  exercises: [
    {
      id: 'operations-metrics-1',
      title: 'What must be ordered?',
      instructions: `<p>Stock on 30 June, and the pieces sold from April to June (91 days). Delivery takes <code>B9</code> days.</p>
<ol><li><code>D2:D7</code>: sold per day.</li><li><code>E2:E7</code>: days of cover. If nothing is there, 0.</li><li><code>F2:F7</code>: <code>"order"</code> if the cover is <b>not longer</b> than the delivery time plus 7 days of safety, <code>"too much"</code> if it is over 30 days, otherwise <code>"ok"</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `Product | Sold in 91 days | Stock | Per day | Days of cover | What to do
Geranium | 803 | 328
Moth orchid | 89 | 0
Pruning shears | 97 | 10
Strawberry plant | 580 | 111
Snake plant | 114 | 17
Plant food | 345 | 127
.
Delivery time in days | 7
!format D2:D7 0.0
!format E2:E7 0
!width A 170
!width B 130
!width E 120
!width F 110
!input D2:F7`,
      goals: [
      { t: 'Sold per day', f: function (s, h) { return (['2', '4', '7'].every((r) => h.is('D' + r, '=B' + r + '/91'))); } },
      { t: 'Days of cover', f: function (s, h) { return (['2', '3', '4', '5', '6', '7'].every((r) => h.is('E' + r, '=C' + r + '/(B' + r + '/91)', { within: 0.51 }))); } },
      { t: 'What to do, with the delivery time from B9', f: function (s, h) { return (h.vals('F2:F7').join() === 'too much,order,order,ok,order,too much' && /\$?B\$?9/.test(h.f('F2'))); } }
    ],
      ask: [
      { q: 'Geraniums last for 37 days. It is 30 June. What does the number not know?', options: [['That there are 328 pieces', 'It knows this.'], ['The price', 'It isn\'t needed for the cover.'], ['That the geranium season is ending: in July far fewer are sold than from April to June', 'The cover looks back. In truth, it is even longer. For seasonal goods, use the same weeks of last year.']], answer: 2 }
    ],
      solution: `D2: =B2/91
fill D2 to D3:D7
E2: =C2/D2
fill E2 to E3:E7
F2: =IF(E2<=$B$9+7,"order",IF(E2>30,"too much","ok"))
fill F2 to F3:F7`
    },
    {
      id: 'operations-metrics-2',
      title: 'Better on paper',
      instructions: `<p>Since the change of the promise from "2 to 3 days" to "within a week", 99% of the parcels are on time, before it was 82%. The parcels take as long as before. What do you report?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, the number is right', why: 'It is right and misleads.' },
      { text: 'Punctuality has risen to 99%', why: 'The definition has changed, not the delivery.' },
      { text: 'The promise was changed. Median delivery time is unchanged at 2 days, one in ten takes 5 or more', why: 'And the break belongs into the chart as a note.' }
    ],
      answer: 2,
      explain: 'If the ruler changes, you may not compare before and after.'
    }
  ],
  quiz: [
    { q: 'Stock 60, sales of 5 per day, delivery takes 10 days. How urgent is it?', options: ['Not at all, 60 are a lot', 'Order now: 12 days of cover, 10 of delivery', 'Too late', 'That can\'t be said'], answer: 1, explain: 'Two days of air, and one delay uses them up.' },
    { q: '95% on time and 95% complete. How high can OTIF be at least and at most?', options: ['Between 90% and 95%', 'Exactly 95%', '190%', '47.5%'], answer: 0, explain: 'If the mistakes fall on different parcels, 90%. If they are the same ones, 95%. If they are independent, 90.25%.' },
    { q: 'Stock at the end of the months: 100, 120, 80. How high was the stock in the quarter?', options: ['300', '100 on average, 80 at the end', '120', '0'], answer: 1, explain: 'Levels aren\'t added up.' }
  ],
  project:
  {
    id: 'operations-metrics-p',
    title: 'The shelf report',
    instructions: `<p>Omar wants the ten products with the longest cover on 30 June 2026. Columns: <code>product</code>, <code>units</code> (stock on <code>2026-06-30</code>), <code>sold</code> (pieces from 1 April to 30 June, complete orders) and <code>days</code> (units / (sold / 91), rounded to whole days). Longest first, 10 rows.</p>`,
    kind: 'sql',
    start: "SELECT stock_date, product_id, units\nFROM stock\nWHERE stock_date = '2026-06-30'\nLIMIT 5;", tables: ['stock', 'products', 'orders', 'order_lines'],
    goals: [
    { t: 'Ten products with the longest cover', sql: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS sold
  FROM order_lines AS l
  JOIN orders AS o ON o.order_id = l.order_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-04-01' AND '2026-06-30'
  GROUP BY l.product_id
)
SELECT p.product, k.units, s.sold, CAST(ROUND(k.units / (s.sold / 91.0)) AS INTEGER) AS days
FROM stock AS k
JOIN sold AS s ON s.product_id = k.product_id
JOIN products AS p ON p.product_id = k.product_id
WHERE k.stock_date = '2026-06-30'
ORDER BY k.units / (s.sold / 91.0) DESC
LIMIT 10;`, ordered: true }
  ],
    hint: 'First sum up the sales per product in a CTE. If you join stock and order lines directly, the stock is repeated.',
    solution: `WITH sold AS (
  SELECT l.product_id, SUM(l.quantity) AS sold
  FROM order_lines AS l
  JOIN orders AS o ON o.order_id = l.order_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-04-01' AND '2026-06-30'
  GROUP BY l.product_id
)
SELECT p.product, k.units, s.sold, CAST(ROUND(k.units / (s.sold / 91.0)) AS INTEGER) AS days
FROM stock AS k
JOIN sold AS s ON s.product_id = k.product_id
JOIN products AS p ON p.product_id = k.product_id
WHERE k.stock_date = '2026-06-30'
ORDER BY k.units / (s.sold / 91.0) DESC
LIMIT 10;`
  }
});
