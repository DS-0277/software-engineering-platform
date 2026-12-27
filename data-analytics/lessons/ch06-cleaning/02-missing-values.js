window.LESSONS.push({
  id: 'missing-values',
  title: 'Missing values',
  summary: 'Why they are missing, and when to leave, fill or drop them.',
  sections: [
    {
      heading: 'Empty has many meanings',
      html: `
<p>An empty cell isn't "nothing". It is a message, and you have to find out which one:</p>
<div class="tbl"><table><tr><th>Reason</th><th>Example</th><th>Right way</th></tr><tr><td><b>Doesn't exist</b></td><td>shop customers have no delivery date</td><td>leave it empty</td></tr><tr><td><b>Not yet known</b></td><td>the parcel is still on the way</td><td>a group of its own</td></tr><tr><td><b>Not asked</b></td><td>no loyalty card at the till</td><td>say how many there are</td></tr><tr><td><b>Lost</b></td><td>the sensor had no battery</td><td>mark the gap, perhaps estimate</td></tr><tr><td><b>Really zero</b></td><td>nothing was sold on that day</td><td>write 0</td></tr></table></div>
<p>The last line is the trap in both directions. An empty cell in the sales of a Sunday can mean "closed" (doesn't exist), "sold nothing" (zero) or "till broken" (lost). It gives three different averages.</p>
`
    },
    {
      heading: 'Leave, drop or fill?',
      html: `
<ul><li><b>Leave</b> is the normal case. <code>AVERAGE</code> skips empty cells by itself. Say how many were missing.</li><li><b>Drop</b> the row only if the rest of it is useless for your question, too. If you drop every row with any gap at all, half of the data is gone, and not a random half.</li><li><b>Fill</b> only with a reason, and mark it. A second column "estimated: yes" costs nothing.</li></ul>
<p>If you replace gaps by the average, the average stays the same, but the data looks calmer than it really is. The spread shrinks, and every statement that builds on it becomes too confident.</p>
<p><b>The most important question:</b> do those with a gap differ from the others? If the most unhappy customers don't fill in the form, no method can repair it.</p>
`,
      tip: 'Texts such as "n/a", "-", "unknown" and "9999" are gaps in disguise. Turn them into real empty cells first, or they end up in your average.'
    }
  ],
  exercises: [
    {
      id: 'missing-values-1',
      title: 'Three averages',
      instructions: `<p>The sales of two weeks at Station Road. On 21 and 28 June the shop was <b>closed</b> (Sunday). On 24 June the <b>till was broken</b>, and sales were written on paper that nobody can find.</p>
<ol><li><code>C2:C15</code>: the reason for each empty cell: "closed", "till broken", otherwise "".</li><li><code>F2</code>: the average of the days with a number.</li><li><code>F3</code>: the average if somebody writes 0 into all gaps.</li><li><code>F4</code>: the number of days that are really <b>missing</b> (till broken).</li></ol>`,
      kind: 'sheet',
      sheet: `Date | Sales | Reason | | Question | Answer
2026-06-15 | 96 | | | Average of the known days
2026-06-16 | 118 | | | With 0 in every gap
2026-06-17 | 87 | | | Days that are missing
2026-06-18 | 104
2026-06-19 | 131
2026-06-20 | 212
2026-06-21 | .
2026-06-22 | 99
2026-06-23 | 92
2026-06-24 | .
2026-06-25 | 101
2026-06-26 | 126
2026-06-27 | 204
2026-06-28 | .
!format A ddd d mmm
!format F2:F3 #,##0.00
!width A 110
!width C 110
!width E 200
!input C2:C15
!input F2:F4`,
      goals: [
      { t: 'The three gaps have a reason', f: function (s, h) { return (h.v('C8') === 'closed' && h.v('C15') === 'closed' && h.v('C11') === 'till broken'); } },
      { t: 'The average of the known days', f: function (s, h) { return (h.is('F2', '=AVERAGE(B2:B15)')); } },
      { t: 'The average with 0 in the gaps', f: function (s, h) { return (h.is('F3', '=SUM(B2:B15)/14')); } },
      { t: 'The number of missing days', f: function (s, h) { return (h.is('F4', 1)); } }
    ],
      ask: [
      { q: 'Which number do you give Milo for "sales per opening day"?', options: [['None, since the data has gaps', 'One missing day of twelve is no reason to say nothing.'], ['$124.55, with the note that one day is missing', 'The Sundays don\'t belong in it, since nobody expected sales.'], ['$97.86', 'It treats the Sundays and the broken till as days without a customer.']], answer: 1 }
    ],
      hint: '<code>=AVERAGE(B2:B15)</code> skips empty cells. For the second one, divide the sum by all 14 days.',
      solution: `C8: closed
C15: closed
C11: till broken
F2: =AVERAGE(B2:B15)
F3: =SUM(B2:B15)/14
F4: =COUNTIF(C2:C15,"till broken")`
    },
    {
      id: 'missing-values-2',
      title: 'What do you do with the gap?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leave it empty', 'Write 0', 'Ask at the source', 'Fill and mark', 'Leave out'],
      items: [
      { text: 'No delivery date for an order in the shop', bucket: 'Leave it empty', why: 'It doesn\'t exist. Nothing is missing.' },
      { text: 'No town for customers without a loyalty card', bucket: 'Leave it empty', why: 'Not asked. Count them and say so.' },
      { text: 'No row for a product that wasn\'t sold in June', bucket: 'Write 0', why: 'For "sales per product" it needs a 0, or it disappears from the list.' },
      { text: 'All prices of one supplier are empty since May', bucket: 'Ask at the source', why: 'That is a break, not a gap. It can be repaired.' },
      { text: 'The temperature is missing for 20 minutes in the middle of a calm night', bucket: 'Fill and mark', why: 'The value between the neighbours is a good guess. Mark it.' },
      { text: 'A row with a number but without a date or a product', bucket: 'Leave out', why: 'Nothing can be said about it. Count how many there are.' }
    ]
    },
    {
      id: 'missing-values-3',
      title: 'Half the rows gone',
      instructions: `<p>A colleague deletes every row that has an empty cell anywhere. Of 16,699 orders, 11,345 are gone, because all shop orders have no delivery date. "Now the data is clean." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Fill the delivery dates with the average.', why: 'Parcels that never existed would get a delivery date.' },
      { text: 'Delete the column instead.', why: 'Then Omar can\'t answer his question about late parcels.' },
      { text: 'Good, clean data is important.', why: 'Clean, but no longer the data of the company.' },
      { text: 'An empty cell isn\'t a mistake if the field doesn\'t apply. Now only Online is left.', why: 'The gap was information: this order was not sent.' }
    ],
      answer: 3,
      explain: 'Decide per question and per column. Never "all rows with a gap".'
    }
  ],
  quiz: [
    { q: 'Which empty cell should become a 0?', options: ['The delivery date of a shop order', 'The age of a customer who didn\'t say', 'The number of pieces of a product that wasn\'t sold this month', 'The temperature while the sensor was off'], answer: 2, explain: 'Nothing sold is a fact: zero. The others are unknown or don\'t exist.' },
    { q: 'What happens if you replace all gaps with the average?', options: ['Nothing at all', 'The average rises', 'The average stays, but the data looks less spread out than it is', 'The gaps become visible'], answer: 2, explain: 'And everybody who calculates with it later is too sure of the result.' },
    { q: 'What do you ask first when values are missing?', options: ['How do I fill them?', 'Which program is best?', 'Why are they missing, and are those with a gap different from the others?', 'Can I delete them?'], answer: 2, explain: 'The reason decides about everything else.' }
  ],
  project:
  {
    id: 'missing-values-p',
    title: 'The sensor report',
    instructions: `<p>The sensor in the greenhouse measures every hour. This is one day. The machine writes <code>-99</code> if it has no value, and somebody has typed "n/a" twice.</p>
<ol><li>Column <code>C</code>: the temperature as a clean number, or an empty text <code>""</code> if there is none.</li><li><code>F2</code>: the average of the clean values. <code>F3</code>: the average that you would get with the -99 in it (use column B).</li><li><code>F4</code>: how many of the 24 values are missing. <code>F5</code>: the share.</li><li><code>F6</code>: the highest temperature.</li></ol>`,
    kind: 'sheet',
    sheet: `Hour | Raw | Clean | | Question | Answer
0 | 14.2 | | | Average, clean
1 | 13.9 | | | Average with the -99
2 | 13.5 | | | Missing values
3 | -99 | | | Share missing
4 | -99 | | | Highest temperature
5 | 12.8
6 | 13.4
7 | 15.1
8 | 17.6
9 | 19.8
10 | n/a
11 | 24.1
12 | 26
13 | 27.3
14 | 27.8
15 | 27.1
16 | 25.4
17 | 23
18 | n/a
19 | 19.6
20 | 17.7
21 | 16.4
22 | 15.5
23 | 14.7
!format B:C 0.0
!format F2:F3 0.0
!format F5 0.0%
!format F6 0.0
!width E 190
!input C2:C25
!input F2:F6`,
    goals: [
    { t: 'Column C is clean: 20 numbers and 4 empty texts', f: function (s, h) { return (h.vals('C2:C25').filter((v) => typeof v === 'number').length === 20 && ['C5', 'C6', 'C12', 'C20'].every((c) => h.v(c) === '') && h.vals('C2:C25').every((v) => v !== -99)); } },
    { t: 'Both averages', f: function (s, h) { return (h.is('F2', 384.9 / 20, { within: 0.01 }) && h.is('F3', '=AVERAGE(B2:B25)')); } },
    { t: 'Missing values and their share', f: function (s, h) { return (h.is('F4', 4) && h.is('F5', 4 / 24)); } },
    { t: 'The highest temperature', f: function (s, h) { return (h.is('F6', 27.8)); } }
  ],
    hint: '<code>=IF(AND(ISNUMBER(B2), B2&gt;-50), B2, "")</code><br>In <code>C</code>, an empty text isn\'t a number, so <code>AVERAGE</code> skips it. Count the missing ones with <code>=24-COUNT(C2:C25)</code>.',
    solution: `C2: =IF(AND(ISNUMBER(B2),B2>-50),B2,"")
fill C2 to C3:C25
F2: =AVERAGE(C2:C25)
F3: =AVERAGE(B2:B25)
F4: =24-COUNT(C2:C25)
F5: =F4/24
F6: =MAX(C2:C25)`
  }
});
