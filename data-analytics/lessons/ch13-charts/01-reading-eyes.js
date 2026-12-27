window.LESSONS.push({
  id: 'reading-eyes',
  title: 'How eyes read a chart',
  summary: 'Position, length, angle and colour, from most to least exact.',
  sections: [
    {
      heading: 'A chart is a code',
      html: `
<p>A chart turns numbers into something visible: a length, a place, an angle, a shade. The reader's eyes have to turn it back into numbers. Some of these translations are easy, others nearly impossible.</p>
<p>In 1984 the statisticians William Cleveland and Robert McGill had people estimate values from different kinds of charts. The order they found still holds, from exact to rough:</p>
<ol><li><b>Position</b> on a common scale (dots, the ends of bars side by side)</li><li><b>Length</b> (parts of a stacked bar)</li><li><b>Angle</b> and slope (pie)</li><li><b>Area</b> (bubbles, treemap)</li><li><b>Shade</b> of a colour (heatmap, map)</li></ol>
`
    },
    {
      heading: 'What this means for you',
      html: `
<ul><li>Put the <b>most important comparison</b> on position or length.</li><li>Use area and shade for the overview: "where is much, where is little?" Not for exact values.</li><li>If the exact value matters, <b>write it on the chart</b>.</li></ul>
<p>Eyes also see some things at once, without searching: one red dot among grey ones, one long bar among short ones. This is called <b>preattentive</b>. Colour used this way is the strongest pointer you have. If everything is colourful, it points nowhere.</p>
`
    },
    {
      heading: 'Grouping by itself',
      html: `
<p>Things that are close together belong together. So do things in the same colour, or connected with a line. The brain does this without being asked. That is why:</p>
<ul><li>there is more space between groups of bars than within them</li><li>a label stands beside its line, not in a box far away</li><li>a line says "this continues". Don't connect shops with a line.</li></ul>
`,
      tip: 'Look at your chart for two seconds, then close your eyes. What do you still see? This is what your chart says.'
    }
  ],
  exercises: [
    {
      id: 'reading-eyes-1',
      title: 'From exact to rough',
      instructions: `<p>How well can people read off a value? Begin with the most exact.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Dots on a common scale', 'Pieces of a stacked bar that don\'t start at the same line', 'Slices of a pie', 'Circles of different sizes', 'Shades of one colour']
    },
    {
      id: 'reading-eyes-2',
      title: 'Eleven colours',
      instructions: `<p>A chart has eleven product groups in eleven colours. The message is about the pots. What do you change?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Choose brighter colours', why: 'Then eleven things shout at once.' },
      { text: 'All grey, only the pots in one strong colour', why: 'The eye finds it before the reader has started to read.' },
      { text: 'Make the legend larger', why: 'The search between legend and chart remains.' },
      { text: 'Leave it, so that everyone finds their group', why: 'Nobody finds anything.' }
    ],
      answer: 1,
      explain: 'Colour points. It can only point at one or two things at the same time.'
    }
  ],
  quiz: [
    { q: 'What do people read most exactly?', options: ['The angle of a slice', 'The size of a circle', 'The position on a common scale', 'The shade of a colour'], answer: 2, explain: 'That is why bars and dots are so useful.' },
    { q: 'What does a line between two points say?', options: ['They are equally large', 'They belong together, and one leads to the other', 'They are important', 'Nothing'], answer: 1, explain: 'So use lines for time, not for shops.' },
    { q: 'When is colour the strongest pointer?', options: ['When every bar has its own', 'When only one thing has a colour', 'When it is a bright one', 'When it fits the logo'], answer: 1, explain: 'One red dot among grey ones is found at once.' }
  ],
  project:
  {
    id: 'reading-eyes-p',
    title: 'Point at one thing',
    instructions: `<p>The chart shows the sales of all product groups in the first half of 2026. Omar only wants to say one thing: tools bring the least.</p>
<ol><li>Turn it into bars, largest first.</li><li>Highlight <code>Tools</code>.</li><li>Write the numbers on the bars.</li><li>A title that says it.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.sales().filter(function (s) { return s.date >= '2026-01-01'; }); }, chart: { type: 'pie', x: 'category', y: 'sales', agg: 'sum' }, fields: { category: { t: 'cat', label: 'category' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' }, shop: { t: 'cat', label: 'shop' } }, show: ['type', 'x', 'y', 'sort', 'hl', 'label', 'title'], types: ['pie', 'treemap', 'bar', 'line'],
    goals: [
    { t: 'Bars, largest first', f: function (s, h) { return (h.c.type === 'bar' && h.c.x === 'category' && h.c.y[0] === 'sales' && h.c.sort === 'desc'); } },
    { t: 'Tools stand out, everything else is grey', f: function (s, h) { return (h.hl.join() === 'Tools'); } },
    { t: 'The numbers are on the bars', f: function (s, h) { return (h.c.label === true); } },
    { t: 'The title names the tools', f: function (s, h) { return (/tool/i.test(h.title)); } }
  ],
    solution: `type bar
sort desc
hl Tools
label on
title Tools bring the least: under $8,000 in half a year`
  }
});
