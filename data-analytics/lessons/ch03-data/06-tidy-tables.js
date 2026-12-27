window.LESSONS.push({
  id: 'tidy-tables',
  title: 'Tidy tables',
  summary: 'One fact per cell, one table per subject, and the difference between wide and long.',
  sections: [
    {
      heading: 'A report isn\'t data',
      html: `
<p>People build tables to be read. Programs need tables to be calculated with. These are two different things:</p>
<div class="tbl"><table><tr><th></th><th>A report for the eyes</th><th>A table for the work</th></tr><tr><td>Title, empty rows</td><td>yes, for the looks</td><td>no</td></tr><tr><td>Months</td><td>side by side, as columns</td><td>in one column called "month"</td></tr><tr><td>Totals</td><td>in between</td><td>none, they are calculated</td></tr><tr><td>Merged cells</td><td>yes</td><td>never</td></tr><tr><td>Colours with a meaning</td><td>"red = estimated"</td><td>an extra column "estimated"</td></tr></table></div>
<p>Work with the second, and make the first out of it. Never the other way round.</p>
`
    },
    {
      heading: 'Three rules',
      html: `
<p>A table is <b>tidy</b> if:</p>
<ol><li>every column holds <b>one kind of fact</b>,</li><li>every row holds <b>one thing</b> (the grain),</li><li>every cell holds <b>one value</b>.</li></ol>
<p>"Oakford, 3 pieces" in one cell breaks rule 3. Columns called "Jan", "Feb", "Mar" break rule 1: the name of the column is itself a fact, the month.</p>
`
    },
    {
      heading: 'Wide or long?',
      html: `
<p><b>Wide</b> is one row per shop with a column for every month. <b>Long</b> is one row per shop <b>and</b> month, with a single column for the value.</p>
<p>Long looks clumsy, but it wins. When July arrives, a long table gets four more rows. The wide one gets another column, and every formula, chart and query that counted on six months has to be touched. "Sales by month" is one step in a long table, whatever tool you use.</p>
<p>The step from wide to long is called <b>unpivot</b>, the way back is called <b>pivot</b>. Chapter 7 does it with two clicks.</p>
<p><b>One table per subject</b> is the last rule. The opening day of a shop doesn't belong in every order. It stands once in the table of shops, and the orders only carry the number of the shop. Then it can't be different in two places.</p>
`,
      tip: 'If you want to write a month, a year or a shop into the name of a column, stop. It wants to be a value in a column.'
    }
  ],
  exercises: [
    {
      id: 'tidy-tables-1',
      title: 'Untangle the report',
      instructions: `<p>Tess gets this report every quarter. Turn it into a tidy table on the sheet <b>Tidy</b>: one row per shop and month, with the columns <code>Shop</code>, <code>Month</code> and <code>Sales</code>. The first rows are there. Fill in the rest: nine rows of data altogether.</p>
<p>You may type or use formulas such as <code>=Report!C5</code>.</p>`,
      kind: 'sheet',
      sheet: `# Report
Sales report, 2nd quarter 2026
.
Shop | April | May | June | Total
Harbour Street | 6671 | 7460 | 5698 | =SUM(B4:D4)
Mill Lane | 5242 | 6112 | 4076 | =SUM(B5:D5)
Station Road | 2079 | 2557 | 2962 | =SUM(B6:D6)
Total | =SUM(B4:B6) | =SUM(C4:C6) | =SUM(D4:D6) | =SUM(E4:E6)
!format B:E #,##0
!width A 220
# Tidy
Shop | Month | Sales
Harbour Street | April | 6671
Harbour Street | May | 7460
Harbour Street | June | 5698
!format C #,##0
!width A 150
!input A5:C10`,
      active: 'Tidy',
      goals: [
      { t: 'Nine rows of data, and no total among them', f: function (s, h) { return (h.vals('Tidy!A2:A14').filter((x) => x !== null && x !== '').length === 9 && !h.vals('Tidy!A2:A14').some((x) => /total/i.test(String(x)))); } },
      { t: 'The sum of the new column is the total of the report', f: function (s, h) { return (Math.abs(h.sum('Tidy!C2:C14') - 42857) < 0.5); } },
      { t: 'Every shop has the right three months', f: function (s, h) { return (['Harbour Street', 'Mill Lane', 'Station Road'].every((n, i) => ['April', 'May', 'June'].every((m, j) => { for (let r = 2; r < 14; r++) if (h.v('Tidy!A' + r) === n && h.v('Tidy!B' + r) === m) return h.v('Tidy!C' + r) === [[6671, 7460, 5698], [5242, 6112, 4076], [2079, 2557, 2962]][i][j]; return false; }))); } }
    ],
      hint: 'Three rows for Mill Lane, then three for Station Road. The totals stay behind, because you can work them out at any time.',
      solution: `go Tidy
A5: Mill Lane
fill A5 to A6:A7
A8: Station Road
fill A8 to A9:A10
B5: April
B6: May
B7: June
B8: April
B9: May
B10: June
C5: =Report!B5
C6: =Report!C5
C7: =Report!D5
C8: =Report!B6
C9: =Report!C6
C10: =Report!D6`
    },
    {
      id: 'tidy-tables-2',
      title: 'Tidy or not?',
      instructions: `<p>Which of these tables could you work with right away?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tidy', 'Not tidy'],
      items: [
      { text: 'date, shop, visitors', bucket: 'Tidy', why: 'One row is one shop on one day.' },
      { text: 'order_id, product, quantity, price', bucket: 'Tidy', why: 'One row is one product in one order.' },
      { text: 'product, sales_2024, sales_2025, sales_2026', bucket: 'Not tidy', why: 'The year is hidden in the names of the columns.' },
      { text: 'customer, products bought ("fern; pot; soil")', bucket: 'Not tidy', why: 'Several values in one cell.' },
      { text: 'shop, month, sales, with a row "Total" at the end', bucket: 'Not tidy', why: 'Every sum counts everything twice.' },
      { text: 'product, price, with expensive products in red', bucket: 'Not tidy', why: 'A colour can\'t be filtered or counted in most tools.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which sign shows that a table isn\'t tidy?', options: ['It has more than 1,000 rows', 'The columns are called Jan, Feb, Mar', 'It has a column with dates', 'The same shop appears in several rows'], answer: 1, explain: 'The month is a fact and wants to be a value in a column. Repeated shop names are normal in a long table.' },
    { q: 'Why is long better than wide for the work?', options: ['Long tables are smaller', 'They look nicer', 'New months are new rows, so formulas, charts and queries keep working', 'Excel can\'t open wide tables'], answer: 2, explain: 'For reading, wide is often nicer. You build it out of the long one.' },
    { q: 'What should happen to a row "Total" in the data?', options: ['It stays, since it saves work', 'It is painted grey', 'It is left out, because every sum would count everything twice', 'It moves to the top'], answer: 2, explain: 'Totals are calculated, not stored.' }
  ],
  project:
  {
    id: 'tidy-tables-p',
    title: 'Plan the tidy version',
    instructions: `<p>Omar plans his orders in a sheet like this:</p>
<div class="tbl"><table><tr><th>Product</th><th>Supplier (phone)</th><th>W1</th><th>W2</th><th>W3</th><th>W4</th><th>Remarks</th></tr><tr><td>Lavender</td><td>Fernhill (555 0142)</td><td>40</td><td>40*</td><td>60</td><td>–</td><td>*late, came in W3</td></tr><tr><td><b>Total Fernhill</b></td><td></td><td>40</td><td>40</td><td>60</td><td>0</td><td></td></tr></table></div>
<p>Describe the tidy tables you would make of it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which tables do you need, and what is one row in each?', placeholder: '...', rows: 4 }, { label: '2. Which columns does each table have?', placeholder: '...', rows: 4 }, { label: '3. What happens to the star and the remark?', placeholder: '...', rows: 4 }, { label: '4. What happens to the row "Total Fernhill"?', placeholder: '...', rows: 4 }, { label: '5. What does the dash in W4 mean: zero, or not known yet? How do you store it?', placeholder: '...', rows: 4 }],
    checklist: ['Suppliers and orders are in two tables', 'The weeks are values in a column, not names of columns', '"Late" became a column of its own, or a date of arrival', 'The total isn\'t stored', 'I asked what the dash means instead of guessing'],
    model: `<p><b>1.</b> <i>orders</i>: one row is one product ordered for one week. <i>suppliers</i>: one row is one supplier. <i>products</i>: one row is one product, with the number of its supplier.</p>
<p><b>2.</b> orders: <code>product</code>, <code>week</code> (better: the date of the Monday), <code>ordered</code>, <code>arrived_on</code>. suppliers: <code>supplier</code>, <code>phone</code>. products: <code>product</code>, <code>supplier</code>.</p>
<p><b>3.</b> The star becomes a fact: <code>arrived_on</code> lies in week 3. "Late" can then be worked out, and so can "how late".</p>
<p><b>4.</b> It disappears. A PivotTable makes it again whenever somebody needs it.</p>
<p><b>5.</b> I ask Omar. If nothing was ordered, there is no row for this week, or a 0. If the week isn't planned yet, the cell stays empty. These two must never look the same.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
