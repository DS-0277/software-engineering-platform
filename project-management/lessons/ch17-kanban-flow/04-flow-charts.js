window.LESSONS.push({
  id: 'flow-charts',
  title: 'Flow charts',
  summary: 'Cycle time, throughput, ageing work and cumulative flow.',
  sections: [
    {
      heading: 'Four numbers of flow',
      html: `
<div class="tbl"><table><tr><th>Number</th><th>Question</th><th>Example</th></tr><tr><td><b>Throughput</b></td><td>How many do we finish per week?</td><td>5 cards</td></tr><tr><td><b>WIP</b></td><td>How many are in progress?</td><td>9 cards</td></tr><tr><td><b>Cycle time</b></td><td>How long from beginning to finished?</td><td>6 days</td></tr><tr><td><b>Age</b></td><td>How long has this one been in progress already?</td><td>11 days!</td></tr></table></div>
<p><b>Cycle time</b> looks back, <b>age</b> looks at today. That's why age is the most useful number in the morning: a card that's already older than most are when they're finished needs help <i>now</i>.</p>
<p>The <b>lead time</b> is measured from the customer's point of view: from the request to the delivery, including the time in the backlog. Not everybody uses the words in the same way, so always say from where to where you're measuring.</p>
`
    },
    {
      heading: 'Averages lie, percentages help',
      html: `
<p>A few cards always take very long and pull up the average. So say it like this: <b>"85% of our cards are finished within 9 days."</b> This is called a <i>service level expectation</i>. It's an honest answer to "How long does something like that take with you?"</p>
`
    },
    {
      heading: 'The cumulative flow diagram',
      html: `
<p>Every day you count how many cards are in each column and draw the numbers on top of one another. This gives bands:</p>
<ul><li><b>Band stays equally wide:</b> what goes in comes out. It flows.</li><li><b>Band gets wider:</b> more goes in than comes out. A jam is forming <i>there</i>.</li><li><b>The lowest band ("Done") runs flat:</b> nothing gets finished.</li><li><b>The height of a band</b> is the WIP, and <b>its width from left to right</b> is roughly the time.</li></ul>
`,
      tip: 'Once a week, ask only about the oldest card. "What does the oldest one need?" This single question shortens cycle times more than any new tool.'
    }
  ],
  exercises: [
    {
      id: 'flow-charts-1',
      title: 'What can we promise?',
      instructions: `<p>Ten finished cards with their cycle times in days. Work out the average, and the number of days within which 80% were finished.</p>`,
      kind: 'sheet',
      sheet: `Card | Days
K1 | 3
K2 | 5
K3 | 4
K4 | 21
K5 | 6
K6 | 2
K7 | 7
K8 | 4
K9 | 5
K10 | 8
.
Average | .
Finished in at most 7 days | .
!format B13 0.0
!format B14 0%
!width A 230
!input B13:B14`,
      goals: [
      { t: 'B13: the average', f: function (s, h) { return (h.is('B13', '=AVERAGE(B2:B11)')); } },
      { t: 'B14: the share that took at most 7 days', f: function (s, h) { return (h.is('B14', '=COUNTIF(B2:B11,"<=7")/COUNT(B2:B11)')); } }
    ],
      ask: [
      { q: '"How long does something like that take with you?" What\'s the best answer?', options: [['"In 8 out of 10 cases at most a week"', 'Honest, understandable, and you can keep to it.'], ['"Between 2 and 21 days"', 'True, and useless.'], ['"On average 6.5 days"', 'K4 alone pulls it up, and half of the customers will hear nothing about it that helps them.']], answer: 0 }
    ],
      hint: '<code>=COUNTIF(B2:B11,"&lt;=7")/COUNT(B2:B11)</code>',
      solution: `B13: =AVERAGE(B2:B11)
B14: =COUNTIF(B2:B11,"<=7")/COUNT(B2:B11)`
    },
    {
      id: 'flow-charts-2',
      title: 'Which number answers it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Cycle time', 'Age', 'Throughput', 'WIP'],
      items: [
      { text: 'How long did finished cards take?', bucket: 'Cycle time', why: '' },
      { text: 'Which card needs help today?', bucket: 'Age', why: '' },
      { text: 'How many do we manage per week?', bucket: 'Throughput', why: '' },
      { text: 'How many balls are we juggling at the moment?', bucket: 'WIP', why: '' },
      { text: 'Within how many days are 85% finished?', bucket: 'Cycle time', why: '' },
      { text: '"Photo olive tree" has been in progress for 12 days', bucket: 'Age', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'In a cumulative flow diagram, the band "Test" gets wider and wider. What does that mean?', options: ['A lot is being tested, very good', 'More arrives at the test than leaves it: a jam', 'The tests are getting better', 'Fewer cards are coming'], answer: 1, explain: 'Wider band, longer queue.' },
    { q: 'What does the age of a card tell you?', options: ['How long it took', 'How long it\'s already been in progress without being finished', 'When it was written', 'How important it is'], answer: 1, explain: 'That\'s why it\'s useful today.' },
    { q: 'Why is "85% within 9 days" better than an average?', options: ['It sounds more scientific', 'A few very slow cards distort the average, and the sentence says how certain it is', 'It\'s always lower', 'Averages are forbidden'], answer: 1, explain: 'Honest, and it helps with planning.' }
  ],
  project:
  {
    id: 'flow-charts-p',
    title: 'Measure your flow',
    instructions: `<p>Take a list with finished things (sent mails, ended tasks, orders).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Ten finished ones: how many days did each take?', placeholder: '...', rows: 4 }, { label: '2. Within how many days were 8 of the 10 finished?', placeholder: '...', rows: 4 }, { label: '3. What\'s the oldest thing that\'s open? How old is it?', placeholder: '...', rows: 4 }, { label: '4. What does it need today?', placeholder: '...', rows: 4 }],
    checklist: ['I looked up dates, didn\'t guess', 'My sentence contains "8 out of 10"', 'The oldest one has a next step'],
    model: `<p><b>Ten answered e-mails to my club:</b> 0, 0, 1, 1, 1, 2, 3, 3, 9, 16 days.</p>
<p><b>8 of 10</b> within 3 days.</p>
<p><b>Oldest open one:</b> the insurance company, 23 days. Older than anything I've ever finished!</p>
<p><b>Needs:</b> a phone call instead of the perfect mail. (Done: four minutes.)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
