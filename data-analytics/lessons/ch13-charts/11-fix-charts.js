window.LESSONS.push({
  id: 'fix-charts',
  title: 'Fix-it set',
  summary: 'Five charts to rebuild.',
  sections: [
    {
      heading: 'Five tickets',
      html: `
<p>Five charts from the shared folder of Fern & Field. Each has right numbers, and each fails in another way. Rebuild them so that the reader gets the message in five seconds.</p>
<p>Go through the same questions each time: <b>What sentence should remain? Is it the right type? Zero, order, colours, title?</b></p>
`,
      tip: 'Save the before and the after. A small collection of repaired charts is worth more in an application than a certificate.'
    }
  ],
  exercises: [
    {
      id: 'fix-charts-1',
      title: 'Ticket 1: the pie with six slices',
      instructions: `<p>From Tess: "Which product group is larger, Pots or Garden plants? I can't see it."</p>
<p>Turn it into something from which one can read a ranking, with the numbers on it.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2026-01-01'; }); }, chart: { type: 'pie', x: 'category', y: 'sales', agg: 'sum', depth: true, label: false }, fields: { category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'sort', 'label', 'depth', 'title'], types: ['pie', 'donut', 'treemap', 'bar'],
      goals: [
      { t: 'A ranking', f: function (s, h) { return (h.c.type === 'bar' && h.c.sort === 'desc'); } },
      { t: 'With numbers', f: function (s, h) { return (h.c.label === true); } }
    ],
      solution: `type bar
depth off
sort desc
label on`
    },
    {
      id: 'fix-charts-2',
      title: 'Ticket 2: the zigzag',
      instructions: `<p>From Milo: "Is it getting better or worse at my shop? I only see spikes."</p>
<p>One point per day is too fine. Choose a step that shows the course, and keep only Station Road.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2025-01-01'; }); }, chart: { type: 'line', x: 'date', y: 'sales', agg: 'sum', unit: 'day', color: 'shop' }, fields: { date: { t: 'date', label: 'date' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, filterBy: ['shop'], show: ['type', 'unit', 'color', 'filter', 'title'], types: ['line', 'area', 'column'],
      goals: [
      { t: 'One point per month', f: function (s, h) { return (h.c.unit === 'month' && h.c.type !== 'pie'); } },
      { t: 'Only Station Road', f: function (s, h) { return (h.f.shop && h.f.shop.join() === 'Station Road'); } }
    ],
      ask: [
      { q: 'Better or worse?', options: [['It can\'t be said', 'By month, it can.'], ['Better every month', 'Look at spring 2026.'], ['Worse in spring 2026, and in June back to the level of last year', 'June 2026 is 2,962 against 2,913.']], answer: 2 }
    ],
      solution: `unit month
filter shop in Station Road`
    },
    {
      id: 'fix-charts-3',
      title: 'Ticket 3: the line between shops',
      instructions: `<p>From Rosa: "It looks as if something falls from Harbour Street to Station Road?"</p>
<p>Shops aren't a course of time. Choose the right type and a meaningful order.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.orderList('2026-01-01', '2026-06-30'); }, chart: { type: 'line', x: 'shop', y: 'amount', agg: 'avg', y0: 24, title: 'Average order' }, cut: 24, fields: { shop: { t: 'cat', label: 'shop' }, amount: { t: 'num', fmt: '$#,##0.00', label: 'amount' } }, show: ['type', 'sort', 'zero', 'label', 'title'], types: ['line', 'area', 'column', 'bar'],
      goals: [
      { t: 'Bars instead of a line', f: function (s, h) { return (/bar|column/.test(h.c.type)); } },
      { t: 'From zero, in order of size', f: function (s, h) { return (h.zero && /desc|asc/.test(h.c.sort || '')); } }
    ],
      ask: [
      { q: 'And what does the chart say now?', options: [['The average order is nearly the same in all shops', 'A good message, too. The cut axis had hidden it.'], ['Online is the worst shop', 'The difference is small, and an average order isn\'t a grade.'], ['Station Road is much better than the others', 'From zero, the bars are nearly equally long.']], answer: 0 }
    ],
      solution: `type bar
zero on
sort desc
label on`
    },
    {
      id: 'fix-charts-4',
      title: 'Ticket 4: the coloured mountains',
      instructions: `<p>From Ida: "How has <b>Online</b> developed? The areas lie on top of each other, I can't see where it starts."</p>
<p>Show the course of Online so that it can be read, with the others as a background.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales(); }, chart: { type: 'area', x: 'date', y: 'sales', agg: 'sum', unit: 'quarter', color: 'shop', stack: true }, fields: { date: { t: 'date', label: 'date' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'unit', 'stack', 'hl', 'title'], types: ['area', 'line', 'column'],
      goals: [
      { t: 'Lines that all start at the same zero', f: function (s, h) { return (h.c.type === 'line' && !h.c.stack); } },
      { t: 'Online in colour, the rest grey', f: function (s, h) { return (h.hl.join() === 'Online'); } }
    ],
      solution: `type line
stack off
hl Online`
    },
    {
      id: 'fix-charts-5',
      title: 'Ticket 5: 37 bars',
      instructions: `<p>From Omar: "I need the five products that sell the least, to clear the shelf."</p>
<p>Show only the ones he needs.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2025-07-01'; }); }, chart: { type: 'column', x: 'product', y: 'sales', agg: 'sum' }, fields: { product: { t: 'cat', label: 'product' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'sort', 'top', 'label', 'title'], types: ['column', 'bar', 'pie'],
      goals: [
      { t: 'Lying bars, smallest first', f: function (s, h) { return (h.c.type === 'bar' && h.c.sort === 'asc'); } },
      { t: 'Only five', f: function (s, h) { return (h.c.top === 5); } },
      { t: 'A title that says what it is', f: function (s, h) { return (h.title.length > 10); } }
    ],
      solution: `type bar
sort asc
top 5
label on
title The five weakest products since July 2025`
    }
  ],
  quiz: [
    { q: 'Before you rebuild a chart, you ask first:', options: ['Which colours are in fashion?', 'Which sentence should remain?', 'How many rows does the table have?', 'Which program was used?'], answer: 1, explain: 'Everything else follows from this.' },
    { q: 'A line connects Harbour Street, Mill Lane and Online. What is wrong?', options: ['The colour', 'A line claims a course where there is none', 'There should be more shops', 'Nothing'], answer: 1, explain: 'Things: bars. Time: lines.' },
    { q: 'After the repair, all bars are nearly equally long. Was the work in vain?', options: ['Yes', 'No: "There is hardly a difference" is the message', 'Yes, cut the axis again', 'One should change the data'], answer: 1, explain: 'The chart before had claimed a difference that doesn\'t exist.' }
  ],
  project:
  {
    id: 'fix-charts-p',
    title: 'Your chart for the wall',
    instructions: `<p>Rosa wants to hang up <b>one</b> chart in the staff room: "How are we doing?" You decide what it shows. The conditions:</p>
<ol><li>A course over time, per month.</li><li>At most two colours stand out.</li><li>A title with a message and a number.</li><li>The scale starts at zero.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.sales(); }, chart: { type: 'pie', x: 'shop', y: 'sales', agg: 'sum' }, fields: { date: { t: 'date', label: 'date' }, shop: { t: 'cat', label: 'shop' }, category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, filterBy: ['shop'], show: ['type', 'x', 'unit', 'y', 'color', 'hl', 'zero', 'filter', 'title'], types: ['pie', 'line', 'area', 'column', 'bar'],
    goals: [
    { t: 'Over time, per month', f: function (s, h) { return (/line|area|column/.test(h.c.type) && h.c.x === 'date' && h.c.unit === 'month' && h.c.y[0] === 'sales'); } },
    { t: 'At most two colours stand out', f: function (s, h) { return (h.c.type !== 'pie' && (!h.c.color || (h.hl.length >= 1 && h.hl.length <= 2))); } },
    { t: 'A title with a number', f: function (s, h) { return (/\d/.test(h.title) && h.title.length > 15); } },
    { t: 'From zero', f: function (s, h) { return (h.zero && h.c.type !== 'pie'); } }
  ],
    solution: `type column
x date
unit month
title May 2026 was our best month so far: $23,635`
  }
});
