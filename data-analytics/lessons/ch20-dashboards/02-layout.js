window.LESSONS.push({
  id: 'layout',
  title: 'Layout',
  summary: 'Most important first, grids, grouping, white space.',
  sections: [
    {
      heading: 'How a page is read',
      html: `
<p>People begin at the <b>top left</b>, glance along the top, and then move down along the left side. So:</p>
<ol><li><b>Top</b>: the answer. Three to five numbers with a comparison.</li><li><b>Middle</b>: the development and the comparison. One or two larger charts.</li><li><b>Bottom</b>: the details. A table for whoever wants to know exactly.</li><li><b>Filters</b>: in <b>one</b> place, above or on the left, always the same on every page.</li></ol>
<p>If somebody only sees the top third, the most important thing must have been said.</p>
`
    },
    {
      heading: 'Four rules for order',
      html: `
<ul><li><b>Grid</b>: edges line up. An offset of a few millimetres looks like a mistake.</li><li><b>Grouping</b>: what belongs together stands close together. White space separates better than lines.</li><li><b>Size</b>: the more important, the larger. Not the other way round because there was space left.</li><li><b>Quiet</b>: one background, one font, one accent colour. No shadows, no 3D, no logo as large as a chart.</li></ul>
`,
      tip: 'Squint until the page is blurred. What do you still see? That is what people notice first. Is it the right thing?'
    }
  ],
  exercises: [
    {
      id: 'layout-1',
      title: 'Too much ink',
      instructions: `<p>Omar's page has the right content, but everything is equally loud. The desk can't change shadows and logos, but it can change this:</p>
<ol><li>Remove the <b>pie</b> (<code>pie</code>): the bars show the same.</li><li>Remove the text <code>Welcome!</code>.</li><li>Sort the bars: largest first.</li><li>Give the bars a title that says the message, with the name of the strongest category.</li></ol>`,
      kind: 'bi',
      ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, can: { measure: false }, views: ['report'], pages: [{ name: 'Sales 2026', filters: { 'Date[Year]': [2026] }, visuals: [{ id: 'hi', type: 'text', x: 0, y: 0, w: 12, h: 2, text: 'Welcome!' }, { id: 'bar', type: 'bar', x: 0, y: 2, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'] }, { id: 'pie', type: 'pie', x: 6, y: 2, w: 6, h: 6, rows: ['Products[category]'], values: ['Total sales'] }] }],
      goals: [
      { t: 'The pie is gone', f: function (s, h) { return (!h.id('pie')); } },
      { t: 'The greeting is gone', f: function (s, h) { return (!h.id('hi')); } },
      { t: 'The bars are sorted', f: function (s, h) { return ((h.id('bar').sort || {}).desc === true); } },
      { t: 'The title says the message', f: function (s, h) { return (/houseplant/i.test(h.id('bar').title || '')); } }
    ],
      solution: `remove pie
remove hi
set bar { sort: { by: 'Total sales', desc: true }, title: 'Houseplants bring a third of the sales' }`
    },
    {
      id: 'layout-2',
      title: 'From top to bottom',
      instructions: `<p>Rosa's page for Monday morning. Bring the parts into order, the most important first.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Title with the state of the data: "Sales, as of Sunday evening"', 'Filters: shop and period', 'Four numbers with a comparison to last year', 'Sales by week as a line, with last year in grey', 'Sales by shop as bars', 'Table with all products for looking up']
    }
  ],
  quiz: [
    { q: 'Where does the most important thing belong?', options: ['In the middle', 'At the top left, or along the top', 'At the bottom, as a conclusion', 'On the second page'], answer: 1, explain: 'There the eye begins.' },
    { q: 'What separates groups best?', options: ['Thick lines', 'Different backgrounds', 'White space', 'Frames with shadows'], answer: 2, explain: 'Distance is quiet and clear.' },
    { q: 'Two charts show the same numbers in different forms. What do you do?', options: ['Keep both, for every taste', 'Remove one', 'Make both smaller', 'Add a third'], answer: 1, explain: 'Each element costs attention.' }
  ],
  project:
  {
    id: 'layout-p',
    title: 'Look at a real page',
    instructions: `<p>Find a page with many numbers: a weather app, an electricity meter, a sports table, the overview of your bank. Look at it for five seconds, close it, and write down what you remember.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, and what did I remember?', placeholder: '...', rows: 4 }, { label: 'What stands at the top left? Is it the most important thing?', placeholder: '...', rows: 4 }, { label: 'What would I remove, what would I make larger?', placeholder: '...', rows: 4 }],
    checklist: ['The five-second test was really done', 'At least one thing is praised with a reason', 'Each suggestion names the reader\'s purpose'],
    model: `<p><b>Weather app.</b> I remembered: 24 degrees, a sun, something red at the bottom.</p>
<p><b>Top left</b> stands the name of the town, small. The temperature stands in the middle, very large. This is right: it is the reason why I open the app.</p>
<p><b>Remove:</b> the advertisement (the red thing). It took away my attention from the rain warning. <b>Larger:</b> the hour when the rain begins. In the morning, I decide whether to take the bicycle, and for this I need the next ten hours, not the seven days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
