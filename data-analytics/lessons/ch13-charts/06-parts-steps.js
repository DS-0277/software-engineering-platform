window.LESSONS.push({
  id: 'parts-steps',
  title: 'Parts and steps',
  summary: 'Stacked bars, pies, treemaps, waterfalls, funnels.',
  sections: [
    {
      heading: 'Parts of a whole',
      html: `
<p><b>Pie or donut</b>: only with two to four parts that really add up to 100%, and if the message is "about a quarter" or "more than half". Never for exact comparisons, never two pies side by side.</p>
<p><b>Stacked bar</b>: good for "how large is the whole, and what does it consist of?" Only the lowest part and the total can be compared well, since only they start at the same line. Put the most important part <b>at the bottom</b>.</p>
<p><b>100% bar</b>: only the mix, without the size. Say so, otherwise people think that sales haven't changed.</p>
<p><b>Treemap</b>: many parts in two levels, such as groups with their products. For the overview.</p>
`
    },
    {
      heading: 'Steps',
      html: `
<p><b>Waterfall</b>: from a start to an end, with every step in between. Up in one colour, down in another, totals in a third. Good for "Why is it $10,509 more?" The steps must really add up.</p>
<p><b>Funnel</b>: how many are left at each step: visited, put into the basket, paid. Show the <b>share of the previous step</b>, too, since the largest loss is what one looks for. Bars side by side do the same job.</p>
`,
      tip: '"Others" may not be the largest part. If it is, your groups are wrong.'
    }
  ],
  exercises: [
    {
      id: 'parts-steps-1',
      title: 'The mix, not the size',
      instructions: `<p>"Is Online becoming more important?" Show the share of the shops in the sales per year.</p>
<ol><li>Columns per <code>year</code>, coloured by <code>shop</code>.</li><li>Stacked to 100%.</li><li>Highlight Online, and write a title with the shares: 16% in 2024, 30% in the first half of 2026 (look at the numbers yourself).</li></ol>`,
      kind: 'chart',
      data: function (FERN) { return FERN.sales().map(function (s) { return { year: s.date.slice(0, 4) === '2026' ? '2026 (Jan to Jun)' : s.date.slice(0, 4), shop: s.shop, sales: s.sales }; }); }, chart: { type: 'pie', x: 'shop', y: 'sales', agg: 'sum' }, fields: { year: { t: 'cat', label: 'year' }, shop: { t: 'cat', label: 'shop' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'x', 'color', 'stack', 'hl', 'label', 'title'], types: ['pie', 'column', 'bar', 'area'],
      goals: [
      { t: 'A stacked column per year, coloured by shop', f: function (s, h) { return (/column|bar/.test(h.c.type) && h.c.x === 'year' && h.c.color === 'shop'); } },
      { t: 'As shares', f: function (s, h) { return (h.c.stack === 'share'); } },
      { t: 'Online stands out, with a number in the title', f: function (s, h) { return (h.hl.includes('Online') && /\d/.test(h.title) && /online/i.test(h.title)); } }
    ],
      ask: [
      { q: 'The bar of 2026 is as high as that of 2025. What might a reader wrongly conclude?', options: [['That sales are the same, although 2026 is only half a year', 'Always say when a chart shows only shares.'], ['That Online is shrinking', 'Its part grows visibly.'], ['That there are three shops', 'The colours show four.']], answer: 0 }
    ],
      solution: `type column
x year
color shop
stack share
hl Online
title Online grew from 16% to 30% of our sales`
    },
    {
      id: 'parts-steps-2',
      title: 'The numbers for a waterfall',
      instructions: `<p>Prepare the waterfall from H1 2025 to H1 2026. Each shop is one step.</p>
<ol><li><code>D2:D5</code>: the change per shop.</li><li><code>B8</code>: the start (total 2025), <code>B13</code>: the end (total 2026).</li><li><code>B9:B12</code>: the four steps, taken from above.</li><li><code>B14</code>: the check: start plus steps minus end. It must be 0.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | H1 2025 | H1 2026 | Change
Harbour Street | 32977 | 34442
Mill Lane | 25079 | 26018
Station Road | 17146 | 13436
Online | 20387 | 32201
.
Waterfall | Value
H1 2025
Harbour Street
Mill Lane
Station Road
Online
H1 2026
Check
!format B2:D5 #,##0
!format B8:B14 #,##0
!width A 150
!input D2:D5
!input B8:B14`,
      goals: [
      { t: 'The change per shop', f: function (s, h) { return (h.is('D2', '=C2-B2') && h.is('D3', '=C3-B3') && h.is('D4', '=C4-B4') && h.is('D5', '=C5-B5')); } },
      { t: 'Start and end', f: function (s, h) { return (h.is('B8', '=SUM(B2:B5)') && h.is('B13', '=SUM(C2:C5)')); } },
      { t: 'The steps are linked, not typed', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('B' + (7 + +r), '=C' + r + '-B' + r))); } },
      { t: 'The check is 0', f: function (s, h) { return (h.is('B14', 0)); } }
    ],
      solution: `D2: =C2-B2
fill D2 to D3:D5
B8: =SUM(B2:B5)
B9: =D2
B10: =D3
B11: =D4
B12: =D5
B13: =SUM(C2:C5)
B14: =B8+SUM(B9:B12)-B13`
    },
    {
      id: 'parts-steps-3',
      title: 'Pie or not?',
      instructions: `<p>Which of these may be a pie?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Orders: 76% in shops, 24% online', why: 'Two parts of one whole, and the message is "about a quarter".' },
      { text: '14 suppliers and their share', why: 'Too many slices. Bars.' },
      { text: 'Sales per month of the year', why: 'Time belongs on a line.' },
      { text: 'Satisfaction of 5 shops in percent', why: 'They don\'t add up to 100%.' }
    ],
      answer: 0,
      explain: 'Do the parts make a whole? Are there only a few? Is a rough look enough? Three times yes, then pie.'
    }
  ],
  quiz: [
    { q: 'Which part of a stacked bar can be compared best?', options: ['The one at the top', 'The one in the middle', 'The one that starts at the bottom line', 'All equally well'], answer: 2, explain: 'Only there do all pieces start at the same place.' },
    { q: 'What must be right in every waterfall?', options: ['The colours', 'Start plus all steps equals the end', 'It has at least five steps', 'It rises'], answer: 1, explain: 'The check row in your sheet proves it.' },
    { q: 'Two pies side by side, 2025 and 2026. What is better?', options: ['Two larger pies', 'Bars in pairs, or two 100% bars next to each other', 'Two donuts', 'One pie for both'], answer: 1, explain: 'Comparing angles across two circles is nearly impossible.' }
  ],
  project:
  {
    id: 'parts-steps-p',
    title: 'Where do they get lost?',
    instructions: `<p>In June 2026 the website counted how far visitors came. Build the numbers for a funnel.</p>
<ol><li><code>C3:C6</code>: share of the <b>previous</b> step.</li><li><code>D2:D6</code>: share of <b>all</b> visitors.</li><li><code>B9</code>: the step with the largest loss (the smallest share of the previous step). Find its name with a formula.</li><li><code>B10</code>: one sentence for Ida, with a number.</li></ol>`,
    kind: 'sheet',
    sheet: `Step | Visitors | Of the step before | Of all
Visited the site | 8240
Looked at a product | 5190
Put into the basket | 1140
Entered the address | 520
Paid | 209
.
Question | Answer
Largest loss at
Sentence
!format B2:B6 #,##0
!format C2:D6 0.0%
!width A 170
!width B 200
!width C 150
!input C3:C6
!input D2:D6
!input B9:B10`,
    goals: [
    { t: 'Share of the previous step', f: function (s, h) { return (['3', '4', '5', '6'].every((r) => h.is('C' + r, '=B' + r + '/B' + (r - 1)))); } },
    { t: 'Share of all visitors', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('D' + r, '=B' + r + '/B2'))); } },
    { t: 'The step with the largest loss, by formula', f: function (s, h) { return (h.v('B9') === 'Put into the basket' && h.f('B9')[0] === '='); } },
    { t: 'A sentence with a number', f: function (s, h) { return (/\d/.test(String(h.v('B10'))) && String(h.v('B10')).length > 25); } }
  ],
    solution: `C3: =B3/B2
fill C3 to C4:C6
D2: =B2/$B$2
fill D2 to D3:D6
B9: =XLOOKUP(MIN(C3:C6),C3:C6,A3:A6)
B10: Only 22% of those who look at a product put it into the basket. This is where we should look first.`
  }
});
