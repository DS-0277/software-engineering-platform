window.LESSONS.push({
  id: 'detailed-design',
  title: 'Detailed design',
  summary: 'Modules, interfaces and low coupling.',
  sections: [
    {
      heading: 'Walls inside the house',
      html: `
<p>In the first shape there were rooms: photos, bookings, payments, messages. In <b>detailed design</b> you decide what belongs in which room, and what the doors look like.</p>
<p>Two old words help:</p>
<ul><li><b>Cohesion:</b> things that <b>change together</b> are together. High is good.</li><li><b>Coupling:</b> how much one room has to <b>know about another</b>. Low is good.</li></ul>
<p>The test is very simple: if you change the cancelling rule, how many rooms do you have to enter? One is wonderful. Four is a warning.</p>
`
    },
    {
      heading: 'The door: a small interface',
      html: `
<p>Other rooms may only use the door. What's behind it is nobody's business. For payments, the door could look like this:</p>
<p>Bookings know <code>charge</code> and <code>refund</code>. They <b>don't</b> know which payment service is behind it. If it's changed one day, only one room is rebuilt. And for tests you can put an invented one behind the door that never takes real money (Lesson 20.6).</p>
`,
      examples: [
        { caption: 'A small door in front of a large room', noRun: true, lang: 'ts', code: `interface Payments {
  charge(bookingId: string, cents: number): Promise<Receipt>;
  refund(receipt: Receipt, cents: number): Promise<void>;
}` }
      ]
    },
    {
      heading: 'Which way do the arrows point?',
      html: `
<p>Important things shouldn't depend on unimportant ones. The <b>rules</b> of the clinic (when is cancelling free?) should know nothing about the web page, the database or the email service. The others know the rules. So the heart stays the same when the shell is changed.</p>
<p>This idea has many names: layers, ports and adapters, clean architecture. The Software Architecture course explains them one by one. Here one sentence is enough: <b>the arrows point inwards.</b></p>
`,
      tip: 'Say aloud what a module does. If your sentence has an "and" in it, there may be two modules in it.'
    }
  ],
  exercises: [
    {
      id: 'detailed-design-1',
      title: 'Good wall or bad wall?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: 'Only the payment room knows the name of the payment service', bucket: 'Good', why: 'One place to change.' },
      { text: 'The web page writes directly into the bookings table', bucket: 'Bad', why: 'It climbs through the window.' },
      { text: 'Messages gets "booking confirmed, 4 May, 9:20" and writes the email itself', bucket: 'Good', why: 'It\'s told what it needs, and no more.' },
      { text: 'Changing the price means changing it in four rooms', bucket: 'Bad', why: 'What changes together isn\'t together.' },
      { text: 'A room called "helpers" with 60 functions', bucket: 'Bad', why: 'That isn\'t a room, it\'s a cellar.' },
      { text: 'The cancelling rule can be tested without a database', bucket: 'Good', why: 'The heart doesn\'t know the shell.' }
    ]
    },
    {
      id: 'detailed-design-2',
      title: 'The short way',
      instructions: `<p>Messages needs the customer's phone number. It could read it directly from the bookings table: one line. What do you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Good, one line is the shortest way.', why: 'And when the table is changed, messages breaks, and nobody knows why.' },
      { text: 'Bookings passes the number along when it asks for the message to be sent. Then messages needs to know nothing about bookings.', why: 'The wall stays whole, and it\'s one line too.' },
      { text: 'Messages gets a copy of the whole table.', why: 'Now there are two truths.' },
      { text: 'Put messages and bookings together.', why: 'Because of one phone number?' }
    ],
      answer: 1,
      explain: 'Pass along what\'s needed instead of reaching into somebody else\'s drawer.'
    }
  ],
  quiz: [
    { q: 'What does low coupling mean?', options: ['Rooms know little about each other', 'There are few rooms', 'The code is short'], answer: 0, explain: 'So a change in one doesn\'t break the others.' },
    { q: 'What belongs in one module?', options: ['Everything that has the same kind of file', 'What changes together', 'Whatever is left over'], answer: 1, explain: 'That\'s called high cohesion.' },
    { q: 'Why does the booking room not know the name of the payment service?', options: ['It\'s a secret', 'Because of the law', 'So that the service can be changed without touching the bookings'], answer: 2, explain: 'And in tests you can put an invented one behind the same door.' }
  ],
  project:
  {
    id: 'detailed-design-p',
    title: 'Rooms and doors',
    instructions: `<p>Divide a project of yours, or Plant Clinic, into rooms.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four to six rooms, each with one sentence without "and"', placeholder: '...', rows: 4 }, { label: '2. The door of each: at most three functions', placeholder: '...', rows: 4 }, { label: '3. Which way do the arrows point?', placeholder: '...', rows: 4 }, { label: '4. Test: three changes that will come. How many rooms does each one touch?', placeholder: '...', rows: 4 }],
    checklist: ['No room is called "helpers" or "misc"', 'No change touches more than two rooms', 'The rules know nothing about the database'],
    model: `<p><b>Photos:</b> takes pictures and keeps them. Door: <code>add</code>, <code>answer</code>.</p>
<p><b>Bookings:</b> knows who comes when. <code>freeTimes</code>, <code>book</code>, <code>cancel</code>.</p>
<p><b>Payments:</b> takes money and gives it back. <code>charge</code>, <code>refund</code>.</p>
<p><b>Messages:</b> tells people something. <code>send</code>.</p>
<p><b>Arrows:</b> bookings asks payments and messages. Neither of them knows bookings.</p>
<p><b>Changes:</b> cancelling until 48 hours before: one room. Another payment service: one. Text messages too: one, plus the phone number that bookings passes along.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
