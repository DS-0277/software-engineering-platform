window.LESSONS.push({
  id: 'phones-access',
  title: 'Phones and accessibility',
  summary: 'Small screens, keyboard order, contrast, alt text.',
  sections: [
    {
      heading: 'The phone isn\'t a small screen',
      html: `
<p>A page for the desktop, shrunk to a phone, can't be read. Build an own layout:</p>
<ul><li>one column, the most important at the top</li><li>4 to 6 elements, not 12</li><li>cards and bars rather than wide tables</li><li>fingers instead of a mouse: buttons at least 44 pixels high</li><li>no tooltips</li></ul>
<p>In Power BI, each page has a <b>mobile layout</b>. It uses the same visuals, but you choose which ones appear, and in which order.</p>
`
    },
    {
      heading: 'For everyone',
      html: `
<p>About one person in twelve among men sees red and green differently. Others work with the keyboard, with a magnifier, or with a program that reads aloud. What you do for them helps all others, too:</p>
<ul><li><b>Contrast</b>: text at least 4.5 : 1 against the background, lines and marks 3 : 1</li><li><b>Never colour alone</b>: also an arrow, a word, a pattern</li><li><b>Alternative text</b>: one sentence per chart that says its <b>message</b>: "Sales by shop in June. Harbour Street leads with $5,698."</li><li><b>Order for the Tab key</b>: like reading, from top to bottom</li><li><b>Titles</b> that make sense without the picture</li><li>Font not below 12 points</li></ul>
`,
      tip: 'Turn your screen to grey for a minute and use the page only with the Tab key. You will find more mistakes than in an hour of thinking.'
    }
  ],
  exercises: [
    {
      id: 'phones-access-1',
      title: 'Red and green',
      instructions: `<p>A table marks shops below target in red and the others in green, only by the colour of the cell. What is the smallest good repair?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out the colour altogether', why: 'Possible, but then everybody searches longer.' },
      { text: 'A legend', why: 'Whoever can\'t tell the colours apart can\'t use a legend, either.' },
      { text: 'Other shades of red and green', why: 'Many people still can\'t tell them apart.' },
      { text: 'Add ▼ and ▲ in front of the number', why: 'Now the sign says it, and the colour only helps.' }
    ],
      answer: 3,
      explain: 'Never colour alone.'
    },
    {
      id: 'phones-access-2',
      title: 'On the phone or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['On the phone', 'Desktop only'],
      items: [
      { text: 'Sales today against the usual', bucket: 'On the phone', why: 'One number, one glance.' },
      { text: 'A matrix of 37 products and 12 months', bucket: 'Desktop only', why: 'Too wide for any phone.' },
      { text: 'List of the parcels that are late', bucket: 'On the phone', why: 'Short and with something to do.' },
      { text: 'Scatter plot with 500 products and names in tooltips', bucket: 'Desktop only', why: 'No mouse, no tooltip.' },
      { text: 'Bars with six categories', bucket: 'On the phone', why: 'Horizontal bars fit very well.' },
      { text: 'Three charts side by side for comparison', bucket: 'Desktop only', why: 'They would lie below each other.' }
    ]
    }
  ],
  quiz: [
    { q: 'What belongs into an alternative text?', options: ['The colour of the bars', 'What the chart shows, and its message', '"Picture"', 'All numbers of the table'], answer: 1, explain: 'One or two sentences.' },
    { q: 'How do you build a page for the phone?', options: ['Shrink the desktop page', 'An own layout: one column, few elements, the most important at the top', 'Only text', 'Not at all'], answer: 1, explain: 'The same data, another layout.' },
    { q: 'Which contrast does normal text need at least?', options: ['2 : 1', '3 : 1', '4.5 : 1', '21 : 1'], answer: 2, explain: '3 : 1 is enough for large text and for marks in charts.' }
  ],
  project:
  {
    id: 'phones-access-p',
    title: 'Read aloud',
    instructions: `<p>Take the page "Sales 2026" from lesson 20.2: three cards, a line, columns by shop, a table. Write the alternative texts for the line and the columns, and the order for the Tab key.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Alternative text for the line', placeholder: '...', rows: 4 }, { label: 'Alternative text for the columns', placeholder: '...', rows: 4 }, { label: 'The order', placeholder: '...', rows: 4 }],
    checklist: ['Each text says what is shown and what one sees in it', 'No text mentions colours or shapes that aren\'t needed', 'At most two sentences each', 'The order follows the importance'],
    model: `<p><b>Line:</b> "Sales by month from January to June 2026. They rise from $11,723 in January to $23,635 in May and fall to $17,814 in June, as every year after spring."</p>
<p><b>Columns:</b> "Sales by shop in the first half of 2026. Harbour Street $34,442, Online $32,201, Mill Lane $26,018, Station Road $13,436."</p>
<p><b>Order:</b> title, slicer for the year, sales, orders, average order, line, columns, table.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
