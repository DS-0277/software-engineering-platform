window.LESSONS.push({
  id: 'fix-dax',
  title: 'Fix-it set',
  summary: 'Five measures that lie.',
  sections: [
    {
      heading: 'They all run',
      html: `
<p>None of these measures shows an error. Each one was written by a sensible person. This is how you check:</p>
<ol><li><b>One cell by hand.</b> Take the smallest possible case and calculate it yourself.</li><li><b>The total row.</b> Does it answer the same question as the rows?</li><li><b>Edge cases</b>: a month without data, a shop without orders, the unfinished year.</li><li><b>Another filter</b>: click on something else. Does it still fit?</li></ol>
`,
      tip: 'Save your test cells: "May 2026, all shops: $23,635". After each change to the model you check them again, in a minute.'
    }
  ],
  exercises: [
    {
      id: 'fix-dax-1',
      title: 'Lie 1: The margin',
      instructions: `<p>Tess: "Your margin is about 61%. I get 58%." The measure <code>Margin</code> takes the average of the margins of all lines. Repair it so that it is calculated from the totals.</p>`,
      kind: 'bi',
      ready: true, columns: { Sales: { 'line margin': 'DIVIDE(Sales[sales] - Sales[quantity] * RELATED(Products[cost]), Sales[sales])' } }, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Cost: ['SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], Margin: ['AVERAGE(Sales[line margin])', '0.0%'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 10, h: 7, rows: ['Products[category]'], values: ['Total sales', 'Cost', 'Margin'] }] }],
      goals: [
      { t: 'The margin from the totals', f: function (s, h) { return (h.same('Margin', 'DIVIDE(SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), SUM(Sales[sales]))')); } }
    ],
      ask: [
      { q: 'Why was the old number different?', options: [['Rounding', 'The difference is larger.'], ['A bag of seeds for $3 counted as much as a pot for $60', 'The average of ratios gives every line the same weight.'], ['Cancelled orders', 'They aren\'t in the table.']], answer: 1 }
    ],
      solution: `measure Margin = DIVIDE([Total sales] - [Cost], [Total sales])`
    },
    {
      id: 'fix-dax-2',
      title: 'Lie 2: The share',
      instructions: `<p>Milo: "My shop has 100% of the sales!" In the table by shop, <code>Share</code> is 100% everywhere.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Share: ['DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Products)))', '0%'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 8, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Share'] }] }],
      goals: [
      { t: 'The share of all shops', f: function (s, h) { return (h.same('Share', 'DIVIDE(SUM(Sales[sales]), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Shops)))', [{ 'Shops[shop]': ['Station Road'] }, { 'Shops[shop]': ['Online'], 'Date[Year]': [2025] }, {}])); } }
    ],
      ask: [
      { q: 'What was wrong?', options: [['The formula of DIVIDE', 'It divided correctly.'], ['The filter on the products was removed, but the rows are shops', 'Remove the filter that makes the row.'], ['The format', '100% was calculated, not only displayed.']], answer: 1 }
    ],
      solution: `measure Share = DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Shops)))`
    },
    {
      id: 'fix-dax-3',
      title: 'Lie 3: The collapse',
      instructions: `<p>Rosa, in a panic: "2026: −43%!" The measure compares half a year with a whole one. The column <code>Date[Has data]</code> exists already. Repair <code>Last year</code>, so that the growth of 2026 becomes +11%.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Last year': ['CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '0%'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 8, h: 5, rows: ['Date[Year]'], values: ['Total sales', 'Last year', 'Growth'] }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: '2026 is compared with the first half of 2025', f: function (s, h) { return (Math.round(h.v('[Last year]', { 'Date[Year]': [2026] })) === 95588); } },
      { t: '2025 is still right', f: function (s, h) { return (Math.round(h.v('[Last year]', { 'Date[Year]': [2025] })) === 156230); }, keep: true },
      { t: 'The growth is right', f: function (s, h) { return (Math.abs(h.v('[Growth]', { 'Date[Year]': [2026] }) - 0.1099) < 0.001); } }
    ],
      solution: `measure Last year = CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))`
    },
    {
      id: 'fix-dax-4',
      title: 'Lie 4: The stock',
      instructions: `<p>Omar: "According to the report, we have 11,941 plants and pots in stock. There were 1,998 at the last count." Repair the measure <code>Stock</code>.</p>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Products', 'Stock'], rels: ['Stock[product_id] > Products[product_id]', 'Stock[stock_date] > Date[Date]'], measures: { Units: ['SUM(Stock[units])', '#,##0'], 'In stock': ['SUM(Stock[units])', '#,##0'] }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'v1', type: 'card', x: 0, y: 0, w: 4, h: 3, values: ['In stock'] }, { id: 'v2', type: 'table', x: 4, y: 0, w: 8, h: 7, rows: ['Products[category]'], values: ['In stock'] }] }],
      goals: [
      { t: 'The last count of the period', f: function (s, h) { return (h.v('[In stock]', { 'Date[Year]': [2026] }) === 1998 && h.v('[In stock]', { 'Date[Year]': [2025] }) === 1081); } },
      { t: 'A single month is still right', f: function (s, h) { return (h.v('[In stock]', { 'Date[Year]': [2026], 'Date[Month]': ['Apr'] }) === 2296); }, keep: true }
    ],
      ask: [
      { q: 'Why does nobody notice this mistake in a chart by month?', options: [['In each single month there is only one count, so the sum is right', 'The mistake only appears in totals and longer periods. So always test both.'], ['Because Omar looked at the wrong page', 'The mistake was in the measure.'], ['Because charts are inaccurate', 'The columns were right.']], answer: 0 }
    ],
      solution: `measure In stock = CALCULATE([Units], LASTNONBLANK(Date[Date], [Units]))`
    },
    {
      id: 'fix-dax-5',
      title: 'Lie 5: The average customer',
      instructions: `<p>Ida: "On average, a customer has brought us $154?" The measure divides <b>all</b> sales by the number of customers, including the sales <b>without</b> a customer number. Repair <code>Sales per customer</code>: only sales with a known customer, divided by the customers who bought.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Buyers: ['COUNTROWS(FILTER(VALUES(Sales[customer_id]), NOT ISBLANK(Sales[customer_id])))', '#,##0'], 'Sales per customer': ['DIVIDE([Total sales], [Buyers])', '$#,##0.00'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 10, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Buyers', 'Sales per customer'] }] }],
      goals: [
      { t: 'Only sales with a customer', f: function (s, h) { return (h.same('Sales per customer', 'DIVIDE(CALCULATE(SUM(Sales[sales]), NOT ISBLANK(Sales[customer_id])), [Buyers])')); } }
    ],
      ask: [
      { q: 'Which shop hardly changes?', options: [['Online: there, every purchase has a customer number', 'So the old measure made Online look worse than it is, compared with the shops.'], ['All change equally', 'Compare before and after.'], ['Harbour Street', 'Four of ten purchases there have no number.']], answer: 0 }
    ],
      solution: `measure Sales per customer = DIVIDE(CALCULATE([Total sales], NOT ISBLANK(Sales[customer_id])), [Buyers])`
    }
  ],
  quiz: [
    { q: 'What is the quickest test for a new measure?', options: ['Showing it to the boss', 'Calculating one small cell by hand and comparing', 'Reading it three times', 'Waiting for complaints'], answer: 1, explain: 'One cell, one month, one shop.' },
    { q: 'A share is 100% in every row. What is the cause?', options: ['All are equally good', 'The filter that makes the row wasn\'t removed in the divisor', 'The format is wrong', 'The model has no date table'], answer: 1, explain: 'Numerator and divisor saw the same rows.' },
    { q: 'A measure is right by month, but far too large by year. Which kind of number is it probably?', options: ['Sales', 'A level, such as stock', 'A price', 'A text'], answer: 1, explain: 'Levels take the last value, not the sum.' }
  ],
  project:
  {
    id: 'fix-dax-p',
    title: 'A set of measures for the report',
    instructions: `<p>Build the measures for the dashboard of the next chapter. All with a format.</p>
<ol><li><code>Orders</code>, <code>Average order</code></li><li><code>Gross profit</code>, <code>Margin</code></li><li><code>Last year</code> (fair, with <code>Date[Has data]</code>), <code>Growth</code></li><li><code>Online share</code> (always of all shops)</li><li>A page with a <b>matrix</b> by <code>Shops[shop]</code> that shows all of them for 2026.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2026] }, visuals: [] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
    { t: 'Orders and average order', f: function (s, h) { return (h.same('Orders', 'DISTINCTCOUNT(Sales[order_id])') && h.same('Average order', 'DIVIDE(SUM(Sales[sales]), DISTINCTCOUNT(Sales[order_id]))')); } },
    { t: 'Gross profit and margin', f: function (s, h) { return (h.same('Gross profit', 'SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))') && h.same('Margin', 'DIVIDE(SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), SUM(Sales[sales]))')); } },
    { t: 'A fair last year and the growth', f: function (s, h) { return (Math.round(h.v('[Last year]', { 'Date[Year]': [2026] })) === 95588 && Math.abs(h.v('[Growth]', { 'Date[Year]': [2026] }) - 0.1099) < 0.001); } },
    { t: 'The online share', f: function (s, h) { return (h.same('Online share', 'DIVIDE(CALCULATE(SUM(Sales[sales]), Shops[shop] = "Online"), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Shops)))', [{}, { 'Shops[shop]': ['Mill Lane'], 'Date[Year]': [2026] }])); } },
    { t: 'A matrix with all of them', f: function (s, h) { return (['Orders', 'Average order', 'Gross profit', 'Margin', 'Last year', 'Growth', 'Online share'].every((m) => h.visual((v, on) => v.type === 'matrix' && on(v, 'Shops[shop]') && on(v, m)))); } },
    { t: 'The percentages look like percentages', f: function (s, h) { return (['Margin', 'Growth', 'Online share'].every((m) => h.has(m) && /%/.test(h.fmt(m)))); } }
  ],
    solution: `measure Orders = DISTINCTCOUNT(Sales[order_id])
measure Average order = DIVIDE([Total sales], [Orders])
format Average order as $#,##0.00
measure Gross profit = [Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))
format Gross profit as $#,##0
measure Margin = DIVIDE([Gross profit], [Total sales])
format Margin as 0.0%
measure Last year = CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))
format Last year as $#,##0
measure Growth = DIVIDE([Total sales] - [Last year], [Last year])
format Growth as +0.0%;-0.0%
measure Online share = DIVIDE(CALCULATE([Total sales], Shops[shop] = "Online"), CALCULATE([Total sales], REMOVEFILTERS(Shops)))
format Online share as 0%
visual { id: 'a', type: 'matrix', rows: ['Shops[shop]'], values: ['Total sales', 'Last year', 'Growth', 'Orders', 'Average order', 'Gross profit', 'Margin', 'Online share'], w: 12 }`
  }
});
