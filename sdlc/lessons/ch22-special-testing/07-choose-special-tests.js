window.LESSONS.push({
  id: 'choose-special-tests',
  title: 'Which ones are worth it?',
  summary: 'Five special tools in the case. You won\'t need them all.',
  sections: [
    {
      heading: 'Begin with the worry, not with the tool',
      html: `
<p>The special tests are fun, and that's exactly why you should be careful with them. The order is always the same:</p>
<ol><li>The ordinary tests first (Chapters 19 to 21)</li><li>What has slipped through nevertheless in the last few months?</li><li>Which special test would have caught it?</li><li>Try it out for two weeks, on one single place</li><li>Keep it or stop. Both are results</li></ol>
<p>What slipped through | What would have caught it A field was renamed, old phones broke | Contract test A button lies underneath the footer | Comparing pictures The refund was wrong, all green | Mutation test on that rule Turned the phone while loading, crash | Monkey test Everything hung because the emails were slow | Game day, chaos experiment</p>
`,
      tip: 'Count faults by where they come from, not by how loud they were. One spectacular crash is a story. Three quiet misunderstandings between app and API are a pattern.'
    }
  ],
  exercises: [
    {
      id: 'choose-special-tests-1',
      title: 'Now, later, or not at all?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Now', 'Later', 'Not at all'],
      items: [
      { text: 'Contract check, the app and the API misunderstood each other twice', bucket: 'Now', why: 'The pattern has been proved' },
      { text: 'Chaos experiment, monitoring is still missing', bucket: 'Later', why: 'First you have to be able to see it' },
      { text: 'Compare pictures of a page with only three words', bucket: 'Not at all', why: 'You\'d see it yourself' },
      { text: 'Mutation test, this week, on the new refund rule', bucket: 'Now', why: 'Money, freshly written, one afternoon' },
      { text: 'Monkey for the phone app, before the next big version', bucket: 'Later', why: 'One hour, and a good moment for it' },
      { text: 'A monkey on the live system, because it\'s funny', bucket: 'Not at all', why: 'It isn\'t' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you begin with when choosing special tests?', options: ['With the newest tool', 'With what has slipped through', 'With all of them at once'], answer: 1, explain: 'The worry chooses the tool.' },
    { q: 'Your ordinary tests are full of gaps. What do you do first?', options: ['Close the gaps with ordinary tests', 'Set up chaos engineering', 'Buy a service for pictures'], answer: 0, explain: 'Special tests come on top, not instead.' },
    { q: 'After two weeks, the new test hasn\'t found anything, but has cried wolf three times a day. And now?', options: ['Keep it, it cost us work', 'Ignore it', 'Find out why, and if it can\'t be calmed down, remove it'], answer: 2, explain: 'An alarm that nobody believes does harm.' }
  ],
  project:
  {
    id: 'choose-special-tests-p',
    title: 'What slipped through?',
    instructions: `<p>Look at the last faults that your users noticed before you did.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three faults that slipped through', placeholder: '...', rows: 4 }, { label: '2. Which test would have caught each one?', placeholder: '...', rows: 4 }, { label: '3. Is there a pattern?', placeholder: '...', rows: 4 }, { label: '4. The one test that you\'ll try for two weeks', placeholder: '...', rows: 4 }, { label: '5. How will you know whether you keep it?', placeholder: '...', rows: 4 }],
    checklist: ['The faults are real, not invented', 'An ordinary test wouldn\'t have been enough', 'There\'s a date for deciding'],
    model: `<p><b>Slipped through:</b> saw out twice. List cut off when printing. Reminder sent twice.</p>
<p><b>Caught by:</b> double tapping (monkey). Picture of the printed list. An ordinary test for the reminder.</p>
<p><b>Pattern:</b> two of three have to do with "twice".</p>
<p><b>Two weeks:</b> first ordinary tests for "twice", because they're enough for that. Then one picture of the list.</p>
<p><b>Keep it:</b> if it's been red for a good reason at least once by 1 June, or if it hasn't annoyed anybody.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
