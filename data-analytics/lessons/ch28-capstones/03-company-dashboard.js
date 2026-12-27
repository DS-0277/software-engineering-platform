window.LESSONS.push({
  id: 'company-dashboard',
  title: 'Project 3: The company dashboard',
  summary: 'Model, measures, page and access by person, in both tools.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p><i>"I want one page for all of us. I look at everything, each manager sees only their own shop. And please, one number for 'sales', not three. Rosa"</i></p>
<p>After a talk with Rosa and the managers, you have written down:</p>
<div class="tbl"><table><tr><th>Who</th><th>When</th><th>Decides</th></tr><tr><td>Rosa</td><td>Monday, 9:00</td><td>Which shop she calls</td></tr><tr><td>Ana, Ben, Milo, Ida</td><td>Monday, 8:30</td><td>What they do this week to reach the target</td></tr></table></div>
<p>You build it in Power BI style and make the core of it once more in Tableau style. Afterwards you can answer honestly in every interview that you know both.</p>
`
    },
    {
      heading: 'The plan on one sheet',
      html: `
<p>Before you open a tool, everything should be on paper: the words, the grain, the page, the rights. The plan takes an hour and saves days.</p>
`
    },
    {
      heading: 'The order of work',
      html: `
<ol><li><b>Model:</b> connect the tables, and check the total against the books.</li><li><b>Measures:</b> few, named clearly, with a format and a description.</li><li><b>Page:</b> the most important thing at the top left. Then the comparison, then the detail.</li><li><b>Rights:</b> the role, tested as each person.</li><li><b>Acceptance:</b> let a manager use it and stay silent while they do.</li></ol>
`,
      tip: 'Build the rights before you show the page around. Once a manager has seen the sales of the others, you can\'t make them unseen.'
    }
  ],
  exercises: [
    {
      id: 'company-dashboard-1',
      title: 'Step 1: Model and measures',
      instructions: `<p>The tables are loaded, but nothing is connected.</p>
<ol><li>Connect <code>Sales</code> with <code>Shops</code>, <code>Products</code> and <code>Date</code> (by <code>order_date</code>), and <code>Targets</code> with <code>Shops</code> and <code>Date</code> (by <code>month</code>).</li><li>Measures: <b>Total sales</b>, <b>Target sum</b>, <b>Reached</b> (total sales ÷ target sum), <b>Orders</b> (each order once), <b>Margin</b> (gross profit ÷ sales).</li><li>Formats: dollars without decimals, <code>Reached</code> as <code>0%</code>, <code>Margin</code> as <code>0.0%</code>.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Targets'], rels0: [], measures: {}, can: { measure: true, relate: true }, views: ['model', 'report'], view: 'model', pages: [{ name: 'Check', visuals: [] }],
      goals: [
      { t: 'Sales is connected with three tables', f: function (s, h) { return (h.rel('Sales[shop_id]', 'Shops[shop_id]') && h.rel('Sales[product_id]', 'Products[product_id]') && h.rel('Sales[order_date]', 'Date[Date]')); } },
      { t: 'Targets hangs on Shops and Date', f: function (s, h) { return (h.rel('Targets[shop_id]', 'Shops[shop_id]') && h.rel('Targets[month]', 'Date[Date]')); } },
      { t: 'Sales, targets and orders', f: function (s, h) { return (h.same('Total sales', 'SUM(Sales[sales])') && h.same('Target sum', 'SUM(Targets[target])') && h.same('Orders', 'DISTINCTCOUNT(Sales[order_id])')); } },
      { t: 'Reached and margin', f: function (s, h) { return (h.same('Reached', 'DIVIDE(SUM(Sales[sales]), SUM(Targets[target]))') && h.same('Margin', 'DIVIDE(SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), SUM(Sales[sales]))')); } },
      { t: 'Formats with $ and %', f: function (s, h) { return (/\$/.test(h.fmt('Total sales')) && /\$/.test(h.fmt('Target sum')) && /%/.test(h.fmt('Reached')) && /0\.0%/.test(h.fmt('Margin'))); } },
      { t: 'The total agrees with the books: $448,235', f: function (s, h) { return (h.has('Total sales') && Math.round(h.v('[Total sales]')) === 448235); }, keep: true }
    ],
      hint: '<code>Margin</code>: <code>DIVIDE([Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), [Total sales])</code>',
      solution: `relate Sales[shop_id] > Shops[shop_id]
relate Sales[product_id] > Products[product_id]
relate Sales[order_date] > Date[Date]
relate Targets[shop_id] > Shops[shop_id]
relate Targets[month] > Date[Date]
measure Total sales = SUM(Sales[sales])
format Total sales as $#,##0
measure Target sum = SUM(Targets[target])
format Target sum as $#,##0
measure Orders = DISTINCTCOUNT(Sales[order_id])
format Orders as #,##0
measure Reached = DIVIDE([Total sales], [Target sum])
format Reached as 0%
measure Margin = DIVIDE([Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), [Total sales])
format Margin as 0.0%`
    },
    {
      id: 'company-dashboard-2',
      title: 'Step 2: One role for all managers',
      instructions: `<p>The column <code>Manager</code> in <code>Shops</code> holds the login name of each manager.</p>
<ol><li>Create the role <b>Managers</b>: <code>Shops[Manager] = USERPRINCIPALNAME()</code></li><li>Look as <b>Milo</b>, as <b>Ida</b> and as <b>Rosa</b> (she is in no role in this exercise and sees everything).</li><li>Finish as <b>Ida</b>.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], Reached: ['DIVIDE([Total sales], [Target sum])', '0%'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Margin: ['DIVIDE([Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), [Total sales])', '0.0%'] }, columns: { Shops: { Manager: 'SWITCH(Shops[shop], "Harbour Street", "ana@fernfield.example", "Mill Lane", "ben@fernfield.example", "Station Road", "milo@fernfield.example", "ida@fernfield.example")' } }, users: { Ana: ['Managers', 'ana@fernfield.example'], Ben: ['Managers', 'ben@fernfield.example'], Milo: ['Managers', 'milo@fernfield.example'], Ida: ['Managers', 'ida@fernfield.example'], Rosa: [null, 'rosa@fernfield.example'] }, can: { roles: true, measure: false }, pages: [{ name: 'Test', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'k1', type: 'card', x: 0, y: 0, w: 4, h: 3, values: ['Total sales'] }, { id: 'k2', type: 'card', x: 4, y: 0, w: 4, h: 3, values: ['Target sum'] }, { id: 't1', type: 'table', x: 0, y: 3, w: 12, h: 5, rows: ['Shops[shop]'], values: ['Total sales', 'Target sum', 'Reached'] }] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'The role asks who is looking', f: function (s, h) { return (Object.values(h.roles).some((r) => /USERPRINCIPALNAME\s*\(\s*\)/i.test(Object.values(r).join(' ')))); } },
      { t: 'Milo sees only Station Road, also for the targets', f: function (s, h) { return (Math.round(h.asRole('Milo', '[Total sales]') / 100) === 762 && Math.round(h.asRole('Milo', '[Target sum]')) === 80400); } },
      { t: 'Ida sees only Online, Rosa everything', f: function (s, h) { return (Math.round(h.asRole('Ida', '[Total sales]') / 100) === 1027 && Math.round(h.asRole('Rosa', '[Total sales]')) === 448235); } },
      { t: 'At the end, you look as Ida', f: function (s, h) { return (h.as === 'Ida'); } }
    ],
      ask: [
      { q: 'Why do the targets of the other shops disappear as well, though the role only stands on <code>Shops</code>?', options: [['<code>Shops</code> filters <code>Targets</code> through the relationship, just as it filters <code>Sales</code>', 'That is why one role on the right table is enough.'], ['Because targets are secret', 'The tool doesn\'t know that.'], ['Targets has its own hidden role', 'There is only this one.']], answer: 0 }
    ],
      solution: `role Managers {"Shops": "Shops[Manager] = USERPRINCIPALNAME()"}
as Milo
as Ida`
    },
    {
      id: 'company-dashboard-3',
      title: 'Step 3: The core of it in Tableau',
      instructions: `<p>The same task in the other tool. The data has a column <code>manager</code>, and Rosa is in the group <code>Owners</code>.</p>
<ol><li><b>May see</b> = <code>[manager] = USERNAME() OR ISMEMBEROF('Owners')</code>. Both sheets are filtered to <b>True</b>, and to the year 2026.</li><li>Sheet <b>Shops</b>: sales by <code>shop</code>, sorted, with a label. Sheet <b>Months</b>: sales by month as a point in time.</li><li>Dashboard <b>Company</b> with both sheets, without overlaps. A click in <b>Shops</b> filters <b>Months</b>.</li><li>Finish as <b>Milo</b>.</li></ol>`,
      kind: 'tableau',
      data: function (F) { var M = { 'Harbour Street': 'Ana', 'Mill Lane': 'Ben', 'Station Road': 'Milo', Online: 'Ida' }; return { Sales: F.sales().map(function (r) { return { order_id: r.order_id, shop: r.shop, manager: M[r.shop], category: r.category, date: r.date, sales: r.sales }; }) }; }, users: { Ana: ['Managers'], Ben: ['Managers'], Milo: ['Managers'], Ida: ['Managers'], Rosa: ['Owners'] }, can: { user: true, dash: true, sheets: true, calc: true }, sheets: [{ name: 'Shops' }],
      goals: [
      { t: 'The rule with user name and group', f: function (s, h) { return (h.uses('May see', 'USERNAME()') && h.uses('May see', "ISMEMBEROF('Owners')")); } },
      { t: 'Both sheets are filtered: only allowed rows, only 2026', f: function (s, h) { return (['Shops', 'Months'].every((n) => h.sheet(n) && h.filter('YEAR(date)', n) && ((h.filter('May see', n) || {}).isTrue || ((h.filter('May see', n) || {}).in || []).join() === 'true'))); } },
      { t: 'Sales by shop, and the course by month', f: function (s, h) { return (h.on('rows', 'shop', 'Shops') && h.on('cols', 'SUM(sales)', 'Shops') && h.on('label', 'SUM(sales)', 'Shops') && h.sorted('shop', 'SUM(sales)', 'Shops') && h.on('cols', 'MONTH(date)~', 'Months') && h.on('rows', 'SUM(sales)', 'Months')); } },
      { t: 'The dashboard with a click', f: function (s, h) { return (!!h.board('Company') && ['Shops', 'Months'].every((n) => h.item((i) => i.sheet === n, 'Company')) && !h.overlap('Company') && h.action('filter', 'Shops')); } },
      { t: 'Milo sees one shop', f: function (s, h) { return (h.user === 'Milo' && h.members('shop', 'Shops').join() === 'Station Road'); } }
    ],
      hint: 'A new sheet has no filters. So set both of them on each sheet. In real projects, <code>May see</code> belongs into the filter of the data source.',
      solution: `calc May see = [manager] = USERNAME() OR ISMEMBEROF('Owners')
go Shops
rows shop
cols SUM(sales)
label SUM(sales)
filter YEAR(date) in 2026
filter May see true
sort shop by SUM(sales) desc
sheet Months
cols MONTH(date)~
rows SUM(sales)
filter YEAR(date) in 2026
filter May see true
dash Company
put { sheet: 'Shops', x: 0, y: 0, w: 5, h: 8 }
put { sheet: 'Months', x: 5, y: 0, w: 7, h: 8 }
action filter from Shops { field: 'shop' }
as Milo`
    }
  ],
  quiz: [
    { q: 'In which order do you build a dashboard?', options: ['Page, measures, model', 'Model, measures, page, rights, then a test with a real reader', 'Rights at the very end, after sending the link', 'Colours first'], answer: 1, explain: 'Each step stands on the one before.' },
    { q: 'You change a role. What do you test?', options: ['Nothing, the formula is short', 'Only as Rosa', 'As each kind of person: a manager, the owner, and somebody in no role', 'Only as yourself'], answer: 2, explain: 'As the author, you often see everything and notice nothing.' },
    { q: 'The same page is needed in Power BI and in Tableau. What can both share?', options: ['The DAX measures', 'The clean tables, the definitions and the plan', 'The role', 'The visuals'], answer: 1, explain: 'That is why the plan is on paper and the cleaning in the query or database.' }
  ],
  project:
  {
    id: 'company-dashboard-p',
    title: 'Step 4: The page for all of us',
    instructions: `<p>Model, measures and role are finished. Build the page <b>Company</b>.</p>
<ol><li>Page filter: the year 2026. A <b>slicer</b> with <code>Date[Month]</code>.</li><li>At the top: a KPI with <code>Total sales</code> and <code>Target sum</code>, a KPI with <code>Total sales</code> and <code>Last year</code>, a card with <code>Margin</code>.</li><li>A <b>line</b> by month with <code>Total sales</code> and <code>Target sum</code>.</li><li>A <b>table</b> by shop with <code>Total sales</code>, <code>Target sum</code>, <code>Reached</code>.</li><li>Each chart and KPI has a title and an alternative text. Nothing overlaps, at most 8 visuals.</li><li>At the end, look at it as <b>Milo</b>. Does the page still make sense with only one shop?</li></ol>`,
    kind: 'bi',
    ready: true, use: ['Sales', 'Shops', 'Products', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], Reached: ['DIVIDE([Total sales], [Target sum])', '0%'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Margin: ['DIVIDE([Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), [Total sales])', '0.0%'] }, columns: { Shops: { Manager: 'SWITCH(Shops[shop], "Harbour Street", "ana@fernfield.example", "Mill Lane", "ben@fernfield.example", "Station Road", "milo@fernfield.example", "ida@fernfield.example")' } }, users: { Ana: ['Managers', 'ana@fernfield.example'], Ben: ['Managers', 'ben@fernfield.example'], Milo: ['Managers', 'milo@fernfield.example'], Ida: ['Managers', 'ida@fernfield.example'], Rosa: [null, 'rosa@fernfield.example'] }, can: { roles: true, measure: false }, pages: [{ name: 'Test', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'k1', type: 'card', x: 0, y: 0, w: 4, h: 3, values: ['Total sales'] }, { id: 'k2', type: 'card', x: 4, y: 0, w: 4, h: 3, values: ['Target sum'] }, { id: 't1', type: 'table', x: 0, y: 3, w: 12, h: 5, rows: ['Shops[shop]'], values: ['Total sales', 'Target sum', 'Reached'] }] }],
roles: { Managers: { Shops: 'Shops[Manager] = USERPRINCIPALNAME()' } }, can: { place: true, page: true, alt: true, roles: true, measure: false }, views: ['report'], pages: [{ name: 'Page 1', filters: {}, visuals: [] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
    { t: 'The page Company, filtered to 2026, with a slicer', f: function (s, h) { return (!!h.page('Company') && (h.page('Company').filters['Date[Year]'] || []).join() === '2026' && h.visual((v, on) => v.type === 'slicer' && on(v, 'Date[Month]'))); } },
    { t: 'Two KPIs and the margin in the top row', f: function (s, h) { return (['Total sales,Target sum', 'Total sales,Last year'].every((k) => h.visual((v) => v.type === 'kpi' && v.y === 0 && (v.values || []).join() === k)) && h.visual((v, on) => v.type === 'card' && v.y === 0 && on(v, 'Margin'))); } },
    { t: 'The line against the target', f: function (s, h) { return (h.visual((v, on) => v.type === 'line' && on(v, 'Total sales') && on(v, 'Target sum') && (v.rows || []).some((r) => /month/i.test(r)))); } },
    { t: 'The table by shop', f: function (s, h) { return (h.visual((v, on) => /table|matrix/.test(v.type) && on(v, 'Shops[shop]') && on(v, 'Reached') && on(v, 'Target sum'))); } },
    { t: 'Titles and alternative texts', f: function (s, h) { return (h.visuals().filter((v) => /kpi|line|table|matrix/.test(v.type)).length >= 4 && h.visuals().filter((v) => /kpi|line|table|matrix/.test(v.type)).every((v) => (v.title || '').length > 5 && (v.alt || '').length >= 20)); } },
    { t: 'At most 8, nothing overlaps, and seen as Milo', f: function (s, h) { return (h.visuals().length >= 6 && h.visuals().length <= 8 && !h.overlap() && h.as === 'Milo'); } }
  ],
    ask: [
    { q: 'As Milo, the table has only one row. What do you do for the managers?', options: [['Delete the table', 'Rosa needs it.'], ['Leave it: one row with sales, target and "Reached" is exactly what Milo needs. Only the title must not say "All shops compared"', 'One page for both, if the titles fit.'], ['Show Milo the others without names', 'With four shops, everyone knows who is who.']], answer: 1 }
  ],
    solution: `page Company
filter Date[Year] in 2026
visual { id: 'a', type: 'kpi', x: 0, y: 0, w: 4, h: 3, values: ['Total sales', 'Target sum'], title: 'Sales, against the target', alt: 'Sales in 2026 compared with the target for the same months.' }
visual { id: 'b', type: 'kpi', x: 4, y: 0, w: 4, h: 3, values: ['Total sales', 'Last year'], title: 'Sales, against last year', alt: 'Sales in 2026 compared with the same months of 2025.' }
visual { id: 'c', type: 'card', x: 8, y: 0, w: 4, h: 3, values: ['Margin'] }
visual { id: 's', type: 'slicer', x: 0, y: 3, w: 12, h: 3, rows: ['Date[Month]'] }
visual { id: 'l', type: 'line', x: 0, y: 6, w: 5, h: 6, rows: ['Date[Month]'], values: ['Total sales', 'Target sum'], title: 'How do the months run against the target?', alt: 'Sales and target by month for the first half of 2026.' }
visual { id: 't', type: 'table', x: 5, y: 6, w: 7, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Target sum', 'Reached'], title: 'Is the target reached?', alt: 'Sales, target and the share reached for each shop you may see.' }
as Milo`
  }
});
