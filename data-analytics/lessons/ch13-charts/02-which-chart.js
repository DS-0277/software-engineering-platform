window.LESSONS.push({
  id: 'which-chart',
  title: 'Which chart?',
  summary: 'Starting from the question, not the menu.',
  sections: [
    {
      heading: 'First the sentence',
      html: `
<p>Don't ask: "Which chart do I take for this table?" Ask: "What sentence should the reader be able to say afterwards?" The words in this sentence choose the chart:</p>
<div class="tbl"><table><tr><th>Words in the sentence</th><th>You compare</th><th>Chart</th></tr><tr><td>more than, the most, ranking</td><td>things</td><td>bars</td></tr><tr><td>rises, since, every spring</td><td>time</td><td>line</td></tr><tr><td>usually, spread, exceptions</td><td>a distribution</td><td>histogram, box plot</td></tr><tr><td>the more ... the more</td><td>a relationship</td><td>scatter plot</td></tr><tr><td>share, consists of</td><td>parts</td><td>stacked bar, sometimes a pie</td></tr><tr><td>from ... to ..., because of</td><td>steps</td><td>waterfall, funnel</td></tr><tr><td>where</td><td>places</td><td>map</td></tr></table></div>
`
    },
    {
      heading: 'Sometimes no chart',
      html: `
<ul><li><b>One number</b>: write it down, large, with something to compare it with.</li><li><b>Two numbers</b>: a sentence. "Online $32,201, a year ago $20,387."</li><li><b>Exact values to look up</b>: a table.</li><li><b>It doesn't matter</b>: leave it out.</li></ul>
<p>Everyday charts are enough: bars, lines, scatter plots, histograms. If you need an unusual one, the first minute of attention goes into understanding it. This may be worth it, but rarely.</p>
`,
      tip: 'Draw the chart with a pencil first. If you can\'t draw it, you don\'t know what it should show yet.'
    }
  ],
  exercises: [
    {
      id: 'which-chart-1',
      title: 'Which chart?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bars', 'Line', 'Histogram', 'Scatter plot', 'Waterfall', 'Just a number'],
      items: [
      { text: 'Which of our 12 suppliers delivers late the most often?', bucket: 'Bars', why: 'A ranking of things.' },
      { text: 'How has the number of subscribers developed since 2024?', bucket: 'Line', why: 'Time.' },
      { text: 'How long do customers usually wait, and how long at worst?', bucket: 'Histogram', why: 'A distribution.' },
      { text: 'Do shops with more space sell more?', bucket: 'Scatter plot', why: 'Two numbers per shop.' },
      { text: 'How do we get from last year\'s sales to this year\'s?', bucket: 'Waterfall', why: 'Steps from one total to the next.' },
      { text: 'How many orders did we have yesterday?', bucket: 'Just a number', why: 'Write it down, with the usual value beside it.' }
    ]
    },
    {
      id: 'which-chart-2',
      title: 'Many lines in one sentence',
      instructions: `<p>"In summer, Online sells the most, but in the shops Saturday is the strongest day." How many charts?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Two: a line for the months, and bars for the weekdays', why: 'Two sentences, two charts.' },
      { text: 'None, a table is enough', why: 'One could do it, but both statements are about a pattern.' },
      { text: 'One in 3D', why: 'Never.' },
      { text: 'One with everything in it', why: 'Months, weekdays and shops in one picture: nobody finds the sentence again.' }
    ],
      answer: 0,
      explain: 'One chart, one sentence. "But" and "and" are good places to cut.'
    }
  ],
  quiz: [
    { q: 'What do you begin with when choosing a chart?', options: ['With the list of chart types', 'With the sentence the reader should be able to say', 'With the colours', 'With the number of rows'], answer: 1, explain: 'The verbs in the sentence choose the chart.' },
    { q: '"Yesterday we had 24 orders, usually it is 22." What is the best form?', options: ['A pie', 'A column chart with two bars', 'The number, written large, with the comparison below it', 'A gauge'], answer: 2, explain: 'Two numbers don\'t need a picture.' },
    { q: '"The more often it is watered, the more the leaves turn yellow." Which chart?', options: ['Bars', 'Pie', 'Scatter plot', 'Waterfall'], answer: 2, explain: 'Two measured values per plant.' }
  ],
  project:
  {
    id: 'which-chart-p',
    title: 'Three sentences, one after the other',
    instructions: `<p>The same data, three questions. Choose the settings so that the chart answers the <b>last</b> one, and look at the first two on the way:</p>
<ol><li>"Which shop sells the most?" (bars per <code>shop</code>)</li><li>"How have sales developed?" (line by <code>date</code>, one point per month)</li><li>"How has <b>Online</b> developed compared with the others?" This is what you hand in: a line for each shop per month, Online highlighted, with a title.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.sales(); }, chart: { type: 'pie', x: 'category', y: 'sales', agg: 'sum' }, fields: { shop: { t: 'cat', label: 'shop' }, date: { t: 'date', label: 'date' }, category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'unit', 'y', 'color', 'sort', 'hl', 'title'], types: ['pie', 'bar', 'column', 'line', 'scatter'],
    goals: [
    { t: 'First: bars per shop', f: function (s, h) { return (h.c.type === 'bar' && h.c.x === 'shop' && h.c.y[0] === 'sales'); } },
    { t: 'Then: a line per month', f: function (s, h) { return (h.c.type === 'line' && h.c.x === 'date' && h.c.unit === 'month' && h.c.y[0] === 'sales'); } },
    { t: 'At the end: one line per shop, Online highlighted, with a title about Online', f: function (s, h) { return (h.c.type === 'line' && h.c.unit === 'month' && h.c.color === 'shop' && h.hl.join() === 'Online' && /online/i.test(h.title)); } }
  ],
    solution: `type bar
x shop
type line
x date
unit month
color shop
hl Online
title Online is catching up with the largest shop`
  }
});
