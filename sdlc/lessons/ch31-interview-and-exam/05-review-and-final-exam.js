window.LESSONS.push({
  id: 'review-and-final-exam',
  title: 'Review and final exam',
  summary: '100 questions across all the chapters.',
  sections: [
    {
      heading: 'You\'ve come a long way',
      html: `
<p>31 chapters ago, "making software" was perhaps "writing code". Now you know how to find a problem that's worth it, agree on something in such a way that both sides sleep well, choose a stack that fits people instead of fashions, build it in thin threads, test it by risk, bring it live without drama, look after it for years, and switch it off kindly.</p>
<p>If you only keep ten sentences:</p>
<ol><li><b>What for?</b> Nothing else helps if nobody knows that.</li><li><b>Musts first, then points, then a small trial.</b> And write down what you're giving up.</li><li><b>The best stack is the one that these people can look after for that long.</b></li><li><b>What's not included</b> belongs in the contract, on the same page as the price.</li><li><b>A thin thread through everything,</b> as early as possible, live.</li><li><b>Small.</b> Changes, tickets, releases.</li><li><b>Test where it hurts most,</b> and never adapt the test to the fault.</li><li><b>Practise the way back</b> before you need it.</li><li><b>It wasn't Jonas.</b> It was what the system let through.</li><li><b>Whoever merges is responsible,</b> whoever or whatever wrote it.</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>The exam has <b>100 questions</b> from all the chapters. Plan about an hour in one go, because a half-finished exam isn't saved. At the end you get a <b>report by chapter</b>: where you're sure, and which chapters are worth another look. Go to <a href="#/final">the final exam</a> when you're ready.</p>
<p>A good way: do it once without preparing. Repeat the three weakest chapters, especially their fix-it sets. Do it again after a week. Whatever you still know then, you'll keep.</p>
<p><b>And after that?</b> The courses Project Management, DevOps, Software Architecture and System Design go deeper where this one only opened a door. But the best next step is a different one: page 1 of your own folder from Chapter 30.</p>
`,
      tip: 'Before the exam, explain the six phases to somebody at the kitchen table, with a single story. Wherever you get stuck is what you should read again.'
    }
  ],
  exercises: [
    {
      id: 'review-and-final-exam-1',
      title: 'Three weak chapters',
      instructions: `<p>The report shows: agreements 40%, data 50%, deployment 60%. Everything else is over 80%. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Repeat the whole course.', why: 'That\'s 221 lessons because of three gaps.' },
      { text: 'The labs and fix-it sets of these three, then the exam again in a week.', why: 'Practise where it\'s missing, with a little distance in between.' },
      { text: 'Again straight away, until it says 100%.', why: 'Then you know the questions, not the subject.' },
      { text: 'Leave out agreements, that\'s for lawyers.', why: 'Until the first client says: "I thought that was included."' }
    ],
      answer: 1
    },
    {
      id: 'review-and-final-exam-2',
      title: 'One change, all six phases',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Hana counts 14 calls about the same question', 'Theo tries out two versions with three customers', 'You build it, behind a switch, with two tests', 'The pipeline and Elif check it, rare cases included', '5% of the customers see it, a day later all of them', 'After two weeks, there are 3 calls left, and the switch is removed']
    }
  ],
  quiz: [
    { q: 'What\'s the best way of using the report after the exam?', options: ['Ignore it', 'Repeat all the chapters', 'Practise the weakest chapters, and take the exam again after a week'], answer: 2, explain: 'Distance helps you to remember.' },
    { q: 'Which sentence sums up choosing a stack best?', options: ['The best stack is the one that these people can look after for as long as it\'s needed', 'The newest one wins', 'The fastest one wins'], answer: 0, explain: 'People, needs and time come before names.' },
    { q: 'When has a product been successful?', options: ['When it\'s live', 'When all the tests are green', 'When it helps the people it was made for, and somebody can look after it'], answer: 2, explain: 'Going live is the middle of the story, not the end.' }
  ],
  project:
  {
    id: 'review-and-final-exam-p',
    title: 'What I take with me',
    instructions: `<p>A letter to yourself, to be opened in six months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What will I do differently from Monday on? One thing', placeholder: '...', rows: 4 }, { label: '2. Which chapter changed my mind, and about what?', placeholder: '...', rows: 4 }, { label: '3. What will I build, and who\'ll see it by when?', placeholder: '...', rows: 4 }, { label: '4. Which habit do I want to have in six months?', placeholder: '...', rows: 4 }, { label: '5. Who would I explain something from this course to? What?', placeholder: '...', rows: 4 }],
    checklist: ['The one thing is so small that it works on Monday', 'There\'s a date in it', 'The letter\'s in the calendar'],
    model: `<p><b>Monday:</b> before I build something, I write down what's <i>not</i> included.</p>
<p><b>Changed my mind:</b> Chapter 25. I thought that maintenance was the boring part. It's the longest one, and the one where you find out whether you did well.</p>
<p><b>Building:</b> reservations, but only as a trial with paper cards. Ana sees it on 14 February.</p>
<p><b>Habit:</b> "Next: ..." at the end of every evening.</p>
<p><b>Explaining:</b> to Karl, why three tests are worth more than a promise. With the ladder.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
