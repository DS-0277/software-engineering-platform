window.LESSONS.push({
  id: 'cleaning-tickets',
  title: 'Fix-it set: hidden damage',
  summary: 'Five files that look fine and aren\'t.',
  sections: [
    {
      heading: 'Five files, five kinds of damage',
      html: `
<p>Each of these files has been through somebody's hands. None shows an error. For each one you get a trusted number to compare with.</p>
<p>Go the same way every time:</p>
<ol><li>Profile: rows, blanks, smallest, largest, different values.</li><li>Compare with the trusted number. How large is the difference? What does it look like?</li><li>Repair the cause.</li><li>Compare again.</li></ol>
`,
      tip: 'If a repair brings you nearly, but not exactly, to the trusted number, there is a second mistake.'
    }
  ],
  exercises: [
    {
      id: 'cleaning-tickets-1',
      title: 'Ticket 1: The town with two names',
      instructions: `<p><i>"The report says that Oakford bought for $117. It must be $205. Milo"</i></p>
<p>Clean the town names in column B, so that the report on the right is right.</p>`,
      kind: 'sheet',
      sheet: `Order | Town | Amount | | Town | Sales
1 | Oakford | 42 | | Oakford | =SUMIFS(C$2:C$11,B$2:B$11,E2)
2 | Saltmarsh | 31 | | Saltmarsh | =SUMIFS(C$2:C$11,B$2:B$11,E3)
3 |  Oakford | 25 | | Westbury | =SUMIFS(C$2:C$11,B$2:B$11,E4)
4 | Oak ford | 38 | | Total | =SUM(F2:F4)
5 | Westbury | 54 | | List | =SUM(C2:C11)
6 | OAKFORD | 60
7 | Saltmarsh. | 27
8 | Oakford | 15
9 | Westbury | 36
10 | Oakfrod | 25
!format C #,##0
!format F $#,##0
!width B 120
!width E 110`,
      tools: ['clean', 'sort', 'filter'],
      play: `B4: ' Oakford`,
      goals: [
      { t: 'Oakford has $205', f: function (s, h) { return (h.near(h.v('F2'), 205)); } },
      { t: 'The report is complete: its total is that of the list', f: function (s, h) { return (h.near(h.v('F5'), h.v('F6'))); } },
      { t: 'Only three different towns are left', f: function (s, h) { return (new Set(h.vals('B2:B11')).size === 3); } }
    ],
      hint: '<code>SUMIFS</code> ignores capital letters, but not spaces, points and typing errors. <b>Clean</b> can remove spaces and replace text.',
      solution: `B4: Oakford
B5: Oakford
B7: Oakford
B8: Saltmarsh
B11: Oakford`
    },
    {
      id: 'cleaning-tickets-2',
      title: 'Ticket 2: Half of the amounts',
      instructions: `<p><i>"The total of the supplier's list should be $3,196.25. The sheet says something else. Tess"</i></p>
<p>Some amounts are texts. Fill <code>C</code> with the amount as a real number for <b>all</b> rows, with one formula that works for both kinds.</p>`,
      kind: 'sheet',
      sheet: `Invoice | Amount | Number
R-101 | 412.5
R-102 | '1.180,00
R-103 | 95.75
R-104 | '640,50
R-105 | 330
R-106 | '78,00
R-107 | 459.5
Total | =SUM(B2:B8)
!format B #,##0.00
!format C #,##0.00
!width B 120
!width C 120
!input C2:C9`,
      goals: [
      { t: 'Seven real numbers', f: function (s, h) { return ([412.5, 1180, 95.75, 640.5, 330, 78, 459.5].every((x, i) => h.is('C' + (i + 2), x))); } },
      { t: 'The same formula in every row', f: function (s, h) { return (h.f('C8')[0] === '=' && new Set([2, 3, 4, 5, 6, 7, 8].map((r) => h.f('C' + r).replace(new RegExp('B' + r, 'g'), 'B#'))).size === 1); } },
      { t: 'The total is $3,196.25', f: function (s, h) { return (h.is('C9', 3196.25)); } }
    ],
      hint: '<code>=IF(ISNUMBER(B2), B2, NUMBERVALUE(B2, ",", "."))</code>',
      solution: `C2: =IF(ISNUMBER(B2),B2,NUMBERVALUE(B2,",","."))
fill C2 to C3:C8
C9: =SUM(C2:C8)`
    },
    {
      id: 'cleaning-tickets-3',
      title: 'Ticket 3: Too many customers',
      instructions: `<p><i>"We counted 9 new customers this week. The list has 12 rows. Ida"</i></p>
<p>One customer may only appear once (key: <b>card</b>). If somebody appears twice, the row with the <b>later</b> date is right. Bring the list to 9 rows.</p>`,
      kind: 'sheet',
      sheet: `Card | Name | Town | Date
7001 | Ana Ruiz | Oakford | 2026-06-22
7002 | Bo Lind | Saltmarsh | 2026-06-22
7003 | Cem Aydin | Westbury | 2026-06-22
7002 | Bo Lind | Oakford | 2026-06-25
7004 | Dora Vale | Saltmarsh | 2026-06-23
7005 | Eli Stone | Elmhurst | 2026-06-23
7006 | Fay Moor | Oakford | 2026-06-24
7001 | Ana Ruiz | Westbury | 2026-06-26
7007 | Gus Wren | Saltmarsh | 2026-06-24
7008 | Hana Ito | Northcote | 2026-06-25
7005 | Eli Stone | Saltmarsh | 2026-06-27
7009 | Ian Frost | Oakford | 2026-06-26
!format D d mmm
!width B 120
!width C 110`,
      tools: ['sort', 'filter', 'rows'],
      goals: [
      { t: 'Nine rows, each card once', f: function (s, h) { return (h.last() === 10 && new Set(h.vals('A2:A10')).size === 9); } },
      { t: 'The newer rows stayed: Bo in Oakford, Ana in Westbury, Eli in Saltmarsh', f: function (s, h) { return ((() => { const m = {}; for (let r = 2; r <= 10; r++) m[h.v('A' + r)] = h.v('C' + r); return m[7002] === 'Oakford' && m[7001] === 'Westbury' && m[7005] === 'Saltmarsh'; })()); } }
    ],
      hint: 'Sort by date, the newest first. "Remove duplicates" keeps the first row.',
      solution: `sort A1:D13 by D desc
dedupe A1:D13 by A`
    },
    {
      id: 'cleaning-tickets-4',
      title: 'Ticket 4: Kilograms and grams',
      instructions: `<p><i>"According to this, the average parcel weighs 760 kilograms. Omar"</i></p>
<p>Since 24 June the scales write grams instead of kilograms.</p>
<ol><li><code>D</code>: the weight in kg for every row, depending on the date.</li><li><code>D13</code>: the average.</li></ol>`,
      kind: 'sheet',
      sheet: `Parcel | Date | Weight | Weight in kg
1 | 2026-06-20 | 2.4
2 | 2026-06-21 | 5.1
3 | 2026-06-22 | 0.8
4 | 2026-06-22 | 3.6
5 | 2026-06-23 | 12
6 | 2026-06-24 | 1900
7 | 2026-06-24 | 650
8 | 2026-06-25 | 4200
9 | 2026-06-26 | 300
10 | 2026-06-26 | 2050
11 | 2026-06-27 | 7300
Average | | =AVERAGE(C2:C12)
!format B d mmm
!format C #,##0.0
!format D #,##0.00
!width D 120
!input D2:D13`,
      goals: [
      { t: 'Every weight in kg', f: function (s, h) { return ([2.4, 5.1, 0.8, 3.6, 12, 1.9, 0.65, 4.2, 0.3, 2.05, 7.3].every((x, i) => h.is('D' + (i + 2), x))); } },
      { t: 'The rule uses the date, not the size of the number', f: function (s, h) { return (/B2/i.test(h.f('D2')) && /DATE|B\$|F\d|2026/i.test(h.f('D2'))); } },
      { t: 'The average weight', f: function (s, h) { return (h.is('D13', '=AVERAGE(D2:D12)')); } }
    ],
      ask: [
      { q: 'Why is "larger than 100 means grams" the worse rule?', options: [['100 isn\'t a round number', 'It is.'], ['It would be longer', 'It would even be shorter.'], ['A light parcel of 90 g would become 90 kg, without anybody noticing', 'The date is the true reason, the size only a sign of it.']], answer: 2 }
    ],
      hint: '<code>=IF(B2&gt;=DATE(2026,6,24), C2/1000, C2)</code>',
      solution: `D2: =IF(B2>=DATE(2026,6,24),C2/1000,C2)
fill D2 to D3:D12
D13: =AVERAGE(D2:D12)`
    },
    {
      id: 'cleaning-tickets-5',
      title: 'Ticket 5: Zero stars',
      instructions: `<p><i>"Our new watering can has 2.9 stars?! In the shop everybody loves it. Omar"</i></p>
<p>The website writes <b>0</b> if somebody writes a text but doesn't choose any stars.</p>
<ol><li><code>D2</code>: the average as the website calculates it.</li><li><code>D3</code>: the average of the real ratings (1 to 5).</li><li><code>D4</code>: how many gave no rating.</li></ol>`,
      kind: 'sheet',
      sheet: `Review | Stars | Question | Answer
1 | 5 | As on the website
2 | 4 | Real ratings only
3 | 0 | Without a rating
4 | 5
5 | 0
6 | 3
7 | 4
8 | 5
9 | 0
10 | 4
11 | 0
12 | 5
!format D2:D3 0.0
!width C 180
!input D2:D4`,
      goals: [
      { t: 'The average of the website', f: function (s, h) { return (h.is('D2', '=AVERAGE(B2:B13)', { within: 0.01 })); } },
      { t: 'The average of the real ratings', f: function (s, h) { return (h.is('D3', 4.375, { within: 0.01 })); } },
      { t: 'The number without a rating', f: function (s, h) { return (h.is('D4', 4)); } }
    ],
      hint: '<code>=AVERAGEIF(B2:B13, "&gt;0")</code>',
      solution: `D2: =AVERAGE(B2:B13)
D3: =AVERAGEIF(B2:B13,">0")
D4: =COUNTIF(B2:B13,0)`
    }
  ],
  quiz: [
    { q: 'The total is $205 in the books and $117 in your report, although all rows are in the list. Where do you look first?', options: ['At the calculation of the total', 'At the spelling of the names by which the report is grouped', 'At the date', 'At the colours'], answer: 1, explain: 'Rows that fit no group are missing in every line of the report.' },
    { q: 'A column has 0 for "no answer". What is the effect on the average?', options: ['None', 'It is pulled down, because 0 is taken for a real value', 'It is pulled up', 'The average can\'t be calculated'], answer: 1, explain: 'Turn it into an empty cell, or leave it out with a condition.' },
    { q: 'After your repair, $1.60 are still missing. What does that mean?', options: ['That is close enough', 'The books are wrong', 'There is probably another mistake', 'It is rounding'], answer: 2, explain: 'With 14 rows, rounding makes a few cents at most.' }
  ],
  project:
  {
    id: 'cleaning-tickets-p',
    title: 'Everything at once',
    instructions: `<p>The list of the spring market. The cash box contained <b>$702.40</b>. The list says something else. There are <b>four</b> kinds of damage in it.</p>
<p>Clean the list directly (columns A to E), so that the total in <code>E16</code> is exactly $702.40. Then write a short log into <code>H2:H5</code>, one line for each kind of damage.</p>`,
    kind: 'sheet',
    sheet: `No | Day | Product | Pieces | Amount | | Log
1 | 2026-04-11 | Lavender | 12 | 78 | | 1
2 | 2026-04-11 | Geranium | 20 | 76 | | 2
3 | 2026-04-11 | Olive tree | 2 | 96 | | 3
4 | 2026-04-11 | Clay pot, small | 9 | '36,00 | | 4
5 | 2026-04-11 | Mini cactus | 14 | 63
5 | 2026-04-11 | Mini cactus | 14 | 63
6 | 2026-04-12 | Hydrangea | 5 | 80
7 | 2026-04-12 | Tomato plant | 22 | 7040
8 | 2026-04-12 | Basil seeds | 15 | 33
9 | 2026-04-12 | TEST | 1 | 999
10 | 2026-04-12 | Climbing rose | 4 | 76
11 | 2026-04-12 | Pothos | 6 | '57.00 $
12 | 2026-04-12 | Potting soil 20 l | 4.625 | 37
Total | | | | =SUM(E2:E14)
Cash box | | | | 702.4
!format B d mmm
!format E #,##0.00
!width C 140
!width E 100
!width G 40
!width H 300
!input H2:H5`,
    tools: ['sort', 'filter', 'rows', 'clean'],
    goals: [
    { t: 'The total agrees with the cash box', f: function (s, h) { return ((() => { for (let r = 10; r < 20; r++) if (h.v('A' + r) === 'Total') return h.near(h.v('E' + r), 702.4, 0.005) && h.f('E' + r)[0] === '='; return false; })()); } },
    { t: 'Number 5 stands there only once, and the test is gone', f: function (s, h) { return (h.vals('A2:A15').filter((v) => v === 5).length === 1 && !h.vals('C2:C15').some((v) => /test/i.test(String(v)))); } },
    { t: 'All amounts are numbers', f: function (s, h) { return ((() => { let ok = true; for (let r = 2; r < 15; r++) if (typeof h.v('A' + r) === 'number' && typeof h.v('E' + r) !== 'number') ok = false; return ok; })()); } },
    { t: 'The log has four lines', f: function (s, h) { return ([2, 3, 4, 5].every((r) => String(h.v('H' + r) || '').length > 11)); } }
  ],
    hint: '22 tomato plants for $3.20 each are $70.40. Two amounts are texts. One row is double, one is a test.',
    solution: `E5: 36
E13: 57
E9: 70.4
H2: Row 5 was entered twice, one removed
H3: Row 9 was a test over $999, removed
H4: Rows 4 and 11 were texts, now numbers
H5: Row 7 was 7040, a point was missing: 70.40
delete rows 7, 11`
  }
});
