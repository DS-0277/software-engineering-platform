window.LESSONS.push({
  id: 'visual-calculations',
  title: 'Visual calculations',
  summary: 'Calculating on what the chart shows.',
  sections: [
    {
      heading: 'A calculation that lives in the chart',
      html: `
<p>Sometimes you need something only in <b>one</b> chart: a running total, the difference to the previous column, a moving average. With measures this becomes complicated. <b>Visual calculations</b> don't work on the model, but on the small table behind the chart, like formulas in a spreadsheet:</p>
<div class="tbl"><table><tr><th>You write</th><th>You get</th></tr><tr><td><code>RUNNINGSUM([Total sales])</code></td><td>the running total</td></tr><tr><td><code>PREVIOUS([Total sales])</code></td><td>the value of the row before</td></tr><tr><td><code>[Total sales] - PREVIOUS([Total sales])</code></td><td>the change</td></tr><tr><td><code>MOVINGAVERAGE([Total sales], 3)</code></td><td>the average of three rows</td></tr><tr><td><code>DIVIDE([Total sales], COLLAPSEALL([Total sales], ROWS))</code></td><td>the share of the total</td></tr></table></div>
`
    },
    {
      heading: 'When a measure, when a visual calculation?',
      html: `
<div class="tbl"><table><tr><th>Measure</th><th>Visual calculation</th></tr><tr><td>used in many places</td><td>only in this one chart</td></tr><tr><td>sees the whole model</td><td>sees only what the chart shows</td></tr><tr><td>right under every filter</td><td>depends on the order and the rows of the chart</td></tr><tr><td>belongs into the dictionary</td><td>is a helper</td></tr></table></div>
<p>If you copy the same visual calculation for the third time, make a measure of it.</p>
`,
      tip: 'If you sort the chart differently, a running total changes. This is wanted: it follows the picture.'
    }
  ],
  exercises: [
    {
      id: 'visual-calculations-1',
      title: 'Pareto in a chart',
      instructions: `<p>Which products make 80% of the sales? The table is sorted by sales.</p>
<ol><li>Visual calculation <code>So far</code> = the running total.</li><li>Visual calculation <code>So far, share</code> = the running total divided by the total: <code>DIVIDE(RUNNINGSUM([Total sales]), COLLAPSEALL([Total sales], ROWS))</code>.</li><li>Look at where 80% is reached.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, can: { calcs: true, measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 11, rows: ['Products[product]'], values: ['Total sales'], sort: { by: 'Total sales', desc: true }, format: { 'So far, share': '0%', 'So far': '#,##0' } }] }],
      goals: [
      { t: 'The running total', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /^\s*RUNNINGSUM/i.test(x))); } },
      { t: 'Its share of the total', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /DIVIDE/i.test(x) && /RUNNINGSUM/i.test(x) && /COLLAPSEALL/i.test(x))); } }
    ],
      ask: [
      { q: 'How many of the 37 products make 80% of the sales?', options: [['About 24', 'The 80-20 rule isn\'t a law of nature. At Fern & Field, sales are spread quite evenly.'], ['36', 'Look at the row in which 80% is passed.'], ['7 or 8, as in the 80-20 rule', 'They make less than half.']], answer: 0 }
    ],
      solution: `set v1 { calcs: { 'So far': 'RUNNINGSUM([Total sales])', 'So far, share': 'DIVIDE(RUNNINGSUM([Total sales]), COLLAPSEALL([Total sales], ROWS))' } }`
    },
    {
      id: 'visual-calculations-2',
      title: 'Measure or visual calculation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Measure', 'Visual calculation'],
      items: [
      { text: 'Gross margin', bucket: 'Measure', why: 'Is needed everywhere.' },
      { text: 'Numbering the rows of one table', bucket: 'Visual calculation', why: 'Only this table.' },
      { text: 'Sales last year', bucket: 'Measure', why: 'The chart may not show last year at all.' },
      { text: 'Difference between two neighbouring columns of a chart', bucket: 'Visual calculation', why: 'It only needs what is visible.' },
      { text: 'Smoothing a line in one report page', bucket: 'Visual calculation', why: 'A helper for the eye.' },
      { text: 'Number of active subscribers', bucket: 'Measure', why: 'A definition of the company.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a visual calculation see?', options: ['The whole model', 'Only the table behind its chart', 'All pages', 'The database'], answer: 1, explain: 'Therefore it can\'t look at months that aren\'t shown.' },
    { q: 'You need the same running total on eight pages. What do you do?', options: ['A measure', 'Eight visual calculations', 'A calculated column', 'A picture'], answer: 0, explain: 'One definition for all pages.' },
    { q: 'What does <code>PREVIOUS([Total sales])</code> return in the first row?', options: ['An error', 'Blank', 'The last value', 'The total'], answer: 1, explain: 'There is nothing before it.' }
  ],
  project:
  {
    id: 'visual-calculations-p',
    title: 'Two ways to the same number',
    instructions: `<p>The running total for 2025 by month, once as a measure, once as a visual calculation. Then test when they differ.</p>
<ol><li>Measure <code>YTD</code> with <code>TOTALYTD</code>.</li><li>In the table: <code>Total sales</code>, <code>YTD</code>, and the visual calculation <code>So far</code> with <code>RUNNINGSUM</code>.</li><li>Now change the order of the table: sort by <code>Total sales</code>, largest first.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, can: { calcs: true }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2025] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 9, rows: ['Date[Month]'], values: ['Total sales'] }] }],
    goals: [
    { t: 'The measure', f: function (s, h) { return (h.same('YTD', 'TOTALYTD(SUM(Sales[sales]), Date[Date])', [{ 'Date[Year]': [2025], 'Date[Month]': ['Apr'] }, { 'Date[Year]': [2025], 'Date[Month]': ['Oct'] }]) && h.on(h.id('v1'), 'YTD')); } },
    { t: 'The visual calculation', f: function (s, h) { return (Object.values(h.id('v1').calcs || {}).some((x) => /RUNNINGSUM/i.test(x))); } },
    { t: 'The table is sorted by sales', f: function (s, h) { return ((h.id('v1').sort || {}).by === 'Total sales' && h.id('v1').sort.desc === true); } }
  ],
    ask: [
    { q: 'After sorting, the two columns differ. Which one is right now?', options: [['Both: the measure adds up by the calendar, the visual calculation in the order of the rows', '"Since January" is a statement about time. "So far" is one about this table.'], ['Neither', 'Check May in both columns.'], ['Only the measure', 'Each one answers its question.']], answer: 0 }
  ],
    solution: `measure YTD = TOTALYTD([Total sales], Date[Date])
format YTD as $#,##0
set v1 { values: ['Total sales', 'YTD'], calcs: { 'So far': 'RUNNINGSUM([Total sales])' } }
set v1 { sort: { by: 'Total sales', desc: true } }`
  }
});
