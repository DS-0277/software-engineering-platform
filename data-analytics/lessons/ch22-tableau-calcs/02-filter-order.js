window.LESSONS.push({
  id: 'filter-order',
  title: 'Filters, in order',
  summary: 'Extract, data source, context, dimension, measure and table calculation filters.',
  sections: [
    {
      heading: 'A row of gates',
      html: `
<p>Tableau has six kinds of filters, and they run in a <b>fixed order</b>, no matter in which order you set them. Each one only sees what the ones before let through:</p>
<ol><li><b>Extract filter</b>: what gets into the copy at all</li><li><b>Data source filter</b>: applies to all sheets</li><li><b>Context filter</b> (grey pill)</li><li><i>Now sets, top N and <code>FIXED</code> are calculated</i></li><li><b>Dimension filter</b> (blue): shop, category, year</li><li><i>Now <code>INCLUDE</code> and <code>EXCLUDE</code> are calculated</i></li><li><b>Measure filter</b> (green): <code>SUM(sales)</code> over 1,000</li><li><i>Now table calculations are done</i></li><li><b>Table calculation filter</b>: only hides, removes nothing</li></ol>
`
    },
    {
      heading: 'The classic trap',
      html: `
<p>"Show me the top 10 in Mill Lane." You set the filter <b>Mill Lane</b> and the filter <b>top 10</b>. What do you get? Often fewer than ten products. Because the top 10 (step 4) is calculated <b>before</b> the shop filter (step 5), so over all shops.</p>
<p>The solution: <b>Add to context</b>. Then Mill Lane is filtered in step 3, before the top 10.</p>
`
    },
    {
      heading: 'FIXED belongs to this, too',
      html: `
<p>In Lesson 22.5, you get to know <code>{FIXED ...}</code>. It is calculated in step 4, too. So it ignores normal filters, but not context filters. Sometimes this is exactly what you want ("share of the whole company"), and sometimes it is a mistake.</p>
`,
      tip: 'If a number doesn\'t react to a filter although it should, or reacts although it shouldn\'t, look at the list above. The answer is always there.'
    }
  ],
  exercises: [
    {
      id: 'filter-order-1',
      title: 'Hide, not remove',
      instructions: `<p>Rosa wants to see the growth for each month of <b>2026</b> compared with the month before, but January should also have its comparison (with December 2025).</p>
<p>If you filter the <b>year</b> as a dimension, December 2025 is gone and January remains empty. So:</p>
<ol><li><b>Growth</b> = <code>(SUM([sales]) - LOOKUP(SUM([sales]), -1)) / LOOKUP(SUM([sales]), -1)</code></li><li>Columns <code>MONTH(date)</code> as a point in time, Rows <code>Growth</code>, as bars.</li><li>A field <b>Shown year</b> = <code>LOOKUP(MIN(YEAR([date])), 0)</code>. This is a table calculation, so it runs last.</li><li>Filter on <code>Shown year</code> from 2026 to 2026.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], formats: { Margin: '0.0%', Profit: '$#,##0' }, sheets: [{ name: 'Profit' }],
can: { order: true }, formats: { Growth: '0.0%', 'Shown year': '0' }, sheets: [{ name: 'Growth' }],
      goals: [
      { t: 'The growth against the month before', f: function (s, h) { return (h.equals('Growth', '(SUM([sales]) - LOOKUP(SUM([sales]), -1)) / LOOKUP(SUM([sales]), -1)', { cols: ['MONTH(date)~'] })); } },
      { t: 'Only 2026 is visible', f: function (s, h) { return (h.members('MONTH(date)~').length === 6 && h.on('cols', 'MONTH(date)~') && h.on('rows', 'Growth')); } },
      { t: 'January has its comparison', f: function (s, h) { return (Math.abs(h.view().marks[0].v.Growth + 0.274) < 0.001); } }
    ],
      ask: [
      { q: 'Why is a filter on <code>YEAR(date)</code> not good here?', options: [['It is slower', 'That isn\'t the point.'], ['It removes December 2025 <b>before</b> the growth is calculated', 'A table calculation filter runs last and only hides.'], ['It doesn\'t work with points in time', 'It does.']], answer: 1 }
    ],
      solution: `calc Growth = (SUM([sales]) - LOOKUP(SUM([sales]), -1)) / LOOKUP(SUM([sales]), -1)
cols MONTH(date)~
rows Growth
mark bar
calc Shown year = LOOKUP(MIN(YEAR([date])), 0)
filter Shown year 2026 to 2026`
    },
    {
      id: 'filter-order-2',
      title: 'In which order does Tableau work?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Extract filter', 'Data source filter', 'Context filter', 'Top N, sets and FIXED', 'Dimension filter', 'Measure filter', 'Table calculations and their filters']
    }
  ],
  quiz: [
    { q: 'Top 10 and the filter on a shop show only seven products. Why?', options: ['The shop only has seven products', 'The top 10 is calculated before normal dimension filters', 'An error in the data', 'The top 10 is rounded'], answer: 1, explain: 'Put the shop into the context.' },
    { q: 'What does a filter on a table calculation do?', options: ['It removes rows from the data', 'It only hides marks, after everything was calculated', 'It runs first', 'It makes the extract smaller'], answer: 1, explain: 'That is why the month before remains available for the comparison.' },
    { q: 'Which filter does <code>FIXED</code> respect?', options: ['A context filter', 'A dimension filter', 'A measure filter', 'None at all'], answer: 0, explain: 'Context filters run before, dimension filters after it.' }
  ],
  project:
  {
    id: 'filter-order-p',
    title: 'Explain the trap to Milo',
    instructions: `<p>Milo has set "top 10" and "Station Road" and sees only seven products. Explain in simple words why, and what he should click. He doesn't know what a context is.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The explanation, at most four sentences', placeholder: '...', rows: 4 }, { label: 'What he should click', placeholder: '...', rows: 4 }, { label: 'How he checks that it is right now', placeholder: '...', rows: 4 }],
    checklist: ['No word that Milo doesn\'t know', 'The order of the two steps becomes clear', 'There is a check'],
    model: `<p>Tableau first looked for the ten best products <b>of the whole company</b>. Only then did it look at which of these sell in your shop, and there were only seven. You want it the other way round: first your shop, then the best ten.</p>
<p><b>Click:</b> the pill "Station Road" in the filters, then "Add to context". It turns grey.</p>
<p><b>Check:</b> now there must be ten bars. And the first one must be the product that you sell most of, you know which one that is.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
