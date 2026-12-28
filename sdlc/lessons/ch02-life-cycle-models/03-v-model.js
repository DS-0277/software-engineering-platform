window.LESSONS.push({
  id: 'v-model',
  title: 'The V-model',
  summary: 'A test level for every design level.',
  sections: [
    {
      heading: 'The two slopes',
      html: `
<p>Take a waterfall and bend it upwards in the middle. On the left you go <b>down</b>, from the need to the details. At the bottom you write code. On the right you go <b>up</b> again, and every step checks one step on the left.</p>
<div class="tbl"><table><tr><th>Going down</th><th>Going up</th></tr><tr><td>What does the client need?</td><td>Acceptance test: does the client accept it?</td></tr><tr><td>What must the system do?</td><td>System test: does the whole thing do it?</td></tr><tr><td>How do the parts fit?</td><td>Integration test: do they work together?</td></tr><tr><td>How does one part work?</td><td>Unit test: does it work alone?</td></tr></table></div>
`
    },
    {
      heading: 'The good idea in it',
      html: `
<p>The V-model isn't mainly about the order. Its best idea is: <b>write down how you'll check something at the moment you decide it.</b></p>
<p>If Noor writes "a customer can cancel until 24 hours before", Elif writes at the same time: "cancel 25 hours before, 24 hours, 23 hours". They notice right away that nobody has said what happens at exactly 24 hours.</p>
<p>That helps every team, also those who never draw a V.</p>
`
    },
    {
      heading: 'Where it\'s used',
      html: `
<p>Where people must <b>prove</b> that it's safe: cars, trains, medical devices, aeroplanes. There, every requirement has a test, and every test points back to a requirement. This connection is called <b>traceability</b>. You'll build one in Chapter 5.</p>
<p>The price: much writing, and like in a waterfall, the real user comes late. Many teams in these fields therefore go through several small Vs, one after the other.</p>
`,
      tip: 'Try it in your next talk about a feature. After every sentence ask: "And how will we see that it\'s true?"'
    }
  ],
  exercises: [
    {
      id: 'v-model-1',
      title: 'Which level checks this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Unit test', 'Integration test', 'System test', 'Acceptance test'],
      items: [
      { text: 'The price for 20 minutes is $25', bucket: 'Unit test', why: 'One small rule, alone.' },
      { text: 'The booking really arrives in the database', bucket: 'Integration test', why: 'Two parts together.' },
      { text: 'A customer can send a photo, book and pay, in one go', bucket: 'System test', why: 'The whole system against its requirements.' },
      { text: 'Lena and Paul work with it for a day and say "Yes, that\'s what we need"', bucket: 'Acceptance test', why: 'The people who asked for it.' },
      { text: 'A date in February is written correctly', bucket: 'Unit test', why: 'One small part.' },
      { text: 'The payment service answers, and the booking is marked as paid', bucket: 'Integration test', why: 'Our part and theirs.' }
    ]
    },
    {
      id: 'v-model-2',
      title: 'Down and up',
      instructions: `<p>Put the V in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Agree with the client on what is needed', 'Describe what the whole system does', 'Divide it into parts and describe how they fit', 'Write the code of each part', 'Test each part alone', 'Test the parts together, then the whole system', 'The client tries it and accepts it']
    }
  ],
  quiz: [
    { q: 'What stands opposite "What does the client need?" in the V-model?', options: ['Unit test', 'Acceptance test', 'Integration test'], answer: 1, explain: 'The client checks whether the need is met.' },
    { q: 'What is the most useful idea of the V-model for every team?', options: ['Everything needs a signature', 'Think about the check at the moment you decide something', 'Testing takes as long as coding'], answer: 1, explain: 'It finds unclear sentences while they are still cheap.' },
    { q: 'Where is the V-model still common?', options: ['Where safety has to be proved, such as cars and medical devices', 'In small web shops', 'In weekend projects'], answer: 0, explain: 'Every requirement needs a test there, and every test a reason.' }
  ],
  project:
  {
    id: 'v-model-p',
    title: 'A small V for one feature',
    instructions: `<p>Take "cancel a visit". Go down the left side, and write the check beside each step at once.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The need, and how the client will accept it', placeholder: '...', rows: 4 }, { label: '2. What the system does, and how you test the whole of it', placeholder: '...', rows: 4 }, { label: '3. Which parts work together, and how you test that', placeholder: '...', rows: 4 }, { label: '4. One small rule inside, and three values you test it with', placeholder: '...', rows: 4 }, { label: '5. Which question came up while you wrote the checks?', placeholder: '...', rows: 4 }],
    checklist: ['Every step has a check beside it', 'My three values lie close to the border', 'I found at least one open question'],
    model: `<p><b>Need:</b> customers can cancel without calling. Accepted when Paul has no calls about cancelling for a week.</p>
<p><b>System:</b> a customer opens the booking, taps "Cancel" and gets a message. The time is free again.</p>
<p><b>Parts:</b> booking, payment, message. Test: after cancelling, the money goes back and one message is sent, not two.</p>
<p><b>Rule:</b> free until 24 hours before. Values: 25 hours, exactly 24 hours, 23 hours 59 minutes.</p>
<p><b>Question:</b> does "24 hours" count when the clocks change in March?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
