window.LESSONS.push({
  id: 'tableau-and-dax',
  title: 'Tableau and DAX side by side',
  summary: 'The same ten questions answered in both languages.',
  sections: [
    {
      heading: 'Two languages, one idea',
      html: `
<p>You now know both. The ideas are the same, only the words differ:</p>
<ul><li>In DAX, everything is a question of the <b>filter context</b>. You change it with <code>CALCULATE</code>.</li><li>In Tableau, everything is a question of the <b>level of detail</b>. You change it with <code>FIXED</code>, <code>INCLUDE</code>, <code>EXCLUDE</code>.</li></ul>
`
    },
    {
      heading: 'Where they really differ',
      html: `
<ul><li><b>Blank</b>: DAX divides safely with <code>DIVIDE</code>. In Tableau, <code>SUM([a]) / SUM([b])</code> simply gives Null for zero.</li><li><b>Time</b>: DAX needs a date table, and then knows <code>SAMEPERIODLASTYEAR</code>. Tableau has no such function, but <code>LOOKUP(..., -1)</code> with a fitting view, or a condition with the year.</li><li><b>Reuse</b>: a measure in Power BI works in every chart by itself. In Tableau, table calculations depend on the view, so check <b>Compute using</b> each time.</li><li><b>Totals</b>: the same in both: calculated again, not added up.</li></ul>
`,
      tip: 'In interviews, you are often asked "How would you calculate the share of the total?". Whoever then asks "Of the total of the view, or of everything?" has already won.'
    }
  ],
  exercises: [
    {
      id: 'tableau-and-dax-1',
      title: 'Translate from DAX',
      instructions: `<p>You have these measures from Chapter 19. Build them in Tableau:</p>
<ol><li><code>Margin = DIVIDE([Total sales] - [Total cost], [Total sales])</code></li><li><code>Share of all = DIVIDE([Total sales], CALCULATE([Total sales], REMOVEFILTERS(Products)))</code>: the share of the category in the sales of <b>all</b> categories, even if some are filtered out. Take <code>FIXED</code>, but it should be calculated <b>per year</b>: <code>{ FIXED YEAR([date]) : SUM([sales]) }</code>.</li><li><code>YTD = TOTALYTD([Total sales], Date[Date])</code>: the running total within a year.</li><li>Sheet <b>Margin and share</b>: rows <code>category</code>, label <code>Margin</code> and <code>Share of all</code>, columns <code>YEAR(date)</code>.</li><li>Sheet <b>YTD</b>: columns <code>MONTH(date)</code> (part), colour <code>YEAR(date)</code>, rows <code>YTD</code>.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
formats: { Margin: '0.0%', 'Share of all': '0.0%', YTD: '$#,##0' }, sheets: [{ name: 'Margin and share' }],
      goals: [
      { t: 'Margin', f: function (s, h) { return (h.equals('Margin', '(SUM([sales]) - SUM([cost])) / SUM([sales])')); } },
      { t: 'The share of the whole year', f: function (s, h) { return (h.uses('Share of all', '{FIXED YEAR([date])') && Math.abs(h.val({ category: 'Pots', 'YEAR(date)': 2026 }, 'Share of all', 'Margin and share') - 0.17085) < 0.0005); } },
      { t: 'Both in one table', f: function (s, h) { return (h.on('label', 'Margin', 'Margin and share') && h.on('label', 'Share of all', 'Margin and share') && h.on('cols', 'YEAR(date)', 'Margin and share')); } },
      { t: 'The running total starts again each year', f: function (s, h) { return (h.uses('YTD', 'RUNNING_SUM') && h.on('color', 'YEAR(date)', 'YTD') && h.on('cols', 'MONTH(date)', 'YTD') && h.near(Math.max(...h.shows('YTD')), 185907.8)); } }
    ],
      ask: [
      { q: 'What starts the running total again each year in Tableau?', options: [['The function <code>RUNNING_SUM</code>', 'It simply runs along.'], ['The colour <code>YEAR(date)</code>: it is a partition of its own', 'Along the months, for each year. In DAX, the function TOTALYTD itself knows this.'], ['The filter', 'There is none.']], answer: 1 }
    ],
      solution: `calc Margin = (SUM([sales]) - SUM([cost])) / SUM([sales])
calc Share of all = SUM([sales]) / SUM({ FIXED YEAR([date]) : SUM([sales]) })
rows category
cols YEAR(date)
label Margin, Share of all
sheet YTD
calc YTD = RUNNING_SUM(SUM([sales]))
cols MONTH(date)
rows YTD
color YEAR(date)`
    },
    {
      id: 'tableau-and-dax-2',
      title: 'DAX or Tableau?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['DAX', 'Tableau'],
      items: [
      { text: 'CALCULATE([Total sales], Shops[shop] = "Online")', bucket: 'DAX', why: 'Changes the filter context.' },
      { text: '{ FIXED [customer_id] : MIN([date]) }', bucket: 'Tableau', why: 'Curly brackets, level of detail.' },
      { text: 'IF [sales] > 50 THEN \'Large\' ELSE \'Small\' END', bucket: 'Tableau', why: 'IF with THEN and END.' },
      { text: 'DIVIDE([Profit], [Total sales])', bucket: 'DAX', why: 'The safe division.' },
      { text: 'SUMX(Sales, Sales[quantity] * Sales[price])', bucket: 'DAX', why: 'Table and column names together, an iterator.' },
      { text: 'WINDOW_AVG(SUM([sales]), -2, 0)', bucket: 'Tableau', why: 'A table calculation.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the Tableau counterpart of <code>DISTINCTCOUNT(Sales[customer_id])</code>?', options: ['<code>COUNT([customer_id])</code>', '<code>COUNTD([customer_id])</code>', '<code>SUM([customer_id])</code>', '<code>UNIQUE([customer_id])</code>'], answer: 1, explain: 'The D stands for distinct.' },
    { q: 'With what does DAX change the filter context?', options: ['<code>FIXED</code>', '<code>CALCULATE</code>', '<code>INCLUDE</code>', '<code>RUNNING_SUM</code>'], answer: 1, explain: 'Tableau changes the level of detail instead.' },
    { q: 'What is the same in both tools?', options: ['The way of writing', 'Totals are calculated again from the rows', 'The functions for time', 'The filter order'], answer: 1, explain: 'In neither of them are the visible cells added up.' }
  ],
  project:
  {
    id: 'tableau-and-dax-p',
    title: 'Your own dictionary',
    instructions: `<p>Write a small dictionary with six entries: Excel, SQL, DAX, Tableau. Choose the calculations that you need most often.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Six rows: what, Excel, SQL, DAX, Tableau', placeholder: '...', rows: 4 }, { label: 'Which language do you find easiest for what?', placeholder: '...', rows: 4 }],
    checklist: ['At least one ratio, one condition and one running total', 'The formulas are tested or marked as untested', 'It is a page that you would really use'],
    model: `<p><b>Different customers:</b> Excel <code>=ROWS(UNIQUE(...))</code>, SQL <code>COUNT(DISTINCT customer_id)</code>, DAX <code>DISTINCTCOUNT(Sales[customer_id])</code>, Tableau <code>COUNTD([customer_id])</code>.</p>
<p><b>Sum with a condition:</b> <code>SUMIFS</code>, <code>SUM(CASE WHEN ... END)</code>, <code>CALCULATE(..., ...)</code>, <code>SUM(IF ... THEN [sales] END)</code>.</p>
<p><b>Running total:</b> <code>=SUM($B$2:B2)</code>, <code>SUM(x) OVER (ORDER BY month)</code>, <code>TOTALYTD</code>, <code>RUNNING_SUM(SUM([sales]))</code>.</p>
<p>And three more: share, last year, rank. I find SQL easiest for cleaning, Tableau for looking, DAX for numbers that everybody uses.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
