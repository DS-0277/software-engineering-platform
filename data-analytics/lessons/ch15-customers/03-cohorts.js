window.LESSONS.push({
  id: 'cohorts',
  title: 'Cohorts and retention',
  summary: 'Groups by start month, reading the triangle.',
  sections: [
    {
      heading: 'Those who started together',
      html: `
<p>"We have more customers than ever!" This may be true while each single customer stays shorter than before. Newcomers cover up those who leave, as long as enough of them come.</p>
<p>A <b>cohort</b> is a group with the same start: everyone who first bought in the first quarter of 2025. You follow it over time: how many buy again one quarter later, two quarters later, three?</p>
<p>Side by side this gives a triangle, since the youngest groups have not had much time yet:</p>
<div class="tbl"><table><tr><th>First purchase</th><th>Size</th><th>+1</th><th>+2</th><th>+3</th></tr><tr><td>2025 Q3</td><td>267</td><td>33%</td><td>28%</td><td>34%</td></tr><tr><td>2025 Q4</td><td>291</td><td>30%</td><td>36%</td><td></td></tr><tr><td>2026 Q1</td><td>284</td><td>32%</td><td></td><td></td></tr></table></div>
`
    },
    {
      heading: 'Three directions',
      html: `
<ul><li><b>To the right</b> (one row): how does <b>one</b> group fade? Usually quickly at first, then slower. If the row becomes flat, there is a loyal core.</li><li><b>Down</b> (one column): are <b>newer</b> groups better than older ones at the same age? This is the most important view: did the welcome offer help?</li><li><b>Diagonally</b>: one moment in the calendar. If all groups are weak in the same quarter, something happened <b>then</b>, such as winter or the roadworks.</li></ul>
<p>Two traps: the last quarter may not be finished. And small groups jump.</p>
`,
      tip: 'Before you build a triangle, choose the step. Weeks for an app, quarters for a garden shop. If people buy every four months, a monthly triangle is full of holes.'
    }
  ],
  exercises: [
    {
      id: 'cohorts-1',
      title: 'The welcome box',
      instructions: `<p>Since October 2025, new customers get a welcome box. How do you find out whether it brings them back?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The row of the cohort of October', why: 'It fades, as all rows do.' },
      { text: 'Ask those who came back', why: 'Whoever didn\'t come back can\'t answer.' },
      { text: 'Number of customers before and after', why: 'It counts newcomers, not those who return.' },
      { text: 'Read down the column "+1 quarter": cohorts from October against those before, best the same quarter a year earlier', why: 'Same age, same season, with and without the box.' }
    ],
      answer: 3,
      explain: 'Same age, other group: this is the column.'
    }
  ],
  quiz: [
    { q: 'What is a cohort?', options: ['All customers', 'A group with the same start', 'The best customers', 'A quarter'], answer: 1, explain: 'Then its members are compared at the same age.' },
    { q: 'In one diagonal, all values are low. What does this say?', options: ['All customers are bad', 'Something happened at this point in the calendar', 'The newest group is the worst', 'A mistake in the triangle'], answer: 1, explain: 'The diagonal is the same quarter for all groups.' },
    { q: 'The number of active customers rises, while each cohort fades faster than the one before. What do you say?', options: ['Everything is fine', 'Newcomers are covering up the losses. If fewer come, it will show', 'One of the two is wrong', 'Cohorts are too complicated'], answer: 1, explain: 'A bucket with a hole, under a strong tap.' }
  ],
  project:
  {
    id: 'cohorts-p',
    title: 'The triangle of the subscriptions',
    instructions: `<p>The table has, for each quarter of the start, how many subscriptions began, and how many were still running after 3 and 6 months.</p>
<ol><li><code>E2:E7</code>, <code>F2:F7</code>: the shares after 3 and 6 months. For cohorts that aren't old enough (<code>–</code> in the table), write <code>–</code>.</li><li><code>E9</code>, <code>F9</code>: the shares over all cohorts together (weighted, only those with a value).</li><li><code>H2</code>: the start quarter with the <b>best</b> share after 3 months.</li><li><code>H3</code>: one sentence for Ida.</li></ol>`,
    kind: 'sheet',
    sheet: `Started | Began | After 3 months | After 6 months | Share 3 | Share 6 | | Answer
2025 Q1 | 40 | 26 | 24
2025 Q2 | 70 | 46 | 39
2025 Q3 | 55 | 32 | 22
2025 Q4 | 63 | 39 | 30
2026 Q1 | 37 | 23 | –
2026 Q2 | 94 | – | –
.
All | =SUM(B2:B7)
!format E2:F9 0%
!width A 90
!width C 140
!width D 140
!width H 330
!input E2:F7
!input E9:F9
!input H2:H3`,
    goals: [
    { t: 'The shares after 3 months', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('E' + r, '=C' + r + '/B' + r)) && h.v('E7') === '–'); } },
    { t: 'The shares after 6 months', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('F' + r, '=D' + r + '/B' + r)) && h.v('F6') === '–' && h.v('F7') === '–'); } },
    { t: 'All together, only with cohorts that are old enough', f: function (s, h) { return (h.is('E9', '=SUM(C2:C6)/SUM(B2:B6)') && h.is('F9', '=SUM(D2:D5)/SUM(B2:B5)')); } },
    { t: 'The best quarter, and a sentence', f: function (s, h) { return (h.v('H2') === '2025 Q2' && String(h.v('H3')).length > 25); } }
  ],
    hint: '<code>=IF(C2="–", "–", C2/B2)</code>. For all together, the lower number may only contain the cohorts that have an upper one.',
    solution: `E2: =IF(C2="–","–",C2/B2)
fill E2 to E3:E7
F2: =IF(D2="–","–",D2/B2)
fill F2 to F3:F7
E9: =SUM(C2:C6)/SUM(B2:B6)
F9: =SUM(D2:D5)/SUM(B2:B5)
H2: =XLOOKUP(MAX(E2:E6),E2:E6,A2:A6)
H3: About 6 of 10 subscriptions last three months, and 5 of 10 last six. Those who start in spring stay longest.`
  }
});
