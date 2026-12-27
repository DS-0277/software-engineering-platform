window.LESSONS.push({
  id: 'number-cards',
  title: 'Number cards',
  summary: 'A number, its comparison and its direction.',
  sections: [
    {
      heading: 'A number alone says nothing',
      html: `
<p>"Sales: $17,814." Good? Bad? A card needs four things:</p>
<ol><li><b>Name</b>: what is it, in words of the reader</li><li><b>Value</b>: rounded sensibly: $17.8K, not $17,814.35</li><li><b>Comparison</b>: with last year, the target, or the usual level</li><li><b>Direction</b>: better or worse? By sign, arrow <b>and</b> colour, never by colour alone</li></ol>
<p>And a small extra that costs nothing: a tiny line of the last twelve months (a <b>sparkline</b>). It shows whether the value is an exception.</p>
`
    },
    {
      heading: 'Which direction is good?',
      html: `
<p>For sales, up is good. For returns, late parcels and costs, <b>down</b> is good. Many tools paint each rise green. Then an increase in returns shines in the friendliest colour. Turn it round for such numbers.</p>
`
    },
    {
      heading: 'Rounding',
      html: `
<p>People can keep two or three digits. <b>$17.8K</b> is remembered, $17,814.35 is read and forgotten. The exact value belongs in the tooltip or the table below. Exception: if the number has to match something, such as a bill.</p>
`,
      tip: 'Write the comparison in words: "+12% on June last year". A bare "+12%" always makes somebody ask: compared with what?'
    }
  ],
  exercises: [
    {
      id: 'number-cards-1',
      title: 'Which card?',
      instructions: `<p>Which one would you give to Rosa?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '**RETRATE_LM** 0.0314159', why: 'Nobody understands the name, and nobody needs so many digits.' },
      { text: '**Returned lines** 3.1%, ▲ 0.4 points on June last year, in red', why: 'Name, value, comparison, direction, and the colour fits the meaning.' },
      { text: '**Returns** 3%', why: 'Compared with what?' },
      { text: '**Return rate** 3.1% ▲ in green', why: 'Rising returns aren\'t good news.' }
    ],
      answer: 1,
      explain: 'Name, value, comparison, direction.'
    }
  ],
  quiz: [
    { q: 'What is missing on the card "Sales: $17,814"?', options: ['More decimals', 'A comparison', 'A chart', 'The logo'], answer: 1, explain: 'Without a comparison, nobody knows whether to be pleased.' },
    { q: 'Late parcels rose from 3% to 5%. Which colour does the arrow get?', options: ['Green, because it goes up', 'The colour for "worse", and also a sign, because not everyone sees colours', 'Blue', 'None'], answer: 1, explain: 'Direction and judgement are two things.' },
    { q: 'How precise should the value on a card be?', options: ['To the cent', 'Two or three digits, the exact value in the tooltip', 'Only thousands', 'As the database has it'], answer: 1, explain: 'Except where it has to match a document.' }
  ],
  project:
  {
    id: 'number-cards-p',
    title: 'A row of four',
    instructions: `<p>Build the top row of the dashboard for June 2026.</p>
<ol><li>Four visuals in <b>one</b> row (from the top: 0), each with the width 3, no overlap.</li><li>KPI <code>Total sales</code> with <code>Last year</code>, KPI <code>Total sales</code> with <code>Target sum</code>, KPI <code>Average order</code> with its value of last year.</li><li>A <b>card</b> with <code>Return rate</code>.</li><li>Below: columns by <code>Shops[shop]</code> with <code>Total sales</code> and <code>Target sum</code>.</li></ol>`,
    kind: 'bi',
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { place: true, measure: false },
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
    { t: 'Four in the top row, each 3 wide', f: function (s, h) { return (h.visuals().filter((v) => v.y === 0 && v.w === 3).length === 4 && !h.overlap()); } },
    { t: 'Three KPIs and the return rate', f: function (s, h) { return (h.visuals().filter((v) => v.type === 'kpi' && (v.values || []).length === 2).length >= 3 && h.visual((v, on) => v.type === 'card' && on(v, 'Return rate'))); } },
    { t: 'Sales and target by shop below', f: function (s, h) { return (h.visual((v, on) => v.type === 'column' && v.y > 0 && on(v, 'Shops[shop]') && on(v, 'Total sales') && on(v, 'Target sum'))); } }
  ],
    ask: [
    { q: 'Which shop missed its target in June?', options: [['All of them', 'Look at the first pair of columns.'], ['Online', 'It is above: 5,079 against 4,950.'], ['Mill Lane and Station Road, both by about 4%', '4,076 against 4,250, and 2,962 against 3,100. Harbour Street and Online made up for most of it.']], answer: 2 }
  ],
    solution: `visual { id: 'a', type: 'kpi', x: 0, y: 0, w: 3, h: 4, values: ['Total sales', 'Last year'], title: 'Sales, against last year' }
visual { id: 'b', type: 'kpi', x: 3, y: 0, w: 3, h: 4, values: ['Total sales', 'Target sum'], title: 'Sales, against the target' }
visual { id: 'c', type: 'kpi', x: 6, y: 0, w: 3, h: 4, values: ['Average order', 'Average order last year'], title: 'Average order' }
visual { id: 'd', type: 'card', x: 9, y: 0, w: 3, h: 4, values: ['Return rate'] }
visual { id: 'e', type: 'column', x: 0, y: 4, w: 12, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Target sum'] }`
  }
});
