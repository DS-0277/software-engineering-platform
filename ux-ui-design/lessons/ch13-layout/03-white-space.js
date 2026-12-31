window.LESSONS.push({
  id: 'white-space',
  title: 'Empty space works',
  summary: 'Inside, between and around.',
  sections: [
    {
      heading: 'Emptiness isn\'t waste',
      html: `
<p>"There's still room there, let's put something in!" says Priya. But the emptiness is <b>doing something</b>: it groups, it separates, it gives the important thing a stage. In a museum, one picture hangs on a large wall. At a flea market, a hundred things lie on a table. The space tells you what's valuable.</p>
<p>It's called <b>white space</b>, even if it's sand-coloured.</p>
`
    },
    {
      heading: 'Inside, between, around',
      html: `
<p>Remember nearness from Chapter 2: what's close together belongs together. From that follows the most important rule about spacing:</p>
<p>> <b>The space inside a group is smaller than the space between groups, and that's smaller than the space to the edge.</b></p>
<p>Or at least: never the other way round. If a label is just as far from its own field as from the one above, nobody knows where it belongs.</p>
`
    },
    {
      heading: 'How much is right?',
      html: `
<p>Rules of thumb for phones:</p>
<ul><li>To the edge of the screen: <b>16 to 24</b></li><li>Between groups: <b>24 to 40</b></li><li>Within a group: <b>4 to 8</b></li><li>Inside a button: at least <b>12</b> above and below, <b>16 to 24</b> at the sides</li></ul>
<p>Begin with <b>too much</b> space and take away until it's right. If you begin with too little, you never dare to add enough.</p>
<p>And yes, for Bea at the window, it may be denser: someone who works with a table all day wants to see many rows. Density is a decision, too.</p>
`,
      tip: 'If something needs a line or box to be understood as a group, try more space first. Often the line is then superfluous.'
    }
  ],
  exercises: [
    {
      id: 'white-space-1',
      title: 'Make groups with space',
      instructions: `<p>Labels and fields: each label is just as far from its own field as from the field above. Make the groups clear.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=8 gap=16 title="Contact"
  t text "How can we reach you?" size=22 weight=700
  list frame gap=16
    a frame gap=16
      a1 text "Name" weight=600
      a2 field "" value="Marek Nowak"
    b frame gap=16
      b1 text "Phone" weight=600
      b2 field "" value="555 0177"
    c frame gap=16
      c1 text "Email" weight=600
      c2 field "" value="marek@example.com"`,
      can: { s: ['pad', 'gap'], list: ['gap'], a: ['gap'], b: ['gap'], c: ['gap'] },
      goals: [
      { t: 'Each label is close to its field: 8 at most', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return +h.p(k, 'gap') <= 8; })); } },
      { t: 'All three alike', f: function (s, h) { return (h.p('a', 'gap') === h.p('b', 'gap') && h.p('b', 'gap') === h.p('c', 'gap')); }, keep: true },
      { t: 'Between the groups, at least three times as much', f: function (s, h) { return (+h.p('list', 'gap') >= 3 * Math.max(4, +h.p('a', 'gap'))); } },
      { t: 'The edge is calm: at least 16', f: function (s, h) { return (+h.p('s', 'pad') >= 16); } }
    ],
      hint: 'Gap of a, b and c: 4 or 8. Gap of the list: 24.',
      solution: `a gap=4
b gap=4
c gap=4
list gap=24
s pad=20 gap=24`
    },
    {
      id: 'white-space-2',
      title: '"There\'s still room there"',
      instructions: `<p>Priya wants to put an offer into the empty space beside the departure time. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Good idea, otherwise it\'s wasted', why: 'Then the time has a rival.' },
      { text: '"The space is why people see the time at once. Let\'s find the offer a place of its own."', why: 'Emptiness has a job.' },
      { text: 'Empty space is modern', why: 'It isn\'t about fashion.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which rule holds for spacing?', options: ['The same everywhere, for the sake of order', 'Less within a group than between groups', 'As little as possible, so that more fits onto the screen'], answer: 1, explain: 'That\'s how groups arise without lines.' },
    { q: 'Which way round is better when setting the spaces?', options: ['Start with too much and take away', 'Start with too little and add some', 'Always use exactly 10 pixels, since that\'s easy to calculate with'], answer: 0, explain: 'Those who begin tight hardly ever dare to go wide.' },
    { q: 'When may a screen be dense?', options: ['Never', 'When the client doesn\'t want to pay for several screens', 'When somebody works with it all day long'], answer: 2, explain: 'Bea wants to see many rows at once.' }
  ],
  project:
  {
    id: 'white-space-p',
    title: 'Collect emptiness',
    instructions: `<p>Find two examples of good and two of bad spacing: on screens, signs, menus, forms.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Two good ones: what does the space do there?', placeholder: '...', rows: 4 }, { label: 'Two bad ones: what seems to belong together wrongly?', placeholder: '...', rows: 4 }, { label: 'Draw one of the bad ones anew: which spaces do you change?', placeholder: '...', rows: 4 }],
    checklist: ['I measured or estimated the spaces inside and between'],
    model: `<p><b>Good:</b> the menu of the Vietnamese restaurant: seven dishes, a lot of paper. You read every one. The lift: the buttons for the floors in one block, "Door open" apart.</p>
<p><b>Bad:</b> the parking machine: the text "Insert card" is exactly in between the slot for cards and the one for notes. A form of the insurance: label nearer to the wrong field.</p>
<p><b>Anew:</b> label to field 4 mm, to the next one 12 mm. Nothing else changed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
