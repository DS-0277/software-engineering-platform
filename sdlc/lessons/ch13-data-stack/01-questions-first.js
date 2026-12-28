window.LESSONS.push({
  id: 'questions-first',
  title: 'Start with the questions',
  summary: 'How data is written, read and kept correct.',
  sections: [
    {
      heading: 'The part that stays',
      html: `
<p>You can replace a web page in a month. The data stay for ten or twenty years. So it's worth asking a few questions before you look at a single product.</p>
<p><b>About the shape</b></p>
<ol><li>Do the pieces belong together? (customer, plant, booking)</li><li>Does each record look the same, or each one different?</li></ol>
<p><b>About writing</b></p>
<ol><li>May something <b>never</b> go wrong, for example two bookings for the same time?</li><li>How much is written each second?</li></ol>
<p><b>About reading</b></p>
<ol><li>Do we know all the questions already, or will new ones come?</li><li>Do we look things up, search in text, or add things up?</li></ol>
<p><b>About the outside</b></p>
<ol><li>How much will it be in three years?</li><li>How long may it be gone? How much may get lost?</li><li>Where may the data be? When must they be deleted?</li><li>Who looks after it?</li></ol>
`
    },
    {
      heading: 'Two of them decide the most',
      html: `
<p><b>Question 3, correctness.</b> Money, bookings, stock: either everything is true or nothing happened. For that, databases have <b>transactions</b>: several steps that succeed or fail together. If the payment is stored but the booking isn't, everything is taken back.</p>
<p><b>Question 5, unknown questions.</b> In November Rosa asks: "Which plants get ill in spring, by shop?" Nobody had thought of that. Some databases answer it in a minute. In others you can only ask what you prepared for.</p>
`,
      tip: 'Write down the three questions that are asked most often, and the strangest one that Rosa has ever asked. A good storage can answer all four.'
    }
  ],
  exercises: [
    {
      id: 'questions-first-1',
      title: 'Which question is this about?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Correct writing', 'Unknown questions', 'Rules from outside'],
      items: [
      { text: 'Two people click on the same time in the same second', bucket: 'Correct writing', why: 'At most one may win.' },
      { text: '"How many visits led to a plant being sold?"', bucket: 'Unknown questions', why: 'Nobody planned for that.' },
      { text: 'The money is taken, and then the power goes out', bucket: 'Correct writing', why: 'Everything or nothing.' },
      { text: 'Photos have to be gone after twelve months', bucket: 'Rules from outside', why: 'Also in the backups.' },
      { text: '"Which customers haven\'t been here since the summer?"', bucket: 'Unknown questions', why: 'Ask freely.' },
      { text: 'The data have to stay in the EU', bucket: 'Rules from outside', why: 'Limits the places.' }
    ]
    },
    {
      id: 'questions-first-2',
      title: '"Which database do you use?"',
      instructions: `<p>Somebody asks you which database to take for a new project. You know nothing about it yet. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"It doesn\'t matter."', why: 'It\'s one of the decisions that are hardest to change.' },
      { text: '"PostgreSQL."', why: 'Right in eight of ten cases. But you don\'t know whether this is one of the other two.' },
      { text: '"Tell me: what is stored, what may never go wrong, and what do you want to know later?"', why: 'Three questions, and mostly the answer is there by itself.' },
      { text: '"The one with the best benchmark."', why: 'For which question?' }
    ],
      answer: 2,
      explain: 'Questions first. The product is the last word of the talk, not the first.'
    }
  ],
  quiz: [
    { q: 'What is a transaction?', options: ['A bank transfer', 'Several steps that all succeed or all don\'t happen', 'A backup'], answer: 1, explain: 'That\'s how a booking and its payment stay together.' },
    { q: 'Why does it matter whether you know all the questions already?', options: ['Because some databases can only answer what you prepared for', 'Because questions cost money', 'It doesn\'t matter'], answer: 0, explain: 'Rosa\'s best questions come in November.' },
    { q: 'What do you do before you compare products?', options: ['Read benchmarks', 'Ask in a forum', 'Answer the questions about shape, writing, reading and rules'], answer: 2, explain: 'After that, there are often only two candidates left.' }
  ],
  project:
  {
    id: 'questions-first-p',
    title: 'Ten answers',
    instructions: `<p>Answer the ten questions for a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Shape: what belongs together? Always the same?', placeholder: '...', rows: 4 }, { label: '2. Writing: what may never go wrong? How much?', placeholder: '...', rows: 4 }, { label: '3. Reading: the three most common questions and the strangest one', placeholder: '...', rows: 4 }, { label: '4. Size in three years, worked out', placeholder: '...', rows: 4 }, { label: '5. Outside: failure, loss, place, deleting, who looks after it?', placeholder: '...', rows: 4 }],
    checklist: ['The size is worked out, not felt', 'There\'s something that may never go wrong', 'There\'s something that may get lost'],
    model: `<p><b>Tool library.</b> Members, tools, loans belong together. Always the same shape.</p>
<p><b>Never:</b> the same drill lent out twice for the same day. Writing: 20 times a day.</p>
<p><b>Most common:</b> what's free? who has it? what's overdue? <b>Strangest:</b> "Which tool pays for itself?"</p>
<p><b>In three years:</b> 200 members, 12,000 loans. A few megabytes.</p>
<p><b>Outside:</b> may be gone for a day. At most one day may get lost. Addresses deleted a year after leaving. Volunteers look after it, so: as little as possible.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
