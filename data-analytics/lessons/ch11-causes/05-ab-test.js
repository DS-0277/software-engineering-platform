window.LESSONS.push({
  id: 'ab-test',
  title: 'Reading an A/B test',
  summary: 'What a fair test needs, and reading a result that someone else produced.',
  sections: [
    {
      heading: 'The strongest of all comparisons',
      html: `
<p>In an <b>A/B test</b> every visitor is given version A or version B <b>by chance</b>. Because chance decides, both groups are alike in everything else: just as many garden lovers, just as many rainy days. If B sells more in the end, only two explanations are left: B is better, or it was luck. And how likely luck is can be calculated.</p>
<p>What a fair test needs:</p>
<ol><li><b>Chance</b> decides who sees what. Not "A in the morning, B in the evening".</li><li><b>At the same time.</b> Not "A in May, B in June".</li><li><b>One difference.</b> If the picture and the price change at once, nobody knows what worked.</li><li><b>One measure, fixed beforehand.</b> Such as: share of visitors who buy.</li><li><b>A length, fixed beforehand.</b> At least one or two full weeks, because of the weekdays.</li></ol>
`
    },
    {
      heading: 'Reading a result',
      html: `
<div class="tbl"><table><tr><th>Version</th><th>Visitors</th><th>Buyers</th><th>Rate</th></tr><tr><td>A (old)</td><td>4,980</td><td>199</td><td>4.0%</td></tr><tr><td>B (new)</td><td>5,020</td><td>251</td><td>5.0%</td></tr></table></div>
<p>Read in this order:</p>
<ol><li><b>Are the groups about equal in size?</b> 4,980 and 5,020: fine. With 4,400 and 5,600, something is wrong with the distribution, and the rest is worthless.</li><li><b>How large is the difference?</b> One percentage point, a quarter more buyers.</li><li><b>How wide is the range?</b> With the formula from Chapter 10: between about 0.2 and 1.8 points. 0 isn't in it.</li><li><b>Is it worth it?</b> What does one point more bring in dollars, and what does version B cost?</li><li><b>What about the other numbers?</b> Returns, average order, complaints. B may sell more and still earn less.</li></ol>
`
    },
    {
      heading: 'The traps',
      html: `
<ul><li><b>Peeking.</b> Whoever looks every day and stops as soon as it is "significant" finds a winner far too often, even if A and B are the same.</li><li><b>Many measures.</b> With 20 numbers, one is "significant" by chance.</li><li><b>Slicing.</b> "Overall nothing, but for women over 50 on Tuesdays B wins!" This is a new question, not an answer.</li><li><b>The novelty.</b> People click on new things because they are new. After three weeks it is over.</li></ul>
<p>How to plan such tests yourself, including the number of visitors you need, comes in the course Data Science.</p>
`,
      tip: '"No difference" is a result, too. It saves the company from rebuilding something that brings nothing.'
    }
  ],
  exercises: [
    {
      id: 'ab-test-1',
      title: 'Check the shop page test',
      instructions: `<p>Ida's agency reports: "Version B wins by 15%! Please pay for the redesign."</p>
<ol><li><code>D2:D3</code>: the rates. <code>B6</code>: the difference in shares (B − A).</li><li><code>B7</code>: the margin: <code>1.96 * SQRT(...)</code> as in Chapter 10.</li><li><code>B8</code> and <code>B9</code>: from and to.</li><li><code>B10</code>: how many additional orders per 1,000 visitors is that at the best guess?</li></ol>`,
      kind: 'sheet',
      sheet: `Version | Visitors | Buyers | Rate
A | 1210 | 48
B | 1190 | 54
.
Question | Answer
Difference
Margin
From
To
More orders per 1,000 visitors
!format D2:D3 0.00%
!format B6:B9 0.00%
!format B10 0.0
!width A 230
!input D2:D3
!input B6:B10`,
      goals: [
      { t: 'Both rates and the difference', f: function (s, h) { return (h.is('D2', 48 / 1210) && h.is('D3', 54 / 1190) && h.is('B6', 54 / 1190 - 48 / 1210)); } },
      { t: 'The margin', f: function (s, h) { return (h.is('B7', '=1.96*SQRT(C2/B2*(1-C2/B2)/B2+C3/B3*(1-C3/B3)/B3)', { within: 0.0001 })); } },
      { t: 'From and to', f: function (s, h) { return (h.v('B7') > 0 && Math.abs(h.v('B8') - (h.v('B6') - h.v('B7'))) < 1e-9 && Math.abs(h.v('B9') - (h.v('B6') + h.v('B7'))) < 1e-9); } },
      { t: 'Additional orders per 1,000 visitors', f: function (s, h) { return (h.is('B10', '=(C3/B3-C2/B2)*1000')); } }
    ],
      ask: [
      { q: 'What do you advise?', options: [['Throw B away.', 'The data doesn\'t say that either.'], ['Pay: 15% more is great.', 'The range goes from about −1 to +2 points. B may even be worse.'], ['Don\'t pay yet. The result fits "15% better" as well as "no difference". Let the test run on.', 'Six buyers more is all that the 15% consist of.']], answer: 2 }
    ],
      hint: '<code>=1.96*SQRT(D2*(1-D2)/B2 + D3*(1-D3)/B3)</code>',
      solution: `D2: =C2/B2
fill D2 to D3:D3
B6: =D3-D2
B7: =1.96*SQRT(D2*(1-D2)/B2+D3*(1-D3)/B3)
B8: =B6-B7
B9: =B6+B7
B10: =B6*1000`
    },
    {
      id: 'ab-test-2',
      title: 'Fair or unfair?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fair', 'Unfair'],
      items: [
      { text: 'Every visitor is given A or B by chance and keeps this version', bucket: 'Fair', why: 'Exactly like this.' },
      { text: 'The test runs for 14 days, as decided beforehand', bucket: 'Fair', why: 'Both weekends are in it.' },
      { text: 'A is shown in Harbour Street, B in Station Road', bucket: 'Unfair', why: 'Two shops with different customers.' },
      { text: 'The test is stopped on the third day, because B is just ahead', bucket: 'Unfair', why: 'Peeking.' },
      { text: 'Regular customers see A, new ones B', bucket: 'Unfair', why: 'The groups differ in more than the version.' },
      { text: 'B has a new picture and free delivery', bucket: 'Unfair', why: 'Two changes at once.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is chance used to decide who sees A or B?', options: ['It is quicker', 'So that both groups are alike in everything else', 'So that it looks fair', 'Because the visitors want it'], answer: 1, explain: 'Then the version is the only difference left.' },
    { q: 'On day 3, B is "significantly" ahead. The test is planned for 14 days. What do you do?', options: ['Stop and introduce B', 'Let it run until the end', 'Stop and start again', 'Give more visitors to B'], answer: 1, explain: 'Whoever stops at the first lucky moment finds winners everywhere.' },
    { q: 'Groups of 5,000 and 3,900, although 50:50 was planned. What does this mean?', options: ['Bad luck', 'The distribution is broken, so the result can\'t be trusted', 'The smaller group is more precise', 'Nothing'], answer: 1, explain: 'Chance would never miss 50:50 by that much here.' }
  ],
  project:
  {
    id: 'ab-test-p',
    title: 'Ship it?',
    instructions: `<p>A test of a new basket page ran for 14 days, with chance deciding. The result:</p>
<div class="tbl"><table><tr><th></th><th>A (old)</th><th>B (new)</th></tr><tr><td>Visitors</td><td>20,110</td><td>19,960</td></tr><tr><td>Orders</td><td>804 (4.0%)</td><td>898 (4.5%)</td></tr><tr><td>Average order</td><td>$27.10</td><td>$25.90</td></tr><tr><td>Returned</td><td>3.0%</td><td>3.1%</td></tr></table></div>
<p>The difference in the order rate lies between 0.1 and 0.9 points. Write a recommendation for Rosa.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Recommendation in one sentence', placeholder: '...', rows: 4 }, { label: 'The calculation: sales per 1,000 visitors', placeholder: 'A: ... B: ...', rows: 4 }, { label: 'What is certain, and what isn\'t', placeholder: '...', rows: 4 }, { label: 'What we watch after the change', placeholder: '...', rows: 4 }],
    checklist: ['The recommendation comes first', 'Sales per 1,000 visitors were calculated for both (rate × average order)', 'The lower average order is mentioned', 'It says what would make you go back to A'],
    model: `<p><b>Recommendation.</b> Introduce B: more visitors order, and despite the smaller baskets it brings about 7% more sales.</p>
<p><b>The calculation.</b> A: 1,000 × 4.0% × $27.10 = $1,084. B: 1,000 × 4.5% × $25.90 = $1,166. Difference: about $80 per 1,000 visitors.</p>
<p><b>Certain or not.</b> That B brings more orders is well supported (between 0.1 and 0.9 points more). How much more is open: at the lower end, almost nothing would be left of the additional sales, because of the smaller average order. The returns are the same within the normal range.</p>
<p><b>What we watch.</b> Average order and sales per 1,000 visitors in the next four weeks. If the sales per 1,000 visitors fall below $1,084, we look at it again.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
