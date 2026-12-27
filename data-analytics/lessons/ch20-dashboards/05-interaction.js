window.LESSONS.push({
  id: 'interaction',
  title: 'Interaction',
  summary: 'Tooltips, bookmarks, linked charts, showing which filters are on.',
  sections: [
    {
      heading: 'Everything is connected',
      html: `
<p>Click a column in one chart, and the others react. This is called <b>cross-filtering</b>, and it is the strongest thing about BI: one question leads to the next.</p>
<p>Two ways in which the others can react:</p>
<ul><li><b>Filter</b>: they show only the part. Good for small parts.</li><li><b>Highlight</b>: the part is coloured, the whole stays pale behind it. Good for shares.</li></ul>
<p>Sometimes, a chart should <b>not</b> react, such as the total at the top. In Power BI, you set this per pair with "Edit interactions".</p>
`
    },
    {
      heading: 'Tooltips',
      html: `
<p>Whoever moves the mouse over a mark wants to know more about <b>exactly this</b>. The best tooltip contains the exact value, the comparison, and perhaps a small chart: "Mill Lane, $4,076, −4% on target", and below the last 12 months. On a touch screen there are no tooltips. So never hide anything important in one.</p>
`
    },
    {
      heading: 'Bookmarks',
      html: `
<p>A bookmark saves a state of the page: filters, selection, what is visible. With it you build:</p>
<ul><li>buttons "This year / Last year"</li><li>a button "Reset all filters" (the most useful one of all)</li><li>a story with several steps</li></ul>
`,
      tip: 'Write one line below the title: "Click a shop to filter everything." Most people don\'t expect a chart to be clickable.'
    },
    {
      heading: 'Say what is selected',
      html: `
<p>A line at the top such as "2026 · Mill Lane · Pots" costs little and prevents many mistakes. In DAX: <code>Selected = "Shop: " &amp; SELECTEDVALUE(Shops[shop], "all")</code>. The second argument is shown if several or none are selected.</p>
`
    }
  ],
  exercises: [
    {
      id: 'interaction-1',
      title: 'What am I looking at?',
      instructions: `<ol><li>Measure <code>Shown shop</code> = <code>SELECTEDVALUE(Shops[shop], "All shops")</code></li><li>Measure <code>Shown year</code> = <code>SELECTEDVALUE(Date[Year], "All years")</code></li><li>Measure <code>Headline</code> = <code>[Shown shop] &amp; ", " &amp; [Shown year]</code></li><li>A <b>card</b> with <code>Headline</code>, and slicers for <code>Shops[shop]</code> and <code>Date[Year]</code>.</li><li>Select Mill Lane and 2026. The headline must follow.</li></ol>`,
      kind: 'bi',
      ready: true, use: ['Sales', 'Shops', 'Products', 'Customers', 'Targets'], rels: ['Targets[shop_id] > Shops[shop_id]', 'Targets[month] > Date[Date]'], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], Orders: ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Average order': ['DIVIDE([Total sales], [Orders])', '$#,##0.00'], 'Last year': ['CALCULATE([Total sales], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0'], Growth: ['DIVIDE([Total sales] - [Last year], [Last year])', '+0.0%;-0.0%'], 'Average order last year': ['CALCULATE([Average order], CALCULATETABLE(SAMEPERIODLASTYEAR(Date[Date]), Date[Has data] = TRUE()))', '$#,##0.00'], 'Target sum': ['SUM(Targets[target])', '$#,##0'], 'Gross profit': ['[Total sales] - SUMX(Sales, Sales[quantity] * RELATED(Products[cost]))', '$#,##0'], 'Return rate': ['DIVIDE(SUM(Sales[returned]), COUNTROWS(Sales))', '0.0%'] }, views: ['report'],
pages: [{ name: 'June 2026', filters: { 'Date[Year]': [2026], 'Date[Month]': ['Jun'] }, visuals: [] }],
pages: [{ name: 'Overview', filters: {}, visuals: [] }],
      play: `column Date[Has data] = Date[Date] <= MAX(Sales[order_date])`,
      goals: [
      { t: 'The headline with everything open', f: function (s, h) { return (h.has('Headline') && h.v('[Headline]') === 'All shops, All years'); } },
      { t: 'The headline with a selection', f: function (s, h) { return (h.has('Headline') && h.v('[Headline]', { 'Shops[shop]': ['Mill Lane'], 'Date[Year]': [2026] }) === 'Mill Lane, 2026'); } },
      { t: 'A card with the headline and two slicers', f: function (s, h) { return (h.visual((v, on) => v.type === 'card' && on(v, 'Headline')) && h.visual((v, on) => v.type === 'slicer' && on(v, 'Shops[shop]')) && h.visual((v, on) => v.type === 'slicer' && on(v, 'Date[Year]'))); } },
      { t: 'Mill Lane and 2026 are selected', f: function (s, h) { return (h.visuals().some((v) => ((h.picked(v.id) || {})['Shops[shop]'] || []).join() === 'Mill Lane') && h.visuals().some((v) => ((h.picked(v.id) || {})['Date[Year]'] || []).join() === '2026')); } }
    ],
      ask: [
      { q: 'Somebody selects two shops. What does the headline say, and is it good?', options: [['"All shops", and that is wrong!', 'SELECTEDVALUE takes the second argument for several values, too. Better: "Several shops", or list them with CONCATENATEX.'], ['Nothing', 'The second argument is shown.'], ['Both names', 'For this you would need <code>CONCATENATEX</code>.']], answer: 0 }
    ],
      solution: `measure Shown shop = SELECTEDVALUE(Shops[shop], "All shops")
measure Shown year = SELECTEDVALUE(Date[Year], "All years")
measure Headline = [Shown shop] & ", " & [Shown year]
visual { id: 'a', type: 'card', w: 6, values: ['Headline'] }
visual { id: 'b', type: 'slicer', w: 6, rows: ['Shops[shop]'] }
visual { id: 'c', type: 'slicer', w: 6, rows: ['Date[Year]'] }
pick b Mill Lane
pick c 2026`
    },
    {
      id: 'interaction-2',
      title: 'Tooltip, page or bookmark?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tooltip', 'Bookmark', 'On the page'],
      items: [
      { text: 'The exact value of a column', bucket: 'Tooltip', why: 'Quick, right at the spot.' },
      { text: 'Back to the start', bucket: 'Bookmark', why: 'A saved state.' },
      { text: 'The date of the data', bucket: 'On the page', why: 'Everybody has to see it.' },
      { text: 'The small chart of the last 12 months of one shop', bucket: 'Tooltip', why: 'Extra detail for whoever wants it.' },
      { text: 'That the numbers are without returns', bucket: 'On the page', why: 'Important, so never hide it.' },
      { text: 'The view for the Monday meeting', bucket: 'Bookmark', why: 'Filters and selection in one click.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the danger of tooltips?', options: ['They are too colourful', 'On a touch screen, nobody sees them', 'They slow down the database', 'They can\'t show numbers'], answer: 1, explain: 'Put nothing important only there.' },
    { q: 'Which button does every page with filters need?', options: ['Save', 'Reset all', 'Share', 'Next'], answer: 1, explain: 'Otherwise people get stuck in their own filters.' },
    { q: '<code>SELECTEDVALUE(Shops[shop], "All shops")</code> with two shops selected shows ...', options: ['both names', '"All shops"', 'the first one', 'an error'], answer: 1, explain: 'The second argument stands for "not exactly one".' }
  ],
  project:
  {
    id: 'interaction-p',
    title: 'The path of a question',
    instructions: `<p>Rosa sees on the dashboard: June is 0.5% below the target. Describe her way through your report, click by click, until she knows whom to call.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Click 1 to 4, and what she sees each time', placeholder: '...', rows: 4 }, { label: 'What must be built for this?', placeholder: '...', rows: 4 }, { label: 'Where could she get lost?', placeholder: '...', rows: 4 }],
    checklist: ['Each click answers a question', 'The way ends with a person or an action', 'There is a way back', 'A danger is named, with a remedy'],
    model: `<p><b>1.</b> She looks at the columns by shop: Mill Lane and Station Road are below. <b>2.</b> She clicks Mill Lane. The bars by category react: pots are far below last year, $467 instead of $812. <b>3.</b> She opens the category: the glazed pot and the small clay pot sold about half. <b>4.</b> She goes by drill-through to the page of the glazed pot and sees its sales month by month, and its stock.</p>
<p>She calls <b>Omar</b>: were there none left, or does nobody want them at this price?</p>
<p><b>Needed:</b> cross-filtering, a hierarchy category / product, a detail page per product with the stock.</p>
<p><b>Danger:</b> Mill Lane is still selected when she looks at the total afterwards. Remedy: the headline "Mill Lane, June 2026" and the button "Reset".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
