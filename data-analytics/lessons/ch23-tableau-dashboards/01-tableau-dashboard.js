window.LESSONS.push({
  id: 'tableau-dashboard',
  title: 'Building a dashboard',
  summary: 'Tiled and floating, containers, phone layouts.',
  sections: [
    {
      heading: 'Sheets become a page',
      html: `
<p>In Tableau, a dashboard is a page on which you place finished <b>sheets</b>. The rules for order from Chapter 20 stay the same: the answer at the top left, filters in one place, no more than one screen.</p>
<p>Two ways of placing:</p>
<ul><li><b>Tiled</b>: everything fits together without gaps, like tiles. The better choice for almost everything.</li><li><b>Floating</b>: lies freely on top of the others. For a legend in an empty corner, for a hint. If you let everything float, it falls apart on another screen.</li></ul>
`
    },
    {
      heading: 'Containers',
      html: `
<p>A <b>container</b> is a box that arranges its contents: side by side (horizontal) or below each other (vertical). If one part disappears, the others move up. Whoever works without containers fights with every pixel. Give the containers names in the list "Item hierarchy".</p>
`
    },
    {
      heading: 'Size and phone',
      html: `
<ul><li><b>Fixed size</b> (such as 1200 × 800): looks the same everywhere, loads fastest.</li><li><b>Automatic</b>: fills the screen, but may look strange on very wide ones.</li><li><b>Device layouts</b>: for the phone, an arrangement of its own with the same sheets.</li></ul>
`,
      tip: 'Draw the page on paper first, with boxes. Moving boxes on paper takes seconds.'
    }
  ],
  exercises: [
    {
      id: 'tableau-dashboard-1',
      title: 'Where does the legend go?',
      instructions: `<p>Your line chart has four colours for four shops. Where do you put the legend?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'At the bottom of the page', why: 'Even further away.' },
      { text: 'In the tooltip', why: 'Then nobody sees it.' },
      { text: 'At the far right as a tile, as Tableau suggests', why: 'Far away from the lines, and it takes space.' },
      { text: 'Nowhere: write the name at the end of each line', why: 'With a label "at the end of the line". The eye doesn\'t have to jump.' }
    ],
      answer: 3,
      explain: 'The best legend stands where the eye already is.'
    }
  ],
  quiz: [
    { q: 'What is a container good for?', options: ['For storing data', 'It arranges its parts, and closes gaps by itself', 'For colours', 'For exporting'], answer: 1, explain: 'Side by side or below each other.' },
    { q: 'Which arrangement is best for most dashboards?', options: ['Tiled, with a fixed or limited size', 'Everything floating', 'Everything automatic and floating', 'One sheet per page'], answer: 0, explain: 'Floating only for exceptions.' },
    { q: 'What is a device layout?', options: ['Another data source', 'An own arrangement of the same sheets for a phone or tablet', 'An app', 'A colour scheme'], answer: 1, explain: 'The same as the mobile layout in Power BI.' }
  ],
  project:
  {
    id: 'tableau-dashboard-p',
    title: 'A page on paper',
    instructions: `<p>Draw or describe a dashboard for Omar's phone and for his desk. The same data, two arrangements.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The sentence: who, when, to decide what', placeholder: '...', rows: 4 }, { label: 'The desk: from top to bottom', placeholder: '...', rows: 4 }, { label: 'The phone: what is left, in which order', placeholder: '...', rows: 4 }, { label: 'What is tiled, what floats', placeholder: '...', rows: 4 }],
    checklist: ['The phone has at most five parts', 'The most important thing is at the top both times', 'At most one part floats, with a reason'],
    model: `<p><b>Sentence:</b> Omar looks at 7 in the van (phone) and at 9 at the desk, to decide what is ordered today.</p>
<p><b>Desk:</b> 1. title with the date of the data, 2. filter for shop and supplier, 3. table "runs out within 3 days" on the left, line of the last 30 days on the right, 4. late deliveries below.</p>
<p><b>Phone:</b> 1. date of the data, 2. "runs out within 3 days", at most ten rows, 3. a button "call the supplier". Without the line, without the filter for the supplier.</p>
<p><b>Everything is tiled.</b> Only the small hint "Click a product" floats above the empty corner of the line chart.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
