window.LESSONS.push({
  id: 'fast-workbooks',
  title: 'Fast workbooks',
  summary: 'Extracts, fewer marks, performance recording.',
  sections: [
    {
      heading: 'Where does the time go?',
      html: `
<p>In Tableau, you find the cause with the <b>performance recording</b>: switch it on, click through the dashboard, switch it off. Tableau then opens a workbook with all events: how long the <b>query</b> took, how long the <b>drawing</b>, how long the <b>layout</b>.</p>
<p>The usual suspects:</p>
<ol><li><b>Too many marks.</b> A scatter plot with 100,000 dots has to be drawn. Under a few thousand is fine.</li><li><b>Live on a slow database.</b> An extract often makes ten seconds into one.</li><li><b>Filters with many values.</b> "Only relevant values" asks the database anew at each click, for each filter.</li><li><b>Too many sheets on one page.</b> Each one asks at least once.</li><li><b>Complicated calculations on texts.</b> Compare numbers rather than texts, and do as much as possible in the source.</li></ol>
`,
      tip: 'First ask whether anybody needs the slow part. The fastest sheet is the one that isn\'t there.'
    }
  ],
  exercises: [
    {
      id: 'fast-workbooks-1',
      title: 'From 31,000 dots to 24 squares',
      instructions: `<p>Somebody wanted to show the "distribution of all sales": one dot per <b>order</b> and <b>product</b>. The page freezes.</p>
<ol><li>Look at the sheet <b>Slow</b>: how many marks does it have? (It is already limited to June 2026.)</li><li>Build the sheet <b>Fast</b>, which answers the same question: bins <b>Value band</b> of <code>sales</code> with the size 10, columns <code>Value band</code>, rows <code>COUNT(Sales)</code>, for June 2026.</li><li>Put an <b>average line</b> or the number of rows as a <b>label</b> on it.</li></ol>`,
      kind: 'tableau',
      can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
can: { sheets: true, sets: true, calc: false }, sheets: [{ name: 'Slow', cols: ['date'], rows: ['SUM(sales)'], detail: ['order_id', 'product'], mark: 'circle', filters: [{ f: 'date', min: '2026-06-01', max: '2026-06-30' }] }],
      goals: [
      { t: 'Bins of 10 dollars', f: function (s, h) { return (!!h.bin('Value band') && h.bin('Value band').f === 'sales' && h.bin('Value band').size === 10); } },
      { t: 'The fast sheet: at most 20 marks', f: function (s, h) { return (h.on('cols', 'Value band', 'Fast') && h.on('rows', 'COUNT(Sales)', 'Fast') && h.marks('Fast') <= 20); } },
      { t: 'The same rows: June 2026', f: function (s, h) { return ((!!h.filter('date', 'Fast') || !!h.filter('MONTH(date)', 'Fast') || !!h.filter('MONTH(date)~', 'Fast')) && h.near(h.shows('Fast').reduce((a, b) => a + b, 0), 1216)); } },
      { t: 'With a label or a line', f: function (s, h) { return (h.on('label', 'COUNT(Sales)', 'Fast') || (h.sheet('Fast').refs || []).length > 0); } }
    ],
      ask: [
      { q: 'What does the reader see in "Fast" that was hidden in "Slow"?', options: [['Nothing, it is only faster', 'It is clearer, too.'], ['Every single order', 'This is exactly what they don\'t see any more.'], ['That most sales are below $20', 'In the cloud of dots, thousands lay on top of each other.']], answer: 2 }
    ],
      solution: `bin Value band = sales 10
sheet Fast
cols Value band
rows COUNT(Sales)
label COUNT(Sales)
filter date 2026-06-01 to 2026-06-30`
    },
    {
      id: 'fast-workbooks-2',
      title: 'What helps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Extract', 'Fewer marks', 'Change the page'],
      items: [
      { text: 'The database needs 8 seconds for each question', bucket: 'Extract', why: 'A copy answers faster.' },
      { text: 'Drawing takes 6 seconds, the query 0.3', bucket: 'Fewer marks', why: 'Aggregate, bins, top N.' },
      { text: '14 sheets on one dashboard', bucket: 'Change the page', why: 'Two pages, details on demand.' },
      { text: 'Everybody works at the same time at 9 in the morning', bucket: 'Extract', why: 'The database is relieved.' },
      { text: 'A map with a dot for each of 200,000 customers', bucket: 'Fewer marks', why: 'Colour areas instead.' },
      { text: 'Nine filters with "only relevant values"', bucket: 'Change the page', why: 'Two filters, the rest away.' }
    ]
    }
  ],
  quiz: [
    { q: 'With what do you find out why a workbook is slow?', options: ['By guessing', 'With the performance recording', 'With Show Me', 'With a story'], answer: 1, explain: 'Queries, drawing and layout, separately.' },
    { q: 'A sheet has 80,000 marks. What is the best cure?', options: ['A larger screen', 'Fewer marks: aggregate, or use bins', 'Another colour', 'More filters'], answer: 1, explain: 'Nobody can see 80,000 dots, anyway.' },
    { q: 'What does an extract cost you?', options: ['The data is only as fresh as the last refresh', 'Accuracy', 'Colours', 'Nothing at all'], answer: 0, explain: 'In most cases that is enough.' }
  ],
  project:
  {
    id: 'fast-workbooks-p',
    title: 'A diagnosis',
    instructions: `<p>A dashboard needs 19 seconds. The recording says: sheet "Customers" query 0.8 s, drawing 11 s, 48,000 marks. Sheet "Map" query 5 s. The other four together 2 s. Write your suggestion to the team.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The diagnosis in two sentences', placeholder: '...', rows: 4 }, { label: 'First measure, with the expected gain', placeholder: '...', rows: 4 }, { label: 'Second measure', placeholder: '...', rows: 4 }, { label: 'What you don\'t change, and why', placeholder: '...', rows: 4 }],
    checklist: ['It begins with the largest part', 'Each measure names how the time is measured afterwards', 'It is asked whether the slow part is needed'],
    model: `<p><b>Diagnosis.</b> 11 of 19 seconds go into drawing 48,000 dots that nobody can tell apart. Another 5 go into the query of the map, which runs live.</p>
<p><b>First:</b> "Customers" becomes a histogram with 20 bars, the single customers follow on a detail page after a click. Expected: 11 s less.</p>
<p><b>Second:</b> an extract that is refreshed at night, instead of the live connection. Expected: the map in under 1 s.</p>
<p><b>Unchanged:</b> the other four, 2 seconds for four sheets is all right. Afterwards I record again, on the tablet in the shop.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
