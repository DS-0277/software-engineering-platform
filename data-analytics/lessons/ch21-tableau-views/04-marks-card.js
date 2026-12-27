window.LESSONS.push({
  id: 'marks-card',
  title: 'The Marks card',
  summary: 'Colour, size, label and detail, and how each one splits the marks.',
  sections: [
    {
      heading: 'Six places for a field',
      html: `
<div class="tbl"><table><tr><th>Place</th><th>A dimension there ...</th><th>A measure there ...</th></tr><tr><td><b>Colour</b></td><td>gives each value its own colour, <b>and splits the marks</b></td><td>makes a gradient</td></tr><tr><td><b>Size</b></td><td>splits, and gives different sizes (rarely useful)</td><td>larger value, larger mark</td></tr><tr><td><b>Label</b></td><td>splits, and writes the name</td><td>writes the number</td></tr><tr><td><b>Detail</b></td><td>splits, without being visible</td><td>changes nothing in the picture</td></tr><tr><td><b>Tooltip</b></td><td>doesn't split: shown only if there is one single value</td><td>is shown on hover</td></tr><tr><td><b>Angle</b> (pie)</td><td>splits</td><td>the size of the slice</td></tr></table></div>
<p>The most important point: <b>a dimension on Colour, Size, Label or Detail makes more marks.</b> A sum for the whole shop becomes six sums, one per category. Whoever only wants "some colour" has changed the numbers in the view as well.</p>
`
    },
    {
      heading: 'What each one is good for',
      html: `
<ul><li><b>Colour</b>: for groups up to about seven values, or to emphasise <b>one</b>. Too many colours, and nobody can read the legend.</li><li><b>Label</b>: if there are few marks. Then you can leave out the axis.</li><li><b>Detail</b>: for dots and for lines. "One line per product" needs <code>product</code> on Detail.</li><li><b>Tooltip</b>: for additional numbers.</li><li><b>Size</b>: for a third number in a scatter plot. Roughly estimated, never exactly read.</li></ul>
`,
      tip: 'If a bar suddenly has thin white lines or a label appears several times, a dimension is on Detail or Label that doesn\'t belong there. The number of marks at the bottom left tells you immediately.'
    }
  ],
  exercises: [
    {
      id: 'marks-card-1',
      title: 'Colour with a purpose',
      instructions: `<ol><li>Sheet <b>Stacked</b>: <code>SUM(sales)</code> by <code>shop</code> as upright bars, coloured by <code>category</code>. How many marks?</li><li>Sheet <b>Lines</b>: <code>SUM(sales)</code> over the months (green), <b>one line per shop</b>, coloured.</li><li>Sheet <b>Bubble</b>: <code>SUM(quantity)</code> across, <code>SUM(sales)</code> down, a circle for each <code>product</code>, coloured by <code>category</code>, the size by <code>SUM(cost)</code>.</li><li>Sheet <b>Label</b>: <code>SUM(sales)</code> by <code>category</code> as horizontal bars, with the number as a label.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
sheets: [{ name: 'Stacked' }],
      goals: [
      { t: 'Stacked: 24 marks, coloured by category', f: function (s, h) { return (h.only('cols', ['shop'], 'Stacked') && h.on('color', 'category', 'Stacked') && h.marks('Stacked') === 24); } },
      { t: 'Lines: one per shop', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Lines') && h.on('color', 'shop', 'Lines') && h.mark('Lines') === 'line'); } },
      { t: 'Bubble: position, colour and size', f: function (s, h) { return (h.on('detail|label', 'product', 'Bubble') && h.on('color', 'category', 'Bubble') && h.on('size', 'SUM(cost)', 'Bubble') && h.marks('Bubble') === 37); } },
      { t: 'Label: the number at the bar', f: function (s, h) { return (h.only('rows', ['category'], 'Label') && h.on('label', 'SUM(sales)', 'Label')); } }
    ],
      ask: [
      { q: 'You drop <code>product</code> on the colour of "Stacked" instead of <code>category</code>. What happens?', options: [['148 thin pieces in 37 shades, and nobody can read the legend', 'Colour is only good for a few groups.'], ['An error', 'Tableau does what you say, even if it makes no sense.'], ['Nothing', 'The number of marks changes.']], answer: 0 }
    ],
      solution: `cols shop
rows SUM(sales)
color category
sheet Lines
cols MONTH(date)~
rows SUM(sales)
color shop
sheet Bubble
cols SUM(quantity)
rows SUM(sales)
detail product
color category
size SUM(cost)
mark circle
sheet Label
rows category
cols SUM(sales)
label SUM(sales)`
    },
    {
      id: 'marks-card-2',
      title: 'Where does the field belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Detail', 'Colour', 'Label', 'Tooltip'],
      items: [
      { text: 'product, so that a scatter plot has one dot for each product', bucket: 'Detail', why: 'It splits without colouring.' },
      { text: 'shop, so that four lines can be told apart', bucket: 'Colour', why: 'Few values, one hue each.' },
      { text: 'SUM(sales) in a chart with six bars', bucket: 'Label', why: 'Few marks, exact numbers.' },
      { text: 'SUM(returned), as an extra number on hover', bucket: 'Tooltip', why: 'Without changing the picture.' },
      { text: 'SUM(sales) in a table of 7 weekdays by 4 shops', bucket: 'Colour', why: 'A gradient, a heat map.' },
      { text: 'customer_id, one dot per customer', bucket: 'Detail', why: 'Never a label, never a colour.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a dimension on Detail do?', options: ['Nothing', 'It splits the marks without being visible itself', 'It adds a label', 'It filters'], answer: 1, explain: 'One more level of detail in the view.' },
    { q: 'The bar for Mill Lane suddenly consists of six pieces. Why?', options: ['The data is wrong', 'A dimension was dropped on the Marks card', 'A filter is missing', 'The axis is cut'], answer: 1, explain: 'It splits each bar by its values.' },
    { q: 'Where does an additional number go that shouldn\'t change the picture?', options: ['On Rows', 'On Colour', 'On Tooltip', 'On Columns'], answer: 2, explain: 'It appears on hover.' }
  ],
  project:
  {
    id: 'marks-card-p',
    title: 'Three pictures from one question',
    instructions: `<p>"How do the categories differ from shop to shop?" Describe three views in Tableau for this and decide on one.</p>`,
    kind: 'decision',
    prompts: [{ label: 'View 1: shelves and marks', placeholder: '...', rows: 4 }, { label: 'View 2', placeholder: '...', rows: 4 }, { label: 'View 3', placeholder: '...', rows: 4 }, { label: 'My choice, with a reason', placeholder: '...', rows: 4 }],
    checklist: ['Each view names all pills with their place', 'The number of marks is right each time', 'The choice names what one sees better'],
    model: `<p><b>1.</b> Columns <code>shop</code>, Rows <code>SUM(sales)</code>, Colour <code>category</code>: four stacked bars, 24 marks. The bottom category can be compared, the others only with difficulty.</p>
<p><b>2.</b> Rows <code>category</code>, Columns <code>shop</code>, Colour and Label <code>SUM(sales)</code>, squares: 24 cells. All numbers, and the strongest cells stand out.</p>
<p><b>3.</b> Rows <code>category</code>, Columns <code>shop</code> and <code>SUM(sales)</code>: four small bar charts side by side, 24 bars, all starting at zero.</p>
<p><b>Choice: 3.</b> In each shop one can compare the categories, and along a row the shops, because all bars begin at a common line. For the exact numbers I'd add the label.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
