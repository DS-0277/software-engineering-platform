window.LESSONS.push({
  id: 'disguised-values',
  title: 'Numbers and dates in disguise',
  summary: 'Text that looks like numbers, day-month mix-ups, currencies and units.',
  sections: [
    {
      heading: 'Numbers that are texts',
      html: `
<p>A cell that looks like a number and stands on the left side is a text. <code>SUM</code> skips it without a word. The usual suspects:</p>
<div class="tbl"><table><tr><th>In the cell</th><th>Repair</th></tr><tr><td><code>1,250.00 $</code></td><td><code>SUBSTITUTE</code> the sign, then <code>VALUE</code></td></tr><tr><td><code>1.250,00</code> (European)</td><td><code>NUMBERVALUE(A2, ",", ".")</code></td></tr><tr><td><code>12 pcs</code></td><td><code>TEXTBEFORE(A2, " ")</code>, then <code>VALUE</code></td></tr><tr><td><code>(45.00)</code></td><td>brackets mean minus in bookkeeping</td></tr><tr><td><code>O.5</code></td><td>a letter O. It happens more often than you think</td></tr></table></div>
<p>Check: <code>=COUNT(A2:A99)</code> counts only real numbers, <code>=COUNTA(A2:A99)</code> everything. If they differ, there are texts among them.</p>
`
    },
    {
      heading: 'Which date is 03/04/2026?',
      html: `
<p>In the United States it is 4 March, in most of the world 3 April. The file doesn't tell you. And here comes the nasty part: programs read what they can. <code>13/04/2026</code> can't be a month 13, so it stays a text. But <code>03/04/2026</code> is quietly read in the wrong way. The result is a column of <b>half right dates and half texts</b>, and the right-looking ones are wrong.</p>
<p>How to find out:</p>
<ul><li>Is there a first part over 12? Then it is the day.</li><li>Do all dates pile up on the first 12 days of the month? Then day and month were swapped.</li><li>Does it fit the neighbours? Order numbers rise with time.</li></ul>
<p>In your own files, always write <code>2026-04-03</code>. Year, month, day: nobody can read that wrong, and it sorts correctly even as a text.</p>
`
    },
    {
      heading: 'Units and currencies',
      html: `
<p>A column "weight" with values from 0.2 to 5,000 probably contains kilograms <b>and</b> grams. A column "price" can contain euros and dollars. No function finds this. The profile does: look for <b>two clumps</b> of values that are a factor of 1,000, 100 or 2.54 apart.</p>
<p>Put the unit into the name of the column (<code>weight_kg</code>), and convert everything into one unit. For currencies you also need the rate of <b>that day</b>, not the one of today.</p>
`,
      tip: 'Look at the smallest and the largest value of each number column and say the unit aloud. "The heaviest parcel weighs 5,000 kilograms" can\'t be missed.'
    }
  ],
  exercises: [
    {
      id: 'disguised-values-1',
      title: 'Turn it all into numbers',
      instructions: `<p>Seven amounts from seven suppliers. Column C should contain the amount in dollars as a <b>real number</b>. Each row needs its own formula. The last row is in euros: multiply by the rate in <code>F1</code>.</p>
<p>Then <code>C10</code>: the sum of the seven.</p>`,
      kind: 'sheet',
      sheet: `Supplier | Amount as text | Dollars | | Rate euro | 1.1
Fernhill | '$1,250.00
Greenway | '980.50 USD
Kiln & Co | '(45.00)
Lindqvist | '2.310,75
Rosewood | '640,00
Jonas Pots | '12 x 14.50
Töpferei Grün | '€300.00
.
Sum
!format C #,##0.00
!format F1 0.00
!width A 130
!width B 150
!width C 110
!input C2:C8
!input C10`,
      goals: [
      { t: 'The amounts of the first three', f: function (s, h) { return (h.is('C2', 1250) && h.is('C3', 980.5) && h.is('C4', -45)); } },
      { t: 'The two with a comma for decimals', f: function (s, h) { return (h.is('C5', 2310.75) && h.is('C6', 640)); } },
      { t: '12 × 14.50, and the euros in dollars', f: function (s, h) { return (h.is('C7', 174) && h.is('C8', '=300*$F$1')); } },
      { t: 'The sum', f: function (s, h) { return (h.is('C10', '=SUM(C2:C8)')); } }
    ],
      hint: '<code>VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))</code>, <code>VALUE(TEXTBEFORE(B3," "))</code>, <code>-VALUE(SUBSTITUTE(SUBSTITUTE(B4,"(",""),")",""))</code><br><code>NUMBERVALUE(B5, ",", ".")</code> reads the European way. For row 7: <code>VALUE(TEXTBEFORE(B7," x "))*VALUE(TEXTAFTER(B7," x "))</code>.',
      solution: `C2: =VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))
C3: =VALUE(TEXTBEFORE(B3," "))
C4: =-VALUE(SUBSTITUTE(SUBSTITUTE(B4,"(",""),")",""))
C5: =NUMBERVALUE(B5,",",".")
C6: =NUMBERVALUE(B6,",",".")
C7: =VALUE(TEXTBEFORE(B7," x "))*VALUE(TEXTAFTER(B7," x "))
C8: =VALUE(SUBSTITUTE(B8,"€",""))*F1
C10: =SUM(C2:C8)`
    },
    {
      id: 'disguised-values-2',
      title: 'Two hills',
      instructions: `<p>A chart of the weights of 1,200 parcels shows two hills: one between 0.3 and 12, the other between 300 and 11,000. The column is called "weight". What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Report that parcels have become heavier.', why: 'Only on paper.' },
      { text: 'Remove the second hill, since 11,000 kg is impossible.', why: 'Then a third of the parcels is gone.' },
      { text: 'Assume grams in the second hill, check it with three parcels whose content is known, and divide by 1,000.', why: 'The two hills have the same shape, a factor of 1,000 apart. And you check before you convert.' },
      { text: 'Use the average of both.', why: 'An average of kilograms and grams isn\'t anything.' }
    ],
      answer: 2,
      explain: 'Often a date separates the two: since the new scales arrived, the weights are stored in grams.'
    }
  ],
  quiz: [
    { q: '<code>COUNTA</code> gives 200 for a column and <code>COUNT</code> gives 188. What does that mean?', options: ['12 cells are empty', '12 cells contain text instead of a number', '12 numbers are negative', '12 rows are hidden'], answer: 1, explain: '<code>COUNT</code> only counts numbers. The 12 are missing in every sum.' },
    { q: 'In a column of dates, all of them lie between the 1st and the 12th of a month, and a few are texts. What happened?', options: ['The company only delivers at the beginning of the month', 'Day and month were swapped, and those with a day over 12 couldn\'t be read', 'Half of the data is missing', 'The year is wrong'], answer: 1, explain: '05/12 became 5 December. 13/06 has no month 13, so it stayed a text.' },
    { q: 'Which way of writing a date can\'t be misunderstood?', options: ['03/04/2026', '3.4.26', '2026-04-03', '04032026'], answer: 2, explain: 'Year, month, day. It even sorts correctly as a text.' }
  ],
  project:
  {
    id: 'disguised-values-p',
    title: 'Repair the dates',
    instructions: `<p>Three files, three ways to write a date, all as text. Column C should contain <b>real dates</b>.</p>
<ul><li>Rows 2 to 5, supplier A: day.month.year, such as <code>13.06.2026</code></li><li>Rows 6 to 9, supplier B: month/day/year, such as <code>06/13/2026</code></li><li>Rows 10 to 12, supplier C: text such as <code>2026-06-13T08:30</code></li></ul>
<ol><li><code>C</code>: the date with <code>DATE(year, month, day)</code>. The parts come from <code>LEFT</code>, <code>MID</code> and <code>RIGHT</code>.</li><li><code>D</code>: the month of the date.</li><li><code>G2</code>: how many deliveries came in June. <code>G3</code>: the first and <code>G4</code> the last date.</li></ol>`,
    kind: 'sheet',
    sheet: `Supplier | Date as text | Date | Month | | Question | Answer
A | '13.06.2026 | | | | In June
A | '02.07.2026 | | | | First date
A | '29.05.2026 | | | | Last date
A | '06.06.2026
B | '06/13/2026
B | '07/02/2026
B | '05/12/2026
B | '06/03/2026
C | '2026-06-13T08:30
C | '2026-06-30T16:05
C | '2026-05-04T09:10
!format C d mmm yyyy
!format G3:G4 d mmm yyyy
!width B 160
!width C 120
!width G 110
!input C2:D12
!input G2:G4`,
    goals: [
    { t: 'All eleven are real dates, and the right ones', f: function (s, h) { return (['2026-06-13', '2026-07-02', '2026-05-29', '2026-06-06', '2026-06-13', '2026-07-02', '2026-05-12', '2026-06-03', '2026-06-13', '2026-06-30', '2026-05-04'].every((d, i) => { const q = d.split('-'); return h.is('C' + (i + 2), '=DATE(' + q[0] + ',' + +q[1] + ',' + +q[2] + ')'); })); } },
    { t: 'The months', f: function (s, h) { return (h.all('D2:D12', (v, r) => h.is('D' + r, '=MONTH(C' + r + ')'))); } },
    { t: 'The answers on the right', f: function (s, h) { return (h.is('G2', 6) && h.is('G3', '=DATE(2026,5,4)') && h.is('G4', '=DATE(2026,7,2)')); } }
  ],
    hint: 'Supplier A: <code>=DATE(RIGHT(B2,4), MID(B2,4,2), LEFT(B2,2))</code>. Supplier B: month and day change places. Supplier C: <code>=DATE(LEFT(B10,4), MID(B10,6,2), MID(B10,9,2))</code>.',
    solution: `C2: =DATE(RIGHT(B2,4),MID(B2,4,2),LEFT(B2,2))
fill C2 to C3:C5
C6: =DATE(RIGHT(B6,4),LEFT(B6,2),MID(B6,4,2))
fill C6 to C7:C9
C10: =DATE(LEFT(B10,4),MID(B10,6,2),MID(B10,9,2))
fill C10 to C11:C12
D2: =MONTH(C2)
fill D2 to D3:D12
G2: =COUNTIF(D2:D12,6)
G3: =MIN(C2:C12)
G4: =MAX(C2:C12)`
  }
});
