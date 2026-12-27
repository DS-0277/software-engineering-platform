window.LESSONS.push({
  id: 'trend-season',
  title: 'Trend, season and noise',
  summary: 'Pulling a line apart.',
  sections: [
    {
      heading: 'Three layers in one line',
      html: `
<p>The sales of Fern & Field go up and down. Three things lie on top of each other:</p>
<ul><li><b>Trend</b>: the slow direction over years. Here: upwards, 2025 was 19% above 2024.</li><li><b>Season</b>: the pattern that returns every year (or every week). Here: the peak in May, the hole in January.</li><li><b>Noise</b>: the rest, which has no pattern. Rain on Saturday, a bus full of tourists.</li></ul>
<p><code>value = trend × season × noise</code></p>
<p>"× " fits when the swings grow with the level: in May, always about 40% more than usual, no matter how large the company is. If the swings are always equally large in dollars, "+" fits.</p>
`
    },
    {
      heading: 'The season as a factor',
      html: `
<p>For each month: how much is it above or below the usual level?</p>
<div class="tbl"><table><tr><th>Jan</th><th>Feb</th><th>Mar</th><th>Apr</th><th>May</th><th>Jun</th><th>Jul</th><th>Aug</th><th>Sep</th><th>Oct</th><th>Nov</th><th>Dec</th></tr><tr><td>0.68</td><td>0.78</td><td>1.22</td><td>1.33</td><td>1.42</td><td>1.03</td><td>0.83</td><td>0.85</td><td>0.98</td><td>1.02</td><td>0.88</td><td>0.96</td></tr></table></div>
<p>These are the real <b>seasonal factors</b> of Fern & Field. You get them by dividing each month by the average of the 12 months around it. Together they average 1.</p>
<p>Now you can take the season out: <b>seasonally adjusted</b> = value ÷ factor. January 2026: 11,723 ÷ 0.68 = 17,240. May 2026: 23,635 ÷ 1.42 = 16,644. Without the season, January was the better month!</p>
`,
      tip: 'A 12-month average is a simple way to see the trend: each month is in it once, so the season cancels itself out.'
    }
  ],
  exercises: [
    {
      id: 'trend-season-1',
      title: 'Take the season out',
      instructions: `<p>The first half of 2026 with the factors.</p>
<ol><li><code>D2:D7</code>: seasonally adjusted (sales ÷ factor).</li><li><code>E3:E7</code>: the change to the previous month <b>as it is</b>. <code>F3:F7</code>: the change to the previous month, <b>adjusted</b>.</li><li><code>B9</code>: the best month after adjustment (its name, by formula).</li></ol>`,
      kind: 'sheet',
      sheet: `Month | Sales | Factor | Adjusted | Change | Change adjusted
Jan | 11723 | 0.68
Feb | 12889 | 0.78
Mar | 19225 | 1.22
Apr | 20810 | 1.33
May | 23635 | 1.42
Jun | 17814 | 1.03
.
Best month |
!format B2:B7 #,##0
!format C2:C7 0.00
!format D2:D7 #,##0
!format E3:F7 0.0%
!width A 110
!width F 150
!input D2:D7
!input E3:F7
!input B9`,
      goals: [
      { t: 'The adjusted values', f: function (s, h) { return (['2', '3', '4', '5', '6', '7'].every((r) => h.is('D' + r, '=B' + r + '/C' + r))); } },
      { t: 'Both changes', f: function (s, h) { return (['3', '4', '5', '6', '7'].every((r) => h.is('E' + r, '=B' + r + '/B' + (r - 1) + '-1') && h.is('F' + r, '=D' + r + '/D' + (r - 1) + '-1'))); } },
      { t: 'The best month without the season', f: function (s, h) { return (h.v('B9') === 'Jun' && h.f('B9')[0] === '='); } }
    ],
      ask: [
      { q: 'June: −25% as it is, +4% adjusted. What do you tell Rosa?', options: [['"June has collapsed."', 'It falls every year after May.'], ['"June is always weaker than May. This year it fell less than usual."', 'And if somebody asks, you have both numbers.'], ['"June was our best month."', 'May has the highest sales. June has the best <b>compared with what is usual</b>.']], answer: 1 }
    ],
      solution: `D2: =B2/C2
fill D2 to D3:D7
E3: =B3/B2-1
fill E3 to E4:E7
F3: =D3/D2-1
fill F3 to F4:F7
B9: =XLOOKUP(MAX(D2:D7),D2:D7,A2:A7)`
    },
    {
      id: 'trend-season-2',
      title: 'Trend, season or noise?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Season', 'Trend', 'Noise'],
      items: [
      { text: 'Every December, more houseplants are sold as presents', bucket: 'Season', why: 'Comes back every year.' },
      { text: 'Online grows from year to year', bucket: 'Trend', why: 'Slow, in one direction.' },
      { text: 'Last Tuesday it hailed, and nobody came', bucket: 'Noise', why: 'Happens once.' },
      { text: 'Saturday is the strongest day', bucket: 'Season', why: 'A season within the week.' },
      { text: 'More and more people bring their own cup', bucket: 'Trend', why: 'One direction.' },
      { text: 'A film team bought 60 ferns', bucket: 'Noise', why: 'Not to be expected next year.' }
    ]
    }
  ],
  quiz: [
    { q: 'The factor of December is 0.96. What does this mean?', options: ['December brings 96% of the year', 'December is about 4% below the usual level', 'Sales fall by 96%', 'December is the best month'], answer: 1, explain: '1.00 would be an average month.' },
    { q: 'Why does one take 12 months for the trend line, and not 10?', options: ['Because it is a round number', 'With 12, every month of the year is in it once, so the season cancels out', '10 would be better', 'Because of the bookkeeping'], answer: 1, explain: 'With a weekly pattern it is 7 days.' },
    { q: 'Sales in April: 20,000, factor 1.33. Seasonally adjusted?', options: ['26,600', 'About 15,000', '20,001', '13,300'], answer: 1, explain: 'Divide, don\'t multiply.' }
  ],
  project:
  {
    id: 'trend-season-p',
    title: 'The level behind the months',
    instructions: `<p>Build a table for the trend: one row per month from January 2025 to June 2026 with <code>month</code> (first day), <code>sales</code> (rounded) and <code>average_12</code> (the average of this month and the 11 before it, rounded). Sorted by month.</p>
<p>The first CTE gives the sales per month since 2024. Beware: filter by year only <b>after</b> the window function has done its work.</p>`,
    kind: 'sql',
    start: "WITH monthly AS (\n  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete'\n  GROUP BY month\n)\nSELECT month, ROUND(sales) AS sales\nFROM monthly\nORDER BY month;", tables: ['orders', 'order_lines'], chart: { type: 'line', x: 'month', y: ['sales', 'average_12'] },
    goals: [
    { t: 'Eighteen months with their 12-month average', sql: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
smooth AS (
  SELECT month, sales,
         AVG(sales) OVER (ORDER BY month ROWS BETWEEN 11 PRECEDING AND CURRENT ROW) AS average_12
  FROM monthly
)
SELECT month, ROUND(sales) AS sales, ROUND(average_12) AS average_12
FROM smooth
WHERE month >= '2025-01-01'
ORDER BY month;`, ordered: true }
  ],
    hint: '<code>AVG(sales) OVER (ORDER BY month ROWS BETWEEN 11 PRECEDING AND CURRENT ROW)</code> in a second CTE, then <code>WHERE</code>.',
    solution: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
smooth AS (
  SELECT month, sales,
         AVG(sales) OVER (ORDER BY month ROWS BETWEEN 11 PRECEDING AND CURRENT ROW) AS average_12
  FROM monthly
)
SELECT month, ROUND(sales) AS sales, ROUND(average_12) AS average_12
FROM smooth
WHERE month >= '2025-01-01'
ORDER BY month;`
  }
});
