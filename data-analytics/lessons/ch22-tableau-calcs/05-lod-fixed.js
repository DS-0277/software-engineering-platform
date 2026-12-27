window.LESSONS.push({
  id: 'lod-fixed',
  title: 'FIXED',
  summary: 'Level-of-detail expressions that ignore the view, first order per customer.',
  sections: [
    {
      heading: 'A question on two levels',
      html: `
<p>"How many customers came for the <b>first time</b> in each month?" For this, you need for each customer the <b>first</b> date, and this has nothing to do with the month in the view. So two levels of detail in one question.</p>
<p>That is what <b>level-of-detail expressions</b> (LOD) are for. They stand in curly brackets:</p>
<p>Read: "<b>For each customer</b>, the smallest date." The result is a value for every customer that stands beside each of their rows. Exactly what you did in SQL with <code>MIN(...) OVER (PARTITION BY customer_id)</code>, or with a subquery.</p>
`,
      examples: [
        { caption: 'For each customer, the first date', noRun: true, lang: 'tableau', code: `{ FIXED [customer_id] : MIN([date]) }` }
      ]
    },
    {
      heading: 'What FIXED ignores',
      html: `
<p><code>FIXED</code> is calculated <b>before</b> the normal filters (step 4 of the gates). So:</p>
<ul><li><code>SUM([sales]) / SUM({ FIXED : SUM([sales]) })</code> is the share of <b>everything</b>, even if only two categories are visible.</li><li>With the year filter on 2026, <code>{ FIXED [customer_id] : MIN([date]) }</code> still gives the real first day in 2024.</li></ul>
<p>If you want a filter to apply before it, make it a <b>context</b> filter.</p>
`,
      tip: 'Read every LOD aloud: "For each ... the ...". And check it with <b>one</b> customer that you look up by hand.'
    }
  ],
  exercises: [
    {
      id: 'lod-fixed-1',
      title: 'Regulars and shares',
      instructions: `<ol><li><b>Orders per customer</b> = <code>{ FIXED [customer_id] : COUNTD([order_id]) }</code></li><li><b>Group</b> = <code>IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF [Orders per customer] &gt;= 10 THEN 'Regular' ELSE 'Occasional' END</code></li><li>Sheet <b>Regulars</b>: rows <code>Group</code>, label <code>COUNTD(customer_id)</code> and <code>SUM(sales)</code>.</li><li><b>Share of all</b> = <code>SUM([sales]) / SUM({ FIXED : SUM([sales]) })</code></li><li>Sheet <b>Share</b>: rows <code>category</code>, label <code>Share of all</code>, filter on <b>Pots</b> and <b>Tools</b>. The two must not add up to 100%.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
formats: { 'Share of all': '0.0%', 'Orders per customer': '0' }, sheets: [{ name: 'Regulars' }],
      goals: [
      { t: 'Orders per customer', f: function (s, h) { return (h.equals('Orders per customer', '{ FIXED [customer_id] : COUNTD([order_id]) }', { rows: ['town'] })); } },
      { t: 'Three groups', f: function (s, h) { return (h.near(h.val({ Group: 'Regular' }, 'COUNTD(customer_id)', 'Regulars'), 261) && h.members('Group', 'Regulars').length === 3 && h.on('label|cols', 'SUM(sales)', 'Regulars')); } },
      { t: 'The share of everything', f: function (s, h) { return (Math.abs(h.val({ category: 'Pots' }, 'Share of all', 'Share') - 0.16936) < 0.0005 && h.marks('Share') === 2); } }
    ],
      ask: [
      { q: 'What do the 261 regulars bring?', options: [['Half of all sales', 'No, but a lot for 261 people.'], ['Almost nothing, there are so few', 'Look at the sales.'], ['$115,126: 9% of the known customers bring 36% of the sales with a name', 'Of the 318,507 dollars from known customers. These are the people Ida should know by name.']], answer: 2 }
    ],
      solution: `calc Orders per customer = { FIXED [customer_id] : COUNTD([order_id]) }
calc Group = IF ISNULL([customer_id]) THEN 'Unknown' ELSEIF [Orders per customer] >= 10 THEN 'Regular' ELSE 'Occasional' END
rows Group
label COUNTD(customer_id), SUM(sales)
sheet Share
calc Share of all = SUM([sales]) / SUM({ FIXED : SUM([sales]) })
rows category
label Share of all
filter category in Pots; Tools`
    },
    {
      id: 'lod-fixed-2',
      title: 'Table calculation or FIXED?',
      instructions: `<p>Rosa wants a table with only Mill Lane, and beside it Mill Lane's share of the whole company. What do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'SUM([sales]) / TOTAL(SUM([sales]))', why: 'Then it says 100%, because only Mill Lane is in the view.' },
      { text: 'SUM([sales]) / SUM({ FIXED : SUM([sales]) })', why: 'Looks at everything, no matter what is filtered.' },
      { text: 'Both are the same', why: 'Only without a filter.' },
      { text: 'A second sheet', why: 'Possible, but complicated.' }
    ],
      answer: 1,
      explain: 'Table calculations see the view, FIXED sees the data.'
    }
  ],
  quiz: [
    { q: 'How do you read <code>{ FIXED [shop] : MAX([date]) }</code>?', options: ['For each shop, the latest date', 'The latest shop', 'The largest number of shops', 'All dates of the shop'], answer: 0, explain: 'After FIXED stands the "for each".' },
    { q: 'Which filters does FIXED ignore?', options: ['All', 'Normal dimension filters', 'Context filters', 'Extract filters'], answer: 1, explain: 'It is calculated before them.' },
    { q: 'Share of the whole company, although only one shop is shown. What do you need?', options: ['<code>TOTAL</code>', '<code>FIXED</code>', '<code>RANK</code>', 'A set'], answer: 1, explain: 'A table calculation only sees what is in the view.' }
  ],
  project:
  {
    id: 'lod-fixed-p',
    title: 'LODs in words',
    instructions: `<p>Write three questions from a sports club that need a level of detail that isn't in the view, with the formula.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Question 1 and formula', placeholder: '...', rows: 4 }, { label: 'Question 2 and formula', placeholder: '...', rows: 4 }, { label: 'Question 3 and formula', placeholder: '...', rows: 4 }, { label: 'How do I check one of them by hand?', placeholder: '...', rows: 4 }],
    checklist: ['Each formula begins with FIXED and names the field after "for each"', 'The question really has two levels', 'The check looks at one single case'],
    model: `<p><b>1.</b> "In which month do most people join?" <code>{ FIXED [member] : MIN([training_date]) }</code>, then count by month.</p>
<p><b>2.</b> "How many people come more than twice a week on average?" <code>{ FIXED [member] : COUNTD([training_date]) / 26 }</code> for half a year, then count those above 2.</p>
<p><b>3.</b> "What share of all training visits does the swimming section have, even if I only show swimming?" <code>COUNT([visit]) / SUM({ FIXED : COUNT([visit]) })</code>.</p>
<p><b>Check:</b> I look up Dana in the list: first entry on 12 February. The field must say 12 February in all of Dana's rows.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
