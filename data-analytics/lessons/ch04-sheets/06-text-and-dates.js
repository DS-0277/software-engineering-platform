window.LESSONS.push({
  id: 'text-and-dates',
  title: 'Text and dates',
  summary: 'Splitting, joining, month ends and working days.',
  sections: [
    {
      heading: 'Tools for text',
      html: `
<p>Data often stands together that should be apart, or the other way round.</p>
<div class="tbl"><table><tr><th>Function</th><th>Does</th><th>Example</th></tr><tr><td><code>TRIM(A2)</code></td><td>removes extra spaces</td><td><code>" Mill  Lane "</code> becomes <code>Mill Lane</code></td></tr><tr><td><code>TEXTBEFORE(A2, ",")</code></td><td>everything before the sign</td><td><code>Lavender</code> from <code>Lavender, 4</code></td></tr><tr><td><code>TEXTAFTER(A2, ", ")</code></td><td>everything after it</td><td><code>4</code></td></tr><tr><td><code>LEFT(A2, 2)</code>, <code>RIGHT</code>, <code>MID</code></td><td>a fixed number of letters</td><td><code>ML</code> from <code>ML-0412</code></td></tr><tr><td><code>PROPER</code>, <code>UPPER</code>, <code>LOWER</code></td><td>capital letters</td><td><code>Mill Lane</code> from <code>MILL LANE</code></td></tr><tr><td><code>SUBSTITUTE(A2, "-", "")</code></td><td>replaces signs</td><td><code>ML0412</code></td></tr><tr><td><code>A2 &amp; " " &amp; B2</code></td><td>joins</td><td><code>Ruth Banks</code></td></tr><tr><td><code>TEXTJOIN(", ", TRUE, A2:A9)</code></td><td>joins a whole range</td><td><code>fern, pot, soil</code></td></tr><tr><td><code>VALUE(A2)</code></td><td>makes a number of a text</td><td><code>4</code> that you can calculate with</td></tr></table></div>
<p><code>TEXTAFTER</code> gives you a <b>text</b>, even if it looks like a number. Put <code>VALUE(...)</code> around it, or your sum stays 0.</p>
`
    },
    {
      heading: 'A date is a number',
      html: `
<p>Inside, a date is the number of days since the beginning of 1900. 30 June 2026 is 46203. You only see a date because the cell is formatted that way. This has a pleasant effect: you can calculate with it.</p>
<div class="tbl"><table><tr><th>Question</th><th>Formula</th></tr><tr><td>Days between two dates</td><td><code>=D2-C2</code></td></tr><tr><td>Two weeks later</td><td><code>=C2+14</code></td></tr><tr><td>Year, month, day</td><td><code>YEAR(C2)</code>, <code>MONTH(C2)</code>, <code>DAY(C2)</code></td></tr><tr><td>First day of the month</td><td><code>=EOMONTH(C2,-1)+1</code></td></tr><tr><td>Last day of the month</td><td><code>=EOMONTH(C2,0)</code></td></tr><tr><td>Weekday, Monday = 1</td><td><code>=WEEKDAY(C2,2)</code></td></tr><tr><td>Working days from C2 to D2</td><td><code>=NETWORKDAYS(C2,D2)</code></td></tr><tr><td>Date after 5 working days</td><td><code>=WORKDAY(C2,5)</code></td></tr></table></div>
<p><code>MONTH</code> alone is a trap: May 2025 and May 2026 both give 5. For reports, use the <b>first day of the month</b>. It keeps the year, and it sorts correctly.</p>
`
    },
    {
      heading: 'Is it a date at all?',
      html: `
<p>Some dates are only texts that look like dates. The quick test: real dates stand on the <b>right</b> side of the cell, texts on the left. Or ask with <code>=ISNUMBER(C2)</code>. If it is FALSE, you can't calculate with it, and sorting puts "10 June" before "2 June".</p>
<p>You will meet the harder cases, day and month mixed up, in Chapter 6.</p>
<div class="home-box"><b>In the real tool</b><p><code>TEXTBEFORE</code>, <code>TEXTAFTER</code> and <code>TEXTSPLIT</code> need Excel 2024 or Microsoft 365. In older versions you combine <code>LEFT</code> with <code>FIND</code>, or use <b>Data, Text to Columns</b>. Google Sheets has <code>SPLIT</code> and <code>REGEXEXTRACT</code> instead.</p></div>
`,
      tip: 'Format months as <code>mmm yyyy</code>, but keep the real date in the cell. If you turn it into a text, April comes before January.'
    }
  ],
  exercises: [
    {
      id: 'text-and-dates-1',
      title: 'Tidy the order list',
      instructions: `<p>The old till at Station Road writes everything into one cell: number, product and pieces, separated by semicolons.</p>
<ol><li><code>B</code>: the order number, <code>C</code>: the product (without spaces at the ends, in the form "Olive Tree"), <code>D</code>: the pieces as a <b>number</b>.</li><li><code>E</code>: the first day of the month of the date in column F.</li><li>Fill everything down to row 7.</li></ol>`,
      kind: 'sheet',
      sheet: `Till | Order | Product | Pieces | Month | Date
SR-2201; olive tree ;1 | | | | | 2026-05-29
SR-2202;LAVENDER;6 | | | | | 2026-05-30
SR-2203; clay pot small;3 | | | | | 2026-05-30
SR-2204;Box Hedge ;12 | | | | | 2026-06-01
SR-2205;tomato  plant;8 | | | | | 2026-06-02
SR-2206; Plant Food;2 | | | | | 2026-06-02
!format E mmm yyyy
!format F d mmm yyyy
!width A 200
!width C 140
!width F 120
!input B2:E7`,
      goals: [
      { t: 'The order numbers', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.v('B' + r) === 'SR-220' + (r - 1) && h.f('B' + r)[0] === '=')); } },
      { t: 'Clean names of the products', f: function (s, h) { return (['Olive Tree', 'Lavender', 'Clay Pot Small', 'Box Hedge', 'Tomato Plant', 'Plant Food'].every((t, i) => h.v('C' + (i + 2)) === t && h.f('C' + (i + 2))[0] === '=')); } },
      { t: 'The pieces are numbers', f: function (s, h) { return ([1, 6, 3, 12, 8, 2].every((n, i) => h.v('D' + (i + 2)) === n && h.f('D' + (i + 2))[0] === '=')); } },
      { t: 'The first day of the month', f: function (s, h) { return ([2, 3, 4, 5, 6, 7].every((r) => h.is('E' + r, '=EOMONTH(F' + r + ',-1)+1'))); } }
    ],
      hint: 'The middle part: <code>TEXTBEFORE(TEXTAFTER(A2,";"),";")</code>. The last part: <code>TEXTAFTER(A2,";",2)</code>, where 2 means "after the second one".<br><code>=PROPER(TRIM(TEXTBEFORE(TEXTAFTER(A2,";"),";")))</code>',
      solution: `B2: =TEXTBEFORE(A2,";")
C2: =PROPER(TRIM(TEXTBEFORE(TEXTAFTER(A2,";"),";")))
D2: =VALUE(TEXTAFTER(A2,";",2))
E2: =EOMONTH(F2,-1)+1
fill B2:E2 to B3:E7`
    },
    {
      id: 'text-and-dates-2',
      title: 'The sorted months',
      instructions: `<p>A chart shows the months in this order: April, August, December, February, January, ... What is wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The months are texts and are sorted by the alphabet.', why: 'With real dates behind the names, January comes first.' },
      { text: 'The data is from different years.', why: 'Then the names would appear twice.' },
      { text: 'Somebody sorted by sales.', why: 'Then the order wouldn\'t be alphabetical.' },
      { text: 'The chart is broken.', why: 'It does what it is told.' }
    ],
      answer: 0,
      explain: 'Keep the first day of the month in the cell and let the format show only the name.'
    }
  ],
  quiz: [
    { q: '<code>=TEXTAFTER("Lavender, 4", ", ")</code> gives 4, but the sum of the column is 0. Why?', options: ['4 is too small', 'The result is a text. <code>VALUE(...)</code> makes a number of it', 'The comma is wrong', '<code>SUM</code> can\'t add up formulas'], answer: 1, explain: 'Texts are skipped by <code>SUM</code>, without a warning.' },
    { q: 'Why isn\'t <code>MONTH(date)</code> enough for a report over two years?', options: ['It gives the name of the month', 'May 2025 and May 2026 both become 5', 'It counts from 0', 'It only works for the current year'], answer: 1, explain: 'Use the first day of the month. It keeps the year.' },
    { q: 'How does a spreadsheet store a date?', options: ['As a text', 'As three numbers', 'As a number of days, with a format that makes it look like a date', 'As a picture of a calendar'], answer: 2, explain: 'That is why you can subtract two dates.' }
  ],
  project:
  {
    id: 'text-and-dates-p',
    title: 'The delivery calendar',
    instructions: `<p>Omar wants to know when the ordered goods will be there. Each supplier needs a certain number of <b>working days</b>.</p>
<ol><li><code>D</code>: the date of arrival: <code>WORKDAY(order date, working days)</code>.</li><li><code>E</code>: the weekday of the arrival as a number, Monday = 1.</li><li><code>F</code>: the calendar days from order to arrival.</li><li><code>G</code>: a text for the wall calendar, such as <code>Fernhill: 18 June</code>. Use <code>TEXT(D2, "d mmmm")</code>.</li><li><code>H</code>: "June" or "later": does it arrive on or before 30 June?</li></ol>`,
    kind: 'sheet',
    sheet: `Supplier | Ordered | Working days | Arrives | Weekday | Calendar days | For the wall | When
Fernhill | 2026-06-12 | 4
Greenway | 2026-06-12 | 6
Lindqvist | 2026-06-15 | 10
Kiln & Co | 2026-06-17 | 9
Rosewood | 2026-06-19 | 8
!format B d mmm yyyy
!format D d mmm yyyy
!width B 110
!width C 110
!width D 110
!width G 170
!width F 110
!input D2:H6`,
    goals: [
    { t: 'The dates of arrival', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('D' + r, '=WORKDAY(B' + r + ',C' + r + ')'))); } },
    { t: 'Weekday and calendar days', f: function (s, h) { return ([2, 3, 4, 5, 6].every((r) => h.is('E' + r, '=WEEKDAY(D' + r + ',2)') && h.is('F' + r, '=D' + r + '-B' + r))); } },
    { t: 'The text for the wall', f: function (s, h) { return (['Fernhill: 18 June', 'Greenway: 22 June', 'Lindqvist: 29 June', 'Kiln & Co: 30 June', 'Rosewood: 1 July'].every((t, i) => h.v('G' + (i + 2)) === t)); } },
    { t: 'June or later', f: function (s, h) { return (['June', 'June', 'June', 'June', 'later'].every((t, i) => h.v('H' + (i + 2)) === t && h.f('H' + (i + 2))[0] === '=')); } }
  ],
    hint: 'In column H: <code>=IF(D2&lt;=DATE(2026,6,30), "June", "later")</code>. A date as a plain text in quotation marks would be compared as a text.',
    solution: `D2: =WORKDAY(B2,C2)
E2: =WEEKDAY(D2,2)
F2: =D2-B2
G2: =A2&": "&TEXT(D2,"d mmmm")
H2: =IF(D2<=DATE(2026,6,30),"June","later")
fill D2:H2 to D3:H6`
  }
});
