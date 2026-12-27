window.LESSONS.push({
  id: 'sums-with-conditions',
  title: 'Adding up with conditions',
  summary: 'SUMIFS, COUNTIFS and AVERAGEIFS.',
  sections: [
    {
      heading: 'The workhorse of every report',
      html: `
<p>"How much did Mill Lane sell in May?" Half of all questions look like this: add something up, but only where a condition holds. The function for it:</p>
<p><code>=SUMIFS(what to add, where to look 1, condition 1, where to look 2, condition 2, ...)</code></p>
<p><code>=SUMIFS(Orders[amount], Orders[shop], "Mill Lane")</code></p>
<p>Read it aloud: "Add the amounts, where the shop is Mill Lane." <code>COUNTIFS</code> counts, <code>AVERAGEIFS</code> takes the average, <code>MAXIFS</code> finds the largest. They all work the same way. Only <code>COUNTIFS</code> has nothing to add and begins right away with the first condition.</p>
`
    },
    {
      heading: 'How to write conditions',
      html: `
<div class="tbl"><table><tr><th>Condition</th><th>Meaning</th></tr><tr><td><code>"Mill Lane"</code></td><td>exactly this (capital letters don't matter)</td></tr><tr><td><code>A5</code></td><td>the same as in cell A5</td></tr><tr><td><code>"&gt;50"</code></td><td>more than 50</td></tr><tr><td><code>"&gt;="&amp;B1</code></td><td>at least as much as the number in B1</td></tr><tr><td><code>"&lt;&gt;Online"</code></td><td>anything but Online</td></tr><tr><td><code>"Clay*"</code></td><td>begins with Clay</td></tr><tr><td><code>""</code></td><td>empty</td></tr></table></div>
<p>The <code>&amp;</code> glues the sign and the cell together. Without it, <code>"&gt;B1"</code> looks for things that are greater than the text "B1".</p>
<p>For a period you need two conditions on the same column: from the first day, and <b>before</b> the first day of the next month. <code>"&lt;"&amp;</code> the next first is safer than <code>"&lt;="&amp;</code> the last, because it also works if there is a time in the cell.</p>
`
    },
    {
      heading: 'Always check the total',
      html: `
<p>Conditions can lose rows. "Mil Lane" with a typing error doesn't fit any condition, and its sales are in no line of your report. So put the total of the report beside the total of the list. If both are equal, nothing got lost. This one check finds more mistakes than an hour of looking.</p>
`,
      tip: 'A report that is built from <code>SUMIFS</code> needs one line more: "Difference to the list". It should always show 0.'
    }
  ],
  exercises: [
    {
      id: 'sums-with-conditions-1',
      title: 'Find the lost sales',
      instructions: `<p>The report doesn't add up. The list has a total of $1,240, the report only $1,031.</p>
<ol><li><code>F7</code>: the difference between the list and the report.</li><li>Find the rows in the list that fit no line of the report, and correct the names there.</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Shop | Amount | | Shop | Sales
1 | Mill Lane | 120 | | Harbour Street | =SUMIFS($C$2:$C$13,$B$2:$B$13,E2)
2 | Harbour Street | 95 | | Mill Lane | =SUMIFS($C$2:$C$13,$B$2:$B$13,E3)
3 | Online | 140 | | Online | =SUMIFS($C$2:$C$13,$B$2:$B$13,E4)
4 | Mil Lane | 88 | | Station Road | =SUMIFS($C$2:$C$13,$B$2:$B$13,E5)
5 | Station Road | 64 | | Total of the report | =SUM(F2:F5)
6 | Harbour Street | 210 | | Difference to the list
7 | Online | 75
8 | Harbour St | 121
9 | Mill Lane | 99
10 | Station Road | 48
11 | Online | 132
12 | Harbour Street | 48
!format C #,##0
!format F $#,##0
!width B 130
!width E 170
!input F7`,
      goals: [
      { t: '<code>F7</code> shows the difference as a formula', f: function (s, h) { return (h.f('F7')[0] === '=' && /C/i.test(h.f('F7')) && /F/i.test(h.f('F7'))); } },
      { t: 'The report is complete: the difference is 0', f: function (s, h) { return (h.near(h.v('F6'), 1240) && h.near(h.v('F7'), 0)); } },
      { t: 'No amount was changed', f: function (s, h) { return (h.sum('C2:C13') === 1240); }, keep: true }
    ],
      hint: '<code>=SUM(C2:C13)-F6</code> shows $209. Which names in column B are written differently?',
      solution: `F7: =SUM(C2:C13)-F6
B5: Mill Lane
B9: Harbour Street`
    }
  ],
  quiz: [
    { q: 'What does <code>=SUMIFS(C:C, A:A, "Online", B:B, "&gt;100")</code> do?', options: ['Counts the orders over 100', 'Adds up column C where A is Online and B is over 100', 'Adds up all three columns', 'Adds up C where A is Online or B is over 100'], answer: 1, explain: 'Several conditions must all be true.' },
    { q: 'The limit stands in <code>G1</code>. How do you write "more than G1"?', options: ['<code>"&gt;G1"</code>', '<code>"&gt;"&amp;G1</code>', '<code>&gt;G1</code>', '<code>"G1&gt;"</code>'], answer: 1, explain: 'In quotation marks G1 would only be a text. The <code>&amp;</code> puts the sign and the value together.' },
    { q: 'How do you find out that a report has lost rows?', options: ['By looking closely', 'By comparing its total with the total of the list', 'By sorting it', 'You can\'t'], answer: 1, explain: 'Equal totals prove that every row fits exactly one line.' }
  ],
  project:
  {
    id: 'sums-with-conditions-p',
    title: 'The half-year in one table',
    instructions: `<p>Build a report from the list of all order lines of 2026: one row per <b>category</b>, one column per <b>month</b>, all with one formula.</p>
<ul><li><code>B2:G2</code> contain the first day of each month. The formula needs two conditions on the date: <code>"&gt;="&amp;</code> this first day, and <code>"&lt;"&amp;</code> the first day of the next month. <code>EDATE(B$2,1)</code> gives you the next one.</li><li>Totals in column <code>H</code> and in row <code>9</code>.</li><li><code>H11</code>: the difference to the total of the list. It must be 0.</li></ul>`,
    kind: 'sheet',
    sheet: `# Sales
!data lines
!table Sales all
!format D #,##0.00
# Report
Sales by category and month
Category | 2026-01-01 | 2026-02-01 | 2026-03-01 | 2026-04-01 | 2026-05-01 | 2026-06-01 | Total
Houseplants
Garden plants
Seeds & bulbs
Pots
Tools
Care
Total
.
Difference to the list
!format B2:G2 mmm yyyy
!format B3:H11 #,##0
!width A 170
!input B3:H9
!input H11`,
    active: 'Report', tools: ['sheets'], data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-01-01'; }).map(function (r) { return { date: r.date, shop: r.shop, category: r.category, amount: r.sales }; }); } },
    goals: [
    { t: 'The 36 cells of the table', f: function (s, h) { return ((() => { const R = FERN.sales().filter((r) => r.date >= '2026-01'); return h.all('Report!B3:G8', (v, r, c) => { const m = '2026-0' + ('BCDEFG'.indexOf(c) + 1), k = h.v('Report!A' + r); return typeof v === 'number' && Math.abs(v - R.filter((x) => x.category === k && x.date.slice(0, 7) === m).reduce((a, x) => a + x.sales, 0)) < 0.01; }); })()); } },
    { t: 'One formula for all: C5 is B3, copied', f: function (s, h) { return (/\$A5/i.test(h.f('Report!C5')) && /C\$2/i.test(h.f('Report!C5'))); } },
    { t: 'Totals in column H and in row 9', f: function (s, h) { return (h.is('Report!H3', '=SUM(B3:G3)') && h.is('Report!G9', '=SUM(G3:G8)') && h.is('Report!H9', '=SUM(B3:G8)')); } },
    { t: 'The difference to the list is 0', f: function (s, h) { return (h.f('Report!H11')[0] === '=' && Math.abs(h.v('Report!H11')) < 0.01 && /Sales/i.test(h.f('Report!H11'))); } }
  ],
    ask: [
    { q: 'Which category has its best month in January?', options: [['Garden plants', 'Look along its row. January is by far its weakest month.'], ['Houseplants', 'When nothing grows outside, people want green inside. The total of the shop hides this: it is weakest in January.'], ['None', 'The total is weakest in January, but look at each row by itself.']], answer: 1 }
  ],
    hint: '<code>=SUMIFS(Sales[amount], Sales[category], $A3, Sales[date], "&gt;="&amp;B$2, Sales[date], "&lt;"&amp;EDATE(B$2,1))</code>',
    solution: `B3: =SUMIFS(Sales[amount],Sales[category],$A3,Sales[date],">="&B$2,Sales[date],"<"&EDATE(B$2,1))
fill B3 to B3:G8
H3: =SUM(B3:G3)
fill H3 to H4:H8
B9: =SUM(B3:B8)
fill B9 to C9:H9
H11: =SUM(Sales[amount])-H9`
  }
});
