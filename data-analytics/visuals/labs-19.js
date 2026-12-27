/* Tools inside the lessons of chapter 19 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-measures', {
    kind: 'bi',
    text: `<p>Write these measures (<b>New measure</b>), and add each one to the matrix:</p>
<ol><li><code>Orders</code> = the number of different <code>Sales[order_id]</code></li><li><code>Average order</code> = <code>Total sales</code> divided by <code>Orders</code>, with <code>DIVIDE</code>, format <code>$#,##0.00</code></li><li><code>Pieces</code> = the sum of <code>Sales[quantity]</code></li><li><code>Return rate</code> = the sum of <code>Sales[returned]</code> divided by the number of rows in Sales (<code>COUNTROWS</code>), format <code>0.0%</code></li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'matrix', x: 0, y: 0, w: 12, h: 7, rows: ['Products[category]'], cols: [], values: ['Total sales'] }] }],
    goals: [
      { t: 'Orders', f: function (s, h) { return (h.same('Orders', 'DISTINCTCOUNT(Sales[order_id])')); } },
      { t: 'Average order', f: function (s, h) { return (h.same('Average order', 'DIVIDE(SUM(Sales[sales]), DISTINCTCOUNT(Sales[order_id]))') && /\$/.test(h.fmt('Average order'))); } },
      { t: 'Pieces', f: function (s, h) { return (h.same('Pieces', 'SUM(Sales[quantity])')); } },
      { t: 'Return rate, in percent', f: function (s, h) { return (h.same('Return rate', 'DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))') && /%/.test(h.fmt('Return rate'))); } },
      { t: 'All four stand in the matrix', f: function (s, h) { return (['Orders', 'Average order', 'Pieces', 'Return rate'].every((m) => h.visual((v, on) => v.type === 'matrix' && on(v, m)))); } }
    ],
    ask: [
      { q: 'Add up the orders of the six categories. The sum is much larger than the total of 16,563. Why?', options: [['Some orders were counted twice by mistake', 'Within a category, each order counts once.'], ['The total is wrong', '16,563 orders is right.'], ['An order with a plant and a pot counts in both categories, but only once in the total', 'Different things can\'t simply be added up. The total row of a measure isn\'t a sum, it is its own calculation.']], answer: 2 }
    ],
    hint: 'Click the matrix first, then tick the new measure in the list of fields.',
    solution: `measure Orders = DISTINCTCOUNT(Sales[order_id])
measure Average order = DIVIDE([Total sales], [Orders])
format Average order as $#,##0.00
measure Pieces = SUM(Sales[quantity])
measure Return rate = DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))
format Return rate as 0.0%
set v1 { values: ['Total sales', 'Orders', 'Average order', 'Pieces', 'Return rate'] }`
  });

  DESK.lab('change-the-glass', {
    kind: 'bi',
    text: `<p>Write four measures and add them to the table by category:</p>
<ol><li><code>Pots sales</code> = <code>CALCULATE([Total sales], Products[category] = "Pots")</code></li><li><code>Pots only</code> = the same with <code>KEEPFILTERS( ... )</code></li><li><code>All categories</code> = <code>CALCULATE([Total sales], REMOVEFILTERS(Products[category]))</code></li><li><code>Share</code> = <code>Total sales</code> divided by <code>All categories</code>, format <code>0%</code></li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 7, rows: ['Products[category]'], values: ['Total sales'] }] }],
    goals: [
      { t: 'Pots sales, the same in every row', f: function (s, h) { return (h.same('Pots sales', 'CALCULATE(SUM(Sales[sales]), Products[category] = "Pots")', [{}, { 'Products[category]': ['Tools'] }, { 'Date[Year]': [2025] }])); } },
      { t: 'Pots only, blank in the others', f: function (s, h) { return (h.same('Pots only', 'CALCULATE(SUM(Sales[sales]), KEEPFILTERS(Products[category] = "Pots"))', [{}, { 'Products[category]': ['Tools'] }, { 'Products[category]': ['Pots'] }])); } },
      { t: 'All categories', f: function (s, h) { return (h.same('All categories', 'CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Products[category]))', [{}, { 'Products[category]': ['Tools'] }, { 'Shops[shop]': ['Online'] }])); } },
      { t: 'The share', f: function (s, h) { return (h.same('Share', 'DIVIDE(SUM(Sales[sales]), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Products[category])))', [{}, { 'Products[category]': ['Tools'] }, { 'Products[category]': ['Pots'], 'Date[Year]': [2024] }]) && /%/.test(h.fmt('Share'))); } },
      { t: 'All of them in the table', f: function (s, h) { return (['Pots sales', 'Pots only', 'All categories', 'Share'].every((m) => h.visual((v, on) => on(v, m)))); } }
    ],
    ask: [
      { q: '"Pots sales" shows $75,915 in the row "Tools", too. Why?', options: [['CALCULATE has replaced the filter "Tools" with "Pots"', 'The column is the same, so the old pane goes out.'], ['Tools and pots sell equally well', 'Tools: $33,909.'], ['A mistake', 'It does exactly what was written.']], answer: 0 }
    ],
    solution: `measure Pots sales = CALCULATE([Total sales], Products[category] = "Pots")
measure Pots only = CALCULATE([Total sales], KEEPFILTERS(Products[category] = "Pots"))
measure All categories = CALCULATE([Total sales], REMOVEFILTERS(Products[category]))
measure Share = DIVIDE([Total sales], [All categories])
format Share as 0%
set v1 { values: ['Total sales', 'Pots sales', 'Pots only', 'All categories', 'Share'] }`
  });

  DESK.lab('compare-the-seasons', {
    kind: 'bi',
    text: `<p>The page is filtered to 2026. Write and add to the table:</p>
<ol><li><code>Last year</code> = the same period last year</li><li><code>Growth</code> = <code>Total sales</code> divided by <code>Last year</code>, minus 1, format <code>+0%;-0%</code></li><li><code>Since January</code> with <code>TOTALYTD</code></li><li><code>Last 12 months</code> with <code>DATESINPERIOD</code></li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 9, rows: ['Date[Month]'], values: ['Total sales'] }] }],
    goals: [
      { t: 'The same period last year', f: function (s, h) { return (h.same('Last year', 'CALCULATE(SUM(Sales[sales]), SAMEPERIODLASTYEAR(Date[Date]))', [{ 'Date[Year]': [2026] }, { 'Date[Year]': [2025], 'Date[Month]': ['May'] }])); } },
      { t: 'The growth in percent', f: function (s, h) { return (h.near(h.v('[Growth]', { 'Date[Year]': [2026], 'Date[Month]': ['May'] }), h.v('DIVIDE([Total sales], CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))) - 1', { 'Date[Year]': [2026], 'Date[Month]': ['May'] })) && /%/.test(h.fmt('Growth'))); } },
      { t: 'Since January', f: function (s, h) { return (h.same('Since January', 'TOTALYTD(SUM(Sales[sales]), Date[Date])', [{ 'Date[Year]': [2026], 'Date[Month]': ['Apr'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Nov'] }])); } },
      { t: 'The last twelve months', f: function (s, h) { return (h.same('Last 12 months', 'CALCULATE(SUM(Sales[sales]), DATESINPERIOD(Date[Date], MAX(Date[Date]), -12, MONTH))', [{ 'Date[Year]': [2026], 'Date[Month]': ['Apr'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Nov'] }])); } },
      { t: 'All in the table', f: function (s, h) { return (['Last year', 'Growth', 'Since January', 'Last 12 months'].every((m) => h.visual((v, on) => on(v, m)))); } }
    ],
    ask: [
      { q: 'The total row says: 2026 $106,097, last year $185,908, growth −43%. Is the company collapsing?', options: [['The formula for growth is wrong', 'Per month, it is right.'], ['Yes', 'Each month is above last year!'], ['No: six months are compared with twelve. The year isn\'t over yet', 'The most common mistake with dates. The next section shows the remedy.']], answer: 2 }
    ],
    solution: `measure Last year = CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))
format Last year as $#,##0
measure Growth = DIVIDE([Total sales], [Last year]) - 1
format Growth as +0%;-0%
measure Since January = TOTALYTD([Total sales], Date[Date])
format Since January as $#,##0
measure Last 12 months = CALCULATE([Total sales], DATESINPERIOD(Date[Date], MAX(Date[Date]), -12, MONTH))
format Last 12 months as $#,##0
set v1 { values: ['Total sales', 'Last year', 'Growth', 'Since January', 'Last 12 months'] }`
  });

  DESK.lab('stock-on-the-shelf', {
    kind: 'bi',
    text: `<p><code>Units</code> = <code>SUM(Stock[units])</code> is there already.</p>
<ol><li><code>Stock at the end</code> = <code>CALCULATE([Units], LASTNONBLANK(Date[Date], [Units]))</code></li><li><code>Average stock</code> = the average of the month-end values: <code>AVERAGEX(VALUES(Date[Year month]), [Stock at the end])</code></li><li>Add both to the table and compare the total row of the three.</li></ol>`,
    ready: true, use: ['Sales', 'Products', 'Stock'], rels: ['Stock[product_id] > Products[product_id]', 'Stock[stock_date] > Date[Date]'], measures: { Units: ['SUM(Stock[units])', '#,##0'] }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 7, rows: ['Date[Month]'], values: ['Units'] }] }],
    goals: [
      { t: 'The stock at the end of a period', f: function (s, h) { return (h.v('[Stock at the end]', { 'Date[Year]': [2026] }) === 1998 && h.v('[Stock at the end]', { 'Date[Year]': [2025] }) === 1081 && h.v('[Stock at the end]', { 'Date[Year]': [2026], 'Date[Month]': ['Feb'] }) === 1423); } },
      { t: 'The average stock', f: function (s, h) { return (Math.abs(h.v('[Average stock]', { 'Date[Year]': [2026] }) - 1990.17) < 1); } },
      { t: 'Both in the table', f: function (s, h) { return (['Stock at the end', 'Average stock'].every((m) => h.visual((v, on) => on(v, m)))); } }
    ],
    ask: [
      { q: 'The total row of <code>Units</code> shows 11,941. What is this number?', options: [['The stock of the year', 'A year has no stock, only its last day has one.'], ['The stock on 30 June', 'It was 1,998.'], ['Nothing: the same plants were counted at each month\'s end', 'Whoever orders by it orders nothing for half a year.']], answer: 2 }
    ],
    solution: `measure Stock at the end = CALCULATE([Units], LASTNONBLANK(Date[Date], [Units]))
format Stock at the end as #,##0
measure Average stock = AVERAGEX(VALUES(Date[Year month]), [Stock at the end])
format Average stock as #,##0
set v1 { values: ['Units', 'Stock at the end', 'Average stock'] }`
  });

  DESK.lab('tidy-the-measure', {
    kind: 'bi',
    text: `<p>The measure <code>Growth</code> calculates last year three times. Rewrite it with <code>VAR</code>, without changing the result.</p>
<ol><li>At least two variables and <code>RETURN</code>.</li><li><code>SAMEPERIODLASTYEAR</code> occurs only once.</li><li>The result is the same as before.</li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Growth: ['IF(ISBLANK(CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))), BLANK(), ([Total sales] - CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))) / CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date])))', '0.0%'] }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 8, h: 7, rows: ['Date[Month]'], values: ['Total sales', 'Growth'] }] }],
    goals: [
      { t: 'Two variables and RETURN', f: function (s, h) { return ((h.def('Growth').match(/\bVAR\b/gi) || []).length >= 2 && /\bRETURN\b/i.test(h.def('Growth'))); } },
      { t: 'Last year is written down only once', f: function (s, h) { return ((h.def('Growth').match(/SAMEPERIODLASTYEAR/gi) || []).length === 1); } },
      { t: 'The numbers are the same as before', f: function (s, h) { return (h.same('Growth', 'DIVIDE([Total sales] - CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date])), CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date])))', [{ 'Date[Year]': [2026], 'Date[Month]': ['May'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Feb'] }, { 'Date[Year]': [2024], 'Date[Month]': ['Feb'] }])); }, keep: true }
    ],
    hint: 'Click the pencil beside <code>Growth</code> in the list of fields.',
    solution: `measure Growth = VAR now = [Total sales] VAR before = CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date])) RETURN IF(ISBLANK(before), BLANK(), DIVIDE(now - before, before))`
  });

  DESK.lab('running-total', {
    kind: 'bi',
    text: `<p>Select the table, then open <b>Visual calculations</b> on the right, and add:</p>
<ol><li><code>So far</code> = <code>RUNNINGSUM([Total sales])</code></li><li><code>Change</code> = <code>[Total sales] - PREVIOUS([Total sales])</code></li><li><code>Smooth</code> = <code>MOVINGAVERAGE([Total sales], 3)</code></li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, can: { calcs: true, measure: false }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2025] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 9, rows: ['Date[Month]'], values: ['Total sales'] }] }],
    goals: [
      { t: 'A running total', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /RUNNINGSUM/i.test(x))); } },
      { t: 'The change to the month before', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /PREVIOUS/i.test(x) && /-/.test(x))); } },
      { t: 'A moving average', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /MOVINGAVERAGE/i.test(x))); } }
    ],
    ask: [
      { q: 'In January, <code>Change</code> shows the whole sales, 9,647. Why isn\'t it compared with December 2024?', options: [['December 2024 had no sales', 'It had 13,017.'], ['A mistake in the function', 'It does what it can.'], ['The calculation only sees the chart, and December 2024 isn\'t in it', 'An empty value counts as 0 here. For a real comparison with last month, you need a measure with DATEADD.']], answer: 2 }
    ],
    solution: `set v1 { calcs: { 'So far': 'RUNNINGSUM([Total sales])', 'Change': '[Total sales] - PREVIOUS([Total sales])', 'Smooth': 'MOVINGAVERAGE([Total sales], 3)' } }`
  });
})();
