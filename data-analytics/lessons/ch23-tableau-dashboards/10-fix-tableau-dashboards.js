window.LESSONS.push({
  id: 'fix-tableau-dashboards',
  title: 'Fix-it set',
  summary: 'Three dashboards to repair.',
  sections: [
    {
      heading: 'Three tickets',
      html: `
<p>These pages were built by people who know Tableau well. What is missing is a look from outside. For each one ask: who looks when, to decide what? And then click, like somebody who doesn't know the page.</p>
`,
      tip: 'Keep a page "How to read this report" with three sentences: where the data is from, how fresh it is, what a click does.'
    }
  ],
  exercises: [
    {
      id: 'fix-tableau-dashboards-1',
      title: 'Ticket 1: Nothing happens',
      instructions: `<p>Milo: "I click on my shop, and nothing happens. Is it broken?" The page needs a <b>filter action</b> from <b>Shops</b> to the others, and the sheets lie on top of each other.</p>`,
      kind: 'tableau',
      can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
sheets: [{ name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by shop' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by category' }], dash: [{ name: 'Team', items: [{ id: 'a', sheet: 'Shops', x: 0, y: 0, w: 7, h: 6 }, { id: 'b', sheet: 'Months', x: 5, y: 3, w: 7, h: 6 }, { id: 'c', sheet: 'Categories', x: 0, y: 8, w: 7, h: 6 }] }], view: 'Team',
      goals: [
      { t: 'A click in Shops filters', f: function (s, h) { return (h.action('filter', 'Shops')); } },
      { t: 'Nothing overlaps, all three are still there', f: function (s, h) { return (h.board('Team').items.filter((i) => i.sheet).length === 3 && !h.overlap('Team')); } },
      { t: 'The title of Shops says that one can click', f: function (s, h) { return (/click/i.test(h.sheet('Shops').title || '')); } }
    ],
      hint: 'Click a part of the page to see its position and size on the right. "Open sheet" leads to the title (More).',
      solution: `action filter from Shops
place a 0 0 6 6
place b 6 0 6 6
place c 0 6 12 6
go Shops
title Sales by shop (click a shop to filter)
go Team`
    },
    {
      id: 'fix-tableau-dashboards-2',
      title: 'Ticket 2: The filter that filters too much',
      instructions: `<p>Ida: "I click on a category, and suddenly the total at the top is different. I always want to see the total of <b>everything</b> there." The action must only reach <b>Months</b>. And the page needs a control for the <b>year</b>.</p>`,
      kind: 'tableau',
      can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
sheets: [{ name: 'Total', label: ['SUM(sales)'], title: 'Sales of all categories' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], title: 'Sales by category (click to filter)' }, { name: 'Months', cols: ['MONTH(date)'], rows: ['SUM(sales)'], title: 'Sales by month' }], dash: [{ name: 'Categories page', items: [{ id: 'a', sheet: 'Total', x: 0, y: 0, w: 12, h: 2 }, { id: 'b', sheet: 'Categories', x: 0, y: 2, w: 6, h: 6 }, { id: 'c', sheet: 'Months', x: 6, y: 2, w: 6, h: 6 }], actions: [{ kind: 'filter', from: 'Categories' }] }], view: 'Categories page',
      goals: [
      { t: 'The click only reaches Months', f: function (s, h) { return (h.action('filter', 'Categories', (a) => [].concat(a.to || []).join() === 'Months') && !h.action('filter', 'Categories', (a) => !a.to || ![].concat(a.to).length)); } },
      { t: 'A filter for the year on the page', f: function (s, h) { return (!!h.item((i) => i.filter && /YEAR/.test(i.filter), 'Categories page')); } },
      { t: 'Nothing overlaps', f: function (s, h) { return (!h.overlap('Categories page') && !!h.item((i) => i.filter, 'Categories page')); } }
    ],
      ask: [
      { q: 'Now somebody chooses the year 2026. Should the total change?', options: [['Yes, the year applies to the whole page', 'The filter control stands at the edge of the page and applies to everything. The click only refines one chart.'], ['No, never', 'Then the total would show 2024 to 2026 beside a chart of 2026.'], ['Only on Mondays', 'No.']], answer: 0 }
    ],
      solution: `action off 0
action filter from Categories { to: ['Months'] }
put { filter: 'YEAR(date)', x: 0, y: 8, w: 12, h: 2 }`
    },
    {
      id: 'fix-tableau-dashboards-3',
      title: 'Ticket 3: Everything at once',
      instructions: `<p>Rosa: "I open the page and don't know where to look." Six sheets, all equally large. She only needs: <b>how are we doing</b>, <b>which shop</b>, and on demand the products.</p>
<ol><li>Remove <b>Weekdays</b>, <b>Towns</b> and <b>Channels</b> from the page (the sheets themselves may stay).</li><li><b>Months</b> goes to the very top, over the full width.</li><li><b>Products</b> only appears if the parameter <b>Detail</b> is "Yes". Put the control for it on the page.</li></ol>`,
      kind: 'tableau',
      can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
can: { dash: true, sheets: true, param: true, zones: true, calc: false }, params: { Detail: { value: 'No', list: ['No', 'Yes'] } }, sheets: [{ name: 'Weekdays', cols: ['WEEKDAY(date)'], rows: ['SUM(sales)'], mark: 'bar' }, { name: 'Towns', rows: ['town'], cols: ['SUM(sales)'] }, { name: 'Channels', rows: ['channel'], cols: ['SUM(sales)'] }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'] }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'] }, { name: 'Products', rows: ['category'], cols: ['shop'], label: ['SUM(sales)'] }], dash: [{ name: 'Company', items: [{ id: 'a', sheet: 'Weekdays', x: 0, y: 0, w: 4, h: 5 }, { id: 'b', sheet: 'Towns', x: 4, y: 0, w: 4, h: 5 }, { id: 'c', sheet: 'Channels', x: 8, y: 0, w: 4, h: 5 }, { id: 'd', sheet: 'Months', x: 0, y: 5, w: 4, h: 5 }, { id: 'e', sheet: 'Shops', x: 4, y: 5, w: 4, h: 5 }, { id: 'f', sheet: 'Products', x: 8, y: 5, w: 4, h: 5 }] }], view: 'Company',
      goals: [
      { t: 'Three sheets are left', f: function (s, h) { return (h.board('Company').items.filter((i) => i.sheet).map((i) => i.sheet).sort().join() === 'Months,Products,Shops'); } },
      { t: 'Months at the top, full width', f: function (s, h) { return (!!h.item((i) => i.sheet === 'Months' && i.y === 0 && i.w === 12, 'Company')); } },
      { t: 'Products on demand, with a control', f: function (s, h) { return (!!h.item((i) => i.sheet === 'Products' && /Detail/.test(i.show || ''), 'Company') && !!h.item((i) => i.param === 'Detail', 'Company')); } },
      { t: 'Nothing overlaps', f: function (s, h) { return (!h.overlap('Company') && h.board('Company').items.length <= 5); } }
    ],
      solution: `take a
take b
take c
place d 0 0 12 6
place e 0 6 8 6
put { param: 'Detail', x: 8, y: 6, w: 4, h: 2 }
place f 0 12 12 6
when f [Parameters].[Detail] = 'Yes'`
    }
  ],
  quiz: [
    { q: 'A reader says "I click and nothing happens". What is missing in Tableau?', options: ['A licence', 'An action', 'An extract', 'A set'], answer: 1, explain: 'Without an action, a click only selects.' },
    { q: 'A click should not change the total at the top. What do you do?', options: ['Delete the total', 'Let the action only reach the sheets that should react', 'Forbid clicking', 'Use a second data source'], answer: 1, explain: 'Each action has its target sheets.' },
    { q: 'Six equally large charts on a page. What helps the reader most?', options: ['A seventh with a summary', 'Decide what comes first, make it large, and show the rest on demand', 'Brighter colours', 'Smaller fonts'], answer: 1, explain: 'Size and place show what matters.' }
  ],
  project:
  {
    id: 'fix-tableau-dashboards-p',
    title: 'A dashboard for Omar',
    instructions: `<p>From empty sheets. <b>Omar looks at it every Monday, to decide which products he orders more or less of.</b> Only the year 2026.</p>
<ol><li>Sheet <b>Ranking</b>: the top 10 products of 2026 (the year as a context filter), sorted, with a label.</li><li>Sheet <b>Course</b>: sales by month as a point in time, 2026.</li><li>Sheet <b>Returns</b>: a calculated field <b>Return rate</b> = <code>SUM([returned]) / COUNT([product])</code> by <code>category</code>, sorted, 2026.</li><li>Dashboard <b>Omar</b> with all three, without overlaps, and with a <b>text</b> that says how one uses the page (it contains the word "click").</li><li>A click in <b>Ranking</b> filters <b>Course</b> and nothing else.</li></ol>`,
    kind: 'tableau',
    can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
can: { dash: true, sheets: true, calc: true }, formats: { 'Return rate': '0.0%' }, sheets: [{ name: 'Ranking' }],
    goals: [
    { t: 'The ten best of 2026', f: function (s, h) { return (h.marks('Ranking') === 10 && h.members('product', 'Ranking').includes('Lavender') && h.sorted('product', 'SUM(sales)', 'Ranking') && h.on('label', 'SUM(sales)', 'Ranking') && !!(h.filter('YEAR(date)', 'Ranking') || {}).context); } },
    { t: 'The course of 2026', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Course') && h.marks('Course') === 6); } },
    { t: 'The return rate by category', f: function (s, h) { return (h.equals('Return rate', 'SUM([returned]) / COUNT([product])') && h.on('rows', 'category', 'Returns') && h.sorted('category', 'Return rate', 'Returns') && !!h.filter('YEAR(date)', 'Returns')); } },
    { t: 'The dashboard with a text', f: function (s, h) { return (!!h.board('Omar') && ['Ranking', 'Course', 'Returns'].every((n) => h.item((i) => i.sheet === n, 'Omar')) && !!h.item((i) => /click/i.test(i.text || ''), 'Omar') && !h.overlap('Omar')); } },
    { t: 'A click filters only the course', f: function (s, h) { return (h.action('filter', 'Ranking', (a) => [].concat(a.to || []).join() === 'Course')); } }
  ],
    solution: `rows product
cols SUM(sales)
label SUM(sales)
filter YEAR(date) in 2026 context
filter product top 10 by SUM(sales)
sort product by SUM(sales) desc
sheet Course
cols MONTH(date)~
rows SUM(sales)
filter YEAR(date) in 2026
calc Return rate = SUM([returned]) / COUNT([product])
sheet Returns
rows category
cols Return rate
filter YEAR(date) in 2026
sort category by Return rate desc
dash Omar
put { text: 'Click a product to see its months.', x: 0, y: 0, w: 12, h: 1 }
put { sheet: 'Ranking', x: 0, y: 1, w: 6, h: 9 }
put { sheet: 'Course', x: 6, y: 1, w: 6, h: 5 }
put { sheet: 'Returns', x: 6, y: 6, w: 6, h: 4 }
action filter from Ranking { to: ['Course'], field: 'product' }`
  }
});
