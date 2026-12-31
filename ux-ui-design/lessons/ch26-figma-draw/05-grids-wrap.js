window.LESSONS.push({
  id: 'grids-wrap',
  title: 'Grids and wrapping',
  summary: 'Layouts for several screen sizes.',
  sections: [
    {
      heading: 'From one column to three',
      html: `
<p>On the phone, the three islands stand below each other. On the tablet, two and one. On the laptop, three side by side. Do you have to draw that three times? You draw it <b>once, with a rule</b>, and then check it at three widths.</p>
`
    },
    {
      heading: 'Three ways',
      html: `
<div class="tbl"><table><tr><th></th><th>What it does</th><th>When</th></tr><tr><td><b>Wrap</b></td><td>a row that breaks when it's full</td><td>chips, tags, tiles of the same width</td></tr><tr><td><b>Grid</b></td><td>fixed rows and columns, parts may go across several cells</td><td>dashboard, photo wall</td></tr><tr><td><b>Second drawing</b></td><td>a frame of its own for the other size</td><td>when the <b>order</b> changes: a menu at the bottom on the phone, at the side on the laptop</td></tr></table></div>
<p>Auto layout in Figma can do the first two: direction "wrap" and direction "grid".</p>
`
    },
    {
      heading: 'Layout guides',
      html: `
<p>For whole pages, you put a <b>layout guide</b> over the frame (formerly "layout grid"): 4 columns on the phone, 8 on the tablet, 12 on the desktop, with gutters of 16 to 24 (Chapter 13). They aren't printed, they only show whether everything stands on the same lines. Shortcut: Shift + G.</p>
`
    },
    {
      heading: 'Which sizes do you draw?',
      html: `
<p>Don't draw every device. Three frames are enough: <b>390, 820, 1440.</b> Add 320 for checking. For everything in between, write down the rule: "Cards at least 260 wide, as many as fit. Up to 1200, then centred." Theo needs the sentence more than a fourth picture.</p>
<div class="home-box"><b>In Figma</b><p>Wrap: select the row, on the right under "Auto layout" choose the arrow that breaks. Grid: the symbol with the four boxes, then choose the number of columns and rows. A part takes two cells if you drag its edge.</p></div>
`,
      tip: 'Draw the narrowest first. What isn\'t important enough for 390 pixels often isn\'t important at 1440 either. There\'s just more room to hide it.'
    }
  ],
  exercises: [
    {
      id: 'grids-wrap-1',
      title: 'A grid for the harbour screen',
      instructions: `<p>Four tiles stand below each other on the staff's large screen. Turn them into two columns with even gaps, tiles of the same width, and the heading above.</p>`,
      kind: 'frame',
      design: `s frame w=640 pad=24 gap=20 title="Today at the harbour"
  t text "Today" size=28 weight=700
  g frame gap=6 w=fill
    a frame fill=sand pad=16 radius=10 gap=4
      a1 text "On time" color=soft
      a2 text "11 of 12" size=24 weight=700
    b frame fill=sand pad=16 radius=10 gap=4
      b1 text "Wind" color=soft
      b2 text "Force 4" size=24 weight=700
    c frame fill=sand pad=16 radius=10 gap=4
      c1 text "Passengers" color=soft
      c2 text "642" size=24 weight=700
    d frame fill=sand pad=16 radius=10 gap=4
      d1 text "Open refunds" color=soft
      d2 text "3" size=24 weight=700`,
      can: { g: ['cols', 'gap', 'dir'], a: ['w'], b: ['w'], c: ['w'], d: ['w'], s: ['gap', 'pad'] }, check: ['overlap', 'outside'],
      goals: [
      { t: 'Two tiles side by side, two below', f: function (s, h) { return (Math.abs(h.n('a').y - h.n('b').y) < 2 && Math.abs(h.n('c').y - h.n('d').y) < 2 && h.n('c').y > h.n('a').y + 20); } },
      { t: 'All four are equally wide, without filling the whole row', f: function (s, h) { return (h.n('a').w < 400 && ['b', 'c', 'd'].every(function (k) { return Math.abs(h.n(k).w - h.n('a').w) < 2; }) && h.n('a').w > 200); } },
      { t: 'The gap is 16 pixels or a little more', f: function (s, h) { return (+h.p('g', 'gap') >= 16 && +h.p('g', 'gap') <= 24); } },
      { t: 'The left edges of a and c, b and d stand on one line', f: function (s, h) { return (Math.abs(h.n('a').x - h.n('c').x) < 1 && Math.abs(h.n('b').x - h.n('d').x) < 1 && h.n('b').x > h.n('a').x + 100); } }
    ],
      hint: '<code>g cols=2 gap=16</code>, and all four tiles <code>w=fill</code>.',
      solution: `g cols=2
g gap=16
a w=fill
b w=fill
c w=fill
d w=fill`
    },
    {
      id: 'grids-wrap-2',
      title: 'Wrap, grid, or draw it a second time?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wrap', 'Grid', 'Draw again'],
      items: [
      { text: 'Chips for filters', bucket: 'Wrap', why: 'Break when full.' },
      { text: 'Dashboard with one large tile and four small ones', bucket: 'Grid', why: 'Cells, one of them across two.' },
      { text: 'The menu moves from the bottom to the side', bucket: 'Draw again', why: 'Another arrangement.' },
      { text: 'Tiles of the same width in a list', bucket: 'Wrap', why: 'As many as fit.' },
      { text: 'Photo wall, three by three', bucket: 'Grid', why: 'Rows and columns.' },
      { text: 'List and details side by side instead of one after the other', bucket: 'Draw again', why: 'Two pages become one.' }
    ]
    },
    {
      id: 'grids-wrap-3',
      title: 'How many widths do you draw?',
      instructions: `<p>Theo's going to build it responsively. What do you hand over?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Three widths, plus a sentence with the rule for what\'s in between', why: 'Pictures for the cases, words for the rule.' },
      { text: 'Only the desktop version', why: 'The phone is where 80% of the passengers are.' },
      { text: 'One frame for each of the 20 most common devices', why: 'Nobody maintains that.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does "wrap" do?', options: ['Puts parts into the next row when the first one is full', 'Wraps a frame around the parts', 'Hides whatever doesn\'t fit on the screen and shows an arrow to reach it'], answer: 0, explain: 'Good for chips and tiles.' },
    { q: 'When do you need a second drawing for another width?', options: ['For every device', 'Never', 'When the order or arrangement changes, not only the size'], answer: 2, explain: 'Menu at the bottom or at the side.' },
    { q: 'Theo asks what happens between 820 and 1440. What\'s the best answer?', options: ['"Just take the average of the two pictures, that has always looked fine so far"', 'A sentence with a rule: "Cards at least 260 wide, as many as fit"', '"Nothing, nobody has such a device"'], answer: 1, explain: 'The rule is the design.' }
  ],
  project:
  {
    id: 'grids-wrap-p',
    title: 'A page in three widths',
    instructions: `<p>Design the most important page of your project for 390, 820 and 1440.</p>`,
    kind: 'decision',
    prompts: [{ label: '390: what stands where?', placeholder: '...', rows: 4 }, { label: '820: what moves next to each other?', placeholder: '...', rows: 4 }, { label: '1440: what\'s the maximum width, what\'s added?', placeholder: '...', rows: 4 }, { label: 'The rule for what\'s in between, in one sentence', placeholder: '...', rows: 4 }, { label: 'What did you check at 320?', placeholder: '...', rows: 4 }],
    checklist: ['The most important thing is at the top left in all three'],
    model: `<p><b>Week.</b></p>
<p><b>390:</b> seven rows below each other. <b>820:</b> two columns: week on the left, the day on the right. <b>1440:</b> the same, 1100 at most, centred. Nothing added.</p>
<p><b>Rule:</b> from 700 on, two columns, left 320 fixed, right fill.</p>
<p><b>320:</b> the names of the bins broke into two lines. OK.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
