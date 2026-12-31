window.LESSONS.push({
  id: 'fill-hug',
  title: 'Fill, hug, fixed',
  summary: 'How each part reacts to change.',
  sections: [
    {
      heading: 'The button that didn\'t come along',
      html: `
<p>The screen gets wider: iPhone, tablet, laptop. Theo asks about every part: "Does it grow, or does it stay?" If the answer is only in your head, Theo will guess. In Figma, it's written on each part, with three words:</p>
<ul><li><b>Fixed:</b> exactly this size. An icon, 24.</li><li><b>Hug:</b> as large as the contents. A button hugs its word.</li><li><b>Fill:</b> as large as the room that's left. The search field between two icons.</li></ul>
`
    },
    {
      heading: 'Who gets what?',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Width</th><th>Height</th></tr><tr><td>Icon, avatar</td><td>fixed</td><td>fixed</td></tr><tr><td>Button on the desktop</td><td>hug, with a minimum</td><td>fixed or hug</td></tr><tr><td>Main button on a phone</td><td>fill</td><td>hug, at least 48</td></tr><tr><td>Text in a card</td><td>fill</td><td>hug</td></tr><tr><td>Card in a list</td><td>fill</td><td>hug</td></tr><tr><td>Picture</td><td>fill</td><td>from the aspect ratio</td></tr><tr><td>Dialog</td><td>fill, with a maximum of 480</td><td>hug</td></tr></table></div>
<p>The most common combination by far: <b>width fill, height hug.</b> A fixed height for texts is the most common mistake: with large letters or in German, everything's cut off (Chapters 23 and 24).</p>
`
    },
    {
      heading: 'Smallest and largest',
      html: `
<p>Fill on a wide screen? Then a line of text is 200 characters long. For that, there are <b>min and max width</b>. The card fills, but only up to 480. The button hugs, but never gets narrower than 120. In CSS: <code>min-width</code>, <code>max-width</code>.</p>
`
    },
    {
      heading: 'Two rules that explain nearly every riddle',
      html: `
<ol><li><b>A parent that hugs can't have a child that fills.</b> Both would be waiting for each other. Figma then changes one of them by itself, and you're surprised.</li><li><b>Several that fill share the room equally.</b> Two buttons with fill in one row: half each.</li></ol>
<div class="home-box"><b>In Figma</b><p>Select a part inside an auto layout. On the right, next to W and H, open the little menu: <b>Fixed, Hug contents, Fill container</b>, and below it "Add min width" and "Add max width".</p></div>
`,
      tip: 'The quickest test in Figma: take hold of the edge of the frame and drag. Whatever then looks strange is set wrongly.'
    }
  ],
  exercises: [
    {
      id: 'fill-hug-1',
      title: 'Prepare it for every width',
      instructions: `<p>Choose for each part how it reacts, so that the page looks right at 320 and at 700. Test with the width slider.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Search"
  r frame dir=row gap=10 align=center w=300
    i icon name=search size=24
    f frame border=edge radius=8 h=44 w=180 pad="0 12" justify=center
      f1 text "Alder"
    x button "Go" w=60 kind=main
  c frame fill=sand radius=10 pad=16 gap=6 w=220
    c1 text "Next sailing: 09:40" weight=700 w=170 wrap=none
    c2 text "Pier 2, the Heron, 34 places free" w=170
  b button "Buy ticket" w=140 kind=main`,
      can: { r: ['w'], f: ['w'], c: ['w'], c1: ['w'], c2: ['w'], b: ['w'], x: ['w'] }, widths: [320, 700], check: ['outside', 'overlap', 'long'],
      goals: [
      { t: 'At 700, the search row goes from edge to edge, and the field takes the room', f: function (s, h) { return (h.at(700).n('r').w > 640 && h.at(700).n('f').w > 480); } },
      { t: 'At 700, the card is as wide as the screen allows', f: function (s, h) { return (h.at(700).n('c').w > 640); } },
      { t: 'The button also fills', f: function (s, h) { return (h.at(700).n('b').w > 640 && h.at(320).n('b').w > 270); } },
      { t: 'At 320, nothing sticks out', f: function (s, h) { return (['r', 'c', 'b', 'f'].every(function (k) { var n = h.at(320).n(k); return n.x >= 0 && n.x + n.w <= 321; }) && h.at(320).n('c1').w <= 260 && h.at(700).n('r').w > 640); } },
      { t: '"Go" hugs its word', f: function (s, h) { return (h.p('x', 'w') === 'hug' || h.p('x', 'w') === undefined); } }
    ],
      hint: 'Fill: r, f, c, c1, c2, b. Hug: x.',
      solution: `r w=fill
f w=fill
c w=fill
c1 w=fill
c2 w=fill
b w=fill
x w=hug`
    },
    {
      id: 'fill-hug-2',
      title: 'Fixed, hug or fill?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fixed', 'Fill', 'Hug'],
      items: [
      { text: 'The icon in front of a word', bucket: 'Fixed', why: '24, always.' },
      { text: 'The text between icon and arrow', bucket: 'Fill', why: 'Takes the rest.' },
      { text: 'A chip "Bicycle"', bucket: 'Hug', why: 'As wide as the word.' },
      { text: 'The main button on a phone', bucket: 'Fill', why: 'Edge to edge.' },
      { text: 'The height of a card with text', bucket: 'Hug', why: 'As high as the text needs.' },
      { text: 'The profile picture, 40 by 40', bucket: 'Fixed', why: 'Round, always the same.' }
    ]
    },
    {
      id: 'fill-hug-3',
      title: 'The text in the card is cut off at the bottom',
      instructions: `<p>It happens only with large letters. What's set wrongly?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The height is fixed instead of "hug"', why: 'The card doesn\'t grow along.' },
      { text: 'The colour', why: 'Hardly.' },
      { text: 'The width is set to "fill"', why: 'That\'s right.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A search field is supposed to take the room between two icons. What do you set?', options: ['Hug', 'Fill', 'Fixed, with exactly the width that was left over on your own phone'], answer: 1, explain: 'And the icons are fixed.' },
    { q: 'Which combination is the most common one for text in a card?', options: ['Width fill, height hug', 'Width fixed, height fixed', 'Width hug, height fill, because then the text is distributed evenly over the whole card'], answer: 0, explain: 'That way, it breaks and grows.' },
    { q: 'Two buttons in a row are both set to "fill". What happens?', options: ['The first one takes everything and the second one disappears behind the edge', 'Figma shows an error', 'They share the room equally'], answer: 2, explain: 'Half each.' }
  ],
  project:
  {
    id: 'fill-hug-p',
    title: 'Answer Theo\'s question',
    instructions: `<p>List every part of a screen of your project with its behaviour.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Screen, and list of the parts', placeholder: '...', rows: 4 }, { label: 'Width: fixed, hug or fill for each', placeholder: '...', rows: 4 }, { label: 'Height: fixed, hug or fill for each', placeholder: '...', rows: 4 }, { label: 'Which need a minimum or a maximum?', placeholder: '...', rows: 4 }, { label: 'What did you notice when dragging at 320 and at 1000?', placeholder: '...', rows: 4 }],
    checklist: ['No text has a fixed height'],
    model: `<p><b>Tonight.</b></p>
<p><b>Icon</b> fixed 32. <b>"Paper bin, Alex"</b> width fill, height hug. <b>Button</b> width fill, at most 420, height at least 52. <b>"Swap"</b> hug.</p>
<p><b>Noticed:</b> at 1000, the text ran right across the screen. Now the column is 480 at most, and centred.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
