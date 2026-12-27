window.LESSONS.push({
  id: 'go-wait-stop',
  title: 'Go, wait or stop',
  summary: 'An honest first gate, and why a no at the right time is a good result.',
  sections: [
    {
      heading: 'The cheapest moment',
      html: `
<p>You have a problem, a business case, a charter and a team. Now comes the last quiet moment before it gets expensive. Until now the café has cost $4,000 for plans. Next week it will be $20,000 for the ground, and after that every week counts.</p>
<p>So make a stop. The first gate has three answers:</p>
<ul><li><b>Go.</b> The reasons still hold, and the first phase is prepared.</li><li><b>Wait.</b> Something is missing that you can find out. Then say <b>what</b>, <b>who</b> and <b>until when</b>.</li><li><b>Stop.</b> The reasons no longer hold.</li></ul>
`
    },
    {
      heading: 'Why is "stop" so hard?',
      html: `
<p>Because people have worked on it, because the sponsor has already told everybody, and because nobody wants to be the one who says it. That is why it helps to agree on the questions <b>before</b> the gate, when nobody is in love with the answers yet:</p>
<ol><li>Is the problem still there, and is it still worth solving?</li><li>Do the numbers still work, even in the bad case?</li><li>Do we have the people, the money and the permission for the <i>next</i> phase?</li><li>What is the largest thing we don't know? Can we find it out cheaply first?</li></ol>
`
    },
    {
      heading: '"Wait" needs a date',
      html: `
<p>"Let's think about it again" is not a decision. It is a no without courage, or a yes without preparation. If you wait, write down what is missing and the day on which you decide again. Otherwise the project becomes a zombie: not alive, not dead, and everybody still has to go to the meeting.</p>
`,
      tip: 'After a stop, say thank you, and say what it was good for. If people get into trouble for an honest no, you will never hear another one.'
    }
  ],
  exercises: [
    {
      id: 'go-wait-stop-1',
      title: 'The café at the gate',
      instructions: `<p>The permission of the town hasn't come yet. "Probably in ten days." Tom's team is free now. The numbers work. What do you decide?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until 19 February for the permission. Tom\'s team levels the path in the meantime, which we need in any case. If the letter isn\'t there by then, we decide again.', why: 'What, who, until when, and useful work in between.' },
      { text: 'Wait until it comes.', why: 'Without a date, nobody notices when ten days have turned into forty.' },
      { text: 'Go, "probably" is good enough.', why: 'Digging without permission can cost a fine, and the place could still change.' },
      { text: 'Stop.', why: 'Nothing speaks against the café.' }
    ],
      answer: 0
    },
    {
      id: 'go-wait-stop-2',
      title: 'Go, wait or stop?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Go', 'Wait', 'Stop'],
      items: [
      { text: 'Numbers, people and permission are there. The colour of the chairs is open', bucket: 'Go', why: '' },
      { text: 'The main risk was tested in a small trial, and it worked', bucket: 'Go', why: '' },
      { text: 'The price of the kitchen, a third of the budget, comes on Thursday', bucket: 'Wait', why: '' },
      { text: 'The only developer who knows the system is ill until Monday week', bucket: 'Wait', why: '' },
      { text: 'The problem was solved by a second till', bucket: 'Stop', why: '' },
      { text: 'Even in the good case it costs more than it brings', bucket: 'Stop', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What belongs to the decision "wait"?', options: ['Nothing, waiting is free', 'What is missing, who finds it out, and when you decide again', 'A new business case', 'An apology'], answer: 1, explain: 'Without a date, waiting becomes a habit.' },
    { q: 'When should you agree on the questions for a gate?', options: ['Before the gate, when nobody is defending an answer yet', 'During the gate', 'After the gate, for the minutes', 'Never, every gate is different'], answer: 0, explain: 'Afterwards, people choose the questions that fit their answer.' },
    { q: 'A project is stopped at the first gate. $4,000 have been spent. What was that?', options: ['$4,000 of waste', 'The price of finding out that $90,000 would have been wasted', 'A mistake of the sponsor', 'Bad luck'], answer: 1, explain: 'Say thank you to the people who found it out.' }
  ],
  project:
  {
    id: 'go-wait-stop-p',
    title: 'Your own gate',
    instructions: `<p>Take the project that you have been working on since Chapter 1, or the app test. Hold an honest gate.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Is the problem still there? How do you know?', placeholder: '...', rows: 4 }, { label: '2. Does it still pay off, even if one thing goes badly? Which one?', placeholder: '...', rows: 4 }, { label: '3. What is there for the next phase, and what is missing?', placeholder: '...', rows: 4 }, { label: '4. The largest unknown, and the cheapest way to find it out', placeholder: '...', rows: 4 }, { label: '5. Go, wait or stop? With a date if you wait', placeholder: '...', rows: 4 }],
    checklist: ['I looked for reasons against it, not only for it', 'The largest unknown is named', 'My decision fits the answers', 'Somebody else could follow it'],
    model: `<p><b>Problem:</b> Yes. Last Saturday, 11 people left the queue, Ida counted them. But the second till starts next week, and then it may look different.</p>
<p><b>Pays off?</b> It is a test for $8,000. If nobody uses it, we lose the $8,000 and save the $60,000.</p>
<p><b>There:</b> Mina, Ida, the 20 plants. <b>Missing:</b> a shelf for the orders.</p>
<p><b>Largest unknown:</b> whether people order at all. The cheapest way: a sign with a phone number for two weeks. No app at all.</p>
<p><b>Decision:</b> Wait until 1 March. Until then we take orders by phone and count them. More than 30, and we go.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
