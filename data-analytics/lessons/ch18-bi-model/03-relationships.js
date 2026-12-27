window.LESSONS.push({
  id: 'relationships',
  title: 'Relationships and filters',
  summary: 'One to many, filter direction, unmatched rows.',
  sections: [
    {
      heading: 'Water flows downhill',
      html: `
<p>A relationship has two sides:</p>
<ul><li>the <b>one</b> side: each value once (<code>Shops[shop_id]</code>)</li><li>the <b>many</b> side: values repeat (<code>Sales[shop_id]</code>)</li></ul>
<p>Filters flow like water, from the one side to the many side. If you select "Mill Lane", the filter flows from <code>Shops</code> into <code>Sales</code>: 1 of 4 shops, 8,189 of 31,210 rows. In the other direction, nothing flows by itself.</p>
`
    },
    {
      heading: 'Both directions?',
      html: `
<p>You can switch a relationship to <b>both directions</b>. Sometimes it seems practical: "Show me only the products that were sold in Mill Lane". But:</p>
<ul><li>With several fact tables, the water suddenly has two ways to the same table, and nobody can say any more which number is right.</li><li>Everything gets slower.</li></ul>
<p>The rule: <b>one direction</b>. If a single measure needs the other way, do it there, with <code>CROSSFILTER</code>. Then it applies only to this measure.</p>
`
    },
    {
      heading: 'Rows without a partner',
      html: `
<p>4 of 10 purchases in the shops have no customer number. For <code>Sales[customer_id]</code> = empty there is no row in <code>Customers</code>. Power BI doesn't throw them away. They land in a <b>blank row</b>: <code>(Blank)</code>.</p>
<ul><li>That is good: the total stays right.</li><li>It is also a warning. If there is a <code>(Blank)</code> under <b>shop</b>, a shop is missing in the list.</li></ul>
<p>Never hide <code>(Blank)</code> with a filter without knowing what is in it. Here it would be $129,728, 29% of sales.</p>
`,
      tip: 'After each new relationship: put the dimension and one number into a table. Is there a <code>(Blank)</code>? Does the total fit?'
    }
  ],
  exercises: [
    {
      id: 'relationships-1',
      title: 'What is in the blank row?',
      instructions: `<ol><li>Show <code>Total sales</code> by <code>Customers[town]</code> as a <b>table</b>. Find the blank row.</li><li>Write a measure <code>Sales without customer</code>: only the sales whose <code>customer_id</code> is empty. In DAX: <code>CALCULATE([Total sales], ISBLANK(Sales[customer_id]))</code>.</li><li>Write <code>Share without customer</code> as the part of all sales, with <code>DIVIDE</code>, format <code>0%</code>.</li><li>Show the share by <code>Shops[shop]</code> as columns.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      goals: [
      { t: 'A table of towns with the sales', f: function (s, h) { return (h.visual((v, on) => v.type === 'table' && on(v, 'Customers[town]') && on(v, 'Total sales'))); } },
      { t: 'The sales without a customer', f: function (s, h) { return (h.same('Sales without customer', 'CALCULATE([Total sales], ISBLANK(Sales[customer_id]))')); } },
      { t: 'Their share, in percent', f: function (s, h) { return (h.same('Share without customer', 'DIVIDE(CALCULATE([Total sales], ISBLANK(Sales[customer_id])), [Total sales])') && /%/.test(h.fmt('Share without customer'))); } },
      { t: 'Columns with the share by shop', f: function (s, h) { return (h.visual((v, on) => v.type === 'column' && on(v, 'Shops[shop]') && on(v, 'Share without customer'))); } }
    ],
      ask: [
      { q: 'Online has no column. Why?', options: [['Online, nobody can buy without an account, so each order has a customer number', 'The blank row comes only from the tills. That is normal here, no mistake.'], ['The relationship is broken', 'Then all shops would be affected.'], ['Online has no sales', 'It has: $102,666.']], answer: 0 }
    ],
      hint: 'A measure takes the format in the small field beside the formula: <code>0%</code>.',
      solution: `visual { id: 'a', type: 'table', rows: ['Customers[town]'], values: ['Total sales'] }
measure Sales without customer = CALCULATE([Total sales], ISBLANK(Sales[customer_id]))
measure Share without customer = DIVIDE([Sales without customer], [Total sales])
format Share without customer as 0%
visual { id: 'b', type: 'column', rows: ['Shops[shop]'], values: ['Share without customer'] }`
    },
    {
      id: 'relationships-2',
      title: 'Which way does it flow?',
      instructions: `<p>A page shows a card "Number of products" with <code>COUNTROWS(Products)</code>. You select "Mill Lane" in a slicer of <code>Shops</code>. What does the card show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The number of products sold in Mill Lane', why: 'For this the filter would have to flow uphill from Sales to Products.' },
      { text: 'Still 37', why: 'The filter flows from Shops into Sales, and there it ends.' },
      { text: '0', why: 'Nothing is filtered in Products.' },
      { text: 'An error', why: 'Nothing is wrong, the number just answers another question.' }
    ],
      answer: 1,
      explain: 'If you want "products sold", count in Sales: <code>DISTINCTCOUNT(Sales[product_id])</code>.'
    }
  ],
  quiz: [
    { q: 'In which direction do filters flow by default?', options: ['From the one side to the many side', 'From the many side to the one side', 'In both', 'In none'], answer: 0, explain: 'From Shops into Sales.' },
    { q: 'A <code>(Blank)</code> appears under "shop". What does it mean?', options: ['A shop without a name was opened', 'There are sales with a shop number that doesn\'t exist in Shops', 'An empty shop', 'A mistake in the colour'], answer: 1, explain: 'Add the missing shop to the list.' },
    { q: 'Why does one avoid relationships in both directions?', options: ['They cost money', 'They can create several ways to a table, and results nobody understands', 'They are forbidden', 'They only work with dates'], answer: 1, explain: 'For a single measure, there is CROSSFILTER.' }
  ],
  project:
  {
    id: 'relationships-p',
    title: 'Count the right way',
    instructions: `<p>Omar wants to know how many <b>different</b> products each shop sold per year.</p>
<ol><li><code>Products in the list</code> = <code>COUNTROWS(Products)</code></li><li><code>Products sold</code> = the number of different <code>product_id</code> in Sales</li><li><code>Not sold</code> = the difference</li><li>A <b>matrix</b>: <code>Shops[shop]</code> in the rows, <code>Date[Month]</code> in the columns, <code>Not sold</code> as the value, and the page filtered to the year 2026.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
    goals: [
    { t: 'The number in the list', f: function (s, h) { return (h.same('Products in the list', 'COUNTROWS(Products)')); } },
    { t: 'The number of different products sold', f: function (s, h) { return (h.same('Products sold', 'DISTINCTCOUNT(Sales[product_id])')); } },
    { t: 'The difference', f: function (s, h) { return (h.same('Not sold', 'COUNTROWS(Products) - DISTINCTCOUNT(Sales[product_id])')); } },
    { t: 'A matrix of shop and month', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Shops[shop]') && (v.cols || []).includes('Date[Month]') && (v.values || []).includes('Not sold'))); } },
    { t: 'The page shows only 2026', f: function (s, h) { return ((h.page(h.here).filters['Date[Year]'] || []).join() === '2026'); } }
  ],
    hint: 'The filter for the whole page is in the box "This page" on the right: choose <code>Date[Year]</code>, then 2026. The box is there as long as no visual is selected.',
    solution: `measure Products in the list = COUNTROWS(Products)
measure Products sold = DISTINCTCOUNT(Sales[product_id])
measure Not sold = [Products in the list] - [Products sold]
visual { id: 'a', type: 'matrix', rows: ['Shops[shop]'], cols: ['Date[Month]'], values: ['Not sold'], w: 12 }
filter Date[Year] in 2026`
  }
});
