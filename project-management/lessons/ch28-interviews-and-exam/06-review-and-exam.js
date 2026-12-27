window.LESSONS.push({
  id: 'review-and-exam',
  title: 'Review and final exam',
  summary: '100 questions across all chapters.',
  sections: [
    {
      heading: 'You\'ve come a long way',
      html: `
<p>28 chapters ago, a project was perhaps a list. Now you can write a charter, find the critical path, defend a budget, fill a sprint, make a forecast from real numbers, say bad news on the same day, and stop something that's no longer worth it.</p>
<p>If you only keep ten sentences:</p>
<ol><li><b>What for?</b> If nobody knows, nothing else helps.</li><li><b>What does it not include?</b> Write it down.</li><li><b>Ranges, not dates.</b> And a condition with them.</li><li><b>The critical path</b> decides on the end, the bottleneck on the pace.</li><li><b>What's finished is what's been accepted.</b> Money spent isn't progress.</li><li><b>Do less at once.</b></li><li><b>Show it early</b> to the people who'll use it.</li><li><b>Bad news on the same day,</b> with options.</li><li><b>"What for?"</b> solves more conflicts than "Who's right?"</li><li><b>The money's gone.</b> Only the future can still be decided.</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>The exam has <b>100 questions</b> from all the chapters. Plan about an hour in one go, because a half-finished exam isn't saved. At the end you get a <b>report by chapter</b>: where you're sure, and which ones are worth another look. Go to <a href="#/final">the final exam</a> when you're ready.</p>
<p>A good way: do it once without any preparation. Repeat the three weakest chapters. Do it again after a week. What you still know then, you'll keep.</p>
`,
      tip: 'Don\'t cram the formulas. Explain them to somebody: "EV divided by AC, how much work I\'m getting for a dollar." Whoever can explain it doesn\'t have to learn it by heart.'
    }
  ],
  exercises: [
    {
      id: 'review-and-exam-1',
      title: 'Three weak chapters',
      instructions: `<p>The report shows: earned value 40%, contracts 50%, conflict 60%. Everything else is over 80%. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Straight away again, until it\'s 100%.', why: 'Then you\'ll know the questions, not the subject.' },
      { text: 'Skip earned value, nobody uses it.', why: 'The next bank will.' },
      { text: 'Repeat the whole course.', why: 'That\'s 180 lessons for three gaps.' },
      { text: 'Only the fix-it sets and labs of these three, then the exam again in a week.', why: 'Practice where it\'s missing, with some distance in between.' }
    ],
      answer: 3
    },
    {
      id: 'review-and-exam-2',
      title: 'Which sentence fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The money\'s gone', 'Do less at once', 'Accepted is finished'],
      items: [
      { text: '"We can\'t stop now, we\'ve already spent $30,000"', bucket: 'The money\'s gone', why: '' },
      { text: '"It\'d be a pity about all the work"', bucket: 'The money\'s gone', why: '' },
      { text: 'Six projects, all at 60%', bucket: 'Do less at once', why: '' },
      { text: 'Mina\'s booked at 175%', bucket: 'Do less at once', why: '' },
      { text: '"90% finished", for the third week', bucket: 'Accepted is finished', why: '' },
      { text: '58% of the money, so 58% of the work', bucket: 'Accepted is finished', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you use the report after the final exam?', options: ['As a mark', 'To repeat the weakest chapters with practice, and to try again after a few days', 'Not at all', 'To compare yourself with others'], answer: 1, explain: 'It shows where another hour is most worthwhile.' },
    { q: 'Which question comes first with every project?', options: ['By when?', 'Who\'s paying?', 'What for?', 'Which tool?'], answer: 2, explain: 'If nobody knows, nothing else helps.' },
    { q: 'What does "finished" mean?', options: ['Almost', 'The money\'s been spent', 'The person responsible says so', 'It meets the criteria and has been accepted'], answer: 3, explain: 'You know that by now, but it\'s worth saying once more.' }
  ],
  project:
  {
    id: 'review-and-exam-p',
    title: 'What I take with me',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which three of the ten sentences do you need the most? Where?', placeholder: '...', rows: 4 }, { label: '2. What do you do differently from Monday on?', placeholder: '...', rows: 4 }, { label: '3. Whom do you explain something from this course to this week?', placeholder: '...', rows: 4 }, { label: '4. When do you look at your weakest chapter again?', placeholder: '...', rows: 4 }],
    checklist: ['One change that begins on Monday', 'One name for question 3', 'A date for question 4'],
    model: `<p><b>Three:</b> what does it <i>not</i> include (every time I help the club), do less at once (home), bad news on the same day (work).</p>
<p><b>From Monday:</b> when somebody asks "by when?", I give a range and say what it depends on.</p>
<p><b>Explain:</b> the critical path to Noor, with the washing, cooking and the last train.</p>
<p><b>Weakest:</b> contracts, 50%. On 9 January, one evening, only the labs of Chapter 13.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
