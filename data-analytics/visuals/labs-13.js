/* Tools inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('compare-things', {
    kind: 'chart',
    text: `<p>Repair the chart: which shops sold how much in the first half of 2026?</p>
<ol><li>Let the scale start at zero.</li><li>Sort by size.</li><li>Put the numbers on the marks.</li></ol>`,
    data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2026-01-01'; }); }, chart: { type: 'column', x: 'shop', y: 'sales', agg: 'sum', y0: 12000 }, cut: 12000, fields: { shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'zero', 'sort', 'label'], types: ['column', 'bar', 'dot'],
    goals: [
      { t: 'The scale starts at zero', f: function (s, h) { return (h.zero); } },
      { t: 'Largest first', f: function (s, h) { return (h.c.sort === 'desc'); } },
      { t: 'The numbers can be read', f: function (s, h) { return (h.c.label === true); } }
    ],
    ask: [
      { q: 'With the cut scale, Station Road looked like a tenth of Harbour Street. What is it really?', options: [['A tenth', 'That was the effect of the cut.'], ['About 40%', '13,436 of 34,442.'], ['Just as much', 'Look at the numbers.']], answer: 1 }
    ],
    solution: `zero on
sort desc
label on`
  });

  DESK.lab('lines-over-time', {
    kind: 'chart',
    text: `<p>Make the season visible: sales of all shops. (The fall at the very end isn't a crash: the last week has only two days.)</p>
<ol><li>First look at one point per <b>day</b>.</li><li>Then per <b>month</b>: the peak in May.</li><li>Then colour by <code>shop</code>.</li></ol>`,
    data: function (FERN) { return FERN.sales(); }, chart: { type: 'line', x: 'date', y: 'sales', agg: 'sum', unit: 'week' }, fields: { date: { t: 'date', label: 'date' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'unit', 'color', 'stack', 'hl'], types: ['line', 'area', 'column'],
    goals: [
      { t: 'One point per day', f: function (s, h) { return (h.c.unit === 'day'); } },
      { t: 'One point per month', f: function (s, h) { return (h.c.unit === 'month'); } },
      { t: 'A line for each shop, per month', f: function (s, h) { return (h.c.type === 'line' && h.c.unit === 'month' && h.c.color === 'shop'); } }
    ],
    ask: [
      { q: 'Which step shows the season best?', options: [['Day', 'It is there, but hidden behind Saturdays.'], ['Month', 'Thirty points, three peaks in May.'], ['Year', 'Three points can\'t show a season.']], answer: 1 }
    ],
    solution: `unit day
unit month
color shop`
  });

  DESK.lab('spread-makers', {
    kind: 'chart',
    text: `<p>One row is one order from the first half of 2026. Go through these views:</p>
<ol><li>A histogram of <code>amount</code>.</li><li>Box plots of <code>amount</code> per <code>shop</code>.</li><li>A scatter plot of <code>pieces</code> (across) and <code>amount</code> (up).</li></ol>`,
    data: function (FERN) { return FERN.orderList('2026-01-01', '2026-06-30').map(function (o) { return { shop: o.shop, amount: o.amount, pieces: o.pieces }; }); }, chart: { type: 'column', x: 'shop', y: 'amount', agg: 'avg' }, fields: { shop: { t: 'cat', label: 'shop' }, amount: { t: 'num', fmt: '$#,##0', label: 'amount' }, pieces: { t: 'num', label: 'pieces' } }, show: ['type', 'x', 'y', 'agg', 'bins', 'trend'], types: ['column', 'hist', 'box', 'scatter'],
    goals: [
      { t: 'The shape of the amounts', f: function (s, h) { return (h.c.type === 'hist' && (h.c.y && h.c.y[0] === 'amount' || h.c.x === 'amount')); } },
      { t: 'The shops side by side', f: function (s, h) { return (h.c.type === 'box' && h.c.x === 'shop' && h.c.y[0] === 'amount'); } },
      { t: 'Pieces and amount', f: function (s, h) { return (h.c.type === 'scatter' && h.c.x === 'pieces' && h.c.y[0] === 'amount' && h.c.agg === 'none'); } }
    ],
    hint: 'For the scatter plot, set "Work out the" to "as it is": every order is its own point.',
    solution: `type hist
type box
type scatter
x pieces
agg none`
  });

  DESK.lab('calm-the-table', {
    kind: 'sheet',
    text: `<p>A report with too many digits, in no order. Calm it down:</p>
<ol><li>Sort <code>A1:E5</code> by sales, largest first (<code>Sort</code> in the bar).</li><li>Format <code>B2:B5</code> as <code>#,##0</code> and <code>C2:C5</code> as <code>0%</code>, <code>D2:D5</code> as <code>0.0</code>.</li><li>Colour <code>E2:E5</code> as bars, so that the change can be seen at once.</li></ol>`,
    sheet: `Shop | Sales H1 2026 ($) | Share | Days of delivery | Change ($)
Mill Lane | 26017.8821 | 0.24522 | 0.5123 | 938.88
Online | 32200.913 | 0.30351 | 2.61 | 11813.91
Station Road | 13436.12 | 0.12664 | 0.4981 | -3709.88
Harbour Street | 34441.87 | 0.32463 | 0.5074 | 1464.87
!width A 140
!width B 150
!width D 140
!width E 130`,
    tools: ['sort', 'format', 'colour'],
    goals: [
      { t: 'Largest first', f: function (s, h) { return (h.sorted('B2:B5', true)); } },
      { t: 'Fewer digits', f: function (s, h) { return (/^\$?#,##0$/.test(h.fmt('B2')) && /^\$?#,##0$/.test(h.fmt('B5')) && h.fmt('C3') === '0%' && h.fmt('D3') === '0.0'); } },
      { t: 'Bars in the last column', f: function (s, h) { return ((h.rule() || []).some((q) => q.R.c1 === 4 && (q.how === 'bars' || q.bars || q.kind === 'bars' || JSON.stringify(q).includes('bars')))); } }
    ],
    solution: `sort A1:E5 by B desc
format B2:B5 as #,##0
format C2:C5 as 0%
format D2:D5 as 0.0
colour E2:E5 bars`
  });
})();
