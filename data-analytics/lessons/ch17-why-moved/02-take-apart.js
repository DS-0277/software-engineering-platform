window.LESSONS.push({
  id: 'take-apart',
  title: 'Take it apart',
  summary: 'By place, product, customer and step of the metric tree.',
  sections: [
    {
      heading: 'Where is it?',
      html: `
<p>The change is real. Now split it until the spot is found. Two ways, and you need both:</p>
<ul><li><b>By dimensions</b>: shop, product group, channel, new and returning customers, weekday</li><li><b>By the metric tree</b>: visitors × conversion × average order</li></ul>
<p>Ask at each split: <b>does one part carry the change, or all of them equally?</b> If all fall equally, it is something general: season, weather, prices, tracking. If one part falls alone, go into it and split again.</p>
`
    },
    {
      heading: 'How much does each part contribute?',
      html: `
<p>Don't look at the percentages alone. A tiny group with −60% can be unimportant.</p>
<p><code>contribution = change of the part ÷ total before</code></p>
<p>March to May, 2025 to 2026:</p>
<div class="tbl"><table><tr><th>Shop</th><th>Before</th><th>After</th><th>Change</th><th>In percent</th><th>Contribution</th></tr><tr><td>Harbour Street</td><td>20,361</td><td>20,643</td><td>+282</td><td>+1%</td><td>+0.5 points</td></tr><tr><td>Mill Lane</td><td>15,830</td><td>16,011</td><td>+181</td><td>+1%</td><td>+0.3</td></tr><tr><td>Station Road</td><td>10,257</td><td>6,664</td><td>−3,593</td><td>−35%</td><td>−6.1</td></tr><tr><td>Online</td><td>12,419</td><td>20,353</td><td>+7,934</td><td>+64%</td><td>+13.5</td></tr><tr><td><b>Total</b></td><td>58,867</td><td>63,671</td><td>+4,804</td><td><b>+8.2%</b></td><td><b>+8.2</b></td></tr></table></div>
<p>The contributions add up to the total. And look: <b>a total of +8% hides a shop at −35%.</b> That is why you also split when everything seems fine.</p>
`,
      tip: 'Sort the parts by the size of their contribution, both ends first. The two largest usually tell 80% of the story.'
    }
  ],
  exercises: [
    {
      id: 'take-apart-1',
      title: 'Down one more level',
      instructions: `<p>Station Road lost $3,593 from March to May. Which product groups? One row per <code>category</code> with <code>before</code> (2025), <code>after</code> (2026), <code>change</code> (all rounded) and sorted by <code>change</code>, largest loss first. Only shop 3, only complete orders.</p>`,
      kind: 'sql',
      start: "SELECT p.category,\n       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nJOIN products AS p ON p.product_id = l.product_id\nWHERE o.status = 'complete' AND o.shop_id = 3\n  AND o.order_date BETWEEN '2025-03-01' AND '2025-05-31'\nGROUP BY p.category;", chart: { type: 'bar', x: 'category', y: 'change' },
      goals: [
      { t: 'Six groups with their change', sql: `WITH parts AS (
  SELECT p.category,
         SUM(CASE WHEN o.order_date < '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS b,
         SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS a
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.shop_id = 3
    AND (o.order_date BETWEEN '2025-03-01' AND '2025-05-31' OR o.order_date BETWEEN '2026-03-01' AND '2026-05-31')
  GROUP BY p.category
)
SELECT category, ROUND(b) AS before, ROUND(a) AS after, ROUND(a - b) AS change
FROM parts
ORDER BY a - b;`, ordered: true }
    ],
      ask: [
      { q: 'All six groups have lost. What does this tell you?', options: [['It isn\'t about the products, but about the shop: fewer people, or they buy less', 'So go on with the metric tree: orders and average order.'], ['One group was forgotten', 'There are six groups.'], ['The products are to blame', 'Then only some of them would fall.']], answer: 0 }
    ],
      solution: `WITH parts AS (
  SELECT p.category,
         SUM(CASE WHEN o.order_date < '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS b,
         SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) ELSE 0 END) AS a
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.shop_id = 3
    AND (o.order_date BETWEEN '2025-03-01' AND '2025-05-31' OR o.order_date BETWEEN '2026-03-01' AND '2026-05-31')
  GROUP BY p.category
)
SELECT category, ROUND(b) AS before, ROUND(a) AS after, ROUND(a - b) AS change
FROM parts
ORDER BY a - b;`
    },
    {
      id: 'take-apart-2',
      title: 'And along the tree',
      instructions: `<p>Station Road, March to May. Is it the number of orders or their size?</p>
<ol><li><code>B4:C4</code>: average order. <code>D2:D5</code>: change in percent.</li><li><code>B8</code>: what the fall in <b>orders</b> alone costs: (orders after − orders before) × average order <b>before</b>.</li><li><code>B9</code>: what the change in the average order brings: (average after − average before) × orders <b>after</b>.</li><li><code>B10</code>: the sum of both. It must be the change in sales.</li></ol>`,
      kind: 'sheet',
      sheet: ` | 2025 | 2026 | Change
Sales | 10257 | 6664
Orders | 411 | 242
Average order | |
Days open | 79 | 79
.
Part | Dollars
Fewer orders |
Different average order |
Together |
!format B2:C2 #,##0
!format B4:C4 0.00
!format D2:D5 0.0%
!format B8:B10 #,##0
!width A 200
!input B4:C4
!input D2:D5
!input B8:B10`,
      goals: [
      { t: 'The average order and the changes', f: function (s, h) { return (h.is('B4', '=B2/B3') && h.is('C4', '=C2/C3') && ['2', '3', '4', '5'].every((r) => h.is('D' + r, '=C' + r + '/B' + r + '-1'))); } },
      { t: 'The part of the orders', f: function (s, h) { return (h.is('B8', '=(C3-B3)*B2/B3', { within: 1 })); } },
      { t: 'The part of the average order', f: function (s, h) { return (h.is('B9', '=(C2/C3-B2/B3)*C3', { within: 1 })); } },
      { t: 'The sum is right', f: function (s, h) { return (h.is('B10', '=C2-B2', { within: 1 })); } }
    ],
      ask: [
      { q: 'What do you know now?', options: [['41% fewer orders, on the same number of open days. Those who came even spent a little more', 'So fewer people came in. Now somebody has to ask: what kept them from coming? In March, the road in front of the shop was dug up.'], ['People buy less per visit', 'The average order has risen.'], ['The shop was closed more often', '79 days in both years.']], answer: 0 }
    ],
      solution: `B4: =B2/B3
C4: =C2/C3
D2: =C2/B2-1
fill D2 to D3:D5
B8: =(C3-B3)*B4
B9: =(C4-B4)*C3
B10: =B8+B9`
    },
    {
      id: 'take-apart-3',
      title: 'Everything falls a little',
      instructions: `<p>Sales: −9%. All shops between −8% and −10%, all product groups, all weekdays. What does this suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Something that affects all: weather, a price change, a holiday, or the recording', why: 'So don\'t go on splitting, but look at the calendar and the change log.' },
      { text: 'Chance', why: 'Chance would spread unevenly.' },
      { text: 'Split further, by colour of the pots', why: 'If four splits show nothing, the fifth won\'t either.' },
      { text: 'One shop is to blame', why: 'All of them are falling.' }
    ],
      answer: 0,
      explain: 'Everywhere the same: a general cause. Only one spot: a local one.'
    }
  ],
  quiz: [
    { q: 'One group: −60%, but only 2% of sales. The total: −9%. How important is it?', options: ['It explains everything', 'It explains about 1.2 of the 9 points', 'It doesn\'t matter at all', 'It explains 60%'], answer: 1, explain: 'Contribution = change ÷ total before.' },
    { q: 'The total is +8%. Why split at all?', options: ['For the sake of completeness', 'Because good and bad parts can hide each other', 'It isn\'t necessary', 'To make it look worse'], answer: 1, explain: 'Online grew, Station Road lost a third.' },
    { q: 'All parts fall by the same percentage. Where do you go on looking?', options: ['In the largest part', 'At something that affects everyone: calendar, price, recording', 'In the smallest part', 'Nowhere'], answer: 1, explain: 'A local cause would show locally.' }
  ],
  project:
  {
    id: 'take-apart-p',
    title: 'New or returning?',
    instructions: `<p>Another way to take the total apart: customers. For March to May 2026, one row per <code>kind</code> with <code>orders</code> and <code>sales</code> (rounded): <code>new</code> (the first complete order of this customer lies in this period and <b>is</b> this order's date), <code>returning</code> (the customer had bought before this date) and <code>unknown</code> (no customer number). Only complete orders. Sorted by sales, highest first.</p>`,
    kind: 'sql',
    start: "WITH first AS (\n  SELECT customer_id, MIN(order_date) AS first_date\n  FROM orders\n  WHERE status = 'complete' AND customer_id IS NOT NULL\n  GROUP BY customer_id\n)\nSELECT o.order_id, o.order_date, o.customer_id, f.first_date\nFROM orders AS o\nLEFT JOIN first AS f ON f.customer_id = o.customer_id\nWHERE o.status = 'complete' AND o.order_date BETWEEN '2026-03-01' AND '2026-05-31'\nLIMIT 10;", chart: { type: 'bar', x: 'kind', y: 'sales' },
    goals: [
    { t: 'Three kinds of orders', sql: `WITH first AS (
  SELECT customer_id, MIN(order_date) AS first_date
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT CASE WHEN o.customer_id IS NULL THEN 'unknown'
            WHEN f.first_date = o.order_date THEN 'new'
            ELSE 'returning' END AS kind,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
LEFT JOIN first AS f ON f.customer_id = o.customer_id
WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-03-01' AND '2026-05-31'
GROUP BY kind
ORDER BY sales DESC;`, ordered: true }
  ],
    hint: '<code>CASE WHEN o.customer_id IS NULL THEN \'unknown\' WHEN f.first_date = o.order_date THEN \'new\' ELSE \'returning\' END</code>',
    solution: `WITH first AS (
  SELECT customer_id, MIN(order_date) AS first_date
  FROM orders
  WHERE status = 'complete' AND customer_id IS NOT NULL
  GROUP BY customer_id
)
SELECT CASE WHEN o.customer_id IS NULL THEN 'unknown'
            WHEN f.first_date = o.order_date THEN 'new'
            ELSE 'returning' END AS kind,
       COUNT(DISTINCT o.order_id) AS orders,
       ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
LEFT JOIN first AS f ON f.customer_id = o.customer_id
WHERE o.status = 'complete' AND o.order_date BETWEEN '2026-03-01' AND '2026-05-31'
GROUP BY kind
ORDER BY sales DESC;`
  }
});
