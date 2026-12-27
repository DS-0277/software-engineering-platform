window.LESSONS.push({
  id: 'harder-shapes',
  title: 'Harder shapes',
  summary: 'Two dates in one table, many to many, different grains.',
  sections: [
    {
      heading: 'Two dates',
      html: `
<p><code>Sales</code> has an <code>order_date</code> and a <code>delivery_date</code>. Both belong to the same calendar. But only <b>one</b> relationship between two tables may be active (solid line). The second one is inactive (dashed line), and is only used if a measure asks for it:</p>
<p><code>CALCULATE([Total sales], USERELATIONSHIP(Sales[delivery_date], Date[Date]))</code></p>
<p>One calendar, two views: "ordered in May" and "delivered in May".</p>
`
    },
    {
      heading: 'Different grains',
      html: `
<p>Sales are recorded per receipt line and <b>day</b>. Targets per shop and <b>month</b>. The two tables have a different <b>grain</b>. Never connect facts with facts! Connect both with the same dimensions:</p>
<p><code>Shops</code> filters <code>Sales</code> and <code>Targets</code>. <code>Date</code> filters <code>Sales</code> and <code>Targets</code>.</p>
<p>The target of March stands on 1 March. By month, everything fits. But by day, the whole target lies on the first of the month, and by product, there is no target at all. The model then shows the same total in each row. The report must not offer such views.</p>
`
    },
    {
      heading: 'Many to many',
      html: `
<p>One product has several labels ("for beginners", "pet-safe", "shade"), and one label belongs to many products. Neither side is unique. The clean way is a <b>bridge table</b>: one row per product and label. Then <code>Labels</code> and <code>Products</code> both filter the bridge.</p>
<p>Beware: a Monstera with three labels counts in each of the three. The rows then add up to more than the total. That is right, and has to be said on the page.</p>
`,
      tip: 'Power BI allows direct many-to-many relationships. It is quickly clicked and hard to understand later. Build a bridge.'
    }
  ],
  exercises: [
    {
      id: 'harder-shapes-1',
      title: 'Orders and targets',
      instructions: `<p>Two fact tables, one page.</p>
<ol><li>Connect <code>Targets</code> with <code>Shops</code> and with <code>Date</code> (its column is called <code>month</code>).</li><li>Measures: <code>Target total</code> = <code>SUM(Targets[target])</code> and <code>Reached</code> = <code>DIVIDE([Total sales], [Target total])</code>, format <code>0%</code>.</li><li>A <b>matrix</b> with <code>Shops[shop]</code> in the rows, <code>Date[Month]</code> in the columns and <code>Reached</code>, for the year 2026.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Targets'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model'], view: 'model', pages: [{ name: 'Page 1', visuals: [], filters: { 'Date[Year]': [2026] } }],
      goals: [
      { t: 'Targets hang on Shops and on Date', f: function (s, h) { return (h.rel('Targets[shop_id]', 'Shops[shop_id]') && h.rel('Targets[month]', 'Date[Date]')); } },
      { t: 'Both measures', f: function (s, h) { return (h.same('Target total', 'SUM(Targets[target])') && h.same('Reached', 'DIVIDE(SUM(Sales[sales]), SUM(Targets[target]))') && /%/.test(h.fmt('Reached'))); } },
      { t: 'The matrix by shop and month', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Shops[shop]') && (v.cols || []).includes('Date[Month]') && (v.values || []).includes('Reached'))); } },
      { t: 'Sales and Targets aren\'t connected directly', f: function (s, h) { return (!h.rels.some((r) => /sales\[/i.test(r) && /targets\[/i.test(r)) && h.has('Target total')); } }
    ],
      ask: [
      { q: 'Somebody wants "Reached" by product category. What do you do?', options: [['Divide the target by six', 'That would be an invented target.'], ['Add the category to the matrix', 'Each category would be compared with the whole target of the shop. All values would be far too small.'], ['Explain that targets exist only per shop and month, and offer sales by category without a target', 'Or somebody sets targets per category. This is a decision, not a formula.']], answer: 2 }
    ],
      solution: `relate Targets[shop_id] > Shops[shop_id]
relate Targets[month] > Date[Date]
measure Target total = SUM(Targets[target])
format Target total as $#,##0
measure Reached = DIVIDE([Total sales], [Target total])
format Reached as 0%
view report
visual { id: 'a', type: 'matrix', rows: ['Shops[shop]'], cols: ['Date[Month]'], values: ['Reached'], w: 12 }`
    },
    {
      id: 'harder-shapes-2',
      title: 'Labels',
      instructions: `<p>The report shows sales by label: "for beginners" $180,000, "pet-safe" $120,000, "shade" $210,000. The total below says $448,235. Is it wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, it must be $510,000', why: 'Then plants with several labels would be counted several times in the total.' },
      { text: 'No: a plant with two labels stands in two rows, but only once in the total', why: 'Write a note below the table.' },
      { text: 'Yes, somebody has lost sales', why: 'The total comes from all sales.' }
    ],
      answer: 1,
      explain: 'With many to many, the parts may add up to more than the whole.'
    }
  ],
  quiz: [
    { q: 'Two date columns in Sales, one calendar. How many active relationships are possible between them?', options: ['One, the other stays inactive', 'Two', 'None', 'As many as you like'], answer: 0, explain: 'USERELATIONSHIP switches to the other for one measure.' },
    { q: 'Sales per day, targets per month. How are they connected?', options: ['Sales directly with Targets', 'Both with the same dimensions, Shops and Date', 'Not at all', 'Through the products'], answer: 1, explain: 'Facts don\'t talk to facts, they share dimensions.' },
    { q: 'What does a bridge table do?', options: ['It connects two models', 'It holds one row for each pair in a many-to-many relationship', 'It saves rows', 'It adds up targets'], answer: 1, explain: 'Product and label, student and course, actor and film.' }
  ],
  project:
  {
    id: 'harder-shapes-p',
    title: 'Explain the grain',
    instructions: `<p>Milo has built a table "sales and target by day". On the first day of each month the target is 3,100, on all other days 0. Milo writes: "The targets are broken."</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your answer in three sentences', placeholder: '...', rows: 4 }, { label: 'Two ways to do it better', placeholder: '...', rows: 4 }],
    checklist: ['It explains that the target was set for the month, not for the day', 'It says that nothing is broken', 'One of the ways changes the view (by month), the other the calculation (spread over the open days)'],
    model: `<p>"The targets aren't broken: they were set per month, and the table keeps them on the first of the month. That is why a day can't be compared with them. By month, everything fits."</p>
<p><b>Way 1:</b> show the table by month, or the sales added up since the first of the month against the target of the whole month.</p>
<p><b>Way 2:</b> divide the target by the number of open days, better still weighted by weekday, since Saturday brings twice as much as Tuesday. Then each day has a fair target of its own.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
