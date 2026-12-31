window.LESSONS.push({
  id: 'ab-tests',
  title: 'A/B tests for designers',
  summary: 'What they can decide, and what they can\'t.',
  sections: [
    {
      heading: 'Two buttons for Grace',
      html: `
<p>Priya: "Green or teal?" Theo: "We'll test it!" Half of the passengers see A, half see B, at the same time, at random. After two weeks, one counts. That's an <b>A/B test</b>: the only method that really shows whether a change is the <b>cause</b>.</p>
<p>It's also the method with which one can get lost the most beautifully in shades of green.</p>
`
    },
    {
      heading: 'What you see there',
      html: `
<p><b>Small differences need many people. Large ones few.</b> Lantern Ferries has about 300 passengers on a winter's day. To prove 2 points, it would need months. The town's large shops do it in an afternoon.</p>
<p>So for small companies: <b>test with five people, change something big, compare before and after.</b> (The calculation behind it is in the course <b>Data Science</b>.)</p>
`
    },
    {
      heading: 'Playing fair',
      html: `
<ol><li><b>Decide beforehand</b> what counts and for how long it runs. Otherwise you stop as soon as you like it.</li><li><b>At least one or two full weeks:</b> on Monday, Leila travels, on Sunday the tourists.</li><li><b>Change only one idea.</b> Otherwise you don't know what it was.</li><li><b>Watch the counterweight:</b> more bookings, but more complaints as well?</li><li><b>Look at groups:</b> B can help on average and harm Henrik.</li></ol>
`
    },
    {
      heading: 'What it can\'t decide',
      html: `
<ul><li><b>Why</b> B is better.</li><li><b>Whether something better exists</b> than A and B. The test only climbs the hill you're standing on.</li><li><b>Whether it's right.</b> "Only 1 place left!" wins every test, even if it's a lie. (Chapter 25.)</li><li><b>Accessibility, honesty, law.</b> Those aren't voted on.</li><li><b>What people think in a year.</b></li></ul>
`,
      tip: 'Before the test, write down: "If B wins, we\'ll do ... If A wins, we\'ll do ... If it\'s a draw, we\'ll do ..." If it\'s the same three times, save yourself the test.'
    }
  ],
  exercises: [
    {
      id: 'ab-tests-1',
      title: 'After two days, B is leading by 9 points, with 80 people each',
      instructions: `<p>Priya wants to stop and choose B. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Tests are never any good"', why: 'They are, with patience.' },
      { text: '"Quickly, before it changes!"', why: 'That\'s exactly the problem.' },
      { text: '"We agreed on two weeks. With 80 people, that can be chance."', why: 'Rules from beforehand protect you from yourself.' }
    ],
      answer: 2
    },
    {
      id: 'ab-tests-2',
      title: 'A/B test, or something else?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A/B test', 'Something else'],
      items: [
      { text: 'Which of two finished texts brings more bookings, with 50,000 visitors a week?', bucket: 'A/B test', why: 'Many people, one clear number.' },
      { text: 'Should buttons have a focus frame?', bucket: 'Something else', why: 'Not up for a vote.' },
      { text: 'Why don\'t people understand the prices for children?', bucket: 'Something else', why: 'Watch.' },
      { text: 'Does a shorter form bring more finished applications in a large shop?', bucket: 'A/B test', why: 'One idea, many people.' },
      { text: 'Two quite different concepts, not built yet', bucket: 'Something else', why: 'Prototype and five people.' },
      { text: '40 staff members use a page', bucket: 'Something else', why: 'Too few. Ask them.' }
    ]
    }
  ],
  quiz: [
    { q: 'What can an A/B test show better than any other method?', options: ['What people really feel', 'Whether the change is the cause of the difference', 'Which of all the solutions that one could possibly think of would be the very best one'], answer: 1, explain: 'Same time, at random, one difference.' },
    { q: 'You have 60 users. Is an A/B test for a small change worth it?', options: ['Yes, always', 'No, too few. Better watch and ask', 'Yes, provided you let it run over a weekend and look at the result every single hour'], answer: 1, explain: 'Small differences need thousands.' },
    { q: '"Only 1 place left!" wins the test, but it isn\'t true. What do you do?', options: ['Use it, the numbers have decided', 'Use it only at weekends, when there are really more passengers than on other days', 'Don\'t use it'], answer: 2, explain: 'Honesty isn\'t put to the vote.' }
  ],
  project:
  {
    id: 'ab-tests-p',
    title: 'Plan a test, or decide against it',
    instructions: `<p>Examine a question in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question', placeholder: '...', rows: 4 }, { label: 'How many people would there be per week?', placeholder: '...', rows: 4 }, { label: 'What counts, how long, which counterweight?', placeholder: '...', rows: 4 }, { label: 'What do we do if A wins, B wins, or it\'s a draw?', placeholder: '...', rows: 4 }, { label: 'Or: which other method fits better, and why?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve decided on the rule before the numbers come'],
    model: `<p><b>Question:</b> does "Can you do Thursday?" get more answers than "Swap request"?</p>
<p><b>People:</b> 4. Too few by thousands.</p>
<p><b>Instead:</b> use one for a week, then the other, and ask everybody on Sunday. And read the sentences aloud: that already decided it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
