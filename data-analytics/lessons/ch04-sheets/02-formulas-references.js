window.LESSONS.push({
  id: 'formulas-references',
  title: 'Formulas and references',
  summary: 'Relative, absolute and mixed references, and filling down.',
  sections: [
    {
      heading: 'A formula is a way, not a place',
      html: `
<p>In <code>D2</code> stands <code>=B2*C2</code>. You read "B2 times C2". The sheet understands: "<b>the cell two to the left</b> times <b>the cell one to the left</b>".</p>
<p>That is why you can copy it down. In <code>D3</code> it becomes <code>=B3*C3</code>, in <code>D4</code> <code>=B4*C4</code>. You write a formula once and use it a thousand times. References like these are called <b>relative</b>.</p>
<p>This goes wrong as soon as a cell must <b>not</b> move along. The tax rate stands in <code>F1</code>, only there. If you copy <code>=D2*F1</code> down, the next row takes <code>F2</code>, and that one is empty.</p>
`
    },
    {
      heading: 'The dollar sign holds on',
      html: `
<p>A <code>$</code> keeps the part behind it in place:</p>
<div class="tbl"><table><tr><th>You write</th><th>When copied down</th><th>When copied to the right</th></tr><tr><td><code>F1</code></td><td>F2, F3, ...</td><td>G1, H1, ...</td></tr><tr><td><code>$F$1</code></td><td>stays</td><td>stays</td></tr><tr><td><code>F$1</code></td><td>stays</td><td>G1, H1, ...</td></tr><tr><td><code>$F1</code></td><td>F2, F3, ...</td><td>stays</td></tr></table></div>
<p>Before you press Enter, ask for every reference: <b>may it move along?</b> Press <b>F4</b> to go through the four forms (on a Mac also Cmd + T).</p>
<p>A <b>mixed</b> reference is what makes a whole table out of one formula: <code>=$A3*B$2</code> takes the row from column A and the column from row 2.</p>
`
    },
    {
      heading: 'Give important cells a name',
      html: `
<p>Instead of <code>$F$1</code> you can call the cell <code>TaxRate</code> and write <code>=D2*TaxRate</code>. A name never moves, and the formula explains itself.</p>
<p>And never type a number like 0.2 <b>into</b> a formula. Nobody finds it there. If the rate changes, somebody has to go through 40 formulas, and misses one. A number that somebody may want to change gets a cell of its own.</p>
`,
      tip: 'Click on a cell in the last row of a filled column and look at its formula. If the last one is right, those in between are usually right too.'
    }
  ],
  exercises: [
    {
      id: 'formulas-references-1',
      title: 'Prices with tax',
      instructions: `<p>The prices are without tax. The rate stands in <code>F1</code>.</p>
<ol><li>In <code>C2</code>, work out the tax: price times rate. Write it so that you can fill it down.</li><li>In <code>D2</code>, add price and tax.</li><li>Fill both down to row 7.</li></ol>`,
      kind: 'sheet',
      sheet: `Product | Price | Tax | With tax | Tax rate | 0.2
Monstera | 24
Snake plant | 18
Peace lily | 15
Boston fern | 12.5
Rubber plant | 22
Pothos | 9.5
!format B:D #,##0.00
!format F1 0%
!width A 130
!input C2:D7
!input F1`,
      goals: [
      { t: 'The tax in <code>C2:C7</code>', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.is('C' + r, '=B' + r + '*$F$1'))); } },
      { t: 'The price with tax in <code>D2:D7</code>', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.is('D' + r, '=B' + r + '*(1+$F$1)'))); } },
      { t: 'The rate isn\'t typed into a formula', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => !h.hard('C' + r) && /F\$1/i.test(h.f('C' + r)))); } }
    ],
      ask: [
      { q: 'The rate rises to 21%. What do you have to do?', options: [['Start again', 'That is what the cell is for.'], ['Change all formulas', 'Only if the number were typed into them.'], ['Change <code>F1</code>', 'Every formula looks there. Try it.']], answer: 2 }
    ],
      hint: '<code>=B2*$F$1</code> in C2 and <code>=B2+C2</code> in D2.',
      solution: `C2: =B2*$F$1
D2: =B2+C2
fill C2:D2 to C3:D7`
    },
    {
      id: 'formulas-references-2',
      title: 'One formula for the whole table',
      instructions: `<p>Omar gives discounts for large orders. Work out the price per piece for every product and every discount, with <b>one single formula</b> in <code>B3</code> that you fill to <code>E7</code>.</p>
<p>The product price stands in column A, the discount in row 2.</p>`,
      kind: 'sheet',
      sheet: `Price | Discount
. | 5% | 10% | 15% | 20%
24
18
12.5
9.5
4
!format A3:E7 #,##0.00
!input B3:E7`,
      goals: [
      { t: '<code>B3</code> works out price times (1 − discount)', f: function (s, h) { return (h.is('B3', 24 * 0.95)); } },
      { t: 'All 20 cells are right', f: function (s, h) { return (h.all('B3:E7', (v, r, c) => typeof v === 'number' && Math.abs(v - h.v('A' + r) * (1 - h.v(c + '2'))) < 0.001)); } },
      { t: 'It is the same formula everywhere, with mixed references', f: function (s, h) { return (/\$A3/i.test(h.f('B3')) && /B\$2/i.test(h.f('B3')) && /\$A7/i.test(h.f('E7')) && /E\$2/i.test(h.f('E7'))); } }
    ],
      hint: 'The price must always come from column A: <code>$A3</code>. The discount must always come from row 2: <code>B$2</code>.<br><code>=$A3*(1-B$2)</code>',
      solution: `B3: =$A3*(1-B$2)
fill B3 to B3:E7`
    },
    {
      id: 'formulas-references-3',
      title: 'Which reference fits?',
      instructions: `<p>You write a formula in row 2 and copy it. How must the reference look?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Relative (B2)', 'Absolute ($H$1)', 'Row held (B$1)', 'Column held ($A2)'],
      items: [
      { text: 'The quantity in the same row, copied down', bucket: 'Relative (B2)', why: 'Each row has its own quantity.' },
      { text: 'The rate of tax in H1, copied down and to the right', bucket: 'Absolute ($H$1)', why: 'There is only one rate.' },
      { text: 'The month in the header, copied down and to the right', bucket: 'Row held (B$1)', why: 'Another month in each column, but always from row 1.' },
      { text: 'The name of the shop in column A, copied to the right', bucket: 'Column held ($A2)', why: 'Another shop in each row, but always from column A.' },
      { text: 'The total by which every share is divided, copied down', bucket: 'Absolute ($H$1)', why: 'The classic: without the dollar signs you get #DIV/0!.' }
    ]
    }
  ],
  quiz: [
    { q: '<code>D2</code> contains <code>=B2*$F$1</code>. What stands in <code>D5</code> after filling down?', options: ['<code>=B2*$F$1</code>', '<code>=B5*$F$1</code>', '<code>=B5*$F$4</code>', '<code>=E2*$F$1</code>'], answer: 1, explain: 'B2 moves along by three rows. $F$1 stays.' },
    { q: 'What does <code>$A3</code> hold in place?', options: ['The row', 'The column', 'Both', 'Nothing'], answer: 1, explain: 'The dollar sign holds what stands behind it, here the A.' },
    { q: 'Why shouldn\'t a tax rate stand inside a formula?', options: ['Formulas with numbers are slower', 'Numbers are not allowed in formulas', 'Nobody sees it, and a change must be made in many places', 'It would be rounded'], answer: 2, explain: 'A number that may change gets its own cell, with a name beside it.' }
  ],
  project:
  {
    id: 'formulas-references-p',
    title: 'What a plant shelf earns',
    instructions: `<p>Milo wants to know what each product earns, in dollars and in percent, and what its share of the whole shelf is.</p>
<ol><li><code>E</code>: sales = pieces × price.</li><li><code>F</code>: profit = pieces × (price − cost).</li><li><code>G</code>: profit in percent of the sales.</li><li>Row 9: the totals of E and F, and the percentage of the whole shelf in <code>G9</code>.</li><li><code>H</code>: the share of each product in the total profit.</li></ol>`,
    kind: 'sheet',
    sheet: `Product | Pieces | Price | Cost | Sales | Profit | Margin | Share of profit
Mini cactus | 46 | 4.5 | 1.2
Pothos | 21 | 9.5 | 3.4
Boston fern | 17 | 12.5 | 5.2
Snake plant | 14 | 18 | 7.8
Calathea | 12 | 19.5 | 10.1
Monstera | 9 | 24 | 11.5
Olive tree | 3 | 48 | 27
Total
!format C:D #,##0.00
!format E:F $#,##0.00
!format G:H 0.0%
!width A 130
!input E2:H9`,
    goals: [
    { t: 'Sales and profit of each product', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8].every((r) => h.is('E' + r, '=B' + r + '*C' + r) && h.is('F' + r, '=B' + r + '*(C' + r + '-D' + r + ')'))); } },
    { t: 'The margin of each product', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8].every((r) => h.is('G' + r, '=F' + r + '/E' + r))); } },
    { t: 'The totals in row 9', f: function (s, h) { return (h.is('E9', '=SUM(E2:E8)') && h.is('F9', '=SUM(F2:F8)')); } },
    { t: 'The margin of the whole shelf, from the totals', f: function (s, h) { return (h.is('G9', '=SUM(F2:F8)/SUM(E2:E8)')); } },
    { t: 'The shares of the profit add up to 100%', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8].every((r) => h.is('H' + r, '=F' + r + '/SUM($F$2:$F$8)'))); } }
  ],
    ask: [
    { q: 'Which product brings in the largest share of the profit?', options: [['Mini cactus', 'The cheapest plant on the shelf, with the highest margin and the most pieces.'], ['Monstera', 'Third place at best. Compare column H.'], ['Olive tree, since it is the most expensive', 'Only three of them were sold.']], answer: 0 }
  ],
    hint: 'The margin of the shelf is not the average of the margins. Divide the total profit by the total sales.',
    solution: `E2: =B2*C2
F2: =B2*(C2-D2)
G2: =F2/E2
H2: =F2/F$9
fill E2:H2 to E3:H8
E9: =SUM(E2:E8)
F9: =SUM(F2:F8)
G9: =F9/E9`
  }
});
