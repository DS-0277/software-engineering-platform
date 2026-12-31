window.LESSONS.push({
  id: 'flexbox',
  title: 'Flexbox',
  summary: 'The same idea as auto layout.',
  sections: [
    {
      heading: 'You already know this',
      html: `
<p>In Chapter 26, you built with auto layout: direction, gap, alignment, hug, fill. In the browser, that's called <b>flexbox</b>. The same idea, with other words. Figma even shows it to you in the inspector.</p>
`
    },
    {
      heading: 'The dictionary',
      html: `
<div class="tbl"><table><tr><th>Figma</th><th>CSS</th></tr><tr><td>Auto layout</td><td><code>display: flex</code></td></tr><tr><td>Horizontal, vertical</td><td><code>flex-direction: row</code>, <code>column</code></td></tr><tr><td>Gap</td><td><code>gap: 12px</code></td></tr><tr><td>Gap "Auto"</td><td><code>justify-content: space-between</code></td></tr><tr><td>Alignment</td><td><code>justify-content</code> (along), <code>align-items</code> (across)</td></tr><tr><td>Fill container</td><td><code>flex: 1</code> (along), <code>align-self: stretch</code> (across)</td></tr><tr><td>Hug contents</td><td>nothing: that's how it is by itself</td></tr><tr><td>Wrap</td><td><code>flex-wrap: wrap</code></td></tr><tr><td>Min width, max width</td><td><code>min-width</code>, <code>max-width</code></td></tr></table></div>
<p><b>The one difficulty:</b> if you turn the direction, <code>justify-content</code> and <code>align-items</code> swap roles, because they mean "along" and "across", not "sideways" and "up".</p>
`
    },
    {
      heading: 'Three patterns for every day',
      html: `
<p></p>
`,
      examples: [
        { caption: 'The head of a page: logo on the left, menu on the right', noRun: true, lang: 'css', code: `.head { display: flex; justify-content: space-between; align-items: center; }` },
        { caption: 'A row in a list: the text takes what\'s left', noRun: true, lang: 'css', code: `.row  { display: flex; gap: 12px; align-items: center; }
.text { flex: 1; min-width: 0; }` },
        { caption: 'Tags that wrap onto the next line', noRun: true, lang: 'css', code: `.tags { display: flex; flex-wrap: wrap; gap: 8px; }` }
      ]
    },
    {
      heading: 'The secret of `min-width: 0`',
      html: `
<p>A child with <code>flex: 1</code> still doesn't get narrower than its longest word. If a long word pushes everything out, write <code>min-width: 0</code> in the child. And <code>overflow-wrap: anywhere</code>, so that the word may break.</p>
`,
      tip: 'If you want to centre something exactly: <code>display: flex; justify-content: center; align-items: center;</code>. It used to be the subject of jokes for twenty years. Now it\'s three lines.'
    }
  ],
  exercises: [
    {
      id: 'flexbox-1',
      title: 'The row of a sailing',
      instructions: `<p>As in Figma: the time on the left, the island in the middle takes the space, the price on the right. Everything in the middle vertically.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="sailing">
  <b class="time">10:15</b>
  <div class="island">Tern<br><small>9 places free</small></div>
  <span class="price">$18</span>
</div>
<div class="tags">
  <span>Bicycles</span><span>Café on board</span><span>Wheelchair</span><span>Dogs welcome</span>
</div>`,
      'style.css': `.sailing { background: #e8d9ba; padding: 14px; border-radius: 12px; }
.tags { margin-top: 16px; }
.tags span { background: #d3e5d6; padding: 6px 12px; border-radius: 99px; }`
    },
      show: ['style.css'], lock: ['index.html'], widths: [280, 640], w: 340, h: 220,
      goals: [
      { t: 'Time, island and price stand next to each other, with at least 12 of gap', js: `return box('.island').x - box('.time').r >= 12 && box('.price').x >= box('.island').r + 12 - .5;` },
      { t: 'The price is on the right-hand edge at every width', js: `return [300, 600].every(function (w) { return at(w, function () { return Math.abs(box('.sailing').r - 14 - box('.price').r) < 2; }); });` },
      { t: 'Time and price are in the middle vertically', js: `var m = function (s) { var r = box(s); return r.y + r.h / 2; }; return Math.abs(m('.time') - m('.island')) < 2 && Math.abs(m('.price') - m('.island')) < 2 && box('.island').x > box('.time').r;` },
      { t: 'The tags have 8 of gap, and wrap at 300 without being torn apart', js: `return at(300, function () { var L = all('.tags span').map(function (e) { return box(e); }); return Math.abs(L[1].x - L[0].r - 8) < 1.5 && L[3].y > L[0].y + 10 && L.every(function (r) { return r.h < 50; }) && !wide(); });` }
    ],
      hint: '<code>.sailing { display: flex; gap: 12px; align-items: center; }</code>, <code>.island { flex: 1; }</code>, <code>.tags { display: flex; flex-wrap: wrap; gap: 8px; }</code>.',
      solution: `=== style.css
.sailing {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #e8d9ba;
  padding: 14px;
  border-radius: 12px;
}
.island { flex: 1; min-width: 0; }
.tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.tags span { background: #d3e5d6; padding: 6px 12px; border-radius: 99px; }`
    },
    {
      id: 'flexbox-2',
      title: 'Translate from Figma',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['gap', 'flex', 'align-items', 'justify-content'],
      items: [
      { text: 'Gap 12', bucket: 'gap', why: 'The same word.' },
      { text: '1: Fill container (along the direction)', bucket: 'flex', why: 'Takes the rest.' },
      { text: 'Centred across the direction', bucket: 'align-items', why: 'Across.' },
      { text: 'Gap "Auto"', bucket: 'justify-content', why: 'space-between.' },
      { text: 'Distance between tags', bucket: 'gap', why: 'Between siblings.' },
      { text: 'Icon and text at the same height', bucket: 'align-items', why: 'Across the row.' }
    ]
    },
    {
      id: 'flexbox-3',
      title: 'The direction is `column`, and `justify-content: center` does nothing sideways',
      instructions: `<p>Why not?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'center only works with text', why: 'It works with every child.' },
      { text: 'In a column, "along" is from top to bottom. Sideways, it\'s align-items', why: 'The two have swapped roles.' },
      { text: 'The browser\'s too old', why: 'Flexbox has worked everywhere for years.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s "fill container" called in CSS, along the direction?', options: ['<code>width: fill</code>', '<code>flex: 1</code>', '<code>justify-content: fill</code>, together with an exact number of pixels for the space that\'s left'], answer: 1, explain: 'The child takes the rest.' },
    { q: 'What does <code>align-items</code> do in a row?', options: ['It aligns the children from top to bottom', 'It distributes them from left to right', 'It sorts them by their size, with the largest one at the beginning'], answer: 0, explain: 'Across the direction.' },
    { q: 'The price should always be on the right-hand edge. What helps?', options: ['A margin of exactly 180 pixels', 'Spaces in the text, as many as you need until it fits on your own screen', 'The text in the middle gets <code>flex: 1</code>'], answer: 2, explain: 'It takes all the free space.' }
  ],
  project:
  {
    id: 'flexbox-p',
    title: 'A small bar',
    instructions: `<p>Build the bottom bar of an app: three entries, equally wide, icon above the word, the active one stands out.</p>`,
    kind: 'live',
    files: {
    'index.html': `<nav class="bar">
  <a href="#today" class="on"><span aria-hidden="true">●</span>Today</a>
  <a href="#plan"><span aria-hidden="true">■</span>Plan</a>
  <a href="#house"><span aria-hidden="true">▲</span>House</a>
</nav>`,
    'style.css': `.bar { background: #e8d9ba; }`
  },
    show: ['style.css'], lock: ['index.html'], widths: [280, 640], w: 340, h: 160,
    goals: [
    { t: 'All three are next to each other and equally wide, at every width', js: `return [300, 600].every(function (w) { return at(w, function () { var L = all('.bar a').map(function (e) { return box(e); }); return Math.abs(L[0].y - L[1].y) < 1 && Math.abs(L[0].w - L[1].w) < 2 && Math.abs(L[1].w - L[2].w) < 2 && L[2].r > box('.bar').r - 30; }); });` },
    { t: 'The sign is above the word, both centred', js: `return all('.bar a').every(function (a) { var s = box(a.querySelector('span')), r = box(a); return Math.abs((s.x + s.w / 2) - (r.x + r.w / 2)) < 2 && r.h >= 44; }) && css('.bar a', 'flex-direction') === 'column';` },
    { t: 'The text can be read (4.5), and the active entry looks different', js: `return all('.bar a').every(function (a) { return con(a) >= 4.5; }) && (css('.bar .on', 'background-color') !== css('.bar a:not(.on)', 'background-color') || css('.bar .on', 'font-weight') !== css('.bar a:not(.on)', 'font-weight'));` }
  ],
    solution: `=== style.css
.bar { display: flex; gap: 4px; background: #e8d9ba; padding: 6px; border-radius: 14px; }
.bar a {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 4px;
  color: #2e241b;
  text-decoration: none;
  border-radius: 10px;
}
.bar .on { background: #17695f; color: white; font-weight: 600; }`
  }
});
