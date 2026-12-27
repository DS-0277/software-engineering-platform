window.LESSONS.push({
  id: 'margins',
  title: 'Margins of error',
  summary: 'Confidence intervals in plain words, and what they don\'t say.',
  sections: [
    {
      heading: 'A number with a range',
      html: `
<p>You asked 100 random customers, and 30 of them want a bonus card. Do 30% of all customers want it? About. With another 100 it might have been 27 or 34.</p>
<p>How far off can it be? For shares there is a simple estimate: with <b>n</b> people asked, the margin is at most about <b>1 / √n</b>.</p>
<div class="tbl"><table><tr><th>Asked</th><th>Margin</th><th>30% then means</th></tr><tr><td>25</td><td>± 20 points</td><td>10% to 50%</td></tr><tr><td>100</td><td>± 10 points</td><td>20% to 40%</td></tr><tr><td>400</td><td>± 5 points</td><td>25% to 35%</td></tr><tr><td>1,000</td><td>± 3 points</td><td>27% to 33%</td></tr><tr><td>10,000</td><td>± 1 point</td><td>29% to 31%</td></tr></table></div>
<p>For half the margin you need <b>four times</b> as many people. That is why most surveys stop at about 1,000: after that, it only gets expensive.</p>
`
    },
    {
      heading: 'What "95%" really means',
      html: `
<p>The range is called a <b>confidence interval</b>, usually for 95%. In plain words: <i>this way of calculating catches the true value in 95 of 100 cases.</i> In 5 of 100 it misses, and you don't notice which ones these are.</p>
<p>Exact calculation for a share p: <code>1.96 × √(p × (1 − p) / n)</code>. For an average: <code>1.96 × standard deviation / √n</code>. In a sheet, <code>CONFIDENCE.T(0.05, standard deviation, n)</code> does it.</p>
`
    },
    {
      heading: 'What the range doesn\'t say',
      html: `
<ul><li>It covers <b>only chance</b>. If the wrong people were asked, the whole range lies in the wrong place, however narrow it is.</li><li>It isn't the range of the <b>single values</b>. "The average order is $26.87, ± $0.57" doesn't mean that orders lie between $26.30 and $27.44. They lie between $2 and $161.</li><li>The middle isn't "the true value". Everything in the range is possible, the middle a bit more than the ends.</li></ul>
`,
      tip: 'In a report: "about 30% (between 21% and 39%), 100 people asked". Three numbers, one short sentence, and everybody knows how firm the ground is.'
    }
  ],
  exercises: [
    {
      id: 'margins-1',
      title: 'How exact are Ida\'s surveys?',
      instructions: `<p>Three small surveys with the question "Would you use a bonus card?".</p>
<ol><li><code>D</code>: the share of yes.</li><li><code>E</code>: the margin: <code>1.96 * SQRT(p*(1-p)/n)</code>.</li><li><code>F</code> and <code>G</code>: lower and upper end.</li><li><code>B7</code>: how many people would have to be asked for a margin of ± 3 points, with a share of about 30%? Rounded up. The formula turned around: <code>n = 1.96² × p × (1 − p) / margin²</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `Survey | Asked | Yes | Share | Margin | From | To
In the shop | 40 | 14
By e-mail | 250 | 68
On the parcel | 900 | 288
.
.
Needed for 3 points
!format D2:G4 0.0%
!format B7 #,##0
!width A 180
!input D2:G4
!input B7`,
      goals: [
      { t: 'The three shares', f: function (s, h) { return (h.is('D2', 0.35) && h.is('D3', 68 / 250) && h.is('D4', 0.32)); } },
      { t: 'The margins', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('E' + r, '=1.96*SQRT((C' + r + '/B' + r + ')*(1-C' + r + '/B' + r + ')/B' + r + ')', { within: 0.0006 }))); } },
      { t: 'The ranges', f: function (s, h) { return (h.v('E2') > 0 && ['2', '3', '4'].every((r) => Math.abs(h.v('F' + r) - (h.v('D' + r) - h.v('E' + r))) < 1e-6 && Math.abs(h.v('G' + r) - (h.v('D' + r) + h.v('E' + r))) < 1e-6)); } },
      { t: 'The number needed for ± 3 points', f: function (s, h) { return (h.is('B7', '=ROUNDUP(1.96^2*0.3*0.7/0.03^2,0)')); } }
    ],
      ask: [
      { q: 'Shop 35%, e-mail 27%. Do shop customers want the card more?', options: [['Not proven: the range of the shop goes from about 20% to 50% and covers the other one completely', '40 answers are too few for this question.'], ['No, e-mail customers want it more', 'The numbers don\'t say that either.'], ['Yes, by 8 points', 'Look at the two ranges.']], answer: 0 }
    ],
      hint: '<code>=1.96^2*0.3*0.7/0.03^2</code>, with <code>ROUNDUP(..., 0)</code> around it.',
      solution: `D2: =C2/B2
fill D2 to D3:D4
E2: =1.96*SQRT(D2*(1-D2)/B2)
fill E2 to E3:E4
F2: =D2-E2
fill F2 to F3:F4
G2: =D2+E2
fill G2 to G3:G4
B7: =ROUNDUP(1.96^2*0.3*0.7/0.03^2,0)`
    },
    {
      id: 'margins-2',
      title: 'Half as wide',
      instructions: `<p>A survey of 400 people has a margin of ± 5 points. The boss wants ± 2.5 points. How many more must be asked?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It doesn\'t work with surveys', why: 'It does, but it gets expensive.' },
      { text: '400 more, so twice as many', why: 'Then the margin is ± 3.5 points.' },
      { text: '1,200 more, so four times as many in total', why: 'The root: half the margin, four times the number.' },
      { text: '200 more', why: 'Then it hardly changes.' }
    ],
      answer: 2,
      explain: '1/√400 = 5%, 1/√1600 = 2.5%.'
    }
  ],
  quiz: [
    { q: '1,000 random people, 45% say yes. Roughly where does the true value lie?', options: ['Exactly at 45%', 'Between about 42% and 48%', 'Between 0% and 100%', 'Between 35% and 55%'], answer: 1, explain: '1/√1000 is about 3 points.' },
    { q: 'What does the margin of error not include?', options: ['Chance', 'The number of people asked', 'The mistake of having asked the wrong people', 'The share'], answer: 2, explain: 'It assumes that the soup was stirred.' },
    { q: '"Average order $26.87 ± $0.57." What does it mean?', options: ['Orders cost between $26.30 and $27.44', 'The average of all orders very probably lies between $26.30 and $27.44', '57 cents are missing', '95% of the customers spend $26.87'], answer: 1, explain: 'It is about the average, not about single orders.' }
  ],
  project:
  {
    id: 'margins-p',
    title: 'A range for the average order',
    instructions: `<p>You take 50 random orders of Station Road. Rosa asks: "How much does a customer there spend on average?"</p>
<ol><li><code>E2</code>: average. <code>E3</code>: standard deviation. <code>E4</code>: number.</li><li><code>E5</code>: the margin with <code>CONFIDENCE.T</code>.</li><li><code>E6</code> and <code>E7</code>: from and to.</li><li><code>E8</code>: write the sentence for Rosa with rounded numbers.</li></ol>`,
    kind: 'sheet',
    sheet: `# Orders
!data sample
!cell D1 Question
!cell E1 Answer
!cell D2 Average
!cell D3 Standard deviation
!cell D4 Number of orders
!cell D5 Margin (95%)
!cell D6 From
!cell D7 To
!cell D8 Sentence for Rosa
!format B 0.00
!format E2:E3 0.00
!format E5:E7 0.00
!width D 180
!width E 160
!input E2:E8`,
    data: { sample: function () { var L = FERN.orderList('2026-01-01', '2026-06-30').filter(function (o) { return o.shop === 'Station Road'; }); return L.filter(function (o, i) { return i % 9 === 4; }).slice(0, 50).map(function (o) { return { order: o.order_id, amount: o.amount }; }); } },
    goals: [
    { t: 'Average, standard deviation and number', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B51)') && h.is('E3', '=STDEV.S(B2:B51)') && h.is('E4', '=COUNT(B2:B51)')); } },
    { t: 'The margin', f: function (s, h) { return (h.is('E5', '=CONFIDENCE.T(0.05,STDEV.S(B2:B51),50)', { within: 0.15 })); } },
    { t: 'From and to', f: function (s, h) { return (Math.abs(h.v('E6') - (h.v('E2') - h.v('E5'))) < 1e-6 && Math.abs(h.v('E7') - (h.v('E2') + h.v('E5'))) < 1e-6 && h.v('E5') > 0); } },
    { t: 'The sentence names both ends as whole dollars', f: function (s, h) { return (typeof h.v('E8') === 'string' && h.v('E8').includes(String(Math.round(h.v('E6')))) && h.v('E8').includes(String(Math.round(h.v('E7'))))); } }
  ],
    ask: [
    { q: 'You have all 479 orders in the database, with an average of $28.05. Is it inside your range?', options: [['No, the range is only valid for the 50', 'The range is a statement about the whole, made from the 50.'], ['That can\'t be compared', 'It is the test for the whole method.'], ['Yes, and the way of calculating promises exactly this for 95 of 100 samples', 'You can check it here because you know everything. In a survey you couldn\'t.']], answer: 2 }
  ],
    hint: '<code>=CONFIDENCE.T(0.05, E3, E4)</code>. The sentence can also be a formula: <code>="Between $"&amp;ROUND(E6,0)&amp;" and $"&amp;ROUND(E7,0)&amp;"."</code>',
    solution: `E2: =AVERAGE(B2:B51)
E3: =STDEV.S(B2:B51)
E4: =COUNT(B2:B51)
E5: =CONFIDENCE.T(0.05,E3,E4)
E6: =E2-E5
E7: =E2+E5
E8: ="A customer spends about $"&ROUND(E2,0)&" on average (between $"&ROUND(E6,0)&" and $"&ROUND(E7,0)&", from 50 random orders)."`
  }
});
