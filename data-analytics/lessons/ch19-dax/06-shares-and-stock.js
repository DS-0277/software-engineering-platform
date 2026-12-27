window.LESSONS.push({
  id: 'shares-and-stock',
  title: 'Shares, totals and stock',
  summary: 'Percent of total, totals that look wrong, balances that can’t be added.',
  sections: [
    {
      heading: 'Percent of what?',
      html: `
<p>"Mill Lane: 26%." Of what? Three different measures, three meanings:</p>
<ul><li>of <b>all</b> sales: <code>REMOVEFILTERS(Shops)</code> in the divisor</li><li>of what is <b>selected</b>: <code>ALLSELECTED(Shops)</code>. If the reader chooses two shops, both together are 100%.</li><li>of the <b>group above</b>: in a matrix category / product: <code>REMOVEFILTERS(Products[product])</code>, then the products of a category add up to 100%.</li></ul>
<p>Write into the name what 100% is: "Share of all shops".</p>
`
    },
    {
      heading: 'Totals that look wrong',
      html: `
<p><code>Days above 500</code> = number of days on which a <b>shop</b> sold more than $500. In the total row, the measure counts days on which <b>all shops together</b> had more than $500. This is nearly every second day, and people say: "The total is wrong!"</p>
<p>It is right, but it answers another question. If you want the sum of the rows, you have to say so:</p>
<p><code>SUMX(VALUES(Shops[shop]), [Days above 500])</code></p>
`
    },
    {
      heading: 'Stock can\'t be added up',
      html: `
<p>Sales are a <b>flow</b>: January plus February makes sense. Stock is a <b>level</b>: 1,081 pieces in January plus 1,423 in February are not 2,504 pieces, but nonsense. You may add up over products and shops, but <b>not over time</b>.</p>
<p>For a period, one takes the <b>last</b> value: <code>CALCULATE([Units], LASTNONBLANK(Date[Date], [Units]))</code>. The same goes for account balances, the number of subscribers, the number of employees.</p>
`,
      tip: 'Ask of each number: may it be added up over <b>time</b>? Over <b>shops</b>? Over <b>products</b>? Write the answer into the dictionary.'
    }
  ],
  exercises: [
    {
      id: 'shares-and-stock-1',
      title: 'Three kinds of 100%',
      instructions: `<p>In the matrix, products are listed below their categories.</p>
<ol><li><code>Share of all</code> = sales divided by the sales of all products, format <code>0.0%</code></li><li><code>Share of the category</code> = sales divided by the sales of the whole category (remove only the filter on <code>Products[product]</code>), format <code>0.0%</code></li><li><code>Share of the selection</code> = with <code>ALLSELECTED(Products)</code>, format <code>0.0%</code></li><li>All three into the matrix. Then select two categories in the slicer.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'matrix', x: 0, y: 2, w: 12, h: 9, rows: ['Products[category]', 'Products[product]'], cols: [], values: ['Total sales'] }, { id: 's1', type: 'slicer', x: 0, y: 0, w: 12, h: 2, rows: ['Products[category]'] }] }],
      goals: [
      { t: 'Share of all', f: function (s, h) { return (h.same('Share of all', 'DIVIDE(SUM(Sales[sales]), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Products)))', [{ 'Products[category]': ['Pots'] }, { 'Products[product]': ['Monstera'] }, {}])); } },
      { t: 'Share of the category', f: function (s, h) { return (h.same('Share of the category', 'DIVIDE(SUM(Sales[sales]), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Products[product])))', [{ 'Products[category]': ['Houseplants'], 'Products[product]': ['Monstera'] }, { 'Products[category]': ['Pots'] }])); } },
      { t: 'Share of the selection', f: function (s, h) { return (h.uses('Share of the selection', 'ALLSELECTED(') && h.near(h.v('[Share of the selection]'), 1)); } },
      { t: 'The three stand in the matrix, and two categories are selected', f: function (s, h) { return (['Share of all', 'Share of the category', 'Share of the selection'].every((m) => h.on(h.id('v1'), m)) && ((h.picked('s1') || {})['Products[category]'] || []).length === 2); } }
    ],
      ask: [
      { q: 'Which one still adds up to 100% after your selection?', options: [['Share of the selection', 'ALLSELECTED respects the slicer.'], ['None', 'Look at the total row.'], ['Share of all', 'It shows how much of everything the selection is.']], answer: 0 }
    ],
      solution: `measure Share of all = DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Products)))
format Share of all as 0.0%
measure Share of the category = DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Products[product])))
format Share of the category as 0.0%
measure Share of the selection = DIVIDE([Total sales], CALCULATE([Total sales], ALLSELECTED(Products)))
format Share of the selection as 0.0%
set v1 { values: ['Total sales', 'Share of all', 'Share of the category', 'Share of the selection'] }
pick s1 Pots;Tools`
    },
    {
      id: 'shares-and-stock-2',
      title: 'May it be added up over time?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No, take the last value', 'No, calculate anew'],
      items: [
      { text: 'Sales', bucket: 'Yes', why: 'A flow.' },
      { text: 'Stock', bucket: 'No, take the last value', why: 'A level.' },
      { text: 'Number of subscribers', bucket: 'No, take the last value', why: 'The same person would count twelve times.' },
      { text: 'Pieces delivered', bucket: 'Yes', why: 'A flow.' },
      { text: 'Return rate', bucket: 'No, calculate anew', why: 'A ratio. Add up above and below, then divide.' },
      { text: 'Different customers', bucket: 'No, calculate anew', why: 'Somebody who buys in May and June is one person.' },
      { text: 'Money in the bank', bucket: 'No, take the last value', why: 'A level.' }
    ]
    }
  ],
  quiz: [
    { q: 'Stock: January 500, February 400, March 450. What is the stock "in the first quarter"?', options: ['1,350', '450, the last value', '500', '1,350 / 12'], answer: 1, explain: 'Levels aren\'t added up over time.' },
    { q: 'The percentages should always add up to 100% of what the reader selected. Which function?', options: ['ALL', 'ALLSELECTED', 'KEEPFILTERS', 'RELATED'], answer: 1, explain: 'It keeps the slicers.' },
    { q: 'The total row doesn\'t equal the sum of the rows. This is ...', options: ['always a mistake', 'often right, because the total is calculated anew without the filter of the row', 'a sign of missing data', 'a rounding problem'], answer: 1, explain: 'For counts of different things, averages and ratios it can\'t be otherwise.' }
  ],
  project:
  {
    id: 'shares-and-stock-p',
    title: 'Repair the total',
    instructions: `<p><code>Good days</code> counts the days with more than $300. In the table by shop, the total row says 770, but the four rows together give only 106. Milo is confused.</p>
<ol><li><code>Good days per shop</code> = the sum over the shops: <code>SUMX(VALUES(Shops[shop]), [Good days])</code>.</li><li>Put it into the table instead of <code>Good days</code>.</li><li>Give the table a title that says what is counted.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Good days': ['COUNTROWS(FILTER(VALUES(Date[Date]), [Total sales] > 300))', '#,##0'] }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 8, h: 6, rows: ['Shops[shop]'], values: ['Good days'] }] }],
    goals: [
    { t: 'The sum over the shops', f: function (s, h) { return (h.same('Good days per shop', 'SUMX(VALUES(Shops[shop]), COUNTROWS(FILTER(VALUES(Date[Date]), [Total sales] > 300)))')); } },
    { t: 'It stands in the table, and the old one is gone', f: function (s, h) { return (h.on(h.id('v1'), 'Good days per shop') && !h.on(h.id('v1'), 'Good days')); } },
    { t: 'The title says what is counted', f: function (s, h) { return (/300|shop/i.test(h.id('v1').title || '')); } }
  ],
    solution: `measure Good days per shop = SUMX(VALUES(Shops[shop]), [Good days])
set v1 { values: ['Good days per shop'], title: 'Days on which a shop sold more than $300' }`
  }
});
