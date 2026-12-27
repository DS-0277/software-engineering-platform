window.LESSONS.push({
  id: 'filters-drill',
  title: 'Filters and drill-through',
  summary: 'Slicers, hierarchies, moving from summary to detail.',
  sections: [
    {
      heading: 'From the overview to the single case',
      html: `
<p>A good report has <b>levels</b>. Above, everything at a glance. Whoever wants to know more goes down, step by step, and doesn't lose the way:</p>
<ol><li><b>Overview</b>: total and shops</li><li><b>Drill-down</b>: within a chart from category to product. A click on "Pots" shows the pots.</li><li><b>Drill-through</b>: to another page that shows everything about <b>one</b> thing, for example one shop.</li><li><b>Rows</b>: the single orders, for whoever wants to check.</li></ol>
`
    },
    {
      heading: 'Slicers',
      html: `
<ul><li>Few, and always in the same place. Two or three are enough.</li><li>With <b>few</b> values: buttons. With many: a list with search.</li><li>Choose a sensible <b>start</b>: the current year, not everything since 2024.</li><li>For date ranges, "last 7 days" is better than two calendar fields.</li><li>Never hide a filter that is active. People then read wrong numbers with full confidence.</li></ul>
`
    },
    {
      heading: 'Hierarchies',
      html: `
<p>Year, quarter, month, day. Category, product. Region, town, shop. Such chains are defined once in the model, and then work in every chart. Take care that each level belongs to <b>exactly one</b> above it. "January" belongs to many years: use the month with the year (<code>2026-01</code>), otherwise all Januaries are added up.</p>
`,
      tip: 'Let somebody who doesn\'t know the report find a single order. Where do they get stuck? There, the next level is missing.'
    }
  ],
  exercises: [
    {
      id: 'filters-drill-1',
      title: 'A page for one product',
      instructions: `<p>Build a detail page.</p>
<ol><li>A new page with the name <b>Product</b> (the + below the report, then "This page" on the right), filtered to the <code>Date[Year]</code> 2026. Without this filter, the KPI would compare three years with two.</li><li>On it: a KPI <code>Total sales</code> with <code>Last year</code>, a <b>line</b> by <code>Date[Year month]</code>, and columns by <code>Shops[shop]</code>.</li><li>On the page <b>Overview</b>, the table <code>t1</code> leads to it with a click (<b>A click opens</b>).</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { page: true, measure: false }, pages: [{ name: 'Overview', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 't1', type: 'table', x: 0, y: 0, w: 12, h: 9, rows: ['Products[product]'], values: ['Total sales', 'Growth', 'Return rate'], sort: { by: 'Total sales', desc: true } }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'The page Product with a KPI, a line and columns', f: function (s, h) { return (!!h.page('Product') && ['kpi', 'line', 'column'].every((t) => h.page('Product').visuals.some((v) => v.type === t && (v.values || []).includes('Total sales')))); } },
      { t: 'The page Product is filtered to 2026', f: function (s, h) { return (!!h.page('Product') && (h.page('Product').filters['Date[Year]'] || []).join() === '2026'); } },
      { t: 'The line runs over months with their year', f: function (s, h) { return (!!h.page('Product') && h.page('Product').visuals.some((v) => v.type === 'line' && (v.rows || []).includes('Date[Year month]'))); } },
      { t: 'A click in the table opens it', f: function (s, h) { return (h.id('t1').through === 'Product'); } }
    ],
      solution: `page Product
filter Date[Year] in 2026
visual { id: 'a', type: 'kpi', w: 4, values: ['Total sales', 'Last year'], title: 'Sales, against last year' }
visual { id: 'b', type: 'line', w: 12, rows: ['Date[Year month]'], values: ['Total sales'] }
visual { id: 'c', type: 'column', w: 12, rows: ['Shops[shop]'], values: ['Total sales'] }
go Overview
set t1 { through: 'Product' }`
    },
    {
      id: 'filters-drill-2',
      title: 'Eleven slicers',
      instructions: `<p>A report has eleven slicers, "so that everybody can filter as they like". The usage statistics say: two are used, nine never. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Add a search for slicers', why: 'That treats the symptom.' },
      { text: 'Leave them, they don\'t hurt anybody', why: 'They take space, slow down the page, and lead to wrong selections.' },
      { text: 'Keep the two, put the rest into the hidden filter pane, and see whether anybody misses them', why: 'Almost never does anybody.' },
      { text: 'Explain all eleven in a training', why: 'If a page needs a training, change the page.' }
    ],
      answer: 2,
      explain: 'Each control is a question to the reader. Ask only necessary ones.'
    }
  ],
  quiz: [
    { q: 'What is a drill-through?', options: ['A filter on the same chart', 'A jump to a detail page, filtered to what was clicked', 'A deletion', 'A kind of export'], answer: 1, explain: 'In the drill-down, you stay in the same chart.' },
    { q: 'A line with "January" on the axis shows three years added up. How do you repair it?', options: ['Use the month with its year on the axis', 'Delete two years', 'Show a pie', 'Sort alphabetically'], answer: 0, explain: 'January 2024, 2025 and 2026 are three points.' },
    { q: 'An active filter isn\'t visible on the page. What happens?', options: ['Nothing bad', 'People read numbers of a part as if they were the whole', 'The page gets faster', 'The filter switches itself off'], answer: 1, explain: 'Always show which filters are on.' }
  ],
  project:
  {
    id: 'filters-drill-p',
    title: 'Levels for a library',
    instructions: `<p>The town library wants to look at its loans. Design the levels from the overview to the single case.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The overview: which three numbers?', placeholder: '...', rows: 4 }, { label: 'Drill-down: which hierarchy?', placeholder: '...', rows: 4 }, { label: 'Drill-through: a page about what?', placeholder: '...', rows: 4 }, { label: 'Which slicers, with which start value?', placeholder: '...', rows: 4 }],
    checklist: ['Each level answers a question that arises from the one above', 'The hierarchy is clean: each element has exactly one above it', 'At most three slicers, each with a start value', 'The way back is mentioned'],
    model: `<p><b>Overview:</b> loans this month (against last year), active readers, average waiting time for reservations.</p>
<p><b>Drill-down:</b> area (children, novels, non-fiction), subject, single title.</p>
<p><b>Drill-through:</b> a page for <b>one title</b>: loans per month, number of copies, waiting list, branch. At the top the name of the title and "Back to the overview".</p>
<p><b>Slicers:</b> branch (start: all), period (start: last 12 months). No third one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
