window.LESSONS.push({
  id: 'early-often',
  title: 'Early and often',
  summary: 'Involving developers before the design is finished.',
  sections: [
    {
      heading: 'The wall',
      html: `
<p>At Theo's last company, there was a wall. On the left sat the designers. Every six weeks, a finished design flew over it, with 60 screens. On the right, the developers caught it, sighed and said: "It can't be done like this." Then it flew back.</p>
<p>It wasn't a real wall. That's why nobody could tear it down.</p>
`
    },
    {
      heading: 'What developers know that you don\'t',
      html: `
<ul><li><b>What data there is,</b> how old it is, and what's missing.</li><li><b>What already exists</b> and costs nothing.</li><li><b>What's expensive</b> although it looks small ("just quickly a search in all the PDFs").</li><li><b>What's cheap</b> although it looks large. That's what surprises designers most.</li><li><b>What goes wrong:</b> no connection, two people buying the last seat at the same moment.</li></ul>
`
    },
    {
      heading: 'Four occasions that are enough',
      html: `
<ol><li><b>Interviews:</b> at least one developer comes to two of them. Somebody who has heard Henrik builds differently.</li><li><b>Sketching:</b> 45 minutes together, on paper, before anything is drawn neatly.</li><li><b>Half-finished look, once a week:</b> 20 minutes. "This is where I am. What worries you?"</li><li><b>Before the handover:</b> nothing in it should be new.</li></ol>
`
    },
    {
      heading: 'How to ask',
      html: `
<p>"Can it be done?" is a bad question. The honest answer is nearly always "Yes, in principle". Better:</p>
<ul><li>"What would be the <b>simplest</b> version that solves the same problem?"</li><li>"What's <b>expensive</b> about this one?"</li><li>"What happens if there's <b>no data</b>?"</li><li>"What would you do <b>differently</b>?"</li></ul>
`,
      tip: 'Show ugly sketches. In a finished-looking screen, developers criticise details. In a pencil sketch, they criticise the idea, and that\'s what you need in week 1.'
    }
  ],
  exercises: [
    {
      id: 'early-often-1',
      title: 'Theo has never been to an interview',
      instructions: `<p>"I've got no time, I have to code." What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"OK, I\'ll write you a report."', why: 'Nobody has been moved by a report.' },
      { text: '"One, 30 minutes, on Thursday at the pier. If it\'s no use, I won\'t ask again."', why: 'Small, and with a way out.' },
      { text: '"You have to, the boss says so."', why: 'Then Theo sits there and reads emails.' }
    ],
      answer: 1
    },
    {
      id: 'early-often-2',
      title: 'Expensive or cheap to build? (Often, not always.)',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Rather cheap', 'Rather expensive'],
      items: [
      { text: 'Different colours at night, if there are variables', bucket: 'Rather cheap', why: 'One set of values.' },
      { text: '"Search in all the old tickets and letters"', bucket: 'Rather expensive', why: 'Data that\'s nowhere tidy.' },
      { text: 'Showing the time of the last update', bucket: 'Rather cheap', why: 'The value\'s already there.' },
      { text: 'A map with boats moving in real time', bucket: 'Rather expensive', why: 'Data, load, special cases.' },
      { text: 'A sorted list instead of an unsorted one', bucket: 'Rather cheap', why: 'One line.' },
      { text: '"It should also work without reception"', bucket: 'Rather expensive', why: 'Everything has to be saved and compared.' }
    ]
    }
  ],
  quiz: [
    { q: 'When should developers see a design for the first time?', options: ['When it\'s finished and approved', 'In the first week, as a sketch', 'After the handover, so that they aren\'t influenced by things that may still change'], answer: 1, explain: 'Questions in week 1 cost five minutes.' },
    { q: 'Which question helps more than "Can it be done?"', options: ['"What would be the simplest version that solves the same problem?"', '"By when at the latest?"', '"Why does everything always have to be so complicated with you developers here?"'], answer: 0, explain: 'It opens up solutions instead of only yes or no.' },
    { q: 'Why should developers come to interviews?', options: ['To take the minutes', 'So that they can explain to the passengers how the system works on the inside', 'Whoever has met the people decides better in a hundred small questions'], answer: 2, explain: 'Hundreds of details are decided while building.' }
  ],
  project:
  {
    id: 'early-often-p',
    title: 'Your meeting plan',
    instructions: `<p>Plan how developers are involved in your project (or in one at a company you know).</p>`,
    kind: 'decision',
    prompts: [{ label: 'When does who see what for the first time?', placeholder: '...', rows: 4 }, { label: 'Three questions about data', placeholder: '...', rows: 4 }, { label: 'Which part could be surprisingly expensive?', placeholder: '...', rows: 4 }, { label: 'What\'s the simplest version that solves the problem?', placeholder: '...', rows: 4 }, { label: 'How do you invite somebody who has no time?', placeholder: '...', rows: 4 }],
    checklist: ['At the handover, nothing\'s new to anybody'],
    model: `<p><b>First time:</b> week 1, sketch on a napkin.</p>
<p><b>Data:</b> where does the town's bin calendar come from? As a file? What if the day moves because of a holiday?</p>
<p><b>Expensive:</b> notifications at exactly 20:00 on all phones.</p>
<p><b>Simplest:</b> an email the evening before.</p>
<p><b>Invitation:</b> "20 minutes, I'll bring cake, and you may only criticise."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
