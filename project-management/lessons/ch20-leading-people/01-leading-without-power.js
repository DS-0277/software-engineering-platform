window.LESSONS.push({
  id: 'leading-without-power',
  title: 'Leading without being the boss',
  summary: 'Trust and influence.',
  sections: [
    {
      heading: 'Responsible for everything, boss of nobody',
      html: `
<p>You're responsible for a project with nine people, and not one of them reports to you. They have their own bosses, their own work, their own holidays. You can't give orders. That's the normal case in project management.</p>
<p>What you do have:</p>
<ul><li><b>Clarity.</b> You know what it's for and what comes next. That's rarer than you think.</li><li><b>Reliability.</b> You do what you say. After the third time, people begin to do the same.</li><li><b>Relationships.</b> You know what matters to somebody.</li><li><b>Usefulness.</b> You clear stones out of the way.</li><li><b>Access.</b> You can get a decision from Rosa within a day.</li></ul>
`
    },
    {
      heading: 'Trust is made of small things',
      html: `
<p>Trust doesn't come from a rafting trip. It grows from small, repeated experiences: <i>What you say is true. What you promise comes. You know what you're talking about. And you care about more than yourself.</i></p>
<p>It fills up drop by drop and empties out in one gush. The quickest way to empty it: passing on something that was said in confidence, or taking the credit for the work of others.</p>
`,
      tip: 'Praise upwards, by name, in writing. It costs two minutes, and it\'s the strongest currency that somebody without power has.'
    }
  ],
  exercises: [
    {
      id: 'leading-without-power-1',
      title: 'Does it fill or empty the account?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fills it', 'Empties it'],
      items: [
      { text: 'Saying "I don\'t know, I\'ll find out by tomorrow", and then doing so', bucket: 'Fills it', why: '' },
      { text: 'Naming a mistake of your own first', bucket: 'Fills it', why: '' },
      { text: 'Bringing back an answer on the promised day, even a bad one', bucket: 'Fills it', why: '' },
      { text: '"I", when it was the team', bucket: 'Empties it', why: '' },
      { text: 'Passing on something told in confidence', bucket: 'Empties it', why: '' },
      { text: 'Promising something that you can\'t influence', bucket: 'Empties it', why: '' }
    ]
    },
    {
      id: 'leading-without-power-2',
      title: 'Two bosses',
      instructions: `<p>Noor should do something for your project by Friday. Her boss wants something else from her by Friday. Noor comes to you, quite upset. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Do as you think best."', why: 'Then she carries the risk alone.' },
      { text: '"My project\'s more important."', why: 'Perhaps, but Noor can\'t decide that.' },
      { text: 'Take it off her: "That\'s not yours to sort out. I\'ll talk to your boss today, and then you\'ll hear one answer."', why: 'Two bosses are a matter for the two bosses.' },
      { text: '"Then do both, you\'re quick."', why: 'She\'ll remember that.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'You lead a project, but nobody reports to you. What helps you most?', options: ['A higher title', 'Clarity, reliability, and clearing obstacles out of the way', 'Strict e-mails', 'Copying in the bosses every time'], answer: 1, explain: 'Influence comes from usefulness and trust.' },
    { q: 'Two bosses want something from the same person by Friday. Who sorts it out?', options: ['The person', 'You and the other boss', 'Whoever shouts louder', 'HR'], answer: 1, explain: 'Don\'t leave somebody alone between two chairs.' },
    { q: 'What empties trust fastest?', options: ['Saying "I don\'t know"', 'Making a mistake and admitting it', 'Passing off other people\'s work as your own', 'Refusing a wish and explaining why'], answer: 2, explain: 'The first two often even fill it.' }
  ],
  project:
  {
    id: 'leading-without-power-p',
    title: 'Your influence without power',
    instructions: `<p>Think of a person whose help you need and who doesn't have to help you.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What matters to this person? How do you know?', placeholder: '...', rows: 4 }, { label: '2. What do you ask for, exactly, and why does it matter?', placeholder: '...', rows: 4 }, { label: '3. What can you clear out of the way beforehand?', placeholder: '...', rows: 4 }, { label: '4. How will you say thank you, and to whom?', placeholder: '...', rows: 4 }],
    checklist: ['I know at least one thing that matters to them', 'My request is small and exact', 'Somebody else hears about their good work'],
    model: `<p><b>The caretaker at the community centre.</b> What matters to him: that everything's back in its place in the evening. (I know because he's told everybody. Loudly.)</p>
<p><b>I ask for:</b> the key for Saturday from eight instead of nine, because of the sound check.</p>
<p><b>Clear away:</b> I'll send him a photo of the room now, and one afterwards. And I'll bring two people for the chairs.</p>
<p><b>Thank you:</b> a card to the administration, with his name in it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
