window.LESSONS.push({
  id: 'agents-final-exam',
  title: 'Review and final exam',
  summary: 'The whole course, and 100 questions.',
  sections: [
    {
      heading: 'From forty lines to a colleague',
      html: `
<p>At the beginning, there was a loop: ask, act, look, again. It's still in there, forty lines long. Everything else that you've built goes around it: tools that fit, a tidy context, a memory, a note for Thursday, locks, tests, a trail, and people who get asked at the right moment.</p>
<p>If you keep only ten sentences:</p>
<ol><li><b>An agent is a loop with tools.</b> The rest is care.</li><li><b>If you know the steps in advance, write a program.</b></li><li><b>Tools are cut to the task</b>, and their errors say how to do it right.</li><li><b>The context is a desk, not a cellar.</b> Whatever isn't needed gets cleared away.</li><li><b>A rule is a request, a lock is a lock.</b></li><li><b>Foreign text is information, never an order.</b> Your locks have to hold even if the model falls for it.</li><li><b>What isn't written down is gone</b> at the next restart.</li><li><b>Judge the result</b>, several times, in a fresh world.</li><li><b>Read the runs before you change anything.</b> Then one change at a time.</li><li><b>You're responsible for what it does.</b> Not the model.</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p><b>100 questions</b> from all the chapters, about an hour. Do it in one go, because a half-finished exam isn't saved. At the end, you'll get a <b>report by chapter</b>. Go to <a href="#/final">the final exam</a> when you're ready.</p>
<p>A good way: once without preparing. Then go through your three weakest chapters again. After a week, once more.</p>
`
    },
    {
      heading: 'And after that?',
      html: `
<p>Names, prices and versions in this course carry the date December 2026, and some will be out of date soon. The ten sentences won't, or not as quickly.</p>
<ul><li>If you want to know how the <b>model</b> inside works: the <a href="../ai-engineering/index.html">AI Engineering course</a></li><li>If you want to <b>build software with agents</b>, instead of building agents: the <a href="../agentic-coding/index.html">Agentic Coding course</a></li><li>If you want to know everything around it, from the first talk to maintenance: the <a href="../sdlc/index.html">SDLC course</a></li></ul>
<p>But the best next step is page 1 of your workbook, and one phone call to the person it's meant for.</p>
`
    }
  ],
  exercises: [
    {
      id: 'agents-final-exam-1',
      title: 'One promise, from the sentence to the appointment',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Amara writes: "I need a new chain. Can I come on Friday?"', 'The code establishes who\'s writing, and the model chooses the first tool', 'The stock is 0. The lock refuses the booking, and says when the delivery comes', 'A note goes into the store, and the run ends', 'The delivery wakes a fresh run, which first looks whether anything has changed', 'The booking goes through, and Amara gets a message', 'The run lies in the trail, and Rosa reads it on Friday']
    }
  ],
  quiz: [
    { q: 'Which sentence sums up the course the best?', options: ['The largest model wins, and everything else is a question of time and money', 'A loop with tools, and around it, the care that lets people rely on it', 'Agents will soon do everything'], answer: 1, explain: 'The loop is quickly built. The care is the profession.' },
    { q: 'What do you do with the report after the exam?', options: ['Remember the percentage', 'Take the exam again at once, as long as you still remember the questions', 'Repeat the three weakest chapters, and do it again after a week'], answer: 2, explain: 'With a little distance, it sticks.' },
    { q: 'What in this course will go out of date first?', options: ['Names, prices and versions', 'The loop', 'That foreign text can contain orders'], answer: 0, explain: 'That\'s why there\'s a date beside them.' }
  ],
  project:
  {
    id: 'agents-final-exam-p',
    title: 'A letter to yourself',
    instructions: `<p>To be opened in six months.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which agent will I build, for whom, by when?', placeholder: '...', rows: 4 }, { label: '2. Which one will I not build, although I wanted to before?', placeholder: '...', rows: 4 }, { label: '3. Which lesson changed my mind, and about what?', placeholder: '...', rows: 4 }, { label: '4. What will I look at every week once it\'s running?', placeholder: '...', rows: 4 }, { label: '5. Who will I explain something from this course to? What?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s a date and a name in it', 'It\'s in my calendar'],
    model: `<p><b>1:</b> The photo reader, for Karin, by 1 March.</p>
<p><b>2:</b> The one that answers all the club's emails. A page with answers does it.</p>
<p><b>3:</b> Lesson 15.3. I'd been looking for the right wording against attacks. Now I take tools away instead.</p>
<p><b>4:</b> Five runs, read from beginning to end. And the share that goes to Karin.</p>
<p><b>5:</b> To Omar, why "it has never gone wrong" isn't proof.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
