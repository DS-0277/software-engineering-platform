window.LESSONS.push({
  id: 'before-after',
  title: 'Before and after',
  summary: 'Comparison groups, and what else changed that week.',
  sections: [
    {
      heading: '"Since the new sign, we sell more"',
      html: `
<p>Before: 40 orders a week. New sign. After: 52. Did the sign bring 12 orders?</p>
<p>Between before and after, not only the sign has changed. It has become warmer, Mother's Day is near, a competitor has closed. "After" isn't the same as "because".</p>
<p>You need an answer to the question: <b>what would have happened without the sign?</b> You can't observe this. But you can find something that comes close to it: a <b>comparison group</b>.</p>
`
    },
    {
      heading: 'The difference of the differences',
      html: `
<div class="tbl"><table><tr><th></th><th>Before</th><th>After</th><th>Change</th></tr><tr><td>Mill Lane (new sign)</td><td>40</td><td>52</td><td>+12</td></tr><tr><td>Harbour Street (no sign)</td><td>60</td><td>69</td><td>+9</td></tr></table></div>
<p>Harbour Street has also risen, without a sign. So spring has brought something. If Mill Lane had grown at the same rate (69 / 60 = +15%), it would have reached 46. What is left: 52 − 46 = <b>6 orders</b>. This may be the sign.</p>
<p>This is called <b>difference in differences</b>. It rests on one assumption: without the sign, both shops would have developed <b>alike</b>. You can check whether they did so in the months before. If their lines ran in parallel, the comparison is good.</p>
`
    },
    {
      heading: 'What else changed?',
      html: `
<p>Always make a list for the weeks concerned:</p>
<ul><li>other measures at the same time (discount, newsletter, new products)</li><li>season, holidays, weather</li><li>what competitors did</li><li>a change in <b>counting</b>: a new till, a different definition</li><li>was the measure taken <b>because</b> things were going badly? Then some of the recovery comes by itself (Chapter 10)</li></ul>
`,
      tip: 'Before a measure begins, write down three things: what we expect, how we measure it, and with whom we compare. Afterwards everyone is wise.'
    }
  ],
  exercises: [
    {
      id: 'before-after-1',
      title: 'How much did the roadworks cost?',
      instructions: `<p>From 2 March to 22 May 2026, the road in front of Station Road was dug up. The table has the sales from March to May in both years.</p>
<ol><li><code>D2:D4</code>: the growth of each shop.</li><li><code>B7</code>: what Station Road would have sold with the average growth of Harbour Street and Mill Lane <b>together</b> (total of both shops 2026 / 2025).</li><li><code>B8</code>: the damage: the real sales minus the expected ones.</li><li><code>B9</code>: the damage in percent of the expected sales.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | Mar to May 2025 | Mar to May 2026 | Growth
Harbour Street | 20361 | 20643
Mill Lane | 15830 | 16011
Station Road | 10257 | 6664
.
Question | Answer
Expected without roadworks
Damage in dollars
Damage in percent
!format B2:C4 #,##0
!format D2:D4 0.0%
!format B7:B8 #,##0
!format B9 0.0%
!width A 220
!width B 140
!width C 140
!input D2:D4
!input B7:B9`,
      goals: [
      { t: 'The growth of the three shops', f: function (s, h) { return (h.is('D2', '=C2/B2-1') && h.is('D3', '=C3/B3-1') && h.is('D4', '=C4/B4-1')); } },
      { t: 'The expected sales', f: function (s, h) { return (h.is('B7', '=B4*(C2+C3)/(B2+B3)', { within: 1 })); } },
      { t: 'The damage in dollars and in percent', f: function (s, h) { return (h.is('B8', '=C4-B4*(C2+C3)/(B2+B3)', { within: 1 }) && h.is('B9', '=C4/(B4*(C2+C3)/(B2+B3))-1', { within: 0.0005 })); } }
    ],
      ask: [
      { q: 'Why is Online not in the comparison group?', options: [['It is too small', 'It is even larger than Mill Lane by now.'], ['It grows by more than 50% for reasons of its own, so it doesn\'t show what a street shop would have done', 'The comparison group should have been similar before.'], ['It has no street', 'This is a part of the reason, but the growth is decisive.']], answer: 1 }
    ],
      hint: '<code>=B4*(C2+C3)/(B2+B3)</code>',
      solution: `D2: =C2/B2-1
fill D2 to D3:D4
B7: =B4*(C2+C3)/(B2+B3)
B8: =C4-B7
B9: =B8/B7`
    },
    {
      id: 'before-after-2',
      title: 'Which comparison group?',
      instructions: `<p>Omar puts lavender on a special table in Mill Lane in June and wants to know whether it helps. What does he compare?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Lavender in Mill Lane with cacti in Mill Lane', why: 'Cacti have no lavender season.' },
      { text: 'The change of lavender in Mill Lane with the change of lavender in Harbour Street, each from May to June', why: 'The same product, the same season, only without the table.' },
      { text: 'Lavender in June with all products in June', why: 'That mixes everything.' },
      { text: 'Lavender in June with lavender in May', why: 'Lavender has its season in June.' }
    ],
      answer: 1,
      explain: 'The comparison group should be as similar as possible, except for the one thing.'
    }
  ],
  quiz: [
    { q: 'What does a comparison group answer?', options: ['How large the shop is', 'What would have happened without the measure', 'Whether the data is right', 'Who is to blame'], answer: 1, explain: 'It is a stand-in for something nobody can observe.' },
    { q: 'Shop with a sign: +12%. Similar shop without one: +12%. What did the sign bring?', options: ['12%', '24%', 'Probably nothing', 'That can\'t be said at all'], answer: 2, explain: 'The growth would have come anyway.' },
    { q: 'A measure was started because it was the worst month ever. Then things improved. What must be considered?', options: ['Nothing, it helped', 'After an extreme month it usually improves by itself', 'The measure came too late', 'The worst month was wrong'], answer: 1, explain: 'Regression to the mean.' }
  ],
  project:
  {
    id: 'before-after-p',
    title: 'Did the big discount pay off?',
    instructions: `<p>From 24 November to 1 December 2025 there was a sale of 20%. Ida says: "Sales per day went up by half!" Build the numbers with which you can check this.</p>
<p>One row per period with <code>period</code>, <code>days</code>, <code>sales_per_day</code> and <code>profit_per_day</code> (sales minus cost, both rounded to 2 decimals), for all complete orders:</p>
<ol><li><code>1 before</code>: 10 to 23 November 2025 (14 days)</li><li><code>2 sale</code>: 24 November to 1 December (8 days)</li><li><code>3 after</code>: 2 to 15 December (14 days)</li></ol>
<p>The cost per line is <code>quantity * cost</code> from <code>products</code>. Sorted by <code>period</code>.</p>`,
    kind: 'sql',
    start: "SELECT CASE WHEN o.order_date BETWEEN '2025-11-10' AND '2025-11-23' THEN '1 before'\n            WHEN o.order_date BETWEEN '2025-11-24' AND '2025-12-01' THEN '2 sale'\n            ELSE '3 after' END AS period,\n       COUNT(*) AS lines\nFROM orders AS o\nJOIN order_lines AS l ON l.order_id = o.order_id\nWHERE o.status = 'complete' AND o.order_date BETWEEN '2025-11-10' AND '2025-12-15'\nGROUP BY period\nORDER BY period;",
    goals: [
    { t: 'Three periods with sales and profit per day', sql: `WITH parts AS (
  SELECT CASE WHEN o.order_date BETWEEN '2025-11-10' AND '2025-11-23' THEN '1 before'
              WHEN o.order_date BETWEEN '2025-11-24' AND '2025-12-01' THEN '2 sale'
              ELSE '3 after' END AS period,
         CASE WHEN o.order_date BETWEEN '2025-11-24' AND '2025-12-01' THEN 8 ELSE 14 END AS days,
         l.quantity * l.unit_price * (1 - o.discount) AS sales,
         l.quantity * p.cost AS cost
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2025-11-10' AND '2025-12-15'
)
SELECT period, days, ROUND(SUM(sales) / days, 2) AS sales_per_day,
       ROUND((SUM(sales) - SUM(cost)) / days, 2) AS profit_per_day
FROM parts
GROUP BY period, days
ORDER BY period;`, ordered: true }
  ],
    ask: [
    { q: 'What do you say about the sale after looking at the profit?', options: [['"Sales +54%, profit only +24%. And the two weeks after earned nearly as much without a discount, so the season did a part of it."', 'Whoever gives 20% gives up a large part of the profit on each piece. And December comes anyway.'], ['"The sale did nothing."', 'Sales and profit did go up during these eight days.'], ['"Sales up by 54%, so it was a great success."', 'Compare the column with the profit.']], answer: 0 }
  ],
    hint: 'Divide by the number of days: the periods have different lengths.',
    solution: `WITH parts AS (
  SELECT CASE WHEN o.order_date BETWEEN '2025-11-10' AND '2025-11-23' THEN '1 before'
              WHEN o.order_date BETWEEN '2025-11-24' AND '2025-12-01' THEN '2 sale'
              ELSE '3 after' END AS period,
         CASE WHEN o.order_date BETWEEN '2025-11-24' AND '2025-12-01' THEN 8 ELSE 14 END AS days,
         l.quantity * l.unit_price * (1 - o.discount) AS sales,
         l.quantity * p.cost AS cost
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  JOIN products AS p ON p.product_id = l.product_id
  WHERE o.status = 'complete' AND o.order_date BETWEEN '2025-11-10' AND '2025-12-15'
)
SELECT period, days, ROUND(SUM(sales) / days, 2) AS sales_per_day,
       ROUND((SUM(sales) - SUM(cost)) / days, 2) AS profit_per_day
FROM parts
GROUP BY period, days
ORDER BY period;`
  }
});
