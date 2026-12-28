window.LESSONS.push({
  id: 'in-rounds',
  title: 'Iterative, incremental and spiral',
  summary: 'Repeating, adding, and removing the biggest risk first.',
  sections: [
    {
      heading: 'Two words that are often mixed up',
      html: `
<p><b>Incremental</b> means <b>adding</b>: first the photo part, finished. Then the booking part, finished. Then paying. After every step there's one more usable part.</p>
<p><b>Iterative</b> means <b>repeating</b>: the whole thing, roughly. Then the whole thing again, better. After every round you know more.</p>
<p>A painter who finishes the left corner first works incrementally. A painter who makes a sketch of the whole picture and then paints over it works iteratively. Most good teams do <b>both</b>: they add a part and improve it in several rounds.</p>
`
    },
    {
      heading: 'The spiral: the greatest risk first',
      html: `
<p>In 1986 Barry Boehm described the <b>spiral model</b>. Every round asks the same question first: <b>What could make us fail?</b> Then you do just enough work to make that risk smaller. Only then do you decide whether to go on.</p>
<p>For Plant Clinic, a first round could be: "Do photos help at all?" The second: "Can the front desk work without internet?" Pretty screens come later, because nobody fails because of them.</p>
`
    },
    {
      heading: 'What you gain, and what you need',
      html: `
<ul><li>The client sees something early and can still change their mind.</li><li>When the money runs out, there's something usable, not 80% of everything.</li><li>Mistakes are found while little is built on them.</li></ul>
<p>For this you need a structure that allows changes, tests that you can repeat easily, and a client who has time to look at it.</p>
`,
      tip: 'Plan the order with one question: "If we had to stop after this step, would anybody have something useful?"'
    }
  ],
  exercises: [
    {
      id: 'in-rounds-1',
      title: 'Adding, repeating, or risk first?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Incremental', 'Iterative', 'Risk first'],
      items: [
      { text: 'Release sending photos in March, booking in April', bucket: 'Incremental', why: 'Finished parts, one after the other.' },
      { text: 'Draw all screens roughly, then draw all of them better', bucket: 'Iterative', why: 'The whole, again.' },
      { text: 'Try the label printer before anything else, because nobody knows if it works', bucket: 'Risk first', why: 'Boehm\'s question.' },
      { text: 'Make the photo page faster in three rounds', bucket: 'Iterative', why: 'The same part, better each time.' },
      { text: 'First only the shop on Mill Lane, then the other two', bucket: 'Incremental', why: 'One more each time.' },
      { text: 'Ask the lawyer about photos of people before designing the storage', bucket: 'Risk first', why: 'It could stop everything.' }
    ]
    },
    {
      id: 'in-rounds-2',
      title: 'Which round comes first?',
      instructions: `<p>Plant Clinic, ordered by risk. The greatest comes first.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Can Lena help at all with a photo?', 'Can the front desk go on working when the internet is gone?', 'Do bookings and payments always fit together?', 'Are the pages fast on old phones?', 'Is the green of the buttons the green of the shop sign?']
    }
  ],
  quiz: [
    { q: 'What does incremental mean?', options: ['Adding one finished part after the other', 'Doing the whole thing again and again', 'Planning everything first'], answer: 0, explain: 'Adding. Iterative is repeating.' },
    { q: 'Which question opens every round of the spiral model?', options: ['What is the easiest thing?', 'What does the client like best?', 'What could make us fail?'], answer: 2, explain: 'The greatest risk first, then decide whether to go on.' },
    { q: 'The money runs out after 60% of the time. Who has something usable?', options: ['The waterfall team', 'The incremental team', 'Nobody'], answer: 1, explain: 'Some parts are finished, and they are in use.' }
  ],
  project:
  {
    id: 'in-rounds-p',
    title: 'Three rounds',
    instructions: `<p>Plan three rounds of six weeks for Plant Clinic.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Round 1: which risk is it about, and what can somebody use at the end?', placeholder: '...', rows: 4 }, { label: '2. Round 2: ...', placeholder: '...', rows: 4 }, { label: '3. Round 3: ...', placeholder: '...', rows: 4 }, { label: '4. What would make you stop after round 1?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody can use something after every round', 'The largest doubt is in round 1', 'I know when I would stop'],
    model: `<p><b>Round 1:</b> Do photos help? At the end, 30 regular customers send photos, and Lena answers in a simple list.</p>
<p><b>Round 2:</b> Booking without doubles. Paul books at the front desk, customers on the web page. Payment on site.</p>
<p><b>Round 3:</b> Paying by card, the phone app, reminders.</p>
<p><b>Stop:</b> if Lena can't help with more than half of the photos. Then we talk to Rosa about a different product.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
