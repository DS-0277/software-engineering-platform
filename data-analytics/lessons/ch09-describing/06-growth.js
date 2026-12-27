window.LESSONS.push({
  id: 'growth',
  title: 'Growth',
  summary: 'Growth rates, compound growth, index numbers and log scales.',
  sections: [
    {
      heading: 'Growth on growth',
      html: `
<p>Online sold $12,701 in the first half of 2024 and $32,201 in the first half of 2026. That is +154% in two years. How much is it <b>per year</b>?</p>
<p>Not 77%. The second year grows on top of the first. You are looking for the factor that leads to the goal when it is used twice: the root of 32,201 / 12,701. This gives 1.59, so <b>59% per year</b>. It is called the <b>compound annual growth rate</b> (CAGR):</p>
<p><code>=(last / first) ^ (1 / years) - 1</code></p>
<p>A growth of 10% per year doubles in about 7 years, not in 10. Rule of thumb: 70 divided by the percentage gives the years until it has doubled.</p>
`
    },
    {
      heading: 'Index numbers: the same start for everybody',
      html: `
<p>Harbour Street sells almost three times as much as Online did in 2024. If both are drawn in one chart in dollars, you see the size but hardly the growth.</p>
<p>Set the start of both to <b>100</b> and calculate everything in relation to it: <code>=value / first value * 100</code>. Online then stands at 254, Harbour Street at 112. Now everybody sees who grows faster. In return, one no longer sees who is larger. So say it as well.</p>
`
    },
    {
      heading: 'The log scale',
      html: `
<p>On a normal axis, the same distance means the same <b>amount</b>: from 10 to 20 as far as from 90 to 100. On a <b>logarithmic</b> axis the same distance means the same <b>factor</b>: from 10 to 100 as far as from 100 to 1,000.</p>
<p>What grows by the same percentage each year is a curve on a normal axis that gets steeper and steeper. On a log axis, it is a straight line. Use it when values of very different sizes stand together, or when it is about the growth rate. And always write it down, since most people don't expect it.</p>
`,
      tip: 'Growth needs a starting point, and whoever chooses it chooses the message. Beginning in a crisis, everything grows. Always look at what came before the first point.'
    }
  ],
  exercises: [
    {
      id: 'growth-1',
      title: 'How fast does each shop grow?',
      instructions: `<p>The sheet has the sales of the first half of each year.</p>
<ol><li><code>E2:E5</code>: the total growth from 2024 to 2026.</li><li><code>F2:F5</code>: the growth per year (CAGR, two years).</li><li><code>G2:G5</code>: the index for 2026, with 2024 = 100.</li><li><code>B8</code>: if Online keeps growing by its rate of the last two years, how much will it sell in the first half of 2027?</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | 2024 | 2025 | 2026 | Total growth | Per year | Index 2026
Harbour Street | 30872 | 32977 | 34442
Mill Lane | 23404 | 25079 | 26018
Online | 12701 | 20387 | 32201
Station Road | 16992 | 17146 | 13436
.
.
Online 2027 (estimate)
!format B2:D5 #,##0
!format E2:F5 0.0%
!format G2:G5 0
!format B8 #,##0
!width A 180
!input E2:G5
!input B8`,
      goals: [
      { t: 'The total growth', f: function (s, h) { return (h.is('E2', '=D2/B2-1') && h.is('E4', '=D4/B4-1') && h.is('E5', '=D5/B5-1') && h.is('E3', '=D3/B3-1')); } },
      { t: 'The growth per year', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('F' + r, '=(D' + r + '/B' + r + ')^(1/2)-1', { within: 0.0005 }))); } },
      { t: 'The index', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('G' + r, '=D' + r + '/B' + r + '*100', { within: 0.5 }))); } },
      { t: 'The estimate for 2027', f: function (s, h) { return (h.is('B8', '=D4*(D4/B4)^(1/2)', { within: 5 })); } }
    ],
      ask: [
      { q: 'Would you give Rosa this estimate just like that?', options: [['No, one must never estimate.', 'Rosa has to plan. An honest estimate is better than none.'], ['Yes, the calculation is right.', 'Right calculated, but built on the assumption that the next year is like the last two.'], ['Only with the sentence "if it goes on like this". Growth of 59% a year hardly ever lasts.', 'At this rate Online would sell more than everybody in the town could buy in a few years.']], answer: 2 }
    ],
      hint: '<code>=(D2/B2)^(1/2)-1</code>',
      solution: `E2: =D2/B2-1
fill E2 to E3:E5
F2: =(D2/B2)^(1/2)-1
fill F2 to F3:F5
G2: =D2/B2*100
fill G2 to G3:G5
B8: =D4*(1+F4)`
    },
    {
      id: 'growth-2',
      title: 'Which chart?',
      instructions: `<p>You want to show Rosa that Online is growing much faster than the three shops, although it was the smallest in 2024. What do you take?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Columns with the sales of 2026', why: 'They show the size today, not the growth.' },
      { text: 'Lines with the index, 2024 = 100, and a note with the sales in dollars', why: 'The growth is seen at once, and the note keeps the size in view.' },
      { text: 'Four pie charts', why: 'They show shares, one point in time each.' },
      { text: 'A line with the total of all four', why: 'Then Online disappears in it.' }
    ],
      answer: 1,
      explain: 'The index answers "who grows faster?". Dollars answer "who is larger?".'
    }
  ],
  quiz: [
    { q: 'Sales grow by 10% a year. How long until they have doubled?', options: ['10 years', 'About 7 years', '5 years', '20 years'], answer: 1, explain: '70 / 10. Each year grows on top of the one before.' },
    { q: 'An index of 112 with 2024 = 100 means:', options: ['$112', '12% more than in 2024', '112% more than in 2024', 'place 112'], answer: 1, explain: 'And an index of 254 means +154%.' },
    { q: 'What does a straight rising line on a log axis mean?', options: ['The same amount more each year', 'The same percentage more each year', 'No growth', 'A mistake in the scale'], answer: 1, explain: 'The same distance is the same factor.' }
  ],
  project:
  {
    id: 'growth-p',
    title: 'The race from one start line',
    instructions: `<p>The table has the sales per half-year as dollars and as an index (first half of 2024 = 100). Build the chart for Rosa:</p>
<ol><li>A line chart with <code>half</code> on the x axis and one colour per shop.</li><li>It must show the <b>index</b>, not the dollars.</li><li>Highlight Online, so that the others turn grey.</li><li>A title that says the message in one sentence, with a number.</li></ol>`,
    kind: 'chart',
    data: function (FERN) { var H = {}, L = []; FERN.sales().forEach(function (s) { var k = s.shop + '|' + s.date.slice(0, 4) + (s.date.slice(5, 7) < '07' ? ' H1' : ' H2'); H[k] = (H[k] || 0) + s.sales; }); Object.keys(H).sort(function (a, b) { return a.split('|')[1] < b.split('|')[1] ? -1 : a.split('|')[1] > b.split('|')[1] ? 1 : a < b ? -1 : 1; }).forEach(function (k) { var p = k.split('|'); L.push({ half: p[1], shop: p[0], sales: Math.round(H[k]), index: Math.round(1000 * H[k] / H[p[0] + '|2024 H1']) / 10 }); }); return L; }, chart: { type: 'column', x: 'shop', y: 'sales', agg: 'sum' }, show: ['type', 'x', 'y', 'agg', 'color', 'hl', 'title', 'label'], types: ['column', 'line', 'area', 'bar'],
    goals: [
    { t: 'Lines over the half-years, one per shop', f: function (s, h) { return (h.c.type === 'line' && h.c.x === 'half' && h.c.color === 'shop'); } },
    { t: 'The index is shown', f: function (s, h) { return ([].concat(h.c.y)[0] === 'index'); } },
    { t: 'Online stands out', f: function (s, h) { return ([].concat(h.c.hl || []).includes('Online')); } },
    { t: 'The title names Online and a number', f: function (s, h) { return (/online/i.test(h.c.title || '') && /\d/.test(h.c.title || '')); } }
  ],
    solution: `type line
x half
y index
color shop
hl Online
title Online sells 2.5 times as much as two years ago`
  }
});
