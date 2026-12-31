window.LESSONS.push({
  id: 'auto-layout',
  title: 'Auto layout',
  summary: 'Direction, gap, padding.',
  sections: [
    {
      heading: 'The pushing comes to an end',
      html: `
<p>Noor needs a fourth line in the card. In the old days that meant: select everything below, press the down arrow 24 times, on 40 screens. With <b>auto layout</b>, the frame does it: you say <b>how</b> things stand, and Figma works out <b>where</b>.</p>
<p>You already know it. Every frame on our design board has worked like this from the beginning, and in CSS, it's called <b>flexbox</b>.</p>
`
    },
    {
      heading: 'The four settings',
      html: `
<div class="tbl"><table><tr><th></th><th>What it says</th><th>In CSS</th></tr><tr><td><b>Direction</b></td><td>below each other, side by side, or in a grid</td><td><code>flex-direction</code></td></tr><tr><td><b>Gap</b></td><td>distance <b>between</b> the parts</td><td><code>gap</code></td></tr><tr><td><b>Padding</b></td><td>distance <b>to the edge</b>, each side separately if you like</td><td><code>padding</code></td></tr><tr><td><b>Alignment</b></td><td>where in the other direction: top, middle, bottom. And packed or spread ("Auto" gap)</td><td><code>align-items</code>, <code>justify-content</code></td></tr></table></div>
`
    },
    {
      heading: 'Nested is normal',
      html: `
<p>A card is seldom <b>one</b> auto layout. It's three: outside downwards with 12, the head sideways "spread out", the prices sideways with 8. The trick is to think in groups: <b>what belongs closer together gets its own frame with a smaller gap.</b> Then Chapter 13 (closeness) builds itself.</p>
`
    },
    {
      heading: 'When something should lie on top',
      html: `
<p>A little red "2" on the bell, a close button in the corner: they shouldn't stand in the row. In Figma, you select the part and choose <b>"Ignore auto layout"</b> (formerly "Absolute position"). It then stays in the frame, but the others don't make room for it. Use it rarely. If half of the parts lie freely, it's no longer a layout.</p>
<div class="home-box"><b>In Figma</b><p>Select the two texts, <b>Shift + A</b>. On the right under "Auto layout": the arrow for the direction, the number for the gap. A click on the nine dots chooses the alignment. Type <b>"Auto"</b> as the gap to spread the parts out. For the padding of single sides, click on the little symbol beside it.</p></div>
`,
      tip: 'If you catch yourself pushing something with the arrow keys, stop. There\'s an auto layout missing.'
    }
  ],
  exercises: [
    {
      id: 'auto-layout-1',
      title: 'From free to automatic',
      instructions: `<p>The parts of this card were placed by hand and stand crookedly. Turn it into layouts: the card downwards, the head in one row, all distances from the row 4, 8, 12, 16.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Sailing"
  c frame fill=sand radius=10 w=fill pad=5 gap=3
    h frame dir=col gap=1 w=fill
      h1 text "Alder" size=20 weight=700
      h2 text "$12" size=20 weight=700
    p text "09:40, pier 2"
    q text "35 minutes, Heron" color=soft
  b button "Buy ticket" w=hug kind=main`,
      can: { c: ['pad', 'gap', 'dir'], h: ['dir', 'gap', 'justify', 'align'], s: ['gap', 'pad'], b: ['w'] }, check: ['space'],
      goals: [
      { t: 'Name and price stand side by side, the price on the far right', f: function (s, h) { return (Math.abs(h.n('h1').y - h.n('h2').y) < 4 && h.n('h2').x + h.n('h2').w > 290); } },
      { t: 'The card has a padding of 16', f: function (s, h) { return (+h.p('c', 'pad') === 16); } },
      { t: 'In the card, there are 8 pixels between the lines', f: function (s, h) { return (+h.p('c', 'gap') === 8 && h.p('c', 'dir') !== 'row'); } },
      { t: 'The button is as wide as the card', f: function (s, h) { return (Math.abs(h.n('b').w - h.n('c').w) < 2); } },
      { t: 'The distance between card and button is larger than the ones inside', f: function (s, h) { return (+h.p('s', 'gap') > +h.p('c', 'gap')); }, keep: true }
    ],
      hint: '<code>h dir=row justify=between</code>, <code>c pad=16 gap=8</code>, <code>b w=fill</code>.',
      solution: `h dir=row
h justify=between
c pad=16
c gap=8
b w=fill`
    },
    {
      id: 'auto-layout-2',
      title: 'Gap, padding or a layout of its own?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Padding', 'Gap', 'Own layout'],
      items: [
      { text: 'The text sticks to the edge of the card', bucket: 'Padding', why: 'Distance to the edge.' },
      { text: 'The three rows are too close together', bucket: 'Gap', why: 'Between the parts.' },
      { text: 'Icon and word should be closer to each other than to the rest', bucket: 'Own layout', why: 'A group of its own with a small gap.' },
      { text: 'The button is too flat for a finger', bucket: 'Padding', why: 'More at the top and bottom.' },
      { text: 'Name on the left, price on the right, in a card that goes downwards', bucket: 'Own layout', why: 'A row inside the column.' },
      { text: 'More air between the chips', bucket: 'Gap', why: 'Between the parts.' }
    ]
    },
    {
      id: 'auto-layout-3',
      title: 'A red dot on the bell',
      instructions: `<p>How do you add it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Inside the bell\'s frame, without taking part in the auto layout, in the corner', why: 'The others don\'t notice it.' },
      { text: 'As a rectangle lying loosely on the canvas', why: 'It stays where it is when the bell moves.' },
      { text: 'As a third part in the row', why: 'Then the bell moves to the side.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the difference between gap and padding?', options: ['Gap lies between the parts, padding between the parts and the edge', 'Gap is for texts, padding for pictures and for buttons that have an icon in front of the word', 'There\'s none'], answer: 0, explain: 'Both together make all the distances.' },
    { q: 'What does auto layout correspond to in CSS?', options: ['<code>position: absolute</code>', 'Flexbox, and for grids CSS Grid', '<code>float</code>'], answer: 1, explain: 'That\'s why developers like to see it.' },
    { q: 'You keep pushing parts around with the arrow keys. What\'s missing?', options: ['A larger screen', 'A plugin that sorts the parts by itself overnight', 'An auto layout'], answer: 2, explain: 'Say how, not where.' }
  ],
  project:
  {
    id: 'auto-layout-p',
    title: 'Take a card apart',
    instructions: `<p>Take a card from an app and draw its auto layouts as boxes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which card?', placeholder: '...', rows: 4 }, { label: 'The outer frame: direction, gap, padding', placeholder: '...', rows: 4 }, { label: 'The frames inside: direction and gap for each', placeholder: '...', rows: 4 }, { label: 'What lies freely on top?', placeholder: '...', rows: 4 }, { label: 'What happens with a third line of text?', placeholder: '...', rows: 4 }],
    checklist: ['Every distance is either a gap or a padding'],
    model: `<p><b>A card in a music app.</b></p>
<p><b>Outside:</b> sideways, gap 12, padding 8, centred. <b>Inside on the right:</b> downwards, gap 2: title, artist. <b>Far right:</b> the dots, through "spread out".</p>
<p><b>Freely on top:</b> the little "E" on the cover.</p>
<p><b>Third line:</b> the card gets higher, the picture stays in the middle.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
