window.LESSONS.push({
  id: 'css-grid',
  title: 'Grid',
  summary: 'Rows and columns for whole pages.',
  sections: [
    {
      heading: 'When one direction isn\'t enough',
      html: `
<p>Flexbox lays things along <b>one</b> line. For a gallery of islands, a timetable, or a whole page with a side column, you need <b>rows and columns at the same time</b>. That's <b>grid</b>.</p>
`
    },
    {
      heading: 'The words',
      html: `
<ul><li><b><code>grid-template-columns</code></b>: how many columns, how wide.</li><li><b><code>fr</code></b> (fraction): a share of the space that's left. <code>1fr 2fr</code> means one third, two thirds.</li><li><b><code>repeat(3, 1fr)</code></b>: short for <code>1fr 1fr 1fr</code>.</li><li><b><code>minmax(150px, 1fr)</code></b>: at least 150, at most its share.</li><li><b><code>auto-fit</code></b>: as many as fit.</li><li><b><code>gap</code></b>: as in flexbox.</li><li><b><code>grid-column: span 2</code></b>: this child takes two columns.</li></ul>
`
    },
    {
      heading: 'Whole pages with names',
      html: `
<p>You can even draw the layout with words:</p>
`,
      examples: [
        { caption: 'Areas with names', noRun: true, lang: 'css', code: `.page {
  display: grid;
  gap: 16px;
  grid-template-columns: 220px 1fr;
  grid-template-areas:
    "head head"
    "menu main"
    "foot foot";
}
header { grid-area: head; }
nav    { grid-area: menu; }
main   { grid-area: main; }
footer { grid-area: foot; }` }
      ]
    },
    {
      heading: 'Drawing with letters',
      html: `
<p>You see the page in the code. For the phone, you rearrange the words, and the HTML stays as it is. <b>But careful:</b> the order for the keyboard and the screen reader follows the HTML, not the picture. Don't shuffle so much that Tab jumps back and forth.</p>
`
    },
    {
      heading: 'Flex or grid?',
      html: `
<div class="tbl"><table><tr><th>Flexbox</th><th>Grid</th></tr><tr><td>one direction</td><td>two directions</td></tr><tr><td>the content decides about the widths</td><td>the layout decides about the widths</td></tr><tr><td>button with an icon, menu, row, tags</td><td>gallery, timetable, whole page</td></tr></table></div>
<p>They get on well: a grid for the page, flex inside each card.</p>
`,
      tip: 'In the inspector, there\'s a small label "grid" next to the element. Click on it, and the browser draws the lines and numbers onto the page.'
    }
  ],
  exercises: [
    {
      id: 'css-grid-1',
      title: 'The islands',
      instructions: `<p>The three cards should stand in as many columns as fit, each at least 200 wide. On the phone one below the other, on the laptop side by side. Without a media query.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="islands">
  <article><h2>Alder</h2><p>35 min, $12</p></article>
  <article><h2>Rowan</h2><p>50 min, $15</p></article>
  <article><h2>Tern</h2><p>75 min, $18</p></article>
</div>`,
      'style.css': `* { box-sizing: border-box; }
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }
h2, p { margin: 0; }`
    },
      show: ['style.css'], lock: ['index.html'], widths: [300, 800], w: 460, h: 300,
      goals: [
      { t: 'At 800: three next to each other, equally wide', js: `return at(800, function () { var L = all('article').map(function (e) { return box(e); }); return Math.abs(L[0].y - L[2].y) < 1 && Math.abs(L[0].w - L[2].w) < 2; });` },
      { t: 'At 500: two next to each other, the third below', js: `return at(500, function () { var L = all('article').map(function (e) { return box(e); }); return Math.abs(L[0].y - L[1].y) < 1 && L[2].y > L[0].y + 20 && L[0].w >= 200; });` },
      { t: 'At 320: all below each other, with a gap of 16, and nothing sticks out', js: `return at(320, function () { var L = all('article').map(function (e) { return box(e); }); return Math.abs(L[1].y - L[0].b - 16) < 1.5 && !wide(); });` },
      { t: 'Without a media query', js: `return has(/minmax/) && !has(/@media/);` }
    ],
      hint: '<code>display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));</code>',
      solution: `=== style.css
* { box-sizing: border-box; }
.islands {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
}
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }
h2, p { margin: 0; }`
    },
    {
      id: 'css-grid-2',
      title: 'Flex or grid?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Flex', 'Grid'],
      items: [
      { text: 'Icon and word on a button', bucket: 'Flex', why: 'One line.' },
      { text: 'Gallery with rows and columns', bucket: 'Grid', why: 'Two directions.' },
      { text: 'Menu with entries of different lengths', bucket: 'Flex', why: 'The content decides.' },
      { text: 'Page with a head, side column, main part, foot', bucket: 'Grid', why: 'Layout decides.' },
      { text: 'Tags that wrap', bucket: 'Flex', why: 'They don\'t have to line up below each other.' },
      { text: 'A calendar for a month', bucket: 'Grid', why: 'Seven columns, five rows.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>1fr</code> mean?', options: ['One frame per second', 'One fifth of the screen, whatever its size and the number of columns may be', 'One share of the free space'], answer: 2, explain: '<code>1fr 2fr</code> is one third and two thirds.' },
    { q: 'Which line gives as many columns as fit, each at least 200 wide?', options: ['<code>repeat(auto-fit, minmax(200px, 1fr))</code>', '<code>repeat(200, 1fr)</code>', '<code>columns: fit 200px and as many of them as the screen is able to show</code>'], answer: 0, explain: 'Without a media query.' },
    { q: 'You rearrange areas with grid. What do you have to watch out for?', options: ['That there are never more than twelve columns', 'That the order for the keyboard and screen readers still makes sense', 'That the names of the areas are in alphabetical order, or else the browser gets confused'], answer: 1, explain: 'It follows the HTML, not the picture.' }
  ],
  project:
  {
    id: 'css-grid-p',
    title: 'A page with areas',
    instructions: `<p>Lay out a page: head at the top, then on a wide screen the menu on the left and the main part on the right, on a narrow one everything below each other.</p>`,
    kind: 'live',
    files: {
    'index.html': `<div class="page">
  <header>Lime Street 4</header>
  <nav>Today, Plan, House</nav>
  <main>Alex takes the paper out.</main>
</div>`,
    'style.css': `* { box-sizing: border-box; }
header, nav, main { background: #e8d9ba; padding: 14px; border-radius: 10px; }`
  },
    show: ['style.css'], lock: ['index.html'], widths: [300, 900], w: 460, h: 260,
    goals: [
    { t: 'At 800, the menu is on the left of the main part, below the head', js: `return at(800, function () { return box('nav').r <= box('main').x && Math.abs(box('nav').y - box('main').y) < 2 && box('nav').y > box('header').b; });` },
    { t: 'At 800, the head goes across the whole width, and the main part is wider than the menu', js: `return at(800, function () { return Math.abs(box('header').r - box('main').r) < 2 && Math.abs(box('header').x - box('nav').x) < 2 && box('main').w > box('nav').w * 1.5; });` },
    { t: 'At 340, everything is below each other, with a gap', js: `return at(340, function () { return box('nav').y >= box('header').b + 8 && box('main').y >= box('nav').b + 8 && !wide(); });` }
  ],
    hint: 'Start with <code>display: grid; gap: 12px;</code>. Then <code>@media (min-width: 600px) { .page { grid-template-columns: 200px 1fr; } header { grid-column: span 2; } }</code>',
    solution: `=== style.css
* { box-sizing: border-box; }
.page { display: grid; gap: 12px; }
header, nav, main { background: #e8d9ba; padding: 14px; border-radius: 10px; }
@media (min-width: 600px) {
  .page { grid-template-columns: 200px 1fr; }
  header { grid-column: span 2; }
}`
  }
});
