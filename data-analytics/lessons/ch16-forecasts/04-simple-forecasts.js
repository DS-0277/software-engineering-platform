window.LESSONS.push({
  id: 'simple-forecasts',
  title: 'Simple forecasts',
  summary: 'Last year plus growth, moving averages, seasonal factors.',
  sections: [
    {
      heading: 'Everyone forecasts',
      html: `
<p>Whoever orders geraniums makes a forecast, even without a computer: "about as many as last year". A forecast isn't a prophecy. It is a calculation: <b>what happens if things go on as before?</b></p>
<p>Four simple methods, in the order in which you should try them:</p>
<ol><li><b>Naive</b>: the same as last time. Tomorrow like today.</li><li><b>Seasonal naive</b>: the same as in the same month last year.</li><li><b>Last year plus growth</b>: the same month last year × (1 + growth).</li><li><b>Level × season</b>: average of the last 12 months × seasonal factor.</li></ol>
<p>Every complicated method must beat number 2 or 3. Many don't.</p>
`
    },
    {
      heading: 'Where does the growth come from?',
      html: `
<p>The most delicate number. "+19%, as from 2024 to 2025"? Growth rarely stays the same. Look at</p>
<ul><li>the growth of the last months, not only of the last year</li><li>its <b>reason</b>: Online is still growing, but will it go on like that?</li><li>what you know: no more roadworks next spring, a second person at the till</li></ul>
<p>And split if the parts behave differently: forecast Online by itself, the shops by themselves, then add them up.</p>
`
    },
    {
      heading: 'What a method can\'t know',
      html: `
<p>No method knows about the new competitor, the late frost, or that you are planning a sale. So first calculate, then adjust by hand, <b>with a written reason</b>: "+5% in April, since the roadworks are over". Later you can check whether your reasons were any good.</p>
`,
      tip: 'Excel and Sheets have more: <code>FORECAST.LINEAR</code> for a straight line, in Excel also <code>FORECAST.ETS</code> with a season. Never use the straight line for data with a season.'
    }
  ],
  exercises: [
    {
      id: 'simple-forecasts-1',
      title: 'Order the spring stock',
      instructions: `<p>Omar orders the geraniums for spring 2027 now. How many plants per month?</p>
<ol><li><code>E2:E5</code>: the growth from 2024 to 2025 and <code>F2:F5</code> from 2025 to 2026.</li><li><code>C7</code>: the growth of the <b>whole</b> spring from 2025 to 2026.</li><li><code>G2:G5</code>: forecast 2027 = 2026 × (1 + <code>C7</code>), rounded to whole plants.</li><li><code>G6</code>: total. <code>G7</code>: with a safety margin of 10%, rounded <b>up</b> to whole trays of 24 (in plants).</li></ol>`,
      kind: 'sheet',
      sheet: `Month | 2024 | 2025 | 2026 | Growth 25 | Growth 26 | Forecast 2027
March | 126 | 159 | 146
April | 227 | 223 | 248
May | 277 | 302 | 304
June | 152 | 190 | 251
Total | =SUM(B2:B5) | =SUM(C2:C5) | =SUM(D2:D5)
Growth of the whole spring | |
!format E2:F5 0%
!format C7 0.0%
!width A 200
!width E 100
!width F 100
!width G 130
!input E2:G5
!input C7
!input G6:G7`,
      goals: [
      { t: 'Growth per month', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('E' + r, '=C' + r + '/B' + r + '-1') && h.is('F' + r, '=D' + r + '/C' + r + '-1'))); } },
      { t: 'Growth of the whole spring', f: function (s, h) { return (h.is('C7', '=SUM(D2:D5)/SUM(C2:C5)-1')); } },
      { t: 'The forecast per month', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('G' + r, '=ROUND(D' + r + '*SUM(D2:D5)/SUM(C2:C5),0)'))); } },
      { t: 'Total, and in trays', f: function (s, h) { return (h.is('G6', '=SUM(G2:G5)') && h.v('G7') % 24 === 0 && h.v('G7') >= h.v('G6') * 1.1 && h.v('G7') < h.v('G6') * 1.1 + 24 && h.f('G7')[0] === '='); } }
    ],
      ask: [
      { q: 'Why one growth for the whole spring, and not one for each month?', options: [['The months aren\'t known', 'They are in the table.'], ['It is less work', 'True, but not the main reason.'], ['The months jump from −8% to +32%. That is mostly noise and the weather, and one shouldn\'t carry it into the future', 'The larger number is steadier. You know this from Chapter 10.']], answer: 2 }
    ],
      hint: '<code>=CEILING(G6*1.1, 24)</code>',
      solution: `E2: =C2/B2-1
fill E2 to E3:E5
F2: =D2/C2-1
fill F2 to F3:F5
C7: =D6/C6-1
G2: =ROUND(D2*(1+$C$7),0)
fill G2 to G3:G5
G6: =SUM(G2:G5)
G7: =CEILING(G6*1.1,24)`
    },
    {
      id: 'simple-forecasts-2',
      title: 'The straight line',
      instructions: `<p>A colleague takes January to May 2026 (11,723 to 23,635), draws a line with <code>FORECAST.LINEAR</code> and gets $44,000 for December. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One can\'t forecast at all', why: 'One can, with the season.' },
      { text: 'Great prospects', why: 'December was at $16,157 last year.' },
      { text: 'The line takes spring for growth. With a season you need at least the same months of last year', why: 'January to May only shows the way uphill.' },
      { text: 'He should take more decimals', why: 'A wrong method doesn\'t get right by that.' }
    ],
      answer: 2,
      explain: 'A line through half a season goes to the moon.'
    }
  ],
  quiz: [
    { q: 'What is the first method you should try with monthly data and a season?', options: ['A neural network', 'The same month of last year, perhaps plus growth', 'A straight line', 'The average of all months'], answer: 1, explain: 'Everything else has to beat this first.' },
    { q: 'You change the forecast by hand by +8%. What do you always do?', options: ['Say nothing', 'Write down the reason, and check later whether it was right', 'Ask the computer again', 'Round up'], answer: 1, explain: 'This way, you learn how good your feeling is.' },
    { q: 'Online grows by 58%, the shops by 4%. How do you forecast?', options: ['With the average growth', 'Each part by itself, then add up', 'Only Online', 'With the larger number'], answer: 1, explain: 'The parts behave differently, and their weights are shifting.' }
  ],
  project:
  {
    id: 'simple-forecasts-p',
    title: 'The second half of the year',
    instructions: `<p>Rosa needs a forecast for July to December 2026.</p>
<ol><li><code>E2:E7</code>: the forecast: last year × (1 + <code>C10</code>). For the growth in <code>C10</code> you take the growth of the first half of 2026 (from <code>B10</code>, <code>B11</code>).</li><li><code>E8</code>: the total.</li><li><code>F2:F7</code>: a cautious version with half the growth. <code>F8</code>: its total.</li><li><code>C13</code>: write two sentences: the number for Rosa <b>with a range</b>, and the assumption it depends on most.</li></ol>`,
    kind: 'sheet',
    sheet: `Month | 2024 | 2025 | | Forecast | Cautious
July | 10430 | 13490
August | 11111 | 13432
September | 12839 | 15726
October | 13713 | 16299
November | 11153 | 15215
December | 13017 | 16157
Second half | =SUM(B2:B7) | =SUM(C2:C7)
.
First half 2026, growth | 106097 |
First half 2025 | 95588 |
.
For Rosa | |
!format B2:F8 #,##0
!format B10:B11 #,##0
!format C10 0.0%
!width A 200
!width C 330
!input E2:F8
!input C10
!input C13`,
    goals: [
    { t: 'The growth of the first half', f: function (s, h) { return (h.is('C10', '=B10/B11-1')); } },
    { t: 'The forecast', f: function (s, h) { return (['2', '3', '4', '5', '6', '7'].every((r) => h.is('E' + r, '=C' + r + '*B10/B11')) && h.is('E8', '=SUM(C2:C7)*B10/B11')); } },
    { t: 'The cautious version', f: function (s, h) { return (h.is('F2', '=C2*(1+(B10/B11-1)/2)') && h.is('F8', '=SUM(C2:C7)*(1+(B10/B11-1)/2)')); } },
    { t: 'Two sentences with a range', f: function (s, h) { return ((String(h.v('C13')).match(/\d[\d,.]*/g) || []).length >= 2 && String(h.v('C13')).length > 60); } }
  ],
    ask: [
    { q: 'The first half had the roadworks at Station Road. What does this mean for the growth?', options: [['The forecast is too high', 'The other way round.'], ['Nothing', 'They cost about $3,700.'], ['Without them it would have been about 15% instead of 11%. So the forecast is rather on the careful side', '(106,097 + 3,700) / 95,588.']], answer: 2 }
  ],
    solution: `C10: =B10/B11-1
E2: =C2*(1+$C$10)
fill E2 to E3:E7
E8: =SUM(E2:E7)
F2: =C2*(1+$C$10/2)
fill F2 to F3:F7
F8: =SUM(F2:F7)
C13: For the second half we expect about $100,000, probably between 95,000 and 105,000. It depends most of all on whether Online keeps growing.`
  }
});
