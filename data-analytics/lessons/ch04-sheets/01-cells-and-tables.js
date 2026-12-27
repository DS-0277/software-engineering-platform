window.LESSONS.push({
  id: 'cells-and-tables',
  title: 'Cells, ranges and tables',
  summary: 'Finding your way around, named tables and frozen headers.',
  sections: [
    {
      heading: 'A grid with addresses',
      html: `
<p>A spreadsheet is a grid. Columns have letters, rows have numbers, and each <b>cell</b> has an address: <code>B3</code> is column B, row 3. A <b>range</b> is a rectangle of cells, written with a colon: <code>B2:D9</code>.</p>
<p>What stands in a cell is one of three things:</p>
<ul><li>a <b>value</b> that somebody typed: a number, a text, a date,</li><li>a <b>formula</b> that begins with <code>=</code> and works something out,</li><li>nothing.</li></ul>
<p>The cell shows the result, and the <b>formula bar</b> above the grid shows what is really in it. When you check somebody else's sheet, look at the formula bar, not at the cell.</p>
`
    },
    {
      heading: 'Turn a list into a table',
      html: `
<p>A list in a sheet is just cells beside each other. If you make it a <b>table</b>, the program knows that they belong together. You get:</p>
<ul><li><b>a name</b>: <code>Orders</code> instead of <code>A1:F651</code>,</li><li><b>names for the columns</b>: <code>=SUM(Orders[amount])</code> reads like a sentence,</li><li><b>growth</b>: a new row belongs to the table at once, and all formulas include it,</li><li>a header that stays in place, and stripes that are easier to read.</li></ul>
<p>The third point is the important one. A formula with <code>F2:F651</code> misses row 652, quietly. A formula with <code>Orders[amount]</code> doesn't.</p>
`
    },
    {
      heading: 'Moving without scrolling',
      html: `
<p>A sheet of 650 rows is small. At 50,000 rows, nobody scrolls. Three habits:</p>
<ul><li><b>Ctrl + arrow key</b> (Mac: Cmd + arrow key) jumps to the last filled cell. If it stops halfway, there is a gap in the data. This is worth knowing before you calculate.</li><li><b>Freeze the header</b>, so that you always see what a column is.</li><li><b>Look at the end</b> of the list first. That is where forgotten totals and notes stand.</li></ul>
<div class="home-box"><b>In the real tool</b><p>In <b>Excel</b>, click into the list and press <b>Ctrl + T</b>. The name stands under Table Design on the far left. In <b>Google Sheets</b>, choose Format, Convert to table. Freeze a header with View, Freeze Panes (Excel) or View, Freeze (Google Sheets).</p></div>
`,
      tip: 'Name tables after what one row is: <code>Orders</code>, <code>Products</code>, <code>Visits</code>. <code>Table7</code> tells nobody anything in half a year.'
    }
  ],
  exercises: [
    {
      id: 'cells-and-tables-1',
      title: 'A price list that grows',
      instructions: `<p>Omar keeps the prices of the pots. There are formulas for the number of products and the average price. Now a sixth product arrives.</p>
<ol><li>Make a table called <code>Pots</code> out of <code>A1:C6</code>.</li><li>Rewrite <code>F2</code> and <code>F3</code> so that they use the names: <code>=ROWS(Pots)</code> and <code>=AVERAGE(Pots[price])</code>.</li><li>Type the new product into row 7: <b>Terracotta bowl</b>, Kiln & Co, <b>18</b>. Watch the two results.</li></ol>`,
      kind: 'sheet',
      sheet: `product | supplier | price
Clay pot, small | Kiln & Co | 4
Clay pot, large | Kiln & Co | 14
Glazed pot | Kiln & Co | 22
Hanging basket | Kiln & Co | 13
Plant stand | Kiln & Co | 34
!cell E2 Products
!cell F2 =COUNTA(A2:A6)
!cell E3 Average price
!cell F3 =AVERAGE(C2:C6)
!format C #,##0.00
!format F3 $#,##0.00
!width A 160
!width B 120
!width E 130`,
      goals: [
      { t: 'The list is a table called <code>Pots</code>', f: function (s, h) { return (h.table('Pots')); } },
      { t: 'Both formulas use the name of the table', f: function (s, h) { return (/Pots/i.test(h.f('F2')) && /Pots\[/i.test(h.f('F3'))); } },
      { t: 'The new product is counted: six products, average $17.50', f: function (s, h) { return (h.v('F2') === 6 && h.near(h.v('F3'), 17.5)); } }
    ],
      hint: 'Type directly below the last row, without a gap. The table then grows by itself.',
      solution: `table A1:C6 as Pots
F2: =ROWS(Pots)
F3: =AVERAGE(Pots[price])
A7: Terracotta bowl
B7: Kiln & Co
C7: 18`
    },
    {
      id: 'cells-and-tables-2',
      title: 'The missing Tuesday',
      instructions: `<p>On Tuesday, somebody typed 14 new orders below the list. The total in the report hasn't changed. The formula is <code>=SUM(F2:F651)</code>. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change it to =SUM(F:F).', why: 'Better. But if somebody writes a total or a note below the list, it is added too.' },
      { text: 'Make the list a table and use =SUM(Orders[amount]).', why: 'The table knows where it ends, today and next year.' },
      { text: 'Add the 14 orders in another cell.', why: 'Then there are two places to forget.' },
      { text: 'Change it to =SUM(F2:F665).', why: 'Right for today. On Wednesday the same thing happens again.' }
    ],
      answer: 1,
      explain: 'Most wrong totals in spreadsheets are ranges that end too early.'
    }
  ],
  quiz: [
    { q: 'Where do you see what is really in a cell?', options: ['In the cell', 'In the formula bar', 'In the name of the column', 'In the last row'], answer: 1, explain: 'The cell shows the result and hides whether it was typed or calculated.' },
    { q: 'What is the greatest advantage of a table over a plain range?', options: ['It has colours', 'It calculates faster', 'It grows with new rows, and all formulas include them', 'It protects the data'], answer: 2, explain: '<code>Orders[amount]</code> never ends too early.' },
    { q: 'You press Ctrl + arrow down and land in row 312, although the list has 650 rows. What does it mean?', options: ['The program is broken', 'There is an empty cell in this column in row 313', '312 is the average', 'The rows below are filtered'], answer: 1, explain: 'The jump stops at a gap. Look at it before you go on.' }
  ],
  project:
  {
    id: 'cells-and-tables-p',
    title: 'Set up the workbook for the week',
    instructions: `<p>Tess wants a small summary of the orders from 8 to 14 June. The list is on the sheet <b>Orders</b>, and the questions are on <b>Summary</b>.</p>
<ol><li>Make the list a table called <code>Week</code>.</li><li>On <b>Summary</b>, answer the four questions with formulas that use the name of the table. For the largest order use <code>MAX</code>.</li></ol>`,
    kind: 'sheet',
    sheet: `# Orders
!data week
!format E #,##0.00
# Summary
Question | Answer
Number of orders
Sales
Average order
Largest order
!format B3:B5 $#,##0.00
!width A 180
!width B 130
!input B2:B5`,
    tools: ['table', 'sort', 'filter', 'sheets'], data: { week: function () { return FERN.orderList('2026-06-08', '2026-06-14').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
    { t: 'The list is a table called <code>Week</code>', f: function (s, h) { return (h.table('Week')); } },
    { t: 'The number of orders', f: function (s, h) { return (h.is('Summary!B2', 155) && /Week/i.test(h.f('Summary!B2'))); } },
    { t: 'Sales, average and largest order', f: function (s, h) { return (h.is('Summary!B3', '=SUM(Orders!E2:E156)') && h.is('Summary!B4', '=AVERAGE(Orders!E2:E156)') && h.is('Summary!B5', '=MAX(Orders!E2:E156)')); } },
    { t: 'All four formulas use the name of the table', f: function (s, h) { return (['B2', 'B3', 'B4', 'B5'].every((c) => /Week/i.test(h.f('Summary!' + c)))); } }
  ],
    hint: 'You can use the name of a table on every sheet, without writing the name of the sheet.',
    solution: `table A1:E156 as Week
go Summary
B2: =ROWS(Week)
B3: =SUM(Week[amount])
B4: =AVERAGE(Week[amount])
B5: =MAX(Week[amount])`
  }
});
