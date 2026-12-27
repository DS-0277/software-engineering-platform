window.LESSONS.push({
  id: 'fix-dashboards',
  title: 'Fix-it set',
  summary: 'Three dashboards to redesign.',
  sections: [
    {
      heading: 'Three patients',
      html: `
<p>All three pages show <b>right</b> numbers, and still nobody uses them. For each one, first ask the sentence from lesson 20.1: who looks when, to decide what? Then change as little as necessary.</p>
`
    },
    {
      heading: 'A list for the last look',
      html: `
<ol><li>Does the title say what it is about, and the date of the data?</li><li>Does the most important number stand at the top, with a comparison?</li><li>Does every chart have a reason? What if I leave it out?</li><li>Are the bars sorted, does the axis begin at zero, does the colour mean something?</li><li>Can one see which filters are active, and reset them?</li><li>Does it work on the phone and without colours?</li><li>Is it open within three seconds?</li><li>Is there a name for questions?</li></ol>
`,
      tip: 'Print the page in black and white and give it to somebody who wasn\'t there. If they can tell you what it says, it is finished.'
    }
  ],
  exercises: [
    {
      id: 'fix-dashboards-1',
      title: 'Patient 1: The Christmas tree',
      instructions: `<p>Rosa: "Colourful, but I don't know what to look at." Eight visuals, no comparison, the total at the bottom.</p>
<ol><li>Remove the <b>donut</b>, the <b>pie</b> and the <b>treemap</b>: all three show the same as the bars.</li><li>Bring the KPI (<code>k1</code>) to the top: from the top 0. Give it the comparison <code>Last year</code>.</li><li>Sort the bars (<code>b1</code>), largest first.</li><li>Nothing overlaps.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { place: true, measure: false }, pages: [{ name: 'All my numbers', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'd1', type: 'donut', x: 0, y: 0, w: 4, h: 5, rows: ['Products[category]'], values: ['Total sales'] }, { id: 'p1', type: 'pie', x: 4, y: 0, w: 4, h: 5, rows: ['Shops[shop]'], values: ['Total sales'] }, { id: 't1', type: 'treemap', x: 8, y: 0, w: 4, h: 5, rows: ['Products[category]'], values: ['Total sales'] }, { id: 'b1', type: 'bar', x: 0, y: 5, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'] }, { id: 'c1', type: 'column', x: 6, y: 5, w: 6, h: 6, rows: ['Shops[shop]'], values: ['Total sales'] }, { id: 'l1', type: 'line', x: 0, y: 11, w: 12, h: 5, rows: ['Date[Month]'], values: ['Total sales'] }, { id: 'k1', type: 'kpi', x: 0, y: 16, w: 12, h: 3, values: ['Total sales'] }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'The three round and coloured ones are gone', f: function (s, h) { return (!h.id('d1') && !h.id('p1') && !h.id('t1')); } },
      { t: 'The KPI at the top, with last year', f: function (s, h) { return (h.id('k1').y === 0 && (h.id('k1').values || []).join() === 'Total sales,Last year'); } },
      { t: 'Sorted bars', f: function (s, h) { return ((h.id('b1').sort || {}).desc === true); } },
      { t: 'Nothing overlaps', f: function (s, h) { return (!h.overlap() && !h.id('d1')); } }
    ],
      hint: 'Remove first, then move: the KPI to 0 from the top. The others may stay where they are.',
      solution: `remove d1
remove p1
remove t1
move k1 0 0 12 3
set k1 { values: ['Total sales', 'Last year'], title: 'Sales, against last year' }
set b1 { sort: { by: 'Total sales', desc: true } }`
    },
    {
      id: 'fix-dashboards-2',
      title: 'Patient 2: The table cemetery',
      instructions: `<p>Omar: "This is a spreadsheet in the browser." One huge table with 37 rows and seven columns. He wants to see: <b>which products are falling?</b></p>
<ol><li>Replace it with a small table: <code>Products[product]</code> with <code>Total sales</code>, <code>Last year</code> and <code>Growth</code>, sorted by <code>Growth</code>, smallest first, only the 10 worst.</li><li>Add columns by <code>Products[category]</code> with <code>Total sales</code> and <code>Last year</code>.</li><li>The title of the table says what it shows ("falling", "decline" or "less than last year").</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { measure: false }, pages: [{ name: 'Products', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 't1', type: 'table', x: 0, y: 0, w: 12, h: 12, rows: ['Products[category]', 'Products[product]'], values: ['Total sales', 'Last year', 'Growth', 'Orders', 'Average order', 'Gross profit', 'Return rate'] }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'A small table of the ten with the least growth', f: function (s, h) { return (h.visual((v) => v.type === 'table' && (v.rows || []).includes('Products[product]') && (v.values || []).length <= 3 && (v.values || []).includes('Growth') && v.top === 10 && (v.sort || {}).by === 'Growth' && v.sort.desc === false)); } },
      { t: 'Categories compared with last year', f: function (s, h) { return (h.visual((v, on) => v.type === 'column' && on(v, 'Products[category]') && on(v, 'Total sales') && on(v, 'Last year'))); } },
      { t: 'A title that says it', f: function (s, h) { return (h.visuals().some((v) => v.type === 'table' && /fall|declin|less|drop|down/i.test(v.title || ''))); } }
    ],
      ask: [
      { q: 'Tess misses the gross profit and the returns of all products. What do you do?', options: [['Give her a second page "All products", linked from here', 'Another reader, another question, another page.'], ['She should ask Omar', 'Her question is justified, too.'], ['Put everything back', 'Then Omar\'s question disappears again.']], answer: 0 }
    ],
      hint: 'To sort by <code>Growth</code>, click the head of its column in the table.',
      solution: `set t1 { rows: ['Products[product]'], values: ['Total sales', 'Last year', 'Growth'], sort: { by: 'Growth', desc: false }, top: 10, h: 7, title: 'The ten products that fall the most' }
visual { id: 'c1', type: 'column', x: 0, y: 7, w: 12, h: 6, rows: ['Products[category]'], values: ['Total sales', 'Last year'] }`
    },
    {
      id: 'fix-dashboards-3',
      title: 'Patient 3: The secret filter',
      instructions: `<p>Milo: "According to this page, my shop only sold $2,446 this year!" The page shows sales of Station Road. But something is filtered, and nobody can see it: a selection and a page filter from the last meeting.</p>
<ol><li>Find and remove the filter that doesn't belong here.</li><li>Clear the selection in the bars.</li><li>Add a card with <code>Headline</code>, so that it is always visible what is shown.</li><li>Save the clean state as the bookmark <b>Reset</b>.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { bookmarks: true }, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Headline: ['SELECTEDVALUE(Shops[shop], "All shops") & ", " & SELECTEDVALUE(Products[category], "all categories") & ", " & SELECTEDVALUE(Date[Year], "all years")', ''] }, pages: [{ name: 'Station Road', filters: { 'Shops[shop]': ['Station Road'], 'Date[Year]': [2026], 'Products[supplier]': ['Kiln & Co'] }, visuals: [{ id: 'k1', type: 'kpi', x: 0, y: 0, w: 5, h: 3, values: ['Total sales', 'Last year'], title: 'Sales, against last year' }, { id: 'b1', type: 'bar', x: 0, y: 3, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'] }, { id: 'l1', type: 'column', x: 6, y: 3, w: 6, h: 6, rows: ['Date[Month]'], values: ['Total sales'] }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])
pick b1 Pots`,
      goals: [
      { t: 'The filter on the supplier is gone, shop and year are still there', f: function (s, h) { return (!h.page('Station Road').filters['Products[supplier]'] && !!h.page('Station Road').filters['Shops[shop]'] && !!h.page('Station Road').filters['Date[Year]']); } },
      { t: 'Nothing is selected any more', f: function (s, h) { return (!h.picked('b1')); } },
      { t: 'A card with the headline', f: function (s, h) { return (h.visual((v, on) => v.type === 'card' && on(v, 'Headline'))); } },
      { t: 'The clean state as the bookmark Reset', f: function (s, h) { return (Object.keys(h.marks).some((k) => /^reset$/i.test(k) && !Object.keys(h.marks[k].picks || {}).length && !(h.marks[k].filters || {})['Products[supplier]'])); } }
    ],
      ask: [
      { q: 'How do you prevent this next time?', options: [['A reminder to Milo', 'Milo did nothing wrong.'], ['Forbid filters', 'Filters are the point of the report.'], ['The headline is always visible, there is a button Reset, and the page is published with the clean state', 'The page has to say itself what it shows.']], answer: 2 }
    ],
      solution: `filter Products[supplier] off
pick b1 Pots
visual { id: 'h1', type: 'card', x: 5, y: 0, w: 7, h: 3, values: ['Headline'] }
bookmark Reset`
    }
  ],
  quiz: [
    { q: 'A page shows the same numbers as a donut, a pie, a treemap and bars. What remains?', options: ['The donut', 'The bars', 'All, for variety', 'The treemap'], answer: 1, explain: 'They are compared most easily.' },
    { q: 'Two readers have different questions. What do you build?', options: ['One page with everything', 'Two pages, each for its question', 'Nothing', 'Two data models'], answer: 1, explain: 'The model is shared, the pages are not.' },
    { q: 'Milo sees far too small numbers. What do you check first?', options: ['The model', 'Active filters and selections on the page', 'His glasses', 'The till'], answer: 1, explain: 'It is the most common reason of all.' }
  ],
  project:
  {
    id: 'fix-dashboards-p',
    title: 'The dashboard for Rosa',
    instructions: `<p>Now everything together, from an empty page. <b>Rosa looks at it every Monday morning, to decide which shop she calls.</b></p>
<ol><li>A page with the name <b>Monday</b>, filtered to 2026.</li><li>At the top: two KPIs, sales against <code>Last year</code> and sales against <code>Target sum</code>, and a card with <code>Return rate</code>.</li><li>A <b>line</b> by month with <code>Total sales</code> and <code>Last year</code>.</li><li><b>Columns</b> or <b>bars</b> by shop with <code>Total sales</code> and <code>Target sum</code>.</li><li>A <b>slicer</b> with the months.</li><li>Each chart has a title, the KPI and charts have an alternative text, nothing overlaps, and there are at most 8 visuals.</li></ol>`,
    kind: 'bi',
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { place: true, page: true, alt: true, bookmarks: true, phone: true }, pages: [{ name: 'Page 1', filters: {}, visuals: [] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
    { t: 'The page Monday, filtered to 2026', f: function (s, h) { return (!!h.page('Monday') && (h.page('Monday').filters['Date[Year]'] || []).join() === '2026'); } },
    { t: 'Two KPIs and the return rate in the top row', f: function (s, h) { return (['Total sales,Last year', 'Total sales,Target sum'].every((k) => h.visual((v) => v.type === 'kpi' && v.y === 0 && (v.values || []).join() === k)) && h.visual((v, on) => v.type === 'card' && v.y === 0 && on(v, 'Return rate'))); } },
    { t: 'The line with last year', f: function (s, h) { return (h.visual((v, on) => v.type === 'line' && on(v, 'Total sales') && on(v, 'Last year') && (v.rows || []).some((r) => /month/i.test(r)))); } },
    { t: 'Shops against their target', f: function (s, h) { return (h.visual((v, on) => /column|bar/.test(v.type) && on(v, 'Shops[shop]') && on(v, 'Total sales') && on(v, 'Target sum'))); } },
    { t: 'A slicer with the months', f: function (s, h) { return (h.visual((v, on) => v.type === 'slicer' && on(v, 'Date[Month]'))); } },
    { t: 'Titles and alternative texts', f: function (s, h) { return (h.visuals().filter((v) => /kpi|line|column|bar/.test(v.type)).length >= 4 && h.visuals().filter((v) => /kpi|line|column|bar/.test(v.type)).every((v) => (v.title || '').length > 5 && (v.alt || '').length >= 20)); } },
    { t: 'At most 8, and nothing overlaps', f: function (s, h) { return (h.visuals().length >= 6 && h.visuals().length <= 8 && !h.overlap()); } }
  ],
    solution: `page Monday
filter Date[Year] in 2026
visual { id: 'a', type: 'kpi', x: 0, y: 0, w: 4, h: 3, values: ['Total sales', 'Last year'], title: 'Sales, against last year', alt: 'Sales in 2026 compared with the same period of 2025.' }
visual { id: 'b', type: 'kpi', x: 4, y: 0, w: 4, h: 3, values: ['Total sales', 'Target sum'], title: 'Sales, against the target', alt: 'Sales in 2026 compared with the target of all shops.' }
visual { id: 'c', type: 'card', x: 8, y: 0, w: 4, h: 3, values: ['Return rate'] }
visual { id: 's', type: 'slicer', x: 0, y: 3, w: 12, h: 3, rows: ['Date[Month]'] }
visual { id: 'l', type: 'line', x: 0, y: 6, w: 7, h: 6, rows: ['Date[Month]'], values: ['Total sales', 'Last year'], title: 'Every month is above last year', alt: 'Sales by month in 2026 and 2025. All six months are above last year.' }
visual { id: 'd', type: 'column', x: 7, y: 6, w: 5, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Target sum'], title: 'Which shop is below its target?', alt: 'Sales by shop compared with the target. Station Road is far below.' }`
  }
});
