window.LESSONS.push({
  id: 'one-column',
  title: 'One column at a time',
  summary: 'Counts, shapes and odd values.',
  sections: [
    {
      heading: 'Two kinds of columns, two pictures',
      html: `
<ul><li><b>Categories</b> (station, rider): count how often each value occurs, largest first. Bars.</li><li><b>Numbers</b> (minutes, temperature): the shape. A histogram.</li></ul>
<p>For dates: count per day or week. A line. Gaps and jumps show themselves.</p>
<p>That is all. With these three pictures, you go through every column of every file in the world.</p>
`
    },
    {
      heading: 'What to look out for',
      html: `
<p><b>Categories:</b> Are there more values than expected? Is one much larger than all the others? Are there rare ones that sound alike?</p>
<p><b>Numbers:</b> Where is most of it? Is there a spike at one value? Is there a tail? Do values end suddenly?</p>
<p><b>Dates:</b> Does it begin and end where it should? Are days missing? Is there a day on which everything is twice as high?</p>
<p>For each finding: is this <b>the world</b>, or is it <b>the recording</b>? People really do ride mostly at 8 o'clock. But rides of 0 minutes don't exist, they are a trace of the machine.</p>
`,
      tip: 'Look at every column, even the boring ones. The mistake is never in the column that you looked at.'
    }
  ],
  exercises: [
    {
      id: 'one-column-1',
      title: 'Who rides when?',
      instructions: `<p>Count the rides per <code>hour</code>, with a colour for <code>rider</code>. Then give the chart a title that names both groups.</p>`,
      kind: 'chart',
      data: function () { return CASES.bikes(); }, chart: { type: 'bar', x: 'station', agg: 'count' }, show: ['type', 'x', 'y', 'agg', 'color', 'stack', 'title'], types: ['column', 'bar', 'line', 'hist'],
      goals: [
      { t: 'Rides per hour', f: function (s, h) { return (h.c.x === 'hour' && (h.c.agg === 'count' || h.c.type === 'hist')); } },
      { t: 'The two kinds of riders have their own colour', f: function (s, h) { return (h.c.color === 'rider'); } },
      { t: 'The title names members and guests', f: function (s, h) { return (/member/i.test(h.c.title || '') && /guest/i.test(h.c.title || '')); } }
    ],
      ask: [
      { q: 'What do the two shapes say?', options: [['Both ride at the same times', 'Compare the peaks.'], ['Members ride to work and back, guests in the early afternoon', 'Two peaks and one hill: two kinds of use.'], ['Guests ride more often', 'Count: there are more rides by members.']], answer: 1 }
    ],
      solution: `type line
x hour
agg count
color rider
title Members ride to work, guests in the afternoon`
    },
    {
      id: 'one-column-2',
      title: 'The world or the recording?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The world', 'The recording'],
      items: [
      { text: 'More rides on warm days', bucket: 'The world', why: 'People like to ride when it is warm.' },
      { text: 'Hardly any rides at 5 in the morning', bucket: 'The world', why: 'Most people are asleep.' },
      { text: '44 rides of exactly 0 minutes', bucket: 'The recording', why: 'Nobody rides for 0 minutes.' },
      { text: 'On 12 May every ride is there twice', bucket: 'The recording', why: 'Loaded twice.' },
      { text: 'Every ride before 1 April has "unknown" as the rider', bucket: 'The recording', why: 'The field was introduced later.' },
      { text: 'Few rides on the day of the marathon', bucket: 'The world', why: 'The streets were closed. Ask, and write it down.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which picture do you take for a column with categories?', options: ['A histogram', 'Bars with the number per value, largest first', 'A line', 'A scatter plot'], answer: 1, explain: 'Categories have no order of their own.' },
    { q: 'In a column with ages there is a spike at 99. What is this?', options: ['Many old people', 'Probably a stand-in for "unknown"', 'A rounding error', 'The maximum'], answer: 1, explain: 'The form wanted a number.' },
    { q: 'Why do you ask "the world or the recording"?', options: ['It is more polite', 'A real finding goes into the report, a mistake of the recording is repaired or left out', 'Because the boss asks', 'To avoid work'], answer: 1, explain: 'Whoever mixes them up reports a broken dock as a trend.' }
  ],
  project:
  {
    id: 'one-column-p',
    title: 'The library: one column after the other',
    instructions: `<p>A new file: 1,288 loans of a town library. Go through the columns and find the strange one.</p>
<ol><li>Look at <code>days</code>, the length of the loans, as a histogram with at least 20 bars.</li><li>Something sticks out. Find out which <code>branch</code> it is with the filter.</li><li>Write the finding as a title, with the name of the branch and the number of days.</li></ol>`,
    kind: 'chart',
    data: function () { return CASES.library(); }, chart: { type: 'column', x: 'genre', agg: 'count' }, show: ['type', 'x', 'y', 'agg', 'color', 'bins', 'filter', 'title'], types: ['column', 'bar', 'hist', 'line'], filterBy: ['branch', 'reader'],
    goals: [
    { t: 'A histogram of the days with at least 20 bars', f: function (s, h) { return (h.c.type === 'hist' && h.c.x === 'days' && h.c.bins >= 20); } },
    { t: 'Only this branch is shown', f: function (s, h) { return (h.f.branch && h.f.branch.join() === 'Hillside'); } },
    { t: 'The title names the branch and the number of days', f: function (s, h) { return (/hillside/i.test(h.c.title || '') && /21/.test(h.c.title || '')); } }
  ],
    ask: [
    { q: 'What would you ask the library?', options: [['Whether the other branches are lazy', 'Their numbers look natural.'], ['Why people in Hillside are so punctual', 'All of them exactly 21 days?'], ['Whether Hillside has stopped recording returns: 21 days looks like a default value', 'That is the end of the normal loan period. The system probably fills it in by itself.']], answer: 2 }
  ],
    solution: `type hist
x days
bins 27
filter branch in Hillside
title Hillside: a spike at exactly 21 days`
  }
});
