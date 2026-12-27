window.LESSONS.push({
  id: 'shapes',
  title: 'Shapes',
  summary: 'Histograms, skew, two peaks and the width of the bars.',
  sections: [
    {
      heading: 'Look before you calculate',
      html: `
<p>Average, median and standard deviation are three numbers. A <b>histogram</b> shows the whole thing: how often does each value occur? It divides the values into ranges of equal width and draws a bar for each, as high as the number of values in it.</p>
<p>What you look for:</p>
<div class="tbl"><table><tr><th>Shape</th><th>Looks like</th><th>Typical</th></tr><tr><td><b>Symmetrical</b></td><td>a bell</td><td>body height, the weight of a filled bag</td></tr><tr><td><b>Skewed to the right</b></td><td>steep on the left, a long tail on the right</td><td>orders, incomes, waiting times</td></tr><tr><td><b>Two peaks</b></td><td>two hills</td><td>two groups were mixed</td></tr><tr><td><b>Flat</b></td><td>all about the same</td><td>ticket numbers, dates of birth</td></tr><tr><td><b>A cut</b></td><td>ends suddenly</td><td>a limit, such as "at most 10 pieces"</td></tr><tr><td><b>A spike</b></td><td>one single high bar</td><td>a standard value, "99", or 0 for "unknown"</td></tr></table></div>
`
    },
    {
      heading: 'The width of the bars',
      html: `
<p>The same data, two pictures: with 5 broad bars every shape disappears, with 100 narrow ones you only see noise. There is no right width. Try two or three, and choose the one in which the shape shows and stays stable.</p>
<p>A rule of thumb to start with: about as many bars as the square root of the number of values, but hardly ever more than 30.</p>
`
    },
    {
      heading: 'Two peaks: ask who is mixed here',
      html: `
<p>Two hills nearly always mean two groups. Delivery times with peaks at 2 and at 7 days: two parcel services. Sales per customer with peaks at $15 and $80: gardeners and people who buy a gift.</p>
<p>Then a common average is pointless. Separate the groups first, and describe each by itself.</p>
`,
      tip: 'Histogram bars touch each other, since the values run on without a gap. The bars of a bar chart have gaps, since "Mill Lane" and "Online" are separate things.'
    }
  ],
  exercises: [
    {
      id: 'shapes-1',
      title: 'Find the shape',
      instructions: `<p>All orders of the first half of 2026. Build a histogram of the <code>amount</code>, and choose the number of bars so that the shape can be seen: between 15 and 40. Give it a title that says what one sees, with the word "tail" or "most".</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.orderList('2026-01-01', '2026-06-30').map(function (o) { return { shop: o.shop, amount: o.amount, pieces: o.pieces }; }); }, chart: { type: 'column', x: 'shop', y: 'amount', agg: 'avg' }, show: ['type', 'x', 'y', 'agg', 'bins', 'title'], types: ['column', 'hist', 'box', 'line'],
      goals: [
      { t: 'A histogram of the amount', f: function (s, h) { return (h.c.type === 'hist' && h.c.x === 'amount'); } },
      { t: 'Between 15 and 40 bars', f: function (s, h) { return (h.c.type === 'hist' && h.c.bins >= 15 && h.c.bins <= 40); } },
      { t: 'The title says what one sees', f: function (s, h) { return (/tail|most/i.test(h.c.title || '')); } }
    ],
      ask: [
      { q: 'Which shape is it?', options: [['Symmetrical, like a bell', 'Compare the left side with the right.'], ['Skewed to the right: many small orders, a long tail of large ones', 'That is why the mean lies above the median.'], ['Two peaks', 'There is only one hill.']], answer: 1 }
    ],
      solution: `type hist
x amount
bins 30
title Most orders are under $30, with a long tail`
    },
    {
      id: 'shapes-2',
      title: 'What does the shape tell you?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Two groups are mixed', 'A standard value hides here', 'A limit cuts something off', 'Normal for this kind of data'],
      items: [
      { text: 'Peaks at 9 o\'clock and at 17 o\'clock in "visits per hour"', bucket: 'Two groups are mixed', why: 'Before work and after work.' },
      { text: 'Weights of parcels with hills at 1 kg and at 12 kg', bucket: 'Two groups are mixed', why: 'Seeds and bags of soil.' },
      { text: '400 customers born on 1 January 1900', bucket: 'A standard value hides here', why: 'The form wanted a date.' },
      { text: 'A spike at exactly 0 pieces', bucket: 'A standard value hides here', why: 'Probably "not counted".' },
      { text: 'No order has more than 10 pieces, and many have exactly 10', bucket: 'A limit cuts something off', why: 'The web shop doesn\'t allow more.' },
      { text: 'Many small orders and a long tail to the right', bucket: 'Normal for this kind of data', why: 'Money nearly always looks like this.' }
    ]
    }
  ],
  quiz: [
    { q: 'A histogram has two clear peaks. What do you do?', options: ['Calculate the average', 'Make the bars wider until there is one peak', 'Look for the two groups behind it and describe them separately', 'Delete one peak'], answer: 2, explain: 'Two peaks nearly always mean two groups.' },
    { q: '"Skewed to the right" means:', options: ['most values are large', 'the long tail lies on the side of the large values', 'the chart is turned', 'the median lies above the mean'], answer: 1, explain: 'And the tail pulls the mean above the median.' },
    { q: 'With 5 bars the data looks smooth, with 20 you see a spike at 0. Which picture is right?', options: ['The one with 5', 'Neither', 'Both are, but the one with 20 shows something that you have to look into', 'The one with fewer colours'], answer: 2, explain: 'Always try several widths.' }
  ],
  project:
  {
    id: 'shapes-p',
    title: 'Two kinds of customers',
    instructions: `<p>The table has the time at which 300 online orders came in (<code>hour</code>) and whether the customer has a subscription (<code>kind</code>).</p>
<ol><li>Make a histogram of <code>hour</code> with 24 bars.</li><li>Colour it by <code>kind</code>, so that you can see what the two hills are.</li><li>Write a title with your finding: when do the two groups order?</li></ol>`,
    kind: 'chart',
    data: function (FERN) { var r = FERN.rng(77), L = []; function g(m, s) { var a = 0; for (var i = 0; i < 6; i++) a += r(); return m + (a - 3) * s * 1.41; } for (var i = 0; i < 300; i++) { var sub = i % 5 < 2; L.push({ hour: Math.max(0, Math.min(23.9, Math.round(g(sub ? 7.5 : 20, sub ? 1.2 : 1.7) * 10) / 10)), kind: sub ? 'subscriber' : 'other', amount: Math.round((sub ? 15 : 28) * (0.6 + r()) * 100) / 100 }); } return L; }, chart: { type: 'column', x: 'kind', y: 'hour', agg: 'avg', title: 'Orders come in at 3 in the afternoon' }, show: ['type', 'x', 'y', 'agg', 'color', 'bins', 'title'], types: ['column', 'hist', 'box', 'scatter'],
    goals: [
    { t: 'A histogram of the hour with 24 bars', f: function (s, h) { return (h.c.type === 'hist' && h.c.x === 'hour' && h.c.bins === 24); } },
    { t: 'The two groups have their own colours', f: function (s, h) { return (h.c.color === 'kind'); } },
    { t: 'The title names both times or both groups', f: function (s, h) { return (/subscri/i.test(h.c.title || '') && /(morning|evening|other)/i.test(h.c.title || '')); } }
  ],
    ask: [
    { q: 'The old title said "3 in the afternoon". Where did this come from?', options: [['From a mistake in the time', 'The times are right.'], ['It is the average of two hills. Hardly anyone orders at this time', 'An average between two groups describes neither of them.'], ['From the subscribers', 'They order in the morning.']], answer: 1 }
  ],
    solution: `type hist
x hour
bins 24
color kind
title Subscribers order in the morning, all others in the evening`
  }
});
