window.LESSONS.push({
  id: 'sprint-planning',
  title: 'Sprint planning',
  summary: 'Why, what and how, within real capacity.',
  sections: [
    {
      heading: 'Three questions',
      html: `
<p>Sprint Planning opens the sprint. For a sprint of one month, it takes at most eight hours; for two weeks usually less than four. It answers three questions, in this order:</p>
<ol><li><b>Why</b> is this sprint valuable? The Product Owner brings a proposal, together you make a Sprint Goal of it.</li><li><b>What</b> can be finished? The Developers choose from the top of the backlog.</li><li><b>How</b> do we do it? The Developers break the work down, often into pieces of a day or less.</li></ol>
<p>Goal + chosen items + plan = the <b>Sprint Backlog</b>.</p>
`
    },
    {
      heading: 'Real capacity',
      html: `
<p>Ten working days, four people, so 40 days? No. Count what's <i>really</i> there:</p>
<ul><li>Holidays, half days, doctor's appointments, the training on Thursday.</li><li>The Scrum events themselves, about a day per person in two weeks.</li><li>What always comes up: questions from the shop, small repairs.</li></ul>
<p>That often leaves 60 to 70%. Many teams look at <b>what was finished in the last three sprints</b>. If it was 18, 21 and 17 points, then you plan about 18, and not 30, because this time everybody is motivated.</p>
`
    },
    {
      heading: 'Commitment to the goal',
      html: `
<p>The team commits itself to the <b>goal</b>, not to every single story. This is an important difference. If on Wednesday something turns out to be harder, you talk to the Product Owner and leave something out that isn't needed for the goal.</p>
<p>And planning is finished when everybody can answer <b>"What do we begin with tomorrow morning?"</b>, not when every minute has been shared out.</p>
`,
      tip: 'Ask at the end for a show of fingers: "How sure are you that we\'ll reach the goal? One to five." If somebody shows two, ask: "What would have to change to make it a four?" It\'s the cheapest risk analysis in the world.'
    }
  ],
  exercises: [
    {
      id: 'sprint-planning-1',
      title: 'Real capacity',
      instructions: `<p>Work out how many days the team really has. The sprint has 10 working days. Subtract absences, 1 day for the events, and then 20% for what comes up.</p>`,
      kind: 'sheet',
      sheet: `Person | Share of the week | Days away | Days left
Mina | 40% | 0 | .
Lee | 100% | 2 | .
Noor | 100% | 0 | .
Sam | 50% | 1 | .
Together | . | . | .
.
Working days in the sprint | 10
Events, days per person at 100% | 1
For what comes up | 20%
!format B2:B5 0%
!format D2:D6 0.0
!format B10 0%
!width A 270
!width B 150
!input D2:D6`,
      goals: [
      { t: 'Column D: (10 − days away − 1) times the share, minus 20%', f: function (s, h) { return ([2,3,4,5].every(r => h.is('D' + r, '=($B$8-C' + r + '-$B$9)*B' + r + '*(1-$B$10)'))); } },
      { t: 'D6: the sum', f: function (s, h) { return (h.is('D6', '=SUM(D2:D5)')); } }
    ],
      ask: [
      { q: '"Four people, ten days: 40 days." How much of it is really there?', options: [['About 19, less than half', 'This is why sprints that are planned with 40 always end badly.'], ['29, only the part-time work comes off', 'There\'s more to come off.'], ['40', 'Nobody is away, nobody works part-time, and nothing comes up?']], answer: 0 }
    ],
      hint: '<code>=($B$8-C2-$B$9)*B2*(1-$B$10)</code>',
      solution: `D2: =($B$8-C2-$B$9)*B2*(1-$B$10)
fill D2 to D3:D5
D6: =SUM(D2:D5)`
    },
    {
      id: 'sprint-planning-2',
      title: '"But you managed 21 last time"',
      instructions: `<p>In the last three sprints: 17, 21, 18 points. Ida (Product Owner) would like 26, "because the festival is coming". What do the Developers say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"About 18. If the festival is important, let\'s put what\'s needed for it right at the top. Then it\'s certainly in."', why: 'Order instead of pressure.' },
      { text: '"10, to be safe."', why: 'Then you\'ve got the opposite problem.' },
      { text: '"Ask the Scrum Master."', why: 'They don\'t decide that.' },
      { text: '"All right, we\'ll try."', why: 'And the goal, the quality or the weekend will pay for it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'In which order does Sprint Planning ask?', options: ['How, what, why', 'What, how, why', 'Why, what, how', 'Who, when, how much'], answer: 2, explain: 'First the purpose, then the choice, then the way.' },
    { q: 'On what do you base how much you plan?', options: ['On the wish of the Product Owner', 'On the number of people times ten days', 'On what was really finished in the last sprints, and on who\'s really there', 'On the most ambitious member'], answer: 2, explain: 'Yesterday\'s weather is a good forecast.' },
    { q: 'What does the team commit itself to?', options: ['To every single story', 'To the Sprint Goal', 'To the number of points', 'To overtime'], answer: 1, explain: 'The scope may be renegotiated, the goal stays.' }
  ],
  project:
  {
    id: 'sprint-planning-p',
    title: 'Plan your two weeks',
    instructions: `<p>With the goal from the last lesson:</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Why: the goal', placeholder: '...', rows: 4 }, { label: '2. How much time do you really have? Calculate', placeholder: '...', rows: 4 }, { label: '3. What: the items, only as many as fit', placeholder: '...', rows: 4 }, { label: '4. How: the first item in pieces of half a day at most', placeholder: '...', rows: 4 }, { label: '5. How sure are you, one to five? What would make it one more?', placeholder: '...', rows: 4 }],
    checklist: ['I counted my real hours', 'At most 80% is planned', 'I know what I\'ll begin with tomorrow'],
    model: `<p><b>Why:</b> my grandmother sees her parents hanging in the hall.</p>
<p><b>Time:</b> 14 evenings, 5 of them busy, 9 × 1 hour = 9, minus 20% = 7 hours.</p>
<p><b>What:</b> choose photos (1 h), order prints (0.5), buy frames (1.5), hang them (1). Together 4 hours. Dusting: if there's time.</p>
<p><b>First item:</b> Tonight: open the box, put out ten. Tomorrow: call my mother, choose three.</p>
<p><b>Sure:</b> four. A five if I order the prints by Thursday, because of the post.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
