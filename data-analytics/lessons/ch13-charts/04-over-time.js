window.LESSONS.push({
  id: 'over-time',
  title: 'Change over time',
  summary: 'Lines, too many lines, gaps, two scales.',
  sections: [
    {
      heading: 'The line',
      html: `
<p>Time runs from left to right, one point per day, week or month, connected. The eye follows the slope. A line doesn't need a zero, but it needs an honest frame.</p>
<p><b>The right step.</b> Per day you see weekends, per month the season, per year the growth. If the line looks like a saw, choose a larger step, or draw a moving average over the thin raw line.</p>
<p><b>The last point.</b> If the month isn't over yet, the line falls off a cliff. Leave out the unfinished month, or draw it dashed.</p>
`
    },
    {
      heading: 'Too many lines',
      html: `
<p>From five lines on, it becomes spaghetti. Three ways out:</p>
<ul><li><b>Grey</b>: all grey, only one in colour. "This is us, these are the others."</li><li><b>Small multiples</b>: a small chart for each, all with the same scale.</li><li><b>Fewer</b>: the two that the sentence is about.</li></ul>
<p>Write the names <b>at the end of the lines</b> instead of in a legend.</p>
`
    },
    {
      heading: 'Two scales',
      html: `
<p>Sales on the left in dollars, visitors on the right in numbers. By choosing the scales, you can make the two lines cross wherever you like, or run in parallel. The reader sees a connection that you have drawn yourself.</p>
<p>Better: two charts, one above the other, with the same time axis. Or both as an index (start = 100).</p>
<p><b>Gaps:</b> if a week is missing, leave a gap. A line across it claims to know something. And never draw a missing value as zero.</p>
`,
      tip: 'Mark events directly in the chart: a thin line and two words, "roadworks begin". It saves a paragraph.'
    }
  ],
  exercises: [
    {
      id: 'over-time-1',
      title: 'Out of the spaghetti',
      instructions: `<p>Six product groups, thirty months, six colours. Milo's question: "When are garden plants in season?"</p>
<ol><li>Highlight <code>Garden plants</code>, so that the others turn grey.</li><li>A title with the months in which it peaks. Look at it closely: hover over the line.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales(); }, chart: { type: 'line', x: 'date', y: 'sales', agg: 'sum', unit: 'month', color: 'category' }, fields: { date: { t: 'date', label: 'date' }, category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'unit', 'hl', 'title'], types: ['line', 'area'],
      goals: [
      { t: 'Garden plants stand out', f: function (s, h) { return (h.c.type === 'line' && h.hl.join() === 'Garden plants'); } },
      { t: 'The title names the peak in spring', f: function (s, h) { return (/(may|april|spring)/i.test(h.title) && /garden/i.test(h.title)); } }
    ],
      solution: `hl Garden plants
title Garden plants: the season is April to June, with the peak in May`
    },
    {
      id: 'over-time-2',
      title: 'The dramatic crossing',
      instructions: `<p>Ida shows a chart with two scales: newsletters sent (left, 0 to 8) and sales (right, 10,000 to 24,000). "See how they rise together!" What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Start both at zero', why: 'Slightly better. How steep each line is remains arbitrary.' },
      { text: 'A third axis', why: 'No.' },
      { text: 'Give both axes a colour', why: 'Then one knows which axis belongs to which line, but the picture still depends on the scales.' },
      { text: 'Two charts below each other with the same months, or a scatter plot of newsletters and sales', why: 'Then the connection can be judged without the trick of the axes.' }
    ],
      answer: 3,
      explain: 'With two free scales, one can make any two lines look related.'
    }
  ],
  quiz: [
    { q: 'The current month is only half over. What do you do with its point?', options: ['Double it', 'Leave it out, or mark it clearly as unfinished', 'Draw it as it is', 'Set it to zero'], answer: 1, explain: 'Otherwise everyone asks why sales have collapsed.' },
    { q: 'Why are two different scales in one chart dangerous?', options: ['They cost space', 'Their choice decides whether the lines seem related', 'They can\'t be printed', 'They aren\'t'], answer: 1, explain: 'Move one axis, and the "connection" is gone.' },
    { q: 'Twelve lines, one of them matters. What do you do?', options: ['Twelve colours and a legend', 'Eleven grey, one in colour, with the name at the end of the line', 'A pie', 'Thicker lines'], answer: 1, explain: 'The grey ones show what is usual.' }
  ],
  project:
  {
    id: 'over-time-p',
    title: 'Tell the story of Station Road',
    instructions: `<p>Show Milo in one chart what happened to his shop.</p>
<ol><li>A line of the sales per month, only for <code>Station Road</code> (filter).</li><li>A title with the reason and the months: roadworks from March to May 2026.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2025-01-01'; }); }, chart: { type: 'column', x: 'shop', y: 'sales', agg: 'sum' }, fields: { date: { t: 'date', label: 'date' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'unit', 'color', 'filter', 'title'], filterBy: ['shop'], types: ['column', 'line', 'area', 'bar'],
    goals: [
    { t: 'A line per month', f: function (s, h) { return (h.c.type === 'line' && h.c.x === 'date' && h.c.unit === 'month'); } },
    { t: 'Only Station Road', f: function (s, h) { return (h.f.shop && h.f.shop.join() === 'Station Road'); } },
    { t: 'The title names the roadworks and the time', f: function (s, h) { return (/road ?works/i.test(h.title) && /(march|may|spring)/i.test(h.title)); } }
  ],
    ask: [
    { q: 'Why is it important that the chart begins in January 2025, and not in January 2026?', options: [['Only then can one see how spring looks without roadworks', 'Last year\'s spring is the comparison.'], ['Because the year 2025 was better', 'One doesn\'t choose the start by what looks good.'], ['So that there are more points', 'That alone isn\'t the reason.']], answer: 0 }
  ],
    solution: `type line
x date
unit month
filter shop in Station Road
title Roadworks from March to May 2026 took the spring season from Station Road`
  }
});
