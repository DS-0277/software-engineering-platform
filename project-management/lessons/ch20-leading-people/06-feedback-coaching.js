window.LESSONS.push({
  id: 'feedback-coaching',
  title: 'Feedback and coaching',
  summary: 'Specific, kind and useful.',
  sections: [
    {
      heading: 'What feedback is for',
      html: `
<p>Good feedback helps somebody to do something differently tomorrow (or exactly the same again). Everything else is letting off steam. A simple form is called <b>SBI</b>:</p>
<ul><li><b>Situation:</b> when and where?</li><li><b>Behaviour:</b> what did I see or hear? (Without judging. What a camera would have recorded.)</li><li><b>Impact:</b> what did it do?</li></ul>
<p>> "You're unreliable." is a judgement. Nobody can do anything with it except defend themselves. > "Yesterday at nine, the drawings weren't there. Lee was on site for two hours and couldn't begin." Now you can talk about it.</p>
<p>Then <b>ask</b>: "How do you see it?" Perhaps the server was down.</p>
`
    },
    {
      heading: 'When and where',
      html: `
<p>Praise in public (if the person likes that), criticise in private. Soon, but not while furious. And more praise than criticism, <i>because</i> it helps: if you hear exactly what was good, you can do it again. "Great job!" is nice. "The photo with the ruler beside it meant that Lee didn't have to ask" is useful.</p>
<p>Forget the "sandwich" of praise, criticism, praise. After the second time, everybody waits for the middle layer, and the praise is worthless.</p>
`
    },
    {
      heading: 'Coaching: asking instead of answering',
      html: `
<p>When somebody comes with a problem, you usually know a solution at once. If you give it, they'll be back tomorrow. If you <b>ask</b>, they'll learn something. The GROW questions help:</p>
<ul><li><b>Goal:</b> What do you want to achieve?</li><li><b>Reality:</b> How is it at the moment? What have you tried?</li><li><b>Options:</b> What could you do? What else? <i>What else?</i></li><li><b>Will:</b> What will you do, and when?</li></ul>
<p>Not for emergencies. If the kitchen's on fire, say where the extinguisher is.</p>
`,
      tip: 'Ask before you give feedback: "Do you have five minutes? I\'d like to tell you something about yesterday." And ask for some yourself: "What\'s one thing I could do better?" Then keep quiet and say thank you.'
    }
  ],
  exercises: [
    {
      id: 'feedback-coaching-1',
      title: 'The long meetings',
      instructions: `<p>Sam's meetings always run over by half an hour. What do you say to him, in private?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Some people have said that ..."', why: 'Who? From now on, he\'ll be looking around the room.' },
      { text: '"Great meetings! Perhaps a bit long. But great!"', why: 'He\'s heard "great" twice.' },
      { text: '"Your meetings are a disaster."', why: 'Now it\'s about pride.' },
      { text: '"The last three ended at 11:30 instead of 11:00. Lee missed a customer yesterday because of it. How do you see it?"', why: 'Facts, consequence, question.' }
    ],
      answer: 3
    },
    {
      id: 'feedback-coaching-2',
      title: 'Observation or judgement?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Observation', 'Judgement'],
      items: [
      { text: 'The mail had no date in it', bucket: 'Observation', why: '' },
      { text: 'You interrupted Noor three times', bucket: 'Observation', why: '' },
      { text: 'The report came on Wednesday, we had said Monday', bucket: 'Observation', why: '' },
      { text: 'You\'re not interested in the project', bucket: 'Judgement', why: '' },
      { text: 'That was careless', bucket: 'Judgement', why: '' },
      { text: 'You never listen', bucket: 'Judgement', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What does SBI stand for?', options: ['Say, Blame, Improve', 'Situation, Behaviour, Impact', 'Start, Break, Interview', 'Strength, Bad, Idea'], answer: 1, explain: 'What happened, what did you see, what did it do?' },
    { q: 'Which is an observation?', options: ['"You\'re lazy"', '"You don\'t care"', '"The list was missing four of ten names"', '"That was unprofessional"'], answer: 2, explain: 'A camera could have recorded it.' },
    { q: 'What\'s the most important thing about coaching?', options: ['Having the best answer', 'Asking so that the other person finds their own way', 'Being quick', 'Giving marks'], answer: 1, explain: 'Not for emergencies, though.' }
  ],
  project:
  {
    id: 'feedback-coaching-p',
    title: 'Two messages',
    instructions: `<p>Write two pieces of feedback that you could really give this week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Something good: situation, behaviour, impact', placeholder: '...', rows: 4 }, { label: '2. Something difficult: situation, behaviour, impact, question', placeholder: '...', rows: 4 }, { label: '3. When and where will you say it?', placeholder: '...', rows: 4 }, { label: '4. Whom will you ask for feedback on yourself? With which question?', placeholder: '...', rows: 4 }],
    checklist: ['A camera could have recorded the behaviour', 'The difficult one ends with a real question', 'There\'s a time for both'],
    model: `<p><b>Good:</b> "On Monday, when everybody was talking at once, you wrote the three questions on the wall. After that we were finished in ten minutes."</p>
<p><b>Difficult:</b> "On the last two Thursdays, you came at 8:20, we'd said 8:00. The delivery was standing in the rain because I can't carry it in alone. What's happening on Thursdays?"</p>
<p><b>When:</b> good one today, over coffee. Difficult one tomorrow, on the walk to the car.</p>
<p><b>Afterwards:</b> On Thursdays he takes his son to school. Now the delivery comes at half past eight. That was all it was.</p>
<p><b>For me:</b> Noor. "What do I do that makes your work harder?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
