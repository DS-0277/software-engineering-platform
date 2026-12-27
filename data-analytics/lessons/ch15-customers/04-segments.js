window.LESSONS.push({
  id: 'segments',
  title: 'Customer segments',
  summary: 'Recency, frequency and spend.',
  sections: [
    {
      heading: 'Not everyone gets the same letter',
      html: `
<p>2,919 customers have bought at least once. The best 10% bring <b>40%</b> of the sales, the weakest 10% less than 1%. Treating all of them in the same way means boring the loyal ones and annoying the others.</p>
<p>The oldest and most robust method uses three numbers per customer, <b>RFM</b>:</p>
<ul><li><b>Recency</b>: how many days ago was the last purchase?</li><li><b>Frequency</b>: how many purchases?</li><li><b>Monetary</b>: how much money in total?</li></ul>
<p>From this come groups with a name, and for each group <b>one</b> action.</p>
`
    },
    {
      heading: 'Good segments',
      html: `
<p>A group is only useful if</p>
<ol><li>you would do <b>something different</b> for it</li><li>it is large enough to be worth it</li><li>you can explain the rule in one sentence</li><li>people can move from one group to another, and you notice it</li></ol>
<p>Four to six groups are enough. "Loyal", "new", "one purchase", "fading away", "gone".</p>
<p>And don't confuse a segment with a person: "fading away" is a sentence about dates, not about Jana.</p>
`,
      tip: 'Look at how the groups <b>change</b>: "In June, 40 loyal customers became fading ones" is worth more than the sizes.'
    }
  ],
  exercises: [
    {
      id: 'segments-1',
      title: 'Give them a group',
      instructions: `<p>Twelve customers, reference day 30 June 2026 (<code>H1</code>).</p>
<ol><li><code>D2:D13</code>: days since the last purchase.</li><li><code>E2:E13</code>: the group. The rules in this order: over 365 days <code>gone</code>; over 180 days <code>fading</code>; at least 5 purchases <code>loyal</code>; exactly 1 purchase <code>new</code>; otherwise <code>regular</code>.</li><li><code>H4:H8</code>: the number of customers per group, <code>I4:I8</code>: their share of the sales.</li></ol>`,
      kind: 'sheet',
      sheet: `Customer | Last purchase | Purchases | Days | Group | Sales | Reference day | 2026-06-30
Jana | 2026-06-21 | 9 | | | 214
Tom | 2025-11-02 | 6 | | | 180
Lea | 2026-06-02 | 1 | | | 22
Ben | 2024-12-14 | 2 | | | 41
Mia | 2026-05-17 | 3 | | | 66
Ali | 2026-06-28 | 14 | | | 402
Eva | 2025-12-20 | 1 | | | 18
Max | 2026-04-09 | 2 | | | 58
Ida K. | 2025-05-30 | 11 | | | 265
Noah | 2026-03-15 | 5 | | | 99
Zoe | 2026-06-11 | 1 | | | 35
Kim | 2025-09-01 | 4 | | | 77
!cell G3 Group
!cell H3 Customers
!cell I3 Share of sales
!cell G4 loyal
!cell G5 regular
!cell G6 new
!cell G7 fading
!cell G8 gone
!format I4:I8 0%
!width B 120
!width G 120
!width H 110
!width I 120
!input D2:E13
!input H4:I8`,
      goals: [
      { t: 'Days since the last purchase', f: function (s, h) { return (h.is('D2', 9) && h.is('D5', '=H1-B5') && h.is('D13', '=H1-B13')); } },
      { t: 'The group for everyone', f: function (s, h) { return (h.vals('E2:E13').join() === 'loyal,fading,new,gone,regular,loyal,fading,regular,gone,loyal,new,fading' && h.f('E2')[0] === '='); } },
      { t: 'Customers per group', f: function (s, h) { return (h.vals('H4:H8').join() === '3,2,2,3,2' && h.f('H4')[0] === '='); } },
      { t: 'Share of the sales', f: function (s, h) { return (['4', '5', '6', '7', '8'].every((r) => h.is('I' + r, '=SUMIFS(F2:F13,E2:E13,G' + r + ')/SUM(F2:F13)'))); } }
    ],
      ask: [
      { q: 'Ida K. bought 11 times for $265 and is "gone". What do you do?', options: [['Write to her personally, she was one of the best customers', 'Within "gone", the former loyal ones are worth a separate letter. A group is a start, not an end.'], ['Send the same voucher as to Ben', 'Ben bought twice.'], ['Nothing, gone is gone', 'Eleven purchases aren\'t a coincidence.']], answer: 0 }
    ],
      hint: '<code>=IFS(D2&gt;365, "gone", D2&gt;180, "fading", C2&gt;=5, "loyal", C2=1, "new", TRUE, "regular")</code>',
      solution: `D2: =$H$1-B2
fill D2 to D3:D13
E2: =IFS(D2>365,"gone",D2>180,"fading",C2>=5,"loyal",C2=1,"new",TRUE,"regular")
fill E2 to E3:E13
H4: =COUNTIFS($E$2:$E$13,G4)
fill H4 to H5:H8
I4: =SUMIFS($F$2:$F$13,$E$2:$E$13,G4)/SUM($F$2:$F$13)
fill I4 to I5:I8`
    },
    {
      id: 'segments-2',
      title: 'One group, one action',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Loyal', 'New', 'Fading', 'Gone'],
      items: [
      { text: 'See the new spring plants one day before everyone else', bucket: 'Loyal', why: 'Recognition, not a discount. They buy anyway.' },
      { text: 'A care card for the first plant, and a question after two weeks', bucket: 'New', why: 'The second purchase decides whether somebody becomes a customer.' },
      { text: '"We miss you", with a reason to come by', bucket: 'Fading', why: 'There is still a connection.' },
      { text: 'Ask them to recommend us', bucket: 'Loyal', why: 'They have something to tell.' },
      { text: 'A short question: did anything go wrong?', bucket: 'Fading', why: 'The answer is worth more than the voucher costs.' },
      { text: 'One last letter, then no more post', bucket: 'Gone', why: 'It saves money and nerves.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does the R in RFM stand for?', options: ['Revenue', 'Recency: how long ago was the last purchase?', 'Return', 'Region'], answer: 1, explain: 'The more recent, the more likely the next one.' },
    { q: 'When is a segment useful?', options: ['When it has a nice name', 'When you would do something different for it', 'When it is large', 'When there are at least ten'], answer: 1, explain: 'Without an action, it is only decoration.' },
    { q: 'A customer bought 11 times, last 13 months ago. RFM shows ...', options: ['a new customer', 'a formerly loyal one who has stopped', 'a bad customer', 'a mistake'], answer: 1, explain: 'High F, high M, but R is bad.' }
  ],
  project:
  {
    id: 'segments-p',
    title: 'The groups of the whole company',
    instructions: `<p>Do the same for all customers. One row per <code>segment</code> with <code>customers</code>, <code>sales</code> (rounded) and <code>share</code> (percent of all sales, whole number). The rules as in the lab, reference day 2026-06-30: over 365 days <code>gone</code>, over 180 <code>fading</code>, at least 5 orders <code>loyal</code>, exactly 1 order <code>new</code>, otherwise <code>regular</code>. Sorted by sales, highest first.</p>`,
    kind: 'sql',
    start: "WITH per_customer AS (\n  SELECT o.customer_id,\n         JULIANDAY('2026-06-30') - JULIANDAY(MAX(o.order_date)) AS days,\n         COUNT(DISTINCT o.order_id) AS orders,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete' AND o.customer_id IS NOT NULL\n  GROUP BY o.customer_id\n)\nSELECT *\nFROM per_customer\nORDER BY sales DESC\nLIMIT 10;", tables: ['orders', 'order_lines'], chart: { type: 'bar', x: 'segment', y: 'sales' },
    goals: [
    { t: 'Five groups with their weight', sql: `WITH per_customer AS (
  SELECT o.customer_id,
         JULIANDAY('2026-06-30') - JULIANDAY(MAX(o.order_date)) AS days,
         COUNT(DISTINCT o.order_id) AS orders,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
),
named AS (
  SELECT *, CASE WHEN days > 365 THEN 'gone' WHEN days > 180 THEN 'fading'
                 WHEN orders >= 5 THEN 'loyal' WHEN orders = 1 THEN 'new' ELSE 'regular' END AS segment
  FROM per_customer
)
SELECT segment, COUNT(*) AS customers, ROUND(SUM(sales)) AS sales,
       CAST(ROUND(100.0 * SUM(sales) / (SELECT SUM(sales) FROM named)) AS INTEGER) AS share
FROM named
GROUP BY segment
ORDER BY SUM(sales) DESC;`, ordered: true }
  ],
    hint: 'Add a second CTE with a <code>CASE</code> that gives the segment, then group by it.',
    solution: `WITH per_customer AS (
  SELECT o.customer_id,
         JULIANDAY('2026-06-30') - JULIANDAY(MAX(o.order_date)) AS days,
         COUNT(DISTINCT o.order_id) AS orders,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete' AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
),
named AS (
  SELECT *, CASE WHEN days > 365 THEN 'gone' WHEN days > 180 THEN 'fading'
                 WHEN orders >= 5 THEN 'loyal' WHEN orders = 1 THEN 'new' ELSE 'regular' END AS segment
  FROM per_customer
)
SELECT segment, COUNT(*) AS customers, ROUND(SUM(sales)) AS sales,
       CAST(ROUND(100.0 * SUM(sales) / (SELECT SUM(sales) FROM named)) AS INTEGER) AS share
FROM named
GROUP BY segment
ORDER BY SUM(sales) DESC;`
  }
});
