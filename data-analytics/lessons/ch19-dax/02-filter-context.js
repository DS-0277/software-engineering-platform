window.LESSONS.push({
  id: 'filter-context',
  title: 'Filter context',
  summary: 'Why the same measure shows a different number in every cell.',
  sections: [
    {
      heading: 'The most important idea in DAX',
      html: `
<p>A measure has no fixed value. Before each calculation, the tool asks: <b>which rows are visible right now?</b> This is the <b>filter context</b>. It is made of everything around the cell:</p>
<ul><li>the row and the column of the matrix</li><li>the slicers on the page</li><li>what somebody has clicked in another chart</li><li>filters of the page and the report</li></ul>
<p>In the cell "Mill Lane, May 2026" of a matrix, only the sales of Mill Lane in May 2026 are visible. Only then does <code>SUM</code> run. Every cell calculates for itself, <b>including the total</b>.</p>
`
    },
    {
      heading: 'Total rows aren\'t sums',
      html: `
<p>The total row has <b>fewer</b> filters: the pane "Mill Lane" is missing. So <code>Total sales</code> is calculated anew for all shops. With sums, this gives the same as adding up. With averages, ratios and counts of different things, it doesn't, <b>and that is right</b>.</p>
`
    },
    {
      heading: 'Reading a filter context',
      html: `
<p>Practise saying it aloud for each cell: "Here you see sales with <i>shop = Mill Lane</i> <b>and</b> <i>month = May 2026</i> <b>and</b> <i>category = Pots</i>". If you can say it, you can also say what the measure returns.</p>
<p>Conditions on different columns are joined with <b>and</b>. Several values in one column with <b>or</b>: shop = Mill Lane <b>or</b> Online.</p>
`,
      tip: 'If a number looks strange, first list the filters that reach the cell. Four out of five DAX questions are answered by this list.'
    }
  ],
  exercises: [
    {
      id: 'filter-context-1',
      title: 'Which filters?',
      instructions: `<p>Build three views of the same measure and look at how the number changes.</p>
<ol><li>A <b>matrix</b>: <code>Shops[shop]</code> in the rows, <code>Date[Year]</code> in the columns, <code>Total sales</code>.</li><li>A slicer with <code>Products[category]</code>, and select <b>Pots</b>.</li><li>A measure <code>Visible rows</code> = <code>COUNTROWS(Sales)</code>. Add it to the matrix. It tells you how many rows have got through all the panes.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      goals: [
      { t: 'The matrix', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Shops[shop]') && (v.cols || []).includes('Date[Year]') && (v.values || []).includes('Total sales'))); } },
      { t: 'Pots are selected', f: function (s, h) { return (h.visuals().some((v) => v.type === 'slicer' && ((h.picked(v.id) || {})['Products[category]'] || []).join() === 'Pots')); } },
      { t: 'The visible rows in the matrix', f: function (s, h) { return (h.same('Visible rows', 'COUNTROWS(Sales)') && h.visual((v, on) => v.type === 'matrix' && on(v, 'Visible rows'))); } }
    ],
      ask: [
      { q: 'How many filters reach the cell in the column "Total" and the row "Online"?', options: [['Three: shop, year, category', 'In the total column, the year is missing.'], ['Two: shop and category', 'The year is free, so all years are visible.'], ['None, it is a total', 'The slicer and the row still apply.']], answer: 1 }
    ],
      solution: `measure Visible rows = COUNTROWS(Sales)
visual { id: 'a', type: 'matrix', rows: ['Shops[shop]'], cols: ['Date[Year]'], values: ['Total sales', 'Visible rows'], w: 12 }
visual { id: 'b', type: 'slicer', rows: ['Products[category]'] }
pick b Pots`
    },
    {
      id: 'filter-context-2',
      title: 'The total of the average',
      instructions: `<p>Average order in the first half of 2026: Station Road $28.05, Online $26.07. The total row shows $26.63. Tess calculates (28.05 + 26.07) / 2 = 27.06. Who is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Tess', why: 'She gives both shops the same weight.' },
      { text: 'The total row: it divides all sales by all orders of both shops', why: 'Each order counts the same.' },
      { text: 'Both, it is only rounding', why: 'The difference isn\'t rounding, but another calculation.' },
      { text: 'Neither', why: 'The total row is right.' }
    ],
      answer: 1,
      explain: 'A total is calculated anew, not from the rows above.'
    }
  ],
  quiz: [
    { q: 'What is the filter context?', options: ['A list of forbidden values', 'Everything that decides which rows are visible for this calculation', 'The filter pane on the right', 'The WHERE of a query in Power Query'], answer: 1, explain: 'Rows, columns, slicers, clicks and page filters together.' },
    { q: 'Slicer: year 2026. Matrix: shops in the rows. Which filters reach the total row?', options: ['None', 'Only year = 2026', 'Year and all shops one by one', 'Only the shops'], answer: 1, explain: 'The filter of the row is missing in the total.' },
    { q: '"Pots" and "Tools" are selected in one slicer. What does this mean?', options: ['Rows that are pots and tools at once', 'Rows that are pots or tools', 'Nothing', 'Only the first counts'], answer: 1, explain: 'Within a column: or. Between columns: and.' }
  ],
  project:
  {
    id: 'filter-context-p',
    title: 'Three questions, one measure',
    instructions: `<p>You may write only <b>one</b> measure: <code>Customers who bought</code> = the number of different <code>Sales[customer_id]</code> in the visible rows (blank isn't a customer: use <code>DISTINCTCOUNTNOBLANK</code> or count with a filter). Answer with it on one page:</p>
<ol><li>A <b>table</b> by <code>Customers[channel]</code>.</li><li>A <b>line</b> by <code>Date[Year month]</code>.</li><li>A <b>card</b> for the whole company.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
    goals: [
    { t: 'The measure', f: function (s, h) { return (h.same('Customers who bought', 'COUNTROWS(FILTER(VALUES(Sales[customer_id]), NOT ISBLANK(Sales[customer_id])))')); } },
    { t: 'A table by channel', f: function (s, h) { return (h.visual((v, on) => v.type === 'table' && on(v, 'Customers[channel]') && on(v, 'Customers who bought'))); } },
    { t: 'A line by month', f: function (s, h) { return (h.visual((v, on) => v.type === 'line' && on(v, 'Date[Year month]') && on(v, 'Customers who bought'))); } },
    { t: 'A card', f: function (s, h) { return (h.visual((v, on) => v.type === 'card' && on(v, 'Customers who bought'))); } }
  ],
    hint: '<code>COUNTROWS(FILTER(VALUES(Sales[customer_id]), NOT ISBLANK(Sales[customer_id])))</code>',
    solution: `measure Customers who bought = COUNTROWS(FILTER(VALUES(Sales[customer_id]), NOT ISBLANK(Sales[customer_id])))
visual { id: 'a', type: 'table', rows: ['Customers[channel]'], values: ['Customers who bought'] }
visual { id: 'b', type: 'line', rows: ['Date[Year month]'], values: ['Customers who bought'] }
visual { id: 'c', type: 'card', values: ['Customers who bought'] }`
  }
});
