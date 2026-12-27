window.LESSONS.push({
  id: 'noise',
  title: 'Noise',
  summary: 'Why numbers move when nothing has changed.',
  sections: [
    {
      heading: 'The same week, a hundred times',
      html: `
<p>On Monday 21 people come into the shop, a week later 34, then 26. What has changed? Perhaps nothing at all. Every person decides for themselves whether to come today. Added up, this gives a different number each time, even if the shop, the prices and the weather are exactly the same.</p>
<p>This restlessness without a reason is called <b>noise</b>. What really has changed is the <b>signal</b>. An analyst spends half of the working life telling the two apart.</p>
`
    },
    {
      heading: 'How large is normal noise?',
      html: `
<p>For <b>counts</b> (orders, visitors, returns) there is a surprisingly simple rule of thumb: the usual ups and downs are about the <b>square root</b> of the number.</p>
<div class="tbl"><table><tr><th>Expected</th><th>Usual swing (root)</th><th>Two thirds of the weeks</th><th>In percent</th></tr><tr><td>25</td><td>5</td><td>20 to 30</td><td>20%</td></tr><tr><td>100</td><td>10</td><td>90 to 110</td><td>10%</td></tr><tr><td>400</td><td>20</td><td>380 to 420</td><td>5%</td></tr><tr><td>10,000</td><td>100</td><td>9,900 to 10,100</td><td>1%</td></tr></table></div>
<p>Look at the last column. <b>The larger the number, the calmer it is in percent.</b> A small shop has wild percentages, a large one has calm ones, even if both are run equally well.</p>
`
    },
    {
      heading: 'What you do with it',
      html: `
<ul><li>Before you explain a change, ask: is it larger than about <b>twice</b> the usual swing? If not, "within the normal range" is a complete answer.</li><li>Look at the last 10 to 20 values, not only at the last one. How often did it jump like this before?</li><li>Don't invent reasons. People find a story for every number: the weather, the football match, the new poster. If the number had gone the other way, there would be a story for that, too.</li></ul>
`,
      tip: 'Add the usual range to your report as a grey band. Then everybody sees by themselves whether a point is worth a talk.'
    }
  ],
  exercises: [
    {
      id: 'noise-1',
      title: 'Which weeks deserve a talk?',
      instructions: `<p>Orders of the last 12 weeks at Mill Lane. Nothing special happened in the first 8 weeks; they show what is normal.</p>
<ol><li><code>E2</code>: the average of weeks 1 to 8. <code>E3</code>: the usual swing, the square root of it.</li><li><code>E4</code> and <code>E5</code>: the lower and upper limit, average ± 2 × swing.</li><li><code>C2:C13</code>: "talk" for weeks outside the limits, otherwise "normal".</li></ol>`,
      kind: 'sheet',
      sheet: `Week | Orders | Verdict | Question | Answer
1 | 38 | | Average of weeks 1 to 8
2 | 44 | | Usual swing
3 | 31 | | Lower limit
4 | 36 | | Upper limit
5 | 41
6 | 29
7 | 39
8 | 34
9 | 45
10 | 28
11 | 57
12 | 40
!format E2:E5 0.0
!width D 200
!input C2:C13
!input E2:E5`,
      goals: [
      { t: 'Average and swing', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B9)') && h.is('E3', '=SQRT(AVERAGE(B2:B9))')); } },
      { t: 'The two limits', f: function (s, h) { return (h.is('E4', '=AVERAGE(B2:B9)-2*SQRT(AVERAGE(B2:B9))') && h.is('E5', '=AVERAGE(B2:B9)+2*SQRT(AVERAGE(B2:B9))')); } },
      { t: 'Exactly one week deserves a talk', f: function (s, h) { return (h.vals('C2:C13').join() === 'normal,normal,normal,normal,normal,normal,normal,normal,normal,normal,talk,normal'); } }
    ],
      ask: [
      { q: 'Milo has already found a reason for the 28 orders in week 10: "It was raining." What do you say?', options: [['"Good, then I\'ll write that down."', 'It may have rained in week 3 as well, when 31 came.'], ['"28 is within the normal range. A reason isn\'t needed, and we can\'t prove one."', 'The rain may be true. The number doesn\'t show it.'], ['"Rain has no influence."', 'You don\'t know that either.']], answer: 1 }
    ],
      hint: '<code>=IF(OR(B2&lt;$E$4, B2&gt;$E$5), "talk", "normal")</code>',
      solution: `E2: =AVERAGE(B2:B9)
E3: =SQRT(E2)
E4: =E2-2*E3
E5: =E2+2*E3
C2: =IF(OR(B2<$E$4,B2>$E$5),"talk","normal")
fill C2 to C3:C13`
    },
    {
      id: 'noise-2',
      title: 'Signal or noise?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Probably noise', 'Probably signal'],
      items: [
      { text: 'Returns went from 4 to 6 this week. "Up 50%!"', bucket: 'Probably noise', why: 'The root of 4 is 2. Everything between 0 and 8 is normal.' },
      { text: '412 orders instead of 400', bucket: 'Probably noise', why: 'The usual swing is 20.' },
      { text: 'One bad review after ten good ones', bucket: 'Probably noise', why: 'One is one.' },
      { text: '300 instead of 400 orders', bucket: 'Probably signal', why: 'Five times the usual swing.' },
      { text: 'Nine weeks in a row below the average', bucket: 'Probably signal', why: 'Like nine times tails. Each by itself is normal, all together aren\'t.' },
      { text: 'Zero online orders for a whole Saturday', bucket: 'Probably signal', why: 'With 15 expected, zero practically never happens by chance. Check whether the page works.' }
    ]
    }
  ],
  quiz: [
    { q: 'On average 100 parcels arrive per day. Today it is 108. What is that?', options: ['An upward trend', 'A normal swing: about 90 to 110 on most days', 'A mistake', '8% growth'], answer: 1, explain: 'The root of 100 is 10.' },
    { q: 'Why do small shops have wilder percentages than large ones?', options: ['They are run worse', 'The usual swing is larger compared with a small number', 'They have fewer products', 'Because of the location'], answer: 1, explain: '5 of 25 are 20%, 100 of 10,000 are 1%.' },
    { q: 'When is "within the normal range" a good answer?', options: ['Never, the boss wants a reason', 'Only for good news', 'Whenever the change is no larger than what happens anyway', 'If one has no time'], answer: 2, explain: 'It saves everybody the search for a reason that doesn\'t exist.' }
  ],
  project:
  {
    id: 'noise-p',
    title: 'The Monday message',
    instructions: `<p>Every Monday Rosa gets a number: orders last week, and the change against the week before. Every Monday she calls somebody: "Why 14% less?"</p>
<p>The usual week has 150 orders. Design a better message for her. It should tell her when she needs to call, and when not.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is normal?', placeholder: 'About 150, usual swing ...', rows: 4 }, { label: 'The new message, for a normal week (example: 141 orders)', placeholder: '...', rows: 4 }, { label: 'The new message for an unusual week (example: 108 orders)', placeholder: '...', rows: 4 }, { label: 'What do you tell Rosa about why it changes?', placeholder: '...', rows: 4 }],
    checklist: ['The usual swing is about 12 (the root of 150), the normal range about 126 to 174', 'The normal message contains no percentage that worries her for nothing', 'The unusual one says what is being done and until when', 'The explanation has no word that Rosa has to look up'],
    model: `<p><b>What is normal?</b> About 150, usual swing 12. So nearly every week lies between 126 and 174 as long as nothing changes.</p>
<p><b>Normal week.</b> "Orders last week: 141. Normal range: 126 to 174. Nothing to do."</p>
<p><b>Unusual week.</b> "Orders last week: 108. That is clearly below the normal range (126 to 174). Online is as always, the drop comes from Harbour Street. I'm checking till and opening hours and will write by Tuesday noon."</p>
<p><b>To Rosa.</b> "A shop is a bit like rolling dice: the number is different every week, even if we do everything the same. If we look for a reason each time, we find one each time, and most of them are wrong. With the range you see at once when it's worth it."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
