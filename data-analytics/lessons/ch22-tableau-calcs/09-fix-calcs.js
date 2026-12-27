window.LESSONS.push({
  id: 'fix-calcs',
  title: 'Fix-it set',
  summary: 'Five calculations that lie.',
  sections: [
    {
      heading: 'Five tickets',
      html: `
<p>All five calculations are <b>valid</b>. Tableau doesn't complain. And all of them say something other than what people read. This is more dangerous than an error message.</p>
<p>Your way: read the formula aloud, say what 100% is, and check <b>one</b> number by hand.</p>
`,
      tip: 'Make a small test sheet for every important calculation: one customer, one month, one shop, and beside it the numbers that you counted by hand.'
    }
  ],
  exercises: [
    {
      id: 'fix-calcs-1',
      title: 'Ticket 1: The margin that is too good',
      instructions: `<p>Rosa: "The bank says 57.9%, your sheet says 61.2%." The sheet should show the margin <b>of the totals</b>.</p>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
calcs: { Margin: 'AVG(([sales] - [cost]) / [sales])' }, sheets: [{ name: 'Margin', rows: ['shop'], label: ['Margin'], totals: { rows: true } }],
      goals: [
      { t: 'The margin comes from the totals', f: function (s, h) { return (h.equals('Margin', '(SUM([sales]) - SUM([cost])) / SUM([sales])')); } },
      { t: 'It still stands by shop', f: function (s, h) { return (h.on('rows', 'shop', 'Margin') && h.on('label', 'Margin', 'Margin')); }, keep: true }
    ],
      ask: [
      { q: 'Why was the wrong one higher?', options: [['Cheap seeds have high margins and many lines, and in the average each line counts the same', 'The totals give more weight to expensive plants, as the money does.'], ['Because of returns', 'They don\'t play a role here.'], ['By chance', 'There is a reason.']], answer: 0 }
    ],
      solution: `calc Margin = (SUM([sales]) - SUM([cost])) / SUM([sales])`
    },
    {
      id: 'fix-calcs-2',
      title: 'Ticket 2: 100% everywhere',
      instructions: `<p>Omar wanted the share of each category <b>within its shop</b>. He sees 100% in every row.</p>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { quick: false }, calcs: { Share: 'SUM([sales]) / TOTAL(SUM([sales]))' }, formats: { Share: '0.0%' }, sheets: [{ name: 'Share', rows: ['shop', 'category'], label: ['Share'], using: { Share: 'across' } }],
      goals: [
      { t: 'Each shop adds up to 100%', f: function (s, h) { return (Math.abs(h.val({ shop: 'Harbour Street', category: 'Houseplants' }, 'Share', 'Share') - 0.36254) < 0.0005); } }
    ],
      ask: [
      { q: 'Why was it 100% everywhere?', options: [['The formula is wrong', 'The formula is right.'], ['It was computed across, and across there is only one cell in each row', 'Each one divided by itself.'], ['The filter is missing', 'None is needed.']], answer: 1 }
    ],
      solution: `using Share pane down`
    },
    {
      id: 'fix-calcs-3',
      title: 'Ticket 3: Forever new',
      instructions: `<p>Ida: "According to this, all 1,806 customers of 2026 are new. But I have known many of them for years!" The filter on the year cuts off the past. <code>First day</code> should know the <b>real</b> first day, although only 2026 is shown.</p>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
calcs: { 'First day': '{ FIXED [customer_id] : MIN([date]) }', Kind: "IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF YEAR([First day]) = 2026 THEN 'New in 2026' ELSE 'Older' END" }, sheets: [{ name: 'New customers', rows: ['Kind'], label: ['COUNTD(customer_id)'], filters: [{ f: 'YEAR(date)', in: [2026], context: true }] }],
      goals: [
      { t: 'Older customers are recognised', f: function (s, h) { return (h.members('Kind', 'New customers').includes('Older') && h.near(h.val({ Kind: 'New in 2026' }, 'COUNTD(customer_id)', 'New customers'), 726)); } },
      { t: 'Still only 2026', f: function (s, h) { return (!!h.filter('YEAR(date)', 'New customers')); }, keep: true }
    ],
      ask: [
      { q: 'Why did the context filter do harm here?', options: [['It is too slow', 'Not the point.'], ['Context filters are always bad', 'In Lesson 22.2 it was the solution.'], ['It runs before FIXED, so FIXED only saw 2026, and everybody seemed new', 'The same tool, once medicine, once poison.']], answer: 2 }
    ],
      solution: `filter YEAR(date) in 2026`
    },
    {
      id: 'fix-calcs-4',
      title: 'Ticket 4: The average that isn\'t one',
      instructions: `<p>Milo: "On an average day, my shop sells for $14?!" The sheet should show the average <b>daily total</b> by shop.</p>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
calcs: { 'Average day': 'AVG([sales])' }, formats: { 'Average day': '$#,##0.00' }, sheets: [{ name: 'Average day', rows: ['shop'], label: ['Average day'] }],
      goals: [
      { t: 'First per day, then the average', f: function (s, h) { return (Math.abs(h.val({ shop: 'Station Road' }, 'Average day', 'Average day') - 98.099) < 0.01 && Math.abs(h.val({ shop: 'Harbour Street' }, 'Average day', 'Average day') - 168.306) < 0.01); } }
    ],
      ask: [
      { q: 'Station Road is closed on Mondays. Are the Mondays in the average?', options: [['No, only days with sales', '"On an open day" is the right wording.'], ['Yes, as 0', 'Days without rows don\'t exist in the data.'], ['Yes, with the value of Tuesday', 'No.']], answer: 0 }
    ],
      solution: `calc Average day = AVG({ INCLUDE [date] : SUM([sales]) })`
    },
    {
      id: 'fix-calcs-5',
      title: 'Ticket 5: The jump',
      instructions: `<p>Tess: "The growth of March is 64%, that can't be." Somebody filtered out <b>February</b> ("because it was so short"), and <code>Growth</code> compares with the neighbour in the view.</p>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
calcs: { Growth: '(SUM([sales]) - LOOKUP(SUM([sales]), -1)) / LOOKUP(SUM([sales]), -1)' }, formats: { Growth: '0.0%' }, sheets: [{ name: 'Growth', cols: ['MONTH(date)'], rows: ['Growth'], mark: 'bar', filters: [{ f: 'YEAR(date)', in: [2026] }, { f: 'MONTH(date)', not: [2] }] }],
      goals: [
      { t: 'February is back', f: function (s, h) { return (h.members('MONTH(date)', 'Growth').length === 6); } },
      { t: 'March against February: 49.2%', f: function (s, h) { return (h.shows('Growth').some((x) => Math.abs(x - 0.4916) < 0.0005)); } },
      { t: 'Still only 2026', f: function (s, h) { return (!!h.filter('YEAR(date)', 'Growth')); }, keep: true }
    ],
      solution: `filter MONTH(date) off`
    }
  ],
  quiz: [
    { q: 'Every row of a share shows 100%. What do you check?', options: ['The data source', 'The direction in Compute using', 'The colours', 'The date'], answer: 1, explain: 'Usually it is calculated along a direction with only one cell.' },
    { q: 'FIXED only sees 2026, although it should see everything. What could be the reason?', options: ['The year is filtered in the context, or already in the data source', 'FIXED is broken', 'The year is blue', 'A table calculation'], answer: 0, explain: 'These filters run before FIXED.' },
    { q: 'What is the best test for a calculation?', options: ['That it doesn\'t show an error', 'Check one single case by hand', 'That Rosa likes it', 'A second formula of the same kind'], answer: 1, explain: 'Valid isn\'t the same as right.' }
  ],
  project:
  {
    id: 'fix-calcs-p',
    title: 'The customer report',
    instructions: `<p>Ida needs a workbook for the talk with the bank. Four fields, three sheets.</p>
<ol><li><b>First day</b> and <b>Year of first order</b> (<code>YEAR([First day])</code>): for each customer.</li><li>Sheet <b>Cohorts</b>: columns <code>YEAR(date)</code>, rows <code>Year of first order</code> (as a dimension), label <code>SUM(sales)</code>, without unknown customers (filter <code>customer_id</code>: use a field <b>Known</b> = <code>NOT ISNULL([customer_id])</code> and the filter "true").</li><li><b>Value per customer</b> = <code>SUM([sales]) / COUNTD([customer_id])</code>. Sheet <b>Value</b>: rows <code>channel</code>, label <code>Value per customer</code>, only known customers, sorted, largest first.</li><li><b>Share</b> = share of the total, Sheet <b>Channels</b>: rows <code>channel</code>, label <code>Share</code>, only known customers, adds up to 100%.</li></ol>`,
    kind: 'tableau',
    can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
formats: { 'Value per customer': '$#,##0.00', Share: '0.0%', 'Year of first order': '0' }, sheets: [{ name: 'Cohorts' }],
    goals: [
    { t: 'First day and its year', f: function (s, h) { return (h.equals('First day', '{ FIXED [customer_id] : MIN([date]) }', { rows: ['shop'] }) && h.uses('Year of first order', 'YEAR([First day])')); } },
    { t: 'Cohorts: known customers only', f: function (s, h) { return (h.on('cols', 'YEAR(date)', 'Cohorts') && h.sheet('Cohorts').rows.length === 1 && h.on('label', 'SUM(sales)', 'Cohorts') && h.marks('Cohorts') === 6 && h.near(h.shows('Cohorts').reduce((a, b) => a + b, 0), 318507.18)); } },
    { t: 'Value per customer by channel, sorted', f: function (s, h) { return (h.equals('Value per customer', 'SUM([sales]) / COUNTD([customer_id])') && h.marks('Value') === 5 && h.sorted('channel', 'Value per customer', 'Value')); } },
    { t: 'The shares of the channels add up to 100%', f: function (s, h) { return (h.marks('Channels') === 5 && Math.abs(h.shows('Channels').reduce((a, b) => a + b, 0) - 1) < 1e-6); } }
  ],
    hint: 'Drop <code>Known</code> on Filters and keep only True.',
    solution: `calc First day = { FIXED [customer_id] : MIN([date]) }
calc Year of first order = YEAR([First day])
calc Known = NOT ISNULL([customer_id])
rows YEAR(First day)
cols YEAR(date)
label SUM(sales)
filter Known true
sheet Value
calc Value per customer = SUM([sales]) / COUNTD([customer_id])
rows channel
label Value per customer
filter Known true
sort channel by Value per customer desc
sheet Channels
calc Share = SUM([sales]) / TOTAL(SUM([sales]))
rows channel
label Share
filter Known true
using Share down`
  }
});
