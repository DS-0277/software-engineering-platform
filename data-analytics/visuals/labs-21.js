/* Tools inside the lessons of chapter 21 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('relate-tables', {
    kind: 'tableau',
    text: `<p>The data source has two tables that don't know each other: <b>Sales</b> (a row per sale) and <b>Targets</b> (a row per shop and month: <code>shop</code>, <code>month</code>, <code>target</code>).</p>
<ol><li>Press <b>Relate data</b>. Connect Targets as a <b>left join</b> with <code>shop = shop</code> and <code>month of date = month</code>. Put <code>shop</code> on Rows, <code>SUM(sales)</code> and <code>SUM(target)</code> on Columns. Look at the target!</li><li>Now choose <b>relationship</b> instead, with the same two pairs.</li><li>The target of Harbour Street must be 149,650.</li></ol>`,
    data: function (F, t) { return { Sales: F.sales(), Targets: t() }; }, base: 'Sales', can: { links: true, calc: false }, fields: ['shop', 'category', 'product', 'date', 'quantity', 'sales', 'cost', 'month', 'target'], sheets: [{ name: 'Targets by shop' }],
    goals: [
      { t: 'Targets is related to Sales, not joined', f: function (s, h) { return (!!h.link('Targets') && (h.link('Targets').kind || 'relate') === 'relate'); } },
      { t: 'It is matched by shop and by month', f: function (s, h) { return (!!h.link('Targets') && h.link('Targets').on.length === 2 && h.link('Targets').on.some((p) => p.join() === 'shop,shop') && h.link('Targets').on.some((p) => /month/i.test(p[0]) && p[1] === 'month')); } },
      { t: 'The view shows the right target', f: function (s, h) { return (h.near(h.val({ shop: 'Harbour Street' }, 'SUM(target)'), 149650)); } }
    ],
    ask: [
      { q: 'With the join, the target of Harbour Street was more than 50 million. Why?', options: [['Each monthly target stood beside every single sale of the month, and was added up each time', 'One row per month became hundreds of rows.'], ['Tableau used an average', 'It used the sum, but of too many rows.'], ['The file is broken', 'The file is fine.']], answer: 0 }
    ],
    solution: `link Targets relate { on: [['shop', 'shop'], ["DATETRUNC('month',[date])", 'month']] }
rows shop
cols SUM(sales), SUM(target)`
  });

  DESK.lab('six-views', {
    kind: 'tableau',
    text: `<p>Build one sheet for each question. The name of the sheet stands in bold.</p>
<ol><li><b>Shops</b>: <code>SUM(sales)</code> by <code>shop</code>, as horizontal bars.</li><li><b>Months</b>: <code>SUM(sales)</code> by month as a point in time (green), a line.</li><li><b>Table</b>: rows <code>category</code>, columns <code>shop</code>, label <code>SUM(sales)</code>, with <b>totals</b> (More).</li><li><b>Heat</b>: the same as 3, but the value also as a <b>colour</b>, marks as <b>squares</b>.</li><li><b>Dots</b>: <code>SUM(quantity)</code> across, <code>SUM(sales)</code> down, one dot per <code>product</code>.</li><li><b>Customers</b>: the number of <b>different</b> customers (<code>customer_id</code>, Count distinct) by <code>shop</code>.</li></ol>`,
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
    goals: [
      { t: 'Shops: bars by shop', f: function (s, h) { return (h.only('rows', ['shop'], 'Shops') && h.only('cols', ['SUM(sales)'], 'Shops')); } },
      { t: 'Months: a line over 30 months', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Months') && h.on('rows', 'SUM(sales)', 'Months') && h.mark('Months') === 'line'); } },
      { t: 'Table: a table with totals', f: function (s, h) { return (h.only('rows', ['category'], 'Table') && h.only('cols', ['shop'], 'Table') && h.on('label', 'SUM(sales)', 'Table') && !!(h.sheet('Table').totals || {}).rows); } },
      { t: 'Heat: squares with a colour', f: function (s, h) { return (h.only('rows', ['category'], 'Heat') && h.only('cols', ['shop'], 'Heat') && h.on('color', 'SUM(sales)', 'Heat') && h.mark('Heat') === 'square'); } },
      { t: 'Dots: 37 products', f: function (s, h) { return (h.only('cols', ['SUM(quantity)'], 'Dots') && h.only('rows', ['SUM(sales)'], 'Dots') && h.marks('Dots') === 37); } },
      { t: 'Customers: counted once each', f: function (s, h) { return (h.on('rows|cols', 'shop', 'Customers') && h.on('rows|cols', 'COUNTD(customer_id)', 'Customers')); } }
    ],
    ask: [
      { q: 'Which cell is the darkest in "Heat"?', options: [['Tools in Online', 'Tools bring little.'], ['Care in Station Road', 'One of the lightest.'], ['Houseplants, in Harbour Street', 'The largest category in the largest shop.']], answer: 2 }
    ],
    hint: '"+ sheet" at the bottom makes a new sheet. Click its tab twice to rename it. A click on a pill opens its menu: there you find "Count (distinct)" and the points in time.',
    solution: `rows shop
cols SUM(sales)
sheet Months
cols MONTH(date)~
rows SUM(sales)
sheet Table
rows category
cols shop
label SUM(sales)
totals rows cols
sheet Heat
rows category
cols shop
color SUM(sales)
label SUM(sales)
mark square
sheet Dots
cols SUM(quantity)
rows SUM(sales)
detail product
mark circle
sheet Customers
rows shop
cols COUNTD(customer_id)`
  });

  DESK.lab('two-months', {
    kind: 'tableau',
    text: `<ol><li>Sheet <b>Season</b>: Columns the month as a <b>part</b> (blue), Rows <code>SUM(sales)</code>, Colour <code>YEAR(date)</code>. So you can compare the years.</li><li>Sheet <b>Course</b>: Columns the month as a <b>point in time</b> (green), Rows <code>SUM(sales)</code>. One line over 30 months.</li><li>Sheet <b>Quarters</b>: Columns <code>YEAR(date)</code> and beside it <code>QUARTER(date)</code> (both blue), Rows <code>SUM(sales)</code>, as bars.</li></ol>`,
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Season' }],
    goals: [
      { t: 'Season: the month as a part, coloured by year', f: function (s, h) { return (h.only('cols', ['MONTH(date)'], 'Season') && h.on('rows', 'SUM(sales)', 'Season') && h.on('color', 'YEAR(date)', 'Season') && h.marks('Season') === 30); } },
      { t: 'Course: 30 points in time', f: function (s, h) { return (h.only('cols', ['MONTH(date)~'], 'Course') && h.marks('Course') === 30); } },
      { t: 'Quarters: headers for year and quarter', f: function (s, h) { return (h.only('cols', ['YEAR(date)', 'QUARTER(date)'], 'Quarters') && h.mark('Quarters') === 'bar'); } }
    ],
    ask: [
      { q: 'Without the colour, "Season" shows May with 62,909. In "Course", May 2026 has 23,635. Which one is right?', options: [['Only the first', 'Both are right.'], ['Both: the first one adds up the three Mays of 2024, 2025 and 2026', 'Therefore always look: part or point?'], ['Only the second', 'The first one is also right, but answers a different question.']], answer: 1 }
    ],
    hint: 'Drop <code>date</code> on Columns, then click the pill. Above are the parts (blue), below the points in time (green).',
    solution: `cols MONTH(date)
rows SUM(sales)
color YEAR(date)
sheet Course
cols MONTH(date)~
rows SUM(sales)
sheet Quarters
cols YEAR(date), QUARTER(date)
rows SUM(sales)
mark bar`
  });

  DESK.lab('best-ten', {
    kind: 'tableau',
    text: `<ol><li>Press <b>Group, set or bins</b> and make a set with the name <b>Best ten</b>: the top <b>10</b> of <code>product</code> by <code>SUM(sales)</code>.</li><li>Sheet <b>Products</b>: <code>SUM(sales)</code> by <code>product</code>, horizontal bars, largest first, coloured by <b>Best ten</b>.</li><li>Sheet <b>Share</b>: <code>SUM(sales)</code> by <b>Best ten</b>. Two bars: in and out.</li></ol>`,
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
can: { sheets: true, sets: true, calc: false }, sheets: [{ name: 'Products' }],
    goals: [
      { t: 'The set Best ten', f: function (s, h) { return (!!h.set('Best ten') && h.set('Best ten').f === 'product' && !!h.set('Best ten').top && h.set('Best ten').top.n === 10); } },
      { t: 'All 37 products, sorted and coloured by the set', f: function (s, h) { return (h.on('rows', 'product', 'Products') && h.on('color', 'Best ten', 'Products') && h.sorted('product', 'SUM(sales)', 'Products') && h.marks('Products') === 37); } },
      { t: 'In against out', f: function (s, h) { return (h.on('rows|cols', 'Best ten', 'Share') && h.on('rows|cols', 'SUM(sales)', 'Share') && h.marks('Share') === 2); } }
    ],
    ask: [
      { q: 'The best ten bring 184,413 of 448,235. What does this tell Omar?', options: [['Nothing', 'It is a clear hint for the stock.'], ['The other 27 can be thrown out', 'They bring 59%, and many people come for them.'], ['27% of the products bring 41% of the sales: these ten must never run out', 'A set shows a share, not a judgement about the rest.']], answer: 2 }
    ],
    hint: 'You find "Largest first" in the menu of the pill <code>product</code>.',
    solution: `set Best ten = product top 10 by SUM(sales)
rows product
cols SUM(sales)
color Best ten
sort product by SUM(sales) desc
sheet Share
rows Best ten
cols SUM(sales)`
  });

  DESK.lab('sales-target', {
    kind: 'tableau',
    text: `<ol><li>Columns: <code>MONTH(date)</code> as a point in time. Rows: <code>SUM(sales)</code> and <code>SUM(target)</code>. Filter: <code>YEAR(date)</code> = 2026.</li><li>Marks: <code>SUM(sales)</code> as <b>bars</b>, <code>SUM(target)</code> as a <b>line</b>.</li><li><b>Dual axis</b>, with the <b>same scale</b> (More).</li><li>Sheet <b>Combined</b>: the same with <code>Measure Values</code> on Rows and <code>Measure Names</code> on Colour, with <code>SUM(sales)</code> and <code>SUM(target)</code>, as lines.</li></ol>`,
    data: function (F, t) { return { Sales: F.sales(), Targets: t() }; }, base: 'Sales', can: { links: true, calc: false }, fields: ['shop', 'category', 'product', 'date', 'quantity', 'sales', 'cost', 'month', 'target'], sheets: [{ name: 'Targets by shop' }],
links: [{ to: 'Targets', on: [['shop', 'shop'], ["DATETRUNC('month',[date])", 'month']], kind: 'relate' }], can: { sheets: true, calc: false }, sheets: [{ name: 'Sales and target' }],
    goals: [
      { t: 'Sales and target for 2026', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Sales and target') && h.on('rows', 'SUM(sales)', 'Sales and target') && h.on('rows', 'SUM(target)', 'Sales and target') && h.members('MONTH(date)~', 'Sales and target').length === 6); } },
      { t: 'Bars and a line', f: function (s, h) { return (h.mark('Sales and target', 'SUM(sales)') === 'bar' && h.mark('Sales and target', 'SUM(target)') === 'line'); } },
      { t: 'One common scale', f: function (s, h) { return (h.sheet('Sales and target').dual === 'sync'); } },
      { t: 'Combined, with names and values', f: function (s, h) { return (h.on('rows', 'Measure Values', 'Combined') && h.on('color', 'Measure Names', 'Combined') && h.sheet('Combined').measures.length === 2 && h.on('cols', 'MONTH(date)~', 'Combined')); } }
    ],
    ask: [
      { q: 'Without the same scale, the target line sometimes lies clearly above the bars and sometimes below. What is the risk?', options: [['People compare heights that belong to different scales', 'Sales can look as if they reached the target when they didn\'t.'], ['None, experts notice it', 'Even experts look at the picture first.'], ['The file gets too large', 'No.']], answer: 0 }
    ],
    hint: 'With two green pills on Rows, the Marks card shows a separate kind of mark for each.',
    solution: `cols MONTH(date)~
rows SUM(sales), SUM(target)
filter YEAR(date) in 2026
mark bar on SUM(sales)
mark line on SUM(target)
dual sync
sheet Combined
cols MONTH(date)~
rows Measure Values
color Measure Names
measures SUM(sales), SUM(target)
mark line`
  });
})();
