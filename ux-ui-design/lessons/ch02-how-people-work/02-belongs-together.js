window.LESSONS.push({
  id: 'belongs-together',
  title: 'What belongs together',
  summary: 'Closeness, likeness, alignment and frames, before anybody reads a word.',
  sections: [
    {
      heading: 'The brain sorts first',
      html: `
<p>Before you read, your brain has already made groups. It can't be switched off. Psychologists in Berlin described how it works a hundred years ago and called it <b>Gestalt</b>. Four of their observations are used on every screen:</p>
<ul><li><b>Closeness:</b> what's near each other belongs together.</li><li><b>Likeness:</b> what looks alike belongs together, or does the same.</li><li><b>Alignment and continuity:</b> what stands on one line is read as one row.</li><li><b>Common area:</b> what lies in the same frame belongs together. It beats all the others.</li></ul>
`
    },
    {
      heading: 'Space costs nothing',
      html: `
<p>Look at the first solution: only space, no line, no frame. That's usually the quietest one. A rule for the start: <b>the space between groups is at least twice the space inside a group.</b> Frames and lines are for the cases where space isn't enough.</p>
<p>A very common fault is a label that floats in the middle: as far from its own field as from the one above. People then type into the wrong one.</p>
`
    },
    {
      heading: 'Likeness makes a promise',
      html: `
<p>If something looks like something else, people expect it to <b>behave</b> the same. A blue underlined word is a link. If you underline a word only to stress it, people will tap on it and be annoyed.</p>
<p>That works in the other direction too: things that do the same have to look the same, on every page.</p>
`
    }
  ],
  exercises: [
    {
      id: 'belongs-together-1',
      title: 'Three groups, no frames',
      instructions: `<p>This page has nine lines with the same space everywhere. Make the three groups visible with space alone. Each group (<code>g1</code>, <code>g2</code>, <code>g3</code>) has its own gap, and <code>list</code> holds them.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16
  t text "Prices" size=24 weight=700
  list frame gap=12
    g1 frame gap=12
      a1 text "Alder" weight=700
      a2 text "Adult $12"
      a3 text "Child $6"
    g2 frame gap=12
      b1 text "Rowan" weight=700
      b2 text "Adult $15"
      b3 text "Child $7.50"
    g3 frame gap=12
      c1 text "Tern" weight=700
      c2 text "Adult $18"
      c3 text "Child $9"`,
      can: { g1: ['gap'], g2: ['gap'], g3: ['gap'], list: ['gap'], t: ['size'] }, lock: ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3'],
      goals: [
      { t: 'The space between the islands is at least twice the space inside', f: function (s, h) { return (h.gap('g1', 'g2') >= 2 * h.gap('a1', 'a2') && h.gap('a1', 'a2') >= 0); } },
      { t: 'All three groups have the same space inside', f: function (s, h) { return (h.p('g1', 'gap') === h.p('g2', 'gap') && h.p('g2', 'gap') === h.p('g3', 'gap') && h.p('g1', 'gap') < 12); } }
    ],
      hint: 'Choose <code>g1</code> in the list of layers and make its gap small, for example 4. Then the same for the others. After that, give <code>list</code> more.',
      solution: `g1 gap=4
g2 gap=4
g3 gap=4
list gap=24`
    },
    {
      id: 'belongs-together-2',
      title: 'Which rule is at work?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Closeness', 'Likeness', 'Common area', 'Alignment'],
      items: [
      { text: 'The price stands right beside the button that buys', bucket: 'Closeness', why: 'They\'re near each other, so they belong together.' },
      { text: 'All links are blue and underlined', bucket: 'Likeness', why: 'Same look, same behaviour.' },
      { text: 'The weather warning has its own coloured box', bucket: 'Common area', why: 'A frame separates it from everything else.' },
      { text: 'All times stand below each other on one line', bucket: 'Alignment', why: 'The eye glides down the column.' },
      { text: 'Every "Buy" button is teal, on each page', bucket: 'Likeness', why: 'People recognise it before reading.' },
      { text: 'A big gap before "Delete my account"', bucket: 'Closeness', why: 'Distance says: this is something else.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which signal for "this belongs together" is the strongest?', options: ['The same colour', 'Standing on the same line, because the eye follows it', 'A common frame or background'], answer: 2, explain: 'A frame beats closeness and likeness. That\'s why too many frames are so loud.' },
    { q: 'The space between a label and its field is as big as the space to the field above. What happens?', options: ['People can\'t tell which field it belongs to', 'Nothing, as long as the order is right', 'The page looks calmer'], answer: 0, explain: 'Closeness decides. Put the label near its own field.' },
    { q: 'You underline an important word that isn\'t a link. What\'s the problem?', options: ['Underlining is old-fashioned', 'It looks like a link, and people tap on it', 'It makes the word harder to read for people who see badly'], answer: 1, explain: 'Likeness is a promise about behaviour.' }
  ],
  project:
  {
    id: 'belongs-together-p',
    title: 'Groups in the wild',
    instructions: `<p>Take a photo or a screenshot of something with many parts: a menu, a control panel, a notice board.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which groups do you see at first glance, before reading?', placeholder: '...', rows: 4 }, { label: 'Which groups are really meant?', placeholder: '...', rows: 4 }, { label: 'Where do the two differ? What causes it: space, look, line or frame?', placeholder: '...', rows: 4 }, { label: 'How would you repair it, first with space alone?', placeholder: '...', rows: 4 }],
    checklist: ['I looked at it blurred or from far away first', 'My repair doesn\'t add any lines or frames unless it has to'],
    model: `<p><b>The light switches in our hallway.</b> At first glance: six switches in one row, one group.</p>
<p><b>Meant:</b> two for the stairs, three for the rooms, one for the cellar.</p>
<p><b>Cause:</b> equal space and equal look. Everybody presses the cellar.</p>
<p><b>Repair:</b> a gap after the second and the fifth switch. If the wall doesn't allow it, one switch in another colour.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
