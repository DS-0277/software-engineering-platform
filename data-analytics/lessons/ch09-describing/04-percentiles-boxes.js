window.LESSONS.push({
  id: 'percentiles-boxes',
  title: 'Percentiles and box plots',
  summary: 'Reading them and comparing groups.',
  sections: [
    {
      heading: 'Percentiles',
      html: `
<p>The <b>90th percentile</b> is the value below which 90% of all values lie. For the online orders of 2026: half of the parcels arrive within 2 days, 90% within 5, the slowest took 12.</p>
<p>This is much more useful than "3 days on average":</p>
<ul><li>To the customer: "Nine of ten parcels arrive within 5 days." That is a promise you can keep.</li><li>For the team: everything beyond the 90th percentile is worth a look.</li></ul>
<p>You already know some percentiles by other names: the 50th is the median, the 25th and the 75th are the quartiles. In a sheet: <code>PERCENTILE.INC(range, 0.9)</code>.</p>
`
    },
    {
      heading: 'The box plot',
      html: `
<p>A box plot draws five numbers:</p>
<ul><li>the <b>line in the box</b>: the median</li><li>the <b>box</b>: from the first to the third quartile, the middle half</li><li>the <b>whiskers</b>: to the last value that isn't unusual (at most 1.5 times the width of the box)</li><li>the <b>dots</b>: everything further outside</li></ul>
<p>One single group looks better as a histogram. The box plot wins as soon as you compare <b>several groups</b>: ten histograms beside each other are confusing, ten boxes aren't.</p>
`
    },
    {
      heading: 'How to compare two boxes',
      html: `
<ol><li><b>The middle lines:</b> which group is typically higher?</li><li><b>The boxes:</b> do they overlap much? Then the difference is small compared with the usual ups and downs.</li><li><b>The length:</b> in which group is the outcome less certain?</li><li><b>The dots:</b> which single cases do you want to look at?</li></ol>
<p>A box plot hides one thing: two peaks. A box over two hills looks completely normal. If in doubt, also look at the histogram.</p>
`,
      tip: 'Many people don\'t know box plots. Write next to the first one: "Box = middle half, line = median". Then everybody can follow.'
    }
  ],
  exercises: [
    {
      id: 'percentiles-boxes-1',
      title: 'A promise for the web shop',
      instructions: `<p>The table has the delivery times of all online orders in the first half of 2026. The website says: "Delivery in 3 days".</p>
<ol><li><code>F2</code>: median. <code>F3</code>: 90th percentile. <code>F4</code>: 95th percentile. <code>F5</code>: longest.</li><li><code>F6</code>: the share of the parcels that arrive within 3 days.</li><li><code>F7</code>: which number of days could the website promise so that at least 95% arrive in time?</li></ol>`,
      kind: 'sheet',
      sheet: `# List
!data parcels
!table Parcels all
!cell E1 Question
!cell F1 Answer
!cell E2 Median
!cell E3 90th percentile
!cell E4 95th percentile
!cell E5 Longest
!cell E6 Share within 3 days
!cell E7 Honest promise in days
!format F6 0.0%
!width E 200
!input F2:F7`,
      data: { parcels: function () { return FERN.orderList('2026-01-01', '2026-06-30').filter(function (o) { return o.delivered; }).map(function (o) { return { order: o.order_id, town: o.town, days: (Date.parse(o.delivered) - Date.parse(o.date)) / 864e5 }; }); } },
      goals: [
      { t: 'Median, 90th and 95th percentile, longest', f: function (s, h) { return (h.is('F2', '=MEDIAN(Parcels[days])') && h.is('F3', '=PERCENTILE.INC(Parcels[days],0.9)') && h.is('F4', '=PERCENTILE.INC(Parcels[days],0.95)') && h.is('F5', '=MAX(Parcels[days])')); } },
      { t: 'The share within 3 days', f: function (s, h) { return (h.is('F6', '=COUNTIF(Parcels[days],"<=3")/ROWS(Parcels)')); } },
      { t: 'The honest promise', f: function (s, h) { return (h.v('F7') === 6); } }
    ],
      ask: [
      { q: 'Omar suggests writing "3 days on average" on the website. What do you say?', options: [['Better "95% within 6 days". The average says nothing about how long somebody may have to wait.', 'Customers ask "when at the latest", not "on average".'], ['Better "2 days", the median.', 'Then half of them would arrive too late.'], ['Good, the average is right.', 'It is right. But whoever waits 6 days feels cheated.']], answer: 0 }
    ],
      hint: '<code>=COUNTIF(Parcels[days], "&lt;=3") / ROWS(Parcels)</code>',
      solution: `F2: =MEDIAN(Parcels[days])
F3: =PERCENTILE.INC(Parcels[days],0.9)
F4: =PERCENTILE.INC(Parcels[days],0.95)
F5: =MAX(Parcels[days])
F6: =COUNTIF(Parcels[days],"<=3")/ROWS(Parcels)
F7: 6`
    },
    {
      id: 'percentiles-boxes-2',
      title: 'Do some towns wait longer?',
      instructions: `<p>Someone in Oakford has complained that parcels to Oakford always take longer. Compare the five towns with <b>box plots</b> of the <code>days</code>, and write a title that answers the question.</p>`,
      kind: 'chart',
      data: function (FERN) { return FERN.orderList('2026-01-01', '2026-06-30').filter(function (o) { return o.delivered; }).map(function (o) { return { town: o.town, days: (Date.parse(o.delivered) - Date.parse(o.date)) / 864e5 }; }); }, chart: { type: 'column', x: 'town', y: 'days', agg: 'max', title: 'The longest delivery per town' }, show: ['type', 'x', 'y', 'agg', 'title'], types: ['column', 'box', 'hist', 'line'],
      goals: [
      { t: 'Box plots of the days for each town', f: function (s, h) { return (h.c.type === 'box' && h.c.x === 'town' && [].concat(h.c.y)[0] === 'days'); } },
      { t: 'The title has changed and mentions Oakford', f: function (s, h) { return (/oakford/i.test(h.c.title || '')); } }
    ],
      ask: [
      { q: 'What is the honest answer?', options: [['Hardly. In all towns, most parcels take 2 to 4 days, and everywhere there are single late ones.', 'The person was unlucky, but the town isn\'t.'], ['That can\'t be compared.', 'This is exactly what box plots are for.'], ['Yes, Oakford is served badly.', 'The median is 3 instead of 2 days, but the boxes overlap almost completely.']], answer: 0 }
    ],
      solution: `type box
x town
y days
title Oakford waits no longer than the other towns`
    },
    {
      id: 'percentiles-boxes-3',
      title: 'Reading a box',
      instructions: `<p>The box of Mill Lane goes from $95 to $186, with the line at $124. Which sentence is right?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Mill Lane never sells more than $186.', why: 'On a quarter of the days it does.' },
      { text: 'The average is $124.', why: 'The line is the median. The average is higher here, at $145.' },
      { text: 'On most days Mill Lane sells $124.', why: '$124 is only the middle. Hardly any day has exactly this value.' },
      { text: 'On half of the days the sales lie between $95 and $186.', why: 'This is what the box means.' }
    ],
      answer: 3,
      explain: 'Box: the middle half. Line: the median.'
    }
  ],
  quiz: [
    { q: '"The 90th percentile of the waiting time is 12 minutes." This means:', options: ['90 people waited 12 minutes', 'The average is 12 minutes', 'Nine of ten waited 12 minutes or less', 'Everybody waited at least 12 minutes'], answer: 2, explain: 'And one of ten waited longer.' },
    { q: 'What does the line inside the box of a box plot show?', options: ['The average', 'The median', 'The most frequent value', 'The limit for outliers'], answer: 1, explain: 'Some programs add the average as a small cross.' },
    { q: 'When is a histogram better than a box plot?', options: ['With ten groups', 'With a single group whose shape you want to see', 'When there are outliers', 'Never'], answer: 1, explain: 'A box hides two peaks.' }
  ],
  project:
  {
    id: 'percentiles-boxes-p',
    title: 'Find the days worth a talk',
    instructions: `<p>Milo wants a list of the unusual days at Station Road, so that he can write down what happened. Use the rule of the box plot.</p>
<ol><li><code>F2</code>: first quartile, <code>F3</code>: third quartile, <code>F4</code>: the width between them.</li><li><code>F5</code>: the upper fence, Q3 + 1.5 × width. <code>F6</code>: the lower fence.</li><li>Column <code>C</code> in the list: "look" for each day outside the fences, otherwise "".</li><li><code>F7</code>: the number of these days.</li></ol>`,
    kind: 'sheet',
    sheet: `# Days
!data days
!cell E1 Measure
!cell F1 Value
!cell E2 First quartile
!cell E3 Third quartile
!cell E4 Width
!cell E5 Upper fence
!cell E6 Lower fence
!cell E7 Days to look at
!cell C1 look?
!format A ddd d mmm
!format B 0.00
!format F2:F6 0.00
!width A 110
!width E 160
!input F2:F7
!input C2:C155`,
    data: { days: function () { var H = {}; FERN.orderList('2026-01-01', '2026-06-30').forEach(function (o) { if (o.shop === 'Station Road') H[o.date] = (H[o.date] || 0) + o.amount; }); return Object.keys(H).sort().map(function (k) { return { date: k, sales: Math.round(H[k] * 100) / 100 }; }); } },
    goals: [
    { t: 'Quartiles and width', f: function (s, h) { return (h.is('F2', '=QUARTILE.INC(B2:B155,1)') && h.is('F3', '=QUARTILE.INC(B2:B155,3)') && h.is('F4', '=QUARTILE.INC(B2:B155,3)-QUARTILE.INC(B2:B155,1)')); } },
    { t: 'Both fences', f: function (s, h) { return (h.is('F5', '=2.5*QUARTILE.INC(B2:B155,3)-1.5*QUARTILE.INC(B2:B155,1)') && h.is('F6', '=2.5*QUARTILE.INC(B2:B155,1)-1.5*QUARTILE.INC(B2:B155,3)')); } },
    { t: 'Exactly the days outside are marked', f: function (s, h) { return (h.v('C2') !== null && h.vals('C2:C155').every((v, i) => (v === 'look') === (h.v('B' + (i + 2)) > h.v('F5') || h.v('B' + (i + 2)) < h.v('F6')))); } },
    { t: 'The number of these days', f: function (s, h) { return (h.is('F7', '=COUNTIF(C2:C155,"look")') && h.v('F7') > 0); } }
  ],
    hint: '<code>=IF(OR(B2&gt;$F$5, B2&lt;$F$6), "look", "")</code>, filled down to row 155.',
    solution: `F2: =QUARTILE.INC(B2:B155,1)
F3: =QUARTILE.INC(B2:B155,3)
F4: =F3-F2
F5: =F3+1.5*F4
F6: =F2-1.5*F4
C2: =IF(OR(B2>$F$5,B2<$F$6),"look","")
fill C2 to C3:C155
F7: =COUNTIF(C2:C155,"look")`
  }
});
