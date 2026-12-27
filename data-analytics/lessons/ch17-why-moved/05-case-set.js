window.LESSONS.push({
  id: 'case-set',
  title: 'Case set',
  summary: 'Five drops and jumps, with several causes hidden in the data.',
  sections: [
    {
      heading: 'Five cases on your desk',
      html: `
<p>Everything from this chapter in five short cases with the real data of Fern & Field. For each: <b>Is it real? Where? What is behind it? How sure?</b></p>
<p>The data really contains the causes. You have met some of them on the way, others are new.</p>
`,
      tip: 'Write down your guess before you run the first query. It is instructive to see how often one is wrong.'
    }
  ],
  exercises: [
    {
      id: 'case-set-1',
      title: 'Case 1: the returns',
      instructions: `<p>Omar: "More and more comes back!" Compare the return rate per product <b>before and since 1 October 2025</b>. One row per <code>product</code> with <code>sold</code> (lines since October), <code>rate_before</code> and <code>rate_since</code> (percent of lines, one decimal). Only the 5 products with the highest <code>rate_since</code>, highest first. Only complete orders.</p>`,
      kind: 'sql',
      start: "SELECT p.product, COUNT(*) AS sold, SUM(l.returned) AS returned\nFROM order_lines AS l\nJOIN orders AS o ON o.order_id = l.order_id\nJOIN products AS p ON p.product_id = l.product_id\nWHERE o.status = 'complete'\nGROUP BY p.product\nORDER BY returned DESC\nLIMIT 5;",
      goals: [
      { t: 'Five products with the highest rate', sql: `SELECT p.product,
       SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END) AS sold,
       ROUND(100.0 * SUM(CASE WHEN o.order_date < '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date < '2025-10-01' THEN 1 ELSE 0 END), 1) AS rate_before,
       ROUND(100.0 * SUM(CASE WHEN o.order_date >= '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END), 1) AS rate_since
FROM order_lines AS l
JOIN orders AS o ON o.order_id = l.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE o.status = 'complete'
GROUP BY p.product
ORDER BY 1.0 * SUM(CASE WHEN o.order_date >= '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END) DESC
LIMIT 5;`, ordered: true }
    ],
      ask: [
      { q: 'What is behind it?', options: [['All products come back more often', 'Compare the second row with the first.'], ['One product: Calathea, from about 2% to over 26% since October 2025', 'The rest is unchanged. Next step: ask the supplier what was different from October on.'], ['The parcel service', 'Then the other fragile things would rise, too.']], answer: 1 }
    ],
      solution: `SELECT p.product,
       SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END) AS sold,
       ROUND(100.0 * SUM(CASE WHEN o.order_date < '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date < '2025-10-01' THEN 1 ELSE 0 END), 1) AS rate_before,
       ROUND(100.0 * SUM(CASE WHEN o.order_date >= '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END), 1) AS rate_since
FROM order_lines AS l
JOIN orders AS o ON o.order_id = l.order_id
JOIN products AS p ON p.product_id = l.product_id
WHERE o.status = 'complete'
GROUP BY p.product
ORDER BY 1.0 * SUM(CASE WHEN o.order_date >= '2025-10-01' THEN l.returned ELSE 0 END) / SUM(CASE WHEN o.order_date >= '2025-10-01' THEN 1 ELSE 0 END) DESC
LIMIT 5;`
    },
    {
      id: 'case-set-2',
      title: 'Case 2: the pots',
      instructions: `<p>Ida: "Pots have been booming since March 2025, +12%! It must be my newsletter." Look at the <b>price</b> and the <b>pieces</b>.</p>
<p>Show the average <code>price</code> per month for the pots as a line. Then write a title that says what really changed.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.category === 'Pots' && s.date >= '2024-07-01' && s.date < '2026-01-01'; }).map(function (s) { return { date: s.date, product: s.product, price: s.unit_price, pieces: s.quantity, sales: s.sales }; }); }, chart: { type: 'column', x: 'date', y: 'sales', agg: 'sum', unit: 'month' }, fields: { date: { t: 'date', label: 'date' }, product: { t: 'cat', label: 'product' }, price: { t: 'num', fmt: '$0.00', label: 'price' }, pieces: { t: 'num', label: 'pieces' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'unit', 'y', 'agg', 'color', 'title'], types: ['column', 'line', 'area'],
      goals: [
      { t: 'The price as a line per month', f: function (s, h) { return (h.c.type === 'line' && h.c.x === 'date' && h.c.unit === 'month' && h.c.y[0] === 'price' && h.c.agg === 'avg'); } },
      { t: 'One line per product, so that the mix doesn\'t disturb', f: function (s, h) { return (h.c.color === 'product'); } },
      { t: 'The title names the price and the month', f: function (s, h) { return (/price/i.test(h.title) && /(march|2025)/i.test(h.title)); } }
    ],
      ask: [
      { q: 'Why are the lines per product better than one average price for all pots?', options: [['Five lines are always better', 'Often fewer are better.'], ['They are more colourful', 'Colour alone isn\'t a reason.'], ['The average for all also moves when more large pots are sold. Per product, only the price is left', 'All five lines make the same step on the same day.']], answer: 2 }
    ],
      solution: `type line
y price
agg avg
color product
title All pot prices rose by 12% in March 2025`
    },
    {
      id: 'case-set-3',
      title: 'Case 3: the peak in November',
      instructions: `<p>Tess: "The last week of November 2025 was fantastic, and after that sales collapsed. Why?"</p>
<p>Look at the sales per <b>day</b> in November and December 2025, coloured by whether there was a discount.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2025-11-01' && s.date <= '2025-12-20'; }).map(function (s) { return { date: s.date, price: s.discount > 0.1 ? 'with 20% off' : 'normal', shop: s.shop, sales: s.sales }; }); }, chart: { type: 'line', x: 'date', y: 'sales', agg: 'sum', unit: 'month' }, fields: { date: { t: 'date', label: 'date' }, price: { t: 'cat', label: 'price' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'unit', 'color', 'stack', 'title'], types: ['line', 'column', 'area'],
      goals: [
      { t: 'Columns per day', f: function (s, h) { return (h.c.type === 'column' && h.c.unit === 'day'); } },
      { t: 'Coloured by the discount', f: function (s, h) { return (h.c.color === 'price'); } },
      { t: 'A title with the reason', f: function (s, h) { return (/(sale|discount|20 ?%)/i.test(h.title)); } }
    ],
      ask: [
      { q: 'Did sales collapse afterwards?', options: [['Yes, December was bad', 'Compare December with the days before 24 November.'], ['No, they returned to the usual level. Next to the peak, normal looks like a collapse', 'The peak has a cause that is over: 20% off from 24 November to 1 December.'], ['That can\'t be seen', 'It can: look at the heights before and after.']], answer: 1 }
    ],
      solution: `type column
unit day
color price
stack on
title The peak was the 20% sale from 24 November to 1 December`
    },
    {
      id: 'case-set-4',
      title: 'Case 4: the subscribers',
      instructions: `<p>Ida: "We win more and more subscribers, but the number hardly grows." Where are they lost? One row per <code>channel</code> with <code>started</code> (all subscriptions), <code>ended</code> (ended until today) and <code>lost</code> (percent, whole number). Sorted by <code>lost</code>, highest first.</p>`,
      kind: 'sql',
      start: "SELECT c.channel, COUNT(*) AS started\nFROM subscriptions AS s\nJOIN customers AS c ON c.customer_id = s.customer_id\nGROUP BY c.channel;", tables: ['subscriptions', 'customers'], chart: { type: 'bar', x: 'channel', y: 'lost' },
      goals: [
      { t: 'Loss per channel', sql: `SELECT c.channel, COUNT(*) AS started, COUNT(s.ended) AS ended,
       CAST(ROUND(100.0 * COUNT(s.ended) / COUNT(*)) AS INTEGER) AS lost
FROM subscriptions AS s
JOIN customers AS c ON c.customer_id = s.customer_id
GROUP BY c.channel
ORDER BY 1.0 * COUNT(s.ended) / COUNT(*) DESC;`, ordered: true }
    ],
      ask: [
      { q: 'Instagram brings the most subscribers and loses 79% of them. "Friend" loses 34%. What do you suggest?', options: [['Look at what the ads promise, and offer more for recommending a friend', 'Two levers that can be tested. And from now on, report channels by those who <b>stay</b>.'], ['Give everyone a discount', 'That keeps people for as long as the discount lasts.'], ['Stop Instagram', 'Perhaps. But first: is it the people or the promise?']], answer: 0 }
    ],
      solution: `SELECT c.channel, COUNT(*) AS started, COUNT(s.ended) AS ended,
       CAST(ROUND(100.0 * COUNT(s.ended) / COUNT(*)) AS INTEGER) AS lost
FROM subscriptions AS s
JOIN customers AS c ON c.customer_id = s.customer_id
GROUP BY c.channel
ORDER BY 1.0 * COUNT(s.ended) / COUNT(*) DESC;`
    },
    {
      id: 'case-set-5',
      title: 'Case 5: three causes at once',
      instructions: `<p>Rosa: "Online sales, March to May: from $12,419 to $20,353. Is that all because of the ads?" The table takes it apart by new and returning customers.</p>
<ol><li><code>D2:D4</code>: the change in dollars. 2. <code>E2:E4</code>: contribution to the growth of Online in percentage points (change ÷ total before).</li><li><code>B8</code>: the additional sales that come from <b>new customers from ads</b> at most: 105 customers × <code>B7</code>.</li><li><code>B9</code>: their share of the whole growth.</li></ol>`,
      kind: 'sheet',
      sheet: `Sales by | 2025 | 2026 | Change | Points
New customers | 3961 | 7268
Returning customers | 8458 | 13085
Together | =SUM(B2:B3) | =SUM(C2:C3)
.
.
First purchase of a new customer from ads | 24.7
At most from ads |
Share of the growth |
!format B2:D4 #,##0
!format E2:E4 0.0%
!format B8 #,##0
!format B9 0%
!format B7 0.00
!width A 300
!input D2:E4
!input B8:B9`,
      goals: [
      { t: 'The changes', f: function (s, h) { return (h.is('D2', '=C2-B2') && h.is('D3', '=C3-B3') && h.is('D4', '=C4-B4')); } },
      { t: 'The contributions', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('E' + r, '=(C' + r + '-B' + r + ')/SUM(B2:B3)'))); } },
      { t: 'The part of the ads', f: function (s, h) { return (h.is('B8', '=105*B7') && h.is('B9', '=105*B7/(SUM(C2:C3)-SUM(B2:B3))')); } }
    ],
      ask: [
      { q: 'What is your answer for Rosa?', options: [['The ads explain at most a third. More than half of the growth comes from customers who already knew us', 'So the shop itself is doing something right. That is worth finding out, too.'], ['The ads have no effect', 'A third isn\'t nothing.'], ['Yes, it was the ads', 'They explain about a third at most.']], answer: 0 }
    ],
      solution: `D2: =C2-B2
fill D2 to D3:D4
E2: =D2/$B$4
fill E2 to E3:E4
B8: =105*B7
B9: =B8/D4`
    }
  ],
  quiz: [
    { q: '"Sales collapsed after the sale." What do you check?', options: ['The website', 'Whether the level afterwards is the same as before the sale', 'The mood of the staff', 'The next sale'], answer: 1, explain: 'Normal looks bad next to a peak.' },
    { q: 'Five product lines make the same step on the same day. This suggests ...', options: ['five coincidences', 'one decision, such as a price increase', 'a trend', 'the season'], answer: 1, explain: 'People change unevenly, decisions change at once.' },
    { q: 'What does a good answer to "why?" always contain?', options: ['A chart', 'Where, since when, how much of it is explained, and how sure you are', 'At least three pages', 'The name of the guilty person'], answer: 1, explain: 'And what should happen next.' }
  ],
  project:
  {
    id: 'case-set-p',
    title: 'The weekly letter',
    instructions: `<p>Rosa wants <b>one</b> letter with all five cases, readable in two minutes. Order them by importance, not by the order in which they arrived.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The most important first', placeholder: '...', rows: 4 }, { label: 'The others in one sentence each', placeholder: '...', rows: 4 }, { label: 'What should be decided this week?', placeholder: '...', rows: 4 }],
    checklist: ['The order has a reason (dollars, urgency)', 'Each case has a cause and a level of certainty', 'Good news isn\'t left out', 'The decision is a question that Rosa can answer with yes or no'],
    model: `<p><b>Most important: subscribers from Instagram.</b> 79% of them have left again, from recommendations only 34%. We pay for people who don't stay. Certain (all 505 subscriptions counted).</p>
<p><b>Calathea.</b> One in four comes back since October 2025, before it was hardly any. Certain that it is only this plant, open why. Omar is calling the supplier.</p>
<p><b>Pots.</b> The growth since March 2025 comes in part from the 12% higher prices. People haven't bought fewer pots. Certain.</p>
<p><b>Online.</b> +64% in spring, more than half of it from customers who already knew us. The ads explain a third at most. Likely.</p>
<p><b>November.</b> The peak was the 20% sale, afterwards everything was normal. Certain.</p>
<p><b>Decision this week.</b> May we move half of the Instagram budget to a "bring a friend" offer for eight weeks, yes or no?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
