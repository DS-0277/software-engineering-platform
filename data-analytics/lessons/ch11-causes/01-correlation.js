window.LESSONS.push({
  id: 'correlation',
  title: 'Scatter plots and correlation',
  summary: 'Strength, direction, curves, and four data sets with the same number.',
  sections: [
    {
      heading: 'Two numbers per point',
      html: `
<p>Does more sunshine bring more customers? For questions like this, you need two measurements <b>per day</b>: hours of sun and number of customers. Each day becomes a point: to the right the sun, upwards the customers. This is a <b>scatter plot</b>.</p>
<p>You look for four things:</p>
<ol><li><b>Direction</b>: does the cloud rise (more of one, more of the other) or fall?</li><li><b>Strength</b>: do the points lie close to a line, or are they a wide cloud?</li><li><b>Shape</b>: a line or a curve?</li><li><b>Strangers</b>: single points far outside, or two separate clouds?</li></ol>
`
    },
    {
      heading: 'One number for the strength',
      html: `
<p>The <b>correlation coefficient</b> r summarises direction and strength, between −1 and +1:</p>
<div class="tbl"><table><tr><th>r</th><th>Meaning</th><th>Example</th></tr><tr><td>+1</td><td>all points on a rising line</td><td>price in dollars and in cents</td></tr><tr><td>about 0.7</td><td>clear, with a spread</td><td>temperature and iced coffee</td></tr><tr><td>about 0.3</td><td>weak, visible only with many points</td><td>age and number of plants</td></tr><tr><td>0</td><td>no <b>straight</b> connection</td><td>shoe size and postcode</td></tr><tr><td>−0.8</td><td>clearly falling</td><td>temperature and heating costs</td></tr></table></div>
<p>In a sheet: <code>=CORREL(B2:B53, C2:C53)</code>.</p>
`
    },
    {
      heading: 'What r doesn\'t see',
      html: `
<ul><li><b>Curves.</b> Too little water is bad, too much is bad, in between is good. r = 0, although the connection couldn't be stronger.</li><li><b>Single points.</b> One stranger can turn 0.1 into 0.8.</li><li><b>Two groups.</b> Each cloud has no connection by itself, together they look like one.</li><li><b>Steepness.</b> r says how close to the line the points lie, not how steep the line is.</li></ul>
<p>In 1973 the statistician Francis Anscombe built four data sets with the same averages, the same spread and the same r of 0.816. Drawn, they couldn't be more different. Since then the rule has been: <b>never report r without having seen the picture.</b></p>
`,
      tip: 'With time on both sides ("sales and number of employees per year"), nearly everything correlates, because nearly everything grows. Then look at the changes from year to year.'
    }
  ],
  exercises: [
    {
      id: 'correlation-1',
      title: 'Anscombe\'s four',
      instructions: `<p>Here are the four data sets. The numbers in the lower table all look alike.</p>
<ol><li><code>B15:I15</code>: the average of each column.</li><li><code>B16</code>, <code>D16</code>, <code>F16</code>, <code>H16</code>: the correlation of each pair (x and y), written below the x.</li><li>Then look at the picture in the lesson once more, or draw it yourself, and answer the question.</li></ol>`,
      kind: 'sheet',
      sheet: `No. | x1 | y1 | x2 | y2 | x3 | y3 | x4 | y4
1 | 10 | 8.04 | 10 | 9.14 | 10 | 7.46 | 8 | 6.58
2 | 8 | 6.95 | 8 | 8.14 | 8 | 6.77 | 8 | 5.76
3 | 13 | 7.58 | 13 | 8.74 | 13 | 12.74 | 8 | 7.71
4 | 9 | 8.81 | 9 | 8.77 | 9 | 7.11 | 8 | 8.84
5 | 11 | 8.33 | 11 | 9.26 | 11 | 7.81 | 8 | 8.47
6 | 14 | 9.96 | 14 | 8.1 | 14 | 8.84 | 8 | 7.04
7 | 6 | 7.24 | 6 | 6.13 | 6 | 6.08 | 8 | 5.25
8 | 4 | 4.26 | 4 | 3.1 | 4 | 5.39 | 19 | 12.5
9 | 12 | 10.84 | 12 | 9.13 | 12 | 8.15 | 8 | 5.56
10 | 7 | 4.82 | 7 | 7.26 | 7 | 6.42 | 8 | 7.91
11 | 5 | 5.68 | 5 | 4.74 | 5 | 5.73 | 8 | 6.89
.
.
Average
Correlation
!format B15:I15 0.00
!format B16:I16 0.000
!width A 110
!input B15:I16`,
      goals: [
      { t: 'The eight averages', f: function (s, h) { return (['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].every((c) => h.is(c + '15', '=AVERAGE(' + c + '2:' + c + '12)'))); } },
      { t: 'The four correlations, all about 0.816', f: function (s, h) { return ([['B', 'C'], ['D', 'E'], ['F', 'G'], ['H', 'I']].every((p) => h.is(p[0] + '16', '=CORREL(' + p[0] + '2:' + p[0] + '12,' + p[1] + '2:' + p[1] + '12)', { within: 0.0005 }))); } }
    ],
      ask: [
      { q: 'Set 4: x is 8 in ten rows and 19 in one. Where does the correlation of 0.817 come from?', options: [['From all eleven points together', 'Leave out row 9 and see what remains.'], ['From one single point. Without it there is no connection at all, since x never changes', 'One row decides. Only the picture shows it.'], ['From a mistake in the table', 'The numbers are right, this is how Anscombe built them.']], answer: 1 }
    ],
      hint: '<code>=CORREL(B2:B12, C2:C12)</code>',
      solution: `B15: =AVERAGE(B2:B12)
fill B15 to C15:I15
B16: =CORREL(B2:B12,C2:C12)
D16: =CORREL(D2:D12,E2:E12)
F16: =CORREL(F2:F12,G2:G12)
H16: =CORREL(H2:H12,I2:I12)`
    },
    {
      id: 'correlation-2',
      title: 'What does the cloud look like?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Rising', 'Falling', 'A curve', 'No connection'],
      items: [
      { text: 'Size of the pot and its price', bucket: 'Rising', why: 'Larger pots cost more.' },
      { text: 'Number of visitors and number of orders per day', bucket: 'Rising', why: 'More people, more orders.' },
      { text: 'Outside temperature and heating costs of the greenhouse', bucket: 'Falling', why: 'The warmer, the cheaper.' },
      { text: 'Age of a cut flower and its price on the shelf', bucket: 'Falling', why: 'Older ones are reduced.' },
      { text: 'Water per week and growth of a cactus', bucket: 'A curve', why: 'Too little and too much are both bad.' },
      { text: 'House number and size of the order', bucket: 'No connection', why: 'Nothing links the two.' }
    ]
    }
  ],
  quiz: [
    { q: 'r = 0. What does this say?', options: ['The two have nothing to do with each other', 'There is no straight connection. A curve is still possible', 'The data is wrong', 'There are too few points'], answer: 1, explain: 'Look at the picture.' },
    { q: 'r = −0.8 between price and pieces sold:', options: ['A weak connection', 'A clear one: the higher the price, the fewer are sold', '80% fewer pieces', 'A mistake, since r can\'t be negative'], answer: 1, explain: 'The minus only shows the direction.' },
    { q: 'Which data set of Anscombe\'s is described correctly by r = 0.816?', options: ['All four', 'Only the first', 'None', 'Only the last'], answer: 1, explain: 'The others are a curve, a line with a stranger, and a single point that decides everything.' }
  ],
  project:
  {
    id: 'correlation-p',
    title: 'Sun and iced coffee',
    instructions: `<p>A neighbouring café wrote down the highest temperature and the number of iced coffees for 60 days. The table also has the number of croissants.</p>
<ol><li>Build a scatter plot with <code>temperature</code> across and <code>iced_coffee</code> up.</li><li>Switch on the trend line.</li><li>Give it a title that names the connection in words, not with a number.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { var r = FERN.rng(31), L = []; for (var i = 0; i < 60; i++) { var t = Math.round((12 + r() * 20) * 10) / 10; L.push({ day: i + 1, temperature: t, iced_coffee: Math.max(0, Math.round((t - 11) * 1.7 + (r() + r() + r() - 1.5) * 9)), croissants: Math.round(38 + (r() + r() + r() - 1.5) * 16) }); } return L; }, chart: { type: 'line', x: 'day', y: 'croissants', agg: 'none' }, show: ['type', 'x', 'y', 'trend', 'title'], types: ['line', 'column', 'scatter', 'hist'],
    goals: [
    { t: 'A scatter plot of temperature and iced coffee', f: function (s, h) { return (h.c.type === 'scatter' && h.c.x === 'temperature' && [].concat(h.c.y)[0] === 'iced_coffee'); } },
    { t: 'With a trend line', f: function (s, h) { return (h.c.trend === true); } },
    { t: 'The title says what goes with what', f: function (s, h) { return (/(warm|hot|temperature|heat)/i.test(h.c.title || '') && /(more|rise|sell|grow)/i.test(h.c.title || '')); } }
  ],
    ask: [
    { q: 'Now look at the croissants. What do you see?', options: [['No connection: people eat them in any weather', 'This is a result, too. It belongs in the report.'], ['They rise with the heat', 'The cloud is flat.'], ['They fall with the heat', 'Look at the cloud: it is as high on the left as on the right.']], answer: 0 }
  ],
    solution: `type scatter
x temperature
y iced_coffee
trend on
title The warmer the day, the more iced coffee is sold`
  }
});
