window.LESSONS.push({
  id: 'meet-fern-and-field',
  title: 'Meet Fern & Field',
  summary: 'The company of this course, its data, and the tools that work right here in the page.',
  sections: [
    {
      heading: 'Three shops, a website and a box',
      html: `
<p>Fern & Field sells plants. The first shop opened in 2016 by the harbour of Saltmarsh, and three more ways to buy followed:</p>
<div class="tbl"><table><tr><th>Where</th><th>Town</th><th>Since</th><th>Known for</th></tr><tr><td>Harbour Street</td><td>Saltmarsh</td><td>2016</td><td>The largest shop</td></tr><tr><td>Mill Lane</td><td>Oakford</td><td>2019</td><td>Garden plants</td></tr><tr><td>Online</td><td>everywhere</td><td>2020</td><td>Growing every month</td></tr><tr><td>Station Road</td><td>Westbury</td><td>2022</td><td>The smallest shop, and the parcels</td></tr></table></div>
<p>There are 37 products in six groups: houseplants, garden plants, seeds and bulbs, pots, tools, and care. Since 2024, customers can also order a <b>plant box</b> that comes every month until they stop it.</p>
<p>Sales follow the seasons. April and May bring more than twice as much as January. Keep this in mind: "sales fell by 20% in July" is normal here.</p>
<p>The company doesn't exist, and all of its data is invented. Some mistakes and some causes were hidden in it on purpose. That way every answer in this course can be checked.</p>
`
    },
    {
      heading: 'One row, one thing',
      html: `
<p>The first thing to ask about every table is: <b>what does one row stand for?</b> In <code>orders</code> it is one order. In <code>order_lines</code> it is one product in one order. Somebody who buys a fern and a pot makes one order with two lines. If you count the lines, you get 31,479. If you count the orders, you get 16,699. Both are correct, and only one of them answers "how many orders did we have?".</p>
<p>For many tasks you will use one large table called <b>Sales</b>, where all the pieces have been put together: one row for each product in an order, with the shop, the product group and the amount in dollars.</p>
`
    },
    {
      heading: 'The tools in this page',
      html: `
<p>Everything works in your browser. Nothing has to be installed, and nothing you do can break anything.</p>
<ul><li><b>Spreadsheet</b>, in the style of Excel and Google Sheets.</li><li><b>Query editor</b>, in the style of Power Query.</li><li><b>Database</b>, with real SQL in a real database.</li><li><b>Chart maker</b>, to build and repair charts.</li><li><b>BI desk</b>, in the style of Power BI, and a <b>Tableau desk</b>, in the style of Tableau.</li></ul>
<p>The last two and the spreadsheet are simulations. They calculate by the same rules as the real programs, but they have fewer buttons. What a lesson teaches works the same way in the real ones, and boxes called <b>In the real tool</b> tell you where to click there. On the page <b>Work table</b> you can try all the tools without a task.</p>
<p>"Today" in this course is always <b>30 June 2026</b>. Formulas such as <code>TODAY()</code> answer with that date, so your results match the lesson.</p>
`,
      tip: 'Your progress stays in this browser on this computer. If you clear the browser\'s data, it starts from zero.'
    }
  ],
  exercises: [
    {
      id: 'meet-fern-and-field-1',
      title: 'A first look',
      instructions: `<p>This is the shop list with the sales of the first half of 2026. Click a cell to select it, type, and press Enter. A formula begins with <code>=</code>.</p>
<ol><li>In <code>C6</code>, add up the sales of all four with <code>=SUM(C2:C5)</code>.</li><li>In <code>D2</code>, work out the share of Harbour Street with <code>=C2/C$6</code>. Then fill it down to <code>D5</code>: drag the small square at the corner of the cell, or press Fill down.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | Town | Sales 2026 | Share
Harbour Street | Saltmarsh | 34442
Mill Lane | Oakford | 26018
Online | | 32201
Station Road | Westbury | 13436
Total
!format C $#,##0
!format D 0%
!width A 150
!width B 120
!width C 120
!input C2:C5
!note A1 Sales from 1 January to 30 June 2026.`,
      goals: [
      { t: 'The total in <code>C6</code> is a formula, and it is right', f: function (s, h) { return (h.v('C6') === 106097 && h.f('C6')); } },
      { t: '<code>D2:D5</code> show the share of each shop', f: function (s, h) { return (['D2', 'D3', 'D4', 'D5'].every((c, i) => Math.abs(h.v(c) - h.v('C' + (i + 2)) / 106097) < 1e-9 && h.f(c))); } }
    ],
      ask: [
      { q: 'Which share of the sales is made online?', options: [['13%', 'That is Station Road.'], ['25%', 'That is Mill Lane.'], ['30%', 'Nearly a third, although Online is only six years old.'], ['32%', 'That is Harbour Street, the largest.']], answer: 2 }
    ],
      hint: '<code>C$6</code> has a dollar sign so that the row stays the same when you fill the formula down. Lesson 4.2 explains it.',
      solution: `C6: =SUM(C2:C5)
D2: =C2/C$6
fill D2 to D3:D5`
    },
    {
      id: 'meet-fern-and-field-2',
      title: 'A first question to the database',
      instructions: `<p>The same company, now as a database. SQL is the language for asking it. Read the query like a sentence, press <b>Run</b>, then change it so that it shows the four shops with the <b>oldest first</b>.</p>
<p>Add a line at the end: <code>ORDER BY opened</code>.</p>`,
      kind: 'sql',
      tables: ['shops'], start: 'SELECT shop, town, opened\nFROM shops',
      goals: [
      { t: 'The four shops are listed, the oldest first', sql: `SELECT shop, town, opened
FROM shops
ORDER BY opened`, ordered: true }
    ],
      hint: 'The new line comes after <code>FROM shops</code>. SQL doesn\'t care about capital letters or line breaks.',
      solution: `SELECT shop, town, opened
FROM shops
ORDER BY opened`
    }
  ],
  quiz: [
    { q: 'One customer buys a fern and two pots in one visit. How many rows are in <code>orders</code> and in <code>order_lines</code>?', options: ['1 and 3', '1 and 2', '2 and 1', '3 and 3'], answer: 1, explain: 'One order. One line per product, and the line with the pots has the quantity 2.' },
    { q: 'In July, Fern & Field sells 20% less than in June. What do you think first?', options: ['Something is broken', 'Customers are unhappy with the new prices', 'That happens every summer, so I compare it with last July', 'The data must be wrong'], answer: 2, explain: 'Garden plants are bought in spring. Comparing with the same month of the year before removes the season.' },
    { q: 'What is today\'s date in the course\'s tools?', options: ['The date of your computer', '30 June 2026, always', 'The day the company was founded', 'There is no date'], answer: 1, explain: 'With a fixed date, results such as "the last 90 days" are the same for everybody.' }
  ],
  project:
  {
    id: 'meet-fern-and-field-p',
    title: 'Who does what in the first half of the year?',
    instructions: `<p>Tess sends you the sales per month for 2026 and asks three things. Fill the yellow cells with formulas.</p>
<ol><li>The total of each shop in column <code>H</code>.</li><li>The total of each month in row <code>6</code>, for all months and for the whole half year.</li><li>The best month: its sales in <code>B9</code> with <code>MAX</code>.</li></ol>
<p>Then answer the question about May.</p>`,
    kind: 'sheet',
    sheet: `Shop | Jan | Feb | Mar | Apr | May | Jun | Total
Harbour Street | 3821 | 4280 | 6512 | 6671 | 7460 | 5698
Mill Lane | 2808 | 3124 | 4657 | 5242 | 6112 | 4076
Online | 3106 | 3663 | 6028 | 6818 | 7507 | 5079
Station Road | 1988 | 1822 | 2028 | 2079 | 2557 | 2962
Total

Answers
Best month
!format B2:H6 $#,##0
!format B9 $#,##0
!width A 140
!input H2:H5
!input B6:H6
!input B9`,
    goals: [
    { t: 'Column <code>H</code> holds the total of each shop', f: function (s, h) { return (['H2', 'H3', 'H4', 'H5'].every((c, i) => h.f(c) && h.v(c) === [34442, 26019, 32201, 13436][i])); } },
    { t: 'Row <code>6</code> holds the total of each month and of everything', f: function (s, h) { return ('BCDEFGH'.split('').every((c, i) => h.f(c + '6') && h.v(c + '6') === [11723, 12889, 19225, 20810, 23636, 17815, 106098][i])); } },
    { t: '<code>B9</code> finds the best month with <code>MAX</code>', f: function (s, h) { return (h.v('B9') === 23636 && h.uses('B9', 'MAX')); } }
  ],
    ask: [
    { q: 'Station Road sold least in every month. What else is special about it?', options: [['It sold more in May than Online', '2,557 is less than 7,507.'], ['It has the same season as the others, only smaller', 'Look at March to May: the others nearly double, Station Road hardly moves.'], ['It has no spring. Its best month is June, when the others already fall.', 'That is a real finding. In Chapter 14 you find the reason.']], answer: 2 }
  ],
    hint: '<code>=SUM(B2:G2)</code> adds up a row, <code>=SUM(B2:B5)</code> a column. Fill them right or down. <code>=MAX(B6:G6)</code> finds the largest number.',
    solution: `H2: =SUM(B2:G2)
fill H2 to H3:H5
B6: =SUM(B2:B5)
fill B6 to C6:H6
B9: =MAX(B6:G6)`
  }
});
