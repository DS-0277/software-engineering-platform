window.LESSONS.push({
  id: 'mvp-and-scope',
  title: 'The MVP and its scope',
  summary: 'The smallest version worth releasing: what is in, what is out, and what comes next.',
  sections: [
    {
      heading: 'Small, but whole',
      html: `
<p>The <b>MVP</b> (minimum viable product) is the smallest version that really helps somebody and from which you learn something. Both words count:</p>
<ul><li><b>Minimum:</b> everything that can wait, waits.</li><li><b>Viable:</b> what's in it works properly. A booking page that loses bookings isn't an MVP. It's broken.</li></ul>
<p>A picture for it: not one wheel, then the second, then the body of a car. Rather a scooter, then a bicycle, then a car. People can ride from the first day.</p>
`
    },
    {
      heading: 'Scope: in, out, later',
      html: `
<p>The <b>scope</b> is the border around the work. A useful scope page has three lists:</p>
<ul><li><b>In:</b> what's there at the end.</li><li><b>Out:</b> what we don't do, even if somebody might expect it. This is the most valuable list.</li><li><b>Later:</b> what we would like to do, with no promise.</li></ul>
<p><b>MoSCoW</b> is a simple way to sort: <i>must, should, could, won't this time</i>. The trap: at the first try, everything is a must. A test for it: "Would we really not start on 3 May without it?"</p>
`,
      tip: 'Write in the scope next to every "out" the sentence for the time in between: "Until then, people pay at the desk."'
    }
  ],
  exercises: [
    {
      id: 'mvp-and-scope-1',
      title: 'In, out, or later?',
      instructions: `<p>Plant Clinic, first version.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In', 'Later', 'Out'],
      items: [
      { text: 'Show free times and book one', bucket: 'In', why: 'The heart of it.' },
      { text: 'Recognise diseases with AI', bucket: 'Later', why: 'Exciting. First we need photos and answers.' },
      { text: 'Sell plants online', bucket: 'Out', why: 'Fern & Field has a shop for that. Not this product.' },
      { text: 'Cancel without a call', bucket: 'In', why: 'Saves calls, which is what it\'s about.' },
      { text: 'Chat with Lena', bucket: 'Later', why: 'Nice, large, and not needed for the goal.' },
      { text: 'Plan the staff of all three shops', bucket: 'Out', why: 'A different product. Somebody will ask for it.' }
    ]
    },
    {
      id: 'mvp-and-scope-2',
      title: 'Which one is an MVP?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One shop, one kind of visit, booking and cancelling, payment at the desk', why: 'Small and whole. People can use it from the first day.' },
      { text: 'All functions, but only for one week as a test', why: 'That isn\'t small.' },
      { text: 'A list of what we want to build', why: 'That\'s a plan.' },
      { text: 'A page that lets people book, but in one of ten cases the booking disappears', why: 'Minimal, not viable.' }
    ],
      answer: 0,
      explain: 'Fewer things, but those properly.'
    }
  ],
  quiz: [
    { q: 'What does "viable" mean in MVP?', options: ['That it\'s cheap', 'That what\'s in it works properly and helps somebody', 'That it has many functions'], answer: 1, explain: 'Small, but whole.' },
    { q: 'Which list of the scope page prevents most quarrels?', options: ['In', 'Later', 'Out'], answer: 2, explain: 'It says what people might expect and won\'t get.' },
    { q: 'At the first sorting, everything is a "must". What do you ask?', options: ['"Would we really not start on 3 May without it?"', '"Who wants it most?"', '"Can we have more money?"'], answer: 0, explain: 'Usually about half of them remain.' }
  ],
  project:
  {
    id: 'mvp-and-scope-p',
    title: 'Your scope on one page',
    instructions: `<p>Draw the border for your own product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The goal, in one sentence', placeholder: '...', rows: 4 }, { label: '2. In: at most seven lines', placeholder: '...', rows: 4 }, { label: '3. Out: at least four, with a sentence for the time in between', placeholder: '...', rows: 4 }, { label: '4. Later: three', placeholder: '...', rows: 4 }, { label: '5. Which "must" isn\'t one, if you\'re honest?', placeholder: '...', rows: 4 }],
    checklist: ['The "out" list hurts a little', 'The first version helps somebody from day one', 'Every line serves the goal'],
    model: `<p><b>Goal:</b> fewer trips to the laundry room for nothing.</p>
<p><b>In:</b> see free times, reserve one, give it back, for our house only.</p>
<p><b>Out:</b> paying (the coin box stays), dryers (few use them), other houses (first us), reports to the landlord (nobody needs them).</p>
<p><b>Later:</b> a message when the machine is done, a list for the neighbours' house, holidays.</p>
<p><b>Not really a must:</b> the login. A name and the flat number are enough in our house.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
