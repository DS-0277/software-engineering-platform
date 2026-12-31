window.LESSONS.push({
  id: 'drawing-icon',
  title: 'Drawing an icon',
  summary: 'Grid, line, and small sizes.',
  sections: [
    {
      heading: 'The missing bicycle',
      html: `
<p>The set has everything, except "bicycle on the ferry". So you draw it. Not because you're an artist, but because icons are made of a few building blocks: <b>line, circle, rectangle, corner</b>.</p>
`
    },
    {
      heading: 'The grid',
      html: `
<p>Icons are drawn on a small square, usually <b>24 × 24</b>, with these agreements:</p>
<ul><li><b>2 units of space</b> all round, so that nothing sticks to the edge.</li><li><b>One line thickness,</b> often 1.5 or 2.</li><li><b>The same optical size:</b> a circle may be a little larger than a square, otherwise it looks smaller.</li><li><b>Ends and corners</b> all round or all square.</li><li>Place lines on whole units, or they turn blurry on simple screens.</li></ul>
`
    },
    {
      heading: 'Leave things out',
      html: `
<p>A bicycle has spokes, a chain, brakes and a bell. The icon needs <b>two circles, a frame and a handlebar</b>. Find out what makes it unmistakable: for a ferry the shape of the hull, for a bicycle the two wheels. Leave out the rest.</p>
`
    },
    {
      heading: 'Exported as SVG',
      html: `
<p>Icons are saved as <b>SVG</b>: a drawing made of formulas instead of pixels. It stays sharp at any size, is small, and can be coloured by the program. Photos are pixels (JPEG, WebP, AVIF). An icon as PNG becomes blurry on good displays.</p>
<p><code>currentColor</code> means: take the colour of the text around it. That way, dark mode works by itself.</p>
`,
      examples: [
        { caption: 'This is what a simple icon looks like as SVG', noRun: true, lang: 'svg', code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="6" cy="16" r="4" />
  <circle cx="18" cy="16" r="4" />
  <path d="M6 16l4-8h5l3 8M10 8H8M15 8l1-3h2" />
</svg>` }
      ],
      tip: 'Draw the icon at the size at which it\'s used, and look at it on a real phone. A drawing that fills the screen always looks good.'
    }
  ],
  exercises: [
    {
      id: 'drawing-icon-1',
      title: 'Draw the bicycle',
      instructions: `<p>The bicycle's missing its second wheel, and it's always black instead of the colour of the button. Complete the SVG.</p>`,
      kind: 'live',
      files: {
      'index.html': `<button class="chip">
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000000" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="6" cy="16" r="4" />
    <path d="M6 16l4-8h5l3 8" />
  </svg>
  Bicycle, $3
</button>`,
      'style.css': `.chip { display: inline-flex; gap: 10px; align-items: center; font: 600 17px system-ui, sans-serif; padding: 12px 18px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      show: ['index.html'], w: 340, h: 160,
      goals: [
      { t: 'There are two wheels of the same size', js: `var c = all('svg circle'); return c.length === 2 && c[0].getAttribute('r') === c[1].getAttribute('r');` },
      { t: 'They stand at the same height and don\'t overlap', js: `var c = all('svg circle').map(function (x) { return [+x.getAttribute('cx'), +x.getAttribute('cy'), +x.getAttribute('r')]; }); return c.length === 2 && c[0][1] === c[1][1] && Math.abs(c[0][0] - c[1][0]) >= c[0][2] + c[1][2];` },
      { t: 'Nothing sticks out of the 24 grid', js: `return all('svg circle').length === 2 && all('svg circle').every(function (x) { var a = +x.getAttribute('cx'), r = +x.getAttribute('r') + 1; return a - r >= 0 && a + r <= 24; });` },
      { t: 'The line takes the colour of the text', js: `return /stroke="currentColor"/i.test(src('index.html'));` }
    ],
      hint: 'The frame ends at x = 18, y = 16. That\'s where the second wheel goes. Replace "#000000" with "currentColor".',
      solution: `=== index.html
<button class="chip">
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="6" cy="16" r="4" />
    <circle cx="18" cy="16" r="4" />
    <path d="M6 16l4-8h5l3 8" />
  </svg>
  Bicycle, $3
</button>`
    },
    {
      id: 'drawing-icon-2',
      title: 'The icon for "wheelchair places on board"',
      instructions: `<p>You're thinking about a symbol of your own.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The widely known symbol, drawn in the line style of your set, plus the words', why: 'Known, a family, clear.' },
      { text: 'An elderly person with a stick', why: 'That isn\'t what it\'s about, and it\'s a cliché.' },
      { text: 'A new, more original drawing', why: 'Here, being recognised is worth more than being original.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why are icons drawn on a grid of 24 × 24?', options: ['Because larger drawings take up too much memory on a phone', 'So that all of them have the same size, spacing and line', 'Because that\'s the size of a finger'], answer: 1, explain: 'A family needs shared rules.' },
    { q: 'In which format do you save icons?', options: ['SVG', 'JPEG', 'PNG in three sizes, because that way every display gets a picture of its own'], answer: 0, explain: 'It stays sharp and can take on the colour of the text.' },
    { q: 'What do you do with details?', options: ['As many as possible, so that it\'s clear', 'Keep all of them and make the line thinner', 'Leave out everything that isn\'t needed to recognise it'], answer: 2, explain: 'At 16 pixels, only the outline counts.' }
  ],
  project:
  {
    id: 'drawing-icon-p',
    title: 'Three icons on a grid',
    instructions: `<p>Draw three icons for your project on squared paper (24 × 24 squares).</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which three things?', placeholder: '...', rows: 4 }, { label: 'What makes each one unmistakable? What did you leave out?', placeholder: '...', rows: 4 }, { label: 'Line thickness, corners: your rule', placeholder: '...', rows: 4 }, { label: 'Reduce them (photo, thumbnail size): what stays recognisable?', placeholder: '...', rows: 4 }],
    checklist: ['Everything stays 2 squares away from the edge', 'All three look like a family'],
    model: `<p><b>Bin, broom, calendar page.</b></p>
<p><b>Bin:</b> lid with a handle and a slightly narrower foot. Left out: wheels, ribs, recycling arrows (they became a blot).</p>
<p><b>Rule:</b> line 2, round corners, no filled areas.</p>
<p><b>Reduced:</b> the broom looked like a paintbrush. Now it has a longer handle and slanting bristles.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
