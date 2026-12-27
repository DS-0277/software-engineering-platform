window.LESSONS.push({
  id: 'first-views',
  title: 'Your first views',
  summary: 'Rows, Columns, Show Me, totals, sheets.',
  sections: [
    {
      heading: 'One sheet, one question',
      html: `
<p>Tableau has three levels:</p>
<ul><li>a <b>sheet</b> contains one view and answers one question</li><li>a <b>dashboard</b> combines several sheets</li><li>a <b>story</b> leads through several dashboards (Chapter 23)</li></ul>
<p>So a workbook soon has many sheets. Give them names that say what you see: "Sales by shop", not "Sheet 7 (2)".</p>
`
    },
    {
      heading: 'Show Me',
      html: `
<p><b>Show Me</b> suggests views that fit your fields, and rearranges the pills for you. It is a good teacher: look at <b>where</b> it puts which field. Later you won't need it any more, because you place the pills yourself.</p>
`
    },
    {
      heading: 'Totals',
      html: `
<p>Totals in Tableau work as in Power BI: they are <b>calculated again</b> from the rows, not added up from the cells. For a sum it makes no difference, for an average or a number of customers it does.</p>
`,
      tip: 'If a view goes wrong, don\'t delete everything. Undo (Ctrl+Z or Cmd+Z) works in Tableau as many steps back as you like. So try things out!'
    }
  ],
  exercises: [
    {
      id: 'first-views-1',
      title: 'Tess asks',
      instructions: `<p>Three answers for Tess. One sheet each.</p>
<ol><li><b>Weekdays</b>: which weekday is the strongest? <code>SUM(sales)</code> by <code>WEEKDAY(date)</code> as <b>upright</b> bars.</li><li><b>Average</b>: which category has the most expensive articles? The <b>average</b> <code>unit_price</code> by <code>category</code>, horizontal bars.</li><li><b>Returns</b>: how many lines were returned by <code>category</code>? <code>SUM(returned)</code>, horizontal bars, only the year <b>2026</b>.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Weekdays' }],
      goals: [
      { t: 'Weekdays, upright', f: function (s, h) { return (h.only('cols', ['WEEKDAY(date)'], 'Weekdays') && h.only('rows', ['SUM(sales)'], 'Weekdays') && h.mark('Weekdays') === 'bar'); } },
      { t: 'The average price by category', f: function (s, h) { return (h.only('rows', ['category'], 'Average') && h.only('cols', ['AVG(unit_price)'], 'Average')); } },
      { t: 'Returns in 2026', f: function (s, h) { return (h.only('rows', ['category'], 'Returns') && h.only('cols', ['SUM(returned)'], 'Returns') && !!h.filter('YEAR(date)', 'Returns') && h.near(h.shows('Returns').reduce((a, b) => a + b, 0), 226)); } }
    ],
      ask: [
      { q: 'Tableau first draws the weekdays as a line. Why did you change it to bars?', options: [['Weekdays are seven separate groups. For a comparison between them, bars are easier to read', 'Tableau sees a date and guesses "line". You know better.'], ['Bars are faster', 'Not noticeably.'], ['Lines are forbidden', 'They are not.']], answer: 0 }
    ],
      hint: 'The kind of mark is chosen in the Marks card.',
      solution: `cols WEEKDAY(date)
rows SUM(sales)
mark bar
sheet Average
rows category
cols AVG(unit_price)
sheet Returns
rows category
cols SUM(returned)
filter YEAR(date) in 2026`
    },
    {
      id: 'first-views-2',
      title: 'The total that doesn\'t add up',
      instructions: `<p>A table shows the number of different customers (<code>COUNTD(customer_id)</code>) for each quarter: 900, 1,000, 800, 950. The total says 1,900. What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The total has to be 3,650', why: 'Then regulars would be counted up to four times.' },
      { text: 'Nothing: people who came in several quarters are only counted once in the total', why: 'The total is calculated again from all rows.' },
      { text: 'COUNTD doesn\'t work with quarters', why: 'It does.' },
      { text: 'A filter is missing', why: 'Not needed.' }
    ],
      answer: 1,
      explain: 'Totals are worked out again from the rows, never added up.'
    }
  ],
  quiz: [
    { q: 'What belongs on one sheet?', options: ['A whole dashboard', 'One view that answers one question', 'All data', 'One product'], answer: 1, explain: 'Sheets are combined on a dashboard.' },
    { q: 'What does Show Me do?', options: ['It publishes the sheet', 'It suggests views for the chosen fields and arranges the pills', 'It shows the data', 'It checks the numbers'], answer: 1, explain: 'A good way to learn where the fields belong.' },
    { q: 'How is a total calculated in Tableau?', options: ['By adding up the cells you see', 'Again, from all rows below it', 'Only for sums', 'By hand'], answer: 1, explain: 'This is why averages and distinct counts are right.' }
  ],
  project:
  {
    id: 'first-views-p',
    title: 'A small workbook about pots',
    instructions: `<p>Everything about the category <b>Pots</b>, in three sheets:</p>
<ol><li><b>Pots by product</b>: <code>SUM(sales)</code> by <code>product</code>, only the category Pots, horizontal bars.</li><li><b>Pots by month</b>: a line over the months as a point in time, only Pots.</li><li><b>Pots by shop and year</b>: rows <code>shop</code>, columns <code>YEAR(date)</code>, label <code>SUM(sales)</code>, only Pots, with totals.</li><li>Each sheet gets a <b>title</b> that contains the word "Pots".</li></ol>`,
    kind: 'tableau',
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Pots by product' }],
    goals: [
    { t: 'Pots by product', f: function (s, h) { return (h.only('rows', ['product'], 'Pots by product') && h.on('cols', 'SUM(sales)', 'Pots by product') && h.marks('Pots by product') === 5); } },
    { t: 'Pots by month', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Pots by month') && h.on('rows', 'SUM(sales)', 'Pots by month') && !!h.filter('category', 'Pots by month') && h.marks('Pots by month') === 30); } },
    { t: 'Pots by shop and year, with totals', f: function (s, h) { return (h.only('rows', ['shop'], 'Pots by shop and year') && h.on('cols', 'YEAR(date)', 'Pots by shop and year') && !!h.filter('category', 'Pots by shop and year') && !!(h.sheet('Pots by shop and year').totals || {}).rows); } },
    { t: 'All have a title', f: function (s, h) { return (['Pots by product', 'Pots by month', 'Pots by shop and year'].every((n) => h.sheet(n) && /pots/i.test(h.sheet(n).title || ''))); } }
  ],
    solution: `rows product
cols SUM(sales)
filter category in Pots
title Glazed pots lead the pots
sheet Pots by month
cols MONTH(date)~
rows SUM(sales)
filter category in Pots
title Pots by month
sheet Pots by shop and year
rows shop
cols YEAR(date)
label SUM(sales)
filter category in Pots
totals rows cols
title Pots by shop and year`
  }
});
