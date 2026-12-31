window.LESSONS.push({
  id: 'test-tasks',
  title: 'Tasks, not instructions',
  summary: '"Get home by six" instead of "click here".',
  sections: [
    {
      heading: 'The answer in the question',
      html: `
<p>"Please click 'Prices' and find the price for children." Everybody manages it. What have you learned? That people can read the word "Prices".</p>
<p>A good task describes <b>a situation and a goal</b> and leaves the way open:</p>
<p>> "It's Saturday. You're at the harbour with two children, aged 3 and 9, and would like to go to Tern. What would it cost you?"</p>
<p>Now you see whether Marek finds it, and <b>where Marek looks first</b>.</p>
`
    },
    {
      heading: 'Five rules',
      html: `
<ol><li><b>A situation</b> in which the person could really be.</li><li><b>A goal, not a way.</b> No "click", no "go to".</li><li><b>No words from the screen.</b> "Get your money back" is on the button. Say: "Your ferry was cancelled. What do you do?"</li><li><b>A clear end.</b> You have to be able to see whether it's been solved.</li><li><b>Everyday language</b>, as if you were telling a friend.</li></ol>
<p>Three to five tasks in 45 minutes are plenty. Start with an easy one, so that people get going.</p>
`
    },
    {
      heading: 'What you say before and after',
      html: `
<p><b>Before:</b> "We're testing the design, not you. If something doesn't work, it's our fault. Please say aloud what you're thinking. I'll hardly answer questions, because I want to see how it goes without me."</p>
<p><b>After each task,</b> two questions: "How was that?" and "On a scale from 1 (very difficult) to 7 (very easy)?" The figure isn't exact, but it lets you compare rounds.</p>
`,
      tip: 'Test the tasks beforehand on somebody who has nothing to do with the project. If you hear "What do you mean by that?", rewrite it.'
    }
  ],
  exercises: [
    {
      id: 'test-tasks-1',
      title: 'Write three tasks',
      instructions: `<p>The prototype can: show sailings, buy tickets for families, show what's on when a ferry's cancelled.</p>`,
      kind: 'doc',
      title: 'Test plan: tasks',
facts: '<ul><li>On the screens it says: "Next sailings", "Who\'s travelling?", "Buy ticket", "Pay", "Cancelled"</li><li>To check: do people find the next ferry? Do they get the price for a family right? Do they know what to do in case of a cancellation?</li></ul>',
parts: [
  { id: 'a', label: 'Task 1: next ferry (easy)', rows: 3, need: [[{ min: 12 }, 'A situation, not just a sentence'], [{ not: ['click', 'press', 'tap', 'next sailings', 'open the'] }, 'No way and no word from the screen']] },
  { id: 'b', label: 'Task 2: family', rows: 3, need: [[['child', 'children', 'daughter', 'son', 'kids'], 'Who\'s travelling along?'], [{ number: true }, 'Ages or a number, so that there\'s a right answer'], [{ not: ['click', 'press', 'tap', 'who\'s travelling', 'buy ticket'] }, 'No words from the screen']] },
  { id: 'c', label: 'Task 3: it isn\'t sailing', rows: 3, need: [[['wind', 'storm', 'isn\'t', 'not sail', 'message', 'text', 'phone'], 'What has happened?'], [['what', 'how', '?'], 'An open question at the end'], [{ not: ['click', 'press', 'tap', 'cancelled'] }, 'No words from the screen']] }
],
check: ['Each task has an end that I can recognise'],
      hint: 'Begin with "It\'s Saturday morning ..." or "Imagine you ..."',
      solution: `a: It's Tuesday afternoon. You've finished work in Saltmere and would like to go home to Alder as soon as possible. When will you get there?
b: You'd like to go to Tern on Saturday, with your two children. They're 3 and 9. What will that cost you altogether?
c: You're having breakfast. Your phone shows a message: the wind is too strong for your ferry at 10:15. You have an appointment at 13:00. What do you do?`
    },
    {
      id: 'test-tasks-2',
      title: 'Good task or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Gives it away', 'Unclear end'],
      items: [
      { text: '"You\'ve left your hat on the ferry. What now?"', bucket: 'Good', why: 'Situation, goal, no hint.' },
      { text: '"Use the search to find dogs"', bucket: 'Gives it away', why: 'The way is given.' },
      { text: '"Have a look round"', bucket: 'Unclear end', why: 'When\'s that finished?' },
      { text: '"Your mother uses a wheelchair and would like to come along to Rowan. What does she have to know?"', bucket: 'Good', why: 'A goal with an answer.' },
      { text: '"Buy a ticket with \'Buy ticket\'"', bucket: 'Gives it away', why: 'A reading test.' },
      { text: '"Test the app as you like"', bucket: 'Unclear end', why: 'Everybody tests something else.' }
    ]
    },
    {
      id: 'test-tasks-3',
      title: '"Can I pay with cash?"',
      instructions: `<p>During the task, the person asks you a question. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What would you do if I weren\'t here?"', why: 'Friendly, and the person goes on.' },
      { text: '"I\'m not allowed to tell you that."', why: 'Sounds like an examination.' },
      { text: '"Yes, on board."', why: 'Now you know nothing about whether it says so.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What belongs in a good task?', options: ['An exact description of the way', 'A situation and a goal', 'As many words from the interface as possible, so that people find their way'], answer: 1, explain: 'The way is exactly what you want to see.' },
    { q: '"Cancel your booking" is a bad task. Why?', options: ['The word is on the button', 'It\'s too negative', 'Because hardly anyone cancels, so it isn\'t worth testing'], answer: 0, explain: 'Then it\'s only a search for a word.' },
    { q: 'Someone asks you for help during the test. What do you do?', options: ['Help at once, out of politeness', 'Say nothing at all and look at your notes', 'Ask back: "What would you do without me?"'], answer: 2, explain: 'That way you stay friendly and learn something.' }
  ],
  project:
  {
    id: 'test-tasks-p',
    title: 'Your test plan',
    instructions: `<p>Write a one-page plan for a test of your prototype.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question the test should answer', placeholder: '...', rows: 4 }, { label: 'Who takes part, and where do you find them?', placeholder: '...', rows: 4 }, { label: 'Your introduction in three sentences', placeholder: '...', rows: 4 }, { label: 'Three tasks', placeholder: '...', rows: 4 }, { label: 'By what do you recognise that a task has been solved?', placeholder: '...', rows: 4 }],
    checklist: ['I tried out the tasks on somebody', 'No word from the screens is in the tasks'],
    model: `<p><b>Question:</b> does anybody in the house see within a minute whether they have to do something?</p>
<p><b>Who:</b> three neighbours from the house next door, on the stairs.</p>
<p><b>Introduction:</b> "I'm testing this sheet, not you. Please think aloud. I'll answer questions afterwards."</p>
<p><b>Tasks:</b> 1. "It's Tuesday evening and you've just come home. Do you still have to do something?" 2. "You're going on holiday for two weeks. What do you do?" 3. "You've done your job. What now?"</p>
<p><b>Solved:</b> 1. They say a name. 2. They swap or tell somebody. 3. They pass on the flag.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
