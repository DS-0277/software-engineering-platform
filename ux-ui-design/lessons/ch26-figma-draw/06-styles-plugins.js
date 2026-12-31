window.LESSONS.push({
  id: 'styles-plugins',
  title: 'Styles, pictures and plugins',
  summary: 'Reusing text and colour, and choosing add-ons.',
  sections: [
    {
      heading: '34 shades of teal',
      html: `
<p>Mai has a look at how many colours there are in the old file: 34 kinds of teal. None of them on purpose. Somebody picked up a colour with the pipette, somebody else typed it in, a third person copied it from a screenshot. <b>Styles</b> put an end to that: a colour, a type size, a shadow gets a <b>name</b>, and from then on you choose the name.</p>
`
    },
    {
      heading: 'Three kinds of styles',
      html: `
<ul><li><b>Text styles:</b> font, size, weight, line height in one. "Title L", "Body", "Small". (Chapter 14.)</li><li><b>Colour styles:</b> today, people usually use <b>variables</b> for that (next chapter), because they can have modes for light and dark. Styles are still good for gradients.</li><li><b>Effect styles:</b> shadows and blur. "Card", "Dialog".</li></ul>
<p>Name them <b>by their task and not by their look:</b> "Text, quiet" and not "Grey 3".</p>
`
    },
    {
      heading: 'Pictures and icons',
      html: `
<ul><li><b>Photos</b> go into a frame as a fill with "Fill" (cuts off the edges) or "Fit" (shows everything). Then only the picture gets swapped, and the shape stays.</li><li><b>Icons</b> as SVG, all in a frame of the same size, 24 by 24, as components. Colour from a variable.</li><li><b>Never put in a 12 MB photo.</b> The file becomes slow for everybody.</li><li><b>Real pictures from the start,</b> or an honest grey area. And note where they came from and what the licence is (Chapter 16).</li></ul>
`
    },
    {
      heading: 'Plugins',
      html: `
<p>Plugins are small add-ons from others: fill in texts, check contrast, sort layers, import icons. Useful, but not without risk:</p>
<ol><li><b>Does the plugin read the whole file?</b> For a confidential project, ask the IT department first.</li><li><b>When was it last updated,</b> and how many people use it?</li><li><b>Can Figma do it by now itself?</b> Often it can.</li></ol>
<p>Kinds that are worthwhile for beginners: a <b>contrast checker</b>, an <b>icon collection</b>, <b>realistic text and data</b> for tables, and one that finds <b>colours without a name</b>.</p>
`,
      tip: 'Tidy up for ten minutes every Friday. A messy file never gets tidied "when there\'s time".'
    }
  ],
  exercises: [
    {
      id: 'styles-plugins-1',
      title: 'Tidy up the messy file',
      instructions: `<p>Three teals, four sizes of letters, two kinds of corners. Bring it down to one variable for the colour, at most three sizes, and one corner.</p>`,
      kind: 'frame',
      design: `var accent #17695f
s frame w=340 pad=16 gap=14 title="Ticket"
  t text "Your ticket" size=23 weight=700 color=ink
  a frame fill=sand pad=16 radius=7 gap=6 w=fill
    a1 text "Alder" size=19 weight=700 color=#1b7468
    a2 text "09:40, pier 2" size=15
  b frame fill=sand pad=16 radius=13 gap=6 w=fill
    b1 text "2 adults" size=17 weight=700
    b2 text "Paid by card" size=15
  x button "Show code" w=fill fill=#0f5a50
  y text "Change ticket" size=18 color=#1d8073`,
      can: { t: ['size'], a: ['radius'], b: ['radius'], a1: ['size', 'color'], a2: ['size'], b1: ['size'], b2: ['size'], x: ['fill'], y: ['size', 'color'] }, vars: ['accent'], check: ['contrast'],
      goals: [
      { t: 'All three teals use the variable <code>accent</code>', f: function (s, h) { return (['a1', 'y'].every(function (k) { return String(h.p(k, 'color')).toLowerCase() === String(h.v('accent')).toLowerCase(); }) && String(h.p('x', 'fill')).toLowerCase() === String(h.v('accent')).toLowerCase()); } },
      { t: 'At most three sizes of letters', f: function (s, h) { return (['t', 'a1', 'a2', 'b1', 'b2', 'y'].map(function (k) { return +h.p(k, 'size'); }).filter(function (v, i, L) { return L.indexOf(v) === i; }).length <= 3); } },
      { t: 'The same kind of thing is the same size: a1 like b1, a2 like b2', f: function (s, h) { return (+h.p('a1', 'size') === +h.p('b1', 'size') && +h.p('a2', 'size') === +h.p('b2', 'size')); } },
      { t: 'Both cards have the same corners', f: function (s, h) { return (+h.p('a', 'radius') === +h.p('b', 'radius')); } }
    ],
      hint: 'Colours: <code>$accent</code>. Sizes for example 24, 18, 16. Corners: 12 for both.',
      solution: `a1 color=$accent
y color=$accent
x fill=$accent
t size=24
a1 size=18
b1 size=18
a2 size=16
b2 size=16
y size=16
a radius=12
b radius=12`
    },
    {
      id: 'styles-plugins-2',
      title: 'A good name or a bad one?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Good', 'Bad'],
      items: [
      { text: '"Text, quiet"', bucket: 'Good', why: 'Says what for.' },
      { text: '"Grey 3"', bucket: 'Bad', why: 'And in dark mode?' },
      { text: '"Title, page"', bucket: 'Good', why: 'The task.' },
      { text: '"Style 14 new (final)"', bucket: 'Bad', why: 'Is there a 15?' },
      { text: '"Shadow, dialog"', bucket: 'Good', why: 'You know when to use it.' },
      { text: '"Noor\'s green"', bucket: 'Bad', why: 'Noor will be on holiday one day.' }
    ]
    },
    {
      id: 'styles-plugins-3',
      title: 'A plugin promises: "Tidies your file by itself"',
      instructions: `<p>It has 40 users and wants access to all the files. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Install it, time is money', why: 'And customers\' data goes who knows where.' },
      { text: 'Look for one that\'s well known, ask IT, and try it on a copy first', why: 'Three steps, five minutes.' },
      { text: 'Never use plugins', why: 'A contrast checker is worth its weight in gold.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How do you name a style?', options: ['By its look: "Dark teal"', 'By its task: "Button, main"', 'By the person who made it, so that everybody knows whom to ask if anything\'s unclear'], answer: 1, explain: 'The look changes, the task stays.' },
    { q: 'What do you check before installing a plugin?', options: ['What it may read, who\'s behind it, and whether Figma can do it itself', 'Only the colour of its icon', 'Whether it has as many functions as possible, because then you\'ll need only one of them'], answer: 0, explain: 'Especially with confidential files.' },
    { q: 'A photo in a frame is set to "Fill". What happens with other proportions?', options: ['It gets distorted', 'It disappears', 'The edges are cut off, the frame is full'], answer: 2, explain: '"Fit" would show everything, with empty strips.' }
  ],
  project:
  {
    id: 'styles-plugins-p',
    title: 'Tidy up',
    instructions: `<p>Count and tidy your own design, or a page of an app.</p>`,
    kind: 'decision',
    prompts: [{ label: 'How many colours, sizes, corners, shadows are there?', placeholder: '...', rows: 4 }, { label: 'How many should it be?', placeholder: '...', rows: 4 }, { label: 'Your names for them', placeholder: '...', rows: 4 }, { label: 'Which plugins would help you? What did you check about them?', placeholder: '...', rows: 4 }, { label: 'How do you make sure that it stays tidy?', placeholder: '...', rows: 4 }],
    checklist: ['Every name says what for, and not what it looks like'],
    model: `<p><b>Bins app:</b> 11 colours, 7 sizes, 4 corners.</p>
<p><b>Goal:</b> 6, 3, 1.</p>
<p><b>Names:</b> "Surface", "Text", "Text, quiet", "Accent", "Paper bin", "Glass bin".</p>
<p><b>Plugin:</b> a contrast checker, 300,000 users, updated in November, reads only what's selected.</p>
<p><b>It stays that way:</b> Friday, 10 minutes, together with Alex.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
