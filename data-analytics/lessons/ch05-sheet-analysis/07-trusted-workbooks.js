window.LESSONS.push({
  id: 'trusted-workbooks',
  title: 'Workbooks others can trust',
  summary: 'Inputs, calculations and outputs apart, checks, and no hidden numbers.',
  sections: [
    {
      heading: 'Somebody will inherit it',
      html: `
<p>A workbook lives longer than you think. In two years somebody opens it whom you have never met, and has to decide within a minute whether the numbers can be trusted.</p>
<p>One layout has proved itself:</p>
<div class="tbl"><table><tr><th>Sheet</th><th>Contains</th></tr><tr><td><b>Read me</b></td><td>what it is for, who made it, when, where the data comes from, what is not included</td></tr><tr><td><b>Inputs</b></td><td>all numbers that somebody may change, each with unit and source</td></tr><tr><td><b>Data</b></td><td>the tables, never touched by hand</td></tr><tr><td><b>Calculation</b></td><td>formulas in small steps</td></tr><tr><td><b>Report</b></td><td>what others look at, with formulas only</td></tr><tr><td><b>Checks</b></td><td>everything that must be true</td></tr></table></div>
`
    },
    {
      heading: 'Checks that work by themselves',
      html: `
<p>A check is a formula that says "OK" or "look here":</p>
<ul><li>Does the total of the report agree with the total of the data?</li><li>Do the shares add up to 100%?</li><li>Are there as many rows as yesterday, or more?</li><li>Does each key appear only once?</li><li>Is there an error anywhere?</li></ul>
<p><code>=IF(ABS(Report!E10-SUM(Data[sales]))&lt;0.01, "OK", "look here")</code></p>
<p>Put one line on the report: "Checks: 5 of 5 OK". If one fails, everybody sees it before they use the number. Never compare amounts of money with <code>=</code>: tiny rounding differences make it FALSE. Compare the difference with a small limit.</p>
`
    },
    {
      heading: 'What reviewers find most often',
      html: `
<ul><li>a number typed over a formula</li><li>a constant within a formula: <code>=B2*1.19</code></li><li>a row or column that is hidden</li><li>a formula that is different from its neighbours</li><li>a link to a file on somebody's laptop</li><li>units that don't fit: thousands beside dollars, months beside years</li></ul>
`,
      tip: 'Before you send it, change every input once and watch whether the result moves the way you expect. Then undo. This takes two minutes and finds half of all mistakes.'
    }
  ],
  exercises: [
    {
      id: 'trusted-workbooks-1',
      title: 'Take the numbers out of the formulas',
      instructions: `<p>This works, but all assumptions are buried in the formulas. Clean it up.</p>
<ol><li>Move the three numbers into the yellow cells: the tax rate into <code>B2</code>, the commission into <code>B3</code>, the postage into <code>B4</code>.</li><li>Change the formulas in row 9 so that they use these cells, and fill them down. The results must stay the same.</li></ol>`,
      kind: 'sheet',
      sheet: `Assumptions | Value
Tax rate
Commission
Postage per order
.
.
Order | Amount | Tax | Commission | Postage | Left over
1001 | 84.00 | =B8*0.2 | =B8*0.03 | 4.9 | =B8-C8-D8-E8
1002 | 26.50 | =B9*0.2 | =B9*0.03 | 4.9 | =B9-C9-D9-E9
1003 | 140.00 | =B10*0.2 | =B10*0.03 | 4.9 | =B10-C10-D10-E10
1004 | 61.20 | =B11*0.2 | =B11*0.03 | 4.9 | =B11-C11-D11-E11
!format B2:B3 0%
!format B4 #,##0.00
!format B8:F11 #,##0.00
!width A 160
!input B2:B4`,
      goals: [
      { t: 'The three assumptions stand in their cells', f: function (s, h) { return (h.near(h.v('B2'), 0.2) && h.near(h.v('B3'), 0.03) && h.near(h.v('B4'), 4.9)); } },
      { t: 'No formula contains a number any more', f: function (s, h) { return ([8, 9, 10, 11].every((r) => /B\$2/.test(h.f('C' + r)) && /B\$3/.test(h.f('D' + r)) && /B\$4/.test(h.f('E' + r)) && !h.hard('C' + r) && !h.hard('D' + r))); } },
      { t: 'The results are the same as before', f: function (s, h) { return ([[59.78], [15.505], [102.9], [42.224]].every((x, i) => h.near(h.v('F' + (8 + i)), x[0], 0.01))); }, keep: true }
    ],
      hint: '<code>=B8*B$2</code>, <code>=B8*B$3</code> and <code>=B$4</code>',
      solution: `B2: 20%
B3: 3%
B4: 4.9
C8: =B8*B$2
D8: =B8*B$3
E8: =B$4
fill C8:E8 to C9:E11`
    },
    {
      id: 'trusted-workbooks-2',
      title: 'A number that nobody knows',
      instructions: `<p>In a budget you find <code>=B12*1.035+800</code>. The person who wrote it has left the company. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Rebuild the whole budget.', why: 'Perhaps later. First make visible what is there.' },
      { text: 'Leave it alone, since it has worked so far.', why: 'Nobody knows whether it has worked.' },
      { text: 'Delete the 800, because nobody can explain it.', why: 'Then the budget changes, without anybody knowing why.' },
      { text: 'Move 3.5% and 800 into two input cells, write "source unknown, ask Tess" beside them, and ask Tess.', why: 'Visible, changeable, and somebody is responsible for clearing it up.' }
    ],
      answer: 3,
      explain: 'The first step is always to make the guess visible.'
    }
  ],
  quiz: [
    { q: 'Why do you check amounts with <code>ABS(a-b)&lt;0.01</code> and not with <code>a=b</code>?', options: ['It is shorter', 'Tiny rounding differences would make equal amounts look different', '<code>=</code> doesn\'t work with formulas', 'So that small mistakes are allowed'], answer: 1, explain: 'A computer stores 0.1 not quite exactly. A cent of tolerance is enough.' },
    { q: 'Where does a tax rate belong?', options: ['Into every formula that needs it', 'Into the name of the sheet', 'Into an input cell, with its unit and source', 'Into a note'], answer: 2, explain: 'One place, visible, changeable.' },
    { q: 'What is the quickest test of somebody else\'s model?', options: ['Read all formulas', 'Ask whether it is right', 'Change an input and see whether the result moves the way you expect', 'Compare the colours'], answer: 2, explain: 'If nothing moves, a number has been typed over somewhere.' }
  ],
  project:
  {
    id: 'trusted-workbooks-p',
    title: 'Build the checks',
    instructions: `<p>The report looks finished. Add a check to each of the five lines on the sheet <b>Checks</b>: column B shows <code>"OK"</code> or <code>"look here"</code>. Then find out what the checks tell you, and repair the report.</p>
<ol><li>The total of the report agrees with the data (difference under 1 cent).</li><li>The shares add up to 100% (difference under 0.0001).</li><li>The report has as many shops as the data has different shops.</li><li>No order number appears twice in the data.</li><li><code>B7</code>: the number of checks that say "OK", with <code>COUNTIF</code>.</li></ol>`,
    kind: 'sheet',
    sheet: `# Report
Shop | Sales | Share
Harbour Street | =SUMIFS(Orders[amount],Orders[shop],A2) | =B2/B$6
Mill Lane | =SUMIFS(Orders[amount],Orders[shop],A3) | =B3/B$6
Online | 3950 | =B4/B$6
Station Road | =SUMIFS(Orders[amount],Orders[shop],A5) | =B5/B$6
Total | =SUM(B2:B5) | =SUM(C2:C5)
!format B #,##0.00
!format C 0.0%
!width A 140
# Checks
Check | Result
Report agrees with the data
Shares add up to 100%
Every shop is in the report
No order number twice
.
Checks that are OK
!width A 220
!width B 110
!input B2:B5
!input B7
# Data
!data june
!table Orders all
!format D #,##0.00`,
    active: 'Checks', tools: ['sheets'], data: { june: function () { return FERN.orderList('2026-06-01', '2026-06-30').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, amount: o.amount }; }); } },
    goals: [
    { t: 'Each of the four checks is a formula', f: function (s, h) { return ([2, 3, 4, 5].every((r) => h.f('Checks!B' + r)[0] === '=' && /OK/.test(h.f('Checks!B' + r)) && /look here/i.test(h.f('Checks!B' + r)))); } },
    { t: 'The first check compares report and data', f: function (s, h) { return (/Report/i.test(h.f('Checks!B2')) && /Orders/i.test(h.f('Checks!B2'))); } },
    { t: 'The report is repaired: Online is a formula again', f: function (s, h) { return (h.f('Report!B4')[0] === '=' && /SUMIFS/i.test(h.f('Report!B4'))); } },
    { t: 'All four checks say OK, and <code>B7</code> counts them', f: function (s, h) { return ([2, 3, 4, 5].every((r) => h.v('Checks!B' + r) === 'OK') && h.is('Checks!B7', 4)); } }
  ],
    hint: '<code>=IF(ROWS(Orders[order_id])=ROWS(UNIQUE(Orders[order_id])), "OK", "look here")</code> for the fourth. The first one shows "look here" until you repair the sales of Online.',
    solution: `B2: =IF(ABS(Report!B6-SUM(Orders[amount]))<0.01,"OK","look here")
B3: =IF(ABS(SUM(Report!C2:C5)-1)<0.0001,"OK","look here")
B4: =IF(COUNTA(Report!A2:A5)=ROWS(UNIQUE(Orders[shop])),"OK","look here")
B5: =IF(ROWS(Orders[order_id])=ROWS(UNIQUE(Orders[order_id])),"OK","look here")
B7: =COUNTIF(B2:B5,"OK")
Report!B4: =SUMIFS(Orders[amount],Orders[shop],A4)`
  }
});
