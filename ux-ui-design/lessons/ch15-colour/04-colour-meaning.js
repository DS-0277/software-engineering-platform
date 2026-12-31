window.LESSONS.push({
  id: 'colour-meaning',
  title: 'Colour with a job',
  summary: 'Action, warning, success, and never colour alone.',
  sections: [
    {
      heading: 'Red means red means red',
      html: `
<p>On the old page, red is: cancelled sailings, the heading, the price of Tern and the button "Buy". When something really is cancelled, nobody notices any more.</p>
<p>A colour that's to have a <b>meaning</b> may have only that one. The usual jobs:</p>
<div class="tbl"><table><tr><th>Job</th><th>Usual</th><th>On our pages</th></tr><tr><td><b>Action:</b> can be clicked</td><td>brand colour</td><td>teal</td></tr><tr><td><b>Error, danger, cancelled</b></td><td>red</td><td>red</td></tr><tr><td><b>Warning, pay attention</b></td><td>yellow, orange</td><td>mustard</td></tr><tr><td><b>Success, all fine</b></td><td>green</td><td>moss</td></tr><tr><td><b>Information, neutral</b></td><td>blue</td><td>lake</td></tr></table></div>
<p>These meanings aren't laws of nature: in some countries, red stands for luck. In interfaces, though, they've spread almost everywhere.</p>
`
    },
    {
      heading: 'Never colour alone',
      html: `
<p>About <b>1 man in 12</b> and 1 woman in 200 distinguish red and green badly or not at all. On a black and white printout, in the sun, and for a screen reader, colour doesn't exist either.</p>
<p>So the rule (and a requirement of WCAG): <b>Colour may strengthen, but it mustn't be the only sign.</b> Always add at least one of these: <b>a word, an icon, a shape, a position, a line</b>.</p>
<p>> Not: a green dot, a red dot. But: ✓ Sailing, ✕ Cancelled.</p>
`
    },
    {
      heading: 'Areas, borders, text: use the steps',
      html: `
<p>A message needs three colours from the same scale: a <b>light area</b> (50 to 100), a <b>border or icon</b> (400 to 500), and a <b>dark text</b> (700 to 900). Dark red on light red is readable. Bright red on white shouts and still often has too little contrast.</p>
`,
      tip: 'Use the colour for danger only where there\'s danger. "Cancel ticket" isn\'t red just because it\'s a "no".'
    }
  ],
  exercises: [
    {
      id: 'colour-meaning-1',
      title: 'Repair the status list',
      instructions: `<p>Three sailings, told apart by colour alone. Add a word to each that also works without colour, and give red to the one that's cancelled.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Today"
  t text "Sailing today?" size=24 weight=700
  a frame dir=row justify=between
    a1 text "09:40 to Alder"
    a2 text "●" color=moss
  b frame dir=row justify=between
    b1 text "10:15 to Tern"
    b2 text "●" color=mustard
  c frame dir=row justify=between
    c1 text "11:30 to Rowan"
    c2 text "●" color=mustard
  x text "10:15 isn't sailing. 11:30 is 20 minutes late." size=14 color=soft`,
      can: { a2: ['text', 'color', 'weight'], b2: ['text', 'color', 'weight'], c2: ['text', 'color', 'weight'] }, check: ['contrast'], eyes: ['normal', 'green', 'red'],
      goals: [
      { t: 'The first says in a word that all is well', f: function (s, h) { return (/sail|on time|ok|plan/i.test(h.text('a2'))); } },
      { t: 'The second says that it\'s cancelled', f: function (s, h) { return (/cancel|not sail|isn't/i.test(h.text('b2'))); } },
      { t: 'The third says how late it is', f: function (s, h) { return (/20/.test(h.text('c2'))); } },
      { t: 'Only the cancelled one is red', f: function (s, h) { return (h.p('b2', 'color') === 'red' && h.p('a2', 'color') !== 'red' && h.p('c2', 'color') !== 'red'); } },
      { t: 'All of them are readable: contrast of at least 4.5', f: function (s, h) { return (['a2', 'b2', 'c2'].every(function (k) { return h.con(k) >= 4.5; })); } }
    ],
      hint: 'Mustard as text on paper is too light. Take persimmon, ink or a darker one.',
      solution: `a2 "Sailing"
b2 "Cancelled"
c2 "20 min late"
b2 color=red weight=700
c2 color=persimmon weight=700`
    },
    {
      id: 'colour-meaning-2',
      title: 'Is colour the only sign?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Colour alone', 'Another sign too'],
      items: [
      { text: 'Required fields have a red border and nothing else', bucket: 'Colour alone', why: 'Add "required".' },
      { text: 'A tick and "Paid" in green', bucket: 'Another sign too', why: 'Icon and word.' },
      { text: 'Links in the text are only blue', bucket: 'Colour alone', why: 'Underline them.' },
      { text: 'The selected day has a frame and is filled', bucket: 'Another sign too', why: 'Shape and lightness.' },
      { text: 'A chart with a red and a green line, legend at the side', bucket: 'Colour alone', why: 'Write the names on the lines.' },
      { text: '"Pier 2" on a teal square, "Pier 1" on a persimmon circle', bucket: 'Another sign too', why: 'The number counts.' }
    ]
    },
    {
      id: 'colour-meaning-3',
      title: 'Which colour for "Cancel ticket"?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The quiet colour of a secondary button', why: 'Red would frighten people without reason.' },
      { text: 'Green, so that people dare to', why: 'Green means "all\'s well".' },
      { text: 'Red, since it\'s a no', why: 'A normal action isn\'t a danger. The person gets their money back.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the rule for colours with a meaning?', options: ['One colour, one job', 'At least five colours per page', 'Each department of the company is given its own colour for its pages'], answer: 0, explain: 'Otherwise nobody notices the real warning.' },
    { q: 'What do you add to a red dot?', options: ['A larger dot', 'A word or an icon', 'A brighter red, so that people with weak colour vision can see it as well'], answer: 1, explain: 'Colour alone isn\'t enough.' },
    { q: 'How many men distinguish red and green badly?', options: ['1 in 1,000', '1 in 200, which is why it can usually be neglected in design', 'About 1 in 12'], answer: 2, explain: 'In a full ferry with 60 men, that\'s five.' }
  ],
  project:
  {
    id: 'colour-meaning-p',
    title: 'Colour with a job',
    instructions: `<p>List the colours with a meaning for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which jobs do you have? Which colour does each get?', placeholder: '...', rows: 4 }, { label: 'What\'s the second sign for each (word, icon, shape)?', placeholder: '...', rows: 4 }, { label: 'Where is a colour used for two things at present?', placeholder: '...', rows: 4 }, { label: 'Tested in black and white or with a simulation: what\'s left?', placeholder: '...', rows: 4 }],
    checklist: ['Every colour has exactly one job', 'No information is lost without colour'],
    model: `<p><b>Jobs:</b> done (moss), today (persimmon), overdue (red).</p>
<p><b>Second sign:</b> done: a tick. Today: thick frame and "TODAY". Overdue: an exclamation mark and "since Tuesday".</p>
<p><b>Used twice:</b> I had also written the heading in persimmon. Now it's dark.</p>
<p><b>Black and white:</b> everything can be recognised. I showed it to Sam as a photocopy.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
