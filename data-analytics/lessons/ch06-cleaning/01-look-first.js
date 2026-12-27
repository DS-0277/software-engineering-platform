window.LESSONS.push({
  id: 'look-first',
  title: 'Look before you clean',
  summary: 'Row counts, ranges, distinct values and blanks.',
  sections: [
    {
      heading: 'First know what you have',
      html: `
<p>Whoever starts cleaning at once repairs the first mistake they see, and misses the five worse ones. Take ten minutes and look at every column. This is called <b>profiling</b>, and it is always the same five questions:</p>
<div class="tbl"><table><tr><th>Question</th><th>In a sheet</th><th>What it uncovers</th></tr><tr><td>How many rows?</td><td><code>ROWS</code></td><td>half a file, a file loaded twice</td></tr><tr><td>How many empty cells per column?</td><td><code>COUNTBLANK</code></td><td>fields that nobody fills in</td></tr><tr><td>Smallest and largest value?</td><td><code>MIN</code>, <code>MAX</code></td><td>typing errors, dates in the year 2062</td></tr><tr><td>How many different values?</td><td><code>ROWS(UNIQUE(...))</code></td><td>five shops instead of four</td></tr><tr><td>Which are the most frequent?</td><td>PivotTable with a count</td><td>"n/a", "test", "-" as values</td></tr></table></div>
<p>Write down what you find, but don't repair anything yet.</p>
`
    },
    {
      heading: 'What does normal look like?',
      html: `
<p>A profile only helps if you know what to expect. So write down <b>before</b> you look: about 650 orders in June, four shops, amounts between $2 and $150, no order without a date.</p>
<p>Every difference between expectation and profile is either a mistake in the data or a mistake in your picture of the company. You learn something from both.</p>
<p>Keep the profile. Next month you compare: 40% empty cells in a column that used to have 2% means that something has changed at the source.</p>
`
    },
    {
      heading: 'Never touch the original',
      html: `
<p>Before the first change:</p>
<ol><li>Save the raw file as it is, and never work in it.</li><li>Clean in a copy, or better, with steps that can be repeated (Chapter 7).</li><li>Keep a <b>cleaning log</b>: what, how many rows, why. You will need it in the last lesson of this chapter.</li></ol>
`,
      tip: 'Sort each column once from A to Z and look at both ends. Blanks, signs and strange numbers gather there.'
    }
  ],
  exercises: [
    {
      id: 'look-first-1',
      title: 'Take the profile',
      instructions: `<p>These are 60 deliveries. Fill in the profile on the right with formulas. Use the whole columns of the table <code>Deliveries</code>.</p>
<ol><li>Row 2: number of rows. Row 3: empty cells in <code>supplier</code>.</li><li>Row 4: number of <b>different</b> suppliers (without the empty ones: <code>UNIQUE(FILTER(...))</code>, or count and subtract 1).</li><li>Rows 5 and 6: the smallest and the largest number of <code>pieces</code>.</li><li>Rows 7 and 8: the first and the last <code>date</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `# List
!data del
!table Deliveries all
!format A d mmm yyyy
!cell G1 Profile
!cell H1 Value
!cell G2 Rows
!cell G3 Without a supplier
!cell G4 Different suppliers
!cell G5 Fewest pieces
!cell G6 Most pieces
!cell G7 First date
!cell G8 Last date
!format H7:H8 d mmm yyyy
!width G 170
!width H 110
!input H2:H8`,
      tools: ['sort', 'filter'], data: { del: function () { var r = FERN.rng(61), S = ['Fernhill', 'Greenway', 'Kiln & Co', 'Lindqvist', 'Rosewood'], L = []; for (var i = 0; i < 60; i++) { var d = 1 + Math.floor(i / 2); L.push({ date: '2026-06-' + (d < 10 ? '0' : '') + d, number: 4001 + i, supplier: i % 17 === 5 ? null : i === 24 ? 'Fern hill' : S[Math.floor(r() * 5)], pieces: i === 41 ? -12 : i === 33 ? 4000 : 5 + Math.floor(r() * 76), note: r() < 0.15 ? 'late' : null }); } L[50].date = '2062-06-26'; return L; } },
      goals: [
      { t: 'Rows and empty suppliers', f: function (s, h) { return (h.is('H2', 60) && h.is('H3', '=COUNTBLANK(Deliveries[supplier])')); } },
      { t: 'The number of different suppliers', f: function (s, h) { return (h.is('H4', 6)); } },
      { t: 'Fewest and most pieces', f: function (s, h) { return (h.is('H5', -12) && h.is('H6', 4000)); } },
      { t: 'First and last date', f: function (s, h) { return (h.is('H7', '=MIN(Deliveries[date])') && h.is('H8', '=MAX(Deliveries[date])')); } }
    ],
      ask: [
      { q: 'Which finding is certainly a mistake?', options: [['Four deliveries without a supplier', 'A gap, not a mistake. Perhaps they can still be found out.'], ['A delivery of 4,000 pieces', 'Unlikely, but perhaps they are tulip bulbs. Ask.'], ['The last date, in the year 2062', 'Two digits changed places: 2062 instead of 2026.']], answer: 2 }
    ],
      hint: '<code>=ROWS(UNIQUE(FILTER(Deliveries[supplier], Deliveries[supplier]&lt;&gt;"")))</code>',
      solution: `H2: =ROWS(Deliveries)
H3: =COUNTBLANK(Deliveries[supplier])
H4: =ROWS(UNIQUE(FILTER(Deliveries[supplier],Deliveries[supplier]<>"")))
H5: =MIN(Deliveries[pieces])
H6: =MAX(Deliveries[pieces])
H7: =MIN(Deliveries[date])
H8: =MAX(Deliveries[date])`
    },
    {
      id: 'look-first-2',
      title: 'Six suppliers instead of five',
      instructions: `<p>The profile shows six different suppliers. Fern & Field has five. What is most likely?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One name is written in two ways, such as "Fernhill" and "Fern hill".', why: 'By far the most common reason for "one too many".' },
      { text: 'The function counts wrong.', why: 'It counts exactly what is there.' },
      { text: 'One supplier has two addresses.', why: 'The address isn\'t in this column.' },
      { text: 'There is a new supplier.', why: 'Possible. Then somebody would have told you, and it would appear several times.' }
    ],
      answer: 0,
      explain: 'Count how often each value occurs. The mistake usually occurs only once or twice.'
    }
  ],
  quiz: [
    { q: 'What comes first with a new file?', options: ['Delete duplicates', 'Build a chart', 'Count rows, blanks, ranges and different values, without changing anything', 'Rename the columns'], answer: 2, explain: 'First know everything that is wrong. Then decide in which order to repair it.' },
    { q: 'Why should you write down your expectation before you look?', options: ['To save time', 'Because you otherwise explain every strange value away', 'Because the boss wants it', 'So that nobody changes the data'], answer: 1, explain: 'Afterwards everything looks as if you had expected it.' },
    { q: 'The column "town" suddenly has 40% empty cells. Last month it was 2%. What do you do?', options: ['Fill them with "unknown" and go on', 'Delete the rows', 'Ask what has changed at the source, such as a new form', 'Nothing, since that happens'], answer: 2, explain: 'A jump has a cause, and it can often be repaired only at the source.' }
  ],
  project:
  {
    id: 'look-first-p',
    title: 'Your expectations',
    instructions: `<p>Tomorrow you get the file with all parcels of the first half of 2026: order number, town, day of sending, day of delivery, weight in kg, postage.</p>
<p>Write down <b>before</b> you see it what you expect in each column. Use what you know: the online shop had about 5,000 orders in two and a half years, and lately around 200 per month.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Rows', placeholder: 'about ...', rows: 4 }, { label: 'Order number', placeholder: '...', rows: 4 }, { label: 'Town', placeholder: '...', rows: 4 }, { label: 'Sent and delivered', placeholder: '...', rows: 4 }, { label: 'Weight', placeholder: '...', rows: 4 }, { label: 'Postage', placeholder: '...', rows: 4 }],
    checklist: ['There is a number or a range for the rows', 'I expect each order number once, and I know what a second one would mean', 'I have a rule that connects the two dates', 'I named a smallest and a largest weight', 'I thought about which cells may be empty'],
    model: `<p><b>Rows.</b> About 1,000 to 1,300: six months with 170 to 220 orders.</p>
<p><b>Order number.</b> Never empty. Each once. If one appears twice, the order was probably sent in two parcels. That would be right and would change the grain.</p>
<p><b>Town.</b> Five different towns. More than five means typing errors.</p>
<p><b>Sent and delivered.</b> Sent is never empty and lies between 1 January and 30 June. Delivered is empty for parcels on the way, mostly from the last days of June. If it is there, it is never before "sent".</p>
<p><b>Weight.</b> From 0.1 kg (seeds) to perhaps 20 kg (potting soil). 0 or 2,000 would be mistakes, 2,000 probably grams.</p>
<p><b>Postage.</b> A few fixed values, such as 3.90, 5.90 and 8.90. If I see 200 different ones, I haven't understood something.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
