window.LESSONS.push({
  id: 'sheet-tickets',
  title: 'Fix-it set: five wrong totals',
  summary: 'Five workbooks from colleagues, each with a mistake that nobody noticed.',
  sections: [
    {
      heading: 'How to search',
      html: `
<p>None of these five shows an error message. That is the point. When a number looks wrong, go through this list:</p>
<ol><li><b>Does the total cover everything?</b> Look at the first and the last cell of the range.</li><li><b>Is everything a number?</b> Numbers on the left side of a cell are texts.</li><li><b>Does a reference move that shouldn't?</b> Compare the formula in the first and in the last row.</li><li><b>Is something counted twice</b>, such as a subtotal within the range?</li><li><b>Is something hidden:</b> a filter, a hidden row, a number typed over a formula?</li></ol>
<p>Then repair the <b>cause</b>, not the result. If you type the right total over the formula, it will be wrong again tomorrow.</p>
`,
      tip: 'Write a short note for each repair: what was wrong, since when, which reports are affected. People forgive mistakes. They don\'t forgive finding out by themselves.'
    }
  ],
  exercises: [
    {
      id: 'sheet-tickets-1',
      title: 'Ticket 1: The total that stopped growing',
      instructions: `<p><i>"Since Friday the total doesn't change any more, although I enter everything. Milo"</i></p>
<p>Find the cause and repair the total in <code>B14</code>, so that it includes every day.</p>`,
      kind: 'sheet',
      sheet: `Date | Sales
2026-06-15 | 96
2026-06-16 | 118
2026-06-17 | 87
2026-06-18 | 104
2026-06-19 | 131
2026-06-20 | 212
2026-06-22 | 99
2026-06-23 | 92
2026-06-24 | 120
2026-06-25 | 101
2026-06-26 | 126
2026-06-27 | 204
Total | =SUM(B2:B6)
!format A d mmm
!format B #,##0
!format A14 @
!width A 120`,
      goals: [
      { t: 'The total covers all twelve days', f: function (s, h) { return (h.is('B14', 1490) && h.f('B14')[0] === '='); } },
      { t: 'The entries are unchanged', f: function (s, h) { return (h.sum('B2:B13') === 1490); }, keep: true }
    ],
      hint: 'Look at the last cell of the range in the formula.',
      solution: `B14: =SUM(B2:B13)`
    },
    {
      id: 'sheet-tickets-2',
      title: 'Ticket 2: The month with twice the sales',
      instructions: `<p><i>"June looks fantastic. Too fantastic. Tess"</i></p>
<p>The grand total in <code>C11</code> doesn't fit the books. They say $4,470.</p>`,
      kind: 'sheet',
      sheet: `Week | Shop | Sales
1 | Mill Lane | 810
1 | Station Road | 640
Subtotal week 1 | | =SUM(C2:C3)
2 | Mill Lane | 905
2 | Station Road | 690
Subtotal week 2 | | =SUM(C5:C6)
3 | Mill Lane | 780
3 | Station Road | 645
Subtotal week 3 | | =SUM(C8:C9)
Grand total | | =SUM(C2:C10)
!format C #,##0
!width A 150
!width B 120`,
      goals: [
      { t: 'The grand total is $4,470 and a formula', f: function (s, h) { return (h.is('C11', 4470)); } },
      { t: 'It still fits if a value changes', f: function (s, h) { return ((() => { const f = h.f('C11'); return /SUBTOTAL|C4\s*[+,]\s*C7|SUMIF|C2:C3/i.test(f); })()); } }
    ],
      hint: 'The range contains the subtotals. Either add up only these three, or use <code>SUBTOTAL(9, ...)</code> everywhere: it leaves out other subtotals.',
      solution: `C11: =C4+C7+C10`
    },
    {
      id: 'sheet-tickets-3',
      title: 'Ticket 3: Three products cost nothing',
      instructions: `<p><i>"The value of our stock can't be that low. Omar"</i></p>
<p>The formulas are right. Look at the prices, and repair them so that every price is a number.</p>`,
      kind: 'sheet',
      sheet: `Product | Stock | Price | Value
Monstera | 14 | 24 | =N(C2)*B2
Boston fern | 6 | '12.50 | =N(C3)*B3
Moth orchid | 9 | 21 | =N(C4)*B4
Lavender | 38 | '6.50 | =N(C5)*B5
Climbing rose | 4 | 19 | =N(C6)*B6
Olive tree | 3 | '48,00 | =N(C7)*B7
Total | =SUM(B2:B7) | | =SUM(D2:D7)
!format D $#,##0.00
!width A 130`,
      goals: [
      { t: 'All six prices are numbers', f: function (s, h) { return ([24, 12.5, 21, 6.5, 19, 48].every((p, i) => h.v('C' + (i + 2)) === p)); } },
      { t: 'The value of the stock is $1,067.00', f: function (s, h) { return (h.near(h.v('D8'), 1067)); } },
      { t: 'The formulas for the total are unchanged', f: function (s, h) { return (/SUM/i.test(h.f('D8'))); }, keep: true }
    ],
      hint: 'Which prices stand on the left side of their cell? Type them again as numbers. Mind the comma in the last one.',
      solution: `C3: 12.5
C5: 6.5
C7: 48`
    },
    {
      id: 'sheet-tickets-4',
      title: 'Ticket 4: The commission that melts away',
      instructions: `<p><i>"The first person gets the right bonus, the last one gets nothing. That can't be right, can it?"</i></p>
<p>The bonus is 3% of the sales. The rate stands in <code>E1</code>.</p>`,
      kind: 'sheet',
      sheet: `Name | Sales | Bonus | Rate | 3%
Ana | 5200 | =B2*E1
Bo | 4800 | =B3*E2
Cem | 6100 | =B4*E3
Dora | 3900 | =B5*E4
Eli | 5600 | =B6*E5
Total | =SUM(B2:B6) | =SUM(C2:C6)
!format B:C #,##0.00`,
      goals: [
      { t: 'Everybody gets 3%', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('C' + r, '=B' + r + '*$E$1'))); } },
      { t: 'If the rate changes, everybody\'s bonus changes', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => /E\$1/i.test(h.f('C' + r)))); } }
    ],
      hint: 'In C3 the formula looks at E2. Hold the row with a dollar sign.',
      solution: `C2: =B2*$E$1
fill C2 to C3:C6`
    },
    {
      id: 'sheet-tickets-5',
      title: 'Ticket 5: The number that never changes',
      instructions: `<p><i>"I corrected the price of the hydrangea, but the sales stay the same."</i></p>
<p>Somewhere, somebody typed numbers over formulas. Find them (there are two) and restore the formulas. Then answer the question.</p>`,
      kind: 'sheet',
      sheet: `Product | Pieces | Price | Discount | Sales
Hydrangea | 18 | 16 | 0% | 270
Lavender | 64 | 6.5 | 0% | =B3*C3*(1-D3)
Climbing rose | 11 | 19 | 10% | =B4*C4*(1-D4)
Geranium | 120 | 3.8 | 0% | =B5*C5*(1-D5)
Tomato plant | 85 | 3.2 | 5% | 272
Box hedge | 9 | 11 | 0% | =B7*C7*(1-D7)
Total | =SUM(B2:B7) | | | =SUM(E2:E7)
!format C #,##0.00
!format D 0%
!format E #,##0.00
!width A 140`,
      goals: [
      { t: 'Every line is a formula again, and right', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.is('E' + r, '=B' + r + '*C' + r + '*(1-D' + r + ')'))); } },
      { t: 'The total is $1,705.50', f: function (s, h) { return (h.near(h.v('E8'), 1705.5)); } }
    ],
      ask: [
      { q: 'How do you find typed-over formulas in a sheet with 2,000 rows?', options: [['Click through every cell', 'You would give up at 200.'], ['Beside the column, ask <code>=ISFORMULA(E2)</code>, fill down, and filter by FALSE', 'Two minutes. Excel\'s Go To Special can also select all constants in a column.'], ['You can\'t find them', 'You can, since a program knows the difference.']], answer: 1 }
    ],
      hint: '270 and 272 in the formula bar instead of a formula.',
      solution: `E2: =B2*C2*(1-D2)
E6: =B6*C6*(1-D6)`
    }
  ],
  quiz: [
    { q: 'A report shows 18 too much. Which mistake do you think of first?', options: ['A wrong format', 'Two digits that changed places, since the difference can be divided by 9', 'A missing row', 'A hidden column'], answer: 1, explain: '2097 − 2079 = 18. An old trick from bookkeeping.' },
    { q: 'Why shouldn\'t you simply type the right total into the cell?', options: ['It would have the wrong colour', 'The cause remains, and the total would never change again', 'Typing isn\'t allowed', 'It would be rounded'], answer: 1, explain: 'Now it is right. Tomorrow it is wrong, and it no longer has a formula.' },
    { q: 'Which of these mistakes shows an error message?', options: ['A range that ends too early', 'A number stored as a text in a sum', 'A total that contains subtotals', 'None of the three'], answer: 3, explain: 'That is why every report needs a check against a second source.' }
  ],
  project:
  {
    id: 'sheet-tickets-p',
    title: 'The full report',
    instructions: `<p>The report of the regional manager for the second quarter, with <b>four</b> mistakes in it. The books say: total sales <b>$42,857</b>, and Mill Lane had <b>$15,430</b>.</p>
<p>Find all four, and write a short note about each in the cells <code>B10:B13</code>.</p>`,
    kind: 'sheet',
    sheet: `Shop | April | May | June | Quarter | Share
Harbour Street | 6671 | 7460 | '5698 | =SUM(B2:D2) | =E2/E$5
Mill Lane | 5242 | 6112 | 4076 | =SUM(B3:C3) | =E3/E$5
Station Road | 2097 | 2557 | 2962 | =SUM(B4:D4) | =E4/E$4
Total | =SUM(B2:B4) | =SUM(C2:C4) | =SUM(D2:D4) | =SUM(E2:E4) | =SUM(F2:F4)
.
Books: total | 42857
Books: April | 13992
.
Mistake 1
Mistake 2
Mistake 3
Mistake 4
!format B2:E8 #,##0
!format F 0.0%
!width A 150
!input B10:B13`,
    goals: [
    { t: 'The sales of June of Harbour Street are a number', f: function (s, h) { return (h.v('D2') === 5698); } },
    { t: 'The quarter of Mill Lane is $15,430', f: function (s, h) { return (h.is('E3', 15430)); } },
    { t: 'The shares are right and add up to 100%', f: function (s, h) { return ([2, 3, 4].every((r) => h.is('F' + r, '=E' + r + '/SUM($E$2:$E$4)')) && h.near(h.v('F5'), 1)); } },
    { t: 'April agrees with the books: $13,992', f: function (s, h) { return (h.v('B4') === 2079 && h.near(h.v('B5'), 13992) && h.near(h.v('E5'), 42857)); } },
    { t: 'A note about each of the four mistakes', f: function (s, h) { return ([10, 11, 12, 13].every((r) => String(h.v('B' + r) || '').length > 11)); } }
  ],
    hint: 'One is a text, one a range, one a dollar sign, and one a mix-up of digits in the input. A difference that can be divided by 9 often means that two digits changed places.',
    solution: `D2: 5698
E3: =SUM(B3:D3)
F4: =E4/E$5
B4: 2079
B10: June of Harbour Street was a text
B11: Quarter of Mill Lane left out June
B12: Share of Station Road divided by itself
B13: April of Station Road was 2097 instead of 2079`
  }
});
