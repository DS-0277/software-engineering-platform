window.LESSONS.push({
  id: 'depth',
  title: 'Depth, corners and borders',
  summary: 'Shadow, layers and glass effects.',
  sections: [
    {
      heading: 'Paper on a table',
      html: `
<p>A screen is flat. Still, everybody understands: the dialog lies <b>on top</b>, the page lies <b>behind</b>. We take that from the real world: light from above, shadow below, near things cover far things.</p>
<p>Depth isn't decoration. It says: <b>what's on top, what can I touch, what belongs together?</b></p>
`
    },
    {
      heading: 'Three means of separating things',
      html: `
<ol><li><b>Space</b> (Chapter 13). Always try this first.</li><li><b>A slightly different colour</b> of the area.</li><li><b>A thin line</b> or border.</li><li><b>A shadow</b> only for what really floats: dialogs, menus, whatever's being dragged.</li></ol>
<p>Shadow on every card makes a page restless. Everything floats, so nothing does.</p>
`
    },
    {
      heading: 'A believable shadow',
      html: `
<p>Light comes from above, so the shadow lies <b>below</b> and never at the side or above. It's <b>soft</b>, <b>pale</b> and has a touch of the colour of the ground. A black, hard shadow looks like 1998. And: all the shadows of a page come from the same light.</p>
`
    },
    {
      heading: 'Corners',
      html: `
<p>Round corners look friendlier, square ones more serious. What matters is that there's a <b>rule</b>, for example: small things 6, buttons 10, cards 14, dialogs 20. And if a box lies in another one, the <b>inner corner is smaller</b>: inner = outer minus the space between them. Otherwise the edge looks crooked.</p>
`
    },
    {
      heading: 'Glass',
      html: `
<p>Blurred, see-through surfaces show what's behind them. Apple calls its version "Liquid Glass". It looks elegant, and there's a price: <b>contrast changes with what scrolls behind it.</b> After criticism, Apple made it more readable in iOS 27 and offers settings with less transparency (checked in December 2026). If you use glass: only for bars, never for text to read, and with a solid replacement for people who switch off transparency.</p>
`,
      tip: 'For shadows, too, you need a scale: three levels are enough. "Lies", "floats", "is on top".'
    }
  ],
  exercises: [
    {
      id: 'depth-1',
      title: 'Calm down the edges',
      instructions: `<p>On this page, everything floats and every corner has a radius of its own. Only the dialog may cast a shadow. The corners get a rule.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Ticket"
  a frame pad=14 gap=4 fill=sand radius=2 shadow=3
    a1 text "09:40 to Alder" size=18 weight=700
    a2 text "Pier 2" color=soft
  b frame pad=14 gap=4 fill=sand radius=22 shadow=3
    b1 text "11:30 to Rowan" size=18 weight=700
    b2 text "Pier 2" color=soft
  d frame pad=18 gap=12 fill=card radius=6 shadow=0 border=edge
    d1 text "Cancel this ticket?" size=20 weight=700
    d2 button "Yes, cancel and refund $12" kind=main w=fill radius=20
    d3 button "Keep the ticket" kind=second w=fill radius=0`,
      can: { a: ['shadow', 'radius'], b: ['shadow', 'radius'], d: ['shadow', 'radius'], d2: ['radius'], d3: ['radius'] }, check: true,
      goals: [
      { t: 'The two cards lie flat, without a shadow', f: function (s, h) { return (!(+h.p('a', 'shadow') || 0) && !(+h.p('b', 'shadow') || 0)); } },
      { t: 'The dialog floats: the largest shadow', f: function (s, h) { return ((+h.p('d', 'shadow') || 0) >= 2); } },
      { t: 'Both cards have the same corners', f: function (s, h) { return ((+h.p('a', 'radius') || 0) === (+h.p('b', 'radius') || 0) && (+h.p('a', 'radius') || 0) > 0); } },
      { t: 'The dialog is rounder than the buttons inside it, and the buttons are alike', f: function (s, h) { return ((+h.p('d2', 'radius') || 0) === (+h.p('d3', 'radius') || 0) && (+h.p('d2', 'radius') || 0) > 0 && (+h.p('d', 'radius') || 0) > (+h.p('d2', 'radius') || 0)); } }
    ],
      hint: 'For example: cards 12, dialog 20, buttons 10.',
      solution: `a shadow=0 radius=12
b shadow=0 radius=12
d shadow=3 radius=20
d2 radius=10
d3 radius=10`
    },
    {
      id: 'depth-2',
      title: 'Where does the shadow go?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'On the heading', why: 'Text with a shadow is usually only blurry.' },
      { text: 'On every card, so that it looks modern', why: 'Then nothing stands out.' },
      { text: 'On the menu that lies over the page', why: 'It really floats.' }
    ],
      answer: 2
    },
    {
      id: 'depth-3',
      title: 'Which means of separating?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Space', 'Shadow', 'Line'],
      items: [
      { text: 'Three sailings in a simple list', bucket: 'Space', why: 'Usually enough.' },
      { text: 'A menu that opens above the page', bucket: 'Shadow', why: 'Lies on top.' },
      { text: 'A long table with 40 rows', bucket: 'Line', why: 'Helps the eye to stay in the row.' },
      { text: 'Heading and the paragraph below', bucket: 'Space', why: 'Closeness says it all.' },
      { text: 'A card you\'re dragging with your finger', bucket: 'Shadow', why: 'It has been lifted up.' }
    ]
    }
  ],
  quiz: [
    { q: 'What should be tried first to separate two things?', options: ['Space', 'A shadow', 'A border with a shadow and a background colour of its own'], answer: 0, explain: 'It\'s the quietest means.' },
    { q: 'Where does a believable shadow lie?', options: ['On all sides equally', 'On the right, since most people are right-handed', 'Below, soft and pale'], answer: 2, explain: 'Light comes from above.' },
    { q: 'What\'s the risk with glass effects?', options: ['They only work on expensive phones', 'The contrast depends on what\'s scrolling behind them', 'The people who use the app can see through to the code of the page'], answer: 1, explain: 'So never for text that has to be read.' }
  ],
  project:
  {
    id: 'depth-p',
    title: 'Layers of an app',
    instructions: `<p>Take a screen from an app apart into layers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Draw the layers from the bottom to the top', placeholder: '...', rows: 4 }, { label: 'How are they separated: space, colour, line, shadow?', placeholder: '...', rows: 4 }, { label: 'Which corners does it have? Is there a rule?', placeholder: '...', rows: 4 }, { label: 'Is there glass? Is it readable everywhere?', placeholder: '...', rows: 4 }, { label: 'What would you make calmer?', placeholder: '...', rows: 4 }],
    checklist: ['I counted all shadows'],
    model: `<p><b>Music app.</b> Page, list, bar with the current song (glass), tab bar (glass), menu.</p>
<p><b>Separated:</b> list by space only. Bars by blur. Menu with shadow.</p>
<p><b>Corners:</b> covers 6, bar 12, menu 14. Yes, a rule.</p>
<p><b>Glass:</b> over a white cover, the song title is hard to read.</p>
<p><b>Calmer:</b> a solid bar. And only one of the two bars would be enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
