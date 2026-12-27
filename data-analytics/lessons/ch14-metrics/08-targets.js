window.LESSONS.push({
  id: 'targets',
  title: 'Targets',
  summary: 'Setting them, and what happens when people chase the number.',
  sections: [
    {
      heading: 'A good target',
      html: `
<p>A target needs four parts: <b>metric, value, date, and why this value</b>. "More sales" isn't one. "Station Road reaches $3,100 in June, because this is last June plus 6%" is.</p>
<p>Where does the value come from?</p>
<ul><li><b>History</b>: last year plus something. Beware: growth has to come from somewhere.</li><li><b>Bottom-up</b>: what can each shop do? Add it up.</li><li><b>Top-down</b>: what do we need to pay the rent?</li><li><b>Comparison</b>: how good are others?</li></ul>
<p>If bottom-up and top-down are far apart, this conversation is the most important one of the year.</p>
`
    },
    {
      heading: 'Goodhart\'s law',
      html: `
<p><b>"When a measure becomes a target, it ceases to be a good measure."</b> People do what is counted, and stop doing what isn't:</p>
<ul><li>Call centre: "calls under 3 minutes", so staff hang up.</li><li>School: "better test results", so only the test is practised.</li><li>Shop: "more orders", so one purchase is typed in as three.</li><li>Delivery: "all parcels by noon", so they are thrown over the fence.</li></ul>
<p>Nobody has to be dishonest for this. It is enough that a bonus depends on it.</p>
`
    },
    {
      heading: 'What helps',
      html: `
<ol><li>A <b>pair</b> instead of one number: speed <b>and</b> complaints.</li><li>Look at the distribution: many values just above the target are suspicious.</li><li>A target that can't be reached any more has no effect. Neither does one that was already reached.</li><li>Talk about the reasons, not only about the number.</li><li>Don't measure everything: some things are important <b>because</b> nobody counts them.</li></ol>
`,
      tip: 'Before you introduce a target, ask the team: "How would you reach this number without doing anything good?" You will get the answers for free.'
    }
  ],
  exercises: [
    {
      id: 'targets-1',
      title: 'Targets of June',
      instructions: `<ol><li><code>D2:D5</code>: reached in percent. 2. <code>D7</code>: reached by all shops <b>together</b>.</li><li><code>E2:E5</code>: <code>"reached"</code>, <code>"close"</code> (at least 97%) or <code>"missed"</code>.</li><li><code>F2:F5</code>: the change against June 2025.</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | June 2026 | Target | Reached | Result | Against June 2025 | June 2025
Harbour Street | 5698 | 5600 | | | | 5282
Mill Lane | 4076 | 4250 | | | | 4011
Station Road | 2962 | 3100 | | | | 2913
Online | 5079 | 4950 | | | | 3668
.
All | =SUM(B2:B5) | =SUM(C2:C5)
!format B2:C7 #,##0
!format D2:D7 0.0%
!format F2:F5 0.0%
!format G2:G5 #,##0
!width A 130
!width F 160
!input D2:F5
!input D7`,
      goals: [
      { t: 'Reached per shop and in total', f: function (s, h) { return (['2', '3', '4', '5', '7'].every((r) => h.is('D' + r, '=B' + r + '/C' + r))); } },
      { t: 'The result in words', f: function (s, h) { return (h.vals('E2:E5').join() === 'reached,missed,missed,reached' && h.f('E3')[0] === '='); } },
      { t: 'Against last year', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('F' + r, '=B' + r + '/G' + r + '-1'))); } }
    ],
      ask: [
      { q: 'Online has reached 102.6% of its target and has grown by 38%. What does this say about the target?', options: [['It was already set with the strong growth in mind. Fine, but Station Road\'s target didn\'t mind the roadworks, which were over only a week before', 'Targets carry assumptions. Write them down.'], ['Online is lazy', 'With 38% growth?'], ['It was perfect', 'A target that is reached with growth of 38%, only just, was high.']], answer: 0 }
    ],
      hint: '<code>=IF(D2&gt;=1, "reached", IF(D2&gt;=0.97, "close", "missed"))</code>',
      solution: `D2: =B2/C2
fill D2 to D3:D5
D7: =B7/C7
E2: =IF(D2>=1,"reached",IF(D2>=0.97,"close","missed"))
fill E2 to E3:E5
F2: =B2/G2-1
fill F2 to F3:F5`
    },
    {
      id: 'targets-2',
      title: 'How will this number be reached?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['By real work', 'By a trick'],
      items: [
      { text: 'Share of customers who come again within 90 days, plus margin', bucket: 'By real work', why: 'Hard to fake, and the margin prevents buying it with discounts.' },
      { text: 'Number of orders per day', bucket: 'By a trick', why: 'Split one purchase into three.' },
      { text: 'Average call shorter than 3 minutes', bucket: 'By a trick', why: 'Hang up.' },
      { text: 'Number of reports the analyst writes', bucket: 'By a trick', why: 'Ten short ones instead of one good one.' },
      { text: 'Deliveries that arrive on time and undamaged', bucket: 'By real work', why: 'Two conditions at once.' },
      { text: 'Share of answered e-mails within one hour', bucket: 'By a trick', why: '"Thank you, we will get back to you."' }
    ]
    }
  ],
  quiz: [
    { q: 'What does Goodhart\'s law say?', options: ['Targets always work', 'Once a measure is a target, people change their behaviour, and it measures worse', 'One needs many targets', 'Good measures are expensive'], answer: 1, explain: 'It is counted, so it is done, whether it makes sense or not.' },
    { q: 'A team has reached 100.1%, 100.0%, 100.2% and 100.1% of its target in four months. What do you think?', options: ['A perfect target', 'Too good to be natural: look at what is moved between the months', 'The team is lucky', 'The target is too high'], answer: 1, explain: 'Real numbers wobble.' },
    { q: 'What protects best against tricks?', options: ['Secret targets', 'A second metric that shows the damage', 'Higher targets', 'More control'], answer: 1, explain: 'Speed and complaints together.' }
  ],
  project:
  {
    id: 'targets-p',
    title: 'The bonus',
    instructions: `<p>Rosa wants to give the shop managers a bonus: "$500 for whoever has the highest average order." It is at $27 today.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do you expect to happen?', placeholder: '...', rows: 4 }, { label: 'How could one win without doing anything good?', placeholder: '...', rows: 4 }, { label: 'A better suggestion', placeholder: '...', rows: 4 }, { label: 'How do we notice that it goes wrong?', placeholder: '...', rows: 4 }],
    checklist: ['At least one trick is named, such as sending away customers with small purchases', 'The suggestion has two metrics that keep each other in check', 'It takes into account that shops start from different levels', 'There is a sign that is watched, and a date for looking at it again'],
    model: `<p><b>What will happen.</b> The managers will push larger baskets. Some of it will be good: a pot to go with the plant.</p>
<p><b>The trick.</b> Combine two purchases of friends into one receipt. Or treat customers who only want a bag of seeds less kindly. The average rises, sales fall. And Station Road leads already today, without having done anything.</p>
<p><b>Better.</b> A bonus for the whole team if the gross profit per visitor rises by 5% against the shop's own value of last year. It goes up only if more people buy <b>or</b> they buy more, and discounts reduce it.</p>
<p><b>The warning sign.</b> Number of orders and complaints per shop, every week. After three months we look at it together and decide whether it stays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
