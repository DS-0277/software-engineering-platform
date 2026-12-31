window.LESSONS.push({
  id: 'css-box',
  title: 'The box',
  summary: 'Padding, border and margin.',
  sections: [
    {
      heading: 'Everything is a box',
      html: `
<p>In the browser, every element is a box. A heading, a picture, a button, one word in a link: boxes. As soon as you see that, you understand three quarters of all "Why is it sitting there?".</p>
`
    },
    {
      heading: 'Short ways of writing',
      html: `
<div class="tbl"><table><tr><th>You write</th><th>Means</th></tr><tr><td><code>padding: 16px</code></td><td>16 on all sides</td></tr><tr><td><code>padding: 12px 20px</code></td><td>above and below 12, left and right 20</td></tr><tr><td><code>padding: 4px 8px 12px 16px</code></td><td>clockwise: top, right, bottom, left</td></tr><tr><td><code>margin: 0 auto</code></td><td>above and below 0, centred sideways</td></tr></table></div>
`
    },
    {
      heading: 'Three traps',
      html: `
<ol><li><b>"100% wide" sticks out.</b> Put <code>* { box-sizing: border-box; }</code> at the beginning of every stylesheet. Then the width includes the padding and border, as in Figma.</li><li><b>Margins melt together.</b> If a paragraph has 24 below and the next 16 above, the distance isn't 40, but 24: the larger one wins. That's meant to be so for running text. With flex and grid, it doesn't happen.</li><li><b>Words on a line take no height.</b> A link is <code>inline</code>: padding above and below colours it, but doesn't push the lines away. <code>display: inline-block</code> helps.</li></ol>
`
    },
    {
      heading: 'Padding or margin?',
      html: `
<p><b>Padding</b> if the background should go there. <b>Margin</b> if it's the distance to others. And for distances between siblings, better <b><code>gap</code></b> in the parent, as in auto layout: next lesson.</p>
`,
      tip: 'In the inspector, there\'s a small coloured picture of exactly these four layers. Move the mouse over it, and the page shows where which one lies. That\'s the quickest way to find "the 8 pixels too many".'
    }
  ],
  exercises: [
    {
      id: 'css-box-1',
      title: 'The card that sticks out',
      instructions: `<p>On a narrow phone, the card is wider than the screen, the heading sticks to the top edge and the button to the text.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="card">
  <h2>Tern, 10:15</h2>
  <p>9 places free</p>
  <button>Buy ticket</button>
</div>`,
      'style.css': `.card {
  width: 100%;
  padding: 0 24px;
  border: 2px solid #7a5637;
  background: #e8d9ba;
}
h2, p { margin: 0; }
button { font: inherit; padding: 12px 20px; }`
    },
      show: ['style.css'], lock: ['index.html'], w: 320, h: 260,
      goals: [
      { t: 'The text has at least 16 of air to the edge of the card', js: `return box('h2').x - box('.card').x >= 16 && box('h2').y - box('.card').y >= 14;` },
      { t: 'Nothing sticks out of the page at 320', js: `return at(320, function () { return !wide() && box('.card').r <= 320; });` },
      { t: 'The button has at least 12 of distance to the text above', js: `return box('button').y - box('p').b >= 12;` },
      { t: 'The card has round corners', js: `return num('.card', 'border-top-left-radius') >= 6;` }
    ],
      ask: [
      { q: 'A button has 100 of content, 20 of padding on the left and right, and a border of 2. How wide is it (without a margin)?', options: [['122', 'Only one side was counted.'], ['144', '100 + 40 + 4.'], ['100', 'That\'s only the content.']], answer: 1 }
    ],
      hint: '<code>box-sizing: border-box</code> and <code>padding: 16px</code> for the card, <code>margin-top: 16px</code> for the button, <code>border-radius: 12px</code>.',
      solution: `=== style.css
* { box-sizing: border-box; }
.card {
  width: 100%;
  padding: 16px;
  border: 2px solid #7a5637;
  border-radius: 12px;
  background: #e8d9ba;
}
h2, p { margin: 0; }
button { font: inherit; padding: 12px 20px; margin-top: 16px; }`
    },
    {
      id: 'css-box-2',
      title: 'Padding or margin (or gap)?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Padding', 'Margin or gap'],
      items: [
      { text: 'The text of the card shouldn\'t stick to its coloured edge', bucket: 'Padding', why: 'Inside the background.' },
      { text: 'Distance between two cards', bucket: 'Margin or gap', why: 'Outside.' },
      { text: 'A button should be higher', bucket: 'Padding', why: 'Its colour grows along.' },
      { text: 'More air above a heading', bucket: 'Margin or gap', why: 'Distance to others.' },
      { text: 'The area to tap on should be larger', bucket: 'Padding', why: 'It belongs to the thing.' }
    ]
    }
  ],
  quiz: [
    { q: 'In which order do the layers lie, from the inside?', options: ['Content, margin, border, padding', 'Content, padding, border, margin', 'Border, padding, content, margin, and then the background colour as the last one'], answer: 1, explain: 'Inside air, edge, outside distance.' },
    { q: 'What does <code>box-sizing: border-box</code> do?', options: ['The width given includes padding and border', 'It draws a border around the box', 'It puts all of the boxes on the page into one row next to each other'], answer: 0, explain: 'As in Figma.' },
    { q: 'Two paragraphs have margins of 24 (below) and 16 (above). How large is the distance?', options: ['40, since both are added up in every case', '16', '24'], answer: 2, explain: 'They melt together, the larger one wins.' }
  ],
  project:
  {
    id: 'css-box-p',
    title: 'Measure a real page',
    instructions: `<p>Open a website that you like, right-click, "Inspect", and measure.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Page, and the element (a card, a button)', placeholder: '...', rows: 4 }, { label: 'Content, padding, border, margin: the numbers', placeholder: '...', rows: 4 }, { label: 'Which numbers come up again and again?', placeholder: '...', rows: 4 }, { label: 'Where did you find an odd number (13, 27)? What do you guess?', placeholder: '...', rows: 4 }, { label: 'What do you take over?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve changed at least one number in the inspector and watched what happens'],
    model: `<p><b>News site, card.</b> Content 320 × 190, padding 16, border 1, margin 0 (distance through <code>gap: 24px</code>).</p>
<p><b>Again and again:</b> 8, 16, 24.</p>
<p><b>Odd:</b> 13 above the date. Probably to make it look optically centred.</p>
<p><b>I take:</b> larger distance between cards than inside them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
