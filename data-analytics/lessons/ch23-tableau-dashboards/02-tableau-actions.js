window.LESSONS.push({
  id: 'tableau-actions',
  title: 'Actions',
  summary: 'Filter, highlight, set, parameter and URL actions.',
  sections: [
    {
      heading: 'Without actions, nothing happens',
      html: `
<p>In Power BI, all charts react to each other by default. In Tableau, a dashboard is <b>quiet</b> at first: a click only selects. You decide what a click does, with <b>actions</b>:</p>
<div class="tbl"><table><tr><th>Action</th><th>A click ...</th><th>Example</th></tr><tr><td><b>Filter</b></td><td>filters other sheets</td><td>click a shop, the months show only this shop</td></tr><tr><td><b>Highlight</b></td><td>emphasises the same value elsewhere</td><td>the line of the shop lights up</td></tr><tr><td><b>Parameter</b></td><td>writes the clicked value into a parameter</td><td>click a product to compare it</td></tr><tr><td><b>Set</b></td><td>puts the clicked values into a set</td><td>"my selection against the rest"</td></tr><tr><td><b>URL</b></td><td>opens a web page, with the value in the address</td><td>open the order in the shop system</td></tr><tr><td><b>Go to sheet</b></td><td>jumps to another dashboard</td><td>from the overview to the details</td></tr></table></div>
`
    },
    {
      heading: 'Three moments',
      html: `
<p>An action can start with a <b>click</b> (select), when the mouse is <b>over</b> a mark (hover), or by an entry in the <b>menu</b>. Take the click. Hover actions make a page nervous, and they don't exist on phones. The menu entry is good for URL actions, so that nobody opens a page by mistake.</p>
`,
      tip: 'Write the action into the title of the sheet: "Sales by shop (click to filter)". An action that nobody knows about doesn\'t exist.'
    }
  ],
  exercises: [
    {
      id: 'tableau-actions-1',
      title: 'My selection against the rest',
      instructions: `<p>Ida wants to choose a <b>product</b> and see its line beside all others.</p>
<ol><li><b>Parameter</b> <code>Product</code>, text, value <code>Lavender</code>.</li><li><b>Chosen</b> = <code>IF [product] = [Parameters].[Product] THEN [Parameters].[Product] ELSE 'All others' END</code></li><li>Sheet <b>Comparison</b>: columns <code>MONTH(date)</code> as a point in time, rows <code>SUM(sales)</code>, colour <code>Chosen</code>.</li><li>On the dashboard <b>Products</b>, add <b>Comparison</b>. <b>Parameter action</b>: a click in <b>Ranking</b> changes <code>Product</code>.</li><li>Click <b>Monstera</b> in the ranking.</li></ol>`,
      kind: 'tableau',
      can: { dash: true, sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'sales', 'cost', 'returned'],
sheets: [{ name: 'Total', label: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales in 2026' }, { name: 'Months', cols: ['MONTH(date)~'], rows: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], title: 'Sales by month' }, { name: 'Shops', rows: ['shop'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { shop: { by: 'SUM(sales)', desc: true } }, title: 'Sales by shop' }, { name: 'Categories', rows: ['category'], cols: ['SUM(sales)'], filters: [{ f: 'YEAR(date)', in: [2026] }], sorts: { category: { by: 'SUM(sales)', desc: true } }, title: 'Sales by category' }],
can: { dash: true, sheets: true, param: true, calc: true }, sheets: [{ name: 'Ranking', rows: ['product'], cols: ['SUM(sales)'], filters: [{ f: 'product', top: { n: 10, by: 'SUM(sales)' } }], sorts: { product: { by: 'SUM(sales)', desc: true } } }], dash: [{ name: 'Products', items: [{ id: 'a', sheet: 'Ranking', x: 0, y: 0, w: 5, h: 9 }] }],
      goals: [
      { t: 'The parameter and the field that reads it', f: function (s, h) { return (h.param('Product') !== undefined && h.uses('Chosen', '[Parameters].[Product]')); } },
      { t: 'The comparison on the dashboard', f: function (s, h) { return (h.on('color', 'Chosen', 'Comparison') && h.on('cols', 'MONTH(date)~', 'Comparison') && !!h.item((i) => i.sheet === 'Comparison', 'Products')); } },
      { t: 'A click in the ranking changes the parameter', f: function (s, h) { return (h.action('param', 'Ranking', (a) => a.param === 'Product')); } },
      { t: 'Monstera is chosen', f: function (s, h) { return (h.param('Product') === 'Monstera'); } }
    ],
      ask: [
      { q: 'Why a parameter action here and not a filter action?', options: [['Filter actions only work with shops', 'With any field.'], ['A filter action is slower', 'No.'], ['A filter would remove all others, and then there would be nothing to compare with', 'The parameter only says <b>which one</b> is emphasised.']], answer: 2 }
    ],
      solution: `param Product = Lavender
calc Chosen = IF [product] = [Parameters].[Product] THEN [Parameters].[Product] ELSE 'All others' END
sheet Comparison
cols MONTH(date)~
rows SUM(sales)
color Chosen
go Products
put { sheet: 'Comparison', x: 5, y: 0, w: 7, h: 9 }
action param from Ranking { param: 'Product', field: 'product' }
click Ranking { product: 'Monstera' }`
    },
    {
      id: 'tableau-actions-2',
      title: 'Which action?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Filter', 'Highlight', 'Parameter', 'URL'],
      items: [
      { text: '"Click a town, and I only want to see its customers"', bucket: 'Filter', why: 'The others disappear.' },
      { text: '"Click a category, and its line should stand out"', bucket: 'Highlight', why: 'The others remain, only paler.' },
      { text: '"Click a month, and all growth numbers compare with it"', bucket: 'Parameter', why: 'The formula reads the clicked value.' },
      { text: '"Click an order, and it opens in the shop system"', bucket: 'URL', why: 'With the number in the address.' },
      { text: '"Show me the same product in all charts"', bucket: 'Highlight', why: 'Find again, not remove.' },
      { text: '"From the year to its months"', bucket: 'Filter', why: 'From large to small.' }
    ]
    }
  ],
  quiz: [
    { q: 'What happens on a new Tableau dashboard when you click a bar?', options: ['All other sheets are filtered', 'It is only selected, until you add an action', 'The sheet opens', 'The data is reloaded'], answer: 1, explain: 'Unlike in Power BI, where everything reacts by default.' },
    { q: 'Which action keeps the others visible?', options: ['Filter', 'Highlight', 'URL', 'Go to sheet'], answer: 1, explain: 'They are only shown paler.' },
    { q: 'What does a parameter action do?', options: ['It creates a parameter', 'It writes the clicked value into a parameter', 'It deletes a filter', 'It opens a page'], answer: 1, explain: 'Every formula with this parameter reacts.' }
  ],
  project:
  {
    id: 'tableau-actions-p',
    title: 'Plan the clicks',
    instructions: `<p>For a dashboard about returns: a ranking of products, a line over time, a table of reasons, a list of single returns. Decide what a click does where.</p>`,
    kind: 'decision',
    prompts: [{ label: 'A click in the ranking', placeholder: '...', rows: 4 }, { label: 'A click in the line', placeholder: '...', rows: 4 }, { label: 'A click in the reasons', placeholder: '...', rows: 4 }, { label: 'A click in the list', placeholder: '...', rows: 4 }, { label: 'How does one get back?', placeholder: '...', rows: 4 }],
    checklist: ['No click does two contradicting things', 'The list is filtered by all others', 'The way back is visible on the page'],
    model: `<p><b>Ranking:</b> filters everything else to this product. <b>Line:</b> a click on a month filters the reasons and the list. <b>Reasons:</b> highlights nothing, but filters the list. <b>List:</b> opens the order in the shop system (menu entry, not a click).</p>
<p><b>Back:</b> a click on the same mark, or the button "Show everything" at the top right. In the title stands what is selected at the moment.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
