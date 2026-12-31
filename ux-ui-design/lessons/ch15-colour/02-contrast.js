window.LESSONS.push({
  id: 'contrast',
  title: 'Contrast you can measure',
  summary: 'Text, icons, and text on photos.',
  sections: [
    {
      heading: 'A number instead of an argument',
      html: `
<p>"I can read that well," says Priya, sitting in a dim office in front of a good monitor. Henrik stands at the pier at noon. Who's right?</p>
<p>You don't have to argue. <b>Contrast</b> is a ratio that can be calculated: 1 to 1 is invisible (white on white), 21 to 1 is black on white. The accessibility guidelines (WCAG 2.2, level AA) demand:</p>
<div class="tbl"><table><tr><th>What</th><th>At least</th></tr><tr><td>Normal text</td><td><b>4.5 : 1</b></td></tr><tr><td>Large text (from 24 pixels, or 18.5 in bold)</td><td><b>3 : 1</b></td></tr><tr><td>Icons, borders of fields, everything you need to operate it</td><td><b>3 : 1</b></td></tr><tr><td>Decoration, logos, switched-off buttons</td><td>no requirement</td></tr></table></div>
<p>For <b>AAA</b>, the stricter level, it's 7 : 1 for normal text. A good goal for the departure time.</p>
`
    },
    {
      heading: 'What the number can\'t do',
      html: `
<p>The formula is a rule for a minimum, not a guarantee of comfort. Thin letters at 4.5 are harder to read than bold ones. In dark mode, the formula judges some pairs too kindly. A newer method called APCA works better there, but it isn't part of any valid guideline yet. So: <b>the number for the minimum, the eye and the pier for the rest.</b></p>
`
    },
    {
      heading: 'Text on photos',
      html: `
<p>The sky is light, the sea dark, and the sentence runs across both. There's no single contrast there. Several solutions:</p>
<ol><li><b>Don't put text on it.</b> Below the picture. Always works.</li><li><b>A plate behind it:</b> a solid area for the text.</li><li><b>A gradient:</b> the picture gets dark towards the bottom, and the text stands there.</li><li><b>Choose a picture</b> with a calm area. But what if Bea swaps it tomorrow?</li></ol>
`,
      tip: 'Check contrast while you\'re choosing colours and not at the end. At the end, it means tearing down walls.'
    }
  ],
  exercises: [
    {
      id: 'contrast-1',
      title: 'Make it readable',
      instructions: `<p>Four texts have too little contrast. Repair them, but keep the difference between "important" and "secondary".</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Sailing"
  t text "11:30 to Rowan" size=28 weight=700 color=#c9a86a
  p text "Pier 2, arrives 12:20" size=16 color=#b9a688
  n text "34 places left" size=14 color=#d9a08a
  b button "Buy ticket for $15" kind=main w=fill fill=#e8b98f color=cream`,
      can: { t: ['color'], p: ['color'], n: ['color'], b: ['fill', 'color'] }, check: ['contrast'], eyes: ['normal', 'sun', 'cloudy'],
      goals: [
      { t: 'The time has at least 7', f: function (s, h) { return (h.con('t') >= 7); } },
      { t: 'All the other texts have at least 4.5', f: function (s, h) { return (['p', 'n'].every(function (k) { return h.con(k) >= 4.5; })); } },
      { t: 'The button has at least 4.5', f: function (s, h) { return (h.con('b') >= 4.5); } },
      { t: 'The time is still stronger than the line below', f: function (s, h) { return (h.con('t') > h.con('p')); } }
    ],
      hint: 'Names you can use: ink, soft, teal, persimmon, red, plum. Or your own HEX value.',
      solution: `t color=ink
p color=soft
n color=red
b fill=teal color=cream`
    },
    {
      id: 'contrast-2',
      title: 'Placeholder in light grey',
      instructions: `<p>"That's only a placeholder, it's supposed to be pale." Is a contrast of 2 : 1 enough?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, as long as the field has a border', why: 'The border doesn\'t help you read.' },
      { text: 'Yes, placeholders are decoration', why: 'If the example ("16 digits") helps, it has to be readable.' },
      { text: 'No. Either it\'s important, then 4.5. Or it isn\'t, then leave it out', why: 'And important things belong in the label or the hint anyway.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which contrast does normal text need at level AA?', options: ['3 : 1', '4.5 : 1', '21 : 1, which corresponds to black letters on a white background'], answer: 1, explain: 'For large text, 3 : 1 is enough.' },
    { q: 'The most reliable way for text on photos is ...', options: ['white letters with a thin black outline', 'a picture that\'s been chosen carefully for the start of the season', 'not to put it on the photo'], answer: 2, explain: 'Below it, or on a solid plate.' },
    { q: 'Contrast of 4.6, thin letters, size 14. Are you finished?', options: ['No, the number is only the minimum', 'Yes, the guideline has been met', 'Yes, thin letters need less contrast since they look more elegant'], answer: 0, explain: 'Look at it at the pier.' }
  ],
  project:
  {
    id: 'contrast-p',
    title: 'Measure contrast',
    instructions: `<p>Measure the contrast of ten texts in an app or on a website (there are free contrast checkers).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which app?', placeholder: '...', rows: 4 }, { label: 'The three lowest values, and which texts they were', placeholder: '...', rows: 4 }, { label: 'How many are below 4.5?', placeholder: '...', rows: 4 }, { label: 'Look at them outdoors: do the figures agree with your eyes?', placeholder: '...', rows: 4 }, { label: 'Three new colours', placeholder: '...', rows: 4 }],
    checklist: ['I measured the switched-off things separately'],
    model: `<p><b>A café's ordering app.</b></p>
<p><b>Lowest:</b> 1.9 (price of the extras!), 2.4 (opening hours), 2.8 (button "Add", white on light orange).</p>
<p><b>Below 4.5:</b> 6 of 10.</p>
<p><b>Outdoors:</b> the extras were gone completely. The 2.8 on the button could just be guessed because it's bold.</p>
<p><b>New:</b> price in the colour of the text, opening hours #5F5648, button in a darker orange #A84A12.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
