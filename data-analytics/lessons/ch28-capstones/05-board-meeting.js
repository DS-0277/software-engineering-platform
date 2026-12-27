window.LESSONS.push({
  id: 'board-meeting',
  title: 'Project 5: The board meeting',
  summary: 'A forecast with a range, a decision about money, and hard questions.',
  sections: [
    {
      heading: 'The assignment',
      html: `
<p><i>"On 9 July, Mr. Hale from the bank is coming. I'd like to rent the empty hall next to the greenhouse for the online orders: $1,900 a month, from July, at first for six months. For this we need a forecast for the second half of the year, and an answer: does it pay off? You present, ten minutes. Rosa"</i></p>
<p>This is the largest of the five projects. The numbers are the smaller part of it. The larger part: to say honestly how uncertain they are, and still give a clear recommendation.</p>
`
    },
    {
      heading: 'Forecast the parts separately',
      html: `
<p>Shops and Online behave differently. So each gets its own assumption, with a reason:</p>
<div class="tbl"><table><tr><th>Part</th><th>What we know</th><th>Assumption for the middle</th></tr><tr><td>Three shops</td><td>First half −1.7%, without the roadworks about +3%</td><td>+3%</td></tr><tr><td>Online</td><td>+90% in the second half of 2025, +58% in the first half of 2026: still strong, but slowing down</td><td>+40%</td></tr></table></div>
<p>Around the middle, a <b>careful</b> and a <b>bright</b> version: what if Online suddenly slows down? What if everything goes on like this?</p>
`
    },
    {
      heading: 'How wide must the range be?',
      html: `
<p>The range doesn't come from a feeling, but from the past: how far off would the same method have been in the last half-years? If it was off by 10%, a range of ±3% is a lie, however nice it looks.</p>
`
    },
    {
      heading: 'The question behind the forecast',
      html: `
<p>"How much will we sell?" isn't what Rosa has to decide. She has to decide: <b>does the hall pay off?</b> For this, only the <b>additional</b> business counts, and from this only the <b>gross profit</b>.</p>
<p>And turn the question round: how much would Online have to grow for the hall to pay for itself? Then compare this number with the range. Often, this makes the answer clear, although the forecast is uncertain.</p>
`,
      tip: 'Prepare the three questions you\'re most afraid of. They will come.'
    }
  ],
  exercises: [
    {
      id: 'board-meeting-1',
      title: 'Step 1: Three versions of the second half-year',
      instructions: `<ol><li><code>B7:D7</code>: shops in 2026 for each version. <code>B8:D8</code>: Online. <code>B9:D9</code>: together.</li><li><code>B10:D10</code>: growth against the second half of 2025.</li></ol>`,
      kind: 'sheet',
      sheet: `. | Careful | Middle | Bright | | Second half 2025
Growth of the shops | -0.02 | 0.03 | 0.05 | | 65841
Growth of Online | 0.15 | 0.4 | 0.6 | | 24479
Together | | | | | =F2+F3
.
Second half 2026 | Careful | Middle | Bright
Shops |
Online |
Together |
Growth |
!format B2:D3 0%
!format F2:F4 #,##0
!format B7:D9 #,##0
!format B10:D10 0.0%
!width A 190
!width F 150
!input B7:D10`,
      goals: [
      { t: 'Shops and Online for each version', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + '7', '=F2*(1+' + c + '2)') && h.is(c + '8', '=F3*(1+' + c + '3)'))); } },
      { t: 'The sum and its growth', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + '9', '=F2*(1+' + c + '2)+F3*(1+' + c + '3)') && h.is(c + '10', '=(F2*(1+' + c + '2)+F3*(1+' + c + '3))/(F2+F3)-1'))); } }
    ],
      ask: [
      { q: 'In Chapter 16, the simple forecast was about $100,000. Now it is about $102,000. Which one is right?', options: [['Neither, forecasts are never right', 'True to the dollar, but no help.'], ['The new one, it has more formulas', 'More formulas don\'t make it more certain.'], ['Both say the same: a little over 100,000. The difference is much smaller than the uncertainty', 'That two ways lead to nearly the same place is a good sign.']], answer: 2 }
    ],
      solution: `B7: =$F$2*(1+B2)
fill B7 to C7:D7
B8: =$F$3*(1+B3)
fill B8 to C8:D8
B9: =B7+B8
fill B9 to C9:D9
B10: =B9/$F$4-1
fill B10 to C10:D10`
    },
    {
      id: 'board-meeting-2',
      title: 'Step 2: How far off would we have been?',
      instructions: `<p>Test the simplest rule for growth: "each part grows as in the half-year before". Twice in the past:</p>
<ol><li><code>D2:D3</code>, <code>D6:D7</code>: the forecast: same half-year of the year before × growth. <code>D4</code>, <code>D8</code>: sums.</li><li><code>F4</code>, <code>F8</code>: the error in percent of the real value (forecast ÷ real − 1).</li><li><code>B11</code>: the average error without its sign. <code>B12</code>, <code>B13</code>: the range around the middle version, 102,087.</li></ol>`,
      kind: 'sheet',
      sheet: `Second half of 2025 | Year before | Growth then | Forecast | Real | Error
Shops | 59363 | 0.055 | | 65841
Online | 12899 | 0.605 | | 24479
Together | | | | =E2+E3
First half of 2026 | Year before | Growth then | Forecast | Real | Error
Shops | 75202 | 0.109 | | 73896
Online | 20387 | 0.898 | | 32201
Together | | | | =E6+E7
.
For the board |
Average error |
From |
To |
!format B2:B8 #,##0
!format C2:C8 0.0%
!format D2:E8 #,##0
!format F4 0.0%
!format F8 0.0%
!format B11 0.0%
!format B12:B13 #,##0
!width A 190
!width C 120
!input D2:D4
!input D6:D8
!input F4
!input F8
!input B11:B13`,
      goals: [
      { t: 'The two old forecasts', f: function (s, h) { return (['2', '3', '6', '7'].every((r) => h.is('D' + r, '=B' + r + '*(1+C' + r + ')')) && h.is('D4', '=B2*(1+C2)+B3*(1+C3)') && h.is('D8', '=B6*(1+C6)+B7*(1+C7)')); } },
      { t: 'Their errors', f: function (s, h) { return (h.is('F4', '=(B2*(1+C2)+B3*(1+C3))/(E2+E3)-1') && h.is('F8', '=(B6*(1+C6)+B7*(1+C7))/(E6+E7)-1')); } },
      { t: 'The average error and the range', f: function (s, h) { return (h.is('B11', '=(ABS((B2*(1+C2)+B3*(1+C3))/(E2+E3)-1)+ABS((B6*(1+C6)+B7*(1+C7))/(E6+E7)-1))/2') && h.is('B12', '=102087*(1-B11)', { within: 1 }) && h.is('B13', '=102087*(1+B11)', { within: 1 })); } }
    ],
      ask: [
      { q: 'Once 8% too low, once 15% too high. What do you learn for the board?', options: [['Two tests are few, but they show: the range of about 90,000 to 114,000 is honest, and "93,000 to 108,000" from the three versions would be too narrow', 'Take the wider one, and say why.'], ['Take the average of both errors, +4%', 'The signs cancel each other out. That is why one takes the values without a sign.'], ['The method is useless', 'It hits the order of magnitude, and nobody has a better one with so little past.']], answer: 0 }
    ],
      hint: '<code>=AVERAGE(ABS(F4), ABS(F8))</code>',
      solution: `D2: =B2*(1+C2)
D3: =B3*(1+C3)
D4: =D2+D3
F4: =D4/E4-1
D6: =B6*(1+C6)
D7: =B7*(1+C7)
D8: =D6+D7
F8: =D8/E8-1
B11: =AVERAGE(ABS(F4),ABS(F8))
B12: =102087*(1-B11)
B13: =102087*(1+B11)`
    },
    {
      id: 'board-meeting-3',
      title: 'Step 3: Does the hall pay off?',
      instructions: `<p>The hall costs $1,900 a month. The gross margin is 58.5%.</p>
<ol><li><code>B4:D4</code>: the additional online sales <b>per month</b>, compared with the second half of 2025 (six months).</li><li><code>B5:D5</code>: the additional gross profit per month. <code>B6:D6</code>: what remains after the rent.</li><li><code>B9</code>: how much additional sales per month the hall needs to pay for itself. <code>B10</code>: which growth of Online this would be.</li></ol>`,
      kind: 'sheet',
      sheet: `. | Careful | Middle | Bright
Online, second half 2025 | 24479 | 24479 | 24479
Online, second half 2026 | 28151 | 34271 | 39166
More sales per month |
More gross profit per month |
After the rent of 1,900 |
.
The other way round |
Sales needed per month |
Growth needed |
!format B2:D6 #,##0
!format B9 #,##0
!format B10 0%
!width A 220
!input B4:D6
!input B9:B10`,
      goals: [
      { t: 'More sales and more gross profit per month', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + '4', '=(' + c + '3-' + c + '2)/6') && h.is(c + '5', '=(' + c + '3-' + c + '2)/6*0.585'))); } },
      { t: 'What remains after the rent', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + '6', '=(' + c + '3-' + c + '2)/6*0.585-1900'))); } },
      { t: 'The break-even', f: function (s, h) { return (h.is('B9', '=1900/0.585') && h.is('B10', '=1900/0.585*6/B2')); } }
    ],
      ask: [
      { q: 'The hall doesn\'t pay off even in the bright version. What do you still have to ask before you say no?', options: [['Whether the orders can be handled without the hall. If not, the hall wouldn\'t only cost money, it would make the growth possible in the first place', 'Ask Omar and Ida: how many parcels a day fit into the present room?'], ['Whether the rent can be lowered', 'Also worth a question. But first you must know what the hall is needed for.'], ['Nothing, the numbers are clear', 'The numbers rest on one assumption: that the growth is possible without the hall.']], answer: 0 }
    ],
      solution: `B4: =(B3-B2)/6
fill B4 to C4:D4
B5: =B4*0.585
fill B5 to C5:D5
B6: =B5-1900
fill B6 to C6:D6
B9: =1900/0.585
B10: =B9*6/B2`
    },
    {
      id: 'board-meeting-4',
      title: 'Step 4: One chart for ten minutes',
      instructions: `<p>The chart shows the half-years and the forecast. As it is now, it would mislead Mr. Hale: the axis is cut, and one can't see what is a forecast.</p>
<ol><li>The axis begins at <b>zero</b>.</li><li>Highlight the <b>forecast</b>.</li><li><b>Labels</b> on the bars.</li><li>A title that says what is expected, and the word "about" or a range in it.</li></ol>`,
      kind: 'chart',
      data: function (F) { var m = {}, N = { '2024-1': 'H1 2024', '2024-2': 'H2 2024', '2025-1': 'H1 2025', '2025-2': 'H2 2025', '2026-1': 'H1 2026' }; F.sales().forEach(function (s) { var k = N[s.date.slice(0, 4) + '-' + (+s.date.slice(5, 7) <= 6 ? 1 : 2)]; m[k] = (m[k] || 0) + s.sales; }); return Object.keys(m).map(function (k) { return { half: k, sales: Math.round(m[k]) }; }).concat([{ half: 'H2 2026 (forecast)', sales: 102100 }]); }, chart: { type: 'column', x: 'half', y: 'sales', agg: 'sum', y0: 65000, title: 'Sales by half-year' }, fields: { half: { t: 'cat', label: 'half-year' }, sales: { t: 'num', fmt: '$#,##0', label: 'sales' } }, show: ['type', 'zero', 'hl', 'label', 'title'], types: ['column', 'bar', 'line'],
      goals: [
      { t: 'The axis begins at zero', f: function (s, h) { return (h.zero); } },
      { t: 'The forecast stands out', f: function (s, h) { return ([].concat(h.hl || []).join() === 'H2 2026 (forecast)'); } },
      { t: 'Each bar has its value', f: function (s, h) { return (!!h.c.label); } },
      { t: 'The title says what is expected, with "about" or a range', f: function (s, h) { return (h.title.split(/\s+/).length >= 6 && /(about|around|between|roughly|\d[\d,]* (to|and) \$?\d)/i.test(h.title) && /\d/.test(h.title)); } }
    ],
      solution: `zero on
hl H2 2026 (forecast)
label on
title We expect about $102,000, between 90,000 and 114,000`
    }
  ],
  quiz: [
    { q: 'A hall costs $1,900 a month. What do you compare this with?', options: ['The total sales', 'The additional gross profit that it makes possible', 'The sales of Online', 'The rent of the shops'], answer: 1, explain: 'What is there without the hall doesn\'t count.' },
    { q: 'Where does an honest range come from?', options: ['From experience: ±5% always fits', 'From how far off the same method was in the past', 'From the three versions with the nicest numbers', 'From the bank'], answer: 1, explain: 'If the past is short, say so as well.' },
    { q: 'You\'re asked something in the meeting that you don\'t know. What do you say?', options: ['A number that sounds plausible', '"I don\'t know that. I\'ll send it to you by tomorrow evening", and write it down', '"That isn\'t relevant"', 'Something about another topic'], answer: 1, explain: 'One honest gap costs less than one invented number.' }
  ],
  project:
  {
    id: 'board-meeting-p',
    title: 'The report and the hard questions',
    instructions: `<p>Write what you'd hand over in the meeting: a page at most, and the answers to three questions you're afraid of.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The recommendation in one sentence', placeholder: '...', rows: 4 }, { label: 'The forecast with its range and the two assumptions', placeholder: '...', rows: 4 }, { label: 'Does the hall pay off?', placeholder: '...', rows: 4 }, { label: 'What would change your mind?', placeholder: '...', rows: 4 }, { label: 'Three hard questions, with your answers', placeholder: '...', rows: 4 }],
    checklist: ['The recommendation comes first and is clear', 'The forecast has a range, and it says where the range comes from', 'The calculation uses additional gross profit, not total sales', 'It says at which number you\'d decide differently', 'The answers are at most two sentences long and admit what isn\'t known'],
    model: `<p><b>Recommendation.</b> We should not rent the hall now, and decide again in January with the numbers of the second half-year.</p>
<p><b>Forecast.</b> For July to December we expect sales of about $102,000 (2025: $90,300). It could be anything between 90,000 and 114,000: that is how far off the same method was in the last two half-years. We assume that the three shops grow by 3% and Online by 40%.</p>
<p><b>The hall.</b> It costs $1,900 a month. In the middle version, Online brings $1,632 more sales per month, of which $955 remain as gross profit. That is half the rent. Even if Online grows by 60%, $468 are missing each month. It would only pay off from about 80% growth.</p>
<p><b>What would change my mind.</b> If the present room can't handle more than today's orders. Omar is counting the parcels per day until the end of July. If we reach the limit, a small storage room for the months of March to June is the cheaper way.</p>
<p><b>Hard questions.</b> <i>"Online grew by 90% last autumn. Why only 40% now?"</i> The growth has slowed down from half-year to half-year. If it stays at 58%, that still isn't enough for the hall. <i>"Why such a wide range?"</i> Because we have only two and a half years of data, and the method was off by 8 and 15%. A narrower range would look better and be wrong. <i>"What about Station Road?"</i> The street was closed from March to 22 May, which cost about $3,700. In June, the shop was back at last year's level.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
