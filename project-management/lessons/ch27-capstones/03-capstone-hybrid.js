window.LESSONS.push({
  id: 'capstone-hybrid',
  title: 'One opening day',
  summary: 'A hybrid project with suppliers, two teams and a fixed date.',
  sections: [
    {
      heading: 'Your task',
      html: `
<p>On <b>Friday, 15 September 2028</b>, the town celebrates its harvest festival, and Fern & Field opens a <b>covered plant market</b> in Oakford: a roof, stalls, food from three suppliers, and ordering at the table with the app. The date can't be moved. 45 working days are left from 17 July.</p>
<p>Two teams that work quite differently:</p>
<ul><li><b>Tom's team</b> builds: roof, electricity, furniture. Plan, links, dates.</li><li><b>Sam's team</b> develops: three sprints of two weeks each. They know what's needed most, but not exactly what'll be finished at the end.</li></ul>
<p>Your job is the seam between them (Lesson 19.4).</p>
`
    },
    {
      heading: 'One seam, one rhythm',
      html: `
<p>Every second Friday, the sprint review takes place <b>on the building site</b>. Tom sees the app, Sam sees the counter where the tablet's supposed to hang. Five sentences are enough: What's finished? What do you need from us by when? What's changed?</p>
<p>And on the wall there's a list with <b>three dates</b> that both teams have to meet: network on 18 August, trial opening, 15 September.</p>
`,
      tip: 'In a hybrid project, the agile part has flexible scope, and the fixed part has flexible ... almost nothing. So plan it so that the app <i>may</i> do less on the opening day. "Order at the table" must work, "Split the bill" may be missing.'
    }
  ],
  exercises: [
    {
      id: 'capstone-hybrid-1',
      title: 'What has to be there on 15 September?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Without it, we don\'t open', 'We open without it'],
      items: [
      { text: 'The roof has been accepted', bucket: 'Without it, we don\'t open', why: '' },
      { text: 'Emergency exits are clear, and somebody\'s in charge of them', bucket: 'Without it, we don\'t open', why: '' },
      { text: 'You can pay, if need be in cash', bucket: 'Without it, we don\'t open', why: '' },
      { text: 'Split the bill in the app', bucket: 'We open without it', why: '' },
      { text: 'The third stall has a sign', bucket: 'We open without it', why: '' },
      { text: 'Statistics about orders at the tables', bucket: 'We open without it', why: '' }
    ]
    },
    {
      id: 'capstone-hybrid-2',
      title: 'Step 2: the last two weeks',
      instructions: `<p>The furniture's coming, the trial opening's on Tuesday. From here on, you no longer plan. You steer.</p>`,
      kind: 'sim',
      meters: { ready: ['Ready for the 15th', 60], people: ['People', 65], money: ['Reserve', 9, 'k', 0, 12, '$'] },
scenes: {
  a: { t: 'Friday, 1 September', p: 'The furniture lorry\'s broken down 300 km away. New date: Wednesday. The trial opening\'s on Tuesday, with 40 invited guests.', c: [
    { a: 'Postpone the trial opening until Thursday.', e: 'ready-20 people-5', r: 'Then there are only five days left to put things right, and the electrician\'s away on Monday.' },
    { a: 'Hold the trial opening on Tuesday with 14 borrowed beer tables from the fire brigade ($120).', e: 'ready+15 money-1 people+5', r: 'The tables are ugly. What you want to test are the kitchen, the app and the paths. They don\'t mind.' },
    { a: 'Cancel the trial opening.', e: 'ready-30', r: 'Then the 15th is the trial opening. With 600 guests.' } ] },
  b: { t: 'Tuesday, trial opening', p: '40 guests, 31 notes. The three worst: a queue of 14 minutes at the drinks, the app loses its connection at the back, no light at the steps.', c: [
    { a: 'Work through all 31.', e: 'ready-10 people-20', r: 'By Friday 19 are finished. Not the light.' },
    { a: 'The three worst, with a name and a day each. The rest onto a list for October.', e: 'ready+20 people+10 money-2', r: 'Light: Lee, tomorrow. Second drinks counter: Omar, by Friday. Network: Sam and Lee together.' },
    { a: 'Ask all the guests again what they thought was most important.', e: 'ready-5', r: 'Polite. But you saw it yourself.' } ] },
  c: { t: 'Friday, 8 September', p: 'Sam: "Paying at the table works, but one in 30 payments goes through twice. I could find it by Thursday. Perhaps."', who: 'Sam', c: [
    { a: '"Find it! It has to work!"', e: 'people-15 ready-15', r: 'Thursday, 23:00: still one in 40.' },
    { a: 'Order at the table, pay at the till. Paying at the table comes in October. Yuna adds two people at the tills.', e: 'ready+20 people+10 money-1', r: 'Sam breathes out. "Then I\'ll look after the network until Friday."' },
    { a: 'Do without the app altogether.', e: 'ready-5 people-15', r: 'Safe. And six weeks of work can\'t be seen.' } ] },
  d: { t: 'Wednesday, 13 September', p: 'The weather report: storm on Friday, gusts of 80 km/h. The roof\'s approved for 100. The awnings of the stalls aren\'t.', c: [
    { a: 'It\'ll be all right.', e: 'ready-25', r: 'At 15:40, an awning flies into the car park. Nobody\'s hurt. By luck.' },
    { a: 'Awnings down, stalls under the roof, plan B for the entrance. Decide with Tom on Friday at 8:00, by the wind meter.', e: 'ready+15 people+5 money-1', r: 'It\'s cramped, and cosy. The newspaper writes: "While the storm raged outside".' },
    { a: 'Cancel the opening.', e: 'ready-40 people-20', r: 'The town celebrates without you.' } ] },
  end: { t: 'Friday, 15 September, 22:00' }
},
ends: [
  [function (m) { return m.ready >= 95 && m.people >= 90 && m.money >= 3; }, 'good', 'Open, and on the day', '640 guests, one queue of six minutes, one broken cup. Tom and Sam are sitting at the same table.'],
  [function (m) { return m.ready >= 60; }, 'mixed', 'Open, with some sweat', 'It took place. A few people will need a week off.'],
  [function () { return true; }, 'bad', 'An evening that people will talk about', 'But not in the way you\'d hoped.']
],
      goals: [
      { t: 'Ready: 95 or more', f: function (s, h) { return (h.over && h.m.ready >= 95); } },
      { t: 'People: 90 or more, and at least $3,000 of the reserve is left', f: function (s, h) { return (h.over && h.m.people >= 90 && h.m.money >= 3); } }
    ],
      hint: 'The date\'s fixed. What may become smaller?',
      solution: `2
2
2
2`
    },
    {
      id: 'capstone-hybrid-3',
      title: 'The day before',
      instructions: `<p>Thursday, 17:00: go or no go? What makes that a good meeting?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A list with six criteria that was agreed on in July. For each, somebody says yes or no.', why: 'On a calm day in July, it was easy to say: "Without approval of the roof, we don\'t open."' },
      { text: 'Rosa decides alone.', why: 'She does decide. But on what basis?' },
      { text: 'There\'s no need for a meeting, everybody knows.', why: 'Tom knows about the roof. Does he know about the tills?' },
      { text: 'Everybody says whether they\'ve got a good feeling.', why: 'And whoever\'s got a bad one keeps quiet.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The date\'s fixed, the app won\'t be completely finished. What do you do?', options: ['Postpone', 'Work every night', 'Reduce the scope of the app: what\'s most important works, the rest comes later', 'Do without testing'], answer: 2, explain: 'Fixed date, flexible scope.' },
    { q: 'A delivery takes eight days longer, but the end only moves by one. What do you still check?', options: ['Nothing', 'Whether the critical path has changed: from now on, something else decides on the end', 'Whether the supplier\'s friendly', 'The budget for next year'], answer: 1, explain: 'The path has jumped to the furniture.' },
    { q: 'When do you agree on the criteria for go or no go?', options: ['The evening before', 'Early, on a calm day', 'When something goes wrong', 'After the opening'], answer: 1, explain: 'The evening before, everybody wants to say yes.' }
  ],
  project:
  {
    id: 'capstone-hybrid-p',
    title: 'The hybrid plan',
    instructions: `<p>Describe how you led both teams, as if a colleague were going to take over from you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which part was planned, which part developed step by step? Why?', placeholder: '...', rows: 4 }, { label: '2. The three dates that both have to meet', placeholder: '...', rows: 4 }, { label: '3. What was allowed to become smaller, what wasn\'t?', placeholder: '...', rows: 4 }, { label: '4. Your six criteria for go or no go', placeholder: '...', rows: 4 }],
    checklist: ['It\'s clear where the two halves meet', 'There\'s something that was allowed to be missing', 'The criteria can be answered with yes or no'],
    model: `<p><b>Planned:</b> roof, electricity, furniture, food. Once it's standing, it's standing. <b>Step by step:</b> the app. Only the trial opening showed what's needed at the table.</p>
<p><b>Three dates:</b> 18 August network, 5 September trial opening, 15 September.</p>
<p><b>May get smaller:</b> the app, the signs, the number of stalls (four of six is enough). <b>Not:</b> roof, light, exits, paying in cash.</p>
<p><b>Go, if:</b> (1) roof accepted, (2) exits clear, (3) light everywhere, (4) three tills work, (5) food for 500, (6) wind below 90. Six times yes on Thursday at 17:00.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
