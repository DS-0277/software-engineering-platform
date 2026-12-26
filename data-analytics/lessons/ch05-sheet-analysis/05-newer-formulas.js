window.LESSONS.push({
  id: 'newer-formulas',
  title: 'Newer formulas',
  summary: 'GROUPBY, PIVOTBY, LET and LAMBDA, and what to use in older versions.',
  sections: [
    {
      heading: 'A PivotTable in one cell',
      html: `
<p><code>=GROUPBY(rows, values, function)</code> does the same as a simple PivotTable. As it is a formula, it is always up to date and never has to be refreshed:</p>
<p><code>=GROUPBY(Orders[shop], Orders[amount], SUM)</code></p>
<p><code>PIVOTBY</code> adds columns:</p>
<p><code>=PIVOTBY(Orders[shop], Orders[month], Orders[amount], SUM)</code></p>
<p>There are more parts at the end if you need them: headers, totals, sorting. <code>=GROUPBY(Orders[shop], Orders[amount], SUM, , , -2)</code> sorts by the second column, the largest first.</p>
`
    },
    {
      heading: 'LET gives names to steps',
      html: `
<p>Long formulas repeat themselves, and nobody can read them. <code>LET</code> gives a name to each intermediate step:</p>
<p>Pairs of name and value come first, and the last part is the result. You read it from top to bottom like a recipe, and every step is calculated only once.</p>
`,
      examples: [
        { caption: 'Without and with LET', noRun: true, lang: 'formula', code: `=IF(SUM(B2:M2)/COUNT(B2:M2)>500, SUM(B2:M2)/COUNT(B2:M2)*0.05, 0)

=LET(average, SUM(B2:M2)/COUNT(B2:M2),
     limit, 500,
     IF(average>limit, average*0.05, 0))` }
      ]
    },
    {
      heading: 'LAMBDA: your own function',
      html: `
<p>With <code>LAMBDA</code> you write a function of your own. Give it a name in the name manager, and everybody can use it in the workbook:</p>
<p><code>Margin</code> = <code>LAMBDA(sales, cost, IF(sales=0, "", (sales-cost)/sales))</code></p>
<p>From then on: <code>=Margin(D2, E2)</code>. If the rule changes, you change it in one place.</p>
<p>It also works together with functions that go through lists: <code>=BYROW(B2:G9, LAMBDA(r, MAX(r)))</code> gives the largest value of each row.</p>
`
    },
    {
      heading: 'What works where',
      html: `
<div class="tbl"><table><tr><th>Function</th><th>Excel</th><th>Google Sheets</th><th>Instead, in old versions</th></tr><tr><td><code>XLOOKUP</code></td><td>from 2021</td><td>yes</td><td><code>INDEX</code> with <code>MATCH</code></td></tr><tr><td><code>FILTER</code>, <code>UNIQUE</code>, <code>SORT</code>, <code>LET</code></td><td>from 2021</td><td>yes</td><td>filter button, PivotTable, helper columns</td></tr><tr><td><code>LAMBDA</code>, <code>TEXTSPLIT</code>, <code>VSTACK</code>, <code>TAKE</code></td><td>from 2024</td><td>yes, except <code>TEXTSPLIT</code> (use <code>SPLIT</code>)</td><td>helper columns, Power Query</td></tr><tr><td><code>GROUPBY</code>, <code>PIVOTBY</code></td><td>Microsoft 365</td><td>no (use <code>QUERY</code>)</td><td>PivotTable, <code>SUMIFS</code></td></tr></table></div>
<p>Before you build a workbook for others, ask: <b>which version do you have?</b> Their screen decides, not yours.</p>
`,
      tip: 'If a formula gets longer than two lines, it wants <code>LET</code> or a helper column. Helper columns are no shame: everybody can check them.'
    }
  ],
  exercises: [
    {
      id: 'newer-formulas-1',
      title: 'Make it readable',
      instructions: `<p>The bonus formula in <code>N2</code> works, but nobody dares to touch it. The rule: the average of the twelve months counts. If it is over $500, the bonus is 5% of the average, otherwise 0.</p>
<p>Write the same with <code>LET</code> into <code>O2</code>, with a name for the average and one for the limit, and fill it down. The results must be the same as in column N.</p>`,
      kind: 'sheet',
      sheet: `Name | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec | Bonus | With LET
Ana | 420 | 455 | 610 | 700 | 760 | 540 | 480 | 430 | 500 | 520 | 610 | 590 | =IF(SUM(B2:M2)/COUNT(B2:M2)>500,SUM(B2:M2)/COUNT(B2:M2)*0.05,0)
Bo | 380 | 400 | 520 | 560 | 590 | 470 | 400 | 390 | 430 | 450 | 500 | 480 | =IF(SUM(B3:M3)/COUNT(B3:M3)>500,SUM(B3:M3)/COUNT(B3:M3)*0.05,0)
Cem | 500 | 530 | 720 | 810 | 900 | 650 | 560 | 520 | 590 | 600 | 700 | 690 | =IF(SUM(B4:M4)/COUNT(B4:M4)>500,SUM(B4:M4)/COUNT(B4:M4)*0.05,0)
!format N:O #,##0.00
!width B:M 56
!input O2:O4`,
      goals: [
      { t: 'The same results as in column N', f: function (s, h) { return ([2, 3, 4].every((r) => h.is('O' + r, '=N' + r))); } },
      { t: 'The formula uses LET and calculates the average only once', f: function (s, h) { return ([2, 3, 4].every((r) => h.uses('O' + r, 'LET') && (h.f('O' + r).match(/SUM\(|AVERAGE\(/gi) || []).length === 1)); } }
    ],
      hint: '<code>=LET(average, AVERAGE(B2:M2), limit, 500, IF(average&gt;limit, average*0.05, 0))</code>',
      solution: `O2: =LET(average,AVERAGE(B2:M2),limit,500,IF(average>limit,average*0.05,0))
fill O2 to O3:O4`
    },
    {
      id: 'newer-formulas-2',
      title: 'Which way for this team?',
      instructions: `<p>You build a monthly sales report. Rosa opens it on a Mac with Microsoft 365, Tess with Excel 2019, and Milo in Google Sheets. Which building material do you choose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'GROUPBY, because it is the most modern.', why: 'Tess sees #NAME?, and Milo too.' },
      { text: 'SUMIFS on a table, with the shops and months typed as headings.', why: 'Works in all three, and everybody can follow it.' },
      { text: 'A macro.', why: 'Works in one of the three.' },
      { text: 'One version for each person.', why: 'Three places in which something can be wrong.' }
    ],
      answer: 1,
      explain: 'For yourself you may use whatever is quickest. For others, the oldest version in the team decides.'
    }
  ],
  quiz: [
    { q: 'What is the advantage of GROUPBY over a PivotTable?', options: ['It works in all versions', 'It is a formula and always up to date, without a refresh', 'It can do more', 'It is prettier'], answer: 1, explain: 'In return, a PivotTable can do much more and works in every version.' },
    { q: 'What does LET do?', options: ['It lets other people edit the sheet', 'It gives names to intermediate steps within a formula', 'It makes a table', 'It repeats a formula'], answer: 1, explain: 'The formula becomes readable, and each step is calculated only once.' },
    { q: 'You write a workbook for 30 people with different versions. What decides which functions you use?', options: ['Your own version', 'The newest version', 'The oldest version among the readers', 'The size of the file'], answer: 2, explain: 'A beautiful formula that shows #NAME? helps nobody.' }
  ],
  project:
  {
    id: 'newer-formulas-p',
    title: 'Your own function',
    instructions: `<p>The workbook has a margin in many places. Build it once, properly.</p>
<ol><li><code>E2</code>: a formula with <code>LET</code> that names three things: <code>profit</code> (sales − cost), <code>margin</code> (profit ÷ sales) and the result: the margin, or <code>"no sales"</code> if the sales are 0. Take care that you don't divide by 0.</li><li>Fill down to row 8.</li><li><code>G2</code>: the total sales per category with <code>GROUPBY</code>.</li><li><code>J2</code>: the largest margin, <code>=MAX(E2:E8)</code>.</li></ol>`,
    kind: 'sheet',
    sheet: `Product | Category | Sales | Cost | Margin | | By category | | | Largest
Mini cactus | Houseplants | 207 | 55
Monstera | Houseplants | 216 | 104
Lavender | Garden plants | 416 | 154
Box hedge | Garden plants | 99 | 50
Aloe | Houseplants | 0 | 0
Glazed pot | Pots | 154 | 69
Clay pot, large | Pots | 266 | 120
!format C:D #,##0
!format E 0.0%
!format H #,##0
!format J 0.0%
!width A 130
!width B 120
!width G 130
!input E2:E8
!input J2`,
    goals: [
    { t: 'The margin of every product, and "no sales" for the aloe', f: function (s, h) { return ([2, 3, 4, 5, 7, 8].every((r) => h.is('E' + r, '=(C' + r + '-D' + r + ')/C' + r)) && h.v('E6') === 'no sales'); } },
    { t: 'The formula names its steps with LET', f: function (s, h) { return ([2, 6, 8].every((r) => h.uses('E' + r, 'LET') && /profit/i.test(h.f('E' + r)))); } },
    { t: 'The sales per category in one formula', f: function (s, h) { return (/GROUPBY/i.test(h.f('G2')) && h.v('G2') === 'Garden plants' && h.v('H2') === 515); } },
    { t: 'The largest margin', f: function (s, h) { return (h.is('J2', '=(207-55)/207')); } }
  ],
    hint: '<code>=LET(profit, C2-D2, margin, IF(C2=0, "no sales", profit/C2), margin)</code>',
    solution: `E2: =LET(profit,C2-D2,margin,IF(C2=0,"no sales",profit/C2),margin)
fill E2 to E3:E8
G2: =GROUPBY(B2:B8,C2:C8,SUM)
J2: =MAX(E2:E8)`
  }
});
