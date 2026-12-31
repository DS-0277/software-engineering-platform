window.LESSONS.push({
  id: 'alignment',
  title: 'Lining things up',
  summary: 'Edges, columns and visual balance.',
  sections: [
    {
      heading: 'Invisible lines',
      html: `
<p>Lay a ruler against a good screen. You'll find that surprisingly many things <b>begin at the same line</b>. The eye loves such lines: it slides along them and finds the next thing without searching.</p>
<p>If something is 3 pixels beside the line, most people can't say what's wrong. They say: "It looks somehow messy." And they trust it a little less.</p>
`
    },
    {
      heading: 'The rules',
      html: `
<ol><li><b>As few edges as possible.</b> Each new starting line has to have a reason.</li><li><b>Text starts on the left</b> (in languages that are read from left to right). Centred text has a new beginning in each line, and the eye has to look for it. Fine for one or two lines, bad for a paragraph.</li><li><b>Numbers to be compared stand on the right,</b> ones under ones, tens under tens.</li><li><b>What belongs together stands on one line:</b> label and value, icon and text (on the middle, or on the baseline of the letters).</li></ol>
`
    },
    {
      heading: 'The eye isn\'t a ruler',
      html: `
<p>Sometimes something is measured exactly right and still looks wrong. A round icon looks smaller than a square one of the same height. A triangle (the play sign) in the exact middle of a circle looks shifted to the left, because its weight is on the left. A word in capital letters seems to sit too high in a button.</p>
<p>Then <b>the eye</b> wins, not the ruler. Shift it by one or two pixels. That's called <b>optical alignment</b>. First measure exactly, then trust your eye.</p>
`,
      tip: 'Draw thin vertical lines through your screen (every design tool has guides). If you need more than three or four, tidy up.'
    }
  ],
  exercises: [
    {
      id: 'alignment-1',
      title: 'Line it up',
      instructions: `<p>Three rows with prices, each arranged differently. Give them all the same edges: words on the left, prices on the right.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Ten-trip card or single?"
  t text "What does it cost?" size=22 weight=700 talign=center
  a frame dir=row justify=start gap=20
    a1 text "Single to Alder"
    a2 text "$12"
  b frame dir=row justify=end gap=8
    b1 text "Day return"
    b2 text "$20"
  c frame dir=row justify=center gap=50
    c1 text "Ten trips"
    c2 text "$84"`,
      can: { t: ['talign'], a: ['justify', 'gap'], b: ['justify', 'gap'], c: ['justify', 'gap'] },
      goals: [
      { t: 'All the words start at the same edge as the heading', f: function (s, h) { return (h.p('t', 'talign') !== 'center' && h.p('t', 'talign') !== 'right' && Math.abs(h.left('a1') - h.left('b1')) < 1 && Math.abs(h.left('b1') - h.left('c1')) < 1 && Math.abs(h.left('a1') - h.left('t')) < 1); } },
      { t: 'All the prices end at the same edge', f: function (s, h) { return (Math.abs(h.right('a2') - h.right('b2')) < 1 && Math.abs(h.right('b2') - h.right('c2')) < 1); } },
      { t: 'The price edge is on the right of the screen', f: function (s, h) { return (h.right('a2') > 310); } }
    ],
      hint: '<code>between</code> pushes the first part to the left and the last to the right.',
      solution: `t talign=left
a justify=between
b justify=between
c justify=between`
    },
    {
      id: 'alignment-2',
      title: 'Left, right or centred?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Left', 'Right', 'Centred'],
      items: [
      { text: 'The paragraph about bicycles', bucket: 'Left', why: 'The eye finds the beginning of each line.' },
      { text: 'A column of prices, $7.50 above $18.00', bucket: 'Right', why: 'Ones under ones.' },
      { text: '"No tickets yet" in an empty state, with a button below', bucket: 'Centred', why: 'One short line, alone.' },
      { text: 'The labels of a form', bucket: 'Left', why: 'One edge to slide along.' },
      { text: 'The number of free places in a table', bucket: 'Right', why: 'Numbers for comparing.' },
      { text: 'The word on a button', bucket: 'Centred', why: 'One word, in a box.' }
    ]
    },
    {
      id: 'alignment-3',
      title: 'The icon in front of the text',
      instructions: `<p>In the list, every icon sits a little too high beside its line. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Align them on the middle of the text, look, and correct by a pixel if necessary', why: 'Measure first, then look.' },
      { text: 'Leave it, nobody will notice', why: 'They\'ll say "somehow messy".' },
      { text: 'Enlarge the icons', why: 'Then they\'re large and too high.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why is centred text tiring in a paragraph?', options: ['Every line begins somewhere else', 'It needs more space', 'Because centred text is only allowed on invitations and in poems'], answer: 0, explain: 'The eye has to search for each beginning.' },
    { q: 'How do numbers stand if you want to compare them?', options: ['Centred, each one in its field', 'On the left, just like text', 'On the right, digit under digit'], answer: 2, explain: 'Then you see at a glance which one is longer.' },
    { q: 'It\'s measured exactly in the middle, but it looks shifted. What counts?', options: ['The measurement', 'The eye', 'The rule in the style guide, which mustn\'t be questioned'], answer: 1, explain: 'That\'s called optical alignment.' }
  ],
  project:
  {
    id: 'alignment-p',
    title: 'Look for lines',
    instructions: `<p>Take a screenshot of an app and draw in all the vertical starting lines.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which app? How many starting lines?', placeholder: '...', rows: 4 }, { label: 'Which one has no reason?', placeholder: '...', rows: 4 }, { label: 'Where are numbers, and how are they aligned?', placeholder: '...', rows: 4 }, { label: 'Something that\'s measured right but looks wrong (or the other way round)', placeholder: '...', rows: 4 }],
    checklist: ['I used a real ruler or guides'],
    model: `<p><b>My bank's app,</b> the list of payments: 6 starting lines. Icon, name, date (indented by 4), amount (left-aligned!), arrow, and an "i" that stood somewhere.</p>
<p><b>No reason:</b> the date.</p>
<p><b>Numbers:</b> the amounts begin on the left. $8.00 and $1,250.00 start at the same place and look almost alike. I nearly overlooked the rent.</p>
<p><b>Looks wrong:</b> the round icon of the bakery looks smaller than the square one of the supermarket.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
