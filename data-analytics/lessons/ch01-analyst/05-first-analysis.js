window.LESSONS.push({
  id: 'first-analysis',
  title: 'Your first analysis',
  summary: 'One small question, answered from start to finish: which shop sold more?',
  sections: [
    {
      heading: 'The question',
      html: `
<p>Rosa stops you on the way to the coffee machine: "Mill Lane or Station Road: which one sold more in June?"</p>
<p>It sounds simple. But three things are open, and you ask them right away:</p>
<ul><li><b>What counts as sold?</b> In dollars or in plants? Rosa: "In dollars."</li><li><b>Do returned plants count?</b> "No."</li><li><b>What will you do with it?</b> "One of the two gets the new greenhouse table. The one that makes better use of it."</li></ul>
<p>Now you know that the total alone may not be enough. Station Road has 120 square metres, Mill Lane has 160.</p>
`
    },
    {
      heading: 'The data',
      html: `
<p>You get a small list: one row for each sale. Before you calculate, look at it. Read ten rows. Does every row have a shop? Are there dates outside June? Is something in there twice?</p>
<p>This takes two minutes and saves you from the worst moment of the job: when somebody else finds the mistake in the meeting.</p>
`
    },
    {
      heading: 'The calculation and the answer',
      html: `
<p>You group the rows by shop and add up the dollars. The formula for this is <code>SUMIFS</code>, which you will use for the rest of your life: <b>add up this column, where that column says so</b>.</p>
<p><code>=SUMIFS(sales column, shop column, "Mill Lane")</code></p>
<p>Then you do two things that beginners forget. You <b>check the total</b>: the parts must add up to the whole. And you <b>answer the question that was asked</b>, not the one you calculated: sales per square metre say who makes better use of the space.</p>
`,
      tip: 'Always calculate the total of everything too. If the parts don\'t add up to it, a row belongs to nobody: a shop without a name, or a name with a space behind it.'
    }
  ],
  exercises: [
    {
      id: 'first-analysis-1',
      title: 'Mill Lane or Station Road?',
      instructions: `<p>A list with 24 sales from one day in June. Work out who sold more.</p>
<ol><li>In <code>H2</code>, add up the sales of Mill Lane: <code>=SUMIFS(E:E, B:B, G2)</code>. Fill it down to <code>H5</code>.</li><li>In <code>H6</code>, add up the whole column <code>E</code>, without any condition.</li><li>In <code>H7</code>, work out the difference between <code>H6</code> and the four shops together. It should be 0.</li></ol>`,
      kind: 'sheet',
      sheet: `Date | Shop | Product | Pieces | Sales | | Shop | Sales
2026-06-13 | Mill Lane | Lavender | 4 | 26 | | Mill Lane
2026-06-13 | Station Road | Watering can | 1 | 19.5 | | Station Road
2026-06-13 | Harbour Street | Geranium | 6 | 22.8 | | Harbour Street
2026-06-13 | Station Road | Olive tree | 1 | 48 | | Online
2026-06-13 | Online | Pothos | 2 | 19 | | All rows
2026-06-13 | Mill Lane | Hydrangea | 1 | 16 | | Difference
2026-06-13 | Harbour Street | Monstera | 1 | 24
2026-06-13 | Mill Lane | Tomato plant | 5 | 16
2026-06-13 | Station Road | Snake plant | 2 | 36
2026-06-13 | Online | Moth orchid | 1 | 21
2026-06-13 | Harbour Street | Plant food | 2 | 13.6
2026-06-13 | Mill Lane | Climbing rose | 1 | 19
2026-06-13 | Harbour Street | Glazed pot | 1 | 22
2026-06-13 | Station Road | Geranium | 3 | 11.4
2026-06-13 | Mill Lane | Garden gloves | 1 | 7
2026-06-13 | Online | Mini cactus | 4 | 18
2026-06-13 | Harbour Street | Box hedge | 3 | 33
2026-06-13 | Mill Lane | Strawberry plant | 6 | 17.4
2026-06-13 | Station Road | Plant stand | 1 | 34
2026-06-13 | Harbour Street | Lavender | 3 | 19.5
2026-06-13 | Online | Rubber plant | 1 | 22
2026-06-13 | Mill Lane | Basil seeds | 2 | 4.4
2026-06-13 | Harbour Street | Hanging basket | 2 | 26
2026-06-13 | Station Road | Potting soil 20 l | 1 | 8
!format A dd mmm
!format E $#,##0.00
!format H $#,##0.00
!width A 80
!width B 130
!width C 140
!width G 130
!input H2:H7`,
      play: 'select H2',
      goals: [
      { t: '<code>H2:H5</code> hold the sales of each shop', f: function (s, h) { return ([105.8, 156.9, 160.9, 80].every((x, i) => Math.abs(h.v('H' + (i + 2)) - x) < 0.001 && h.f('H' + (i + 2)))); } },
      { t: '<code>H6</code> adds up all rows', f: function (s, h) { return (Math.abs(h.v('H6') - 503.6) < 0.001 && h.f('H6')); } },
      { t: 'The difference in <code>H7</code> is worked out, and it is 0', f: function (s, h) { return (h.f('H7') && Math.abs(h.v('H7')) < 0.001); } }
    ],
      ask: [
      { q: 'Who sold more on this day?', options: [['Station Road, with $156.90 against $105.80', 'One olive tree is worth more than two trays of tomato plants.'], ['Both the same', 'Compare H2 and H3.'], ['Mill Lane, because it has more rows', 'Seven rows, but small amounts. Count rows only when the question is about how often.']], answer: 0 }
    ],
      hint: 'The difference is <code>=H6-SUM(H2:H5)</code>. If a cell shows a formula as text, it is missing the <code>=</code> at the start.',
      solution: `H2: =SUMIFS(E:E, B:B, G2)
fill H2 to H3:H5
H6: =SUM(E:E)
H7: =H6-SUM(H2:H5)`
    }
  ],
  quiz: [
    { q: 'What do you do before the first calculation?', options: ['Choose the colours of the chart', 'Read some rows and look for things that can\'t be right', 'Sort the list by sales', 'Send a first version to the boss'], answer: 1, explain: 'Doubled rows, missing shops and dates from another month change every number that follows.' },
    { q: 'The sales of the four shops add up to $495.60. The whole column adds up to $503.60. What is the likely reason?', options: ['SUMIFS rounds the numbers', 'A row belongs to none of the four names, for example "Mill lane " with a space or an empty cell', 'The column contains too many rows', 'One shop is counted twice'], answer: 1, explain: 'If a shop were counted twice, the parts would be larger than the whole. Here something is missing from the parts.' },
    { q: 'Rosa asks who sold more, but wants to decide who gets a table. What is the best answer?', options: ['The two totals, because that was the question', 'A refusal, because the question was wrong', 'The number that helps with the decision, with the totals beside it', 'A list with all sales'], answer: 2, explain: 'Answer the question behind the question, and show the one that was asked too, so that nobody wonders.' }
  ],
  project:
  {
    id: 'first-analysis-p',
    title: 'Who gets the table?',
    instructions: `<p>Now the whole of June, already added up. Rosa wants to know who makes better use of the space, so work out the sales <b>per square metre</b>.</p>
<ol><li>In <code>D2:D3</code>, divide the sales by the area.</li><li>In <code>E2:E3</code>, do the same for June of last year.</li><li>In <code>F2:F3</code>, work out the change of the sales per square metre in percent: new divided by old, minus 1.</li><li>In <code>B6</code>, write the name of the shop that should get the table.</li></ol>`,
    kind: 'sheet',
    sheet: `Shop | Square metres | Sales June 2026 | Per m² 2026 | Per m² 2025 | Change | Sales June 2025
Mill Lane | 160 | 4076 | | | | 4038
Station Road | 120 | 2962 | | | | 2706

My suggestion
Shop
!format C $#,##0
!format G $#,##0
!format D $#,##0.00
!format E $#,##0.00
!format F 0.0%
!width A 130
!width B 120
!width C 130
!width D 110
!width E 110
!width G 130
!input D2:F3
!input B6`,
    goals: [
    { t: 'Sales per square metre for both years', f: function (s, h) { return ([[4076 / 160, 4038 / 160], [2962 / 120, 2706 / 120]].every((p, i) => p.every((x, k) => Math.abs(h.v('DE'[k] + (i + 2)) - x) < 1e-9 && h.f('DE'[k] + (i + 2))))); } },
    { t: 'The change is a percentage', f: function (s, h) { return ([4076 / 4038 - 1, 2962 / 2706 - 1].every((x, i) => Math.abs(h.v('F' + (i + 2)) - x) < 1e-9 && h.f('F' + (i + 2)))); } },
    { t: '<code>B6</code> names a shop', f: function (s, h) { return (/^(mill lane|station road)$/i.test(String(h.v('B6') || '').trim())); } }
  ],
    ask: [
    { q: 'What do you tell Rosa?', options: [['"Both make nearly the same of their space: $25 and $25 per square metre. Station Road is growing faster since the road is open again. I\'d give it the table, and it\'s close."', 'An answer, the reason, and how sure you are.'], ['"Mill Lane sold more, so it gets the table."', 'It sold more because it is larger. That wasn\'t the question.'], ['"Station Road is growing by 9%, so it wins."', 'Growth counts, but the shop was behind a closed road for part of last quarter, and you should say so.']], answer: 0 }
  ],
    hint: 'Per square metre: <code>=C2/B2</code>. Last year: <code>=G2/B2</code>. Change: <code>=D2/E2-1</code>.',
    solution: `D2: =C2/B2
E2: =G2/B2
F2: =D2/E2-1
fill D2:F2 to D3:F3
B6: Station Road`
  }
});
