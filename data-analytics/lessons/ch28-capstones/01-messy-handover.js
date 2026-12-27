window.LESSONS.push({
  id: 'messy-handover',
  title: 'Project 1: The messy handover',
  summary: 'Two years of sales from three shops, in three formats. Make one table that agrees with the books.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p><i>"Hi! My predecessor kept the daily sales of the three shops in three files. The bank wants to see 2024 and 2025 as one table, by Friday. The totals must agree with my books. I'm not sure whether the files are complete. Thanks, Tess"</i></p>
<p>You get three files, and from Tess the totals of her books:</p>
<div class="tbl"><table><tr><th>Shop</th><th>Books 2024 and 2025</th></tr><tr><td>Harbour Street</td><td>$118,210.98</td></tr><tr><td>Mill Lane</td><td>$90,675.18</td></tr><tr><td>Station Road</td><td>$62,786.83</td></tr></table></div>
<p>This project uses Chapters 3, 6 and 7. There are fewer hints than before. That is on purpose: this is how it feels at work.</p>
`
    },
    {
      heading: 'Look first, then clean',
      html: `
<p>Each till writes its export in its own way. Before you touch anything, open each file and write down what you see: the separator, the form of the date, the unit of the amount, rows that aren't days.</p>
`
    },
    {
      heading: 'Reconcile, down to the cent',
      html: `
<p>A clean table isn't yet a right one. Compare with the books, shop by shop. There are three possible results:</p>
<ol><li><b>Zero:</b> done.</li><li><b>A round or familiar number:</b> something is counted twice, missing, or in the wrong unit. Ask yourself: what would be exactly this large?</li><li><b>A small odd number:</b> often a single row. Look for it by month first, then by day.</li></ol>
<p>Never correct a difference by typing in a "correction". Find the row.</p>
`,
      tip: 'Keep a list of everything you removed or changed, with the number of rows and dollars. At the end, this list <b>is</b> the handover.'
    }
  ],
  exercises: [
    {
      id: 'messy-handover-1',
      title: 'Clean the three files',
      instructions: `<p>Turn each of the three queries into a clean table with exactly two columns: <code>date</code> (date) and <code>amount</code> (number, in dollars). One row per shop and day.</p>
<p>Nobody tells you what is wrong with the files. Look at the first and last rows, and at the profile.</p>`,
      kind: 'query',
      queries: {
      'Harbour': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("harbour-street.csv")))
in
    Source`,
      'Mill': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("mill-lane.csv")))
in
    Source`,
      'Station': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("station-road.csv")))
in
    Source`
    },
      src: function (FERN) { var D = {}, r2 = function (x) { return Math.round(x * 100) / 100; }, sh = { 'Harbour Street': [], 'Mill Lane': [], 'Station Road': [] }; FERN.sales().forEach(function (s) { if (s.shop === 'Online' || s.date >= '2026') return; var k = s.shop + '|' + s.date; D[k] = (D[k] || 0) + s.sales; }); Object.keys(D).sort().forEach(function (k) { var a = k.split('|'); sh[a[0]].push([a[1], r2(D[k])]); }); var H = 'date,amount', M = '', mo = '', sum = 0; sh['Harbour Street'].forEach(function (x) { var m = x[0].slice(0, 7); if (mo && m !== mo) { H += '\nTotal ' + mo + ',' + sum.toFixed(2); sum = 0; } mo = m; sum += x[1]; H += '\n' + x[0] + ',' + x[1].toFixed(2); }); H += '\nTotal ' + mo + ',' + sum.toFixed(2); M = 'day;sales' + sh['Mill Lane'].filter(function (x) { return x[0] !== '2025-05-14'; }).map(function (x) { var a = x[0].split('-'), n = x[1].toFixed(2).split('.'); return '\n' + a[2] + '.' + a[1] + '.' + a[0] + ';' + n[0] + ',' + n[1]; }).join(''); var us = function (x) { var a = x[0].split('-'); return '\n' + (+a[1]) + '/' + (+a[2]) + '/' + a[0] + ',' + Math.round(x[1] * 100); }, S = sh['Station Road']; var T = 'date,cents' + S.map(us).join('') + S.filter(function (x) { return x[0].slice(0, 7) === '2024-10'; }).map(us).join(''); return { files: { 'harbour-street.csv': H, 'mill-lane.csv': M, 'station-road.csv': T } }; }, open: 'Harbour', codeOpen: true,
      goals: [
      { t: 'Harbour Street: 727 days, and the total of the books', f: function (s, h) { return (h.ok('Harbour') && h.cols('Harbour').join() === 'date,amount' && h.errors('Harbour') === 0 && h.count('Harbour') === 727 && Math.abs(h.sum('Harbour', 'amount') - 118210.98) < 0.5); } },
      { t: 'Mill Lane: a real date and a real number in each of the 726 rows', f: function (s, h) { return (h.ok('Mill') && h.cols('Mill').join() === 'date,amount' && h.errors('Mill') === 0 && h.count('Mill') === 726 && Math.abs(h.sum('Mill', 'amount') - 90595.5) < 0.5 && /date/.test(h.type('Mill', 'date'))); } },
      { t: 'Station Road: 623 days, in dollars', f: function (s, h) { return (h.ok('Station') && h.cols('Station').join() === 'date,amount' && h.errors('Station') === 0 && h.count('Station') === 623 && Math.abs(h.sum('Station', 'amount') - 62786.83) < 0.5); } }
    ],
      ask: [
      { q: 'Two shops now agree with the books. Mill Lane is $79.68 short. What do you do?', options: [['Add a row "Correction, 79.68"', 'Then the total is right, and nobody will ever learn what was wrong.'], ['Look for the missing amount: first by month, then by day', 'That is the next step.'], ['Leave it: it is less than 0.1%', 'Tess would find it. And who knows whether it is only one row.']], answer: 1 }
    ],
      hint: 'Harbour Street has rows that begin with "Total". Filter them before you change the type.<br>Mill Lane: <code>[Delimiter = ";"]</code>, and for the types the locale <code>"de-DE"</code>. There, a comma marks the decimals.<br>Station Road: month/day/year is <code>"en-US"</code>. Then divide by 100. And count how often each day occurs.',
      solution: `// Query Harbour
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("harbour-street.csv"))),
    #"Without totals" = Table.SelectRows(Source, each not Text.StartsWith([date], "Total")),
    Typed = Table.TransformColumnTypes(#"Without totals", {{"date", type date}, {"amount", type number}})
in
    Typed

// Query Mill
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("mill-lane.csv"), [Delimiter = ";"])),
    Named = Table.RenameColumns(Source, {{"day", "date"}, {"sales", "amount"}}),
    Typed = Table.TransformColumnTypes(Named, {{"date", type date}, {"amount", type number}}, "de-DE")
in
    Typed

// Query Station
let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("station-road.csv"))),
    #"Each day once" = Table.Distinct(Source),
    Typed = Table.TransformColumnTypes(#"Each day once", {{"date", type date}, {"cents", type number}}, "en-US"),
    Dollars = Table.AddColumn(Typed, "amount", each [cents] / 100, type number),
    Two = Table.SelectColumns(Dollars, {"date", "amount"})
in
    Two`
    },
    {
      id: 'messy-handover-2',
      title: 'Find the $79.68',
      instructions: `<p>Mill Lane, 2025. On the first sheet stand the months, on the second one the days of May from the file.</p>
<ol><li><code>D2:D13</code>: the difference, books − file.</li><li><code>F2</code>: the month in which something is missing (with a formula).</li><li>Go to the sheet <code>May</code>. <code>C3:C31</code>: how many days lie between this row and the one before.</li><li><code>Months!F3</code>: the missing day, as a date.</li></ol>`,
      kind: 'sheet',
      sheet: `# Months
Month | File | Books | Difference | | Answer
Jan | 2364.35 | 2364.35
Feb | 2874.22 | 2874.22
Mar | 4805.39 | 4805.39
Apr | 5086.29 | 5086.29
May | 5858.26 | 5937.94
Jun | 4011.30 | 4011.30
Jul | 3226.53 | 3226.53
Aug | 3399.05 | 3399.05
Sep | 3796.79 | 3796.79
Oct | 4052.69 | 4052.69
Nov | 3627.79 | 3627.79
Dec | 4028.03 | 4028.03
!format B2:D13 #,##0.00
!format F3 yyyy-mm-dd
!input D2:D13
!input F2:F3
!width F 130
# May
Date | Sales | Days since the row before
2025-05-01 | 233.21
2025-05-02 | 176.49
2025-05-03 | 309.15
2025-05-04 | 203.22
2025-05-05 | 75.7
2025-05-06 | 87.78
2025-05-07 | 152.91
2025-05-08 | 208.28
2025-05-09 | 175.82
2025-05-10 | 208.62
2025-05-11 | 160.53
2025-05-12 | 111.5
2025-05-13 | 108.45
2025-05-15 | 170.63
2025-05-16 | 168.02
2025-05-17 | 346.1
2025-05-18 | 197
2025-05-19 | 233.7
2025-05-20 | 127.34
2025-05-21 | 151.5
2025-05-22 | 124.71
2025-05-23 | 299.2
2025-05-24 | 474.52
2025-05-25 | 224.82
2025-05-26 | 81.9
2025-05-27 | 143.48
2025-05-28 | 197.56
2025-05-29 | 149.54
2025-05-30 | 226.05
2025-05-31 | 330.53
!format B2:B31 #,##0.00
!format C3:C31 0
!width A 110
!width C 180
!input C3:C31`,
      goals: [
      { t: 'The difference for each month', f: function (s, h) { return (['2', '6', '13'].every((r) => h.is('Months!D' + r, '=C' + r + '-B' + r))); } },
      { t: 'The month, found by a formula', f: function (s, h) { return (h.v('Months!F2') === 'May' && h.f('Months!F2')[0] === '='); } },
      { t: 'The gaps between the days', f: function (s, h) { return (['3', '15', '31'].every((r) => h.is('May!C' + r, '=A' + r + '-A' + (r - 1)))); } },
      { t: 'The missing day', f: function (s, h) { return (h.is('Months!F3', '=DATE(2025,5,14)', { typed: true })); } }
    ],
      ask: [
      { q: 'Tess finds the paper slip of 14 May 2025: $79.68. The till was at the repair shop on that day. What do you do with it?', options: [['Leave the day out and mention it', 'Honest, but the number is known. So take it.'], ['Type it into the export file', 'Raw data is never changed. Tomorrow, somebody downloads the file again, and the row is gone.'], ['Put it into a small file of its own, "added by hand", with date, amount and reason, and append it in the query', 'Visible, repeatable, and with a source.']], answer: 2 }
    ],
      hint: '<code>=XLOOKUP(MAX(D2:D13), D2:D13, A2:A13)</code>',
      solution: `D2: =C2-B2
fill D2 to D3:D13
F2: =XLOOKUP(MAX(D2:D13),D2:D13,A2:A13)
F3: 2025-05-14
go May
C3: =A3-A2
fill C3 to C4:C31`
    },
    {
      id: 'messy-handover-3',
      title: 'One table, and a check beside it',
      instructions: `<p>The three clean queries are ready, and the slip of 14 May is in the file <code>by-hand.csv</code> (<code>date</code>, <code>shop</code>, <code>amount</code>, <code>reason</code>).</p>
<ol><li>Query <b>Sales</b>: all three shops plus the slip, below each other, with the columns <code>date</code>, <code>shop</code>, <code>amount</code>.</li><li>Query <b>Check</b>: one row per shop with <code>shop</code>, <code>days</code> and <code>total</code>.</li></ol>`,
      kind: 'query',
      queries: {
      'Harbour': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("harbour-clean.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'Mill': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("mill-clean.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'Station': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("station-clean.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'ByHand': `let
    Source = Table.PromoteHeaders(Csv.Document(File.Contents("by-hand.csv"))),
    Typed = Table.TransformColumnTypes(Source, {{"date", type date}, {"amount", type number}})
in
    Typed`,
      'Sales': `let
    Source = Harbour
in
    Source`,
      'Check': `let
    Source = Sales
in
    Source`
    },
      src: function (FERN) { var D = {}, L = []; FERN.sales().forEach(function (s) { if (s.shop === 'Online' || s.date >= '2026') return; var k = s.shop + '|' + s.date; D[k] = (D[k] || 0) + s.sales; }); var f = function (n) { return 'date,amount' + Object.keys(D).sort().filter(function (k) { return k.split('|')[0] === n && k !== 'Mill Lane|2025-05-14'; }).map(function (k) { return '\n' + k.split('|')[1] + ',' + D[k].toFixed(2); }).join(''); }; return { files: { 'harbour-clean.csv': f('Harbour Street'), 'mill-clean.csv': f('Mill Lane'), 'station-clean.csv': f('Station Road'), 'by-hand.csv': 'date,shop,amount,reason\n2025-05-14,Mill Lane,79.68,till at the repair shop; paper slip from Tess' } }; }, open: 'Sales', codeOpen: true,
      goals: [
      { t: '<code>Sales</code> has 2,077 rows and the columns date, shop, amount', f: function (s, h) { return (h.ok('Sales') && h.count('Sales') === 2077 && h.cols('Sales').slice().sort().join() === 'amount,date,shop'); } },
      { t: 'The total is that of the books, $271,672.99', f: function (s, h) { return (h.ok('Sales') && h.has('Sales', 'amount') && Math.abs(h.sum('Sales', 'amount') - 271672.99) < 0.5); } },
      { t: '<code>Check</code> has one row per shop, and Mill Lane is right', f: function (s, h) { return (h.ok('Check') && h.count('Check') === 3 && h.has('Check', ['shop', 'days', 'total']) && Math.abs((h.find('Check', { shop: 'Mill Lane' }) || {}).total - 90675.18) < 0.5 && (h.find('Check', { shop: 'Mill Lane' }) || {}).days === 727); } }
    ],
      hint: '<code>Table.AddColumn(Harbour, "shop", each "Harbour Street", type text)</code> for each one. <code>ByHand</code> already has its shop, but one column too many.<br><code>Table.Group(Sales, {"shop"}, {{"days", each Table.RowCount(_), Int64.Type}, {"total", each List.Sum([amount]), type number}})</code>',
      solution: `// Query Sales
let
    H = Table.AddColumn(Harbour, "shop", each "Harbour Street", type text),
    M = Table.AddColumn(Mill, "shop", each "Mill Lane", type text),
    S = Table.AddColumn(Station, "shop", each "Station Road", type text),
    B = Table.SelectColumns(ByHand, {"date", "shop", "amount"}),
    All = Table.Combine({H, M, S, B}),
    Ordered = Table.SelectColumns(All, {"date", "shop", "amount"})
in
    Ordered

// Query Check
let
    Source = Table.Group(Sales, {"shop"}, {{"days", each Table.RowCount(_), Int64.Type}, {"total", each List.Sum([amount]), type number}})
in
    Source`
    }
  ],
  quiz: [
    { q: 'The cleaned total is exactly twice as large as the books. What do you suspect first?', options: ['Wrong currency', 'Total rows in the file, or a file loaded twice', 'Missing days', 'Rounding'], answer: 1, explain: 'Exactly double means: something counts twice.' },
    { q: 'A difference of $79.68 remains. What is the fastest way to it?', options: ['Check all rows from the top', 'Compare by month, then only the days of the month that differs', 'Load the file again', 'Add a correction row'], answer: 1, explain: 'Divide the search area. Two steps instead of 727.' },
    { q: 'Where does a value belong that was only on paper?', options: ['Into the export file', 'Into the formula', 'Into a separate file with date, reason and source, which the query appends', 'Nowhere'], answer: 2, explain: 'This way, the raw data stays raw, and the addition stays visible.' }
  ],
  project:
  {
    id: 'messy-handover-p',
    title: 'The handover letter',
    instructions: `<p>Write the letter that goes to Tess with the table. She'll forward it to the bank. Somebody who has never seen the files must be able to understand what was done.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The result in one sentence', placeholder: '...', rows: 4 }, { label: 'What was wrong in the files, shop by shop, and what you did', placeholder: '...', rows: 4 }, { label: 'What was added by hand, and where it comes from', placeholder: '...', rows: 4 }, { label: 'How she can check it herself', placeholder: '...', rows: 4 }, { label: 'What you suggest so that it doesn\'t happen again', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence says that the table agrees with the books, and by how much', 'Each correction has a number of rows or an amount', 'The slip of 14 May is mentioned, with its source', 'Nothing was changed in the original files, and the letter says so', 'The suggestion can be carried out'],
    model: `<p><b>Result.</b> The table with the daily sales of all three shops for 2024 and 2025 is ready. It has 2,077 rows and a total of $271,672.99. This agrees with your books for each shop, to the cent.</p>
<p><b>What was wrong.</b> <i>Harbour Street:</i> the file contained 24 rows with monthly totals. I left them out, otherwise the shop would have counted double. <i>Mill Lane:</i> the file uses commas for decimals and day.month.year. It was read in accordingly. <i>Station Road:</i> the amounts were in cents, and October 2024 was in the file twice. Its second copy was removed.</p>
<p><b>Added by hand.</b> 14 May 2025, Mill Lane, $79.68. The till was at the repair shop on that day. The amount comes from your paper slip. It stands in a file of its own, with this reason.</p>
<p><b>To check.</b> The query <code>Check</code> shows days and total for each shop. Please compare them with your books. The three original files are unchanged in the folder <code>1_data</code>.</p>
<p><b>Suggestion.</b> Let all three tills export the same format on the first of each month: year-month-day, dollars with a decimal point, no total rows. I can prepare a one-page instruction for the managers.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
