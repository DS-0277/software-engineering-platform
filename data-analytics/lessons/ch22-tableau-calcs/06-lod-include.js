window.LESSONS.push({
  id: 'lod-include',
  title: 'INCLUDE and EXCLUDE',
  summary: 'Averages of totals, comparing a part with its group.',
  sections: [
    {
      heading: 'One level finer, one level coarser',
      html: `
<p><code>FIXED</code> says exactly which level. The other two start from the <b>view</b>:</p>
<ul><li><b>INCLUDE</b>: the level of the view <b>plus</b> one more field. "Finer first, then back."</li><li><b>EXCLUDE</b>: the level of the view <b>without</b> a field. "The group that I belong to."</li></ul>
<p>The first: "The sum per <b>day</b>, and then the average of the days." The second: "The sum of my group, no matter which product I am."</p>
`,
      examples: [
        { caption: 'The two in one sentence each', noRun: true, lang: 'tableau', code: `AVG({ INCLUDE [date] : SUM([sales]) })
SUM({ EXCLUDE [product] : SUM([sales]) })` }
      ]
    },
    {
      heading: 'Why `AVG(sales)` isn\'t enough',
      html: `
<p>"What does a shop sell <b>on an average day</b>?" <code>AVG([sales])</code> gives the average of a sales <b>line</b>: $14. But you want the average of the <b>daily totals</b>: first add up per day, then take the average. That is INCLUDE.</p>
`
    },
    {
      heading: 'Compare with your own group',
      html: `
<p>With EXCLUDE, each mark sees its neighbours: "How much of the category is this product?" "Is this month above the average of the year?"</p>
`,
      examples: [
        { caption: 'Share within the category', noRun: true, lang: 'tableau', code: `SUM([sales]) / SUM({ EXCLUDE [product] : SUM([sales]) })` }
      ],
      tip: 'If you are unsure, use FIXED. It is longer to write, but it always means the same, no matter what is in the view. INCLUDE and EXCLUDE change with the view, and that is their strength and their danger.'
    }
  ],
  exercises: [
    {
      id: 'lod-include-1',
      title: 'Share of the category',
      instructions: `<ol><li><b>Share in category</b> = <code>SUM([sales]) / SUM({ EXCLUDE [product] : SUM([sales]) })</code></li><li>Sheet: rows <code>category</code>, then <code>product</code>. Columns <code>Share in category</code>, as bars. Only the categories <b>Pots</b> and <b>Tools</b>, only <b>2026</b>.</li><li>Each category adds up to 100%.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
formats: { 'Share in category': '0.0%' }, sheets: [{ name: 'Share' }],
      goals: [
      { t: 'The share within the category', f: function (s, h) { return (h.equals('Share in category', 'SUM([sales]) / SUM({ EXCLUDE [product] : SUM([sales]) })', { rows: ['category', 'product'] })); } },
      { t: 'The view with pots and tools', f: function (s, h) { return (h.only('rows', ['category', 'product'], 'Share') && h.on('cols', 'Share in category', 'Share') && h.marks('Share') === 9 && !!h.filter('YEAR(date)', 'Share')); } },
      { t: 'Both groups add up to 100%', f: function (s, h) { return (Math.abs(h.shows('Share').reduce((a, b) => a + b, 0) - 2) < 1e-6); } }
    ],
      ask: [
      { q: 'Does EXCLUDE react to the filter on the year?', options: [['Yes, it is calculated after the dimension filters', 'Unlike FIXED. So the shares are those of 2026.'], ['No, never', 'That would be FIXED.'], ['Only for 2024', 'No.']], answer: 0 }
    ],
      solution: `calc Share in category = SUM([sales]) / SUM({ EXCLUDE [product] : SUM([sales]) })
rows category, product
cols Share in category
filter category in Pots; Tools
filter YEAR(date) in 2026`
    },
    {
      id: 'lod-include-2',
      title: 'FIXED, INCLUDE or EXCLUDE?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['FIXED', 'INCLUDE', 'EXCLUDE'],
      items: [
      { text: 'For each customer the first order, no matter what is shown', bucket: 'FIXED', why: 'An exact level, independent of the view.' },
      { text: 'The average of the daily totals, for whatever is in the view', bucket: 'INCLUDE', why: 'One level finer.' },
      { text: 'The total of the category beside each product', bucket: 'EXCLUDE', why: 'One level coarser.' },
      { text: 'Share of the whole company, in spite of filters', bucket: 'FIXED', why: 'Doesn\'t care about filters.' },
      { text: 'The average order value per shop, category or town', bucket: 'INCLUDE', why: 'First per order, then the average.' },
      { text: 'Each month compared with the average of its year', bucket: 'EXCLUDE', why: 'Without the month.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>AVG({ INCLUDE [date] : SUM([sales]) })</code> give per shop?', options: ['The average of a line', 'The average of the daily totals', 'The total of a day', 'The latest day'], answer: 1, explain: 'First add up per day, then average.' },
    { q: 'What does EXCLUDE do?', options: ['It filters values', 'It leaves a field of the view out of the level of detail', 'It deletes rows', 'It is the opposite of a filter'], answer: 1, explain: 'So that each mark sees the total of its group.' },
    { q: 'Which LOD doesn\'t change when you rearrange the view?', options: ['FIXED', 'INCLUDE', 'EXCLUDE', 'All change'], answer: 0, explain: 'The other two start from the view.' }
  ],
  project:
  {
    id: 'lod-include-p',
    title: 'Average of what?',
    instructions: `<p>"On average, a customer spends $27." Tess finds three different averages: per line $14, per order $27, per customer $109. Explain them all, with the formula, and say which one belongs in which sentence.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Per line', placeholder: '...', rows: 4 }, { label: 'Per order', placeholder: '...', rows: 4 }, { label: 'Per customer', placeholder: '...', rows: 4 }, { label: 'The corrected sentence', placeholder: '...', rows: 4 }],
    checklist: ['Each average says "of what"', 'The formulas use INCLUDE or FIXED where needed', 'The corrected sentence is unambiguous'],
    model: `<p><b>Per line:</b> <code>AVG([sales])</code>, $14. One row on the receipt. <b>Per order:</b> <code>AVG({ INCLUDE [order_id] : SUM([sales]) })</code>, $27. One visit to the till. <b>Per customer:</b> <code>AVG({ FIXED [customer_id] : SUM([sales]) })</code> without the unknown ones, $109. Everything that somebody has bought since 2024.</p>
<p><b>Corrected:</b> "An average <b>order</b> is worth $27. A customer whom we know by name has spent $109 with us since January 2024."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
