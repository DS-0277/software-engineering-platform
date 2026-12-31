window.LESSONS.push({
  id: 'mockup',
  title: 'The high-fidelity mockup',
  summary: 'Turning the booking wireframe into a finished-looking screen, and checking it.',
  sections: [
    {
      heading: 'The same screen, one last time',
      html: `
<p>You know "Choose the sailing" as a box in the user flow (Chapter 9), as a sketch, as a wireframe (Chapter 10) and as a clickable prototype (Chapter 12). It's been tested, and people get through. Now it's getting dressed.</p>
<p>A <b>high-fidelity mockup</b> (hi-fi mockup) looks like the finished product: real colours, real type, real icons, real content. It's a <b>picture</b>, though: nothing in it can be clicked. If you link several of them together, it becomes a high-fidelity prototype.</p>
`
    },
    {
      heading: 'When is it worth it?',
      html: `
<p>A mockup costs ten times as much as a wireframe. So only make it <b>once the wireframe has been tested</b>. It's needed for: the client's approval, the handover to developers, tests about trust and clarity, the brand, and for your portfolio.</p>
<p>And make it for a <b>few</b> screens. Three typical ones settle the style. The others are built from the same parts (Chapter 28).</p>
`
    },
    {
      heading: 'Check it before you show it',
      html: `
<p>> <b>The mockup checklist</b> > > 1. Do the <b>squint test</b>: does the main thing jump out? > 2. <b>Contrast</b> of all texts at least 4.5, of icons 3. > 3. All spaces and font sizes <b>from the scale</b>? > 4. <b>Real content</b>, also the long names and the expensive prices? > 5. <b>Touch targets</b> at least 44, better 48? > 6. All <b>states</b>: empty, full, error, chosen, sold out? > 7. On <b>320 and 430</b> pixels width? > 8. In <b>dark mode</b>? > 9. At <b>200% text size</b>?</p>
`,
      tip: 'Put the wireframe beside the mockup when you\'re done. Is something new in it that nobody tested? Out with it, or test it.'
    }
  ],
  exercises: [
    {
      id: 'mockup-1',
      title: 'From wireframe to mockup',
      instructions: `<p>The screen "Who's travelling?" has been tested as a wireframe. Dress it: heading, cards, prices, button. The content stays as it is.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=12 gap=10 title="Who's travelling?"
  t text "Who's travelling?" size=16
  a frame border=edge pad=8 dir=row justify=between align=center
    a1 text "Adults" size=14
    a2 text "2 × $18" size=14
  b frame border=edge pad=8 dir=row justify=between align=center
    b1 text "Children 4 to 15" size=14
    b2 text "1 × $9" size=14
  sum frame dir=row justify=between
    sum1 text "Total" size=14
    sum2 text "$45" size=14
  go button "Continue" w=fill kind=second h=36`,
      can: { s: ['pad', 'gap', 'fill'], t: ['size', 'weight', 'color'], a: ['pad', 'fill', 'radius', 'border'], b: ['pad', 'fill', 'radius', 'border'], a1: ['size', 'weight', 'color'], b1: ['size', 'weight', 'color'], a2: ['size', 'weight', 'color'], b2: ['size', 'weight', 'color'], sum1: ['size', 'weight', 'color'], sum2: ['size', 'weight', 'color'], go: ['kind', 'h', 'fill', 'color', 'text', 'radius'] }, check: true, widths: [320, 430], eyes: true,
      goals: [
      { t: 'Space from the scale: 16 to the edge, 12 to 24 between the parts', f: function (s, h) { return ((+h.p('s', 'pad') || 0) === 16 && [12, 16, 24].indexOf((+h.p('s', 'gap') || 0)) >= 0); } },
      { t: 'The heading is clearly the largest text, at 24 or more, and bold', f: function (s, h) { return ((+h.p('t', 'size') || 0) >= 24 && (+h.p('t', 'weight') || 0) >= 700); } },
      { t: 'Both cards alike: same surface, same corners, same padding of 12 or more', f: function (s, h) { return (h.p('a', 'fill') && h.p('a', 'fill') === h.p('b', 'fill') && (+h.p('a', 'radius') || 0) === (+h.p('b', 'radius') || 0) && (+h.p('a', 'radius') || 0) > 0 && (+h.p('a', 'pad') || 0) === (+h.p('b', 'pad') || 0) && (+h.p('a', 'pad') || 0) >= 12); } },
      { t: 'The normal text is at least 16', f: function (s, h) { return (['a1', 'a2', 'b1', 'b2', 'sum1'].every(function (k) { return (+h.p(k, 'size') || 0) >= 16; })); } },
      { t: 'The total stands out: larger and bolder than the single prices', f: function (s, h) { return ((+h.p('sum2', 'size') || 0) > (+h.p('a2', 'size') || 0) && (+h.p('sum2', 'weight') || 0) >= 700); } },
      { t: 'One main button, at least 44 high', f: function (s, h) { return (h.p('go', 'kind') === 'main' && h.n('go').h >= 44); } },
      { t: 'The design checker finds nothing serious', f: function (s, h) { return (!h.bad.length); }, keep: true }
    ],
      hint: 'Work in the order from the visual: space, type, colour, button. The checker on the board helps you.',
      solution: `s pad=16 gap=16
t size=24 weight=700
a pad=16 fill=sand radius=12
b pad=16 fill=sand radius=12
a1 size=17
b1 size=17
a2 size=17
b2 size=17
sum1 size=17
sum2 size=22 weight=700
go kind=main h=48`
    },
    {
      id: 'mockup-2',
      title: 'The wireframe hasn\'t been tested yet, and Priya\'s asking for "the finished design" by Friday',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Test the wireframe on Wednesday, and show three mockups on Friday', why: 'Priya sees something finished, and the basis is right.' },
      { text: 'Show the wireframe and say nothing else will come', why: 'The wish is legitimate: Priya wants to see what it\'ll look like.' },
      { text: 'Make all 14 mockups', why: 'If the test turns out badly, you throw all of them away.' }
    ],
      answer: 0
    },
    {
      id: 'mockup-3',
      title: 'Wireframe, mockup or prototype?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wireframe', 'Mockup', 'Prototype'],
      items: [
      { text: '"Is everything on the page, and in the right order?"', bucket: 'Wireframe', why: 'Grey boxes are enough.' },
      { text: '"What will it look like in the end?"', bucket: 'Mockup', why: 'A finished-looking picture.' },
      { text: '"Do people get from the island to the ticket?"', bucket: 'Prototype', why: 'Has to be clickable.' },
      { text: '"Which blue, which corner, which spacing should I build?"', bucket: 'Mockup', why: 'With exact values.' },
      { text: '"Shall the price come before or after the time?"', bucket: 'Wireframe', why: 'Quick to rearrange.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between a high-fidelity mockup and a prototype?', options: ['The mockup is grey, the prototype is colourful', 'The mockup is a picture, the prototype can be clicked', 'The mockup is made by developers and the prototype by the design team'], answer: 1, explain: 'A prototype can also be grey.' },
    { q: 'When is the right time for mockups?', options: ['Right at the start, so that everybody can imagine it', 'After the developers have finished the greater part of the programming', 'Once the wireframe has been tested'], answer: 2, explain: 'Otherwise you beautify something that doesn\'t work.' },
    { q: 'In which order do you dress a wireframe?', options: ['Space, type, colour, icons, fine-tuning', 'Colour, icons, type, space', 'Pictures first, since everything else depends on the mood that they create'], answer: 0, explain: 'From the bones to the skin.' }
  ],
  project:
  {
    id: 'mockup-p',
    title: 'Your first mockup',
    instructions: `<p>Dress one of your wireframes from Chapter 10. On paper with colours, in a tool, or on the design board.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which screen, and what did the test of the wireframe show?', placeholder: '...', rows: 4 }, { label: 'Your values: spacing scale, font sizes, colours, corners', placeholder: '...', rows: 4 }, { label: 'What did you change on the way, and why?', placeholder: '...', rows: 4 }, { label: 'The nine points of the checklist: what failed?', placeholder: '...', rows: 4 }, { label: 'Which new thing hadn\'t been tested?', placeholder: '...', rows: 4 }],
    checklist: ['I went layer by layer: space, type, colour, icons, fine-tuning', 'The content is real'],
    model: `<p><b>"Whose turn is it?"</b> In the test, 4 of 5 found the name, 1 looked for the date. So the date is now directly below it.</p>
<p><b>Values:</b> 4, 8, 12, 16, 24, 40. Type 14, 17, 22, 34. Moss, cream, persimmon. Corners 8 and 14.</p>
<p><b>Changed:</b> the name is larger than planned (34), because it has to work from the hallway.</p>
<p><b>Failed:</b> contrast of the date (3.9), and a long name ("Alexandra-Katharina") broke badly.</p>
<p><b>New, not tested:</b> a little broom as decoration. Taken out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
