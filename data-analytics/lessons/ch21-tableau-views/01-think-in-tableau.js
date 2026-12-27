window.LESSONS.push({
  id: 'think-in-tableau',
  title: 'Thinking in Tableau',
  summary: 'Dimensions and measures, blue and green, how shelves become a picture.',
  sections: [
    {
      heading: 'Another way of thinking',
      html: `
<p>In Power BI you first choose a <b>kind of chart</b> and then fill it. In Tableau it is the other way round: you place <b>fields</b> on shelves, and the picture follows from that. Nobody asks "which chart?", but "what goes across, what goes down, what gets a colour?".</p>
<p>The shelves:</p>
<ul><li><b>Columns</b>: what runs from left to right</li><li><b>Rows</b>: what runs from top to bottom</li><li><b>Marks</b>: what the single marks look like (colour, size, label, detail)</li><li><b>Filters</b>: what stays outside</li></ul>
<p>Each field on a shelf is called a <b>pill</b>, because of its shape.</p>
`
    },
    {
      heading: 'Dimensions and measures',
      html: `
<ul><li>A <b>dimension</b> divides: shop, category, date. "For <b>each</b> shop ..."</li><li>A <b>measure</b> is calculated: sales, quantity. "... the <b>sum</b> of the sales."</li></ul>
<p>Tableau immediately puts a function around a measure: <code>SUM(sales)</code>. The dimensions in the view decide <b>how many marks</b> there are. With <code>shop</code> there are four sums, with <code>shop</code> and <code>category</code> 24.</p>
`
    },
    {
      heading: 'Blue and green',
      html: `
<p>This is the idea that nobody explains, and that explains everything:</p>
<ul><li><b>Blue = discrete</b>: separate values. On a shelf, a blue pill makes <b>headers</b>, one after the other: Harbour Street, Mill Lane, Online.</li><li><b>Green = continuous</b>: a scale without gaps. A green pill makes an <b>axis</b>.</li></ul>
<p>Usually, dimensions are blue and measures green. But not always! A date can be both: blue gives twelve headers, green gives a time axis. This is why Lesson 21.5 is only about dates.</p>
<div class="home-box"><b>In the real Tableau</b><p>Tableau Desktop <b>Public Edition</b> is free, runs on Mac and Windows, and can save workbooks on your own computer. It is meant for learning and private projects, not for commercial work: for this, there is Tableau Desktop as part of a paid Creator licence. Everything on tableau.com's <b>Public</b> site can be seen by everybody, so only publish data there that may be public.</p><p>What is called "Colour" here is called "Color" there. The shelves, pills and formulas have the same names.</p></div>
`,
      tip: 'Say each view as a sentence: "For each [blue pills], show me [green pills]." If the sentence is right, the view is right.'
    }
  ],
  exercises: [
    {
      id: 'think-in-tableau-1',
      title: 'Read the shelves',
      instructions: `<p>Build three views and say the sentence for each one.</p>
<ol><li>On <code>Sheet 1</code>: for each <b>category</b>, the sum of <code>sales</code>, as <b>horizontal</b> bars. (Category on Rows, sales on Columns)</li><li>A new sheet <b>Upright</b>: the same, but as upright bars. (Try the button <b>Swap</b>)</li><li>A new sheet <b>Both</b>: <code>SUM(sales)</code> across, <code>SUM(cost)</code> down, and one mark for each <b>product</b>. (Product goes to Detail)</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'quantity', 'unit_price', 'sales', 'cost'], sheets: [{ name: 'Sheet 1' }],
      goals: [
      { t: 'Horizontal bars by category', f: function (s, h) { return (h.only('rows', ['category'], 'Sheet 1') && h.only('cols', ['SUM(sales)'], 'Sheet 1')); } },
      { t: 'The same upright', f: function (s, h) { return (h.only('cols', ['category'], 'Upright') && h.only('rows', ['SUM(sales)'], 'Upright')); } },
      { t: '37 marks between two axes', f: function (s, h) { return (h.only('cols', ['SUM(sales)'], 'Both') && h.only('rows', ['SUM(cost)'], 'Both') && h.marks('Both') === 37); } }
    ],
      ask: [
      { q: 'Before you put product on Detail, how many marks did the sheet "Both" have?', options: [['None', 'There was one, at the top right.'], ['One: all sales and all costs together', 'Without a dimension, there is only one group: everything.'], ['31,210, one per row', 'Tableau adds up the measures. The rows are only shown singly if you switch off "Aggregate measures".']], answer: 1 }
    ],
      hint: 'Click a field in the list, then the shelf (or drag it). With a new sheet, you find the name by clicking its tab twice.',
      solution: `rows category
cols SUM(sales)
sheet Upright
cols category
rows SUM(sales)
sheet Both
cols SUM(sales)
rows SUM(cost)
detail product`
    },
    {
      id: 'think-in-tableau-2',
      title: 'Blue or green?',
      instructions: `<p>In which colour do you put the pill into the view for this purpose?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Blue', 'Green'],
      items: [
      { text: 'One bar for each shop', bucket: 'Blue', why: 'Separate headers.' },
      { text: 'The length of the bars', bucket: 'Green', why: 'An axis.' },
      { text: 'Twelve columns, January to December, one beside the other', bucket: 'Blue', why: 'The part of the date, as separate headers.' },
      { text: 'A line over 30 months without a gap', bucket: 'Green', why: 'A continuous time axis.' },
      { text: 'The number of people per household, 1, 2, 3, 4, one bar each', bucket: 'Blue', why: 'A number, but here it divides.' },
      { text: 'The position of a dot by its price', bucket: 'Green', why: 'A scale.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a green pill make on Rows?', options: ['Headers', 'An axis', 'A filter', 'A colour'], answer: 1, explain: 'Continuous means: a scale without gaps.' },
    { q: 'What decides how many marks a view has?', options: ['The dimensions in the view', 'The measures', 'The size of the screen', 'The number of rows in the file'], answer: 0, explain: 'Every combination of their values is one mark.' },
    { q: 'How do you begin in Tableau?', options: ['With the choice of a chart', 'With the fields: what goes across, what goes down?', 'With the colours', 'With a measure in DAX'], answer: 1, explain: 'The picture follows from the shelves.' }
  ],
  project:
  {
    id: 'think-in-tableau-p',
    title: 'From sentence to shelves',
    instructions: `<p>Translate four questions of Fern & Field into shelves, without a computer. Example: "For each shop the sales, as bars" becomes: Rows <code>shop</code>, Columns <code>SUM(sales)</code>.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which category sells best in which shop? (a table with numbers)', placeholder: '...', rows: 4 }, { label: 'How did sales develop over 30 months, one line per shop?', placeholder: '...', rows: 4 }, { label: 'Are expensive products sold less often?', placeholder: '...', rows: 4 }, { label: 'Your own question', placeholder: '...', rows: 4 }],
    checklist: ['Each answer names the shelf for each field', 'Each pill is said to be blue or green', 'It is said how many marks there will be'],
    model: `<p><b>1.</b> Rows <code>category</code> (blue), Columns <code>shop</code> (blue), Label <code>SUM(sales)</code>. 6 × 4 = 24 marks, all of them numbers.</p>
<p><b>2.</b> Columns <code>MONTH(date)</code> as a point in time (green), Rows <code>SUM(sales)</code> (green), Colour <code>shop</code>. Four lines with 30 points each.</p>
<p><b>3.</b> Columns <code>AVG(unit_price)</code> (green), Rows <code>SUM(quantity)</code> (green), Detail <code>product</code>. 37 dots.</p>
<p><b>4.</b> "On which weekday do the shops sell most?" Rows <code>WEEKDAY(date)</code> (blue), Columns <code>shop</code> (blue), Colour <code>SUM(sales)</code>, marks as squares. 27 marks, because Station Road is closed on Mondays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
