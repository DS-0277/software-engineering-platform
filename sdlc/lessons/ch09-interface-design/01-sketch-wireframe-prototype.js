window.LESSONS.push({
  id: 'sketch-wireframe-prototype',
  title: 'Sketch, wireframe, prototype',
  summary: 'How much detail, and when.',
  sections: [
    {
      heading: 'Four kinds of drawing',
      html: `
<div class="tbl"><table><tr><th>Drawing</th><th>Looks like</th><th>Takes</th><th>Answers</th></tr><tr><td><b>Sketch</b></td><td>Pencil, boxes, wrong proportions</td><td>5 minutes</td><td>Is this the right idea at all?</td></tr><tr><td><b>Wireframe</b></td><td>Grey boxes, real words</td><td>An hour or two</td><td>What's on the page, and in which order?</td></tr><tr><td><b>Mockup</b></td><td>Like the finished page, but still</td><td>A day</td><td>How does it look and feel?</td></tr><tr><td><b>Prototype</b></td><td>Can be clicked</td><td>A day or more</td><td>Do people find their way?</td></tr></table></div>
<p>The rule: <b>as rough as possible, as precise as necessary.</b> A rough drawing says: "You may still change everything." A beautiful one says: "Please say something nice."</p>
`
    },
    {
      heading: 'Real words from the start',
      html: `
<p>A box with "Lorem ipsum" always fits. Then the real sentence comes: "Your fern probably has spider mites. Please put it away from the heating." It's three times as long, and the page falls apart.</p>
<p>Write the <b>real words</b> into the very first wireframe. Take the longest name you can find, a plant with no photo, and a price with four digits. Words aren't decoration. On most screens they're the interface.</p>
`
    },
    {
      heading: 'Where a designer and a developer meet',
      html: `
<p>Theo draws, Priya builds. It goes well if they look at it together <b>before</b> it's finished. Priya sees that the calendar would take a week and a simple list a day. Theo sees that the list is even easier to understand. Nobody would have found that alone.</p>
`,
      tip: 'Draw three versions before you fall in love with one. The first one is nearly always what you\'ve seen somewhere else.'
    }
  ],
  exercises: [
    {
      id: 'sketch-wireframe-prototype-1',
      title: 'Which drawing is right?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sketch', 'Prototype', 'Mockup', 'Wireframe'],
      items: [
      { text: 'Should customers send the photo first, or choose a time first?', bucket: 'Sketch', why: 'An idea. Five minutes are enough.' },
      { text: 'Do people find the way from the photo to the visit?', bucket: 'Prototype', why: 'They have to be able to click.' },
      { text: 'Do the colours go with the shops?', bucket: 'Mockup', why: 'Now it\'s about the look.' },
      { text: 'What has to be on the page with the answer from Lena?', bucket: 'Wireframe', why: 'Content and order.' },
      { text: 'Three ideas for the front desk, in one meeting', bucket: 'Sketch', why: 'Fast and rough.' },
      { text: 'Does the text fit when the plant is called "Monstera deliciosa Thai Constellation"?', bucket: 'Wireframe', why: 'Real words in grey boxes.' }
    ]
    },
    {
      id: 'sketch-wireframe-prototype-2',
      title: 'The beautiful picture',
      instructions: `<p>Theo shows Rosa a finished picture of the start page. She talks for forty minutes about the green. What went wrong?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The green.', why: 'Perhaps, too.' },
      { text: 'The picture came too early. It should have been about the way through the page, and it looked as if only the colour was still open.', why: 'Show what you want to talk about, and nothing more.' },
      { text: 'Theo should have shown it to nobody.', why: 'Then she\'d see it in April.' },
      { text: 'Rosa doesn\'t understand design.', why: 'She answered what she was shown.' }
    ],
      answer: 1,
      explain: 'People talk about what looks unfinished. Leave exactly that unfinished.'
    }
  ],
  quiz: [
    { q: 'When is a sketch better than a finished picture?', options: ['Never', 'When it\'s still about the idea', 'When there\'s no money'], answer: 1, explain: 'Rough drawings invite people to change something.' },
    { q: 'Why should real words be in the very first drawing?', options: ['Because they show whether it fits and is understood', 'So that it looks nicer', 'Because translations are expensive'], answer: 0, explain: '"Lorem ipsum" always fits. Reality doesn\'t.' },
    { q: 'What does a prototype answer?', options: ['How fast the server is', 'How much it costs', 'Whether people find their way'], answer: 2, explain: 'For that they have to be able to click.' }
  ],
  project:
  {
    id: 'sketch-wireframe-prototype-p',
    title: 'Draw it three times',
    instructions: `<p>Draw the page on which a customer chooses a time. Three versions, five minutes each, on paper.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Describe the three ideas in a sentence each', placeholder: '...', rows: 4 }, { label: '2. Which real words are on it?', placeholder: '...', rows: 4 }, { label: '3. What\'s the longest text that has to fit?', placeholder: '...', rows: 4 }, { label: '4. Which one do you take on, and why?', placeholder: '...', rows: 4 }, { label: '5. Which question do you now want to answer with a prototype?', placeholder: '...', rows: 4 }],
    checklist: ['The three are really different', 'No "Lorem ipsum"', 'I know what I\'d throw away'],
    model: `<p><b>A:</b> a calendar with coloured days. <b>B:</b> a list of the next five free times. <b>C:</b> a question first: "How urgent is it?"</p>
<p><b>Words:</b> "Tuesday, 4 May, 9:20, with Lena, 20 minutes, $25."</p>
<p><b>Longest:</b> "Wednesday, 29 September, 11:40, with Lena or a colleague".</p>
<p><b>B.</b> Most people want the next free time and not a certain day. Under it there's a link "Show the calendar".</p>
<p><b>Question:</b> do people who can only come on Saturdays find the link?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
