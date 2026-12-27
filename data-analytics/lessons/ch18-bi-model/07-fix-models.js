window.LESSONS.push({
  id: 'fix-models',
  title: 'Fix-it set',
  summary: 'Five models that give wrong totals.',
  sections: [
    {
      heading: 'Five tickets',
      html: `
<p>Five reports from the last months, all with real mistakes. None shows an error message. That is the nasty thing about models: <b>they always answer</b>.</p>
<p>Go about it like this:</p>
<ol><li>Which number is suspicious, and how do you know?</li><li>Look at the model: is every line there? Solid or dashed? Between the right columns?</li><li>Repair <b>one</b> thing, then look at the number again.</li><li>Check against a number you know: total sales $448,235.</li></ol>
`,
      tip: 'Keep a page "Check" in every report: total, number of rows, newest date, sales by each dimension. It takes five minutes to build and finds four of the five mistakes here.'
    }
  ],
  exercises: [
    {
      id: 'fix-models-1',
      title: 'Ticket 1: All categories are equal',
      instructions: `<p>Ida: "Every product category has made exactly $448,235. Can that be?" Find what is missing.</p>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], can: { measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'bar', x: 0, y: 0, w: 8, h: 6, rows: ['Products[category]'], values: ['Total sales'], title: 'Sales by category' }] }],
      play: `unrelate Sales[product_id] > Products[product_id]`,
      goals: [
      { t: 'Houseplants show their real sales', f: function (s, h) { return (Math.round(h.v('[Total sales]', { 'Products[category]': ['Houseplants'] })) === 160010); } },
      { t: 'The total is still right', f: function (s, h) { return (Math.round(h.v('[Total sales]')) === 448235); }, keep: true }
    ],
      ask: [
      { q: 'How did you recognise it?', options: [['By the colour', 'Colours say nothing about the model.'], ['By an error message', 'There was none.'], ['The same large number in every row, equal to the total', 'The filter of the category doesn\'t reach the sales.']], answer: 2 }
    ],
      solution: `relate Sales[product_id] > Products[product_id]`
    },
    {
      id: 'fix-models-2',
      title: 'Ticket 2: Mill Lane is so weak',
      instructions: `<p>Rosa: "According to this, Harbour Street makes 80% of the sales, and Online hardly anything!" The relationship to the shops exists. But look at <b>which columns</b> it connects.</p>`,
      kind: 'bi',
      ready: true, rels0: ['Sales[order_date] > Date[Date]', 'Sales[quantity] > Shops[shop_id]', 'Sales[product_id] > Products[product_id]', 'Sales[customer_id] > Customers[customer_id]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], can: { measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 8, h: 6, rows: ['Shops[shop]'], values: ['Total sales'], title: 'Sales by shop' }] }],
      goals: [
      { t: 'The wrong connection is gone', f: function (s, h) { return (!h.rel('Sales[quantity]', 'Shops[shop_id]')); } },
      { t: 'Online shows its real sales', f: function (s, h) { return (Math.round(h.v('[Total sales]', { 'Shops[shop]': ['Online'] })) === 102666); } }
    ],
      ask: [
      { q: 'Why was there no error?', options: [['Quantity 1, 2, 3 and 4 also exist as shop numbers. To the tool, a match is a match', 'It compares values, not meanings. The <code>(Blank)</code> came from quantities of 5 and more.'], ['Because the relationship was inactive', 'It was active, unfortunately.'], ['Because the numbers were right', 'They weren\'t.']], answer: 0 }
    ],
      solution: `unrelate Sales[quantity] > Shops[shop_id]
relate Sales[shop_id] > Shops[shop_id]`
    },
    {
      id: 'fix-models-3',
      title: 'Ticket 3: Sales in months that make no sense',
      instructions: `<p>Tess: "The report for Online has other monthly sales than my books, though the total is almost right. I book on the day of the <b>order</b>." Bring the model into line with the books.</p>`,
      kind: 'bi',
      ready: true, rels0: ['Sales[delivery_date] > Date[Date]', 'Sales[order_date] > Date[Date] off', 'Sales[shop_id] > Shops[shop_id]', 'Sales[product_id] > Products[product_id]', 'Sales[customer_id] > Customers[customer_id]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], can: { measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 12, h: 6, rows: ['Date[Month]'], values: ['Total sales'], title: 'Online 2026 by month' }], filters: { 'Shops[shop]': ['Online'], 'Date[Year]': [2026] } }],
      goals: [
      { t: 'The order date is the active connection', f: function (s, h) { return (h.rel('Sales[order_date]', 'Date[Date]')); } },
      { t: 'The delivery date stays in the model, but inactive', f: function (s, h) { return (h.rel('Sales[delivery_date]', 'Date[Date]', 'off')); } },
      { t: 'The first half of 2026 is right for Online', f: function (s, h) { return (Math.round(h.v('[Total sales]', { 'Shops[shop]': ['Online'], 'Date[Year]': [2026] })) === 32201); } }
    ],
      hint: 'Remove the active one first. Only then can the other one become active. In the end, add the delivery date again.',
      solution: `unrelate Sales[delivery_date] > Date[Date]
unrelate Sales[order_date] > Date[Date]
relate Sales[order_date] > Date[Date]
relate Sales[delivery_date] > Date[Date] off`
    },
    {
      id: 'fix-models-4',
      title: 'Ticket 4: The target never changes',
      instructions: `<p>Omar: "Our target is $438,650 in January, in February, in every month!" The measure <code>Target total</code> is right. What is missing?</p>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Target total': ['SUM(Targets[target])', '$#,##0'] }, views: ['report', 'model'], can: { measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 12, h: 6, rows: ['Date[Month]'], values: ['Total sales', 'Target total'], title: 'Sales and target 2026' }], filters: { 'Date[Year]': [2026] } }],
      goals: [
      { t: 'The target of the first half of 2026 is right', f: function (s, h) { return (Math.round(h.v('[Target total]', { 'Date[Year]': [2026] })) === 107300); } },
      { t: 'The target hangs on the calendar', f: function (s, h) { return (h.rel('Targets[month]', 'Date[Date]')); } }
    ],
      ask: [
      { q: 'By shop, the target was right from the beginning. Why?', options: [['By chance', 'There is a reason in the model.'], ['The relationship to Shops existed, only the one to Date was missing', 'Each dimension needs its own line to each fact table. So test each one.'], ['Shops are more important than months', 'The model knows nothing about importance.']], answer: 1 }
    ],
      solution: `relate Targets[month] > Date[Date]`
    },
    {
      id: 'fix-models-5',
      title: 'Ticket 5: The calendar without order',
      instructions: `<p>The chart runs Apr, Aug, Dec ..., and in the table below, the year 2024 has sales of "2,024" somewhere in the total. Two things to repair:</p>
<ol><li>Sort <code>Date[Month]</code> by <code>Date[Month number]</code>.</li><li>In the table <code>v2</code>, the year is <b>added up</b> as a value. Put <code>Date[Year]</code> into the rows instead.</li></ol>`,
      kind: 'bi',
      data: 'star', use: ['Sales', 'Shops'], rels: ['Sales[shop_id] > Shops[shop_id]', 'Sales[order_date] > Date[Date]'], tablesDax: { Date: 'CALENDAR(DATE(2024,1,1), DATE(2026,12,31))' }, columns: { Date: { Year: 'YEAR(Date[Date])', 'Month number': 'MONTH(Date[Date])', Month: 'FORMAT(Date[Date], "mmm")' } }, dateTable: 'Date[Date]', measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'data', 'model'], can: { measure: false, dates: true }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 7, h: 6, rows: ['Date[Month]'], values: ['Total sales'], title: 'Sales by month' }, { id: 'v2', type: 'table', x: 7, y: 0, w: 5, h: 6, rows: ['Shops[shop]'], values: ['SUM(Date[Year])', 'Total sales'], title: 'By year' }] }],
      goals: [
      { t: 'January comes first', f: function (s, h) { return (/month number/i.test(h.sortBy('Date[Month]') || '')); } },
      { t: 'The year stands in the rows, not among the values', f: function (s, h) { return (h.visual((v, on) => v.type === 'table' && (v.rows || []).includes('Date[Year]') && (v.values || []).includes('Total sales') && !(v.values || []).some((x) => /year/i.test(x)))); } }
    ],
      ask: [
      { q: 'How do you prevent somebody from adding up years?', options: [['By removing the year', 'It is needed.'], ['With a warning in the title', 'Nobody reads it.'], ['In the model: set "Don\'t summarize" for the year, so it is never offered as a sum', 'The best repair is one that makes the mistake impossible.']], answer: 2 }
    ],
      solution: `sortby Date[Month] by Date[Month number]
set v2 { rows: ['Date[Year]'], values: ['Total sales'] }`
    }
  ],
  quiz: [
    { q: 'What is so nasty about mistakes in a model?', options: ['They crash the program', 'There is no error message, only a wrong number', 'They delete data', 'They only appear at night'], answer: 1, explain: 'That is why you need a check page.' },
    { q: 'The totals are right, but the months are not. Where do you look first?', options: ['At the measure', 'At the relationship to the calendar: which date is active?', 'At the shops', 'At the colours'], answer: 1, explain: 'The measure adds up what the calendar lets through.' },
    { q: 'What is the best repair?', options: ['A note for the readers', 'One that makes the mistake impossible, such as hiding the key column', 'A second report', 'A training course'], answer: 1, explain: 'What isn\'t offered can\'t be clicked by mistake.' }
  ],
  project:
  {
    id: 'fix-models-p',
    title: 'A model from nothing',
    instructions: `<p>Four tables, no relationship, no calendar. Build the whole model for Fern & Field, and prove that it is right.</p>
<ol><li>A date table for 2024 to 2026 with <code>Year</code>, connected and marked.</li><li>Three relationships for shops, products and customers.</li><li>The three keys in <code>Sales</code> hidden.</li><li>A new page (the + below) with the name "Check" and four tables: <code>Total sales</code> by year, by shop, by category and by town.</li></ol>`,
    kind: 'bi',
    data: 'star', measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model', 'data'], view: 'model', can: { table: true, column: true, page: true, dates: true },
    goals: [
    { t: 'A marked calendar with years, connected', f: function (s, h) { return (h.v('COUNTROWS(Date)') === 1096 && h.colSame('Date[Year]', 'YEAR(Date[Date])') && /^date\[date\]$/i.test(h.dateTable() || '') && h.rel('Sales[order_date]', 'Date[Date]')); } },
    { t: 'Three relationships', f: function (s, h) { return (h.rel('Sales[shop_id]', 'Shops[shop_id]') && h.rel('Sales[product_id]', 'Products[product_id]') && h.rel('Sales[customer_id]', 'Customers[customer_id]')); } },
    { t: 'The keys are hidden', f: function (s, h) { return (['shop_id', 'product_id', 'customer_id'].every((c) => h.hidden('Sales[' + c + ']'))); } },
    { t: 'The page "Check" with four tables', f: function (s, h) { return (['Date[Year]', 'Shops[shop]', 'Products[category]', 'Customers[town]'].every((c) => ((h.page('Check') || {}).visuals || []).some((v) => v.type === 'table' && (v.rows || []).includes(c) && (v.values || []).includes('Total sales')))); } }
  ],
    solution: `table Date = CALENDAR(DATE(2024,1,1), DATE(2026,12,31))
column Date[Year] = YEAR(Date[Date])
relate Sales[order_date] > Date[Date]
datetable Date[Date]
relate Sales[shop_id] > Shops[shop_id]
relate Sales[product_id] > Products[product_id]
relate Sales[customer_id] > Customers[customer_id]
hide Sales[shop_id]
hide Sales[product_id]
hide Sales[customer_id]
view report
page Check
visual { id: 'a', type: 'table', rows: ['Date[Year]'], values: ['Total sales'] }
visual { id: 'b', type: 'table', rows: ['Shops[shop]'], values: ['Total sales'] }
visual { id: 'c', type: 'table', rows: ['Products[category]'], values: ['Total sales'] }
visual { id: 'd', type: 'table', rows: ['Customers[town]'], values: ['Total sales'] }`
  }
});
