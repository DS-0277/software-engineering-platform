window.LESSONS.push({
  id: 'tables',
  title: 'Tables are charts too',
  summary: 'Alignment, digits, sparklines, conditional colour.',
  sections: [
    {
      heading: 'When a table is right',
      html: `
<p>A table wins when people want to <b>look something up</b>, need the <b>exact value</b>, or when the columns have <b>different units</b> (sales, margin, days). It isn't a failed chart. But it needs the same care.</p>
<ol><li><b>Numbers to the right, text to the left.</b> Then the ones stand below the ones, and the size can be seen by the length.</li><li><b>The same number of decimals in a column.</b> And as few as possible: <code>34,442</code>, not <code>34,441.87</code>.</li><li><b>Units in the header</b>, not in each cell.</li><li><b>Few lines.</b> A thin one below the header, perhaps one above the total. No box around each cell.</li><li><b>An order that means something</b>: by size, not by the alphabet.</li></ol>
`
    },
    {
      heading: 'Colour and small pictures in cells',
      html: `
<ul><li><b>Conditional colour</b>: a scale from light to dark turns a table into a heatmap. Use it for <b>one</b> column or for columns of the same unit.</li><li><b>Bars in cells</b>: length and exact number in one.</li><li><b>Sparklines</b>: a tiny line without axes in a cell. Shows the shape of 24 months next to the current value.</li><li><b>Signs instead of colour alone</b>: ▲ 4% and ▼ 12%, because not everyone sees red and green.</li></ul>
<p>If every column is coloured, you are back at the beginning.</p>
`,
      tip: 'Read your table aloud: "Station Road, thirteen thousand, down by three thousand seven hundred." What you leave out when reading may often be left out in the table.'
    }
  ],
  exercises: [
    {
      id: 'tables-1',
      title: 'A table for the shop managers',
      instructions: `<p>The four managers get this table each month. Make it readable.</p>
<ol><li><code>D2:D5</code>: the change in <b>percent</b>, formatted as <code>0%</code>.</li><li><code>E2:E5</code>: a sign: <code>▲</code> if the change is at least +2%, <code>▼</code> if it is at most −2%, otherwise <code>■</code>.</li><li>Colour <code>D2:D5</code> as a scale.</li><li><code>A7</code>: a headline in one sentence with the most important finding.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | H1 2025 ($) | H1 2026 ($) | Change | Sign
Harbour Street | 32977 | 34442
Online | 20387 | 32201
Mill Lane | 25079 | 26018
Station Road | 17146 | 13436
.
.
!format B2:C5 #,##0
!width A 340
!width B 110
!width C 110
!input D2:E5
!input A7`,
      tools: ['sort', 'format', 'colour'],
      goals: [
      { t: 'The change in percent', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('D' + r, '=C' + r + '/B' + r + '-1')) && h.fmt('D2') === '0%' && h.fmt('D5') === '0%'); } },
      { t: 'The signs', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.f('E' + r)[0] === '=' && h.v('E' + r) === (h.v('D' + r) >= 0.02 ? '▲' : h.v('D' + r) <= -0.02 ? '▼' : '■'))); } },
      { t: 'A colour scale on the change', f: function (s, h) { return ((h.rule() || []).some((q) => q.R.c1 === 3 && JSON.stringify(q).includes('scale'))); } },
      { t: 'A headline with a number', f: function (s, h) { return (/\d/.test(String(h.v('A7'))) && String(h.v('A7')).length > 20); } }
    ],
      hint: '<code>=IF(D2&gt;=0.02, "▲", IF(D2&lt;=-0.02, "▼", "■"))</code>',
      solution: `D2: =C2/B2-1
fill D2 to D3:D5
format D2:D5 as 0%
E2: =IF(D2>=0.02,"▲",IF(D2<=-0.02,"▼","■"))
fill E2 to E3:E5
colour D2:D5 scale
A7: Online grew by 58%, Station Road lost 22%`
    },
    {
      id: 'tables-2',
      title: 'Digits',
      instructions: `<p>The average order is 26.8716 dollars, the target is 27. What do you write in the table?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '27', why: 'Then it looks as if the target had been reached.' },
      { text: 'about 30', why: 'Too rough for this comparison.' },
      { text: '26.8716', why: 'Nobody needs hundredths of a cent.' },
      { text: '26.87, with the target 27.00 beside it', why: 'Two decimals as with money, and the same number in both columns.' }
    ],
      answer: 3,
      explain: 'As few digits as possible, but enough to see the difference that matters.'
    }
  ],
  quiz: [
    { q: 'How are numbers in a table aligned?', options: ['Centred', 'To the left', 'To the right, with the same number of decimals', 'It doesn\'t matter'], answer: 2, explain: 'Then longer means larger.' },
    { q: 'When is a table better than a chart?', options: ['When there are few values', 'When people look up exact values or the units differ', 'When the data is boring', 'Never'], answer: 1, explain: 'Looking up and comparing patterns are two different jobs.' },
    { q: 'Red and green cells show good and bad. What is missing?', options: ['Yellow', 'A sign or a word for people who can\'t tell red from green', 'More red', 'A legend'], answer: 1, explain: '▲ and ▼ work in black and white as well.' }
  ],
  project:
  {
    id: 'tables-p',
    title: 'From chart to table and back',
    instructions: `<p>Rosa gets this every month: a line chart with 12 products and 30 months, in which she looks for the current value of her favourites. She holds a ruler to the screen.</p>
<p>Write a suggestion.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What Rosa really wants to do', placeholder: '...', rows: 4 }, { label: 'Your table: columns, order, format', placeholder: '...', rows: 4 }, { label: 'What stays a chart?', placeholder: '...', rows: 4 }],
    checklist: ['The job (looking up values) is named', 'The table has at most 6 columns, with units and alignment', 'The trend isn\'t lost: sparkline or a sign', 'The order of the rows has a reason'],
    model: `<p><b>What Rosa wants.</b> To look up: how much did we sell of this product last month, and is it more or less than usual?</p>
<p><b>The table.</b> Product (left) | Last month in $ (right, no decimals) | Same month last year in $ | Change in % with ▲▼ | 24 months as a sparkline. Sorted by last month, largest first. The largest change in each direction in colour, nothing else.</p>
<p><b>What stays a chart.</b> One line for all products together, above the table: here it is about the shape.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
