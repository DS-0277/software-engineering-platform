window.LESSONS.push({
  id: 'review-and-final-exam',
  title: 'Review and final exam',
  summary: 'The whole course, and 100 questions.',
  sections: [
    {
      heading: 'You\'ve come a long way',
      html: `
<p>28 chapters ago, the question was what an agent is at all. Now you can brief one, set limits for it, check it, have several work side by side, bring a product into the world with it, and say calmly when you'd rather do it yourself.</p>
<p>If you only keep ten sentences:</p>
<ol><li><b>You're responsible for what you merge.</b> Whoever typed it.</li><li><b>Goal, reason, limits, proof.</b> The rest is decoration.</li><li><b>Without a check, there's no "finished".</b></li><li><b>One task, one session, one commit.</b></li><li><b>First commit, then ask.</b> Then everything's allowed to go wrong.</li><li><b>A sentence is a request. A lock is a lock.</b></li><li><b>Text can give orders.</b> Untrusted text, secrets and a way out never belong together.</li><li><b>You're the narrow place.</b> Start less, finish more.</li><li><b>Measure, don't feel.</b></li><li><b>What's right is up to you.</b> An agent can build anything. It can't want anything.</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>The exam has <b>100 questions</b> from all the chapters. Plan about an hour in one go, because a half-finished exam isn't saved. At the end, you'll get a <b>report by chapter</b>. Go to <a href="#/final">the final exam</a> when you're ready.</p>
<p>A good way: do it once without preparing. Repeat your three weakest chapters, above all their repair sets. Do it again after a week. Whatever you still know then, you'll keep.</p>
`
    },
    {
      heading: 'And after that?',
      html: `
<p>Names, prices and modes in this course will go out of date, some of them soon. What's in the ten sentences won't, or not as quickly. If you want to know what's happening <b>inside</b> an agent, look at the <a href="../ai-engineering/index.html">AI Engineering course</a>. And the <a href="../sdlc/index.html">SDLC course</a> covers everything around the code: customers, contracts, operation.</p>
<p>But the best next step is a different one: <b>page 1 of your own product.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'review-and-final-exam-1',
      title: 'One change, the way you do it now',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Somebody has a wish, and you ask what\'s behind it', 'A page of spec, with examples and "not included"', 'Commit, new session, a brief with proof', 'The agent builds, the check turns green', 'You read by risk, and find something', 'Merge, watch, and write the one missing rule into the frame']
    }
  ],
  quiz: [
    { q: 'Which sentence sums up the whole course best?', options: ['"The newest model wins"', '"Whoever merges is responsible, and what\'s right is decided by people"', '"Agents make developers superfluous, and it\'s only a question of a few years"'], answer: 1, explain: 'Everything else is craft around it.' },
    { q: 'What\'s the best way of using the exam report?', options: ['Practise the weakest chapters, and take it again after a week', 'Ignore it', 'Take it again straight away until it says 100%'], answer: 0, explain: 'With a little distance, it sticks.' },
    { q: 'What goes out of date the quickest?', options: ['Small steps', 'Reading before merging', 'Names, prices and modes of the tools'], answer: 2, explain: 'So look at the release notes, once a week, ten minutes.' }
  ],
  project:
  {
    id: 'review-and-final-exam-p',
    title: 'A letter to yourself',
    instructions: `<p>To be opened in six months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What will I do differently from Monday on? One thing', placeholder: '...', rows: 4 }, { label: '2. Which lesson changed my mind, and about what?', placeholder: '...', rows: 4 }, { label: '3. What will I build, for whom, and by when?', placeholder: '...', rows: 4 }, { label: '4. What will I go on doing by hand?', placeholder: '...', rows: 4 }, { label: '5. Who will I explain something from this course to? What?', placeholder: '...', rows: 4 }],
    checklist: ['The one thing is so small that it works on Monday', 'There\'s a date in it', 'The letter\'s in the calendar'],
    model: `<p><b>Monday:</b> commit before every brief.</p>
<p><b>Changed my mind:</b> Lesson 10.4. I thought that more code was more progress.</p>
<p><b>Building:</b> the key page for the choir. The caretaker sees it on 24 January.</p>
<p><b>By hand:</b> SQL, Wednesdays at half past eight. And the start page, because I love it.</p>
<p><b>Explaining:</b> to Karl, why "please never do that" isn't a lock.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
