window.LESSONS.push({
  id: 'rates-weights',
  title: 'Rates, ratios and weights',
  summary: 'Weighted averages, percent and percentage points, and averages of averages.',
  sections: [
    {
      heading: 'From count to rate',
      html: `
<p>"Station Road had 9 returns, Online had 38." Which shop is worse? You can't say. You need the number <b>per</b> something: returns per 100 lines sold. This is a <b>rate</b>, and only with it can large and small shops be compared.</p>
<p>The most important question with a rate is about the lower number: <b>per what?</b> Returns per order, per piece or per customer are three different rates, and all three are called "return rate".</p>
`
    },
    {
      heading: 'The average of averages',
      html: `
<p>Three shops have conversion rates of 10%, 20% and 60%. Is the average 30%? Only if all three had the same number of visitors. If the shop with 60% had 5 visitors and the others 1,000 each, the real rate is 15%.</p>
<p>The rule: <b>add up the tops, add up the bottoms, then divide.</b> Or, which is the same, weight each rate by its bottom number:</p>
<p><code>=SUMPRODUCT(rate, visitors) / SUM(visitors)</code></p>
`
    },
    {
      heading: 'Percent or percentage points?',
      html: `
<p>The share of Online goes from 21% to 30%.</p>
<ul><li>That is <b>9 percentage points</b> more (30 − 21).</li><li>That is <b>43 percent</b> more (9 / 21).</li></ul>
<p>Both are right. Whoever wants to impress says 43%. Whoever wants to calm people down says 9 points. Write "from 21% to 30%", and nobody can misunderstand it.</p>
<p><b>Up and down aren't the same.</b> After −50% you need +100% to get back. And +20% followed by −20% isn't zero, but −4%.</p>
`,
      tip: 'With every percentage ask: percent <b>of what</b>? "50% more" of a base of 4 is 2.'
    }
  ],
  exercises: [
    {
      id: 'rates-weights-1',
      title: 'The return rate of the company',
      instructions: `<p>The table has lines sold and lines returned for each category.</p>
<ol><li><code>D2:D7</code>: the return rate for each category.</li><li><code>D8</code>: the return rate of the <b>whole company</b>, calculated correctly.</li><li><code>D9</code>: the simple average of the six rates, for comparison.</li><li><code>G2</code>: calculate D8 a second time with <code>SUMPRODUCT</code> from the rates and the lines.</li></ol>`,
      kind: 'sheet',
      sheet: `!data cats
!cell D1 rate
!cell A8 Company
!cell B8 =SUM(B2:B7)
!cell C8 =SUM(C2:C7)
!cell A9 Average of the rates
!cell F1 Check
!cell F2 With SUMPRODUCT
!format D2:D9 0.00%
!format G2 0.00%
!format B:C #,##0
!width A 160
!width F 150
!input D2:D9
!input G2`,
      data: { cats: function () { var H = {}; FERN.sales().forEach(function (s) { var c = H[s.category] = H[s.category] || { category: s.category, lines: 0, returned: 0 }; c.lines++; c.returned += s.returned; }); return Object.keys(H).sort().map(function (k) { return H[k]; }); } },
      goals: [
      { t: 'The six rates', f: function (s, h) { return (['D2', 'D3', 'D4', 'D5', 'D6', 'D7'].every((c) => h.is(c, '=C' + c[1] + '/B' + c[1]))); } },
      { t: 'The rate of the company from the totals', f: function (s, h) { return (h.is('D8', '=C8/B8')); } },
      { t: 'The simple average, for comparison', f: function (s, h) { return (h.is('D9', '=AVERAGE(D2:D7)')); } },
      { t: 'The same result with weights', f: function (s, h) { return (h.is('G2', '=C8/B8') && h.uses('G2', 'SUMPRODUCT')); } }
    ],
      hint: '<code>=SUMPRODUCT(D2:D7, B2:B7) / SUM(B2:B7)</code>',
      solution: `D2: =C2/B2
fill D2 to D3:D7
D8: =C8/B8
D9: =AVERAGE(D2:D7)
G2: =SUMPRODUCT(D2:D7,B2:B7)/SUM(B2:B7)`
    },
    {
      id: 'rates-weights-2',
      title: 'Right or wrong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Right', 'Wrong'],
      items: [
      { text: 'The share rose from 40% to 50%, so by 10 percentage points', bucket: 'Right', why: '50 − 40.' },
      { text: 'The share rose from 40% to 50%, so by 25 percent', bucket: 'Right', why: '10 of 40 is a quarter.' },
      { text: 'After −20%, you need +25% to get back', bucket: 'Right', why: '80 × 1.25 = 100.' },
      { text: 'First +10%, then −10%: the price is the same as before', bucket: 'Wrong', why: '100, 110, 99.' },
      { text: 'Shop A has 2% returns, shop B 4%: together 3%', bucket: 'Wrong', why: 'Only if both sold equally much.' },
      { text: 'Sales fell by 120%', bucket: 'Wrong', why: 'More than everything can\'t be lost. Profit could, since it can go below zero.' }
    ]
    }
  ],
  quiz: [
    { q: 'Shop A converts 10% of 1,000 visitors, shop B 50% of 10. What is the rate of both together?', options: ['30%', 'About 10.4%', '60%', '25%'], answer: 1, explain: '105 buyers of 1,010 visitors.' },
    { q: 'The rate rises from 2% to 3%. Which description is misleading if it stands alone?', options: ['"From 2% to 3%"', '"One percentage point more"', '"50% more"', '"3 instead of 2 of 100"'], answer: 2, explain: 'It is right, but nobody learns that the base is tiny.' },
    { q: 'What is always missing if somebody only says "38 returns"?', options: ['The date', 'The number that it refers to: 38 of how many?', 'The names', 'The average'], answer: 1, explain: 'Without the bottom number, no comparison is possible.' }
  ],
  project:
  {
    id: 'rates-weights-p',
    title: 'Three offers from Ida\'s e-mails',
    instructions: `<p>Ida sent three newsletters. In her report she writes: "On average, 12.0% of the readers clicked."</p>
<ol><li><code>D2:D4</code>: the click rate of each newsletter (clicks / opened).</li><li><code>B7</code>: Ida's average, as she calculated it.</li><li><code>B8</code>: the correct rate for all three together.</li><li><code>B9</code>: in <b>percentage points</b>, how far is Ida's number too high? Write it as a number, such as 3.2.</li><li><code>B10</code>: write a sentence that Ida can use, with the correct rate and the number of readers.</li></ol>`,
    kind: 'sheet',
    sheet: `Newsletter | Opened | Clicks | Click rate
Spring sale | 4200 | 210
New orchids | 1300 | 130
Only for florists | 100 | 21
.
Question | Answer
Average as Ida did it
Correct rate
Too high by (points)
Sentence
!format D2:D4 0.0%
!format B7:B8 0.0%
!format B9 0.0
!format B2:C4 #,##0
!width A 190
!width B 130
!input D2:D4
!input B7:B10`,
    goals: [
    { t: 'The three click rates', f: function (s, h) { return (h.is('D2', 0.05) && h.is('D3', 0.1) && h.is('D4', 0.21)); } },
    { t: 'Ida\'s average and the correct one', f: function (s, h) { return (h.is('B7', 0.12) && h.is('B8', 361 / 5600, { within: 0.0005 })); } },
    { t: 'The difference in points', f: function (s, h) { return (h.is('B9', 12 - 36100 / 5600, { within: 0.06 })); } },
    { t: 'The sentence names the correct rate and the 5,600 readers', f: function (s, h) { return (/6\.4/.test(String(h.v('B10'))) && /5,?600/.test(String(h.v('B10')))); } }
  ],
    hint: 'Correct: all clicks divided by all opened. For the points: <code>=(B7-B8)*100</code>.',
    solution: `D2: =C2/B2
fill D2 to D3:D4
B7: =AVERAGE(D2:D4)
B8: =SUM(C2:C4)/SUM(B2:B4)
B9: =(B7-B8)*100
B10: 6.4% of 5,600 readers clicked. Florists clicked most often (21%), but there were only 100 of them.`
  }
});
