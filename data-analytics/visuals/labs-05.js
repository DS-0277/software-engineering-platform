/* Tools inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('living-list', {
    kind: 'sheet',
    text: `<p>Omar wants a list of all online orders that took more than 7 days. It should update itself.</p>
<ol><li><code>H2</code>: all rows of the table <code>Online</code> with <code>days</code> over the limit in <code>F1</code>, sorted by days, the longest first: <code>=SORT(FILTER(Online, Online[days]&gt;F1), 4, -1)</code>.</li><li><code>F2</code>: how many there are: <code>=ROWS(H2#)</code>.</li><li><code>F3</code>: from how many different towns: <code>=ROWS(UNIQUE(...))</code> on the third column of the list. <code>INDEX(H2#, , 3)</code> gives you this column.</li></ol>`,
    sheet: `# June
!data online
!table Online all
!cell E1 More than ... days
!cell F1 7
!cell E2 Parcels
!cell E3 Towns
!cell H1 order_id
!cell I1 date
!cell J1 town
!cell K1 days
!format I d mmm
!width E 160
!width F 60
!input F1:F3`,
    data: { online: function () { return FERN.orderList('2026-06-01', '2026-06-30').filter(function (o) { return o.shop === 'Online' && o.delivered; }).map(function (o) { return { order_id: o.order_id, date: o.date, town: o.town, days: Math.round((new Date(o.delivered) - new Date(o.date)) / 864e5) }; }); } },
    goals: [
      { t: 'The list shows all parcels over the limit, the longest first', f: function (s, h) { return ((() => { const L = FERN.orderList('2026-06-01', '2026-06-30').filter((o) => o.shop === 'Online' && o.delivered && (new Date(o.delivered) - new Date(o.date)) / 864e5 > h.v('F1')); const K = h.vals('K2:K' + (L.length + 1)); return L.length > 0 && K.every((x) => typeof x === 'number' && x > h.v('F1')) && h.sorted('K2:K' + (L.length + 1), true) && /FILTER/i.test(h.f('H2')); })()); } },
      { t: 'The number of parcels follows the list', f: function (s, h) { return (h.is('F2', '=COUNTIF(D2:D400,">"&F1)') && /H2/i.test(h.f('F2'))); } },
      { t: 'The number of towns', f: function (s, h) { return ((() => { const L = FERN.orderList('2026-06-01', '2026-06-30').filter((o) => o.shop === 'Online' && o.delivered && (new Date(o.delivered) - new Date(o.date)) / 864e5 > h.v('F1')); return h.is('F3', new Set(L.map((o) => o.town)).size); })()); } }
    ],
    hint: '<code>=ROWS(UNIQUE(INDEX(H2#, , 3)))</code>. When it works, type 5 into F1 and watch the list grow.',
    solution: `H2: =SORT(FILTER(Online,Online[days]>F1),4,-1)
F2: =ROWS(H2#)
F3: =ROWS(UNIQUE(INDEX(H2#,,3)))`
  });

  DESK.lab('monthly-review', {
    kind: 'sheet',
    text: `<p>Rosa wants a review of the first half of 2026. The table <code>Sales</code> is ready.</p>
<ol><li>Build a PivotTable with <b>shop</b> in rows, <b>date by month</b> in columns and the sum of <b>sales</b>.</li><li>Add a second one: <b>category</b> in rows, <b>shop</b> in columns, sales shown as <b>share of the column</b>.</li><li>Add a third: <b>category</b> in rows, with a calculated field <code>margin</code> = <code>(sales - cost) / sales</code>.</li></ol>`,
    sheet: `# Data
!data lines
!table Sales all
!format E:F #,##0.00`,
    tools: ['pivot', 'sheets'], h: 460, data: { lines: function () { return FERN.sales().filter(function (r) { return r.date >= '2026-01-01'; }).map(function (r) { return { date: r.date, shop: r.shop, category: r.category, product: r.product, sales: r.sales, cost: r.cost }; }); } },
    goals: [
      { t: 'Sales per shop and month', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'shop') && h.has(p.cols, 'date by month') && p.values.some((v) => /^sales$/i.test(v.f)))); } },
      { t: 'Categories as a share of each shop', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'category') && h.has(p.cols, 'shop') && p.values.some((v) => /^sales$/i.test(v.f) && v.show === 'column share'))); } },
      { t: 'The margin per category as a calculated field', f: function (s, h) { return (h.pivot((p) => h.has(p.rows, 'category') && Object.keys(p.fields || {}).some((n) => p.values.some((v) => v.f === n) && /sales/i.test(p.fields[n]) && /cost/i.test(p.fields[n]) && /\//.test(p.fields[n])))); } }
    ],
    hint: 'For the share, click the value field and choose "share of the column".',
    solution: `pivot { name: 'P1', from: 'Sales', rows: ['shop'], cols: ['date by month'], values: [{ f: 'sales', agg: 'SUM' }] }
pivot { name: 'P2', from: 'Sales', rows: ['category'], cols: ['shop'], values: [{ f: 'sales', agg: 'SUM', show: 'column share' }] }
pivot { name: 'P3', from: 'Sales', rows: ['category'], cols: [], values: [{ f: 'margin', fmt: '0.0%' }], fields: { margin: '(sales - cost) / sales' } }`
  });

  DESK.lab('pivot-in-one-formula', {
    kind: 'sheet',
    text: `<p>The table <code>Orders</code> contains the orders of June.</p>
<ol><li><code>H2</code>: the sales per shop with <code>GROUPBY</code>, the largest first.</li><li><code>K2</code>: shops in rows, <b>weeks</b> in columns, with <code>PIVOTBY</code> (column <code>week</code>).</li></ol>`,
    sheet: `# June
!data june
!table Orders all
!format E #,##0.00
!format I #,##0
!format L:R #,##0
!width H 130
!width K 130`,
    data: { june: function () { return FERN.orderList('2026-06-01', '2026-06-28').map(function (o) { return { order_id: o.order_id, date: o.date, week: 'week ' + (Math.floor((+o.date.slice(8) - 1) / 7) + 1), shop: o.shop, amount: o.amount }; }); } },
    goals: [
      { t: 'Sales per shop with GROUPBY, the largest first', f: function (s, h) { return (/GROUPBY/i.test(h.f('H2')) && ['Harbour Street', 'Mill Lane', 'Online', 'Station Road'].includes(h.v('H2')) && h.sorted('I2:I5', true)); } },
      { t: 'Shops and weeks with PIVOTBY', f: function (s, h) { return (/PIVOTBY/i.test(h.f('K2')) && (() => { let n = 0; for (let r = 2; r < 9; r++) for (const c of 'KLMNOPQ') if (/week 4|Station Road/.test(String(h.v(c + r)))) n++; return n >= 2; })()); } }
    ],
    hint: '<code>=GROUPBY(Orders[shop], Orders[amount], SUM, , , -2)</code> and <code>=PIVOTBY(Orders[shop], Orders[week], Orders[amount], SUM)</code>',
    solution: `H2: =GROUPBY(Orders[shop],Orders[amount],SUM,,,-2)
K2: =PIVOTBY(Orders[shop],Orders[week],Orders[amount],SUM)`
  });
})();
