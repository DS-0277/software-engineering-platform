window.LESSONS.push({
  id: 'spacing-scale',
  title: 'A spacing scale',
  summary: 'A few steps instead of any number.',
  sections: [
    {
      heading: '13, 15, 17',
      html: `
<p>Look into the app of Lantern Ferries: spaces of 13, 15, 17, 11 and 22 pixels. Somebody pushed things about each time until it looked right. Every single place is nearly right. All together, it looks restless.</p>
<p>A <b>spacing scale</b> is a short list of permitted spaces:</p>
<p>> <b>4, 8, 12, 16, 24, 32, 48, 64</b></p>
<p>No other values. That sounds like a restriction and is a relief: you no longer ask "14 or 15?", but only "12 or 16?", and you can see that difference.</p>
`
    },
    {
      heading: 'Why steps of 4?',
      html: `
<ul><li>Most screens and design tools can divide by 4 and 8 without remainders, also at higher densities.</li><li>The steps get <b>larger towards the top</b>: between 4 and 8, you see the difference. Between 60 and 64, you don't. So it goes on with 48, 64, 96.</li><li>Everybody in the team uses the same ones. Later they get names (<code>space-2</code>, <code>space-3</code>): those are <b>design tokens</b>, Chapter 28.</li></ul>
`
    },
    {
      heading: 'The design checker',
      html: `
<p>On the design board, there's a <b>checker</b>. It measures what the eye overlooks: spaces that aren't on the scale, too little contrast, buttons that are too small for a thumb, things that stick out. Real tools have such checks too (in Figma as plugins).</p>
<p>It's an assistant, not a judge. A screen without a single remark can still be boring or wrong.</p>
`
    },
    {
      heading: 'When may you break it?',
      html: `
<ul><li><b>Optical alignment:</b> 1 or 2 pixels to please the eye.</li><li><b>Lines</b> and borders: 1 or 2 pixels are fine.</li><li><b>Given sizes:</b> the area of the phone's edge, the size of a photo.</li></ul>
<p>If you break it three times in the same place, a step is missing. Then change the scale and not the individual case.</p>
`,
      tip: 'Tidy up an old design this way: write down all the spaces you find, sorted by frequency. Usually, eight of 30 values are enough.'
    }
  ],
  exercises: [
    {
      id: 'spacing-scale-1',
      title: 'Bring it onto the scale',
      instructions: `<p>The checker finds five spaces that aren't on the scale. Use only 4, 8, 12, 16, 24 or 32, and don't change the order: within less than between.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=17 gap=22 title="Sailings"
  t text "Next sailings" size=22 weight=700
  a frame pad=13 gap=3 fill=sand radius=8
    a1 text "09:40 Alder" weight=700
    a2 text "Heron, 52 places"
  b frame pad=13 gap=3 fill=sand radius=8
    b1 text "10:15 Tern" weight=700
    b2 text "Puffin, 9 places"`,
      can: { s: ['pad', 'gap'], a: ['pad', 'gap'], b: ['pad', 'gap'] }, check: ['space'],
      goals: [
      { t: 'The checker finds no more odd spaces', f: function (s, h) { return (!h.issues('space').length); } },
      { t: 'Both cards are built alike', f: function (s, h) { return (h.p('a', 'pad') === h.p('b', 'pad') && h.p('a', 'gap') === h.p('b', 'gap') && +h.p('a', 'gap') % 4 === 0); } },
      { t: 'There\'s less space within a card than between the cards', f: function (s, h) { return (+h.p('a', 'gap') < +h.p('s', 'gap') && +h.p('s', 'gap') % 4 === 0); } }
    ],
      hint: 'Each to the nearest step: 17 to 16, 22 to 24, 13 to 12, 3 to 4.',
      solution: `s pad=16 gap=24
a pad=12 gap=4
b pad=12 gap=4`
    },
    {
      id: 'spacing-scale-2',
      title: '14 would look best',
      instructions: `<p>Between 12 and 16, you'd like 14. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take 14', why: 'And next time 13, because it\'s next to 14.' },
      { text: 'Take 12 or 16 and look at it tomorrow', why: 'Nobody except you will miss the 14.' },
      { text: 'Add 14 to the scale', why: 'Then 10, 18 and 22 will soon follow.' }
    ],
      answer: 1
    },
    {
      id: 'spacing-scale-3',
      title: 'Scale or exception?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['On the scale', 'Exception allowed'],
      items: [
      { text: 'The space between two cards', bucket: 'On the scale', why: '16 or 24.' },
      { text: 'The play triangle sits 2 pixels further to the right', bucket: 'Exception allowed', why: 'Optical alignment.' },
      { text: 'The inner space of a button', bucket: 'On the scale', why: '12 and 24.' },
      { text: 'A dividing line is 1 pixel thick', bucket: 'Exception allowed', why: 'Lines are lines.' },
      { text: 'From the label to the field', bucket: 'On the scale', why: '4 or 8.' },
      { text: 'The strip at the bottom that the phone keeps free', bucket: 'Exception allowed', why: 'It\'s given.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a spacing scale good for?', options: ['It makes every design automatically beautiful', 'Fewer decisions and a calm picture', 'It saves storage space, since fewer different numbers have to be loaded'], answer: 1, explain: '"12 or 16?" instead of "13, 14 or 15?".' },
    { q: 'Why do the steps get larger towards the top?', options: ['With large spaces, you only see large differences', 'So that the numbers are easier to remember', 'Because large screens can display only certain distances precisely'], answer: 0, explain: '60 or 64? Nobody can see that.' },
    { q: 'The checker finds nothing. Is the design good?', options: ['Yes, that\'s what it\'s for', 'Yes, as long as a second person has checked it too', 'Not necessarily, it only measures'], answer: 2, explain: 'Whether it helps Leila, only Leila can show.' }
  ],
  project:
  {
    id: 'spacing-scale-p',
    title: 'Your own scale',
    instructions: `<p>Measure the spaces in a design of yours or in a screenshot.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which values did you find, and how often?', placeholder: '...', rows: 4 }, { label: 'Your scale, with at most eight steps', placeholder: '...', rows: 4 }, { label: 'What is each step for?', placeholder: '...', rows: 4 }, { label: 'Where did you have to break it, and why?', placeholder: '...', rows: 4 }],
    checklist: ['Every step can be told apart from the next one with the naked eye'],
    model: `<p><b>The sheet for the bins,</b> in millimetres: 3, 4, 5, 6, 7, 11, 13, 20. Eight different values on a single sheet!</p>
<p><b>Scale:</b> 4, 8, 16, 32.</p>
<p><b>For:</b> 4 within a line. 8 between the names. 16 between the weeks. 32 to the edge.</p>
<p><b>Broken:</b> the hole for the nail is 11 from the edge. That's where the nail is.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
