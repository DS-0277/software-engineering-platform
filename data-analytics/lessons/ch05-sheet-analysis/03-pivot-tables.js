window.LESSONS.push({
  id: 'pivot-tables',
  title: 'PivotTables',
  summary: 'Rows, columns, values and filters.',
  sections: [
    {
      heading: 'Turn the table until the answer shows',
      html: `
<p>"Sales per shop and month" took 24 formulas in the last chapter. A <b>PivotTable</b> needs four drags:</p>
<ul><li><b>Rows</b>: what stands on the left, such as the shops</li><li><b>Columns</b>: what stands on top, such as the months</li><li><b>Values</b>: what is calculated, such as the sum of the sales</li><li><b>Filters</b>: what is let in at all, such as only houseplants</li></ul>
<p>Behind it, the same always happens: the rows are sorted into groups, and each group is boiled down to one number. The question changes, and you drag a field somewhere else. This makes a PivotTable the fastest tool for getting to know data.</p>
`
    },
    {
      heading: 'What goes into Values',
      html: `
<p>The program chooses for you: numbers are summed, texts are counted. Look at it every time.</p>
<ul><li><b>Sum</b> of <code>sales</code>: the turnover.</li><li><b>Count</b> of <code>order_id</code>: the number of rows, <b>not</b> of the orders, if one row is a product in an order.</li><li><b>Average</b> of <code>sales</code>: per row, again.</li><li><b>Distinct count</b>: how many different ones. This is the one you need for orders and customers.</li></ul>
<p>Remember the grain (Lesson 3.1). A PivotTable counts rows, and only you know what a row is.</p>
`
    },
    {
      heading: 'Three habits',
      html: `
<ol><li><b>Build it from a table</b>, not from a range, so that new rows are included.</li><li><b>Refresh it.</b> A PivotTable is a photograph. If the data changes, it doesn't notice until you press Refresh.</li><li><b>Check the grand total</b> against the total of the list. Once per PivotTable is enough.</li></ol>
<div class="home-box"><b>In the real tool</b><p><b>Excel:</b> click into the table, Insert, PivotTable. For the distinct count, tick "Add this data to the Data Model" when you create it. <b>Google Sheets:</b> Insert, Pivot table, then choose COUNTUNIQUE. It refreshes by itself. In newer Excel versions you can also turn on automatic refresh.</p></div>
`,
      tip: 'Start with one field in Rows and one in Values. Then add one field at a time. If you can\'t read the table aloud any more, take one out again.'
    }
  ],
  exercises: [
    {
      id: 'pivot-tables-1',
      title: 'Your first PivotTable',
      instructions: `<p>All order lines of the first half of 2026 stand in the table <code>Sales</code>. Build a PivotTable (button <b>PivotTable</b>) that shows:</p>
<ol><li>the <b>categories</b> in rows,</li><li>the <b>shops</b> in columns,</li><li>the <b>sum of sales</b> as values.</li></ol>
<p>Then answer the question.</p>`,
      kind: 'sheet',
      sheet: `# Data
!data lines
!table Sales all
!format F #,##0.00`,
      tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-01-01'; }).map(function (r) { return { order_id: r.order_id, date: r.date, shop: r.shop, category: r.category, product: r.product, sales: r.sales }; }); } },
      goals: [
      { t: 'A PivotTable with categories in rows and shops in columns', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'category') && h.has(p.cols, 'shop'))); } },
      { t: 'It shows the sum of the sales', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'category') && h.has(p.cols, 'shop') && (p.values || []).some((v) => /^sales$/i.test(v.f) && (v.agg || 'SUM').toUpperCase() === 'SUM'))); } }
    ],
      ask: [
      { q: 'In which shop do garden plants sell better than houseplants?', options: [['Harbour Street', 'Compare the two rows in this column.'], ['Online', 'Garden plants are heavy and hard to send. The gap is largest here.'], ['In none of them, or nearly: look at both rows in each column', 'Houseplants lead everywhere, in all four columns.']], answer: 2 }
    ],
      hint: 'Choose the table <code>Sales</code> as the source, then put the three fields into their places.',
      solution: `pivot { name: 'P1', from: 'Sales', rows: ['category'], cols: ['shop'], values: [{ f: 'sales', agg: 'SUM' }] }`
    },
    {
      id: 'pivot-tables-2',
      title: 'How many orders really?',
      instructions: `<p>Milo builds a PivotTable with the shops in rows and "Count of order_id" as the value. It says that Mill Lane had 1,829 orders. Milo knows that it was about 1,000.</p>
<p>Show <b>both</b> numbers per shop side by side: the count of <code>order_id</code> and the <b>distinct count</b> of <code>order_id</code>.</p>`,
      kind: 'sheet',
      sheet: `# Data
!data lines
!table Sales all
!format F #,##0.00`,
      tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-01-01'; }).map(function (r) { return { order_id: r.order_id, date: r.date, shop: r.shop, category: r.category, product: r.product, sales: r.sales }; }); } },
      goals: [
      { t: 'The shops stand in rows', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'shop'))); } },
      { t: 'Count and distinct count of <code>order_id</code> stand side by side', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'shop') && ['COUNT', 'DISTINCT COUNT'].every((a) => (p.values || []).some((v) => /^order_id$/i.test(v.f) && (v.agg || '').toUpperCase() === a)))); } }
    ],
      ask: [
      { q: 'What does the plain count of <code>order_id</code> count?', options: [['The orders', 'Only if every order had one single row.'], ['The rows, so the products in the orders', 'One row is one product in one order.'], ['The customers', 'They don\'t appear in this table.']], answer: 1 }
    ],
      hint: 'Put <code>order_id</code> into Values twice, and change the calculation of the second one to "distinct count".',
      solution: `pivot { name: 'P1', from: 'Sales', rows: ['shop'], cols: [], values: [{ f: 'order_id', agg: 'COUNT' }, { f: 'order_id', agg: 'DISTINCT COUNT' }] }`
    },
    {
      id: 'pivot-tables-3',
      title: 'Where does the field go?',
      instructions: `<p>Rosa asks: "How much did we sell per month and shop, only houseplants, as a sum of dollars?" The months should run downwards.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Rows', 'Columns', 'Values', 'Filters', 'Not needed'],
      items: [
      { text: 'date, grouped by month', bucket: 'Rows', why: 'Long lists read better from top to bottom.' },
      { text: 'shop', bucket: 'Columns', why: 'Only four, so they fit side by side.' },
      { text: 'sales', bucket: 'Values', why: 'The number that is added up.' },
      { text: 'category', bucket: 'Filters', why: 'Only one kind is let in.' },
      { text: 'order_id', bucket: 'Not needed', why: 'Nobody asked for a number of orders.' }
    ]
    }
  ],
  quiz: [
    { q: 'Yesterday\'s sales were added to the table, but the PivotTable shows the old total. What is missing?', options: ['A new PivotTable', 'A refresh', 'A filter', 'More columns'], answer: 1, explain: 'A PivotTable is a photograph of the data.' },
    { q: 'One row is one product in one order. Which calculation gives the number of orders?', options: ['Sum of order_id', 'Count of order_id', 'Distinct count of order_id', 'Average of order_id'], answer: 2, explain: 'The plain count gives the rows.' },
    { q: 'You want to know which products sell on which weekdays. Where do the weekdays go best?', options: ['In Columns: only seven, and the products run downwards', 'In Values', 'In Filters', 'In a second workbook'], answer: 0, explain: 'The long list goes into the rows, the short one into the columns.' }
  ],
  project:
  {
    id: 'pivot-tables-p',
    title: 'Get to know the online shop',
    instructions: `<p>You have ten minutes with the data of the online shop. Build <b>two</b> PivotTables:</p>
<ol><li>Sales per <b>town</b>, with the <b>distinct count</b> of orders beside it.</li><li>Sales per <b>month</b> (group the date by month) and <b>category</b>.</li></ol>
<p>Then answer the question. The first one helps you.</p>`,
    kind: 'sheet',
    sheet: `# Data
!data lines
!table Sales all
!format F #,##0.00`,
    tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-01-01' && r.shop === 'Online'; }).map(function (r) { return { order_id: r.order_id, date: r.date, town: r.town, category: r.category, product: r.product, sales: r.sales }; }); } },
    goals: [
    { t: 'Sales and number of orders per town', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'town') && (p.values || []).some((v) => /^sales$/i.test(v.f)) && (p.values || []).some((v) => /^order_id$/i.test(v.f) && /DISTINCT/i.test(v.agg || '')))); } },
    { t: 'Sales per month and category', f: function (s, h) { return (h.pivot((p) => h.has((p.rows || []).concat(p.cols || []), 'date by month') && h.has((p.rows || []).concat(p.cols || []), 'category') && (p.values || []).some((v) => /^sales$/i.test(v.f)))); } }
  ],
    ask: [
    { q: 'What can you say about the towns?', options: [['People from Saltmarsh spend the most per person', 'The table shows sales per town, not per person. Saltmarsh simply has the most customers.'], ['Most online sales come from the towns that have a shop of ours', 'Saltmarsh, Oakford and Westbury lead. Whether they come online because of the shop or in spite of it is the next question.'], ['Northcote isn\'t worth it', 'There are fewer customers. That says nothing about the effort.']], answer: 1 }
  ],
    hint: 'Click into the data again before you build the second one, or press PivotTable on the sheet Data.',
    solution: `pivot { name: 'P1', from: 'Sales', rows: ['town'], cols: [], values: [{ f: 'sales', agg: 'SUM' }, { f: 'order_id', agg: 'DISTINCT COUNT' }] }
pivot { name: 'P2', from: 'Sales', rows: ['date by month'], cols: ['category'], values: [{ f: 'sales', agg: 'SUM' }] }`
  }
});
