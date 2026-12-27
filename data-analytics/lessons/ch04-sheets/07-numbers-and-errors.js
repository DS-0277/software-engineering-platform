window.LESSONS.push({
  id: 'numbers-and-errors',
  title: 'Numbers, formats and errors',
  summary: 'What is stored and what is shown, rounding, and what each # error wants to tell you.',
  sections: [
    {
      heading: 'What you see isn\'t what is stored',
      html: `
<p>A <b>format</b> changes the look, never the value. If <code>B2</code> contains 0.4567 and shows <code>46%</code>, the sheet calculates with 0.4567.</p>
<p>This leads to small riddles:</p>
<div class="tbl"><table><tr><th>Stored</th><th>Shown without decimals</th></tr><tr><td>10.4</td><td>10</td></tr><tr><td>10.4</td><td>10</td></tr><tr><td>Sum: 20.8</td><td>21</td></tr></table></div>
<p>"10 and 10 is 21?" somebody will ask. You have two honest ways: show a decimal place, or write "differences are due to rounding" below the table.</p>
<p>If you really want to change the value, use <code>ROUND(B2, 2)</code>. Do it at the <b>end</b> of a calculation. If you round in between, the small mistakes add up.</p>
`
    },
    {
      heading: 'Every error wants to tell you something',
      html: `
<div class="tbl"><table><tr><th>Error</th><th>Means</th><th>Look at</th></tr><tr><td><code>#DIV/0!</code></td><td>divided by zero or by an empty cell</td><td>the cell below the line. A missing <code>$</code>?</td></tr><tr><td><code>#VALUE!</code></td><td>calculated with a text</td><td>is there a space or "n/a" in a cell?</td></tr><tr><td><code>#N/A</code></td><td>looked for and not found</td><td>spelling, spaces, number or text</td></tr><tr><td><code>#REF!</code></td><td>the cell doesn't exist any more</td><td>somebody deleted a row or a column</td></tr><tr><td><code>#NAME?</code></td><td>unknown word</td><td>function misspelled, or quotation marks forgotten</td></tr><tr><td><code>#SPILL!</code></td><td>no room for the results</td><td>what stands in the way?</td></tr><tr><td><code>####</code></td><td>no error at all</td><td>the column is too narrow</td></tr></table></div>
<p>One error travels: a <code>#N/A</code> in one row turns the total into <code>#N/A</code> as well. So look for the <b>first</b> one.</p>
`
    },
    {
      heading: 'Don\'t sweep it under the carpet',
      html: `
<p><code>=IFERROR(formula, 0)</code> makes every error disappear. It looks tidy, and it is dangerous. A product that wasn't found now has the price 0, the total is too low, and nobody will ever know.</p>
<p>Better:</p>
<ul><li>Repair the reason.</li><li>If a gap is normal, catch only this one: <code>=IFNA(..., "no price")</code> or <code>=IF(B2=0, "", A2/B2)</code>.</li><li>Show something that stands out, not a 0. A 0 looks like a result.</li></ul>
`,
      tip: 'Errors are friendly: they shout. The dangerous mistakes are quiet ones, such as a number stored as text, a range that ends too early, or a 0 where "unknown" would be right.'
    }
  ],
  exercises: [
    {
      id: 'numbers-and-errors-1',
      title: 'Bring the report back to life',
      instructions: `<p>Three things in this small report are broken. Repair the reasons, don't cover them.</p>
<ol><li><code>D2:D6</code>: price times pieces. One cell contains a text instead of a number. Correct the <b>input</b>.</li><li><code>E2:E6</code>: the share of the total. The reference moves along when it shouldn't.</li><li><code>D8</code>: the average per piece. It divides by the wrong cell.</li></ol>`,
      kind: 'sheet',
      sheet: `Product | Pieces | Price | Sales | Share
Monstera | 9 | 24 | =B2*C2 | =D2/D7
Pothos | 21 | '9.50 $ | =B3*C3 | =D3/D8
Calathea | 12 | 19.5 | =B4*C4 | =D4/D9
Olive tree | 3 | 48 | =B5*C5 | =D5/D10
Mini cactus | 46 | 4.5 | =B6*C6 | =D6/D11
Total | =SUM(B2:B6) | | =SUM(D2:D6)
Average per piece | | | =D7/C7
!format C:D #,##0.00
!format E 0.0%
!width A 150`,
      goals: [
      { t: 'The price of the Pothos is the number 9.50', f: function (s, h) { return (h.v('C3') === 9.5); } },
      { t: 'All shares are right and add up to 100%', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('E' + r, '=D' + r + '/SUM($D$2:$D$6)'))); } },
      { t: 'The average per piece', f: function (s, h) { return (h.is('D8', '=SUM(D2:D6)/SUM(B2:B6)')); } },
      { t: 'There is no error left, and no IFERROR', f: function (s, h) { return (h.clean() && !h.vals('A1:E8').some((v, i) => false) && ![2, 3, 4, 5, 6].some((r) => /IFERROR/i.test(h.f('E' + r) + h.f('D' + r)))); } }
    ],
      hint: 'Start with C3. Many errors disappear by themselves, since they all come from there.',
      solution: `C3: 9.5
E2: =D2/D$7
fill E2 to E3:E6
D8: =D7/B7`
    },
    {
      id: 'numbers-and-errors-2',
      title: 'Zero or nothing?',
      instructions: `<p>A list looks up the cost of each product. Three new products have no cost yet, and the formula shows <code>#N/A</code>. Tess needs the total profit today. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'IFERROR(..., 0), so that the total appears.', why: 'With a cost of 0 the three products look like pure profit. The total is too high, and nobody sees it.' },
      { text: 'Show "no cost" for the three, calculate the profit of the others, and write above it: "without 3 new products, sales $214".', why: 'The number is right for what it covers, and it says what is missing.' },
      { text: 'Leave the errors and send the sheet.', why: 'Then Tess has no total at all.' },
      { text: 'Guess the cost and don\'t mention it.', why: 'A guess can be fine, if it is marked as one.' }
    ],
      answer: 1,
      explain: 'A gap that everybody can see is no problem. A gap that looks like a number is one.'
    },
    {
      id: 'numbers-and-errors-3',
      title: 'What is behind it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Text instead of a number', 'Something deleted', 'Spelling', 'Reference moved'],
      items: [
      { text: '=B2*C2 shows #VALUE!', bucket: 'Text instead of a number', why: 'Somewhere there is a letter, a space or "n/a".' },
      { text: '=SUM(C2:C40) shows 0, although there are numbers', bucket: 'Text instead of a number', why: 'Quiet: <code>SUM</code> skips texts.' },
      { text: '#REF!', bucket: 'Something deleted', why: 'The formula has lost a cell.' },
      { text: '#NAME?', bucket: 'Spelling', why: '<code>=SUMM(...)</code>, or a text without quotation marks.' },
      { text: 'COUNTIF(B:B, "Mil Lane") gives 0', bucket: 'Spelling', why: 'Quiet again: a condition that never fits is no error for the program.' },
      { text: '#DIV/0! in all rows except the first', bucket: 'Reference moved', why: 'The total was not held with a dollar sign.' }
    ]
    }
  ],
  quiz: [
    { q: 'A cell shows 46%, and the formula bar says 0.4567. What does the sheet calculate with?', options: ['46', '0.46', '0.4567', '45.67'], answer: 2, explain: 'The format is only the look.' },
    { q: 'What does <code>#REF!</code> mean?', options: ['The reference is written in small letters', 'The cell is empty', 'The formula points to a cell that was deleted', 'The number is too large'], answer: 2, explain: 'Undo helps right away. Later, somebody has to know what stood there.' },
    { q: 'Why is <code>=IFERROR(x, 0)</code> dangerous in a report?', options: ['It is slow', 'It turns "not known" into 0, and the total looks fine although it is wrong', 'It only works in new versions', 'It deletes the formula'], answer: 1, explain: 'Errors that shout are better than wrong numbers that are silent.' }
  ],
  project:
  {
    id: 'numbers-and-errors-p',
    title: 'Rounding without a quarrel',
    instructions: `<p>Three shops share the cost of a truck: $1,000, by their sales. Tess wants whole cents, and the parts must add up to exactly $1,000.00.</p>
<ol><li><code>C2:C4</code>: the exact share: cost × sales ÷ total sales.</li><li><code>D2:D4</code>: rounded to two decimals with <code>ROUND</code>.</li><li><code>D5</code>: the sum of the rounded shares.</li><li><code>E2:E4</code>: the shares that will really be paid. The first two are the rounded ones, and the <b>last</b> one gets the rest: cost − the first two.</li></ol>`,
    kind: 'sheet',
    sheet: `Shop | Sales | Exact share | Rounded | Paid | | Cost | 1000
Harbour Street | 34442
Mill Lane | 26018
Station Road | 13436
Total | =SUM(B2:B4)
!format B #,##0
!format C 0.000000
!format D:E 0.00
!format H1 #,##0.00
!width A 140
!width C 120
!input C2:E5`,
    goals: [
    { t: 'The exact shares', f: function (s, h) { return ([2, 3, 4].every((r) => h.is('C' + r, '=$H$1*B' + r + '/$B$5', { within: 1e-6 }))); } },
    { t: 'The rounded shares with ROUND', f: function (s, h) { return ([2, 3, 4].every((r) => h.is('D' + r, '=ROUND($H$1*B' + r + '/$B$5,2)', { within: 1e-6 }) && h.uses('D' + r, 'ROUND'))); } },
    { t: 'The sum of the rounded shares', f: function (s, h) { return (h.is('D5', '=SUM(D2:D4)', { within: 1e-6 })); } },
    { t: 'The paid shares add up to exactly the cost', f: function (s, h) { return (h.is('E2', '=D2') && h.is('E3', '=D3') && h.near(h.v('E2') + h.v('E3') + h.v('E4'), 1000, 1e-9) && h.f('E4')[0] === '='); } }
  ],
    hint: '<code>E4</code> is <code>=$H$1-E2-E3</code>. This way nothing is ever left over, even with other numbers in H1.',
    solution: `C2: =$H$1*B2/$B$5
D2: =ROUND(C2,2)
fill C2:D2 to C3:D4
D5: =SUM(D2:D4)
E2: =D2
E3: =D3
E4: =$H$1-E2-E3`
  }
});
