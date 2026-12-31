window.LESSONS.push({
  id: 'sketching',
  title: 'Drawing without talent',
  summary: 'Boxes, lines and a few symbols.',
  sections: [
    {
      heading: 'You already know how',
      html: `
<p>Can you draw a rectangle, a line, a circle and a triangle? Then you can draw every interface in the world. An app consists of boxes with something in them.</p>
<p>A sketch isn't a work of art. It's <b>thinking on paper</b>: quick, cheap, and nobody's sorry to throw it away. In the twenty minutes someone needs for a tidy drawing on the computer, you've tried eight ideas on paper.</p>
`
    },
    {
      heading: 'The alphabet of sketches',
      html: `
<div class="tbl"><table><tr><th>Thing</th><th>Sketch</th></tr><tr><td>Heading</td><td>One thick line</td></tr><tr><td>Text</td><td>Two or three thin wavy lines</td></tr><tr><td>Picture</td><td>Box with an X</td></tr><tr><td>Button</td><td>Box with rounded corners and a word</td></tr><tr><td>Field</td><td>Box with a line below, label above</td></tr><tr><td>List</td><td>The same row three times, then "..."</td></tr><tr><td>Something happens here</td><td>Little hand or a circle, arrow to the next sketch</td></tr></table></div>
`
    },
    {
      heading: 'Four habits',
      html: `
<ol><li><b>A thick pen.</b> With it, you can't get lost in details.</li><li><b>Several per sheet.</b> Small frames, as big as a playing card. That way none becomes precious.</li><li><b>No rubber.</b> Draw a new one next to it. You'll see how the idea developed.</li><li><b>Words that matter are written out.</b> "Buy ticket for $12" isn't a wavy line, it's the most important thing on the page.</li></ol>
`
    },
    {
      heading: 'A sketch is a conversation',
      html: `
<p>The best thing about a sketch: people dare to <b>contradict</b> it. Show Bea a finished picture, and you'll hear "Lovely!". Show Bea a scrawl, and Bea takes the pen out of your hand and draws in what's missing.</p>
`,
      tip: 'Date every sheet, and photograph it. Three weeks later, someone will ask: "Didn\'t we once have an idea with the big clock?"'
    }
  ],
  exercises: [
    {
      id: 'sketching-1',
      title: 'What do you draw how?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wavy line', 'Written out', 'Box with an X'],
      items: [
      { text: 'The explanation below the price', bucket: 'Wavy line', why: 'Only its length matters for now.' },
      { text: 'The word on the main button', bucket: 'Written out', why: 'It decides whether people understand the screen.' },
      { text: 'The photo of the ferry', bucket: 'Box with an X', why: 'That there\'s a picture is enough.' },
      { text: '"Last ferry back: 17:20"', bucket: 'Written out', why: 'The most important fact. Real.' },
      { text: 'The conditions at the bottom', bucket: 'Wavy line', why: 'Later.' },
      { text: 'The map of the harbour', bucket: 'Box with an X', why: 'Place and size count.' }
    ]
    },
    {
      id: 'sketching-2',
      title: '"I can\'t draw"',
      instructions: `<p>Theo doesn't want to sketch. What helps?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Show the seven symbols and sketch an app together that Theo knows', why: 'After five minutes, everybody can do it.' },
      { text: 'Let Theo work in a design tool', why: 'Then Theo spends the time choosing a typeface.' },
      { text: '"Then I\'ll draw for you"', why: 'Then Theo\'s idea gets lost on the way.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s a sketch good for?', options: ['Showing the final design to the client', 'Trying out many ideas quickly', 'Finding out which colours suit the product best of all'], answer: 1, explain: 'Thinking on paper.' },
    { q: 'Which words belong in the sketch in full?', options: ['Those that decide whether it\'s understood', 'All of them', 'None, since the texts come from somebody else in the end anyway'], answer: 0, explain: 'Heading, main button, the most important fact.' },
    { q: 'Why are rough sketches good for conversations?', options: ['They\'re cheaper to print', 'Nobody notices the mistakes in them', 'People dare to contradict and draw along'], answer: 2, explain: 'Something finished gets praised, something unfinished gets improved.' }
  ],
  project:
  {
    id: 'sketching-p',
    title: 'Ten sketches',
    instructions: `<p>Draw ten screens from apps that you have on your phone, one minute each. Then one of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which ten?', placeholder: '...', rows: 4 }, { label: 'Which symbol did you need most often?', placeholder: '...', rows: 4 }, { label: 'Which screen was difficult, and why?', placeholder: '...', rows: 4 }, { label: 'Your own: which screen, and what\'s written out on it?', placeholder: '...', rows: 4 }],
    checklist: ['I used a thick pen', 'No sketch took longer than two minutes'],
    model: `<p><b>Ten:</b> weather, bank, timer, messages, music, map, camera, shopping list, calendar, trains.</p>
<p><b>Most often:</b> the list row. Eight of ten apps are lists!</p>
<p><b>Difficult:</b> the map. In the end a box with an X, a dot and "You are here".</p>
<p><b>My own:</b> our bins. Written out: "Tomorrow: paper" and "It's Jo's turn".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
