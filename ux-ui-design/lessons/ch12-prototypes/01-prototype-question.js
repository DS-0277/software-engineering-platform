window.LESSONS.push({
  id: 'prototype-question',
  title: 'A prototype answers a question',
  summary: 'Low or high fidelity: paper, clickable, or real code.',
  sections: [
    {
      heading: 'What do you want to know?',
      html: `
<p>"Let's build a prototype!" Good. <b>Which question should it answer?</b> If nobody knows, the team spends two weeks building an app that looks almost finished and answers nothing.</p>
<p>A prototype is an experiment. It needs as much reality as the question demands, and not one bit more. Theatre scenery is made of wood and cardboard. It only has to be real where the actors touch it.</p>
`
    },
    {
      heading: 'Kinds of prototype',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Made of</th><th>Time</th><th>Good for</th></tr><tr><td><b>Paper</b></td><td>Sketches, a finger as the mouse, a person as the computer</td><td>1 hour</td><td>Do people understand the idea?</td></tr><tr><td><b>Clickable</b></td><td>Wireframes or mockups with links</td><td>half a day</td><td>Do they find the way?</td></tr><tr><td><b>Wizard of Oz</b></td><td>A façade, with a person typing behind it</td><td>half a day</td><td>Would they use something clever?</td></tr><tr><td><b>Role play</b></td><td>A cardboard machine, a shoe box</td><td>1 hour</td><td>Does it work at the pier, with a bag in the hand?</td></tr><tr><td><b>Code</b></td><td>Real HTML, real data</td><td>days</td><td>Speed, typing, keyboard, screen reader</td></tr></table></div>
`
    },
    {
      heading: 'Not everything has to work',
      html: `
<p>In a clickable prototype, build only the <b>way for the task</b>: five to eight screens. What isn't linked may say so: "This isn't built yet." That's honest, and it shows you what people were looking for there.</p>
<p>What must be <b>real</b>: the texts, the prices, the times. If the ticket costs $12 on one screen and $15 on the next, you'll be testing people's patience.</p>
`,
      tip: 'Write the question on a sticky note and stick it to your monitor: "Can Marek ...?" Everything that doesn\'t contribute to the answer isn\'t built.'
    }
  ],
  exercises: [
    {
      id: 'prototype-question-1',
      title: 'From the question to the answer',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write down the question', 'Choose the simplest kind that can answer it', 'Build only the way for the task', 'Run through it yourself once, then with a colleague', 'Test it with five passengers', 'Throw it away, keep the insights']
    },
    {
      id: 'prototype-question-2',
      title: '"The prototype\'s finished, can we just ship it?"',
      instructions: `<p>Grace is delighted by the clickable façade. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, it isn\'t good enough yet."', why: 'It\'s very good. For its purpose.' },
      { text: '"Yes, almost!"', why: 'Behind the façade, there\'s nothing: no payments, no data, no errors.' },
      { text: '"What you see is a stage set. It\'s shown us that the way works. Building it takes Theo about six weeks."', why: 'Honest from the start. Otherwise the disappointment comes later.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What comes first when you build a prototype?', options: ['The question it\'s supposed to answer', 'The choice of tool', 'The start page, because that\'s where everybody begins'], answer: 0, explain: 'It needs as much reality as the question demands.' },
    { q: 'What must be right even in a rough prototype?', options: ['The colours', 'All the links on every page, even those that the task doesn\'t need', 'Texts, prices and times'], answer: 2, explain: 'Otherwise you test patience.' },
    { q: 'When does it take real code?', options: ['As soon as the client\'s going to see it', 'If it\'s about typing, speed or a screen reader', 'For every test with more than three people'], answer: 1, explain: 'Pictures have no keyboard.' }
  ],
  project:
  {
    id: 'prototype-question-p',
    title: 'A question and its prototype',
    instructions: `<p>Choose a question that you have about your idea from Chapter 7 or 10.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, answerable with yes or no or a number', placeholder: '...', rows: 4 }, { label: 'Which kind of prototype is just enough?', placeholder: '...', rows: 4 }, { label: 'What has to be real? What may be cardboard?', placeholder: '...', rows: 4 }, { label: 'How long will you need for it?', placeholder: '...', rows: 4 }, { label: 'What do you do with each possible answer?', placeholder: '...', rows: 4 }],
    checklist: ['It\'s built in less than half a day'],
    model: `<p><b>Question:</b> will the flats pass on the red flag without anybody explaining it?</p>
<p><b>Kind:</b> role play with a wooden spoon.</p>
<p><b>Real:</b> the door, the stairs, the bins, the Tuesday. <b>Cardboard:</b> the flag.</p>
<p><b>Time:</b> 10 minutes.</p>
<p><b>Yes:</b> sew it. <b>No, they didn't understand it:</b> add a sentence. <b>No, they didn't want to:</b> another idea.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
