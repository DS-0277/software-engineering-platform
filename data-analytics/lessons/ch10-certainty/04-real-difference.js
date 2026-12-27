window.LESSONS.push({
  id: 'real-difference',
  title: 'Is the difference real?',
  summary: 'Comparing two groups, and large enough to matter or only large enough to notice.',
  sections: [
    {
      heading: 'Two shelves',
      html: `
<p>Omar puts lavender on a shelf by the window in one half of the shops and at the till in the other. Result: 10% of the customers at the window buy some, 13% at the till. Is the till better, or was it chance?</p>
<p>The trick is to turn the question around: <b>suppose the shelf made no difference at all. How often would chance alone give a gap this large?</b> If this would happen all the time, you have learnt nothing. If it would practically never happen, the shelf probably does matter.</p>
<p>This "how often by chance?" is the <b>p-value</b>. p = 0.30 means: in 30 of 100 cases even without any difference. p = 0.01: only in 1 of 100.</p>
`
    },
    {
      heading: 'Two questions, not one',
      html: `
<p>Below 5% one traditionally says "statistically significant". It is a convention, not a law of nature. And it only answers the <b>first</b> of two questions:</p>
<ol><li><b>Can it be chance?</b> (the p-value)</li><li><b>Is it large enough to matter?</b> (the size of the difference, with its range)</li></ol>
<p>With a million visitors, a difference of 0.05 points is "significant", and nobody cares about it. With 40 visitors, a difference of 10 points may be chance, although it would be very important.</p>
<p>So always report the <b>size with its range</b>, not only "significant".</p>
`
    },
    {
      heading: 'The quick test for two shares',
      html: `
<p>The margin for the <b>difference</b> of two shares: <code>1.96 × √( p1(1−p1)/n1 + p2(1−p2)/n2 )</code>.</p>
<p>If the difference is larger than this margin, 0 isn't in the range. Then chance alone is an unlikely explanation. If 0 lies within the range, it could be chance.</p>
<p><b>What p is not:</b> p = 0.03 doesn't mean "with 97% certainty, the till is better". It only says how rarely chance would do this. And "not significant" doesn't mean "no difference", but "we can't see it with this data".</p>
`,
      tip: 'Whoever tests 20 things finds one "significant" result on average, even if nothing is true. Ask how many comparisons were made before this one was shown to you.'
    }
  ],
  exercises: [
    {
      id: 'real-difference-1',
      title: 'Window or till?',
      instructions: `<p>Two groups of customers: 480 passed the shelf at the window, 520 the one at the till.</p>
<ol><li><code>D2</code> and <code>D3</code>: the share of buyers.</li><li><code>B6</code>: the difference in shares (till minus window).</li><li><code>B7</code>: the margin for the difference.</li><li><code>B8</code> and <code>B9</code>: from and to.</li><li><code>B10</code>: "could be chance" if 0 lies between them, otherwise "probably real".</li></ol>`,
      kind: 'sheet',
      sheet: `Place | Customers | Bought | Share
Window | 480 | 48
Till | 520 | 68
.
Question | Answer
Difference
Margin
From
To
Verdict
!format D2:D3 0.0%
!format B6:B9 0.0%
!width A 150
!width B 140
!input D2:D3
!input B6:B10`,
      goals: [
      { t: 'The two shares', f: function (s, h) { return (h.is('D2', 0.1) && h.is('D3', 68 / 520)); } },
      { t: 'Difference and margin', f: function (s, h) { return (h.is('B6', 68 / 520 - 0.1) && h.is('B7', '=1.96*SQRT(C2/B2*(1-C2/B2)/B2+C3/B3*(1-C3/B3)/B3)', { within: 0.0003 })); } },
      { t: 'From and to', f: function (s, h) { return (Math.abs(h.v('B8') - (h.v('B6') - h.v('B7'))) < 1e-9 && Math.abs(h.v('B9') - (h.v('B6') + h.v('B7'))) < 1e-9 && h.v('B7') > 0); } },
      { t: 'The verdict comes from a formula', f: function (s, h) { return (h.f('B10')[0] === '=' && h.v('B10') === 'could be chance'); } }
    ],
      ask: [
      { q: 'What do you recommend to Omar?', options: [['Leave the lavender at the window, there is no difference.', 'You don\'t know that. The range goes from slightly below 0 to 7 points.'], ['The till looks better, but it isn\'t certain yet. Go on for three more weeks, it costs nothing.', 'The decision is easy to undo, and more data makes the range narrower.'], ['Move everything to the till at once, 13 is more than 10.', 'It may even turn out right. But you would sell a guess as a finding.']], answer: 1 }
    ],
      hint: '<code>=IF(AND(B8&lt;0, B9&gt;0), "could be chance", "probably real")</code>',
      solution: `D2: =C2/B2
fill D2 to D3:D3
B6: =D3-D2
B7: =1.96*SQRT(D2*(1-D2)/B2+D3*(1-D3)/B3)
B8: =B6-B7
B9: =B6+B7
B10: =IF(AND(B8<0,B9>0),"could be chance","probably real")`
    },
    {
      id: 'real-difference-2',
      title: 'Four combinations',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Real, but doesn\'t matter', 'Real and important', 'Unclear, but perhaps important', 'Unclear, and it hardly matters'],
      items: [
      { text: '2 million visitors, 4.00% against 4.06%, p = 0.003', bucket: 'Real, but doesn\'t matter', why: 'Surely there, but tiny.' },
      { text: 'Parcels arrive 4 minutes earlier with the new service, p < 0.001', bucket: 'Real, but doesn\'t matter', why: 'Nobody notices.' },
      { text: '40,000 visitors, 3% against 4%, p < 0.001', bucket: 'Real and important', why: 'A third more buyers.' },
      { text: '60 visitors, 5% against 12%, p = 0.2', bucket: 'Unclear, but perhaps important', why: 'It would be great, but there are too few to know.' },
      { text: '500 visitors, 10.0% against 10.4%, p = 0.8', bucket: 'Unclear, and it hardly matters', why: 'Leave it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does p = 0.04 mean?', options: ['The difference is 4%', 'With 96% certainty the new version is better', 'If there were no real difference, chance would give such a gap in about 4 of 100 cases', '4 of 100 customers are wrong'], answer: 2, explain: 'It is a statement about chance, not about the truth of your idea.' },
    { q: '"Not significant" means:', options: ['There is no difference', 'With this data, a difference can\'t be told apart from chance', 'The test was done badly', 'The difference is small'], answer: 1, explain: 'Absence of proof isn\'t proof of absence.' },
    { q: '3 million visitors, a difference of 0.02 points, p < 0.01. What do you ask next?', options: ['For more visitors', 'Whether 0.02 points are worth anything', 'For a new test', 'Whether p can be lowered'], answer: 1, explain: 'Being certain and being important are two different things.' }
  ],
  project:
  {
    id: 'real-difference-p',
    title: 'Averages: do Instagram customers spend more?',
    instructions: `<p>Ida claims that customers from Instagram spend more per order than those from the search engine. The sheet has 60 random orders of each group.</p>
<ol><li><code>E2:F3</code>: average and standard deviation for both groups.</li><li><code>E4</code>: the difference (Instagram minus search).</li><li><code>E5</code>: the margin: <code>1.96 * SQRT(s1^2/n1 + s2^2/n2)</code>.</li><li><code>E6</code>: the p-value with <code>=T.TEST(A2:A61, B2:B61, 2, 3)</code>.</li><li><code>E7</code>: your verdict in one sentence, with the word "chance" or "real".</li></ol>`,
    kind: 'sheet',
    sheet: `# Orders
!data two
!cell D1 Question
!cell E1 Instagram
!cell F1 Search
!cell D2 Average
!cell D3 Standard deviation
!cell D4 Difference
!cell D5 Margin
!cell D6 p-value
!cell D7 Verdict
!format A:B 0.00
!format E2:F5 0.00
!format E6 0.000
!width D 170
!width E 130
!input E2:F3
!input E4:E7`,
    data: { two: function () { var C = {}; FERN.tables().customers.forEach(function (c) { C[c.customer_id] = c.channel; }); var L = FERN.orderList('2025-07-01', '2026-06-30'), f = function (ch) { return L.filter(function (o) { return C[o.customer_id] === ch; }).filter(function (o, i) { return i % 11 === 3; }).slice(0, 60); }, a = f('Instagram'), b = f('Search'); return a.map(function (o, i) { return { instagram: o.amount, search: b[i].amount }; }); } },
    goals: [
    { t: 'Averages and standard deviations', f: function (s, h) { return (h.is('E2', '=AVERAGE(A2:A61)') && h.is('F2', '=AVERAGE(B2:B61)') && h.is('E3', '=STDEV.S(A2:A61)') && h.is('F3', '=STDEV.S(B2:B61)')); } },
    { t: 'Difference and margin', f: function (s, h) { return (h.is('E4', '=AVERAGE(A2:A61)-AVERAGE(B2:B61)') && h.is('E5', '=1.96*SQRT(STDEV.S(A2:A61)^2/60+STDEV.S(B2:B61)^2/60)')); } },
    { t: 'The p-value', f: function (s, h) { return (h.is('E6', '=T.TEST(A2:A61,B2:B61,2,3)', { within: 0.002 })); } },
    { t: 'A verdict in words', f: function (s, h) { return (/chance|real/i.test(String(h.v('E7')))); } }
  ],
    ask: [
    { q: 'The p-value is well above 0.05. What may Ida write?', options: [['"Instagram customers spend more."', 'The data doesn\'t support this.'], ['"Both groups spend the same."', 'This isn\'t proven either.'], ['"In 120 orders, no clear difference can be seen."', 'This is exactly what is known.']], answer: 2 }
  ],
    hint: 'In <code>T.TEST</code>, the 2 stands for "in both directions" and the 3 for "the spreads may differ".',
    solution: `E2: =AVERAGE(A2:A61)
F2: =AVERAGE(B2:B61)
E3: =STDEV.S(A2:A61)
F3: =STDEV.S(B2:B61)
E4: =E2-F2
E5: =1.96*SQRT(E3^2/60+F3^2/60)
E6: =T.TEST(A2:A61,B2:B61,2,3)
E7: =IF(E6<0.05,"Probably real","Could easily be chance")`
  }
});
