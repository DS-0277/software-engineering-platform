window.LESSONS.push({
  id: 'row-by-row',
  title: 'Row by row',
  summary: 'Row context, SUMX and other iterators.',
  sections: [
    {
      heading: 'First multiply, then add up',
      html: `
<p>What did the goods cost? Per line: quantity × cost of the product. Then add up. This can't be done with <code>SUM</code>, because <code>SUM</code> only takes one column. For this there are the <b>iterators</b>, functions with an X at the end:</p>
<p><code>Cost = SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))</code></p>
<p><code>SUMX</code> walks through the visible rows of <code>Sales</code>, one after the other. In each row it calculates the expression, notes the result, and adds up at the end. While it stands on a row, there is a <b>row context</b>: <code>Sales[quantity]</code> is then exactly one number.</p>
<p><code>RELATED</code> fetches a value from the one side: the cost from the matching product.</p>
`
    },
    {
      heading: 'The whole family',
      html: `
<div class="tbl"><table><tr><th>Function</th><th>Result</th></tr><tr><td><code>SUMX</code></td><td>sum of the results</td></tr><tr><td><code>AVERAGEX</code></td><td>average of the results</td></tr><tr><td><code>MAXX</code>, <code>MINX</code></td><td>largest, smallest</td></tr><tr><td><code>COUNTROWS(FILTER(...))</code></td><td>how many rows pass a test</td></tr><tr><td><code>RANKX</code></td><td>the place in a ranking</td></tr><tr><td><code>CONCATENATEX</code></td><td>the texts in a row</td></tr></table></div>
<p>The first argument is a <b>table</b>. It doesn't have to be <code>Sales</code>! <code>AVERAGEX(VALUES(Date[Date]), [Total sales])</code> walks over <b>days</b>: "average sales per day". With <code>VALUES(Customers[customer_id])</code> it would be per customer.</p>
`
    },
    {
      heading: 'From row to filter',
      html: `
<p>A small wonder happens here: inside, <code>[Total sales]</code> is calculated <b>for this one day</b>. When a measure is called while walking, the current row becomes a filter. This is called <b>context transition</b>. That is why <code>AVERAGEX(VALUES(Date[Date]), [Total sales])</code> works, and with <code>SUM(Sales[sales])</code> instead of the measure it doesn't: without <code>CALCULATE</code> around it, <code>SUM</code> ignores the row and returns the total each time.</p>
`,
      tip: 'Read an iterator as a sentence: "For each <b>day</b>, calculate the <b>sales</b>, then take the <b>average</b>." If the sentence makes sense, so does the formula.'
    }
  ],
  exercises: [
    {
      id: 'row-by-row-1',
      title: 'Profit, row by row',
      instructions: `<ol><li><code>Cost</code> = <code>SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))</code>, format <code>$#,##0</code></li><li><code>Gross profit</code> = sales minus cost</li><li><code>Margin</code> = gross profit divided by sales, format <code>0.0%</code></li><li><code>Average day</code> = the average sales per day: <code>AVERAGEX</code> over <code>VALUES(Date[Date])</code></li><li>A <b>table</b> by <code>Shops[shop]</code> with all four.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
      goals: [
      { t: 'Cost', f: function (s, h) { return (h.same('Cost', 'SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))')); } },
      { t: 'Gross profit and margin', f: function (s, h) { return (h.same('Gross profit', 'SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))') && h.same('Margin', 'DIVIDE(SUM(Sales[sales]) - SUMX(Sales, Sales[quantity] * RELATED(Products[cost])), SUM(Sales[sales]))') && /%/.test(h.fmt('Margin'))); } },
      { t: 'The average day', f: function (s, h) { return (h.same('Average day', 'AVERAGEX(VALUES(Date[Date]), [Total sales])')); } },
      { t: 'A table by shop', f: function (s, h) { return (['Cost', 'Gross profit', 'Margin', 'Average day'].every((m) => h.visual((v, on) => v.type === 'table' && on(v, 'Shops[shop]') && on(v, m)))); } }
    ],
      ask: [
      { q: 'Station Road has an average day of $98. Is this an average over all days of the calendar?', options: [['No: <code>AVERAGEX</code> leaves out blank results, so only days with sales count', 'Mondays don\'t exist here. If you want them as 0, write <code>[Total sales] + 0</code>. Which one is right depends on the question.'], ['Only over Saturdays', 'Nothing filters for Saturdays.'], ['Yes, over 1,096 days', 'Then it would be less.']], answer: 0 }
    ],
      solution: `measure Cost = SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))
format Cost as $#,##0
measure Gross profit = [Total sales] - [Cost]
measure Margin = DIVIDE([Gross profit], [Total sales])
format Margin as 0.0%
measure Average day = AVERAGEX(VALUES(Date[Date]), [Total sales])
format Average day as $#,##0
visual { id: 'a', type: 'table', rows: ['Shops[shop]'], values: ['Total sales', 'Cost', 'Gross profit', 'Margin', 'Average day'], w: 12 }`
    },
    {
      id: 'row-by-row-2',
      title: 'Which one is right?',
      instructions: `<p>Total cost. Four suggestions:</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'AVERAGE(Products[cost]) * SUM(Sales[quantity])', why: 'Treats all products as equally expensive.' },
      { text: 'SUM(Sales[quantity]) * SUM(Products[cost])', why: 'First adds up, then multiplies: $12.8 million.' },
      { text: 'SUM(Sales[quantity] * Products[cost])', why: '<code>SUM</code> takes only one column. This gives an error.' },
      { text: 'SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', why: '$188,671. For each line, quantity times the cost of its product.' }
    ],
      answer: 3,
      explain: 'First per row, then add up.'
    }
  ],
  quiz: [
    { q: 'What does <code>SUMX</code> do?', options: ['It adds up a column faster', 'It calculates an expression for each row of a table and adds up the results', 'It adds up across several tables', 'It replaces the filter'], answer: 1, explain: 'The X stands for "for each row".' },
    { q: 'What is <code>RELATED</code> for?', options: ['Creating a relationship', 'Fetching a value from the one side of a relationship into the current row', 'Removing filters', 'Counting rows'], answer: 1, explain: 'From Sales to the matching product.' },
    { q: '<code>AVERAGEX(VALUES(Shops[shop]), [Total sales])</code> is ...', options: ['the average receipt', 'the average sales per shop', 'the average per day', 'the sum of all shops'], answer: 1, explain: 'For each shop the sales, then the average.' }
  ],
  project:
  {
    id: 'row-by-row-p',
    title: 'The best and the good',
    instructions: `<ol><li><code>Best day</code> = the highest sales of a single day (<code>MAXX</code> over the days).</li><li><code>Good customers</code> = the number of customers with more than $300 of sales: <code>COUNTROWS(FILTER(VALUES(Customers[customer_id]), [Total sales] &gt; 300))</code>.</li><li><code>Top 3</code> = the names of the three best products, separated by commas, with <code>CONCATENATEX</code> and <code>TOPN</code>.</li><li>A <b>table</b> by <code>Shops[shop]</code> with all three.</li></ol>`,
    kind: 'bi',
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] },
    goals: [
    { t: 'The best day', f: function (s, h) { return (h.same('Best day', 'MAXX(VALUES(Date[Date]), [Total sales])')); } },
    { t: 'Good customers', f: function (s, h) { return (h.same('Good customers', 'COUNTROWS(FILTER(VALUES(Customers[customer_id]), [Total sales] > 300))')); } },
    { t: 'The three best products', f: function (s, h) { return (h.has('Top 3') && ['Monstera', 'Snake plant', 'Lavender'].every((p) => String(h.v('[Top 3]')).includes(p))); } },
    { t: 'A table with all three', f: function (s, h) { return (['Best day', 'Good customers', 'Top 3'].every((m) => h.visual((v, on) => v.type === 'table' && on(v, 'Shops[shop]') && on(v, m)))); } }
  ],
    hint: '<code>CONCATENATEX(TOPN(3, VALUES(Products[product]), [Total sales], DESC), Products[product], ", ")</code>',
    solution: `measure Best day = MAXX(VALUES(Date[Date]), [Total sales])
format Best day as $#,##0
measure Good customers = COUNTROWS(FILTER(VALUES(Customers[customer_id]), [Total sales] > 300))
measure Top 3 = CONCATENATEX(TOPN(3, VALUES(Products[product]), [Total sales], DESC), Products[product], ", ")
visual { id: 'a', type: 'table', rows: ['Shops[shop]'], values: ['Best day', 'Good customers', 'Top 3'], w: 12 }`
  }
});
