/* Tools inside the lessons of chapter 22 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('profit-done-right', {
    kind: 'tableau',
    text: `<ol><li>A calculated field <b>Profit</b> = <code>SUM([sales]) - SUM([cost])</code></li><li>A calculated field <b>Margin</b> = <code>[Profit] / SUM([sales])</code></li><li>Sheet: <code>category</code> on Rows, <code>Profit</code> on Columns, <code>Margin</code> on Label. Sorted by Profit, largest first.</li><li>Then try <code>SUM([sales]) - [cost]</code> and read the message.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
    goals: [
      { t: 'Profit is right', f: function (s, h) { return (h.equals('Profit', 'SUM([sales]) - SUM([cost])')); } },
      { t: 'Margin is calculated on the totals', f: function (s, h) { return (h.equals('Margin', '(SUM([sales]) - SUM([cost])) / SUM([sales])')); } },
      { t: 'The view: profit and margin by category', f: function (s, h) { return (h.on('rows', 'category') && h.on('cols', 'Profit') && h.on('label', 'Margin')); } },
      { t: 'The largest profit first', f: function (s, h) { return (h.sorted('category', 'Profit')); } }
    ],
    ask: [
      { q: 'Which category has the highest margin, and is it the most important one?', options: [['Houseplants, both', 'They have the largest profit, but the lowest margin: 54.3%.'], ['Seeds & bulbs with 68.9%, but in profit they are only fourth', 'A high margin on small sales is a small profit. You always need both numbers.'], ['Tools', '54.9%, one of the lowest.']], answer: 1 }
    ],
    hint: '"New calculated field" is above the shelves. The name goes on top, the formula below.',
    solution: `calc Profit = SUM([sales]) - SUM([cost])
calc Margin = [Profit] / SUM([sales])
rows category
cols Profit
label Margin
sort category by Profit desc`
  });

  DESK.lab('top-in-context', {
    kind: 'tableau',
    text: `<p>The sheet should show the 10 best products of the <b>category Garden plants</b>.</p>
<ol><li>Look at the sheet and at the counters below. How many bars are there?</li><li>Change the filter on <code>category</code>, so that it is a <b>context</b> filter.</li><li>Then make it the top <b>5</b>.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { order: true }, sheets: [{ name: 'Best garden plants', rows: ['product'], cols: ['SUM(sales)'], filters: [{ f: 'category', in: ['Garden plants'] }, { f: 'product', top: { n: 10, by: 'SUM(sales)' } }], sorts: { product: { by: 'SUM(sales)', desc: true } } }],
    goals: [
      { t: 'The category is in the context', f: function (s, h) { return (!!(h.filter('category') || {}).context); } },
      { t: 'Exactly the top 5 of the garden plants', f: function (s, h) { return (h.marks() === 5 && ((h.filter('product') || {}).top || {}).n === 5); } }
    ],
    ask: [
      { q: 'With both as normal filters, how many garden plants were in the picture?', options: [['10', 'Not even close.'], ['Only those that are among the top 10 of the whole company', 'The top 10 was calculated first, over all categories.'], ['None', 'Lavender, for example, is among them.']], answer: 1 }
    ],
    hint: 'Click the filter pill, then tick "Context filter".',
    solution: `filter category in Garden plants context
filter product top 5 by SUM(sales)`
  });

  DESK.lab('on-the-view', {
    kind: 'tableau',
    text: `<ol><li>Sheet <b>Running</b>: columns <code>MONTH(date)</code> (blue part), rows the <b>running total</b> of <code>SUM(sales)</code>, colour <code>YEAR(date)</code>.</li><li>Sheet <b>Share</b>: rows <code>category</code>, label the <b>percent of total</b> of <code>SUM(sales)</code>.</li><li>Sheet <b>Smooth</b>: columns <code>MONTH(date)</code> as a point in time, rows <code>SUM(sales)</code> and beside it the <b>moving average</b> (3 months), dual axis, same scale.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
sheets: [{ name: 'Running' }],
    goals: [
      { t: 'Running: one line per year', f: function (s, h) { return (h.on('cols', 'MONTH(date)', 'Running') && h.on('color', 'YEAR(date)', 'Running') && h.near(Math.max(...h.shows('Running')), 185907.8)); } },
      { t: 'Share: adds up to 100%', f: function (s, h) { return (h.on('rows', 'category', 'Share') && h.view('Share').marks.some((m) => Object.values(m.v).some((x) => Math.abs(x - 160010.4 / 448234.77) < 1e-6))); } },
      { t: 'Smooth: sales and their average on one scale', f: function (s, h) { return (h.on('rows', 'SUM(sales)', 'Smooth') && h.sheet('Smooth').rows.length === 2 && h.sheet('Smooth').dual === 'sync' && h.shows('Smooth').some((x) => Math.abs(x - 20753.353) < 0.01)); } }
    ],
    ask: [
      { q: 'In the sheet "Running", where is 2026 in June compared with 2025?', options: [['Above: 106,097 against 95,588', 'This is the best picture for "Are we on course?".'], ['You can\'t compare them', 'This is exactly what the blue month is good for.'], ['Below', 'Look at the last point of the shortest line.']], answer: 0 }
    ],
    hint: 'Put <code>SUM(sales)</code> on the shelf, click the pill, then "Quick table calculation".',
    solution: `calc Running total of sales = RUNNING_SUM(SUM([sales]))
cols MONTH(date)
rows Running total of sales
color YEAR(date)
sheet Share
calc Percent of total of sales = SUM([sales]) / TOTAL(SUM([sales]))
format Percent of total of sales as 0.0%
rows category
label Percent of total of sales
sheet Smooth
calc Moving average of sales = WINDOW_AVG(SUM([sales]), -2, 0)
cols MONTH(date)~
rows SUM(sales), Moving average of sales
dual sync`
  });

  DESK.lab('across-or-down', {
    kind: 'tableau',
    text: `<p>The sheet shows the share of each shop by year. It isn't clear of what!</p>
<ol><li>Look at the numbers. Which cells add up to 100%, the rows or the columns?</li><li>Change <b>Compute using</b> of the pill <code>Share</code>, so that <b>each year</b> (each column) adds up to 100%.</li><li>On the sheet <b>Of everything</b>, change it so that all 12 cells together are 100%.</li><li>On the sheet <b>Safe</b>, choose the field <code>shop</code> instead of a direction. Then press <b>Swap</b>: the numbers stay right!</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { sheets: true, quick: false }, calcs: { Share: 'SUM([sales]) / TOTAL(SUM([sales]))' }, formats: { Share: '0.0%' }, sheets: [{ name: 'Per year', rows: ['shop'], cols: ['YEAR(date)'], label: ['Share'] }, { name: 'Of everything', rows: ['shop'], cols: ['YEAR(date)'], label: ['Share'] }, { name: 'Safe', rows: ['shop'], cols: ['YEAR(date)'], label: ['Share'] }],
    goals: [
      { t: 'Per year: each year adds up to 100%', f: function (s, h) { return (Math.abs(h.val({ shop: 'Online', 'YEAR(date)': 2026 }, 'Share', 'Per year') - 0.3035) < 0.001); } },
      { t: 'Of everything: all cells together are 100%', f: function (s, h) { return (Math.abs(h.shows('Of everything').reduce((a, b) => a + b, 0) - 1) < 1e-6); } },
      { t: 'Safe: along the shop, even after swapping', f: function (s, h) { return ((h.using('Share', 'Safe') || {}).dims && h.only('cols', ['shop'], 'Safe') && Math.abs(h.val({ shop: 'Online', 'YEAR(date)': 2026 }, 'Share', 'Safe') - 0.3035) < 0.001); } }
    ],
    ask: [
      { q: 'With the default setting, Online showed 31.4% for 2026. Of what?', options: [['Of the target', 'There is no target here.'], ['Of the sales of all shops in 2026', 'That would be 30.4%.'], ['Of all sales of Online: 31.4% of them were made in 2026', 'The row was 100%, not the column. Both numbers look equally credible!']], answer: 2 }
    ],
    hint: 'Click the pill <code>Share</code> on Label. In its menu, you find "Compute using".',
    solution: `go Per year
using Share down
go Of everything
using Share across then down
go Safe
using Share { dims: ['shop'] }
swap`
  });

  DESK.lab('new-or-returning', {
    kind: 'tableau',
    text: `<ol><li><b>First day</b> = <code>{ FIXED [customer_id] : MIN([date]) }</code></li><li><b>Kind</b> = <code>IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF DATETRUNC('month', [date]) = DATETRUNC('month', [First day]) THEN 'New' ELSE 'Returning' END</code></li><li>Sheet <b>New customers</b>: columns <code>MONTH(First day)</code> as a point in time, rows <code>COUNTD(customer_id)</code>.</li><li>Sheet <b>Sales by kind</b>: columns <code>MONTH(date)</code> as a point in time, rows <code>SUM(sales)</code>, colour <code>Kind</code>, as <b>areas</b> or bars.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
sheets: [{ name: 'New customers' }],
    goals: [
      { t: 'The first day of each customer', f: function (s, h) { return (h.equals('First day', '{ FIXED [customer_id] : MIN([date]) }', { rows: ['shop'] })); } },
      { t: 'New, returning, unknown', f: function (s, h) { return (h.equals('Kind', "IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF DATETRUNC('month', [date]) = DATETRUNC('month', [First day]) THEN 'New' ELSE 'Returning' END")); } },
      { t: 'New customers by month', f: function (s, h) { return (h.on('cols', 'MONTH(First day)~', 'New customers') && h.on('rows', 'COUNTD(customer_id)', 'New customers') && h.near(h.shows('New customers').reduce((a, b) => a + b, 0), 2919)); } },
      { t: 'Sales by kind over time', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Sales by kind') && h.on('color', 'Kind', 'Sales by kind') && h.on('rows', 'SUM(sales)', 'Sales by kind')); } }
    ],
    ask: [
      { q: 'Why does the share of returning customers rise all the time?', options: [['The company is getting better and better', 'Perhaps, but this doesn\'t prove it.'], ['Also because in January 2024 almost everyone was "new": the data begins there', 'A classic at the beginning of any data. The first months don\'t count.'], ['Because of FIXED', 'The formula is right.']], answer: 1 }
    ],
    hint: 'After saving <b>First day</b>, it appears in the list on the left as a date. Drop it on Columns and choose the month as a point in time.',
    solution: `calc First day = { FIXED [customer_id] : MIN([date]) }
calc Kind = IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF DATETRUNC('month', [date]) = DATETRUNC('month', [First day]) THEN 'New' ELSE 'Returning' END
cols MONTH(First day)~
rows COUNTD(customer_id)
sheet Sales by kind
cols MONTH(date)~
rows SUM(sales)
color Kind
mark area`
  });

  DESK.lab('one-step-finer', {
    kind: 'tableau',
    text: `<ol><li><b>Average day</b> = <code>AVG({ INCLUDE [date] : SUM([sales]) })</code></li><li><b>Average order</b> = <code>AVG({ INCLUDE [order_id] : SUM([sales]) })</code></li><li>Sheet <b>Shops</b>: rows <code>shop</code>, label <code>Average day</code> and <code>Average order</code>, only the year <b>2026</b>.</li><li>Now put <code>category</code> beside <code>shop</code> on Rows. Watch how both numbers become finer by themselves.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
formats: { 'Average day': '$#,##0.00', 'Average order': '$#,##0.00' }, sheets: [{ name: 'Shops' }],
    goals: [
      { t: 'The average day', f: function (s, h) { return (h.equals('Average day', 'AVG({ INCLUDE [date] : SUM([sales]) })', { rows: ['shop'] })); } },
      { t: 'The average order', f: function (s, h) { return (h.equals('Average order', 'AVG({ INCLUDE [order_id] : SUM([sales]) })', { rows: ['shop'] })); } },
      { t: 'Both by shop and category, 2026', f: function (s, h) { return (h.only('rows', ['shop', 'category'], 'Shops') && h.on('label', 'Average day', 'Shops') && h.on('label', 'Average order', 'Shops') && !!h.filter('YEAR(date)', 'Shops')); } }
    ],
    ask: [
      { q: 'A day without a single pot sold isn\'t in the data. What does this do to the average day for pots?', options: [['It is too low', 'The empty days would pull it down.'], ['Nothing', 'It makes a difference.'], ['It is too high: only days on which pots were sold are counted', 'Say "on days with sales", or divide by the number of open days.']], answer: 2 }
    ],
    solution: `calc Average day = AVG({ INCLUDE [date] : SUM([sales]) })
calc Average order = AVG({ INCLUDE [order_id] : SUM([sales]) })
rows shop
label Average day, Average order
filter YEAR(date) in 2026
rows shop, category`
  });

  DESK.lab('reader-dial', {
    kind: 'tableau',
    text: `<ol><li>Parameter <b>Top N</b>, value 10, from 3 to 20. Sheet <b>Best</b>: products by sales as bars, largest first, filtered to the top <code>Top N</code>.</li><li>Parameter <b>Show</b> with the list <code>Sales, Profit, Orders</code>.</li><li><b>Chosen value</b> = the <code>CASE</code> from above. Sheet <b>By shop</b>: rows <code>shop</code>, columns <code>Chosen value</code>.</li><li>Set <b>Top N</b> to 5 and <b>Show</b> to <b>Profit</b>.</li></ol>`,
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { sheets: true, param: true }, sheets: [{ name: 'Best' }],
    goals: [
      { t: 'The top N hangs on the parameter', f: function (s, h) { return (/Top N/.test(String(((h.filter('product', 'Best') || {}).top || {}).n)) && h.sorted('product', 'SUM(sales)', 'Best')); } },
      { t: 'Chosen value reacts to Show', f: function (s, h) { return (h.uses('Chosen value', '[Parameters].[Show]') && h.uses('Chosen value', 'SUM([cost])') && h.uses('Chosen value', 'COUNTD([order_id])')); } },
      { t: 'The dials are on 5 and Profit', f: function (s, h) { return (h.param('Top N') === 5 && h.param('Show') === 'Profit'); } },
      { t: 'Both sheets show it', f: function (s, h) { return (h.marks('Best') === 5 && h.near(h.val({ shop: 'Harbour Street' }, 'Chosen value', 'By shop'), 88197.16)); } }
    ],
    ask: [
      { q: 'The axis still says "Chosen value". What does the reader need?', options: [['A title that says what is shown, for example with the parameter in it', 'Tableau can insert <code>&lt;Parameters.Show&gt;</code> into the title.'], ['Three separate sheets', 'That is what you wanted to avoid.'], ['Nothing, they can see the control', 'On a printout, the control is missing.']], answer: 0 }
    ],
    hint: '"New parameter" is above the shelves. In the filter, you can choose "Top N" from the list beside the number.',
    solution: `param Top N = 10 { min: 3, max: 20 }
rows product
cols SUM(sales)
sort product by SUM(sales) desc
filter product top [Parameters].[Top N] by SUM(sales)
param Show = Sales { list: ['Sales', 'Profit', 'Orders'] }
sheet By shop
calc Chosen value = CASE [Parameters].[Show] WHEN 'Sales' THEN SUM([sales]) WHEN 'Profit' THEN SUM([sales]) - SUM([cost]) ELSE COUNTD([order_id]) END
rows shop
cols Chosen value
dial Top N 5
dial Show Profit`
  });
})();
