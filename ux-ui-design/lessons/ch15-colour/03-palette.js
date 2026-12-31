window.LESSONS.push({
  id: 'palette',
  title: 'Building a palette',
  summary: 'Neutrals first, then one or two accents.',
  sections: [
    {
      heading: '90% isn\'t colourful',
      html: `
<p>Look at a good app and count the pixels: most of them are background, text and lines. <b>Neutral colours.</b> Colour makes up perhaps a tenth. That's precisely why it works.</p>
<p>So you begin with the greys. "Grey" may be warm, though: with a touch of yellow, it becomes sand, like here. Neutral colours with a hint of the brand look more alive than pure grey.</p>
`
    },
    {
      heading: 'The parts of a palette',
      html: `
<ol><li><b>Neutrals:</b> 8 to 10 steps from almost white to almost black. For backgrounds, lines, text.</li><li><b>One main colour</b> in about 9 steps. Lantern Ferries: teal.</li><li><b>Perhaps one accent.</b> Persimmon, for what's to stand out. Sparingly.</li><li><b>Colours with a meaning:</b> red, yellow, green, blue for error, warning, success, information (next lesson).</li></ol>
<p>A <b>colour scale</b> has steps with numbers, often 50 to 900. The light ones become backgrounds, the middle ones borders and icons, the dark ones text and buttons.</p>
`
    },
    {
      heading: 'Distribute them wisely',
      html: `
<p>A rule of thumb from interior design: <b>60, 30, 10</b>. 60% main area (sand), 30% second colour (cards), 10% accent. In apps, the accent is even rarer.</p>
<p><b>An accent only works if it's rare.</b> If the logo, heading, icons, links and buttons are all persimmon, none of them says "here!" any more.</p>
`
    },
    {
      heading: 'Names that tell',
      html: `
<p>Call colours not only "teal-600" but by their <b>job</b>: <code>action</code>, <code>text</code>, <code>text-soft</code>, <code>surface</code>, <code>line</code>. If the brand turns blue tomorrow, <code>action</code> still fits. "teal" would then be blue. That's a central idea of design systems (Chapter 28).</p>
`,
      tip: 'Print your screen in black and white, or switch the phone to grey tones. If the order is still right, the colours are helping. If not, they were doing a job for size and space.'
    }
  ],
  exercises: [
    {
      id: 'palette-1',
      title: 'Calm down',
      instructions: `<p>Everything glows here. Use one accent colour and let it do <b>one</b> thing: the button. Give everything else neutral colours.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 fill=butter title="Too much"
  t text "Next sailings" size=24 weight=700 color=rose
  a frame pad=14 gap=4 fill=sky radius=10
    a1 text "09:40 to Alder" size=18 weight=700 color=plum
    a2 text "Pier 2, 52 places" color=moss
  c frame pad=14 gap=4 fill=peach radius=10
    c1 text "10:15 to Tern" size=18 weight=700 color=lake
    c2 text "Pier 1, 9 places" color=red
  b button "Buy ticket" kind=main w=fill`,
      can: { s: ['fill'], t: ['color'], a: ['fill'], a1: ['color'], a2: ['color'], c: ['fill'], c1: ['color'], c2: ['color'], b: ['fill'] }, check: ['contrast'],
      goals: [
      { t: 'Neutral surfaces: page, and both cards alike', f: function (s, h) { return (['paper', 'card', 'sand', 'cream'].indexOf(h.p('s', 'fill') || 'paper') >= 0 && h.p('a', 'fill') === h.p('c', 'fill') && ['paper', 'card', 'sand', 'cream'].indexOf(h.p('a', 'fill')) >= 0); } },
      { t: 'The cards stand out from the page', f: function (s, h) { return (h.p('a', 'fill') !== (h.p('s', 'fill') || 'paper')); }, keep: true },
      { t: 'Texts in neutral colours', f: function (s, h) { return (['t', 'a1', 'a2', 'c1', 'c2'].every(function (k) { return ['ink', 'soft'].indexOf(h.p(k, 'color') || 'ink') >= 0; })); } },
      { t: 'Main lines darker than secondary lines', f: function (s, h) { return (h.con('a1') > h.con('a2') && h.con('c1') > h.con('c2')); } },
      { t: 'Everything\'s readable', f: function (s, h) { return (!h.issues('contrast').filter(function (x) { return x.bad; }).length); }, keep: true }
    ],
      hint: 'Surfaces: paper and sand. Texts: ink and soft. The button may stay teal.',
      solution: `s fill=paper
a fill=sand
c fill=sand
t color=ink
a1 color=ink
c1 color=ink
a2 color=soft
c2 color=soft`
    },
    {
      id: 'palette-2',
      title: 'Priya would like five brand colours',
      instructions: `<p>"More variety!" What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only black and white', why: 'You\'d be giving away recognition and warmth.' },
      { text: 'All five on every page, equally distributed', why: 'Like a children\'s playground.' },
      { text: 'One leads, one accentuates, the other three appear in illustrations and posters', why: 'Variety where it doesn\'t disturb.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What do you begin with when building a palette?', options: ['The accent colour', 'The neutral colours', 'The colour the management likes best, since it\'ll be seen most often'], answer: 1, explain: 'They make up most of the area.' },
    { q: 'An accent colour works best when it\'s ...', options: ['rare', 'on every heading', 'as bright as possible, so that it\'s seen even in passing'], answer: 0, explain: 'Whatever\'s everywhere no longer says "here!".' },
    { q: 'Why call a colour <code>action</code> and not <code>teal</code>?', options: ['It\'s shorter to type', 'Because English colour names are ambiguous in other languages', 'The name stays right if the colour changes'], answer: 2, explain: 'Names by job.' }
  ],
  project:
  {
    id: 'palette-p',
    title: 'Your palette',
    instructions: `<p>Build a palette for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Neutrals: with which hint of colour? Five steps', placeholder: '...', rows: 4 }, { label: 'Main colour in three to five steps, with contrast', placeholder: '...', rows: 4 }, { label: 'An accent: what for, and what not?', placeholder: '...', rows: 4 }, { label: 'Names by job', placeholder: '...', rows: 4 }, { label: 'In black and white: is the order still right?', placeholder: '...', rows: 4 }],
    checklist: ['I decided on the neutral colours first', 'Text and button reach at least 4.5'],
    model: `<p><b>Neutrals:</b> a hint of green, since the bins are green. #F4F3EC, #E3E2D5, #B5B39F, #6B6957, #26251D.</p>
<p><b>Main:</b> moss #EAF0DC, #8FA650, #4D6B2B (5.6 on paper).</p>
<p><b>Accent:</b> persimmon, only for "today". Not for headings.</p>
<p><b>Names:</b> surface, card, line, text-soft, text, done, today.</p>
<p><b>Black and white:</b> yes, only "today" gets lost. So it also gets a thick frame.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
