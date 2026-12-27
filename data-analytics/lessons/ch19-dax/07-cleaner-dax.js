window.LESSONS.push({
  id: 'cleaner-dax',
  title: 'Cleaner DAX',
  summary: 'Variables, reusable functions, calculation groups.',
  sections: [
    {
      heading: 'Variables',
      html: `
<p>A formula that calculates the same thing three times is slow and hard to read. With <code>VAR</code> you give intermediate steps a name:</p>
<ul><li>Each variable is calculated <b>once</b>, at the place where it stands.</li><li>Afterwards it is a fixed value. <code>CALCULATE(now, ...)</code> changes nothing any more! That is the most common trap.</li><li>To find a mistake, write <code>RETURN before</code> for a moment. Then you see the step in between.</li></ul>
`,
      examples: [
        { caption: 'Growth, with two variables', noRun: true, lang: 'dax', code: `Growth =
VAR now = [Total sales]
VAR before = CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))
RETURN
    IF(ISBLANK(before), BLANK(), DIVIDE(now - before, before))` }
      ]
    },
    {
      heading: 'Functions of your own',
      html: `
<p>Since June 2026, <b>user-defined functions</b> are a regular part of Power BI. You write a calculation once and use it everywhere:</p>
<p>Then: <code>Sales growth = Growth([Total sales], [Last year])</code>, <code>Order growth = Growth([Orders], [Orders last year])</code>. If one day you decide that growth from tiny numbers is no longer shown, you change <b>one</b> line.</p>
`,
      examples: [
        { caption: 'A function of your own', noRun: true, lang: 'dax', code: `FUNCTION Growth = ( now, before ) =>
    IF ( ISBLANK ( before ), BLANK (), DIVIDE ( now - before, before ) )` }
      ]
    },
    {
      heading: 'Calculation groups',
      html: `
<p>Ten measures (sales, orders, margin ...) × five time views (last year, growth, since January ...) = 50 measures. A <b>calculation group</b> makes this 10 + 5: each time view is written down once for "whatever measure is shown right now":</p>
<p><code>Last year: CALCULATE(SELECTEDMEASURE(), SAMEPERIODLASTYEAR(Date[Date]))</code></p>
<p>The reader picks "Last year" in a slicer, and all charts follow. In Power BI Desktop, you create them in the model view.</p>
`,
      tip: 'Good names replace comments: <code>before</code>, <code>per_customer</code>. For the "why", a line with <code>//</code> is still worth it.'
    }
  ],
  exercises: [
    {
      id: 'cleaner-dax-1',
      title: 'One function, three measures',
      instructions: `<ol><li>New function <code>Growth</code>: <code>(now, before) =&gt; IF(ISBLANK(before), BLANK(), DIVIDE(now - before, before))</code></li><li><code>Sales growth</code> = <code>Growth([Total sales], [Sales last year])</code></li><li><code>Order growth</code> = <code>Growth([Orders], [Orders last year])</code></li><li>Format both <code>+0.0%;-0.0%</code> and add them to the table.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Sales last year': ['CALCULATE([Total sales], SAMEPERIODLASTYEAR(Date[Date]))', '$#,##0'], 'Orders last year': ['CALCULATE([Orders], SAMEPERIODLASTYEAR(Date[Date]))', '#,##0'] }, can: { functions: true }, pages: [{ name: 'Page 1', filters: { 'Date[Year]': [2025] }, visuals: [{ id: 'v1', type: 'table', x: 0, y: 0, w: 12, h: 6, rows: ['Shops[shop]'], values: ['Total sales', 'Orders'] }] }],
      goals: [
      { t: 'The function exists and is used twice', f: function (s, h) { return (h.uses('Sales growth', 'Growth(') && h.uses('Order growth', 'Growth(')); } },
      { t: 'Sales growth is right', f: function (s, h) { return (Math.abs(h.v('[Sales growth]', { 'Date[Year]': [2025] }) - 0.18997) < 0.0005); } },
      { t: 'Order growth is right', f: function (s, h) { return (h.near(h.v('[Order growth]', { 'Date[Year]': [2025] }), h.v('DIVIDE([Orders], [Orders last year]) - 1', { 'Date[Year]': [2025] })) && h.v('[Order growth]', { 'Date[Year]': [2024] }) === null); } },
      { t: 'Both stand in the table', f: function (s, h) { return (h.on(h.id('v1'), 'Sales growth') && h.on(h.id('v1'), 'Order growth')); } }
    ],
      ask: [
      { q: 'What did you gain?', options: [['Speed', 'The calculation is the same.'], ['One place for the rule. If it changes, it changes in every measure', 'The same reason why there is a model at all.'], ['Fewer measures', 'There are as many as before, but shorter ones.']], answer: 1 }
    ],
      solution: `function Growth = (now, before) => IF(ISBLANK(before), BLANK(), DIVIDE(now - before, before))
measure Sales growth = Growth([Total sales], [Sales last year])
format Sales growth as +0.0%;-0.0%
measure Order growth = Growth([Orders], [Orders last year])
format Order growth as +0.0%;-0.0%
set v1 { values: ['Total sales', 'Sales growth', 'Orders', 'Order growth'] }`
    },
    {
      id: 'cleaner-dax-2',
      title: 'The trap with variables',
      instructions: `<p><code>VAR s = [Total sales] RETURN CALCULATE(s, Shops[shop] = "Online")</code>. What does it show in the row "Mill Lane"?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An error', why: 'Unfortunately not.' },
      { text: 'Blank', why: '<code>s</code> has a value.' },
      { text: 'Online', why: '<code>s</code> was already calculated before.' },
      { text: 'Mill Lane: s is a finished number, CALCULATE can\'t change it any more', why: 'In CALCULATE, use the measure, not the variable.' }
    ],
      answer: 3,
      explain: 'Variables aren\'t formulas, they are results.'
    }
  ],
  quiz: [
    { q: 'How often is a variable calculated?', options: ['Each time it is used', 'Once, where it is defined', 'Never', 'Once per day'], answer: 1, explain: 'That makes measures faster and clearer.' },
    { q: 'You want to test an intermediate step. What do you do?', options: ['Rewrite the measure', 'Write the variable after RETURN for a moment', 'Delete the variables', 'Ask a colleague'], answer: 1, explain: 'Then the table shows the step in between.' },
    { q: '12 measures and 6 time views. What spares you 72 measures?', options: ['A larger screen', 'A calculation group', 'More tables', 'DirectQuery'], answer: 1, explain: '12 + 6 instead of 12 × 6.' }
  ],
  project:
  {
    id: 'cleaner-dax-p',
    title: 'Read an old measure',
    instructions: `<p>You inherit this measure without a description:</p>
<p><code>X2 = VAR a = CALCULATE([Total sales], Shops[shop] = "Online") VAR b = CALCULATE([Total sales], REMOVEFILTERS(Shops)) RETURN DIVIDE(a, b)</code></p>`,
    kind: 'decision',
    prompts: [{ label: 'What does it calculate, in one sentence?', placeholder: '...', rows: 4 }, { label: 'A better name for the measure and both variables', placeholder: '...', rows: 4 }, { label: 'What does it show if somebody selects "Mill Lane"?', placeholder: '...', rows: 4 }],
    checklist: ['The sentence contains no DAX word', 'The names say what the values are', 'The answer about Mill Lane is right (it doesn\'t change)'],
    model: `<p><b>It calculates</b> which part of all sales comes from the online shop.</p>
<p><b>Names:</b> <code>Online share</code>, <code>online_sales</code>, <code>all_sales</code>.</p>
<p><b>With Mill Lane selected</b>, nothing changes: above, the filter is replaced by Online, below it is removed. Other filters, such as the year, still count.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
