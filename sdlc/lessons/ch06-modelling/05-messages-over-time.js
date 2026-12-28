window.LESSONS.push({
  id: 'messages-over-time',
  title: 'Messages over time',
  summary: 'Sequence diagrams.',
  sections: [
    {
      heading: 'Who says what to whom, and when',
      html: `
<p>A <b>sequence diagram</b> shows talks between parts. Across the top stand those who take part. Time runs downwards. Every arrow is a message.</p>
<p>It answers questions that no other drawing answers: Who begins? Who has to wait? What happens if no answer comes? What's going on at the same time?</p>
`
    },
    {
      heading: 'Diagrams as text',
      html: `
<p>You can write such diagrams as text, for example with <b>Mermaid</b>. The tool draws them. The text can lie beside the code, and you can see in the history who changed what.</p>
<p><code>-&gt;&gt;</code> is a message, <code>--&gt;&gt;</code> is an answer.</p>
`,
      examples: [
        { caption: 'Mermaid: a photo is sent', noRun: true, lang: 'text', code: `sequenceDiagram
    Phone->>Backend: send photo (4 MB)
    Backend->>Storage: keep it
    Storage-->>Backend: done, id 8812
    Backend-->>Phone: arrived, answer until tomorrow
    Backend->>Lena: new photo in the list` }
      ]
    },
    {
      heading: 'What to look for',
      html: `
<ul><li><b>Long waiting:</b> the phone waits for the backend, which waits for the storage, which waits for ... Could something happen afterwards instead?</li><li><b>Missing answers:</b> a message without a line back. How does the sender know that it arrived?</li><li><b>The same twice:</b> the phone gets no answer and sends again. Is there now one photo, or two?</li><li><b>Too many arrows:</b> thirty messages for one tap are slow on a phone network.</li></ul>
`,
      tip: 'Draw only one way per diagram: the sunny one, or one with an error. A diagram that shows everything shows nothing.'
    }
  ],
  exercises: [
    {
      id: 'messages-over-time-1',
      title: 'One payment, step by step',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The customer taps "Pay"', 'Our backend asks the payment service to begin a payment', 'The customer types their card into the page of the payment service', 'The payment service tells our backend: "paid"', 'Our backend marks the booking as paid', 'The customer sees the confirmation']
    },
    {
      id: 'messages-over-time-2',
      title: 'The missing line',
      instructions: `<p>In a diagram, the backend sends the payment service "Give the $25 back". There's no line back. What does that mean?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everything is fine. The service will do it.', why: 'Perhaps. How would we know?' },
      { text: 'Nobody has decided what happens when it fails. Then the page says "money is on its way", and it never comes.', why: 'A missing answer is a missing decision.' },
      { text: 'The diagram is wrong and may be thrown away', why: 'It has just found a fault.' },
      { text: 'Payment services never answer', why: 'They do.' }
    ],
      answer: 1,
      explain: 'Look for messages without an answer. Each one is an open question.'
    }
  ],
  quiz: [
    { q: 'In which direction does time run in a sequence diagram?', options: ['From left to right', 'From top to bottom', 'It isn\'t shown'], answer: 1, explain: 'Across the top stand those who take part.' },
    { q: 'What\'s an advantage of diagrams as text, for example with Mermaid?', options: ['They lie beside the code, and every change can be seen', 'They\'re always prettier', 'They need no thinking'], answer: 0, explain: 'For quick sketches together, a board is often better.' },
    { q: 'A message has no answer line. What do you do?', options: ['Leave it out', 'Ask how the sender knows that it arrived, and what happens if not', 'Draw a second one'], answer: 1, explain: 'A missing answer is usually a missing decision.' }
  ],
  project:
  {
    id: 'messages-over-time-p',
    title: 'A sequence with a disturbance',
    instructions: `<p>Draw or write down the sequence for "Cancel a visit", once sunny, once with a disturbance.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who takes part?', placeholder: '...', rows: 4 }, { label: '2. The messages, one per line: A to B: what', placeholder: '...', rows: 4 }, { label: '3. The disturbance: at which place, and what happens then?', placeholder: '...', rows: 4 }, { label: '4. What does the customer see during that time?', placeholder: '...', rows: 4 }],
    checklist: ['Every message has an answer, or a reason for having none', 'The disturbance is in the middle, not at the end', 'The customer isn\'t left alone with a turning circle'],
    model: `<p><b>Taking part:</b> phone, backend, payment service, email.</p>
<p><b>Sunny:</b> phone to backend: cancel 4711. Backend: marks it as cancelled, the time is free. Backend to payment service: $25 back. Service to backend: done. Backend to email: message to the customer. Backend to phone: cancelled, money comes back within 5 days.</p>
<p><b>Disturbance:</b> the payment service doesn't answer. The booking stays cancelled. The backend notes "$25 open" and tries again every ten minutes.</p>
<p><b>The customer sees</b> at once: "Cancelled. You'll get your $25 back within 5 days." That's true, also when it takes three attempts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
