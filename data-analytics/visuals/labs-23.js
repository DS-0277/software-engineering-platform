/* Tools inside the lessons of chapter 23 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('lay-out-the-page', {
    kind: 'tableau',
    text: `<p>Four sheets are finished. Press <b>+ dashboard</b> at the bottom.</p>
<ol><li>The dashboard is called <b>Monday</b> (click its tab twice to rename it).</li><li>Add the sheets <b>Total</b>, <b>Months</b>, <b>Shops</b> and <b>Categories</b>.</li><li><b>Total</b> stands at the very top and is only 2 high. <b>Months</b> below it over the full width (12). <b>Shops</b> and <b>Categories</b> side by side below that.</li><li>Nothing overlaps. Then look at the <b>phone layout</b>.</li></ol>`,
    can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
    goals: [
      { t: 'The dashboard Monday with four sheets', f: function (s, h) { return (!!h.board('Monday') && ['Total', 'Months', 'Shops', 'Categories'].every((n) => h.item((i) => i.sheet === n, 'Monday'))); } },
      { t: 'Total at the top, 2 high', f: function (s, h) { return (!!h.board('Monday') && !!h.item((i) => i.sheet === 'Total' && i.y === 0 && i.h === 2, 'Monday')); } },
      { t: 'Months over the full width', f: function (s, h) { return (!!h.board('Monday') && !!h.item((i) => i.sheet === 'Months' && i.w === 12, 'Monday')); } },
      { t: 'Shops and Categories side by side, nothing overlaps', f: function (s, h) { return (!!h.board('Monday') && !h.overlap('Monday') && !!h.item((i) => i.sheet === 'Shops', 'Monday') && !!h.item((i) => i.sheet === 'Categories' && i.y === h.item((j) => j.sheet === 'Shops', 'Monday').y, 'Monday')); } },
      { t: 'The phone layout was looked at', f: function (s, h) { return (s.phone === true); } }
    ],
    ask: [
      { q: 'What happens to a page on which everything is floating if somebody opens it on a small laptop?', options: [['The page gets faster', 'No.'], ['Nothing', 'The positions are fixed in pixels.'], ['Parts lie on top of each other or outside the screen', 'Tiles share the space, floating ones don\'t.']], answer: 2 }
    ],
    hint: 'Click a sheet on the page. On the right you find its position and size as numbers.',
    solution: `dash Monday
put { sheet: 'Total', x: 0, y: 0, w: 12, h: 2 }
put { sheet: 'Months', x: 0, y: 2, w: 12, h: 6 }
put { sheet: 'Shops', x: 0, y: 8, w: 6, h: 6 }
put { sheet: 'Categories', x: 6, y: 8, w: 6, h: 6 }
phone`
  });

  DESK.lab('click-to-explore', {
    kind: 'tableau',
    text: `<p>The dashboard <b>Explore</b> has three sheets.</p>
<ol><li><b>Filter action</b>: a click in <b>Shops</b> filters <b>every other sheet</b>.</li><li><b>Highlight action</b>: a click in <b>Categories</b> highlights in <b>Months by category</b>.</li><li><b>URL action</b>: a click in <b>Categories</b> opens <code>https://intranet.example/plants/&lt;category&gt;</code>.</li><li>Click <b>Station Road</b> in Shops and see what the months do.</li></ol>`,
    can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
sheets: [{ name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }] }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } } }, { name: 'Months by category', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], color: ['category'], filters: [{ f: 'YEAR(date)', in: [2026] }] }],
dash: [{ name: 'Explore', items: [{ id: 'a', sheet: 'Shops', x: 0, y: 0, w: 6, h: 5 }, { id: 'b', sheet: 'Categories', x: 6, y: 0, w: 6, h: 5 }, { id: 'c', sheet: 'Months by category', x: 0, y: 5, w: 12, h: 7 }] }], view: 'Explore',
    goals: [
      { t: 'A click in Shops filters the others', f: function (s, h) { return (h.action('filter', 'Shops', (a) => !a.to || [].concat(a.to).length >= 1)); } },
      { t: 'A click in Categories highlights', f: function (s, h) { return (h.action('highlight', 'Categories')); } },
      { t: 'A click in Categories opens the page of the category', f: function (s, h) { return (h.action('url', 'Categories', (a) => /<category>/.test(a.url || ''))); } },
      { t: 'Station Road is clicked', f: function (s, h) { return (h.clicks.Shops && h.clicks.Shops.shop === 'Station Road'); } }
    ],
    ask: [
      { q: 'Station Road is selected. How does the reader get back to everything?', options: [['By reloading', 'Works, but nobody would find it.'], ['By clicking the bar again. Better: write this below the chart', 'In the settings of the action, choose "Show all values" for when the selection is cleared.'], ['Not at all', 'They can.']], answer: 1 }
    ],
    hint: 'In the column on the right, you find "Actions". Choose the sheet, then what the click does.',
    solution: `action filter from Shops
action highlight from Categories { to: ['Months by category'] }
action url from Categories { url: 'https://intranet.example/plants/<category>' }
click Shops { shop: 'Station Road' }`
  });

  DESK.lab('on-demand', {
    kind: 'tableau',
    text: `<ol><li>In the sheet <b>Shops</b>, put the sheet <b>Months</b> into the tooltip (More, "Sheet inside the tooltip").</li><li>Parameter <b>Detail</b> with the list <code>No, Yes</code>.</li><li>On the dashboard <b>Overview</b>, add the sheet <b>Products</b> and the <b>control</b> for <code>Detail</code>.</li><li>The part <b>Products</b> should only be shown when <code>[Parameters].[Detail] = 'Yes'</code>.</li><li>Set Detail to <b>Yes</b> and see it appear.</li></ol>`,
    can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
can: { dash: true, sheets: true, param: true, zones: true, tips: true, calc: false }, sheets: [{ name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } } }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'] }, { name: 'Products', rows: ['product'], cols: ['shop'], label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }, { f: 'category', in: ['Pots', 'Tools'] }] }], dash: [{ name: 'Overview', items: [{ id: 'a', sheet: 'Shops', x: 0, y: 0, w: 12, h: 5 }] }],
    goals: [
      { t: 'Months in the tooltip of Shops', f: function (s, h) { return (h.sheet('Shops').tip === 'Months'); } },
      { t: 'The parameter Detail and its control on the page', f: function (s, h) { return (h.param('Detail') !== undefined && !!h.item((i) => i.param === 'Detail', 'Overview')); } },
      { t: 'Products only appears on demand', f: function (s, h) { return (!!h.item((i) => i.sheet === 'Products' && /Detail/.test(i.show || '') && /Yes/.test(i.show || ''), 'Overview')); } },
      { t: 'It is switched on', f: function (s, h) { return (h.param('Detail') === 'Yes'); } }
    ],
    ask: [
      { q: 'What do you lose if you hide too much?', options: [['People don\'t know that it exists', 'Therefore write on the button what comes: "Show the products", not "More".'], ['Nothing', 'You lose attention.'], ['Speed', 'Hidden parts are only calculated when they are shown.']], answer: 0 }
    ],
    solution: `go Shops
tip Months
param Detail = No { list: ['No', 'Yes'] }
go Overview
put { param: 'Detail', x: 0, y: 5, w: 4, h: 2 }
put { id: 'p', sheet: 'Products', x: 0, y: 7, w: 12, h: 8 }
when p [Parameters].[Detail] = 'Yes'
dial Detail Yes`
  });

  DESK.lab('monday-again', {
    kind: 'tableau',
    text: `<p>The two tables are connected. The calculated field <b>Growth</b> is there, too.</p>
<ol><li>Sheet <b>Target</b>: rows <code>shop</code>, columns <code>SUM(sales)</code> and <code>SUM(target)</code>, dual axis with the same scale: sales as <b>bars</b>, target as <b>circles</b>. Only 2026.</li><li>Sheet <b>Course</b>: columns <code>MONTH(date)</code> as a <b>part</b>, rows <code>SUM(sales)</code>, colour <code>YEAR(date)</code>, only 2025 and 2026.</li><li>Sheet <b>Growth</b>: exists already. Look at how it was made.</li><li>Dashboard <b>Monday</b> with all three, nothing overlaps, and a click in <b>Target</b> filters <b>Course</b>.</li></ol>`,
    data: function (F, t) { return { Sales: F.sales(), Targets: t() }; }, base: 'Sales', links: [{ to: 'Targets', on: [['shop', 'shop'], ["DATETRUNC('month',[date])", 'month']], kind: 'relate' }], fields: ['shop', 'category', 'product', 'date', 'sales', 'cost', 'target'], can: { dash: true, sheets: true }, formats: { Growth: '+0.0%;-0.0%' },
calcs: { Growth: '(SUM(IF YEAR([date]) = 2026 THEN [sales] END) - SUM(IF YEAR([date]) = 2025 AND MONTH([date]) <= 6 THEN [sales] END)) / SUM(IF YEAR([date]) = 2025 AND MONTH([date]) <= 6 THEN [sales] END)' }, sheets: [{ name: 'Growth', label: ['Growth'], title: 'Sales, against the first half of 2025' }],
    goals: [
      { t: 'Sales as bars, target as circles, one scale', f: function (s, h) { return (h.on('rows', 'shop', 'Target') && h.mark('Target', 'SUM(sales)') === 'bar' && h.mark('Target', 'SUM(target)') === 'circle' && h.sheet('Target').dual === 'sync' && !!h.filter('YEAR(date)', 'Target')); } },
      { t: 'Two years, month by month', f: function (s, h) { return (h.only('cols', ['MONTH(date)'], 'Course') && h.on('color', 'YEAR(date)', 'Course') && h.marks('Course') === 18); } },
      { t: 'The dashboard with all three, without overlaps', f: function (s, h) { return (!!h.board('Monday') && ['Growth', 'Target', 'Course'].every((n) => h.item((i) => i.sheet === n, 'Monday')) && !h.overlap('Monday')); } },
      { t: 'A click in Target filters the course', f: function (s, h) { return (h.action('filter', 'Target')); } }
    ],
    ask: [
      { q: 'Why does <b>Growth</b> compare only the months up to June?', options: [['Because June is the best month', 'It isn\'t.'], ['Because the sheet is too small', 'It has nothing to do with this.'], ['Because 2026 only has six months yet. Half a year against a whole one would be a fall of 43%', '106,097 against 185,908. The same trap as in Lesson 19.5.']], answer: 2 }
    ],
    hint: 'First the two sheets, then "+ dashboard". The action is on the right, when the dashboard is open.',
    solution: `sheet Target
rows shop
cols SUM(sales), SUM(target)
mark bar on SUM(sales)
mark circle on SUM(target)
dual sync
filter YEAR(date) in 2026
sheet Course
cols MONTH(date)
rows SUM(sales)
color YEAR(date)
filter YEAR(date) in 2025; 2026
dash Monday
put { sheet: 'Growth', x: 0, y: 0, w: 12, h: 3 }
put { sheet: 'Target', x: 0, y: 3, w: 6, h: 6 }
put { sheet: 'Course', x: 6, y: 3, w: 6, h: 6 }
action filter from Target { to: ['Course'] }`
  });
})();
