window.LESSONS.push({
  id: 'early-feedback',
  title: 'Showing it early',
  summary: 'Asking for the feedback you need.',
  sections: [
    {
      heading: '"So, what do you think?"',
      html: `
<p>That's the worst question. You'll get: "Nice", "I don't like green", "My brother-in-law has an app that ...". All of it's an answer to your question. The question was no good.</p>
<p>Good feedback begins with <b>you</b>: you say what it's about, where you are and what you need.</p>
`
    },
    {
      heading: 'Four sentences to begin with',
      html: `
<ol><li><b>The goal:</b> "Marek should know what it costs before queuing."</li><li><b>The state:</b> "This is a wireframe, about 30% done."</li><li><b>The question:</b> "Is anything missing that Marek needs for the decision?"</li><li><b>What isn't up for discussion today:</b> "The colours come next week."</li></ol>
<p>Showing it at 30% feels early. That's right. At 90%, people don't dare say any more that the direction's wrong, and you don't want to hear it any more.</p>
`
    },
    {
      heading: 'When you give feedback',
      html: `
<ul><li><b>Ask first, then judge:</b> "What did you want to achieve with it?"</li><li><b>Say what you notice and what follows from it:</b> "The price is at the very bottom. Marek would have to scroll in the queue." Not: "The price is badly placed."</li><li><b>Describe the problem, leave the solution open.</b> "What if ...?" is all right. "Do it like this!" isn't.</li><li><b>Say what works too,</b> precisely. Otherwise it disappears in the next version.</li><li><b>Not the person:</b> "The list" and not "You".</li></ul>
`
    },
    {
      heading: 'Not every opinion counts the same',
      html: `
<p>Feedback from colleagues is an <b>opinion</b>, worth its weight in experience. A passenger who fails is an <b>observation</b>. If the two contradict each other, the observation wins. And if you're both only guessing, test it.</p>
<p>At the end, say aloud what you're taking along and what you aren't, with the reason. People accept a "no" if they've noticed that they were heard.</p>
`,
      tip: 'Don\'t defend yourself. Write it down. You can disagree tomorrow. Today you\'re finding out.'
    }
  ],
  exercises: [
    {
      id: 'early-feedback-1',
      title: 'Which feedback is useful?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Take our competitor\'s version."', why: 'A solution without a problem.' },
      { text: '"It looks somehow cheap."', why: '"Somehow" doesn\'t help. Ask: "Where exactly?"' },
      { text: '"The heading and the button say different things. I wouldn\'t know whether I\'m buying or only reserving."', why: 'Observation and consequence, no order.' }
    ],
      answer: 2
    },
    {
      id: 'early-feedback-2',
      title: 'Your four sentences',
      instructions: `<p>You're showing the wireframe of the booking to Theo and Mai tomorrow. Write the beginning.</p>`,
      kind: 'doc',
      title: 'Beginning of the critique',
facts: '<ul><li>Goal of the redesign: 70 of 100 finish the booking, today it\'s 46</li><li>State: wireframes of four screens, the texts are real, no colours</li><li>You\'re not sure about screen 2: people and bicycles on one page</li></ul>',
parts: [
  { id: 'goal', label: '1. What should it achieve?', rows: 2, need: [[['70', 'finish', 'complete'], 'The goal from the brief']] },
  { id: 'state', label: '2. How far along is it?', rows: 2, need: [[['wireframe', 'early', '%', 'draft', 'half'], 'The state']] },
  { id: 'ask', label: '3. What do you want to know?', rows: 2, need: [[['screen 2', 'second screen', 'bicycle', 'people'], 'The place that you\'re unsure about'], [['?'], 'A real question'], [{ not: ['what do you think', 'do you like'] }, 'Not "What do you think?"']] },
  { id: 'not', label: '4. What isn\'t it about today?', rows: 2, need: [[['colour', 'look', 'typeface', 'picture'], 'What comes later']] }
],
check: ['Theo and Mai can both answer the question'],
      solution: `goal: 70 of 100 people should finish the booking. Today it's 46.
state: These are wireframes of four screens, an early draft. The texts are real.
ask: On screen 2, people and bicycles are on one page. Where would somebody in a hurry overlook something?
not: Colours and typeface come later, not today.`
    }
  ],
  quiz: [
    { q: 'When do you show a draft for the first time?', options: ['Very early, at perhaps 30%', 'As soon as there\'s nothing left in it that could be criticised by anybody', 'Only when the client asks for it'], answer: 0, explain: 'Then the direction can still be changed.' },
    { q: 'Someone says: "The button must go to the top." What do you do?', options: ['Move it', 'Explain in detail why it\'s at the bottom and how long you thought about it', 'Ask what makes them say so'], answer: 2, explain: 'Behind the solution, there\'s a problem. That\'s what you want.' },
    { q: 'A colleague thinks that it\'s clear, but four of five passengers fail. What counts?', options: ['The colleague\'s experience', 'The observation', 'The average of both, so that neither of the two sides feels passed over'], answer: 1, explain: 'An opinion loses against an observation.' }
  ],
  project:
  {
    id: 'early-feedback-p',
    title: 'Get feedback',
    instructions: `<p>Show one of your wireframes to two people.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your four sentences', placeholder: '...', rows: 4 }, { label: 'What did they say? Opinion or observation?', placeholder: '...', rows: 4 }, { label: 'Which question did you ask in return?', placeholder: '...', rows: 4 }, { label: 'What are you taking along, what not, and why?', placeholder: '...', rows: 4 }],
    checklist: ['I wrote things down and didn\'t defend myself', 'I didn\'t ask "What do you think?"'],
    model: `<p><b>Four sentences:</b> "The whole house should know whose turn it is with the bins. It's a pencil sketch. How would you say that you've done it? The look comes later."</p>
<p><b>Sam:</b> "I'd look for a tick." (observation, went over it with a finger) <b>Jo:</b> "Green would be friendlier." (opinion)</p>
<p><b>Asked back:</b> "Where would the tick be?" Sam: "On the name."</p>
<p><b>Taking along:</b> the tick on the name. <b>Not:</b> green, because it isn't about that yet.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
