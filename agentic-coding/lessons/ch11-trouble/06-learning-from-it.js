window.LESSONS.push({
  id: 'learning-from-it',
  title: 'Learning from it',
  summary: 'One fix in the set-up for each repeated failure.',
  sections: [
    {
      heading: 'Five minutes afterwards',
      html: `
<p>After something has gone wrong, everybody wants to move on. But the best time to prevent it from happening again is <b>now</b>, as long as you still know what it was like. It takes five minutes and five questions:</p>
<ol><li>What happened? (No blame, only facts.)</li><li>How did we notice? How could we have noticed sooner?</li><li>What was the cause? And why was that possible?</li><li><b>What do we change in the set-up?</b> One thing. A check, a rule, a right, an example</li><li>How will we see that it works?</li></ol>
<p>Number 4 is the core. "Be more careful next time" isn't a measure. Neither you nor the agent will remember it.</p>
`,
      tip: 'Collect these reviews in a file, <code>docs/mishaps.md</code>, five lines each. After three months, you\'ll see what keeps coming back. And that\'s where the next big improvement is.'
    }
  ],
  exercises: [
    {
      id: 'learning-from-it-1',
      title: 'A short review',
      instructions: `<p>On Friday at 18:20, it was noticed that the test data had landed in the real database: six invented stalls stood on the page for 40 minutes. Write the review.</p>`,
      kind: 'doc',
      title: 'docs/mishaps.md: invented stalls on the page',
facts: '<b>What happened</b><ul><li>17:40: the agent ran <code>npm run seed</code> to fill the test database</li><li>In the terminal, <code>DATABASE</code> was still set to the real one, from the morning</li><li>18:20: Bea rings up: "Who is Fantasy Fish?"</li><li>18:25: the six stalls deleted, nothing else damaged</li><li><code>seed</code> doesn\'t check where it\'s writing to</li></ul>',
parts: [
  { id: 'what', label: 'What happened', rows: 2, need: [[['seed', 'test data', 'invented'], 'The event'], [['40', '17:40'], 'How long'], [{ not: ['stupid', 'careless', 'fault of'] }, 'Without blame']] },
  { id: 'seen', label: 'How we noticed', rows: 2, need: [[['bea'], 'Who noticed'], [['sooner', 'earlier', 'alert', 'could have'], 'How it could have been noticed sooner']] },
  { id: 'why', label: 'The cause', rows: 2, need: [[['database', 'real'], 'What was set'], [['check', 'no question', 'without asking'], 'Why that was possible']] },
  { id: 'fix', label: 'What we change', hint: 'In the set-up. Not "be careful"', rows: 2, need: [[['seed'], 'At which place'], [['refuse', 'stop', 'abort', 'only', 'deny', 'forbid', 'block'], 'What will no longer be possible'], [{ not: ['careful', 'pay attention', 'remember to'] }, 'Not a good intention']] },
  { id: 'proof', label: 'How we\'ll see that it works', rows: 2, need: [[['test', 'try', 'run', 'message', 'red'], 'A trial']] }],
      solution: `what: At 17:40, npm run seed wrote six invented stalls into the real database. They were on the page for 40 minutes.
seen: Bea rang up. A daily look at the number of stalls could have shown it sooner.
why: In the terminal, DATABASE still pointed to the real one from the morning, and seed doesn't check where it writes.
fix: The script seed refuses to start unless the name of the database ends in -test.
proof: A test starts seed with the real name and expects the message "Not a test database".`
    }
  ],
  quiz: [
    { q: 'What isn\'t a measure?', options: ['A check that refuses a wrong database', '"We\'ll be more careful next time"', 'A line in the instructions, with a reason'], answer: 1, explain: 'Good intentions don\'t last until Friday evening.' },
    { q: 'When\'s the best time for a review?', options: ['Right afterwards, as long as you still know what it was like', 'At the end of the year', 'When it has happened three times'], answer: 0, explain: 'It takes five minutes.' },
    { q: 'Why no blame?', options: ['To be polite', 'Because nobody ever does anything wrong', 'Otherwise the facts get hidden, and it happens again'], answer: 2, explain: '"Why was that possible?" is the better question.' }
  ],
  project:
  {
    id: 'learning-from-it-p',
    title: 'Your last mishap',
    instructions: `<p>Write a short review of something that went wrong for you recently.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happened?', placeholder: '...', rows: 4 }, { label: '2. How was it noticed? How could it have been sooner?', placeholder: '...', rows: 4 }, { label: '3. Cause, and why it was possible', placeholder: '...', rows: 4 }, { label: '4. One change in the set-up', placeholder: '...', rows: 4 }, { label: '5. How do you see that it works?', placeholder: '...', rows: 4 }],
    checklist: ['Nobody is blamed in it', 'The change has been made, not only planned'],
    model: `<p><b>What:</b> the invitation went out to 22 people with last year's date.</p>
<p><b>Noticed:</b> Karl replied: "See you in 2025?" A look at the preview would have been enough.</p>
<p><b>Cause:</b> the date was typed into the template by hand.</p>
<p><b>Change:</b> the template takes the date from concerts.json. If it's in the past, sending is refused.</p>
<p><b>See:</b> tried it with last year's concert. Refused.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
