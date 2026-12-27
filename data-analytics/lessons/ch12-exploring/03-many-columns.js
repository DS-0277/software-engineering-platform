window.LESSONS.push({
  id: 'many-columns',
  title: 'Two or more together',
  summary: 'Cross tables, small multiples and heatmaps.',
  sections: [
    {
      heading: 'Pairs of columns',
      html: `
<p>The interesting things lie between the columns. Which picture depends on the two kinds:</p>
<div class="tbl"><table><tr><th>Column 1</th><th>Column 2</th><th>Picture</th></tr><tr><td>category</td><td>number</td><td>box plots, or bars with the average</td></tr><tr><td>number</td><td>number</td><td>scatter plot</td></tr><tr><td>category</td><td>category</td><td>heatmap, or a cross table with shares</td></tr><tr><td>time</td><td>number</td><td>line</td></tr><tr><td>time</td><td>category</td><td>several lines, or small multiples</td></tr></table></div>
<p>And a third column goes in as a <b>colour</b> or as several small charts side by side (<b>small multiples</b>). More than that nobody can read.</p>
`
    },
    {
      heading: 'Shares, not counts',
      html: `
<p>In a cross table of station and rider, "Station: 339 members, 65 guests" and "Park: 47 and 163" are hard to compare, since the sizes differ. Turn each row into 100%: 84% members at Station, 22% at Park. Now it can be seen: the station belongs to the commuters, the park to the guests.</p>
<p>Ask each time: 100% of <b>what</b>? "84% of the rides at Station are by members" and "36% of the members' rides start at Station" are two different sentences from the same table.</p>
`
    },
    {
      heading: 'How not to drown',
      html: `
<p>With 8 columns there are 28 pairs. You don't look at all of them. Begin with:</p>
<ol><li>the most important number (minutes, sales) against each other column</li><li>everything against time</li><li>the pairs for which you had a guess</li></ol>
<p>And after each picture, write <b>one</b> sentence. If you can't think of one, the picture wasn't important.</p>
`,
      tip: 'Three rows of small charts with the same axis tell you more than one chart with twelve colours.'
    }
  ],
  exercises: [
    {
      id: 'many-columns-1',
      title: 'The cross table with shares',
      instructions: `<p>Rides per station and rider, counted. Turn it into a table that one can read.</p>
<ol><li><code>D2:D6</code>: rides per station. <code>B7:D7</code>: the totals.</li><li><code>F2:F6</code>: the share of <b>members among the rides of this station</b>.</li><li><code>G2:G6</code>: the share of <b>all rides by members</b> that start at this station.</li><li><code>I2</code>: at which station is the share of members the highest?</li></ol>`,
      kind: 'sheet',
      sheet: `!data cross
!cell D1 All
!cell F1 Members here
!cell G1 Of all members
!cell I1 Answer
!cell A7 Total
!format F2:G6 0%
!format B2:D7 #,##0
!width F 120
!width G 130
!input D2:D7
!input B7:C7
!input F2:G6
!input I2`,
      data: { cross: function () { var H = {}; CASES.bikes().forEach(function (r) { var o = H[r.station] = H[r.station] || { Station: r.station, Members: 0, Guests: 0 }; o[r.rider === 'member' ? 'Members' : 'Guests']++; }); return Object.keys(H).sort().map(function (k) { return H[k]; }); } },
      goals: [
      { t: 'The totals', f: function (s, h) { return (h.is('D2', '=B2+C2') && h.is('D6', '=B6+C6') && h.is('B7', '=SUM(B2:B6)') && h.is('C7', '=SUM(C2:C6)') && h.is('D7', '=SUM(B2:C6)')); } },
      { t: 'Members among the rides of each station', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('F' + r, '=B' + r + '/(B' + r + '+C' + r + ')'))); } },
      { t: 'Where the members start', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('G' + r, '=B' + r + '/SUM(B2:B6)')) && Math.abs(h.vals('G2:G6').reduce((a, b) => a + b, 0) - 1) < 1e-9); } },
      { t: 'The station of the commuters', f: function (s, h) { return (h.v('I2') === 'Station'); } }
    ],
      hint: '<code>F2</code>: <code>=B2/D2</code>. <code>G2</code>: <code>=B2/B$7</code>. In <code>I2</code>: <code>=XLOOKUP(MAX(F2:F6), F2:F6, A2:A6)</code>.',
      solution: `D2: =B2+C2
fill D2 to D3:D6
B7: =SUM(B2:B6)
fill B7 to C7:D7
F2: =B2/D2
fill F2 to F3:F6
G2: =B2/B$7
fill G2 to G3:G6
I2: =XLOOKUP(MAX(F2:F6),F2:F6,A2:A6)`
    },
    {
      id: 'many-columns-2',
      title: 'Which picture?',
      instructions: `<p>You want to know whether guests ride longer when it is warmer. The columns are <code>rider</code>, <code>temp</code> and <code>minutes</code>. What do you draw?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Bars with the average minutes per rider', why: 'The temperature is missing.' },
      { text: 'A line with the minutes per day', why: 'Whether it was warm can\'t be seen.' },
      { text: 'A scatter plot of temperature and minutes, only for the guests, or coloured by rider', why: 'Two numbers: scatter plot. The third column becomes the colour or the filter.' },
      { text: 'A pie with members and guests', why: 'That answers something else.' }
    ],
      answer: 2,
      explain: 'Look at the kinds of columns: number and number is a scatter plot.'
    }
  ],
  quiz: [
    { q: 'Two columns with numbers. Which picture?', options: ['Pie', 'Scatter plot', 'Stacked bars', 'Heatmap'], answer: 1, explain: 'One point per row.' },
    { q: '"60% of the subscribers are women" and "60% of the women are subscribers":', options: ['mean the same', 'are two different statements with a different 100%', 'are both always right', 'can\'t be worked out from one table'], answer: 1, explain: 'Always write down what 100% is.' },
    { q: 'How do you put a third column into a chart?', options: ['As a third axis in 3D', 'As a colour, or as several small charts side by side', 'As a second title', 'Not at all'], answer: 1, explain: 'Depth can\'t be read off a flat page.' }
  ],
  project:
  {
    id: 'many-columns-p',
    title: 'Two groups in one average',
    instructions: `<p>"An average ride takes 21 minutes." Show why this sentence helps nobody.</p>
<ol><li>Box plots of <code>minutes</code> per <code>rider</code>.</li><li>Leave out the broken station with the filter (choose "without Old Bridge").</li><li>A title that replaces the sentence: with both groups and a number for each. The medians are about 12 and 36 minutes.</li></ol>`,
    kind: 'chart',
    data: function () { return CASES.bikes(); }, chart: { type: 'column', x: 'station', y: 'minutes', agg: 'avg', title: 'An average ride takes 21 minutes' }, show: ['type', 'x', 'y', 'agg', 'color', 'filter', 'title'], types: ['column', 'bar', 'box', 'hist'], filterBy: ['station'],
    goals: [
    { t: 'Box plots of the minutes per rider', f: function (s, h) { return (h.c.type === 'box' && h.c.x === 'rider' && [].concat(h.c.y)[0] === 'minutes'); } },
    { t: 'Old Bridge is left out, the other four stay', f: function (s, h) { return (h.f.station && h.f.station.length === 4 && !h.f.station.includes('Old Bridge')); } },
    { t: 'The title names both groups with a number each', f: function (s, h) { return (/member/i.test(h.c.title || '') && /guest/i.test(h.c.title || '') && (String(h.c.title).match(/\d+/g) || []).length >= 2); } }
  ],
    solution: `type box
x rider
y minutes
filter station in Harbour; Market; Park; Station
title Members ride about 12 minutes, guests about 36`
  }
});
