window.LESSONS.push({
  id: 'approval-fatigue',
  title: 'Approval fatigue',
  summary: 'Staying awake when agents are faster than you.',
  sections: [
    {
      heading: 'The tenth pull request of the day',
      html: `
<p>You read the first one carefully. The fifth one quickly. The tenth one you don't read any more, you recognise it. The code looks like all the other code, the tests are green, the description is friendly. <b>Approve.</b></p>
<p>That's called <b>automation bias</b>: the more often a system was right, the less closely we look. And the better the agents get, the worse it becomes. With 1 mistake in 5, you look. With 1 in 100, you've fallen asleep by then.</p>
`
    },
    {
      heading: 'What helps',
      html: `
<ul><li><b>Less to read.</b> Not more discipline! Smaller changes, better checks, fewer agents at the same time</li><li><b>Limit "waiting for review".</b> Two at most. Is it full? Then nothing new gets built (Lesson 8.5)</li><li><b>A fixed question for each one.</b> "What's the worst thing that this could do?" Whoever has to write down an answer has to read</li><li><b>Write a sentence.</b> Not "LGTM", but "Checked: only the owner can cancel, with a test"</li><li><b>Change your place, your time, your order.</b> The riskiest one in the morning, not at half past five</li><li><b>Put in a fault now and then.</b> In a team: a deliberate, harmless fault each month. Did somebody notice?</li></ul>
`,
      tip: 'If you\'ve approved five changes in a row without a single remark, there are two explanations. Either all of them were good. Or you\'ve stopped reading. Look at the third one again.'
    }
  ],
  exercises: [
    {
      id: 'approval-fatigue-1',
      title: 'Half past five',
      instructions: `<p>Three pull requests are waiting. All of them green. One changes who can see orders. You'd like to go home.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Do the two green ones (texts, a page). The one with the access tomorrow at nine', why: 'Nobody will suffer for a night. The other way round, perhaps somebody will.' },
      { text: 'Approve all three, they\'re green', why: 'The tests say nothing about who may see what. Nobody wrote one for it.' },
      { text: 'Read all three quickly', why: 'Then none of them has been read.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why does attention drop when an agent gets better?', options: ['Better agents write shorter code', 'The more often it was right, the less closely we look', 'It doesn\'t'], answer: 1, explain: 'With one mistake in a hundred, you\'ve fallen asleep by the time it comes.' },
    { q: 'What helps most against it?', options: ['More discipline: read each line twice, and take a break only when all of it\'s done', 'More coffee', 'Having less to read: smaller changes, better checks, a limit for what\'s waiting'], answer: 2, explain: 'Discipline runs out at half past five.' },
    { q: '"LGTM" or "Checked: only the owner can cancel"? Why the second one?', options: ['To write it, you have to have looked', 'It\'s longer, so it\'s more polite', 'For the statistics'], answer: 0, explain: 'And the next person knows what has been checked.' }
  ],
  project:
  {
    id: 'approval-fatigue-p',
    title: 'Your limits',
    instructions: `<p>Watch yourself for a week, or look back at the last one.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How many changes did you review? How many remarks did you make?', placeholder: '...', rows: 4 }, { label: '2. When did you approve something that you hadn\'t read?', placeholder: '...', rows: 4 }, { label: '3. Your limit: how many may wait at the same time?', placeholder: '...', rows: 4 }, { label: '4. Your fixed question', placeholder: '...', rows: 4 }, { label: '5. What can become a check so that you have less to read?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers are honest', 'I\'ve got a limit that I\'ll keep to tomorrow'],
    model: `<p><b>Week:</b> 23 changes, 4 remarks. All 4 before noon.</p>
<p><b>Not read:</b> Thursday evening, two of them. In one, a debug message was left in.</p>
<p><b>Limit:</b> two waiting.</p>
<p><b>Question:</b> "What's the worst thing that this could do on rehearsal day?"</p>
<p><b>Check:</b> forbidding <code>console.log</code> in the linter. Three minutes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
