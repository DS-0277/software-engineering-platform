window.LESSONS.push({
  id: 'direction',
  title: 'Finding a direction',
  summary: 'Mood boards and two real options.',
  sections: [
    {
      heading: '"Make it fresh!"',
      html: `
<p>"Fresh" means light green to Priya, orange to Theo and "like it was in 1962" to Grace. Before you draw a single screen, the team needs a <b>shared picture</b> of the direction. For this there's the <b>mood board</b>: a wall of photos, colours, letters, materials and examples that show the feeling, not the finished screen.</p>
`
    },
    {
      heading: 'This is how it works',
      html: `
<ol><li><b>Three to four words</b> that everybody signs: "calm, reliable, local, a bit salty".</li><li><b>Collect:</b> 20 to 30 things. Not only apps! Signs, ropes, old tickets, the colour of the lantern.</li><li><b>Sort out:</b> 8 to 12 stay. What contradicts the words goes.</li><li><b>Write beside each one why:</b> "This blue, not the font."</li><li><b>Two directions</b> that really differ. Not "blue and slightly bluer".</li></ol>
`
    },
    {
      heading: 'Then a style tile',
      html: `
<p>Between the mood board and a finished screen, there's a small step that saves much time: the <b>style tile</b>. One sheet with the letters, colours, a button, a card and an icon. No page, only the ingredients. Two of them, one for each direction, are made in half a day.</p>
`
    },
    {
      heading: 'Decide with the words, not with taste',
      html: `
<p>Never ask "Which one do you like?" Ask: <b>"Which one is more 'calm, reliable, local, a bit salty'?"</b> And show it to three passengers: "What kind of company is this?" (as in Lesson 15.7).</p>
`,
      tip: 'Never show three directions if one of them is only a filler. It\'s always the filler that\'s chosen.'
    }
  ],
  exercises: [
    {
      id: 'direction-1',
      title: 'A style tile for "Old harbour"',
      instructions: `<p>Put together the ingredients: warm paper, teal, solid letters, corners that belong together. The words are: calm, reliable, local.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=20 gap=16 fill=sky title="Style tile"
  t text "Good morning, Alder." size=26 weight=400 color=red font=mono
  p text "Ferries since 1962. This is what our text looks like when it goes over two lines." size=15 color=soft
  c frame pad=14 gap=8 fill=rose radius=0
    c1 text "09:40 to Alder" size=18 weight=700 color=ink
    b button "Buy ticket" fill=plum color=cream radius=24`,
      can: { s: ['fill'], t: ['size', 'weight', 'color', 'font'], c: ['fill', 'radius'], b: ['fill', 'color', 'radius'] }, check: ['contrast'],
      goals: [
      { t: 'A warm ground: paper, cream or sand', f: function (s, h) { return (['paper', 'cream', 'sand'].indexOf(h.p('s', 'fill')) >= 0); } },
      { t: 'A calm card that stands out from it', f: function (s, h) { return (['card', 'sand', 'paper', 'cream', 'butter'].indexOf(h.p('c', 'fill')) >= 0 && h.p('c', 'fill') !== h.p('s', 'fill')); } },
      { t: 'A solid heading: 700, no typewriter font, ink or teal', f: function (s, h) { return ((+h.p('t', 'weight') || 0) >= 700 && h.p('t', 'font') !== 'mono' && ['ink', 'teal'].indexOf(h.p('t', 'color')) >= 0); } },
      { t: 'A teal button, readable', f: function (s, h) { return (h.p('b', 'fill') === 'teal' && h.con('b') >= 4.5); } },
      { t: 'Corners from one rule: card and button differ by at most 8 and neither is square', f: function (s, h) { return ((+h.p('c', 'radius') || 0) > 0 && (+h.p('b', 'radius') || 0) > 0 && Math.abs((+h.p('c', 'radius') || 0) - (+h.p('b', 'radius') || 0)) <= 8); } }
    ],
      hint: 'Ground paper, card sand, heading 700 in teal and serif or sans, button teal, corners 12 and 8.',
      solution: `s fill=paper
t weight=700 color=teal font=serif
c fill=sand radius=12
b fill=teal radius=8`
    },
    {
      id: 'direction-2',
      title: 'Two directions',
      instructions: `<p>Which pair is worth showing?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Old harbour" with paper and solid letters, and "Clear morning" with lots of light and thin lines', why: 'Two honest answers to the same words.' },
      { text: 'A finished one and a deliberately ugly one', why: 'A trick. And if they choose the ugly one?' },
      { text: 'Teal with round corners, and teal with slightly rounder corners', why: 'Not a choice.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a mood board show?', options: ['The feeling and the direction', 'The finished start page', 'A complete list of all colours with their exact values for the developers'], answer: 0, explain: 'No finished screen.' },
    { q: 'How do you decide between two directions?', options: ['By a show of hands: which one do you like better?', 'By the agreed words, and by asking passengers', 'By letting the most experienced person in the room decide by feeling'], answer: 1, explain: 'Otherwise, taste decides.' },
    { q: 'What\'s a style tile?', options: ['A tile on the wall of the office', 'A complete page with all its content, but still without photos', 'The ingredients on one sheet: letters, colours, a button, a card'], answer: 2, explain: 'Half a day of work, no page yet.' }
  ],
  project:
  {
    id: 'direction-p',
    title: 'Your mood board',
    instructions: `<p>Make a mood board for your project (paper, wall, or a free tool).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your three or four words', placeholder: '...', rows: 4 }, { label: 'Eight things on the board, and why each of them is there', placeholder: '...', rows: 4 }, { label: 'What did you throw out?', placeholder: '...', rows: 4 }, { label: 'Style tile: letters, two colours, a button', placeholder: '...', rows: 4 }, { label: 'A second direction in one sentence', placeholder: '...', rows: 4 }],
    checklist: ['At least three things don\'t come from a screen', 'Every picture has a "because"'],
    model: `<p><b>Words:</b> friendly, tidy, neighbourly, short.</p>
<p><b>Board:</b> enamel house number (letters), garden gate (green), handwritten note at the letterbox (tone), wooden pegs (rounding), apron with stripes, postcard, old key, a tram timetable (order).</p>
<p><b>Out:</b> all the "smart home" pictures. Too cold.</p>
<p><b>Tile:</b> a solid, slightly round font. Moss and cream. Button with corners of 8.</p>
<p><b>Second:</b> "School timetable": strict grid, three strong colours, very large numbers.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
