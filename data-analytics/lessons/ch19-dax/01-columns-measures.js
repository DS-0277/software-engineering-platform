window.LESSONS.push({
  id: 'columns-measures',
  title: 'Columns and measures',
  summary: 'What is calculated when, and which one to use.',
  sections: [
    {
      heading: 'Three ways to calculate',
      html: `
<p>DAX looks like the formulas of a spreadsheet: <code>SUM</code>, <code>IF</code>, <code>ROUND</code>. But there are no cells. You always calculate with <b>columns</b> and <b>tables</b>. The result can live in three places:</p>
<ul><li><b>Measure</b>: is calculated when somebody looks at it, with the filters of that moment. Takes no space.</li><li><b>Calculated column</b>: is calculated once at refresh, row by row, and stored in the table.</li><li><b>Calculated table</b>: a whole table from a formula, such as the calendar.</li></ul>
<p><code>Total sales = SUM(Sales[sales])</code> is a measure. You wrote it once in Chapter 18, and it was right for every shop, month and category.</p>
`
    },
    {
      heading: 'Which one when?',
      html: `
<p>Ask two questions:</p>
<ol><li><b>Does the reader want to group or filter by it?</b> Then it must be a column. "Large order, yes or no" for the axis of a chart.</li><li><b>Is it a number that must be right under every filter?</b> Then a measure. Nearly everything else.</li></ol>
<p>The classic mistake is the ratio as a column: margin per row, and then the average of it. You know from Chapter 9 why this is wrong: the average of ratios isn't the ratio of the totals.</p>
`
    },
    {
      heading: 'Three habits',
      html: `
<ul><li><b>DIVIDE instead of /</b>. If the divisor is empty or 0, <code>DIVIDE</code> returns blank, not an error.</li><li>Columns always <b>with</b> the table: <code>Sales[sales]</code>. Measures always <b>without</b>: <code>[Total sales]</code>. Then you see at once what is what.</li><li>A format for each measure, right away. <code>0.0271</code> tells nobody anything, <code>2.7%</code> does.</li></ul>
`,
      tip: 'Build measures on top of measures. If the definition of <code>Total sales</code> changes one day, <code>Average order</code> changes with it.'
    }
  ],
  exercises: [
    {
      id: 'columns-measures-1',
      title: 'A column for the axis',
      instructions: `<p>Rosa asks: "How much of our sales comes from large lines?" To group by it you need a <b>column</b>.</p>
<ol><li>New column in <code>Sales</code>: <code>Size</code> = <code>IF(Sales[sales] &gt;= 40, "large", IF(Sales[sales] &gt;= 15, "medium", "small"))</code></li><li>Columns: <code>Sales[Size]</code> and <code>Total sales</code>.</li><li>A measure <code>Average line</code> = the average of <code>Sales[sales]</code>, format <code>$#,##0.00</code>.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, can: { column: true },
      goals: [
      { t: 'The column with three sizes', f: function (s, h) { return (h.colSame('Sales[Size]', 'IF(Sales[sales] >= 40, "large", IF(Sales[sales] >= 15, "medium", "small"))')); } },
      { t: 'A chart by size', f: function (s, h) { return (h.visual((v, on) => v.type === 'column' && on(v, 'Sales[Size]') && on(v, 'Total sales'))); } },
      { t: 'The average line', f: function (s, h) { return (h.same('Average line', 'AVERAGE(Sales[sales])')); } }
    ],
      ask: [
      { q: 'Why couldn\'t "Size" be a measure?', options: [['Measures can\'t return text', 'They can.'], ['A measure gives a value for a filter. It can\'t stand on the axis, for this each row needs its own label', 'Group by: column. Calculate: measure.'], ['Columns are faster', 'Usually, a measure is the better choice.']], answer: 1 }
    ],
      solution: `column Sales[Size] = IF(Sales[sales] >= 40, "large", IF(Sales[sales] >= 15, "medium", "small"))
visual { id: 'a', type: 'column', rows: ['Sales[Size]'], values: ['Total sales'] }
measure Average line = AVERAGE(Sales[sales])
format Average line as $#,##0.00`
    },
    {
      id: 'columns-measures-2',
      title: 'Measure or column?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Measure', 'Column'],
      items: [
      { text: 'Gross margin in percent', bucket: 'Measure', why: 'A ratio must be calculated from the totals.' },
      { text: 'Weekday of a date, for the axis', bucket: 'Column', why: 'It is grouped by.' },
      { text: 'Number of active customers', bucket: 'Measure', why: 'It depends on the period chosen.' },
      { text: 'Price class of a product: cheap, medium, expensive', bucket: 'Column', why: 'Readers want to filter by it.' },
      { text: 'Sales compared with last year', bucket: 'Measure', why: 'Depends on the filter.' },
      { text: 'Age group of a customer at the first purchase', bucket: 'Column', why: 'Fixed per customer, good for grouping.' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a measure calculated?', options: ['At every refresh, once', 'At the moment somebody looks at it, with the filters of that moment', 'When it is written', 'At night'], answer: 1, explain: 'A calculated column, in contrast, is stored at refresh.' },
    { q: 'You want a slicer with "cheap, medium, expensive". What do you need?', options: ['A measure', 'A calculated column', 'A second table of sales', 'A visual calculation'], answer: 1, explain: 'Whatever is on an axis or in a slicer is a column.' },
    { q: 'What does <code>DIVIDE(10, 0)</code> return?', options: ['An error', '0', 'Blank', 'Infinity'], answer: 2, explain: 'With a third argument, you decide yourself what comes instead.' }
  ],
  project:
  {
    id: 'columns-measures-p',
    title: 'The dictionary of measures',
    instructions: `<p>Write the entries for three measures so that somebody new understands them without asking: <code>Orders</code>, <code>Average order</code>, <code>Return rate</code>.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Orders: meaning, formula, what isn\'t counted', placeholder: '...', rows: 4 }, { label: 'Average order: meaning, formula, a typical misunderstanding', placeholder: '...', rows: 4 }, { label: 'Return rate: per what?', placeholder: '...', rows: 4 }],
    checklist: ['Each entry begins with a sentence without technical words', 'It says that cancelled orders aren\'t in it (they aren\'t in the table Sales)', 'For the return rate, the base (lines, not dollars or orders) is named'],
    model: `<p><b>Orders.</b> How many purchases there were. <code>DISTINCTCOUNT(Sales[order_id])</code>. Cancelled orders aren't in the table and therefore not counted. By category, the parts add up to more than the total, since an order can have several categories.</p>
<p><b>Average order.</b> What a purchase brings on average. Sales divided by orders. Misunderstanding: it isn't the average price of a product, and not what a customer spends per month.</p>
<p><b>Return rate.</b> The share of receipt lines that came back. Per <b>line</b>, not per dollar: an expensive pot counts as much as a bag of seeds.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
