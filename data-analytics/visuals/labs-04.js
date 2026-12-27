/* Tools inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-workbook', {
    kind: 'sheet',
    text: `<p>All 650 orders of June 2026 stand on this sheet. One row is one order.</p>
<ol><li>Click a cell of the list and press <b>Make table</b>. Call it <code>Orders</code>.</li><li>In <code>J2</code>, count the orders: <code>=ROWS(Orders)</code>.</li><li>In <code>J3</code>, add up the amounts: <code>=SUM(Orders[amount])</code>.</li></ol>`,
    sheet: `# June
!data june
!format F #,##0.00
!width I 150
!cell I2 Orders
!cell I3 Sales
!format J3 $#,##0.00
!input J2:J3
!freeze 1`,
    tools: ['table', 'sort', 'filter'], h: 400, data: { june: function () { return FERN.orderList('2026-06-01', '2026-06-30').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, town: o.town, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
      { t: 'The list is a table called <code>Orders</code>', f: function (s, h) { return (h.table('Orders')); } },
      { t: '<code>J2</code> counts the rows of the table', f: function (s, h) { return (h.is('J2', 650) && /Orders/i.test(h.f('J2'))); } },
      { t: '<code>J3</code> adds up the column <code>amount</code> by its name', f: function (s, h) { return (h.is('J3', '=SUM(F2:F651)') && /Orders\[/i.test(h.f('J3'))); } }
    ],
    hint: 'If you type <code>=SUM(Orders[</code>, the names of the columns appear, and you can pick one.',
    solution: `table A1:F651 as Orders
J2: =ROWS(Orders)
J3: =SUM(Orders[amount])`
  });

  DESK.lab('find-ten-orders', {
    kind: 'sheet',
    text: `<p>Rosa wants to write a card to the customers with the largest orders in June.</p>
<ol><li>Sort the list by <code>amount</code>, the largest first: click a cell in column F and press <b>Sort ↓</b>.</li><li>In <code>J2</code>, add up the ten largest: <code>=SUM(F2:F11)</code>.</li><li>Then filter so that you only see orders from <b>Harbour Street</b> over <b>$80</b>. In <code>J3</code>, count the visible ones: <code>=SUBTOTAL(103, A2:A651)</code>.</li></ol>`,
    sheet: `# June
!data june
!format F #,##0.00
!cell I2 Ten largest
!cell I3 Visible orders
!format J2 $#,##0.00
!input J2:J3
!width I 130`,
    tools: ['sort', 'filter'], h: 420, data: { june: function () { return FERN.orderList('2026-06-01', '2026-06-30').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, town: o.town, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
      { t: 'The orders are sorted by amount, the largest first', f: function (s, h) { return (h.sorted('F2:F651', true)); } },
      { t: 'The sum of the ten largest', f: function (s, h) { return (h.is('J2', FERN.orderList('2026-06-01', '2026-06-30').map((o) => o.amount).sort((a, b) => b - a).slice(0, 10).reduce((a, b) => a + b, 0))); } },
      { t: 'Only Harbour Street over $80 is visible, and <code>J3</code> counts it', f: function (s, h) { return (h.is('J3', FERN.orderList('2026-06-01', '2026-06-30').filter((o) => o.shop === 'Harbour Street' && o.amount > 80).length)); } }
    ],
    hint: 'For the filter, press <b>Filter</b>, open the small arrow in the header <code>shop</code>, then the one in <code>amount</code>.',
    solution: `sort A1:F651 by F desc
J2: =SUM(F2:F11)
filter A1:F651 C in Harbour Street
filter A1:F651 F > 80
J3: =SUBTOTAL(103,A2:A651)`
  });

  DESK.lab('sales-by-shop', {
    kind: 'sheet',
    text: `<p>The list <code>Orders</code> holds all orders of June. Fill the report on the sheet <b>Report</b>. Write every formula in row 2 so that you can fill it down.</p>
<ol><li><code>B2</code>: the sales of the shop with <code>SUMIFS</code>.</li><li><code>C2</code>: the number of orders with <code>COUNTIFS</code>.</li><li><code>D2</code>: the number of orders over the limit in <code>G1</code>.</li><li>Fill down to row 5.</li></ol>`,
    sheet: `# June
!data june
!table Orders all
!format F #,##0.00
# Report
Shop | Sales | Orders | Large orders | | Large means over | 50
Harbour Street
Mill Lane
Online
Station Road
Total | =SUM(B2:B5) | =SUM(C2:C5) | =SUM(D2:D5)
!format B $#,##0
!width A 140
!width F 150
!input B2:D5
!input G1`,
    active: 'Report', tools: ['sheets'], data: { june: function () { return FERN.orderList('2026-06-01', '2026-06-30').map(function (o) { return { order_id: o.order_id, date: o.date, shop: o.shop, town: o.town, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
      { t: 'The sales of the four shops', f: function (s, h) { return ([2, 3, 4, 5].every((r) => h.is('Report!B' + r, '=SUMIFS(June!F2:F651,June!C2:C651,A' + r + ')'))); } },
      { t: 'The number of orders', f: function (s, h) { return ([2, 3, 4, 5].every((r) => h.is('Report!C' + r, '=COUNTIFS(June!C2:C651,A' + r + ')'))); } },
      { t: 'The orders over the limit in <code>G1</code>', f: function (s, h) { return ([2, 3, 4, 5].every((r) => h.is('Report!D' + r, '=COUNTIFS(June!C2:C651,A' + r + ',June!F2:F651,">"&$G$1)') && /G\$?1/i.test(h.f('Report!D' + r)))); } }
    ],
    hint: '<code>=COUNTIFS(Orders[shop], A2, Orders[amount], "&gt;"&amp;$G$1)</code>',
    solution: `B2: =SUMIFS(Orders[amount],Orders[shop],A2)
C2: =COUNTIFS(Orders[shop],A2)
D2: =COUNTIFS(Orders[shop],A2,Orders[amount],">"&$G$1)
fill B2:D2 to B3:D5`
  });

  DESK.lab('flag-late-orders', {
    kind: 'sheet',
    text: `<p>Fern & Field promises delivery within 4 days. Today is 30 June.</p>
<ol><li><code>E2</code>: the days until delivery. If there is no delivery date, show an empty text <code>""</code>.</li><li><code>F2</code>: "on the way" if there is no date, "late" if it took <b>more than</b> 4 days, otherwise "on time".</li><li>Fill both down, then count the three groups in <code>I2:I4</code> with <code>COUNTIF</code>.</li></ol>`,
    sheet: `Order | Town | Ordered | Delivered | Days | Status | | Status | Orders
26049 | Westbury | 2026-06-01 | 2026-06-03 | | | | on time
26050 | Saltmarsh | 2026-06-01 | 2026-06-05 | | | | late
26051 | Oakford | 2026-06-01 | 2026-06-09 | | | | on the way
26052 | Saltmarsh | 2026-06-01 | 2026-06-04
26053 | Saltmarsh | 2026-06-01 | 2026-06-11
26067 | Westbury | 2026-06-02 | 2026-06-03
26068 | Westbury | 2026-06-02 | 2026-06-10
26070 | Saltmarsh | 2026-06-02 | 2026-06-04
26083 | Saltmarsh | 2026-06-03 | 2026-06-07
26104 | Oakford | 2026-06-04
26129 | Saltmarsh | 2026-06-05 | 2026-06-10
26180 | Oakford | 2026-06-07
!format C:D d mmm
!input E2:F13
!input I2:I4`,
    goals: [
      { t: 'The days, and nothing where the date is missing', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8, 9, 10, 12].every((r) => h.is('E' + r, '=D' + r + '-C' + r)) && [11, 13].every((r) => h.v('E' + r) === '')); } },
      { t: 'The status of every order', f: function (s, h) { return (['on time', 'on time', 'late', 'on time', 'late', 'on time', 'late', 'on time', 'on time', 'on the way', 'late', 'on the way'].every((t, i) => h.v('F' + (i + 2)) === t && h.f('F' + (i + 2))[0] === '=')); } },
      { t: 'The three groups are counted', f: function (s, h) { return (h.is('I2', 6) && h.is('I3', 4) && h.is('I4', 2)); } }
    ],
    hint: '<code>=IF(D2="", "on the way", IF(E2&gt;4, "late", "on time"))</code> or <code>=IFS(D2="", "on the way", E2&gt;4, "late", TRUE, "on time")</code>',
    solution: `E2: =IF(D2="","",D2-C2)
F2: =IFS(D2="","on the way",E2>4,"late",TRUE,"on time")
fill E2:F2 to E3:F13
I2: =COUNTIF(F$2:F$13,H2)
fill I2 to I3:I4`
  });
})();
