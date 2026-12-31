window.LESSONS.push({
  id: 'dark-mode',
  title: 'Dark mode',
  summary: 'More than swapping black and white.',
  sections: [
    {
      heading: 'The 05:50 ferry',
      html: `
<p>In winter, Leila sits in the dark cabin at ten to six and takes out the phone. A white screen hits the eyes like a headlight. For that there's <b>dark mode</b>: light text on a dark ground.</p>
<p>Some people always use it, because they find it more pleasant. Some never, because light letters on dark swim for them (with astigmatism, for example). So: <b>the person decides</b>, and the design works in both.</p>
`
    },
    {
      heading: 'What doesn\'t work: turning it round',
      html: `
<p>Invert all the colours, and you get blue faces, shadows that glow, and red that turns into turquoise. Dark mode is a <b>second set of colours</b>, with rules of its own:</p>
<ol><li><b>Not pure black.</b> #1F1A16 rather than #000000. Pure black against bright text flickers.</li><li><b>Not pure white either.</b> Text in a soft cream.</li><li><b>What's closer to you is lighter.</b> In light mode, a shadow lifts a card. In the dark, you don't see shadows. So the card is a little lighter than the ground.</li><li><b>Take strength out of colours and make them lighter.</b> The dark teal of the button would sink. A lighter, calmer teal shines.</li><li><b>Check the contrast again.</b> Every pair, in both modes.</li></ol>
`
    },
    {
      heading: 'Colour names pay off',
      html: `
<p>If you've used <code>ground</code>, <code>card</code>, <code>ink</code> and <code>action</code> everywhere, dark mode is a <b>second column</b> in a table. If "#17695F" stands in 300 places, it's three weeks of work. Now you know why Chapter 28 is about names for colours.</p>
<p>On the web, the browser says what the person has set: <code>prefers-color-scheme: dark</code>. A switch of your own in the app is a good addition: "Light, dark, as on the device".</p>
`
    },
    {
      heading: 'Pictures and other surprises',
      html: `
<ul><li>Logos with a white box around them. (You need a transparent one.)</li><li>Photos: dim them a little.</li><li>Maps and charts: a version of their own.</li><li>The <b>ticket code</b>: it stays dark on light, otherwise some scanners at the ramp can't read it.</li></ul>
`,
      tip: 'Check dark mode in the dark. By daylight in the office, everything looks different.'
    }
  ],
  exercises: [
    {
      id: 'dark-mode-1',
      title: 'Give dark mode its values',
      instructions: `<p>The screen uses variables. In light mode all is well. In dark mode, the values are simply the wrong way round. Set the values for <code>dark</code> so that everything's readable.</p>`,
      kind: 'frame',
      design: `var ground #f6ecd8 dark:#000000
var card #e8d9ba dark:#000000
var ink #2e241b dark:#4a4038
var soft #6a5642 dark:#3a3028
var action #17695f dark:#17695f
s frame w=340 pad=16 gap=14 fill=$ground title="Ticket"
  t text "Your ferry to Alder" size=20 weight=700 color=$ink
  c frame pad=16 gap=4 fill=$card radius=12
    time text "06:10" size=44 weight=700 color=$ink
    p text "Pier 2, arrives 06:45" color=$soft
  l text "Show other sailings" color=$action weight=600`,
      modes: ['base', 'dark'], vars: ['ground', 'card', 'ink', 'soft', 'action'], can: {}, check: ['contrast'],
      goals: [
      { t: 'In the dark, the ground is very dark but not pure black', f: function (s, h) { return ((function () { var c = SCREEN.rgb(h.v('ground', 'dark')); return c && SCREEN.lum(c) < .03 && h.v('ground', 'dark').toLowerCase() !== '#000000' && c[0] + c[1] + c[2] > 24; })()); } },
      { t: 'The card is a little lighter than the ground', f: function (s, h) { return (SCREEN.lum(SCREEN.rgb(h.v('card', 'dark'))) > SCREEN.lum(SCREEN.rgb(h.v('ground', 'dark'))) * 1.3); } },
      { t: 'All texts have at least 4.5 in the dark, the time 7', f: function (s, h) { return (['t', 'p', 'l'].every(function (k) { return h.in('dark').con(k) >= 4.5; }) && h.in('dark').con('time') >= 7); } },
      { t: 'In light mode, everything\'s still readable', f: function (s, h) { return (['t', 'p', 'l', 'time'].every(function (k) { return h.con(k) >= 4.5; })); }, keep: true }
    ],
      hint: 'For example: ground #1f1a16, card #33291f, ink #f3e7cf, soft #c9b697, action #7cc7b8. Switch the mode to dark first.',
      solution: `var ground #1f1a16 dark
var card #33291f dark
var ink #f3e7cf dark
var soft #c9b697 dark
var action #7cc7b8 dark`
    },
    {
      id: 'dark-mode-2',
      title: '"Dark mode saves electricity, so let\'s make everything dark!"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Right, dark for everybody', why: 'Some read light letters on dark badly.' },
      { text: 'It only saves on certain displays, and the person decides', why: 'On OLED displays, dark pixels use less. That isn\'t a reason to force it on anybody.' },
      { text: 'Dark mode is only a fashion', why: 'At 5:50 in the cabin, it isn\'t.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How do you show in the dark that a card lies on top?', options: ['With a darker shadow', 'It\'s a little lighter than the ground', 'With a bright white line around it, so that nobody overlooks it'], answer: 1, explain: 'Shadows can\'t be seen in the dark.' },
    { q: 'Why not simply invert all the colours?', options: ['Pictures, shadows and meanings go wrong', 'Because it uses too much electricity', 'Because only a few graphics programs are able to do so reliably'], answer: 0, explain: 'Red would become turquoise.' },
    { q: 'What makes dark mode easy to build?', options: ['A dark start page', 'Asking everybody on their first visit which mode they prefer', 'Colours with names by job'], answer: 2, explain: 'Then it\'s a second column of values.' }
  ],
  project:
  {
    id: 'dark-mode-p',
    title: 'A second column',
    instructions: `<p>Make a dark version of your palette from Lesson 15.3.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your names with light and dark values', placeholder: '...', rows: 4 }, { label: 'What had to be different from simply turned round?', placeholder: '...', rows: 4 }, { label: 'The contrast of the three most important pairs in the dark', placeholder: '...', rows: 4 }, { label: 'A picture or logo that needs a version of its own', placeholder: '...', rows: 4 }],
    checklist: ['No pure black, no pure white', 'I looked at it in a dark room'],
    model: `<p><b>surface</b> #F4F3EC / #1C1C16. <b>card</b> #E3E2D5 / #2C2B22. <b>text</b> #26251D / #EDEBDD. <b>done</b> #4D6B2B / #B4CC78. <b>today</b> #A84A12 / #F0A36F.</p>
<p><b>Different:</b> "today" had to be lighter and paler, or it burned.</p>
<p><b>Contrast:</b> text 14, done 9.6, today 7.8.</p>
<p><b>Of its own:</b> the drawing of the bin has a dark outline. It vanished. Now it has a light one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
