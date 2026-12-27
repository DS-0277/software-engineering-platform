window.LESSONS.push({
  id: 'forecast-errors',
  title: 'How wrong will it be?',
  summary: 'Testing on the past, error measures, giving a range.',
  sections: [
    {
      heading: 'Pretending',
      html: `
<p>A forecast can be tested without waiting: hide the last months, forecast them, and then compare with what really happened. This is called a <b>backtest</b>. The one rule: you may only use what was known <b>at that time</b>.</p>
<p>For the first half of 2026, forecast at the end of 2025:</p>
<div class="tbl"><table><tr><th>Method</th><th>Average error</th><th>In percent</th></tr><tr><td>Same month last year</td><td>1,752</td><td>10.7%</td></tr><tr><td>Last year + 19% growth</td><td>1,356</td><td><b>7.0%</b></td></tr><tr><td>Average of the last 6 months</td><td>4,461</td><td>24.4%</td></tr></table></div>
`
    },
    {
      heading: 'Measuring errors',
      html: `
<ul><li><b>MAE</b> (mean absolute error): the average of the misses without the sign. In dollars. "We are wrong by $1,356 a month on average."</li><li><b>MAPE</b>: the same in percent. Handy for comparing, but it explodes if real values are near 0.</li><li><b>Bias</b>: the average <b>with</b> the sign. If it is always positive, you are always too optimistic. This can be corrected.</li></ul>
<p>A method can have a bias of 0 and still be useless: once 5,000 too high, once 5,000 too low. So you need both.</p>
`
    },
    {
      heading: 'Giving a range',
      html: `
<p>A forecast without a range is only half a forecast. The simplest honest range: take the errors of the backtest. If the method was off by up to 13% in the past, then say "± 13%".</p>
<p>And the further away, the wider. Next month ± 7%, in a year ± 20% isn't unusual.</p>
<p>People like to forget the range. So put the <b>decision</b> beside it: "At the lower end, the money is enough until November. At the upper end, we need a third person at the till from May on."</p>
`,
      tip: 'Save every forecast with its date. In six months, this file is worth more than any new method.'
    }
  ],
  exercises: [
    {
      id: 'forecast-errors-1',
      title: 'How good was the forecast?',
      instructions: `<p>On 31 December 2025, somebody forecast "last year + 19%".</p>
<ol><li><code>D2:D7</code>: the error (forecast − real). <code>E2:E7</code>: without the sign (<code>ABS</code>). <code>F2:F7</code>: in percent of the real value.</li><li><code>E9</code>: MAE. <code>F9</code>: MAPE. <code>D9</code>: bias.</li><li><code>B11</code>, <code>B12</code>: a range for the next month: a forecast of 16,050 minus and plus the MAPE.</li></ol>`,
      kind: 'sheet',
      sheet: `Month | Forecast | Real | Error | Without sign | In percent
Jan | 11480 | 11723
Feb | 13328 | 12889
Mar | 21101 | 19225
Apr | 23445 | 20810
May | 25505 | 23635
Jun | 18890 | 17814
.
Average | | | | |
.
From | | next month: 16,050
To |
!format B2:E9 #,##0
!format F2:F9 0.0%
!format B11:B12 #,##0
!width E 130
!width D 90
!input D2:F7
!input D9:F9
!input B11:B12`,
      goals: [
      { t: 'The errors in three ways', f: function (s, h) { return (['2', '4', '7'].every((r) => h.is('D' + r, '=B' + r + '-C' + r) && h.is('E' + r, '=ABS(B' + r + '-C' + r + ')') && h.is('F' + r, '=ABS(B' + r + '-C' + r + ')/C' + r))); } },
      { t: 'Bias, MAE and MAPE', f: function (s, h) { return (h.is('D9', '=AVERAGE(D2:D7)') && h.is('E9', '=AVERAGE(E2:E7)') && h.is('F9', '=AVERAGE(F2:F7)')); } },
      { t: 'The range', f: function (s, h) { return (h.is('B11', '=16050*(1-AVERAGE(F2:F7))', { within: 1 }) && h.is('B12', '=16050*(1+AVERAGE(F2:F7))', { within: 1 })); } }
    ],
      ask: [
      { q: 'The bias is +1,275 and nearly as large as the MAE. What does this say?', options: [['The errors cancel each other out', 'Then the bias would be close to 0.'], ['The method is precise', 'Precise would mean: small errors.'], ['It was nearly always too high: the growth of 19% wasn\'t reached. And part of it was the roadworks', 'An error in one direction can be corrected. Lower the growth, and check the reason.']], answer: 2 }
    ],
      solution: `D2: =B2-C2
fill D2 to D3:D7
E2: =ABS(D2)
fill E2 to E3:E7
F2: =E2/C2
fill F2 to F3:F7
D9: =AVERAGE(D2:D7)
E9: =AVERAGE(E2:E7)
F9: =AVERAGE(F2:F7)
B11: =16050*(1-F9)
B12: =16050*(1+F9)`
    },
    {
      id: 'forecast-errors-2',
      title: 'Two methods',
      instructions: `<p>Method A: errors +2,000, −2,000, +2,000, −2,000. Method B: +900, +1,100, +1,000, +1,000. Which one do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Neither', why: 'B is excellent after the correction.' },
      { text: 'The average of both', why: 'Then you mix in the noise of A.' },
      { text: 'A, its bias is 0', why: 'But each month it is off by 2,000.' },
      { text: 'B: always 1,000 too high. Subtract 1,000, and it is off by about 50', why: 'A steady error can be corrected, a wild one can\'t.' }
    ],
      answer: 3,
      explain: 'Look at both: how large, and in which direction.'
    }
  ],
  quiz: [
    { q: 'What is a backtest?', options: ['A forecast for the past year without a purpose', 'Hiding known months, forecasting them, and comparing', 'A check of the formulas', 'A second forecast'], answer: 1, explain: 'And only with what was known at that time.' },
    { q: 'Errors: +300, −300, +300, −300. Bias and MAE?', options: ['300 and 0', '0 and 300', '0 and 0', '300 and 300'], answer: 1, explain: 'The bias keeps the signs, the MAE removes them.' },
    { q: '"We expect $16,050 in July." What is missing?', options: ['The currency', 'A range, and the assumption behind it', 'The method in detail', 'Nothing'], answer: 1, explain: '"Between 15,000 and 17,200, if the summer is an ordinary one."' }
  ],
  project:
  {
    id: 'forecast-errors-p',
    title: 'Backtest in SQL',
    instructions: `<p>Test the simplest method, "same month last year", for the first half of 2026. One row per month with <code>month</code> (first day), <code>real</code> and <code>forecast</code> (rounded), and <code>error_pct</code> (the absolute error in percent of the real value, one decimal). Sorted by month.</p>
<p><code>LAG(sales, 12)</code> brings the value of twelve months ago.</p>`,
    kind: 'sql',
    start: "WITH monthly AS (\n  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,\n         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales\n  FROM orders AS o\n  JOIN order_lines AS l ON l.order_id = o.order_id\n  WHERE o.status = 'complete'\n  GROUP BY month\n)\nSELECT month, sales\nFROM monthly\nORDER BY month;", tables: ['orders', 'order_lines'], chart: { type: 'line', x: 'month', y: ['real', 'forecast'] },
    goals: [
    { t: 'Six months, tested', sql: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
both AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS last_year
  FROM monthly
)
SELECT month, ROUND(sales) AS real, ROUND(last_year) AS forecast,
       ROUND(100.0 * ABS(last_year - sales) / sales, 1) AS error_pct
FROM both
WHERE month >= '2026-01-01'
ORDER BY month;`, ordered: true }
  ],
    ask: [
    { q: 'All six forecasts are too low. Which simple improvement suggests itself?', options: [['A longer period', 'It wouldn\'t change the direction.'], ['Add the growth: the errors all go in the same direction', 'That is a bias, and it can be corrected.'], ['Another chart', 'The picture isn\'t the problem.']], answer: 1 }
  ],
    solution: `WITH monthly AS (
  SELECT SUBSTR(o.order_date, 1, 7) || '-01' AS month,
         SUM(l.quantity * l.unit_price * (1 - o.discount)) AS sales
  FROM orders AS o
  JOIN order_lines AS l ON l.order_id = o.order_id
  WHERE o.status = 'complete'
  GROUP BY month
),
both AS (
  SELECT month, sales, LAG(sales, 12) OVER (ORDER BY month) AS last_year
  FROM monthly
)
SELECT month, ROUND(sales) AS real, ROUND(last_year) AS forecast,
       ROUND(100.0 * ABS(last_year - sales) / sales, 1) AS error_pct
FROM both
WHERE month >= '2026-01-01'
ORDER BY month;`
  }
});
