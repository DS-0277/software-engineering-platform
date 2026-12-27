window.LESSONS.push({
  id: 'spread',
  title: 'How spread out?',
  summary: 'Range, quartiles and the standard deviation in plain words.',
  sections: [
    {
      heading: 'The same average, two different shops',
      html: `
<p>Two shops sell $100 a day on average. In the first, every day lies between $90 and $110. In the second, some days bring $10 and others $300. For the orders, the staff and Rosa's sleep, these are two completely different shops. The average doesn't show it. You need a second number: the <b>spread</b>.</p>
`
    },
    {
      heading: 'Three measures',
      html: `
<div class="tbl"><table><tr><th>Measure</th><th>Question</th><th>Weakness</th></tr><tr><td><b>Range</b>: largest minus smallest</td><td>How far apart are the ends?</td><td>one typing error decides everything</td></tr><tr><td><b>Quartiles</b>: the middle half</td><td>Between which values do half of all days lie?</td><td>ignores the ends</td></tr><tr><td><b>Standard deviation</b></td><td>How far is a day away from the average, usually?</td><td>one very large value drives it up</td></tr></table></div>
<p><b>Quartiles</b> cut the sorted list into four equal parts. The first quartile (Q1) has a quarter of the values below it, the third (Q3) three quarters. Between them lies the middle half. Its width is called IQR.</p>
<p><b>The standard deviation</b> is something like the usual distance from the average. For each value: distance from the average, squared, average of the squares, square root. You will never calculate it by hand. What counts is how you read it: with a bell-shaped spread, about two thirds of the values lie within <b>one</b> standard deviation around the average, and 95% within <b>two</b>.</p>
`
    },
    {
      heading: 'What you do with it',
      html: `
<ul><li><b>Say what is normal.</b> "On a normal day Harbour Street sells between $123 and $242." Whoever sees $60 now knows that this isn't normal.</li><li><b>Plan.</b> Not for the average day, but also for the busy one.</li><li><b>Compare.</b> $20 spread is a lot for a shop with $80 a day and little for one with $800. Divide by the average: 25% against 2.5%.</li></ul>
<p>In a sheet: <code>STDEV.S</code> for a sample (nearly always), <code>STDEV.P</code> if you really have all the values. <code>QUARTILE.INC(range, 1)</code> and <code>QUARTILE.INC(range, 3)</code> give the middle half.</p>
`,
      tip: 'In a report for people without statistics, write "on half of the days between $123 and $242". Everyone understands this. "σ = 91" nobody does.'
    }
  ],
  exercises: [
    {
      id: 'spread-1',
      title: 'Two shops, two kinds of quiet',
      instructions: `<p>The sheet has the sales per day of both shops for June 2026. For each shop fill in: average, standard deviation, first and third quartile, and the spread as a share of the average.</p>`,
      kind: 'sheet',
      sheet: `# June
!data days
!table Days all
!format A d mmm
!format B:C 0.00
!cell E1 Measure
!cell F1 Harbour Street
!cell G1 Online
!cell E2 Average
!cell E3 Standard deviation
!cell E4 First quartile
!cell E5 Third quartile
!cell E6 Spread as a share of the average
!format F2:G5 #,##0.00
!format F6:G6 0%
!width E 230
!width F 130
!input F2:G6`,
      data: { days: function () { var H = {}; FERN.orderList('2026-06-01', '2026-06-30').forEach(function (o) { var d = H[o.date] = H[o.date] || { date: o.date, harbour: 0, online: 0 }; if (o.shop === 'Harbour Street') d.harbour += o.amount; if (o.shop === 'Online') d.online += o.amount; }); return Object.keys(H).sort().map(function (k) { var d = H[k]; return { date: d.date, harbour: Math.round(d.harbour * 100) / 100, online: Math.round(d.online * 100) / 100 }; }); } },
      goals: [
      { t: 'The averages', f: function (s, h) { return (h.is('F2', '=AVERAGE(Days[harbour])') && h.is('G2', '=AVERAGE(Days[online])')); } },
      { t: 'The standard deviations', f: function (s, h) { return (h.is('F3', '=STDEV.S(Days[harbour])') && h.is('G3', '=STDEV.S(Days[online])')); } },
      { t: 'The quartiles', f: function (s, h) { return (h.is('F4', '=QUARTILE.INC(Days[harbour],1)') && h.is('F5', '=QUARTILE.INC(Days[harbour],3)') && h.is('G4', '=QUARTILE.INC(Days[online],1)') && h.is('G5', '=QUARTILE.INC(Days[online],3)')); } },
      { t: 'The spread as a share', f: function (s, h) { return (h.is('F6', '=STDEV.S(Days[harbour])/AVERAGE(Days[harbour])') && h.is('G6', '=STDEV.S(Days[online])/AVERAGE(Days[online])')); } }
    ],
      hint: '<code>=STDEV.S(Days[harbour])</code> and <code>=QUARTILE.INC(Days[harbour], 1)</code>. The last line divides row 3 by row 2.',
      solution: `F2: =AVERAGE(Days[harbour])
G2: =AVERAGE(Days[online])
F3: =STDEV.S(Days[harbour])
G3: =STDEV.S(Days[online])
F4: =QUARTILE.INC(Days[harbour],1)
G4: =QUARTILE.INC(Days[online],1)
F5: =QUARTILE.INC(Days[harbour],3)
G5: =QUARTILE.INC(Days[online],3)
F6: =F3/F2
G6: =G3/G2`
    },
    {
      id: 'spread-2',
      title: 'A strange day?',
      instructions: `<p>Station Road sells $87 on an average day, with a standard deviation of $48. Yesterday it was $40. Milo asks: "Is something wrong?"</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It can\'t be said without the median.', why: 'The spread is enough for a first answer.' },
      { text: 'Yes, and he should lower the prices.', why: 'Because of one ordinary day?' },
      { text: 'Yes, less than half of the average.', why: '$47 below the average is about one standard deviation. This happens on roughly every sixth day.' },
      { text: 'No. A distance of one standard deviation is normal.', why: 'Only below about $0 would it be really unusual here, so the lower side tells you little in such a small shop.' }
    ],
      answer: 3,
      explain: 'First compare the distance with the usual distance. Only then look for reasons.'
    }
  ],
  quiz: [
    { q: 'What does a standard deviation of $0 mean?', options: ['The shop sold nothing', 'All values are the same', 'The average is 0', 'Values are missing'], answer: 1, explain: 'There is no distance from the average.' },
    { q: 'Which measure is changed most by one typing error (9,000 instead of 90)?', options: ['The range', 'The quartiles', 'The median', 'The number of rows'], answer: 0, explain: 'It consists only of the two outermost values.' },
    { q: '"The middle half of the days lies between $123 and $242." Which values are these?', options: ['Smallest and largest', 'Average minus and plus 1 standard deviation', 'First and third quartile', 'Median and mean'], answer: 2, explain: 'A quarter lies below, a quarter above.' }
  ],
  project:
  {
    id: 'spread-p',
    title: 'How many should stand on the shelf?',
    instructions: `<p>Omar orders lavender once a week. The sheet has the pieces sold in the last 12 weeks. He doesn't want to run out in more than about one week of six.</p>
<ol><li><code>E2</code>: average per week. <code>E3</code>: standard deviation.</li><li><code>E4</code>: how many are needed if he plans for average <b>plus one</b> standard deviation, rounded up.</li><li><code>E5</code>: in how many of the 12 weeks would this number have been too small?</li><li><code>E6</code>: how many would be left over on average per week?</li></ol>`,
    kind: 'sheet',
    sheet: `Week | Sold | | Question | Answer
14 | 21 | | Average
15 | 34 | | Standard deviation
16 | 28 | | Order per week
17 | 40 | | Weeks with too few
18 | 31 | | Left over on average
19 | 52
20 | 37
21 | 29
22 | 26
23 | 33
24 | 24
25 | 30
!format E2:E3 0.0
!format E6 0.0
!width D 190
!input E2:E6`,
    goals: [
    { t: 'Average and standard deviation', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B13)') && h.is('E3', '=STDEV.S(B2:B13)')); } },
    { t: 'The number to order, rounded up', f: function (s, h) { return (h.is('E4', '=ROUNDUP(AVERAGE(B2:B13)+STDEV.S(B2:B13),0)')); } },
    { t: 'The weeks with too few', f: function (s, h) { return (h.is('E5', '=COUNTIF(B2:B13,">"&ROUNDUP(AVERAGE(B2:B13)+STDEV.S(B2:B13),0))')); } },
    { t: 'What is left over on average', f: function (s, h) { return (h.is('E6', '=ROUNDUP(AVERAGE(B2:B13)+STDEV.S(B2:B13),0)-AVERAGE(B2:B13)', { within: 0.01 })); } }
  ],
    ask: [
    { q: 'Omar asks: "Why not simply order the average?"', options: [['"Because averages are always wrong."', 'The average is right, it just answers another question.'], ['"That would be cheaper, so yes."', 'In half of the weeks customers would go home without lavender.'], ['"Then about every second week there would be too few. The surplus is the price for a full shelf."', 'Exactly this decision becomes visible with the spread.']], answer: 2 }
  ],
    hint: '<code>=ROUNDUP(E2+E3, 0)</code> and <code>=COUNTIF(B2:B13, "&gt;"&amp;E4)</code>',
    solution: `E2: =AVERAGE(B2:B13)
E3: =STDEV.S(B2:B13)
E4: =ROUNDUP(E2+E3,0)
E5: =COUNTIF(B2:B13,">"&E4)
E6: =E4-E2`
  }
});
