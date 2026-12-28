window.LESSONS.push({
  id: 'use-cases-and-flows',
  title: 'Use cases and user flows',
  summary: 'Paths through the product, including the unhappy ones.',
  sections: [
    {
      heading: 'One person, one goal',
      html: `
<p>A <b>use case</b> describes how somebody reaches a goal with the system. It has a name with a verb ("Book a visit"), a person, a beginning, steps, and an end.</p>
<p><b>Book a visit.</b> <i>Who:</i> customer. <i>Begins:</i> the customer has an answer to their photo.</p>
<ol><li>The customer opens the free times.</li><li>They choose one.</li><li>They pay.</li><li>The system confirms, with day, time and place.</li></ol>
<p><i>Ends:</i> the time is taken, and the customer has a confirmation.</p>
`
    },
    {
      heading: 'Branches are where the work is',
      html: `
<p>Beside every step stand the <b>other ways</b>:</p>
<ul><li>1a. There are no free times this week. <i>Show the next free day.</i></li><li>2a. The time has just been taken. <i>Say so, show the nearest ones.</i></li><li>3a. The card is refused. <i>Keep the time for ten minutes, offer another card.</i></li><li>3b. The network disappears. <i>Afterwards show clearly: paid or not paid?</i></li></ul>
<p>A <b>user flow</b> is the same as a drawing: boxes for screens, diamonds for decisions, lines between them. The drawing is quick to read. The text has room for details. For important paths, use both.</p>
`
    },
    {
      heading: 'How much of it?',
      html: `
<p>You don't need a use case for every little thing. Write one if <b>several things can go wrong</b> or <b>several people are involved</b>. "Change your name" doesn't need one. "Cancel, when it's already paid" does.</p>
`,
      tip: 'Give the flow to somebody who doesn\'t know the product, and let them "play" it with a finger on the paper. Where the finger stops, something is missing.'
    }
  ],
  exercises: [
    {
      id: 'use-cases-and-flows-1',
      title: 'Sunny path or another way?',
      instructions: `<p>Use case: send a photo.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sunny path', 'Other way'],
      items: [
      { text: 'The customer chooses a photo', bucket: 'Sunny path', why: 'Step 1.' },
      { text: 'The photo has 34 MB', bucket: 'Other way', why: 'What does the system say?' },
      { text: 'Lena gets the photo in her list', bucket: 'Sunny path', why: 'That\'s the goal.' },
      { text: 'The photo shows a cat', bucket: 'Other way', why: 'It will happen.' },
      { text: 'There\'s no signal in the garden', bucket: 'Other way', why: 'The most common one of all.' },
      { text: 'The customer sees that the photo has arrived', bucket: 'Sunny path', why: 'The end of the way.' }
    ]
    },
    {
      id: 'use-cases-and-flows-2',
      title: 'Which name is a use case?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Customer database"', why: 'A thing, not a goal.' },
      { text: '"Move a booking"', why: 'Somebody wants to reach something, with a clear end.' },
      { text: '"Click on the button at the top"', why: 'One single step.' },
      { text: '"Be more satisfied"', why: 'A wish without an end.' }
    ],
      answer: 1,
      explain: 'A verb, a person, an end that you can recognise.'
    }
  ],
  quiz: [
    { q: 'What does a use case describe?', options: ['A screen', 'How somebody reaches a goal with the system, with a beginning and an end', 'The database'], answer: 1, explain: 'And the other ways beside it.' },
    { q: 'Where is most of the work hidden?', options: ['In the other ways, when something isn\'t as it should be', 'In the sunny path', 'In the name'], answer: 0, explain: 'The card is refused, the time is gone, the network is lost.' },
    { q: 'When do you need no use case?', options: ['When money is involved', 'When several people take part', 'When one simple step does it and hardly anything can go wrong'], answer: 2, explain: '"Change your name", for example.' }
  ],
  project:
  {
    id: 'use-cases-and-flows-p',
    title: 'A use case with branches',
    instructions: `<p>Write the use case "Move a booking" for Plant Clinic, or an important one of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Name, who, beginning, end', placeholder: '...', rows: 4 }, { label: '2. The sunny path, at most six steps', placeholder: '...', rows: 4 }, { label: '3. At least four other ways, each with an answer', placeholder: '...', rows: 4 }, { label: '4. Which one did you only find while writing?', placeholder: '...', rows: 4 }],
    checklist: ['Every step has been asked "And if not?"', 'Every branch ends somewhere', 'There\'s no button and no colour in it'],
    model: `<p><b>Move a booking.</b> Customer. Begins: there's a paid booking. Ends: the new time is taken, the old one is free.</p>
<p><b>Sunny:</b> 1. Opens the booking. 2. Chooses "Move". 3. Sees free times. 4. Chooses one. 5. Gets a new confirmation.</p>
<p><b>Other ways:</b> 1a. The booking is today: call us. 3a. Nothing free in 14 days: offer to be told. 4a. Just taken: show the nearest. 4b. Already moved once: explain the rule.</p>
<p><b>Only while writing:</b> what if somebody moves it to an earlier day, and the reminder has already been sent?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
