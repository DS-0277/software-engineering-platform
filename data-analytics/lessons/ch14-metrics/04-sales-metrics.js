window.LESSONS.push({
  id: 'sales-metrics',
  title: 'Sales metrics',
  summary: 'Orders, basket value, conversion, sales per square metre.',
  sections: [
    {
      heading: 'The set for a shop',
      html: `
<div class="tbl"><table><tr><th>Metric</th><th>Calculation</th><th>Question</th></tr><tr><td>Conversion</td><td>orders ÷ visitors</td><td>Do those who come in buy?</td></tr><tr><td>Average order</td><td>sales ÷ orders</td><td>How much per purchase?</td></tr><tr><td>Pieces per order</td><td>pieces ÷ orders</td><td>Is something added?</td></tr><tr><td>Sales per m²</td><td>sales ÷ floor space</td><td>Is the space used well?</td></tr><tr><td>Sales per working hour</td><td>sales ÷ paid hours</td><td>Is there too much or too little staff?</td></tr><tr><td>Like for like</td><td>growth of shops that existed last year too</td><td>Do we grow, or do we only open shops?</td></tr></table></div>
`
    },
    {
      heading: 'Size isn\'t quality',
      html: `
<p>Harbour Street sells the most. It also is the largest shop, in the largest town. Only per square metre, per visitor, per hour can one say how well a shop <b>works</b>.</p>
<p>But be careful with the opposite mistake: a tiny kiosk has fantastic sales per square metre and still can't pay a manager. You always need both: the rate <b>and</b> the amount.</p>
`
    },
    {
      heading: 'Every rate has two ends',
      html: `
<p>When a rate moves, look at <b>both</b> numbers. Conversion rises if</p>
<ul><li>more people buy (good), or</li><li>fewer strollers come in (perhaps bad).</li></ul>
<p>It is the same with the average order: it rises if everyone buys more, or if the small orders stay away.</p>
`,
      tip: 'Write the two numbers beside the rate: "29.8% (479 of 1,610)". Then nobody has to ask.'
    }
  ],
  exercises: [
    {
      id: 'sales-metrics-1',
      title: 'Like for like',
      instructions: `<p>Rosa asks: "Do our <b>existing</b> shops grow, too, or is it only Online?" One row per shop with <code>shop</code>, <code>h1_2025</code>, <code>h1_2026</code> (rounded to whole dollars) and <code>growth</code> in percent with one decimal. Only the shops with a floor space (Online has none). Sorted by growth, highest first.</p>
<p>Sales per line: <code>quantity * unit_price * (1 - discount)</code>, only complete orders.</p>`,
      kind: 'sql',
      start: "SELECT *\nFROM shops AS s;",
      goals: [
      { t: 'Growth of the three shops', sql: `SELECT s.shop,
       ROUND(SUM(CASE WHEN o.order_date < '2025-07-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS h1_2025,
       ROUND(SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS h1_2026,
       ROUND(100.0 * SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)
             / SUM(CASE WHEN o.order_date < '2025-07-01' THEN l.quantity * l.unit_price * (1 - o.discount) END) - 100, 1) AS growth
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN shops AS s ON s.shop_id = o.shop_id
WHERE o.status = 'complete' AND s.square_metres IS NOT NULL
  AND (o.order_date BETWEEN '2025-01-01' AND '2025-06-30' OR o.order_date BETWEEN '2026-01-01' AND '2026-06-30')
GROUP BY s.shop
ORDER BY growth DESC;`, ordered: true },
      { t: 'The space decides which shops count', js: `assert(uses('square_metres'), 'Leave out Online by asking for the floor space.');` }
    ],
      ask: [
      { q: 'And without the roadworks?', options: [['Harbour Street and Mill Lane grow by about 4%, Station Road shrinks by more than 20% because of the roadworks', '"The street shops grow slowly" is the fair sentence, with one exception that has a reason.'], ['The shops grow as fast as Online', 'Online grew by 58%.'], ['All shops shrink', 'Look at the first two rows.']], answer: 0 }
    ],
      hint: '<code>SUM(CASE WHEN ... THEN ... END)</code> gives you two periods in one row.',
      solution: `SELECT s.shop,
       ROUND(SUM(CASE WHEN o.order_date < '2025-07-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS h1_2025,
       ROUND(SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)) AS h1_2026,
       ROUND(100.0 * SUM(CASE WHEN o.order_date >= '2026-01-01' THEN l.quantity * l.unit_price * (1 - o.discount) END)
             / SUM(CASE WHEN o.order_date < '2025-07-01' THEN l.quantity * l.unit_price * (1 - o.discount) END) - 100, 1) AS growth
FROM orders AS o
JOIN order_lines AS l ON l.order_id = o.order_id
JOIN shops AS s ON s.shop_id = o.shop_id
WHERE o.status = 'complete' AND s.square_metres IS NOT NULL
  AND (o.order_date BETWEEN '2025-01-01' AND '2025-06-30' OR o.order_date BETWEEN '2026-01-01' AND '2026-06-30')
GROUP BY s.shop
ORDER BY growth DESC;`
    },
    {
      id: 'sales-metrics-2',
      title: 'More staff?',
      instructions: `<p>Mill Lane has sales of $21 per paid hour, Harbour Street $22. Mill Lane asks for one more person on Saturdays. What do you look at?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The average is lower, so no', why: 'An average over all hours says nothing about Saturday.' },
      { text: 'Sales, visitors and conversion on Saturdays only, hour by hour', why: 'If the conversion drops when it is full, people leave because nobody serves them.' },
      { text: 'The wages', why: 'Needed later, but first: is there a problem at all?' },
      { text: 'What Harbour Street does', why: 'Another shop with other customers.' }
    ],
      answer: 1,
      explain: 'A rate over the whole week hides the hour in which it matters.'
    }
  ],
  quiz: [
    { q: 'The conversion rises from 25% to 32%, sales fall. How can this be?', options: ['That is impossible', 'Far fewer visitors came, and mainly those who wanted to buy', 'The till is broken', 'Prices have risen'], answer: 1, explain: 'Always look at the lower number of the fraction.' },
    { q: 'What does "like for like" mean?', options: ['Comparing the same months', 'Counting only shops that already existed in the earlier period', 'Comparing equal products', 'Average of all shops'], answer: 1, explain: 'Otherwise each new shop looks like growth.' },
    { q: 'Kiosk: $900 per m². Shop: $160 per m². What do you conclude?', options: ['Turn all shops into kiosks', 'The kiosk uses its space better, but the amount matters as well', 'The shop makes a loss', 'The numbers are wrong'], answer: 1, explain: 'A rate without the amount is half the truth.' }
  ],
  project:
  {
    id: 'sales-metrics-p',
    title: 'The monthly letter to the managers',
    instructions: `<p>June 2026: each manager gets <b>one</b> suggestion. Work out where the strength and weakness of each shop lies.</p>
<ol><li><code>E2:E4</code>: conversion, <code>F2:F4</code>: pieces per order.</li><li><code>G2:G4</code>: the metric that is furthest <b>below</b> the average of the three shops: <code>"conversion"</code> or <code>"pieces per order"</code> (compare the ratios to the averages in row 6).</li><li><code>B8</code>: a suggestion for the shop with the lowest conversion.</li></ol>`,
    kind: 'sheet',
    sheet: `Shop | Visitors | Orders | Pieces | Conversion | Pieces per order | Weaker point
Harbour Street | 690 | 194 | 663
Mill Lane | 610 | 149 | 486
Station Road | 340 | 99 | 355
.
All three | =SUM(B2:B4) | =SUM(C2:C4) | =SUM(D2:D4) | =C6/B6 | =D6/C6
.
Suggestion |
!format E2:E6 0.0%
!format F2:F6 0.00
!width A 130
!width F 140
!width G 150
!input E2:G4
!input B8`,
    goals: [
    { t: 'Conversion and pieces per order', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('E' + r, '=C' + r + '/B' + r) && h.is('F' + r, '=D' + r + '/C' + r))); } },
    { t: 'The weaker point of each shop, by formula', f: function (s, h) { return (['2', '3', '4'].every((r) => h.f('G' + r)[0] === '=' && h.v('G' + r) === (h.v('E' + r) / h.v('E6') < h.v('F' + r) / h.v('F6') ? 'conversion' : 'pieces per order'))); } },
    { t: 'A suggestion for Mill Lane', f: function (s, h) { return (/mill/i.test(String(h.v('B8'))) && String(h.v('B8')).length > 30); } }
  ],
    hint: '<code>=IF(E2/E$6 &lt; F2/F$6, "conversion", "pieces per order")</code>',
    solution: `E2: =C2/B2
fill E2 to E3:E4
F2: =D2/C2
fill F2 to F3:F4
G2: =IF(E2/E$6<F2/F$6,"conversion","pieces per order")
fill G2 to G3:G4
B8: Mill Lane: only 24% of the visitors buy. For two weeks, greet everybody at the door and count again.`
  }
});
