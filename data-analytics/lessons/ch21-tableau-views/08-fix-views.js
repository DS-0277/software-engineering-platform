window.LESSONS.push({
  id: 'fix-views',
  title: 'Fix-it set',
  summary: 'Five views that show the wrong thing.',
  sections: [
    {
      heading: 'Five tickets',
      html: `
<p>Each sheet has exactly one fault. The numbers aren't wrong, the <b>view</b> answers a different question from the one that was asked. First say aloud: "This view shows for each ... the ...". Then you usually have it.</p>
`
    },
    {
      heading: 'A list for searching',
      html: `
<ol><li>How many marks are there, and how many should there be?</li><li>Is the date a part or a point?</li><li>Is the function right: sum, average, count, distinct count?</li><li>Is there a dimension on Colour or Detail that splits too much?</li><li>Do two axes have the same scale?</li><li>Which filters are active, and do they run in the right order?</li><li>Does the axis begin at zero if there are bars?</li></ol>
`,
      tip: 'In Tableau, right-click on a mark and choose "View Data". There you see the rows behind it, and this settles most discussions.'
    }
  ],
  exercises: [
    {
      id: 'fix-views-1',
      title: 'Ticket 1: Christmas in summer',
      instructions: `<p>Rosa: "You said that May 2026 was our best May. But it says 62,909! And where is last year?" The sheet should show the <b>course over all 30 months</b>.</p>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Sales by month', cols: ['MONTH(date)'], rows: ['SUM(sales)'], title: 'Sales by month' }],
      goals: [
      { t: 'The line has 30 points', f: function (s, h) { return (h.marks('Sales by month') === 30 && h.on('cols', 'MONTH(date)~', 'Sales by month')); } },
      { t: 'Still the sum of the sales, as a line', f: function (s, h) { return (h.only('rows', ['SUM(sales)'], 'Sales by month') && h.mark('Sales by month') === 'line'); }, keep: true }
    ],
      ask: [
      { q: 'What was wrong?', options: [['The sum', 'It was calculated correctly.'], ['The month was a part of the date, so all three Mays were in one point', 'Blue instead of green.'], ['The filter', 'There was none.']], answer: 1 }
    ],
      solution: `cols MONTH(date)~`
    },
    {
      id: 'fix-views-2',
      title: 'Ticket 2: The expensive tools',
      instructions: `<p>Omar: "According to this, houseplants are our most expensive category. $160,010 per piece?" The sheet should show the <b>average price per piece</b> by category, largest first.</p>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Price by category', rows: ['category'], cols: ['SUM(sales)'], title: 'Average price' }],
      goals: [
      { t: 'The average of the price', f: function (s, h) { return (h.only('cols', ['AVG(unit_price)'], 'Price by category')); } },
      { t: 'Largest first', f: function (s, h) { return (h.sorted('category', 'AVG(unit_price)', 'Price by category')); } }
    ],
      ask: [
      { q: 'Is <code>AVG(unit_price)</code> the average price of our products?', options: [['Yes', 'Not quite.'], ['It is the average over the sales <b>lines</b>: what is sold often counts more', 'For the price list, you would need one row per product.'], ['No, it is the most expensive one', 'That would be MAX.']], answer: 1 }
    ],
      solution: `cols AVG(unit_price)
sort category by AVG(unit_price) desc`
    },
    {
      id: 'fix-views-3',
      title: 'Ticket 3: The rainbow',
      instructions: `<p>Milo: "I only want to know which shop has how many sales. What are all these stripes?" One bar per shop, with the number as a label, sorted.</p>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], color: ['product'], label: ['SUM(sales)'] }],
      goals: [
      { t: 'Four marks', f: function (s, h) { return (h.marks('Shops') === 4); } },
      { t: 'The number at each bar', f: function (s, h) { return (h.on('label', 'SUM(sales)', 'Shops')); }, keep: true },
      { t: 'Largest first', f: function (s, h) { return (h.sorted('shop', 'SUM(sales)', 'Shops')); } }
    ],
      solution: `color off
sort shop by SUM(sales) desc`
    },
    {
      id: 'fix-views-4',
      title: 'Ticket 4: We are above the target!',
      instructions: `<p>Rosa was pleased: "The orange line is always above the blue one!" Tess doubts it. Two axes, two scales. Make it comparable.</p>`,
      kind: 'tableau',
      data: function (F, t) { return { Sales: F.sales(), Targets: t() }; }, base: 'Sales', can: { links: true, calc: false }, fields: ['shop', 'category', 'product', 'date', 'quantity', 'sales', 'cost', 'month', 'target'], sheets: [{ name: 'Targets by shop' }],
links: [{ to: 'Targets', on: [['shop', 'shop']], kind: 'relate' }], can: { links: true, calc: false }, sheets: [{ name: 'Target', cols: ['MONTH(date)~'], rows: ['SUM(target)', 'SUM(sales)'], dual: true, filters: [{ f: 'YEAR(date)', in: [2026] }] }],
      goals: [
      { t: 'Both axes have the same scale', f: function (s, h) { return (h.sheet('Target').dual === 'sync'); } },
      { t: 'The target belongs to its month', f: function (s, h) { return (h.near(h.val({}, 'SUM(target)', 'Target'), 10800)); } }
    ],
      ask: [
      { q: 'There were two mistakes at once. What was the second one?', options: [['The filter on the year', 'It is right.'], ['The tables were only matched by shop: each month showed the target of all months together', '438,650 in every month. Only the same scale revealed it.'], ['The kind of mark', 'Not a mistake.']], answer: 1 }
    ],
      hint: 'First "Same scale". Then the lines lie so far apart that something else must be wrong: look at <b>Relate data</b>.',
      solution: `dual sync
link Targets relate { on: [['shop', 'shop'], ["DATETRUNC('month',[date])", 'month']] }`
    },
    {
      id: 'fix-views-5',
      title: 'Ticket 5: Top 3 of the pots',
      instructions: `<p>Ida: "I want the top 3 of the <b>pots</b>. The sheet is empty!" The sheet has two filters: the top 3 of all products, and the category Pots.</p>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Top pots', rows: ['product'], cols: ['SUM(sales)'], filters: [{ f: 'product', top: { n: 3, by: 'SUM(sales)' } }, { f: 'category', in: ['Pots'] }], sorts: { product: { by: 'SUM(sales)', desc: true } } }],
      goals: [
      { t: 'Three pots', f: function (s, h) { return (h.members('product', 'Top pots').join() === 'Glazed pot,Clay pot, small,Clay pot, large'); } },
      { t: 'The category runs first', f: function (s, h) { return (!!(h.filter('category', 'Top pots') || {}).context); } },
      { t: 'Still a top 3', f: function (s, h) { return (((h.filter('product', 'Top pots') || {}).top || {}).n === 3); }, keep: true }
    ],
      solution: `filter category in Pots context
filter product top 3 by SUM(sales)`
    }
  ],
  quiz: [
    { q: 'A view should have 4 marks but has 148. What do you check first?', options: ['The data source', 'Whether a dimension on Colour, Label or Detail splits the marks', 'The font', 'The totals'], answer: 1, explain: '4 shops × 37 products = 148.' },
    { q: '"Top 3 of the pots" shows only one pot. What helps?', options: ['A larger top N', 'Make the category a context filter', 'Remove the category', 'Another colour'], answer: 1, explain: 'Then the top N is calculated only among the pots.' },
    { q: 'How do you see the rows behind a mark in Tableau?', options: ['"View Data" in the context menu', 'By publishing', 'With Show Me', 'Not at all'], answer: 0, explain: 'There one sees immediately whether something was doubled.' }
  ],
  project:
  {
    id: 'fix-views-p',
    title: 'The workbook for the team',
    instructions: `<p>Build a workbook of four sheets that answers four questions correctly. All about <b>2026</b>.</p>
<ol><li><b>Growth</b>: sales by month as a <b>part</b> of the date, one line per year (2025 and 2026 only: filter on the year).</li><li><b>Shops</b>: sales by shop, sorted, with a label.</li><li><b>Best sellers</b>: the top 10 products of <b>2026</b> (the year as a context filter), sorted.</li><li><b>Towns</b>: sales by town as bars, without Null, sorted, 2026.</li><li>Each sheet has a title that says the answer (at least 15 characters).</li></ol>`,
    kind: 'tableau',
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Growth' }],
    goals: [
    { t: 'Growth: two lines, month by month', f: function (s, h) { return (h.only('cols', ['MONTH(date)'], 'Growth') && h.on('color', 'YEAR(date)', 'Growth') && h.marks('Growth') === 18); } },
    { t: 'Shops: sorted, with a label', f: function (s, h) { return (h.on('rows', 'shop', 'Shops') && h.sorted('shop', 'SUM(sales)', 'Shops') && h.on('label', 'SUM(sales)', 'Shops') && !!h.filter('YEAR(date)', 'Shops')); } },
    { t: 'Best sellers: the ten best of 2026', f: function (s, h) { return (h.marks('Best sellers') === 10 && h.members('product', 'Best sellers').includes('Lavender') && !!(h.filter('YEAR(date)', 'Best sellers') || {}).context && h.sorted('product', 'SUM(sales)', 'Best sellers')); } },
    { t: 'Towns: five, sorted', f: function (s, h) { return (h.marks('Towns') === 5 && h.sorted('town', 'SUM(sales)', 'Towns') && !!h.filter('YEAR(date)', 'Towns')); } },
    { t: 'Titles that say something', f: function (s, h) { return (['Growth', 'Shops', 'Best sellers', 'Towns'].every((n) => !!h.sheet(n) && (h.sheet(n).title || '').length >= 15)); } }
  ],
    solution: `cols MONTH(date)
rows SUM(sales)
color YEAR(date)
filter YEAR(date) in 2025; 2026
title Every month of 2026 is above 2025
sheet Shops
rows shop
cols SUM(sales)
label SUM(sales)
sort shop by SUM(sales) desc
filter YEAR(date) in 2026
title Online is now close behind Harbour Street
sheet Best sellers
rows product
cols SUM(sales)
filter YEAR(date) in 2026 context
filter product top 10 by SUM(sales)
sort product by SUM(sales) desc
title Lavender leads in the first half of 2026
sheet Towns
rows town
cols SUM(sales)
filter town not Null
filter YEAR(date) in 2026
sort town by SUM(sales) desc
title Saltmarsh buys the most`
  }
});
