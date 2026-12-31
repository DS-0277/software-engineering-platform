window.LESSONS.push({
  id: 'thumbs',
  title: 'Thumbs and hands',
  summary: 'Reach, size and distance.',
  sections: [
    {
      heading: 'A child on one arm',
      html: `
<p>Marek holds Ola with the left arm and the phone in the right hand. "Continue" is at the top right. The thumb stretches, the phone tips, and falls into the harbour. (Nearly.)</p>
<p>Observations of people in the street (by Steven Hoober, for example) show: about half hold the phone with <b>one hand</b>, many support it with the other, and they change <b>all the time</b>. You can't choose the grip. But you can put the important things where every grip reaches them.</p>
`
    },
    {
      heading: 'Size',
      html: `
<p>A fingertip is about 1 to 1.5 centimetres wide. So:</p>
<ul><li><b>Apple recommends 44 × 44</b> points, <b>Google 48 × 48</b>. WCAG 2.2 demands at least 24 × 24 (level AA), as the lowest limit.</li><li><b>Distance:</b> at least 8 between two targets. More if one of them is dangerous.</li><li>The <b>picture</b> may be small, but the <b>area</b> around it has to be large. An X of 16 pixels with 14 pixels of padding all round is a good target.</li></ul>
`
    },
    {
      heading: 'Distance and situation',
      html: `
<p>You hold a phone about 30 to 40 centimetres from your eyes, a tablet a little further, a monitor 60 to 70. The further away, the larger the letters have to be. And reckon with <b>cold fingers, gloves, bumps, rain</b> and only half their attention.</p>
`,
      tip: 'Hold your phone in your weaker hand and walk around the room while using your app. That\'s the harbour test.'
    }
  ],
  exercises: [
    {
      id: 'thumbs-1',
      title: 'Into the thumb\'s reach',
      instructions: `<p>"Continue" is at the top right and tiny. Bring it to the bottom, across the full width, high enough for a thumb. The X gets an area of at least 44.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Date"
  top frame dir=row justify=between align=center
    x button "✕" kind=quiet w=24 h=24
    go button "Continue" kind=main w=70 h=26
  t text "When are you travelling?" size=24 weight=700
  a button "Today" kind=second w=fill
  b button "Tomorrow" kind=second w=fill
  c button "Another day" kind=second w=fill`,
      can: { x: ['w', 'h'], go: ['w', 'h'] }, order: true, check: ['target', 'outside', 'overlap'],
      goals: [
      { t: '"Continue" is below all the other parts', f: function (s, h) { return (h.above('c', 'go')); } },
      { t: 'It takes up the full width and is at least 48 high', f: function (s, h) { return (h.n('go').w >= 300 && h.n('go').h >= 48); } },
      { t: 'The X has an area of at least 44 by 44', f: function (s, h) { return (h.n('x').w >= 44 && h.n('x').h >= 44); } }
    ],
      hint: 'Select "Continue" and move it out of the row to the end of the page (move to s). Then w=fill, h=52.',
      solution: `move go to s
go w=fill h=52
x w=44 h=44`
    },
    {
      id: 'thumbs-2',
      title: 'Where on the phone?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bottom', 'Top', 'Middle'],
      items: [
      { text: '"Continue"', bucket: 'Bottom', why: 'Needed often.' },
      { text: 'The title of the page', bucket: 'Top', why: 'Is read, not touched.' },
      { text: 'The bar with Travel, Tickets, Help', bucket: 'Bottom', why: 'Many times a day.' },
      { text: '"Delete account" in the settings, after some scrolling and far from the thumb', bucket: 'Top', why: 'Shouldn\'t happen by accident.' },
      { text: 'The list of sailings', bucket: 'Middle', why: 'Can be scrolled into reach.' }
    ]
    },
    {
      id: 'thumbs-3',
      title: 'An X of 16 pixels to close',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The symbol may stay. The touchable area around it gets 44 to 48', why: 'Quiet to look at, easy to hit.' },
      { text: 'Remove it, people will find the way back', why: 'Which one?' },
      { text: 'Too small, make the symbol 48 pixels large', why: 'Then it shouts.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Where does the most important button belong on a phone?', options: ['At the bottom, within reach of the thumb', 'At the top right, because that\'s where people read to', 'Exactly in the middle, so that it can be reached equally badly from everywhere'], answer: 0, explain: 'Every grip gets there.' },
    { q: 'How large should a touch target be on a phone?', options: ['16 × 16', '24 × 24 is comfortable for everybody', 'About 44 to 48 on each side'], answer: 2, explain: '24 is only the lowest limit.' },
    { q: 'What about the picture of an icon and its touch area?', options: ['They have to be the same size', 'The area may be larger than the picture', 'The picture has to be larger than the area so that people can see where they\'re touching'], answer: 1, explain: 'Padding is part of the target.' }
  ],
  project:
  {
    id: 'thumbs-p',
    title: 'The harbour test',
    instructions: `<p>Use three apps with your weaker hand, walking.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which apps?', placeholder: '...', rows: 4 }, { label: 'What couldn\'t you reach?', placeholder: '...', rows: 4 }, { label: 'Where did you mistype, and how large was the target (estimate in millimetres)?', placeholder: '...', rows: 4 }, { label: 'What\'s at the bottom in your project, what\'s at the top?', placeholder: '...', rows: 4 }],
    checklist: ['I watched my surroundings while doing it'],
    model: `<p><b>Timetable, notes, camera.</b></p>
<p><b>Not reached:</b> "Done" in the notes, top right. Search in the timetable.</p>
<p><b>Mistyped:</b> two small arrows for the day, about 5 mm, touching each other.</p>
<p><b>Mine:</b> at the bottom "Done" and the bar. At the top the name of the house. Days as large rows.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
