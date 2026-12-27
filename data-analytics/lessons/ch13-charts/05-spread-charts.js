window.LESSONS.push({
  id: 'spread-charts',
  title: 'Spread and relationship',
  summary: 'Histograms, box plots, scatter plots, heatmaps.',
  sections: [
    {
      heading: 'Show all, not only the middle',
      html: `
<p>A bar with the average hides everything else. If the question is "how does it usually look, and how badly can it go?", you need the spread:</p>
<div class="tbl"><table><tr><th>Chart</th><th>Good for</th><th>Watch out for</th></tr><tr><td>Histogram</td><td>the shape of one number</td><td>number of bars</td></tr><tr><td>Box plot</td><td>many groups side by side</td><td>hides two peaks</td></tr><tr><td>Scatter plot</td><td>two numbers per thing</td><td>thousands of points cover each other</td></tr><tr><td>Heatmap</td><td>two categories, or weekday and hour</td><td>shades are read roughly</td></tr></table></div>
`
    },
    {
      heading: 'When points cover each other',
      html: `
<p>With 4,000 orders, many points lie on top of each other. The dark lump may be 50 or 500. What helps:</p>
<ul><li>smaller, half-transparent points</li><li>a sample: 500 random ones show the same shape</li><li>count them in fields: a heatmap</li><li>draw only the middle and the band around it</li></ul>
<p>And in heatmaps: use <b>one</b> colour from light to dark for amounts. Two colours with a light middle only if there is a real middle, such as "below target, above target".</p>
`,
      tip: 'Write the number of cases below each box plot. A box made of 6 values looks as serious as one made of 6,000.'
    }
  ],
  exercises: [
    {
      id: 'spread-charts-1',
      title: 'When is the shop full?',
      instructions: `<p>Orders per weekday and month. Where are the dark fields?</p>
<ol><li>A heatmap: <code>month</code> across, <code>weekday</code> upwards (the field under <i>Colour</i> makes the rows), counted.</li><li>Then only the shop <code>Station Road</code>.</li></ol>`,
      kind: 'chart',
      data: function (FERN) { var W = ['7 Sun', '1 Mon', '2 Tue', '3 Wed', '4 Thu', '5 Fri', '6 Sat']; return FERN.orderList('2026-01-01', '2026-06-30').map(function (o) { return { shop: o.shop, weekday: W[new Date(o.date + 'T00:00:00Z').getUTCDay()], month: o.date.slice(0, 7), orders: 1 }; }).sort(function (a, b) { return a.weekday < b.weekday ? -1 : a.weekday > b.weekday ? 1 : 0; }); }, chart: { type: 'column', x: 'weekday', y: 'orders', agg: 'sum' }, fields: { shop: { t: 'cat', label: 'shop' }, weekday: { t: 'cat', label: 'weekday' }, month: { t: 'cat', label: 'month' }, orders: { t: 'num', label: 'orders' } }, show: ['type', 'x', 'y', 'color', 'filter'], filterBy: ['shop'], types: ['column', 'heat', 'line'],
      goals: [
      { t: 'A heatmap of month and weekday', f: function (s, h) { return (h.c.type === 'heat' && [h.c.x, h.c.color].sort().join() === 'month,weekday'); } },
      { t: 'Only Station Road', f: function (s, h) { return (h.c.type === 'heat' && h.f.shop && h.f.shop.join() === 'Station Road'); } }
    ],
      ask: [
      { q: 'Which row is missing at Station Road, and why?', options: [['None', 'Count the rows.'], ['Sunday, because nobody comes', 'There are orders on Sundays.'], ['Monday: the shop is closed', 'A heatmap shows such holes at once, if one looks for missing rows as well.']], answer: 2 }
    ],
      solution: `type heat
x month
color weekday
filter shop in Station Road`
    },
    {
      id: 'spread-charts-2',
      title: 'The average waiting time',
      instructions: `<p>"On average, customers wait 4 minutes." In truth 90% wait 1 minute, and 10% half an hour. Which chart helps the boss?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A histogram of the waiting times', why: 'Two hills: one at 1 minute and one at 30.' },
      { text: 'A pie: waited, not waited', why: 'Everybody waited, but differently.' },
      { text: 'A line of the average per hour', why: 'Useful as a second one: when do the long waits occur?' },
      { text: 'A bar with the average per day', why: 'It hides exactly the problem.' }
    ],
      answer: 0,
      explain: 'If two groups are hidden in the data, only a picture of the distribution shows them.'
    }
  ],
  quiz: [
    { q: 'Which chart compares the spread of ten groups in little space?', options: ['Ten histograms on top of each other', 'Box plots', 'A pie', 'Bars with averages'], answer: 1, explain: 'Middle, half of the values and strangers, one box per group.' },
    { q: '20,000 points in a scatter plot are one dark cloud. What helps?', options: ['Larger points', 'Transparent points, a sample, or a heatmap', 'More colours', 'A 3D effect'], answer: 1, explain: 'The density must become visible.' },
    { q: 'Which colours for a heatmap with the number of orders?', options: ['Rainbow', 'Red and green', 'One colour from light to dark', 'A different one per row'], answer: 2, explain: 'More is darker. Nobody needs a legend for that.' }
  ],
  project:
  {
    id: 'spread-charts-p',
    title: 'How long does delivery take?',
    instructions: `<p>Omar says: "Our parcels take 2 days." Check it, and show how it really is.</p>
<ol><li>A histogram of <code>days</code> with one bar per day (12 bars).</li><li>A title with the usual <b>and</b> the bad case. The median is 2 days, and one parcel in ten takes 5 days or more.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { return FERN.orderList('2026-01-01', '2026-06-30').filter(function (o) { return o.shop === 'Online' && o.delivered; }).map(function (o) { return { days: Math.round((Date.parse(o.delivered) - Date.parse(o.date)) / 864e5), town: o.town }; }); }, chart: { type: 'column', x: 'town', y: 'days', agg: 'avg' }, fields: { town: { t: 'cat', label: 'town' }, days: { t: 'num', label: 'days' } }, show: ['type', 'x', 'y', 'agg', 'bins', 'title'], types: ['column', 'hist', 'box', 'line'],
    goals: [
    { t: 'A histogram of the days with 11 to 13 bars', f: function (s, h) { return (h.c.type === 'hist' && (h.c.y && h.c.y[0] === 'days' || h.c.x === 'days') && h.c.bins >= 11 && h.c.bins <= 13); } },
    { t: 'The title has the usual and the bad case', f: function (s, h) { return (/2/.test(h.title) && /(5|ten|10)/.test(h.title)); } }
  ],
    solution: `type hist
bins 12
title Most parcels take 2 days, but one in ten takes 5 or more`
  }
});
