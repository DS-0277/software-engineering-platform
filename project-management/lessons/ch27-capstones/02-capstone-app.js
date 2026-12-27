window.LESSONS.push({
  id: 'capstone-app',
  title: 'The ordering app',
  summary: 'Backlog, six simulated sprints and a release forecast.',
  sections: [
    {
      heading: 'Your task',
      html: `
<p>The test at Mill Lane went well. Now the app is supposed to work for all three shops. You're working with Ida (Product Owner), Mina, Noor and Sam. Rosa asks: "When will all three shops have it?"</p>
<p>You don't answer that on the first day. You begin, measure, and then you answer:</p>
<ol><li><b>Get the backlog ready:</b> order, split, plan the first sprint.</li><li><b>Six sprints:</b> each time something happens, and you decide.</li><li><b>Forecast:</b> six real numbers become a date with a range.</li></ol>
`
    },
    {
      heading: 'Then the real world begins',
      html: `
<p>The backlog's in order, the first sprint's planned. From now on, plans count less than what you do every two weeks. In the following simulation, there's no perfect way. But there are choices that keep the team fast, and some that only look fast.</p>
`,
      tip: 'Write down in each sprint what you expected, and what came. After six sprints you\'ll see your own pattern: are you too optimistic? Do you say yes too quickly?'
    }
  ],
  exercises: [
    {
      id: 'capstone-app-1',
      title: 'Step 2: six sprints',
      instructions: `<p>Twelve weeks. Each scene is a sprint. Watch three things: value for customers, quality, and the mood in the team.</p>`,
      kind: 'sim',
      meters: { value: ['Value for customers', 10], quality: ['Quality', 60], mood: ['Mood in the team', 60] },
scenes: {
  a: { t: 'Sprint 1', p: 'Finished: ordering at Station Road, 15 points. In the review, Yuna tries it out and gets stuck: "Where\'s my shop?" Three people in the room saw it. What do you do?', c: [
    { a: 'Explain to her where to tap.', e: 'value+5', r: 'She\'s got it now. The next 400 customers haven\'t.' },
    { a: 'Put "Ask for the shop first" at the top of the backlog for sprint 2.', e: 'value+15 mood+5', r: 'Three points. From then on, nobody has got stuck there.' },
    { a: 'Write it down for later.', e: 'value-5', r: 'In sprint 5, somebody finds the note.' } ] },
  b: { t: 'Sprint 2', p: 'Rosa drops in: "We need the statistics by Friday, for the bank!" The sprint\'s been running for four days.', who: 'Rosa', c: [
    { a: 'Mina does it on the side.', e: 'quality-15 mood-15', r: 'Two evenings. And the payment comes later, with a mistake in it.' },
    { a: '"What does the bank need to know?" Two numbers. Ida reads them out of the table, ten minutes.', e: 'value+10 mood+10', r: 'Rosa has her numbers, and the sprint its goal.' },
    { a: '"No, the sprint\'s closed."', e: 'mood+5 value-10', r: 'By the book. Rosa asks Mina privately.' } ] },
  c: { t: 'Sprint 3', p: 'Only 9 points instead of 18: Noor was ill, and testing got stuck. Four stories are "almost finished".', c: [
    { a: 'Count them as finished, then it\'s 19.', e: 'quality-25 mood-5', r: 'The number looks good. In sprint 4, all four come back.' },
    { a: 'Count 9. And in the retrospective: Sam learns testing from Noor, at most two stories in progress at once.', e: 'quality+20 mood+10', r: 'It\'s embarrassing for a moment. From then on, testing no longer depends on one person.' },
    { a: 'Work at the weekend to catch up.', e: 'mood-25 quality-10', r: 'You get 6 points. And on Monday, yawning.' } ] },
  d: { t: 'Sprint 4', p: 'Paying works. Now Oakford\'s asking: "When do we get it?" Mina says: "The code for the shops was made for one shop. Adding a second was a patch. A third will hurt."', who: 'Mina', c: [
    { a: 'Patch it again, Oakford\'s waiting.', e: 'value+10 quality-25', r: 'Two weeks earlier. From now on, each change takes longer.' },
    { a: 'Half a sprint to clean up, then Oakford. Explain to Oakford and Rosa why.', e: 'quality+20 value+5 mood+10', r: '"A week later, but then the fourth shop will take a day": Rosa understands that at once.' },
    { a: 'Rewrite the whole thing.', e: 'value-20 mood-5', r: 'Three sprints without anything new. Ida stops coming to the review.' } ] },
  e: { t: 'Sprint 5', p: 'Orders at Station Road: hardly any on weekdays. The next story on the list is "Loyalty points", 8 points.', c: [
    { a: 'Build the loyalty points, as planned.', e: 'value-5', r: 'Six people collect points. Four of them work here.' },
    { a: 'First Yuna asks ten customers why they don\'t order.', e: 'value+25 mood+5', r: 'Eight of ten: "I didn\'t know that you could." A sign at the till, $12. Orders triple.' },
    { a: 'Advertise in the newspaper.', e: 'value+5', r: '$900. Twelve new orders.' } ] },
  f: { t: 'Sprint 6', p: 'Oakford starts on Monday. Friday, 16:00: a mistake when cancelling, for one in 50 orders.', c: [
    { a: 'Start anyway and say nothing.', e: 'quality-20 value-10', r: 'On Tuesday, a customer pays for an order that they cancelled. It\'s in the local paper.' },
    { a: 'Start on Monday with cancelling switched off ("please ring us"), and repair it by Wednesday.', e: 'value+20 quality+10 mood+10', r: 'Two people ring. Nobody\'s annoyed.' },
    { a: 'Postpone everything by two weeks.', e: 'value-10 mood-10', r: 'Safe, and expensive: for a mistake that you could have switched off.' } ] },
  end: { t: 'After twelve weeks' }
},
ends: [
  [function (m) { return m.value >= 80 && m.quality >= 90 && m.mood >= 90; }, 'good', 'Three shops, and nobody\'s exhausted', '14, 18, 9, 17, 16 and 16 points. More important: 30% of orders come through the app, and the team would do it again.'],
  [function (m) { return m.value >= 50 && m.quality >= 50; }, 'mixed', 'It works', 'All three shops have it. But some shortcuts are now standing around in the way.'],
  [function () { return true; }, 'bad', 'Many points, little use', 'There was a lot of building. But customers have hardly noticed, and the next change will take three weeks.']
],
      goals: [
      { t: 'Value for customers: 80 or more', f: function (s, h) { return (h.over && h.m.value >= 80); } },
      { t: 'Quality and mood: 90 or more', f: function (s, h) { return (h.over && h.m.quality >= 90 && h.m.mood >= 90); } }
    ],
      hint: 'Look for the answer in which somebody finds something out before something gets built.',
      solution: `2
2
2
2
2
2`
    },
    {
      id: 'capstone-app-2',
      title: 'Step 3: the forecast',
      instructions: `<p>Six sprints lie behind you. 78 points are still in the backlog for "everything that all three shops need". A sprint lasts two weeks, the next begins on 3 January 2028. When will it be finished?</p>`,
      kind: 'sheet',
      sheet: `Sprint | Points | . | Points still open | 78
1 | 14 | . | Average | .
2 | 18 | . | Slow: average of the three weakest | .
3 | 9 | . | Fast: average of the three best | .
4 | 17 | . | Sprints if slow, rounded up | .
5 | 16 | . | Sprints if fast, rounded up | .
6 | 16 | . | Next sprint begins | 2028-01-03
. | . | . | Finished, if fast | .
. | . | . | Finished, if slow | .
!width D 270
!width E 130
!input E2:E6 E8:E9`,
      goals: [
      { t: 'E2: the average of all six', f: function (s, h) { return (h.is('E2', '=AVERAGE(B2:B7)')); } },
      { t: 'E3 and E4: 13 and 17', f: function (s, h) { return (Math.abs(h.v('E3') - 13) < 0.001 && Math.abs(h.v('E4') - 17) < 0.001 && !!h.f('E3') && !!h.f('E4')); } },
      { t: 'E5 and E6: open points divided by the pace, rounded up', f: function (s, h) { return (h.is('E5', '=ROUNDUP(E1/E3,0)') && h.is('E6', '=ROUNDUP(E1/E4,0)')); } },
      { t: 'E8 and E9: the beginning plus 14 days per sprint', f: function (s, h) { return (h.is('E8', '=E7+E6*14') && h.is('E9', '=E7+E5*14')); } }
    ],
      ask: [
      { q: 'What do you tell Rosa?', options: [['"You can\'t say that with agile"', 'You can. You\'ve just done it.'], ['"With an average of 15 points: 5.2 sprints"', 'Correct. And what\'s Rosa supposed to do with that?'], ['"13 March"', 'Only if every sprint\'s a good one.'], ['"Between 13 and 27 March, if nothing\'s added. After each sprint, I\'ll tell you more exactly"', 'Range, condition, next update.']], answer: 3 }
    ],
      hint: 'E3: <code>=(SMALL(B2:B7,1)+SMALL(B2:B7,2)+SMALL(B2:B7,3))/3</code>. For E4, use LARGE.',
      solution: `E2: =AVERAGE(B2:B7)
E3: =(SMALL(B2:B7,1)+SMALL(B2:B7,2)+SMALL(B2:B7,3))/3
E4: =(LARGE(B2:B7,1)+LARGE(B2:B7,2)+LARGE(B2:B7,3))/3
E5: =ROUNDUP(E1/E3,0)
E6: =ROUNDUP(E1/E4,0)
E8: =E7+E6*14
E9: =E7+E5*14`
    }
  ],
  quiz: [
    { q: 'Four stories are "almost finished" at the end of the sprint. How many points count?', options: ['All of them', 'Half', 'None. Only what\'s finished counts', 'It depends on the mood'], answer: 2, explain: 'They come back in the next sprint, and then you\'d count them twice.' },
    { q: 'What do you use for a release forecast?', options: ['The best sprint', 'What the team promises', 'The real numbers of past sprints, as a range from slow to fast', 'The number of developers'], answer: 2, explain: 'And a condition: "if nothing\'s added".' },
    { q: 'Customers hardly use a function. What do you do first?', options: ['Improve it', 'Advertise it', 'Ask ten customers why', 'Take it out'], answer: 2, explain: 'Perhaps they simply don\'t know about it.' }
  ],
  project:
  {
    id: 'capstone-app-p',
    title: 'The page after twelve weeks',
    instructions: `<p>Sum it up for Rosa, Ida and the shops.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What can customers do now that they couldn\'t twelve weeks ago?', placeholder: '...', rows: 4 }, { label: '2. What have we learned that surprised us?', placeholder: '...', rows: 4 }, { label: '3. When will it be finished, with range and condition?', placeholder: '...', rows: 4 }, { label: '4. What comes next, and what do we leave out?', placeholder: '...', rows: 4 }],
    checklist: ['It begins with the customers and not with points', 'There\'s a range and a condition', 'Something\'s been left out on purpose'],
    model: `<p><b>The app after twelve weeks</b></p>
<p>Customers of all three shops can order from home, choose a time, pay and cancel. 30% of orders come this way. Wrong orders: 7 instead of 31 a week.</p>
<p><b>Surprise:</b> At Station Road hardly anybody ordered, because nobody knew about it. A sign for $12 did more than 8 points of programming.</p>
<p><b>Finished</b> between 13 and 27 March 2028, if nothing new's added. An update after each sprint.</p>
<p><b>Next:</b> message when an order's ready, search by name. <b>Left out:</b> dark colours, loyalty points. Nobody's asked for them, except us.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
