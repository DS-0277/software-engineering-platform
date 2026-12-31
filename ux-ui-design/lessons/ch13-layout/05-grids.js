window.LESSONS.push({
  id: 'grids',
  title: 'Grids',
  summary: 'Columns, gutters, and when to break them.',
  sections: [
    {
      heading: 'Lines under the furniture',
      html: `
<p>A <b>grid</b> divides the area into columns. It's invisible in the end product, like the beams in a floor. What stands on it is lined up.</p>
<p>Three words:</p>
<ul><li><b>Columns:</b> the strips in which content stands. Often 4 on a phone, 8 on a tablet, 12 on a desktop.</li><li><b>Gutters:</b> the spaces between them (16 to 32).</li><li><b>Margins:</b> the space to the edge.</li></ul>
<p>Why 12? Because 12 can be divided by 2, 3, 4 and 6. Two halves, three thirds, four quarters: all of it stands on the same lines.</p>
`
    },
    {
      heading: 'The grid serves you',
      html: `
<ul><li><b>Content fills columns, not the gutters.</b> A card is 4 columns wide and not "4 and a bit".</li><li><b>Not everything has to be equally wide.</b> 8 + 4 is more exciting than 6 + 6 and says what's more important.</li><li><b>Breaking it on purpose</b> is allowed: a photo that runs right to the edge, a quotation that sticks out. <i>Once</i>, and clearly. A small deviation looks like a mistake, a large one like an intention.</li><li>On the phone, you often don't need any columns at all: one column with good margins is a grid too.</li></ul>
`
    },
    {
      heading: 'How do I begin?',
      html: `
<ol><li>Write down the content in order (Chapter 10).</li><li>Decide on the largest division: one column, or main and side?</li><li>Then the grid: margins, columns, gutters from your spacing scale.</li><li>Place the content. If something doesn't fit, ask first whether it's needed.</li></ol>
`,
      tip: 'In Figma, you switch a layout grid on and off with a shortcut. Work with it switched on and judge with it switched off.'
    }
  ],
  exercises: [
    {
      id: 'grids-1',
      title: 'Put it on the grid',
      instructions: `<p>The screen is 640 wide and has a margin of 24. Give the row a division in which the timetable has twice the room of the sidebar, with a gutter of 16. Then add up: 640 − 2 × 24 − 16 = 576.</p>`,
      kind: 'frame',
      design: `s frame w=640 pad=24 gap=16 title="Start page on a tablet"
  t text "Lantern Ferries" size=24 weight=700
  row frame dir=row gap=7 align=start
    main frame w=300 pad=16 gap=8 fill=sand radius=8
      m1 text "Timetable" size=18 weight=700
      m2 text "09:40 Alder, pier 2"
      m3 text "10:15 Tern, pier 1"
    side frame w=251 pad=16 gap=8 fill=mint radius=8
      s1 text "Sailing today?" size=18 weight=700
      s2 text "Everything's sailing"`,
      can: { row: ['gap'], main: ['w'], side: ['w'] },
      goals: [
      { t: 'The gutter comes from the scale: 16', f: function (s, h) { return (+h.p('row', 'gap') === 16); } },
      { t: 'The timetable has twice the room of the sidebar', f: function (s, h) { return (Math.abs(h.n('main').w - 2 * h.n('side').w) <= 2); } },
      { t: 'The row ends exactly at the right margin', f: function (s, h) { return (Math.abs(h.right('side') - 616) <= 1); } }
    ],
      hint: '576 divided by 3 is 192. So the sidebar\'s 192, and the main part 384.',
      solution: `row gap=16
main w=384
side w=192`
    },
    {
      id: 'grids-2',
      title: 'A photo right to the edge',
      instructions: `<p>The large photo of the ferry runs over the margins to both edges of the screen. A mistake?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only if it sticks out by a few pixels', why: 'That\'s precisely what looks like a mistake.' },
      { text: 'Yes, everything has to stay inside the margins', why: 'Then every page looks like a form.' },
      { text: 'No, if it\'s clearly intended and nothing else does it', why: 'One large deviation is a statement.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why do many grids have twelve columns?', options: ['Because a year has twelve months', 'Twelve can be divided by 2, 3, 4 and 6', 'Because most screens are exactly twelve units wide by nature'], answer: 1, explain: 'Halves, thirds and quarters stand on the same lines.' },
    { q: 'What\'s a gutter?', options: ['The space to the edge of the screen', 'A column in which nothing\'s written', 'The space between two columns'], answer: 2, explain: 'The space to the edge is called the margin.' },
    { q: 'How do you break a grid well?', options: ['Once, and clearly', 'A little, everywhere', 'As inconspicuously as possible, so that nobody gets annoyed by it'], answer: 0, explain: 'A small deviation looks like a mistake.' }
  ],
  project:
  {
    id: 'grids-p',
    title: 'Uncover a grid',
    instructions: `<p>Take a screenshot of a website on a wide screen and look for its columns.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which website? How many columns, which gutters?', placeholder: '...', rows: 4 }, { label: 'Which divisions did you find (6+6, 8+4 ...)?', placeholder: '...', rows: 4 }, { label: 'Where was the grid broken? On purpose?', placeholder: '...', rows: 4 }, { label: 'What happens on the phone?', placeholder: '...', rows: 4 }],
    checklist: ['I drew in the columns'],
    model: `<p><b>A daily newspaper,</b> 12 columns, gutter 24.</p>
<p><b>Divisions:</b> 8+4 at the top (main story, latest news), below that 3+3+3+3, then 6+6.</p>
<p><b>Broken:</b> the photo at the weekend runs across the whole width. On purpose, once a week. And an advertisement that's 9 pixels too wide. Surely not on purpose.</p>
<p><b>On the phone:</b> one column. The "latest" come after the first story, not at the very end.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
