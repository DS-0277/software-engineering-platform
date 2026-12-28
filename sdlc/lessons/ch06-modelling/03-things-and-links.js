window.LESSONS.push({
  id: 'things-and-links',
  title: 'Things and their links',
  summary: 'Domain models, and a shared vocabulary.',
  sections: [
    {
      heading: 'What is there, in the clinic\'s world?',
      html: `
<p>Before you think about tables in a database, ask: <b>which things do people talk about, and how do they hang together?</b> That's a <b>domain model</b>.</p>
<ul><li>A <b>customer</b> has one or several <b>plants</b>.</li><li>A <b>photo</b> shows one plant.</li><li>A <b>booking</b> is for one plant, at one <b>time</b>.</li><li>A <b>visit</b> is what really happened. Not every booking becomes one.</li></ul>
<p>Write a number on every line: <b>one</b>, <b>many</b>, <b>none or one</b>. "Can a plant have two bookings?" "Of course, one in March and one in June." So: many.</p>
`
    },
    {
      heading: 'One word, one meaning',
      html: `
<p>Paul says "appointment", Lena "visit", the code "booking", and Rosa says "slot". Do they mean the same? In the talk it turned out:</p>
<ul><li><b>Slot:</b> a time that could be booked.</li><li><b>Booking:</b> somebody has reserved a slot.</li><li><b>Visit:</b> the person was there.</li></ul>
<p>These are three different things! And as long as nobody has cleared that up, the report counts bookings, and Rosa thinks they are visits.</p>
<p>Write a <b>glossary</b>: ten to twenty words, each with one sentence. Use exactly these words in talks, on the screens and in the code. In domain-driven design, a way of building software around the language of the experts, this is called a <b>ubiquitous language</b>.</p>
`
    },
    {
      heading: 'What doesn\'t belong in it',
      html: `
<p>No database, no data types, no buttons. If Lena doesn't know a word in it, it doesn't belong there ("BookingEntityManager"). And leave out what's true but doesn't matter: plants also have a height. Nobody here needs it.</p>
`,
      tip: 'Listen for the sentence "Well, with us, that\'s called ..." It\'s worth more than an hour with the drawing tool.'
    }
  ],
  exercises: [
    {
      id: 'things-and-links-1',
      title: 'How many?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Many', 'One', 'None or one'],
      items: [
      { text: 'A customer can have ... plants', bucket: 'Many', why: 'Karim has 40.' },
      { text: 'A booking belongs to ... slot', bucket: 'One', why: 'Exactly one.' },
      { text: 'A plant can have ... photos', bucket: 'Many', why: 'One each month, to see how it\'s getting better.' },
      { text: 'A booking becomes ... visit', bucket: 'None or one', why: 'If nobody comes, none.' },
      { text: 'A photo is sent by ... customer', bucket: 'One', why: 'Exactly one sender.' },
      { text: 'A slot has ... booking', bucket: 'None or one', why: 'Free, or taken. Never two.' }
    ]
    },
    {
      id: 'things-and-links-2',
      title: 'Two words',
      instructions: `<p>In the code there are "client", "customer" and "user". All three seem to mean the people with the plants. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Explain it in a comment', why: 'At all 60 places?' },
      { text: 'Leave it. Developers get used to it.', why: 'Until somebody thinks that they\'re three different things.' },
      { text: 'Decide on one word, together with those at the desk, write it into the glossary, and rename it in the code.', why: '"Customer". Paul says it too.' },
      { text: 'Add a fourth one that covers all', why: 'Now there are four.' }
    ],
      answer: 2,
      explain: 'One thing, one word. In talks, on screens and in the code.'
    }
  ],
  quiz: [
    { q: 'What is a domain model?', options: ['The things people talk about, and how they hang together', 'A drawing of the database tables', 'A list of the web addresses'], answer: 0, explain: 'Tables come later, and they may look different.' },
    { q: '"Slot", "booking" and "visit". Why must they be kept apart?', options: ['Because long lists look better', 'Because they\'re different things: a possible time, a reserved one, and one that really happened', 'They needn\'t be'], answer: 1, explain: 'Otherwise a report counts the wrong thing.' },
    { q: 'What does a glossary do?', options: ['It explains English words', 'It replaces the requirements', 'It makes sure that one word means the same in talks, on screens and in the code'], answer: 2, explain: 'Ten to twenty words are enough.' }
  ],
  project:
  {
    id: 'things-and-links-p',
    title: 'Your domain model',
    instructions: `<p>Describe the things in your product or in the clinic.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Six to eight things, each with one sentence', placeholder: '...', rows: 4 }, { label: '2. The lines between them, with one, many, or none or one', placeholder: '...', rows: 4 }, { label: '3. Which two words were mixed up until now?', placeholder: '...', rows: 4 }, { label: '4. What did you leave out on purpose?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody from the clinic would understand every word', 'Every line has a number on both ends', 'There\'s nothing technical in it'],
    model: `<p><b>Laundry room.</b> <i>Machine:</i> washes. <i>Time:</i> two hours of one machine. <i>Reservation:</i> a flat has taken a time. <i>Flat:</i> one to five people. <i>Wash:</i> the machine really ran.</p>
<p><b>Lines:</b> a machine has many times. A time has none or one reservation. A flat has many reservations, but at most two that are still to come.</p>
<p><b>Mixed up:</b> "reserved" and "washed". Three of ten reservations are never used!</p>
<p><b>Left out:</b> which powder, how many degrees.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
