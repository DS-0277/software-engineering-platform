/* Tools inside the lessons of chapter 20 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('arrange-the-page', {
    kind: 'bi',
    text: `<p>The page has a grid with 12 columns. Click a visual, then change <b>From the left</b>, <b>From the top</b>, <b>Width</b> and <b>Height</b> on the right (on a wide screen, you can also drag).</p>
<ol><li>The three <b>cards</b> stand in the top row, side by side, all equally wide.</li><li>Below them the <b>line</b> over the full width (12).</li><li>Below that the <b>columns</b> and the <b>table</b>, each with half the width.</li><li>Nothing overlaps.</li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'] }, can: { place: true, measure: false }, views: ['report'],
pages: [{ name: 'Sales 2026', filters: { 'Date[Year]': [2026] }, visuals: [
 { id: 'line', type: 'line', x: 1, y: 0, w: 5, h: 4, rows: ['Date[Month]'], values: ['Total sales'] },
 { id: 'c1', type: 'card', x: 7, y: 5, w: 4, h: 2, values: ['Total sales'] },
 { id: 'c2', type: 'card', x: 6, y: 1, w: 2, h: 3, values: ['Orders'] },
 { id: 'c3', type: 'card', x: 0, y: 9, w: 3, h: 2, values: ['Average order'] },
 { id: 'col', type: 'column', x: 0, y: 4, w: 6, h: 5, rows: ['Shops[shop]'], values: ['Total sales'] },
 { id: 'tab', type: 'table', x: 5, y: 8, w: 6, h: 5, rows: ['Products[category]'], values: ['Total sales', 'Orders'] }] }],
    goals: [
      { t: 'Three cards in the top row, equally wide', f: function (s, h) { return (['c1', 'c2', 'c3'].every((i) => h.id(i).y === 0 && h.id(i).w === h.id('c1').w) && new Set(['c1', 'c2', 'c3'].map((i) => h.id(i).x)).size === 3); } },
      { t: 'The line below them, over the full width', f: function (s, h) { return (h.id('line').w === 12 && h.id('line').y >= h.id('c1').h && h.id('line').y < h.id('col').y); } },
      { t: 'Columns and table side by side below the line', f: function (s, h) { return (h.id('col').y === h.id('tab').y && h.id('col').w === 6 && h.id('tab').w === 6 && h.id('col').y >= h.id('line').y + h.id('line').h); } },
      { t: 'Nothing overlaps', f: function (s, h) { return (!h.overlap()); } }
    ],
    ask: [
      { q: 'You could make the cards larger and the line smaller. Why not?', options: [['Each number is read in a second, the line shows the pattern of the whole year and needs width for it', 'Give space to what needs it, and place at the top what matters most.'], ['Because the tool doesn\'t allow it', 'It does.'], ['The cards need no space at all', 'They need enough to be read.']], answer: 0 }
    ],
    solution: `move c1 0 0 4 2
move c2 4 0 4 2
move c3 8 0 4 2
move line 0 2 12 5
move col 0 7 6 5
move tab 6 7 6 5`
  });

  DESK.lab('cards-that-speak', {
    kind: 'bi',
    text: `<p>The page is filtered to June 2026. The measures are ready.</p>
<ol><li>A <b>KPI</b> with <code>Total sales</code> and as a comparison <code>Last year</code>.</li><li>A <b>KPI</b> with <code>Total sales</code> and as a comparison <code>Target sum</code>.</li><li>A <b>KPI</b> with <code>Average order</code> and <code>Average order last year</code>.</li><li>Give each one a title that says what it is compared with (the words "last year" or "target").</li></ol>`,
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
      { t: 'Sales against last year', f: function (s, h) { return (h.visual((v) => v.type === 'kpi' && (v.values || []).join() === 'Total sales,Last year')); } },
      { t: 'Sales against the target', f: function (s, h) { return (h.visual((v) => v.type === 'kpi' && (v.values || []).join() === 'Total sales,Target sum')); } },
      { t: 'The average order against last year', f: function (s, h) { return (h.visual((v) => v.type === 'kpi' && (v.values || []).join() === 'Average order,Average order last year')); } },
      { t: 'All titles say what is compared', f: function (s, h) { return (h.visuals().filter((v) => v.type === 'kpi').length >= 3 && h.visuals().filter((v) => v.type === 'kpi').every((v) => /last year|target/i.test(v.title || ''))); } }
    ],
    ask: [
      { q: 'Sales: +12.2% against last year, −0.5% against the target. Which card is right?', options: [['Both: we are growing, but a little less than planned', 'Two comparisons together tell more than one. But don\'t show four of them.'], ['The one with last year', 'Both are calculated correctly.'], ['The one with the target', 'Also right, but only half of it.']], answer: 0 }
    ],
    hint: 'Choose the type "KPI", then tick the two measures one after the other. The first one is the value, the second one the comparison.',
    solution: `visual { id: 'a', type: 'kpi', w: 4, values: ['Total sales', 'Last year'], title: 'Sales, against last year' }
visual { id: 'b', type: 'kpi', w: 4, values: ['Total sales', 'Target sum'], title: 'Sales, against the target' }
visual { id: 'c', type: 'kpi', w: 4, values: ['Average order', 'Average order last year'], title: 'Average order, against last year' }`
  });

  DESK.lab('summary-to-detail', {
    kind: 'bi',
    text: `<ol><li>In the bars (<code>v1</code>), add <code>Products[product]</code> as a <b>second level</b> below the category (axis).</li><li>Click the bar <b>Pots</b>: you see the single pots.</li><li>In the columns (<code>v2</code>), set <b>A click opens</b> to the page <code>Shop</code>.</li><li>Click <b>Station Road</b> in the columns. The page <code>Shop</code> opens and shows only this shop.</li></ol>`,
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { measure: false }, pages: [{ name: 'Overview', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'v1', type: 'bar', x: 0, y: 0, w: 6, h: 8, rows: ['Products[category]'], values: ['Total sales'], sort: { by: 'Total sales', desc: true } }, { id: 'v2', type: 'column', x: 6, y: 0, w: 6, h: 8, rows: ['Shops[shop]'], values: ['Total sales'] }] }, { name: 'Shop', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'k1', type: 'kpi', x: 0, y: 0, w: 4, h: 3, values: ['Total sales', 'Last year'], title: 'Sales, against last year' }, { id: 'k2', type: 'card', x: 4, y: 0, w: 4, h: 3, values: ['Average order'] }, { id: 'k3', type: 'line', x: 0, y: 3, w: 12, h: 6, rows: ['Date[Year month]'], values: ['Total sales'] }] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
      { t: 'The product is the second level', f: function (s, h) { return ((h.id('v1').rows || []).join() === 'Products[category],Products[product]'); } },
      { t: 'The pots are open', f: function (s, h) { return ((h.id('v1').drill || []).join() === 'Pots'); } },
      { t: 'The columns lead to the page Shop', f: function (s, h) { return (h.id('v2').through === 'Shop'); } },
      { t: 'The page Shop shows only Station Road', f: function (s, h) { return (h.here === 'Shop' && (h.page('Shop').filters['Shops[shop]'] || []).join() === 'Station Road'); } }
    ],
    ask: [
      { q: 'You are on the page of Station Road. What must be visible at the top?', options: [['The logo', 'Not needed.'], ['That only Station Road is shown, and a way back', 'A page that is filtered without saying so is a trap.'], ['All other shops', 'They are on the overview.']], answer: 1 }
    ],
    solution: `set v1 { rows: ['Products[category]', 'Products[product]'] }
drill v1 Pots
set v2 { through: 'Shop' }
through Shop Shops[shop] = Station Road`
  });

  DESK.lab('connect-the-page', {
    kind: 'bi',
    text: `<ol><li>Save the page as it is as a bookmark with the name <b>All</b>.</li><li>Select <b>Online</b> in the columns <code>v1</code>. Everything reacts.</li><li>Save this view as <b>Online</b>.</li><li>In the columns <code>v1</code>, add a chart by <code>Date[Year month]</code> to the <b>tooltip</b>. Then move the mouse over a column.</li><li>Go back to <b>All</b> with the bookmark.</li></ol>`,
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { bookmarks: true, tip: true, measure: false }, pages: [{ name: 'Overview', filters: { 'Date[Year]': [2025, 2026] }, visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 6, h: 6, rows: ['Shops[shop]'], values: ['Total sales'] }, { id: 'v2', type: 'bar', x: 6, y: 0, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'], sort: { by: 'Total sales', desc: true } }, { id: 'v3', type: 'line', x: 0, y: 6, w: 12, h: 5, rows: ['Date[Year month]'], values: ['Total sales'] }] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
      { t: 'A bookmark with nothing selected', f: function (s, h) { return (Object.keys(h.marks).some((k) => /^all$/i.test(k) && !Object.keys(h.marks[k].picks || {}).length)); } },
      { t: 'A bookmark in which Online is selected', f: function (s, h) { return (Object.keys(h.marks).some((k) => /online/i.test(k) && JSON.stringify(h.marks[k].picks || {}).includes('Online'))); } },
      { t: 'A chart by month in the tooltip', f: function (s, h) { return ((h.id('v1').tip || {}).rows === 'Date[Year month]'); } },
      { t: 'Back to the beginning by bookmark', f: function (s, h) { return (/^all$/i.test(h.recalled || '') && !Object.keys(h.picked('v1') || {}).length); } }
    ],
    ask: [
      { q: 'What is the most important button on a page with filters?', options: [['Print', 'Rarely used.'], ['Reset everything', 'People get lost in their own selections and then trust wrong numbers.'], ['Dark mode', 'Nice, but not important.']], answer: 1 }
    ],
    solution: `bookmark All
pick v1 Online
bookmark Online
set v1 { tip: { rows: 'Date[Year month]', value: 'Total sales', type: 'line' } }
recall All`
  });

  DESK.lab('shop-floor-phone', {
    kind: 'bi',
    text: `<p>Milo's page is made for the desktop. Prepare it for the phone.</p>
<ol><li>Remove the wide <b>matrix</b> (<code>m1</code>). It can't be read on the phone.</li><li>Bring the KPI (<code>k1</code>) to the very top: from the top 0. The filters (<code>s1</code>) come after it.</li><li>Give all charts and the KPI an <b>alternative text</b> with at least 20 characters.</li><li>Switch to <b>Phone</b> and look.</li></ol>`,
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { phone: true, alt: true, place: true, measure: false }, pages: [{ name: 'Station Road', filters: { 'Date[Year]': [2026], 'Shops[shop]': ['Station Road'] }, visuals: [{ id: 'm1', type: 'matrix', x: 0, y: 0, w: 12, h: 6, rows: ['Products[product]'], cols: ['Date[Month]'], values: ['Total sales'] }, { id: 's1', type: 'slicer', x: 0, y: 6, w: 12, h: 2, rows: ['Date[Month]'] }, { id: 'k1', type: 'kpi', x: 0, y: 8, w: 12, h: 3, values: ['Total sales', 'Target sum'], title: 'Sales, against the target' }, { id: 'b1', type: 'bar', x: 0, y: 11, w: 12, h: 6, rows: ['Products[category]'], values: ['Total sales'], sort: { by: 'Total sales', desc: true } }] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
      { t: 'The matrix is gone', f: function (s, h) { return (!h.id('m1')); } },
      { t: 'The KPI is at the very top', f: function (s, h) { return (h.id('k1').y === 0 && h.id('s1').y >= h.id('k1').y + 1 && h.id('b1').y > h.id('s1').y); } },
      { t: 'Alternative texts for the KPI and the bars', f: function (s, h) { return (['k1', 'b1'].every((i) => (h.id(i).alt || '').trim().length >= 20)); } },
      { t: 'The phone view is on', f: function (s, h) { return (s.phone === true); } }
    ],
    ask: [
      { q: 'Which alternative text is best for the bars?', options: [['"Bar chart with blue bars, 400 pixels wide"', 'Describes the form, not the content.'], ['"Sales of Station Road by category in 2026. Houseplants and garden plants bring more than half."', 'What it shows, and what one sees in it.'], ['"Chart"', 'Says nothing.']], answer: 1 }
    ],
    solution: `remove m1
move k1 0 0 12 3
move s1 0 3 12 2
move b1 0 5 12 6
set k1 { alt: 'Sales of Station Road in 2026 compared with the target. The spring was far below it.' }
set b1 { alt: 'Sales of Station Road by category in 2026, houseplants first.' }
phone`
  });

  DESK.lab('performance-check', {
    kind: 'bi',
    text: `<p>The page for June 2026 is slow.</p>
<ol><li>Press <b>Measure the speed</b>. Which visual is the slowest?</li><li>The measure <code>Best day</code> walks over <b>every line</b> of Sales and adds up a whole day for each one. Walk over the days instead: <code>MAXX(VALUES(Date[Date]), [Total sales])</code>. The result stays the same.</li><li>The table lists <b>all</b> customers of June: show only the top 20, sorted by <code>Total sales</code>, largest first.</li><li>Measure again.</li></ol>`,
    ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
can: { speed: true }, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Best day': ['MAXX(Sales, CALCULATE([Total sales], ALLEXCEPT(Sales, Sales[order_date])))', '$#,##0'] }, pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [{ id: 'c1', type: 'card', x: 0, y: 0, w: 4, h: 2, values: ['Total sales'] }, { id: 'c2', type: 'card', x: 4, y: 0, w: 4, h: 2, values: ['Best day'] }, { id: 't1', type: 'table', x: 0, y: 2, w: 12, h: 8, rows: ['Customers[customer]'], values: ['Total sales', 'Orders'] }] }],
    play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
    goals: [
      { t: 'The speed was measured', f: function (s, h) { return (!!s.timed); } },
      { t: 'The measure walks over the days', f: function (s, h) { return (!/MAXX\(\s*Sales/i.test(h.def('Best day')) && h.uses('Best day', 'VALUES(Date[Date])')); } },
      { t: 'The table shows only the top 20 by sales', f: function (s, h) { return (h.id('t1').top === 20 && (h.id('t1').sort || {}).by === 'Total sales' && h.id('t1').sort.desc === true); } },
      { t: 'The best day of June still is 1,214', f: function (s, h) { return (Math.round(h.v('[Best day]', { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] })) === 1214); }, keep: true }
    ],
    ask: [
      { q: 'Why is it so much faster to walk over the days?', options: [['30 steps instead of 1,216, and no day is added up more than once', 'Ask of each iterator: over how many rows does it walk?'], ['Because <code>VALUES</code> is a fast function', 'The number of steps counts.'], ['Days are smaller than sales', 'The computer doesn\'t know that.']], answer: 0 }
    ],
    solution: `measure Best day = MAXX(VALUES(Date[Date]), [Total sales])
set t1 { top: 20, sort: { by: 'Total sales', desc: true } }
speed`
  });
})();
