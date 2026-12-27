window.LESSONS.push({
  id: 'two-measures',
  title: 'Two measures and maps',
  summary: 'Dual axes, combined axes, measure names and values, filled maps.',
  sections: [
    {
      heading: 'Two measures in one view',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>How</th><th>When</th></tr><tr><td><b>Side by side</b></td><td>two pills on Rows</td><td>different units, two small charts</td></tr><tr><td><b>Dual axis</b></td><td>the second one on the same area, its axis on the right</td><td>the same unit, or different kinds of marks (bars and a line)</td></tr><tr><td><b>Combined axis</b></td><td><code>Measure Values</code> on Rows, <code>Measure Names</code> on Colour</td><td>several measures with the same unit</td></tr></table></div>
<p><code>Measure Names</code> and <code>Measure Values</code> are two fields that Tableau adds by itself: the <b>names</b> of all measures and their <b>values</b>. With them, you build tables with several measures and lines with a legend.</p>
`
    },
    {
      heading: 'The danger of a dual axis',
      html: `
<p>Two different scales can be moved until they show what you want: "Sales and storks rise together!" So:</p>
<ul><li>if both have the same unit: <b>synchronise</b> the axes</li><li>if not: better two charts one below the other</li></ul>
`
    },
    {
      heading: 'Maps',
      html: `
<p>Tableau knows countries, states, postal codes and many cities by itself. A field with a <b>geographic role</b> gets coordinates, and a double click makes a map.</p>
<ul><li><b>Filled map</b>: areas get a colour. Good for <b>rates</b> (per person, in percent). With absolute numbers, you usually just see where many people live, or which area is large.</li><li><b>Symbol map</b>: circles of different size. Better for <b>absolute</b> numbers.</li></ul>
<p>And always ask: does the <b>place</b> matter for the answer? If not, sorted bars are better.</p>
`,
      tip: 'Before every map, make the sorted bars. If they answer the question, leave the map out.'
    }
  ],
  exercises: [
    {
      id: 'two-measures-1',
      title: 'Where do our customers live?',
      instructions: `<ol><li>Sheet <b>Map</b>: <code>town</code> on Detail, marks <b>Map</b>, colour <code>SUM(sales)</code>, label <code>SUM(sales)</code>.</li><li>Leave out the sales without a known customer (town = Null) with a filter on <code>town</code>.</li><li>Sheet <b>Bars</b>: the same as bars, sorted, largest first, with the same filter.</li><li>Sheet <b>Per customer</b>: a map again, but the colour is the number of different customers: <code>COUNTD(customer_id)</code>.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Map' }],
      goals: [
      { t: 'The map of the five towns', f: function (s, h) { return (h.on('detail|label', 'town', 'Map') && h.on('color', 'SUM(sales)', 'Map') && h.mark('Map') === 'map' && h.marks('Map') === 5); } },
      { t: 'The sorted bars', f: function (s, h) { return (h.on('rows', 'town', 'Bars') && h.on('cols', 'SUM(sales)', 'Bars') && h.sorted('town', 'SUM(sales)', 'Bars') && h.marks('Bars') === 5); } },
      { t: 'The map of the customers', f: function (s, h) { return (h.mark('Per customer') === 'map' && h.on('color', 'COUNTD(customer_id)', 'Per customer')); } }
    ],
      ask: [
      { q: 'What do you have to write below this map?', options: [['That 29% of the sales are missing, because nobody knows where these people live', '129,728 of 448,235. Otherwise the reader thinks that this is everything.'], ['The date of the map', 'Only the date of the data matters.'], ['The colours of the towns', 'The legend does this.']], answer: 0 }
    ],
      solution: `detail town
mark map
color SUM(sales)
label SUM(sales)
filter town not Null
sheet Bars
rows town
cols SUM(sales)
sort town by SUM(sales) desc
filter town not Null
sheet Per customer
detail town
mark map
color COUNTD(customer_id)
filter town not Null`
    },
    {
      id: 'two-measures-2',
      title: 'Map or not?',
      instructions: `<p>Rosa wants to see which of the four shops grew most in 2026. What do you show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Four sorted bars with the growth in percent', why: 'The place doesn\'t answer anything here.' },
      { text: 'A filled map', why: 'Four shops aren\'t areas.' },
      { text: 'A dual axis', why: 'Not needed.' },
      { text: 'A map with four circles', why: 'Everyone at Fern & Field knows where the shops are.' }
    ],
      answer: 0,
      explain: 'A map only if the place is part of the answer.'
    }
  ],
  quiz: [
    { q: 'Two measures with the same unit share a dual axis. What must you not forget?', options: ['A map', 'To synchronise the axes', 'A third measure', 'To hide the legend'], answer: 1, explain: 'Otherwise the heights can\'t be compared.' },
    { q: 'What are Measure Names and Measure Values for?', options: ['Several measures in one table or on one axis', 'Renaming fields', 'Translating names', 'Filtering dates'], answer: 0, explain: 'Names divide, values are the numbers.' },
    { q: 'For what is a filled map good?', options: ['For the total sales of each country', 'For a rate, such as sales per person', 'For four shops in one town', 'For time series'], answer: 1, explain: 'With totals, large areas and large populations always win.' }
  ],
  project:
  {
    id: 'two-measures-p',
    title: 'Costs and sales side by side',
    instructions: `<p>Tess wants to see the sales and the cost of each category for <b>2026</b>.</p>
<ol><li>Sheet <b>Table</b>: rows <code>category</code>, columns <code>Measure Names</code>, label <code>Measure Values</code>, with <code>SUM(sales)</code>, <code>SUM(cost)</code> and <code>SUM(quantity)</code>.</li><li>Sheet <b>Chart</b>: rows <code>category</code>, columns <code>SUM(sales)</code> and <code>SUM(cost)</code>, dual axis with the same scale: sales as <b>bars</b>, cost as <b>circles</b>.</li><li>Both sheets only 2026, the chart sorted by sales, largest first.</li></ol>`,
    kind: 'tableau',
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Table' }],
    goals: [
    { t: 'A table with three measures', f: function (s, h) { return (h.only('rows', ['category'], 'Table') && h.on('cols', 'Measure Names', 'Table') && h.on('label', 'Measure Values', 'Table') && h.sheet('Table').measures.length === 3); } },
    { t: 'Bars and circles on one scale', f: function (s, h) { return (h.only('rows', ['category'], 'Chart') && h.mark('Chart', 'SUM(sales)') === 'bar' && h.mark('Chart', 'SUM(cost)') === 'circle' && h.sheet('Chart').dual === 'sync'); } },
    { t: 'Sorted, and both only 2026', f: function (s, h) { return (h.sorted('category', 'SUM(sales)', 'Chart') && ['Table', 'Chart'].every((n) => !!h.sheet(n) && !!h.filter('YEAR(date)', n))); } }
  ],
    solution: `rows category
cols Measure Names
label Measure Values
measures SUM(sales), SUM(cost), SUM(quantity)
filter YEAR(date) in 2026
sheet Chart
rows category
cols SUM(sales), SUM(cost)
mark bar on SUM(sales)
mark circle on SUM(cost)
dual sync
sort category by SUM(sales) desc
filter YEAR(date) in 2026`
  }
});
