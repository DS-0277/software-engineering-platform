window.LESSONS.push({
  id: 'first-interview',
  title: 'Your first interview',
  summary: 'Opening, following up, and staying silent.',
  sections: [
    {
      heading: 'Forty-five minutes with Leila',
      html: `
<p>An interview has a shape. If you know it, you'll be less nervous:</p>
<ol><li><b>Arrive (5 minutes).</b> Thank them, say what it's about, ask for consent. Then something easy: "Tell me a bit about where you live."</li><li><b>Tell (30 minutes).</b> One big topic, one story after the other. You follow, you don't steer.</li><li><b>Look closer (5 minutes).</b> "You said earlier that ... What exactly was that?"</li><li><b>Close (5 minutes).</b> "Is there something I should have asked?" That's often where the best things come from. Then say thank you, with money.</li></ol>
<p>The list of questions is a safety net, not a script. If Leila tells you something better, forget the list.</p>
`
    },
    {
      heading: 'The hardest part: saying nothing',
      html: `
<p>After an answer, count silently to four. It feels like an hour. The other person thinks, and then comes the sentence with "actually ...".</p>
<p>These small tools help too:</p>
<ul><li><b>Repeat the last words:</b> "... to the whole street?"</li><li><b>Go deeper:</b> "What do you mean by 'the usual way'?"</li><li><b>Go back:</b> "And before that?"</li><li><b>Have it shown:</b> "Can you show me on your phone?"</li></ul>
`
    },
    {
      heading: 'In pairs',
      html: `
<p>One asks, the other one writes. If you do both, you do neither well. The person who writes sits a little to the side and says nothing until the end.</p>
<p>Straight afterwards, take ten minutes together: "What surprised you?" After the next talk, you'll have forgotten half of it.</p>
`,
      tip: 'Listen to a recording of yourself, once. It\'s unpleasant, and it teaches you more than any book. Count how often you interrupted.'
    }
  ],
  exercises: [
    {
      id: 'first-interview-1',
      title: 'Put the talk in order',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Say thank you, explain what it\'s about and get consent', 'An easy question to begin with', '"Tell me about the last time ..."', 'Ask about details of what was said', '"Is there something I should have asked?"', 'Hand over the money and say goodbye', 'Write down what surprised you, together']
    },
    {
      id: 'first-interview-2',
      title: 'Silence',
      instructions: `<p>You ask a question, and Henrik looks out of the window without saying anything. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask the question again in other words', why: 'Henrik was just thinking, and now there are two questions.' },
      { text: 'Wait', why: 'Silence is work. The answer is on its way.' },
      { text: 'Offer a few answers to choose from', why: 'Henrik politely picks one of yours.' }
    ],
      answer: 1
    },
    {
      id: 'first-interview-3',
      title: 'Which tool is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Deeper', 'Back in time', 'Repeating', 'Showing'],
      items: [
      { text: '"What do you mean by \'the usual mess\'?"', bucket: 'Deeper', why: 'You have a word explained.' },
      { text: '"And what happened before that?"', bucket: 'Back in time', why: 'Stories often start earlier than people think.' },
      { text: '"... on the couch?"', bucket: 'Repeating', why: 'You repeat the last words, and the story goes on.' },
      { text: '"Could you open it on your phone for me?"', bucket: 'Showing', why: 'Now you see it instead of hearing about it.' },
      { text: '"Can you give me an example?"', bucket: 'Deeper', why: 'From the general to the event.' },
      { text: '"Always ask Bea?"', bucket: 'Repeating', why: 'Short, and it invites them to go on.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the list of questions for?', options: ['It\'s a safety net if the talk gets stuck', 'It has to be worked through completely', 'It\'s sent to the participants beforehand'], answer: 0, explain: 'If a better story comes up, follow the story.' },
    { q: 'After an answer, it\'s quiet for three seconds. What\'s a good reaction?', options: ['Quickly ask the next question, so that nobody feels uncomfortable', 'Wait a bit longer', 'Say something about yourself'], answer: 1, explain: 'The second part of the answer is often the more interesting one.' },
    { q: 'Why do two people go to an interview?', options: ['So that the person feels safer', 'So that one can check whether the other asks the right questions', 'Because asking and writing at the same time doesn\'t work well'], answer: 2, explain: 'One is fully with the person, the other one with the notes.' },
    { q: 'Leila mentions "the message from Kaya". What do you do?', options: ['Note it and go on with the list', 'Repeat it as a question: "The message?"', 'Explain that the company can\'t be responsible for that kind of thing'], answer: 1, explain: 'A small word that you don\'t know is an invitation.' }
  ],
  project:
  {
    id: 'first-interview-p',
    title: 'A guide on one page',
    instructions: `<p>Write the guide for a 30-minute talk with somebody who waits a lot: at the doctor's, at the workshop, for a train.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Arrive: what do you say in the first two minutes?', placeholder: '...', rows: 4 }, { label: 'The easy question to begin with', placeholder: '...', rows: 4 }, { label: 'The big question about the last time', placeholder: '...', rows: 4 }, { label: 'Three possible follow-ups', placeholder: '...', rows: 4 }, { label: 'The last question', placeholder: '...', rows: 4 }],
    checklist: ['There are fewer than ten questions', 'None of them can be answered with yes or no', 'The first two minutes say that people can stop'],
    model: `<p><b>Arrive:</b> "Thank you for taking the time. I'd like to understand what waiting is like. There are no wrong answers, and we can stop whenever you like. May I take notes?"</p>
<p><b>Easy:</b> "What did you do this morning before you came here?"</p>
<p><b>Big:</b> "Tell me about the last time you waited here, from the door on."</p>
<p><b>Follow-ups:</b> "What did you do then?" "How did you know that it was your turn?" "Can you show me?"</p>
<p><b>Last:</b> "Is there something about waiting that I should have asked?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
