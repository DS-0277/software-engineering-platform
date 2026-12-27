window.LESSONS.push({
  id: 'calculate',
  title: 'CALCULATE',
  summary: 'Adding, replacing and removing filters.',
  sections: [
    {
      heading: 'Change the glass, then calculate',
      html: `
<p><code>CALCULATE</code> is the only function that changes the filter context. It takes a measure and then filters:</p>
<p><code>Pots sales = CALCULATE([Total sales], Products[category] = "Pots")</code></p>
<p>It works in this order:</p>
<ol><li>Take the panes that are there already.</li><li><b>Exchange</b> the ones on the columns named. Were you just looking at "Tools"? This pane is taken out, "Pots" comes in.</li><li>Now calculate the measure.</li></ol>
`
    },
    {
      heading: 'Adding, replacing, removing',
      html: `
<div class="tbl"><table><tr><th>You write</th><th>What happens</th></tr><tr><td><code>Products[category] = "Pots"</code></td><td>replaces a filter on category, others stay</td></tr><tr><td><code>KEEPFILTERS(Products[category] = "Pots")</code></td><td>is added: "and also pots"</td></tr><tr><td><code>REMOVEFILTERS(Products[category])</code></td><td>takes the filter on category away</td></tr><tr><td><code>REMOVEFILTERS(Products)</code></td><td>takes away all filters on the table</td></tr><tr><td><code>ALL(Products)</code></td><td>the same, older way of writing</td></tr><tr><td><code>ALLSELECTED(Products)</code></td><td>takes away what comes from the visual, keeps the slicers</td></tr></table></div>
<p>Several filters, separated by commas, are joined with <b>and</b>. For <b>or</b> on one column: <code>Products[category] IN { "Pots", "Tools" }</code>.</p>
`
    },
    {
      heading: 'Two everyday patterns',
      html: `
<ul><li><b>A part</b>: <code>Online sales = CALCULATE([Total sales], Shops[shop] = "Online")</code>, and from it the share of online.</li><li><b>Compared with everything</b>: <code>DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Shops)))</code>.</li></ul>
`,
      tip: 'Name the measure after what it does with the filters: "Pots sales" (always pots) is something else than "Sales, pots only".'
    }
  ],
  exercises: [
    {
      id: 'calculate-1',
      title: 'Online, everywhere',
      instructions: `<p>Rosa wants to see the share of online <b>by category and year</b>.</p>
<ol><li><code>Online sales</code>: always Online, whatever is selected under shop.</li><li><code>Online share</code>: online sales divided by the sales of <b>all</b> shops, format <code>0%</code>.</li><li>A <b>matrix</b>: <code>Products[category]</code> in the rows, <code>Date[Year]</code> in the columns, <code>Online share</code>.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      goals: [
      { t: 'Always online', f: function (s, h) { return (h.same('Online sales', 'CALCULATE(SUM(Sales[sales]), Shops[shop] = "Online")', [{}, { 'Shops[shop]': ['Mill Lane'] }, { 'Date[Year]': [2024] }])); } },
      { t: 'The share of all shops', f: function (s, h) { return (h.same('Online share', 'DIVIDE(CALCULATE(SUM(Sales[sales]), Shops[shop] = "Online"), CALCULATE(SUM(Sales[sales]), REMOVEFILTERS(Shops)))', [{}, { 'Shops[shop]': ['Mill Lane'] }, { 'Products[category]': ['Pots'], 'Date[Year]': [2025] }]) && /%/.test(h.fmt('Online share'))); } },
      { t: 'The matrix', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Products[category]') && (v.cols || []).includes('Date[Year]') && (v.values || []).includes('Online share'))); } }
    ],
      ask: [
      { q: 'What would happen with <code>DIVIDE([Online sales], [Total sales])</code> if somebody selected Mill Lane?', options: [['The same', 'In the divisor, the filter Mill Lane would still be there.'], ['Online sales would be divided by those of Mill Lane, about 88%', 'Therefore the shops have to be removed below as well.'], ['An error', 'Unfortunately not. A wrong number.']], answer: 1 }
    ],
      solution: `measure Online sales = CALCULATE([Total sales], Shops[shop] = "Online")
format Online sales as $#,##0
measure Online share = DIVIDE([Online sales], CALCULATE([Total sales], REMOVEFILTERS(Shops)))
format Online share as 0%
visual { id: 'a', type: 'matrix', rows: ['Products[category]'], cols: ['Date[Year]'], values: ['Online share'], w: 10 }`
    },
    {
      id: 'calculate-2',
      title: 'Read it aloud',
      instructions: `<p><code>CALCULATE([Total sales], Date[Year] = 2025, REMOVEFILTERS(Shops))</code> stands in the cell "Mill Lane, 2026". What does it show?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All shops 2025', why: 'The year is replaced, the shop removed.' },
      { text: 'All shops, all years', why: 'The year is 2025 now.' },
      { text: 'Mill Lane 2026', why: 'Both filters were changed.' },
      { text: 'Mill Lane 2025', why: 'The shop was removed.' }
    ],
      answer: 0,
      explain: 'Go through the arguments one by one: replaced, added, or removed?'
    }
  ],
  quiz: [
    { q: '<code>CALCULATE([Total sales], Shops[shop] = "Online")</code> in the row "Mill Lane". What comes out?', options: ['Blank', 'Mill Lane', 'Online', 'Mill Lane and Online together'], answer: 2, explain: 'The filter on the same column is replaced.' },
    { q: 'How do you keep the existing filter and add one?', options: ['REMOVEFILTERS', 'KEEPFILTERS', 'ALL', 'FILTERIF'], answer: 1, explain: 'Then "Mill Lane and Online" remains, that is: nothing.' },
    { q: 'What does <code>ALLSELECTED</code> do differently from <code>ALL</code>?', options: ['Nothing', 'It keeps what the reader has chosen in slicers', 'It is faster', 'It only works with dates'], answer: 1, explain: 'So the percentages add up to 100% of what was selected.' }
  ],
  project:
  {
    id: 'calculate-p',
    title: 'In your own words',
    instructions: `<p>Explain <code>CALCULATE</code> to Tess, who knows spreadsheets but no DAX. In at most six sentences, with an example of Fern & Field.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your explanation', placeholder: '...', rows: 4 }, { label: 'How does it differ from SUMIFS?', placeholder: '...', rows: 4 }],
    checklist: ['There is a concrete example with a number or a cell', 'It is said that filters are changed first and then the calculation runs', 'The difference to SUMIFS: SUMIFS knows only its own conditions, CALCULATE also those from outside'],
    model: `<p>"Imagine a table of sales by category. In the row Tools, the program only sees tools. <code>CALCULATE</code> can say: for this one column, look through another window, for example always at pots. Then every row shows the $75,915 of the pots, and I can compare: tools bring less than half of that. First the window is changed, then it is added up.</p>
<p><code>SUMIFS</code> only knows the conditions that I write into it. <code>CALCULATE</code> also takes along everything that the reader has selected on the page. If Rosa chooses 2026, it is the pots of 2026, without my changing anything."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
