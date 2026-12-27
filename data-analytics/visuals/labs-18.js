/* Tools inside the lessons of chapter 18 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('build-the-star', {
    kind: 'bi',
    text: `<p>In the report, every shop has the same sales. The tables don't know each other yet. Go to <b>Model</b> and connect:</p>
<ol><li><code>Sales[shop_id]</code> with <code>Shops[shop_id]</code></li><li><code>Sales[product_id]</code> with <code>Products[product_id]</code></li><li><code>Sales[customer_id]</code> with <code>Customers[customer_id]</code></li></ol>
<p>Then look at the report again.</p>`,
    data: 'star', measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], view: 'report', can: { measure: false }, pages: [{ name: 'Page 1', visuals: [{ id: 'v1', type: 'column', x: 0, y: 0, w: 6, h: 6, rows: ['Shops[shop]'], values: ['Total sales'], title: 'Sales by shop' }, { id: 'v2', type: 'bar', x: 6, y: 0, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'], title: 'Sales by category' }] }],
    goals: [
      { t: 'Sales and Shops are connected', f: function (s, h) { return (h.rel('Sales[shop_id]', 'Shops[shop_id]')); } },
      { t: 'Sales and Products are connected', f: function (s, h) { return (h.rel('Sales[product_id]', 'Products[product_id]')); } },
      { t: 'Sales and Customers are connected', f: function (s, h) { return (h.rel('Sales[customer_id]', 'Customers[customer_id]')); } }
    ],
    ask: [
      { q: 'Before you connected them, each shop showed $448,235. Why?', options: [['Each shop really sold that much', 'It is the total of all four.'], ['A mistake in the measure', 'The measure is the same as now.'], ['Without a relationship, the filter "Harbour Street" doesn\'t reach the sales. So each column added up everything', 'The same large number in every row is the sign of a missing relationship.']], answer: 2 }
    ],
    solution: `relate Sales[shop_id] > Shops[shop_id]
relate Sales[product_id] > Products[product_id]
relate Sales[customer_id] > Customers[customer_id]`
  });

  DESK.lab('proper-calendar', {
    kind: 'bi',
    text: `<ol><li><b>New table</b>: <code>Date</code> = <code>CALENDAR(DATE(2024,1,1), DATE(2026,12,31))</code></li><li><b>New columns</b> in Date: <code>Year</code> = <code>YEAR(Date[Date])</code>, <code>Month number</code> = <code>MONTH(Date[Date])</code>, <code>Month</code> = <code>FORMAT(Date[Date], "mmm")</code></li><li>Connect <code>Sales[order_date]</code> with <code>Date[Date]</code>.</li><li><b>Mark as date table</b>: <code>Date[Date]</code>.</li><li>A chart: columns with <code>Date[Month]</code> and <code>Total sales</code>. The months stand in alphabetical order! Sort <code>Date[Month]</code> by <code>Date[Month number]</code>.</li></ol>`,
    data: 'star', use: ['Sales', 'Shops'], rels: ['Sales[shop_id] > Shops[shop_id]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model', 'data'], view: 'model', can: { table: true, column: true, measure: false, dates: true },
    goals: [
      { t: 'A table with every day of three years', f: function (s, h) { return (h.table('Date') && h.col('Date[Date]') && h.v('COUNTROWS(Date)') === 1096); } },
      { t: 'Year, month number and month', f: function (s, h) { return (h.colSame('Date[Year]', 'YEAR(Date[Date])') && h.colSame('Date[Month number]', 'MONTH(Date[Date])') && !!h.col('Date[Month]')); } },
      { t: 'Connected with the sales', f: function (s, h) { return (h.rel('Sales[order_date]', 'Date[Date]')); } },
      { t: 'Marked as the date table', f: function (s, h) { return (/^date\[date\]$/i.test(h.dateTable() || '')); } },
      { t: 'The months are sorted by their number', f: function (s, h) { return (/month number/i.test(h.sortBy('Date[Month]') || '') && h.visual((v, on) => on(v, 'Date[Month]') && on(v, 'Total sales'))); } }
    ],
    ask: [
      { q: 'Why does "Apr" come first without the sorting?', options: [['The fiscal year begins in April', 'Nothing about this is written in the model.'], ['April is the strongest month', 'That is May.'], ['Text is sorted by the alphabet: Apr, Aug, Dec ...', 'So every text with an order of its own needs a number to sort by. Also weekdays, or "small, medium, large".']], answer: 2 }
    ],
    hint: '"Date table" and "Sort ... by ..." stand below the model, under the relationships.',
    solution: `table Date = CALENDAR(DATE(2024,1,1), DATE(2026,12,31))
column Date[Year] = YEAR(Date[Date])
column Date[Month number] = MONTH(Date[Date])
column Date[Month] = FORMAT(Date[Date], "mmm")
relate Sales[order_date] > Date[Date]
datetable Date[Date]
view report
visual { id: 'a', type: 'column', rows: ['Date[Month]'], values: ['Total sales'], w: 12 }
sortby Date[Month] by Date[Month number]`
  });

  DESK.lab('orders-and-deliveries', {
    kind: 'bi',
    text: `<ol><li>In the model: connect <code>Sales[delivery_date]</code> with <code>Date[Date]</code>. It becomes inactive by itself.</li><li>Measure <code>Delivered sales</code> = <code>CALCULATE([Total sales], USERELATIONSHIP(Sales[delivery_date], Date[Date]))</code></li><li>Columns: <code>Date[Month]</code> with both measures. The page is filtered to Online and 2026.</li></ol>`,
    ready: true, use: ['Sales', 'Shops'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], view: 'model', pages: [{ name: 'Page 1', visuals: [], filters: { 'Shops[shop]': ['Online'], 'Date[Year]': [2026] } }],
    goals: [
      { t: 'The second relationship, inactive', f: function (s, h) { return (h.rel('Sales[delivery_date]', 'Date[Date]', 'off')); } },
      { t: 'The first one is still active', f: function (s, h) { return (h.rel('Sales[order_date]', 'Date[Date]')); }, keep: true },
      { t: 'The measure for deliveries', f: function (s, h) { return (h.same('Delivered sales', 'CALCULATE(SUM(Sales[sales]), USERELATIONSHIP(Sales[delivery_date], Date[Date]))')); } },
      { t: 'A chart with both', f: function (s, h) { return (h.visual((v, on) => on(v, 'Date[Month]') && on(v, 'Total sales') && on(v, 'Delivered sales'))); } }
    ],
    ask: [
      { q: 'The two columns of each month are nearly equal, but not quite. What makes the difference?', options: [['Orders from the last days of a month are delivered in the next one', 'Both numbers are right. They answer different questions.'], ['Orders that were never delivered', 'Those would be missing for good. In fact, most of them turn up a month later.'], ['Rounding', 'The differences are hundreds of dollars.']], answer: 0 }
    ],
    solution: `relate Sales[delivery_date] > Date[Date] off
measure Delivered sales = CALCULATE([Total sales], USERELATIONSHIP(Sales[delivery_date], Date[Date]))
format Delivered sales as $#,##0
view report
visual { id: 'a', type: 'column', rows: ['Date[Month]'], values: ['Total sales', 'Delivered sales'], w: 12 }`
  });
})();
