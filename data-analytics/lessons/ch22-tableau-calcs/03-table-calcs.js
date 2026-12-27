window.LESSONS.push({
  id: 'table-calcs',
  title: 'Table calculations',
  summary: 'Running total, percent of total, difference, rank, moving average.',
  sections: [
    {
      heading: 'Calculating with what is in the view',
      html: `
<p>A <b>table calculation</b> doesn't look into the database, but at the <b>finished view</b>: at the marks that stand there. "Add up what stands to the left of me." "Which place do I have?" "How much of the row am I?"</p>
<div class="tbl"><table><tr><th>Function</th><th>Meaning</th></tr><tr><td><code>RUNNING_SUM(SUM([sales]))</code></td><td>everything up to here</td></tr><tr><td><code>SUM([sales]) / TOTAL(SUM([sales]))</code></td><td>share of the total</td></tr><tr><td><code>LOOKUP(SUM([sales]), -1)</code></td><td>the value one place before</td></tr><tr><td><code>RANK(SUM([sales]))</code></td><td>the place, the largest is 1</td></tr><tr><td><code>WINDOW_AVG(SUM([sales]), -2, 0)</code></td><td>average of this and the two before</td></tr><tr><td><code>INDEX()</code></td><td>the number of the position, 1, 2, 3</td></tr></table></div>
<p>They belong to the same family as the window functions in SQL (Chapter 8) and the visual calculations in Power BI (Chapter 19).</p>
`
    },
    {
      heading: 'The quick way',
      html: `
<p>In the menu of a green pill, you find <b>Quick table calculation</b>: running total, percent of total, difference, rank, moving average. Tableau writes the formula for you. A small triangle △ on the pill shows that it is a table calculation.</p>
`
    },
    {
      heading: 'The limit',
      html: `
<p>A table calculation only knows what is <b>in the view</b>. If you filter out Tools, then the shares of the other five add up to 100% again. And if one month is missing, then "the value before" suddenly is two months back.</p>
`,
      tip: 'Before you use a table calculation, ask: is everything that I need in the view? If not, you need <code>FIXED</code> (Lesson 22.5).'
    }
  ],
  exercises: [
    {
      id: 'table-calcs-1',
      title: 'The champions',
      instructions: `<ol><li><b>Place</b> = <code>RANK(SUM([sales]))</code></li><li>Sheet <b>Places</b>: rows <code>product</code>, columns <code>SUM(sales)</code>, label <code>Place</code>, only the category <b>Pots</b>, largest first.</li><li><b>Gap</b> = <code>SUM([sales]) - LOOKUP(SUM([sales]), -1)</code></li><li>Sheet <b>Quarters</b>: columns <code>QUARTER(date)</code> as a point in time, rows <code>Gap</code>, as bars.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
sheets: [{ name: 'Places' }],
      goals: [
      { t: 'The place', f: function (s, h) { return (h.equals('Place', 'RANK(SUM([sales]))', { rows: ['product'] })); } },
      { t: 'Five pots with their places', f: function (s, h) { return (h.marks('Places') === 5 && h.on('label', 'Place', 'Places') && h.sorted('product', 'SUM(sales)', 'Places') && h.near(h.val({ product: 'Glazed pot' }, 'Place', 'Places'), 1)); } },
      { t: 'The difference from quarter to quarter', f: function (s, h) { return (h.on('cols', 'QUARTER(date)~', 'Quarters') && h.on('rows', 'Gap', 'Quarters') && h.near(h.shows('Quarters').slice(-1)[0], 18422.87)); } }
    ],
      ask: [
      { q: 'The first bar in "Quarters" is missing. Is this a mistake?', options: [['Yes, it should be 0', '0 would mean "no change".'], ['No, before the first quarter there is nothing to compare with', 'Better a gap than a wrong zero.'], ['Yes, the data is missing', 'The quarter is there, but it has no predecessor.']], answer: 1 }
    ],
      solution: `calc Place = RANK(SUM([sales]))
rows product
cols SUM(sales)
label Place
filter category in Pots
sort product by SUM(sales) desc
sheet Quarters
calc Gap = SUM([sales]) - LOOKUP(SUM([sales]), -1)
cols QUARTER(date)~
rows Gap
mark bar`
    },
    {
      id: 'table-calcs-2',
      title: 'Which table calculation?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Running total', 'Percent of total', 'Difference', 'Moving average'],
      items: [
      { text: '"How much have we collected since January?"', bucket: 'Running total', why: 'Everything up to here.' },
      { text: '"What share does each shop have?"', bucket: 'Percent of total', why: 'This of everything.' },
      { text: '"How much more than last month?"', bucket: 'Difference', why: 'Compared with the one before.' },
      { text: '"What does the line look like without the zigzag?"', bucket: 'Moving average', why: 'Smoothed over several points.' },
      { text: '"When do we reach the yearly target?"', bucket: 'Running total', why: 'See where the sum crosses the line.' },
      { text: '"How much of the category is the glazed pot?"', bucket: 'Percent of total', why: 'Within the category.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a table calculation work with?', options: ['The database', 'The marks in the view', 'The extract', 'All rows of the file'], answer: 1, explain: 'What isn\'t in the view doesn\'t exist for it.' },
    { q: '<code>LOOKUP(SUM([sales]), -1)</code> gives ...', options: ['the smallest value', 'the value one place before', 'minus one', 'the last value'], answer: 1, explain: '+1 would be the one after.' },
    { q: 'You filter out a category. What happens to "percent of total"?', options: ['Nothing', 'The remaining ones add up to 100% again', 'The sum is smaller than 100%', 'An error'], answer: 1, explain: 'The total is only calculated from what is visible.' }
  ],
  project:
  {
    id: 'table-calcs-p',
    title: 'Same question, three tools',
    instructions: `<p>"The running total of the sales by month, starting again each year." Write how you do it in Excel, in SQL and in Tableau, and say when you would take which one.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Excel', placeholder: '...', rows: 4 }, { label: 'SQL', placeholder: '...', rows: 4 }, { label: 'Tableau', placeholder: '...', rows: 4 }, { label: 'When which one?', placeholder: '...', rows: 4 }],
    checklist: ['The restart each year is solved in all three', 'SQL uses a window function with PARTITION BY', 'The choice is explained by the purpose'],
    model: `<p><b>Excel:</b> in <code>C2</code>: <code>=IF(A2=A1, C1, 0) + B2</code> with the year in A and the sum in B, then fill down.</p>
<p><b>SQL:</b> <code>SUM(sales) OVER (PARTITION BY year ORDER BY month)</code> over a query that is grouped by year and month.</p>
<p><b>Tableau:</b> <code>MONTH(date)</code> on Columns, <code>YEAR(date)</code> on Colour, running total. Each colour is a line of its own and starts at zero.</p>
<p><b>When?</b> Tableau for looking, because it takes ten seconds. SQL if other tables need the result, or if it has to run every night. Excel for a one-off question with a small list.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
