window.LESSONS.push({
  id: 'pivot-depth',
  title: 'PivotTables in depth',
  summary: 'Grouping dates, share of total, slicers and calculated fields.',
  sections: [
    {
      heading: 'The same number, seen differently',
      html: `
<p>The sum of sales is only one way to look. Under <b>Show values as</b> you turn it into:</p>
<ul><li><b>% of grand total</b>: how large is this cell in the whole?</li><li><b>% of column total</b>: how are the sales of a shop split into categories? This makes shops of different size comparable.</li><li><b>% of row total</b>: which shop sells most of a category?</li><li><b>Running total</b>: how far are we this year?</li><li><b>Difference from the previous one</b>: how much more than last month?</li></ul>
<p>"Share" always needs the question <b>"of what?"</b>. 21% of the houseplants, or 21% of Mill Lane? In the table it is the same field and another setting. In a sentence it is another statement.</p>
`
    },
    {
      heading: 'Dates and calculated fields',
      html: `
<p>If a real date stands in Rows, you can <b>group</b> it by year, quarter or month. Take care: by month alone, the May of 2024, 2025 and 2026 land in one row. Take year <b>and</b> month.</p>
<p>A <b>calculated field</b> calculates with the sums: <code>margin = (sales - cost) / sales</code>. The program adds up sales and cost first, and divides afterwards. For a margin this is exactly right. For <code>quantity * unit_price</code> it is nonsense: sum of the pieces times sum of the prices. Calculate such things <b>per row</b>, in the table.</p>
`
    },
    {
      heading: 'Slicers',
      html: `
<p>A <b>slicer</b> is a filter with buttons beside the table: a click on "Mill Lane" shows only Mill Lane. One slicer can control several PivotTables, and it shows at any time what is filtered. This makes a sheet usable for people who have never seen a PivotTable.</p>
<p>Three or four slicers are enough. If somebody needs twelve, they need another report.</p>
`,
      tip: 'Double-click a number in a PivotTable (in Excel and Google Sheets), and you get the rows behind it on a new sheet. The fastest way to find out why a number is strange.'
    }
  ],
  exercises: [
    {
      id: 'pivot-depth-1',
      title: 'Share of what?',
      instructions: `<p>In a PivotTable with categories in rows and shops in columns stands 24% at "Garden plants / Mill Lane". It is set to <b>% of column total</b>. Which sentence is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '24% of the sales of Mill Lane are garden plants.', why: 'The column is the shop, and it is the whole.' },
      { text: 'Garden plants at Mill Lane make up 38% of our sales.', why: 'That would be the share of the grand total.' },
      { text: 'Mill Lane sells 24% more garden plants than others.', why: 'A share isn\'t a comparison.' },
      { text: '24% of all garden plants are sold at Mill Lane.', why: 'That would be the share of the row.' }
    ],
      answer: 0,
      explain: 'Write the "of what" into the title: "Sales of each shop by category, in % of the shop".'
    },
    {
      id: 'pivot-depth-2',
      title: 'The margin that is too good',
      instructions: `<p>A colleague calculates the sales as a calculated field, <code>quantity * unit_price</code>, and gets millions. Show the right numbers instead.</p>
<ol><li>On <b>Data</b>, column <code>G</code> is called <code>revenue</code>. Fill it for every row: quantity × unit price × (1 − discount). Type the formula into <code>G2</code> and fill it down to the end of the table (row 156).</li><li>Build a PivotTable: <b>shop</b> in rows, the sum of <code>revenue</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `# Data
!data lines
!table Sales all
!format D #,##0.00
!format E 0%
!format G #,##0.00
!input G2:G156`,
      tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-06-20'; }).slice(0, 155).map(function (r) { return { order_id: r.order_id, shop: r.shop, quantity: r.quantity, unit_price: r.unit_price, discount: r.discount, product: r.product, revenue: null }; }); } },
      goals: [
      { t: 'The revenue is calculated per row', f: function (s, h) { return (h.all('G2:G156', (v, r) => typeof v === 'number' && Math.abs(v - h.v('C' + r) * h.v('D' + r) * (1 - h.v('E' + r))) < 0.006)); } },
      { t: 'The PivotTable adds up the column', f: function (s, h) { return (h.pivot((p, R) => h.has(p.rows, 'shop') && p.values.some((v) => /^revenue$/i.test(v.f) && (v.agg || 'SUM').toUpperCase() === 'SUM') && !Object.keys(p.fields || {}).length)); } }
    ],
      ask: [
      { q: 'Why was the calculated field so wrong?', options: [['It adds up all pieces and all prices first, and multiplies the two sums', '300 pieces times 1,800 dollars of added prices has no meaning.'], ['Because the field had the wrong name', 'The name doesn\'t matter.'], ['Because discounts were missing', 'That makes a few percent, not millions.']], answer: 0 }
    ],
      hint: '<code>=C2*D2*(1-E2)</code>. If the PivotTable was built before the column was filled, press Refresh.',
      solution: `G2: =C2*D2*(1-E2)
fill G2 to G3:G156
pivot { name: 'P1', from: 'Sales', rows: ['shop'], cols: [], values: [{ f: 'revenue', agg: 'SUM' }] }`
    }
  ],
  quiz: [
    { q: 'You want to compare how three shops of different size split their sales into categories. Which setting?', options: ['Sum', '% of grand total', '% of column total, with the shops in columns', 'Running total'], answer: 2, explain: 'Every shop becomes 100%, and the size drops out.' },
    { q: 'The data covers 2024 to 2026, and a PivotTable grouped by month shows 12 rows. What do you check?', options: ['Whether the same months of three years were added together', 'Whether a month is missing', 'Whether the sheet is too small', 'Nothing, a year has 12 months'], answer: 0, explain: 'Add the year, or the three Mays end up in one row.' },
    { q: 'For which calculation is a calculated field right?', options: ['quantity × unit price', '(sales − cost) / sales', 'price per piece × days', 'last name & first name'], answer: 1, explain: 'The field calculates with the sums. For a ratio of two sums, this is what you want.' }
  ],
  project:
  {
    id: 'pivot-depth-p',
    title: 'Two years side by side',
    instructions: `<p>Tess wants to compare the first half of 2026 with the first half of 2025.</p>
<ol><li>A PivotTable with <b>month</b> (date by month) in rows, <b>year</b> (date by year) in columns and the sum of sales.</li><li>A second one with <b>shop</b> in rows, <b>year</b> in columns, and the sales as <b>share of the column</b>.</li><li>In the sheet <b>Answer</b>: <code>B1</code> = the growth of the first half of 2026 against 2025 in percent. You find both totals in the first PivotTable. You can also calculate them from the table with <code>SUMIFS</code>.</li></ol>`,
    kind: 'sheet',
    sheet: `# Data
!data lines
!table Sales all
!format D #,##0.00
# Answer
Growth of the first half
!format B1 0.0%
!width A 220
!input B1`,
    active: 'Data', tools: ['pivot', 'sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2025-01-01' && +r.date.slice(5, 7) <= 6; }).map(function (r) { return { date: r.date, shop: r.shop, category: r.category, sales: r.sales }; }); } },
    goals: [
    { t: 'Months in rows, years in columns', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'date by month') && h.has(p.cols, 'date by year') && p.values.some((v) => /^sales$/i.test(v.f)))); } },
    { t: 'The shares of the shops in each year', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'shop') && h.has(p.cols, 'date by year') && p.values.some((v) => v.show === 'column share'))); } },
    { t: 'The growth in <code>Answer!B1</code>', f: function (s, h) { return ((() => { const y = (a) => FERN.sales().filter((r) => r.date >= a + '-01-01' && r.date < a + '-07-01').reduce((t, r) => t + r.sales, 0); return Math.abs(h.v('Answer!B1') - (y('2026') / y('2025') - 1)) < 0.0006; })()); } }
  ],
    ask: [
    { q: 'Whose share fell between the two years?', options: [['Online', 'Online\'s share grew.'], ['Station Road', 'From March to May the road in front of the shop was closed.'], ['All shops lost to Online by the same amount', 'Look at Station Road again.']], answer: 1 }
  ],
    hint: '<code>=SUMIFS(Sales[sales],Sales[date],"&gt;="&amp;DATE(2026,1,1))/SUMIFS(Sales[sales],Sales[date],"&lt;"&amp;DATE(2026,1,1))-1</code>',
    solution: `pivot { name: 'P1', from: 'Sales', rows: ['date by month'], cols: ['date by year'], values: [{ f: 'sales', agg: 'SUM' }] }
pivot { name: 'P2', from: 'Sales', rows: ['shop'], cols: ['date by year'], values: [{ f: 'sales', agg: 'SUM', show: 'column share' }] }
go Answer
B1: =SUMIFS(Sales[sales],Sales[date],">="&DATE(2026,1,1))/SUMIFS(Sales[sales],Sales[date],"<"&DATE(2026,1,1))-1`
  }
});
