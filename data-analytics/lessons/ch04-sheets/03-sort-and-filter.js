window.LESSONS.push({
  id: 'sort-and-filter',
  title: 'Sorting and filtering',
  summary: 'Several levels, conditions, and the danger of sorting a single column.',
  sections: [
    {
      heading: 'Sorting changes the sheet',
      html: `
<p>Sorting puts the rows into another order. The question behind it is usually "which are the largest?" or "what belongs together?". With <b>several levels</b> you answer both: first by shop, and within each shop by amount.</p>
<p>The great danger: <b>a sort must always move whole rows.</b> If you select a single column and sort only that, the amounts move and the customers stay. Every amount now belongs to somebody else. The table looks perfect, and it is destroyed.</p>
<p>Modern programs ask before they do it. Always choose "expand the selection". And keep one column that restores the original order, such as the order number.</p>
`
    },
    {
      heading: 'Filtering hides, it doesn\'t delete',
      html: `
<p>A filter shows only the rows that fit a condition: shop is Mill Lane, amount over $50, date in the second week. The other rows are still there.</p>
<p>Two things surprise people:</p>
<ul><li><code>=SUM(F2:F651)</code> still adds up <b>all</b> rows, the hidden ones too. If you only want the visible ones, use <code>=SUBTOTAL(109, F2:F651)</code>. The 109 stands for "sum, visible rows only".</li><li>Conditions in several columns all have to be true: Mill Lane <b>and</b> over $50.</li></ul>
<p>If you see a sheet for the first time, check whether a filter is on. The row numbers tell you: if they jump from 7 to 23, something is hidden.</p>
`,
      tip: 'After sorting, look at one row that you know. Does it still belong together?'
    }
  ],
  exercises: [
    {
      id: 'sort-and-filter-1',
      title: 'The strange discount list',
      instructions: `<p>A colleague sends you a list of customers and their discounts. Yesterday, Ruth Banks had 5% and a yearly turnover of $900. Today the list says 20% at $900, and everybody else looks a bit different too. What probably happened?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The discounts were raised.', why: 'For everybody at once, and all differently?' },
      { text: 'Somebody sorted the column with the discounts alone.', why: 'The values are all still there, but they belong to other people.' },
      { text: 'The sheet has a virus.', why: 'Rarely the explanation.' },
      { text: 'The filter is on.', why: 'A filter hides rows. It doesn\'t move values.' }
    ],
      answer: 1,
      explain: 'It can\'t be repaired by thinking. Undo, or the version of yesterday, is the only way back.'
    },
    {
      id: 'sort-and-filter-2',
      title: 'Sorted twice',
      instructions: `<p>Milo wants a list for the stock check: sorted by <b>supplier</b> (A to Z), and within each supplier by <b>stock</b>, the smallest first. Use <b>Sort by...</b>, which offers several levels.</p>
<p>Then filter to products with <b>fewer than 10</b> pieces.</p>`,
      kind: 'sheet',
      sheet: `Product | Supplier | Stock
Monstera | Greenway | 14
Boston fern | Fernhill | 6
Moth orchid | Lindqvist | 9
Lavender | Fernhill | 38
Climbing rose | Rosewood | 4
Snake plant | Greenway | 21
Pothos | Fernhill | 17
Olive tree | Lindqvist | 3
Hydrangea | Greenway | 7
Box hedge | Rosewood | 25
Calathea | Fernhill | 11
Peace lily | Greenway | 5
!width A 140`,
      tools: ['sort', 'filter'],
      goals: [
      { t: 'Sorted by supplier, then by stock', f: function (s, h) { return (['Boston fern', 'Calathea', 'Pothos', 'Lavender', 'Peace lily', 'Hydrangea', 'Monstera', 'Snake plant', 'Olive tree', 'Moth orchid', 'Climbing rose', 'Box hedge'].every((p, i) => h.v('A' + (i + 2)) === p)); } },
      { t: 'Only the six products with fewer than 10 pieces are visible', f: function (s, h) { return (h.filtered() && h.shown() === 6); } }
    ],
      hint: 'In <b>Sort by...</b> the first level is Supplier, the second is Stock. Then open the filter in the header Stock and choose "less than 10".',
      solution: `sort A1:C13 by B, C
filter A1:C13 C < 10`
    }
  ],
  quiz: [
    { q: 'What happens if you sort one column alone?', options: ['Nothing', 'The other columns follow by themselves', 'The values belong to the wrong rows afterwards', 'The sheet shows an error'], answer: 2, explain: 'It looks fine, and that is the danger.' },
    { q: 'Which formula adds up only the visible rows of a filtered list?', options: ['<code>=SUM(F2:F99)</code>', '<code>=SUBTOTAL(109, F2:F99)</code>', '<code>=COUNT(F2:F99)</code>', '<code>=SUMIF(F2:F99)</code>'], answer: 1, explain: '<code>SUM</code> doesn\'t care about filters.' },
    { q: 'The row numbers jump from 12 to 40. What does that tell you?', options: ['27 rows were deleted', '27 rows are hidden, probably by a filter', 'The numbering is broken', 'The list is sorted'], answer: 1, explain: 'Look for the filter before you work on.' }
  ],
  project:
  {
    id: 'sort-and-filter-p',
    title: 'Three questions, one list',
    instructions: `<p>The list shows all online orders of the first week of June. Answer Ida's questions on the right. Use sorting and filters to look, and formulas for the results.</p>
<ol><li><code>J2</code>: the sum of all orders.</li><li>Filter to orders with <b>more than 5 pieces</b>. <code>J3</code>: how many are visible (<code>SUBTOTAL(103, ...)</code>), <code>J4</code>: their sum (<code>SUBTOTAL(109, ...)</code>).</li><li>Leave the filter on and sort by amount, the largest first.</li></ol>`,
    kind: 'sheet',
    sheet: `# Online
!data online
!format E #,##0.00
!cell I2 Sum of all orders
!cell I3 Visible orders
!cell I4 Sum of the visible ones
!format J2 $#,##0.00
!format J4 $#,##0.00
!input J2:J4
!width I 180`,
    tools: ['sort', 'filter'], data: { online: function () { return FERN.orderList('2026-06-01', '2026-06-07').filter(function (o) { return o.shop === 'Online'; }).map(function (o) { return { order_id: o.order_id, date: o.date, town: o.town, pieces: o.pieces, amount: o.amount }; }); } },
    goals: [
    { t: 'The sum of all orders', f: function (s, h) { return (h.is('J2', '=SUM(E2:E49)') && !/SUBTOTAL/i.test(h.f('J2'))); } },
    { t: 'Number and sum of the orders with more than 5 pieces', f: function (s, h) { return ((() => { const L = FERN.orderList('2026-06-01', '2026-06-07').filter((o) => o.shop === 'Online' && o.pieces > 5); return h.is('J3', L.length) && h.is('J4', L.reduce((a, o) => a + o.amount, 0)); })()); } },
    { t: 'The list is sorted by amount, the largest first', f: function (s, h) { return (h.sorted('E2:E49', true)); } }
  ],
    ask: [
    { q: 'The total in <code>J2</code> didn\'t change when you filtered. Why?', options: [['The filter doesn\'t work', 'It does. The rows are hidden.'], ['<code>SUM</code> adds up hidden rows too, only <code>SUBTOTAL</code> leaves them out', 'Good to know before you send a "filtered" total.'], ['The hidden rows are empty', 'They still contain their values.']], answer: 1 }
  ],
    hint: '<code>=SUBTOTAL(103,A2:A49)</code> counts the visible rows, <code>=SUBTOTAL(109,E2:E49)</code> adds them up.',
    solution: `J2: =SUM(E2:E49)
sort A1:E49 by E desc
filter A1:E49 D > 5
J3: =SUBTOTAL(103,A2:A49)
J4: =SUBTOTAL(109,E2:E49)`
  }
});
