window.LESSONS.push({
  id: 'api-first',
  title: 'Designing the API first',
  summary: 'Contracts both sides can build against.',
  sections: [
    {
      heading: 'The menu before the kitchen',
      html: `
<p>Three programs will talk to our server: web page, phone app, front desk. If Priya builds the server first and the others look at the result later, everybody waits, and in the end there's something missing.</p>
<p><b>API first</b> turns it round: together you write down <b>what can be asked and what is answered</b>. That's the contract. After that, all of them build at the same time, the apps against invented answers.</p>
`
    },
    {
      heading: 'What a good contract says',
      html: `
<ul><li><b>What can I ask for?</b> <code>GET /visits/42</code></li><li><b>What do I have to send?</b> Which fields, which are required, in what form?</li><li><b>What comes back?</b> With a real example</li><li><b>What if it doesn't work?</b> Each kind of error with a code and a sentence</li><li><b>Who may do it?</b></li></ul>
<p>The widely used form for this is <b>OpenAPI</b>: a file that people can read and tools too. From it you get a documentation page, invented answers and tests almost for free.</p>
`,
      examples: [
        { caption: 'A piece of the contract (OpenAPI)', noRun: true, lang: 'yaml', code: `paths:
  /visits:
    post:
      summary: Book a visit
      requestBody:
        content:
          application/json:
            example: { slotId: "s-0504-0920", plant: "Fern", photoId: "p-118" }
      responses:
        "201": { description: Booked. The answer holds the visit. }
        "409": { description: Somebody else has just taken this time. }
        "422": { description: Something is missing. The answer says what. }` }
      ]
    },
    {
      heading: 'Five rules for calm years',
      html: `
<ol><li><b>Adding is always allowed, taking away needs a date.</b> Phone apps stay in pockets for years.</li><li><b>Same things, same names,</b> everywhere. <code>plant</code> is <code>plant</code>.</li><li><b>Say the units:</b> <code>priceCents</code>, <code>start</code> in clinic time.</li><li><b>Errors that help:</b> "422: photoId is missing", not "Bad request".</li><li><b>Lists in pages.</b> One day there will be 40,000.</li></ol>
`,
      tip: 'Before anybody writes code, let the person who builds the app write three examples of requests. They\'ll ask for exactly what they need, and nobody has to guess.'
    }
  ],
  exercises: [
    {
      id: 'api-first-1',
      title: 'Does it break old apps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fine', 'Breaks'],
      items: [
      { text: 'A new field doctor in the answer', bucket: 'Fine', why: 'Old apps ignore it.' },
      { text: 'plant is now called plantName', bucket: 'Breaks', why: 'Old apps find nothing.' },
      { text: 'phone becomes a required field', bucket: 'Breaks', why: 'Old apps don\'t send it.' },
      { text: 'A new address /visits/42/label', bucket: 'Fine', why: 'Nobody knew it before.' },
      { text: 'start is now a number instead of a text', bucket: 'Breaks', why: 'The same name with a new meaning is the worst.' },
      { text: 'note may now have 500 letters instead of 200 when sending', bucket: 'Fine', why: 'More is allowed than before.' }
    ]
    },
    {
      id: 'api-first-2',
      title: 'Which code?',
      instructions: `<p>Two customers book the same time in the same second. The second one gets ... what?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '200 and an empty answer', why: 'The app says "Booked!".' },
      { text: '500, internal error', why: 'Nothing is broken on the server.' },
      { text: '409 with the sentence "This time has just been taken", and the next two free times', why: 'It\'s clear what happened, and the app can go on with it.' },
      { text: 'No answer at all', why: 'Then the app tries again. And again.' }
    ],
      answer: 2,
      explain: 'The code is for the program, the sentence for the developer, and the free times for the customer.'
    }
  ],
  quiz: [
    { q: 'What does "API first" mean?', options: ['The API is finished first, the apps follow a year later', 'First you agree on the contract, then everybody builds at the same time', 'The API is the most important thing'], answer: 1, explain: 'With invented answers, nobody has to wait.' },
    { q: 'Which change may you make at any time?', options: ['Adding a new field to the answer', 'Renaming a field', 'Making a field required'], answer: 0, explain: 'Taking away and changing need a date and a way across.' },
    { q: 'What is OpenAPI?', options: ['An open door', 'A programming language', 'A common form for writing down what an API can do'], answer: 2, explain: 'People read it, and tools make documentation and tests out of it.' }
  ],
  project:
  {
    id: 'api-first-p',
    title: 'A contract of your own',
    instructions: `<p>Write a small contract: three requests for Plant Clinic or for your own project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The three requests, each with method and address', placeholder: '...', rows: 4 }, { label: '2. For each: what\'s sent, with an example?', placeholder: '...', rows: 4 }, { label: '3. What comes back, with an example?', placeholder: '...', rows: 4 }, { label: '4. Which errors are there, and what does the app do then?', placeholder: '...', rows: 4 }, { label: '5. Who may do it?', placeholder: '...', rows: 4 }],
    checklist: ['Same things have the same names', 'Every request has at least one error', 'Somebody else could begin to build with it'],
    model: `<p><b>1.</b> <code>GET /free-times?day=2027-05-04</code> gives <code>[{ slotId, start, doctor }]</code>. No free times: empty list. Everybody may.</p>
<p><b>2.</b> <code>POST /visits</code> with <code>{ slotId, plant, photoId }</code> gives <code>{ id, start, plant }</code>. 409: taken, the app shows the next times. 422: something is missing, the app marks the field. Signed-in customers.</p>
<p><b>3.</b> <code>DELETE /visits/42</code> gives <code>{ refundCents: 2500 }</code>. 404: doesn't exist or belongs to somebody else. 409: already over. Only the owner, or Paul.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
