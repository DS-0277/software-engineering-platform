window.LESSONS.push({
  id: 'comparing',
  title: 'Comparing things',
  summary: 'Bars, dots, order, and why bars start at zero.',
  sections: [
    {
      heading: 'The bar',
      html: `
<p>A bar says its value with its <b>length</b>. From this, three rules follow:</p>
<ol><li><b>It starts at zero.</b> If you cut off the lower part, the length no longer says anything. A bar twice as long must mean twice as much.</li><li><b>It lies down when the names are long.</b> Then nobody has to turn their head.</li><li><b>It is sorted</b>, largest first. Unless there is a natural order (Monday to Sunday, small to large).</li></ol>
<p>No shadow, no 3D, no pattern. Thin gaps, one colour.</p>
`
    },
    {
      heading: 'Dots, and two values per thing',
      html: `
<p>If all values are close together and far from zero (98.1%, 98.4%, 97.2%), a bar chart shows four equal towers. Take <b>dots</b>: they say their value by position, not by length. So their scale may start at 97%, if this is clearly written.</p>
<p>If you compare two values per thing, such as this year and last year:</p>
<ul><li>up to about 5 things: bars in pairs</li><li>more: two dots per row with a line in between. The length of the line is the change.</li><li>only the change matters: draw <b>only the change</b>, one bar per thing, to the left and right of zero.</li></ul>
`,
      tip: 'Many things? Show the top ten, and put the rest into one bar "27 others". Say how much it is.'
    }
  ],
  exercises: [
    {
      id: 'comparing-1',
      title: 'Two years side by side',
      instructions: `<p>How have the product groups changed from the first half of 2025 to that of 2026?</p>
<ol><li>Bars in pairs: one row per <code>category</code>, coloured by <code>year</code>, not stacked.</li><li>Add a title that names the group with the largest growth in percent. Read the numbers on the bars and work it out.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2025-01-01' && s.date.slice(5, 7) < '07'; }).map(function (s) { return { category: s.category, year: s.date.slice(0, 4), sales: s.sales }; }); }, chart: { type: 'column', x: 'year', y: 'sales', agg: 'sum', color: 'category', stack: true }, fields: { category: { t: 'cat', label: 'category' }, year: { t: 'cat', label: 'year' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'color', 'stack', 'label', 'title'], types: ['column', 'bar', 'line'],
      goals: [
      { t: 'Side by side per group', f: function (s, h) { return (/bar|column/.test(h.c.type) && h.c.x === 'category' && h.c.color === 'year' && !h.c.stack); } },
      { t: 'The title names the group with the largest growth', f: function (s, h) { return (/seed/i.test(h.title)); } }
    ],
      hint: 'Seeds & bulbs: from 8,418 to 10,163. Compare with the others: new / old − 1.',
      solution: `type bar
x category
color year
stack off
label on
title Seeds & bulbs grew the most: +21%`
    },
    {
      id: 'comparing-2',
      title: 'Start at zero?',
      instructions: `<p>The chart shows on-time deliveries per month: between 95% and 98%. Which scale?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A pie per month', why: 'Six pies are worse than six bars.' },
      { text: 'Bars from 0 to 100%', why: 'Correct, but one sees six equal bars.' },
      { text: 'Bars from 94% to 98%', why: 'The length would lie: 98% would look four times as long as 95%.' },
      { text: 'A line or dots from 94% to 100%, with the scale clearly written', why: 'Position doesn\'t need a zero. The change can be seen, and nobody is misled.' }
    ],
      answer: 3,
      explain: 'Bars need the zero, lines and dots don\'t. But they need a scale that can be read.'
    }
  ],
  quiz: [
    { q: 'Why must bars start at zero?', options: ['Because it looks better', 'Because they say their value with their length', 'Because the program wants it', 'They don\'t have to'], answer: 1, explain: 'If a part is cut off, the length lies.' },
    { q: 'In which order do bars for weekdays stand?', options: ['Largest first', 'By the alphabet', 'Monday to Sunday', 'By colour'], answer: 2, explain: 'A natural order beats the size.' },
    { q: '40 products in one chart. What helps?', options: ['40 colours', 'Smaller letters', 'The top ten, and the rest as one bar with its share', 'Two axes'], answer: 2, explain: 'And say what is in the rest.' }
  ],
  project:
  {
    id: 'comparing-p',
    title: 'The best sellers',
    instructions: `<p>Rosa wants to know: "Which ten products bring the most money, and are pots among them?"</p>
<ol><li>Lying bars per <code>product</code>, largest first, only the <b>top 10</b>.</li><li>Highlight the pots that are among them (<code>Glazed pot</code> or another one).</li><li>Title with the answer.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2026-01-01'; }); }, chart: { type: 'column', x: 'product', y: 'sales', agg: 'sum' }, fields: { product: { t: 'cat', label: 'product' }, category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'y', 'sort', 'top', 'hl', 'label', 'title'], types: ['column', 'bar', 'pie', 'treemap'],
    goals: [
    { t: 'Lying bars, largest first', f: function (s, h) { return (h.c.type === 'bar' && h.c.x === 'product' && h.c.sort === 'desc'); } },
    { t: 'Only the top ten', f: function (s, h) { return (h.c.top === 10); } },
    { t: 'A pot stands out, and the title mentions pots', f: function (s, h) { return (h.hl.some((x) => /pot/i.test(x)) && /pot/i.test(h.title)); } }
  ],
    solution: `type bar
sort desc
top 10
hl Glazed pot; Clay pot, small; Clay pot, large
title Three of our ten best sellers are pots`
  }
});
