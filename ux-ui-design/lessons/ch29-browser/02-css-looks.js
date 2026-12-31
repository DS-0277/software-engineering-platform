window.LESSONS.push({
  id: 'css-looks',
  title: 'CSS: how things look',
  summary: 'Selectors, colour and type.',
  sections: [
    {
      heading: 'Rules, not paintbrushes',
      html: `
<p>In Figma, you click on a thing and give it a colour. In CSS, you write a <b>rule</b>: <i>"All buttons are teal."</i> From then on, that's true for the first button and for the thousandth.</p>
`,
      examples: [
        { caption: 'A rule', noRun: true, lang: 'css', code: `button {
  background: #17695f;
  color: white;
}` }
      ]
    },
    {
      heading: 'The parts of a rule',
      html: `
<p>In front is the <b>selector:</b> whom does it concern? In the curly brackets, there are <b>declarations:</b> property, colon, value, semicolon. If the semicolon's missing, the browser says nothing and simply leaves the next line out. That's mistake number one for everybody.</p>
`
    },
    {
      heading: 'Whom does it concern?',
      html: `
<div class="tbl"><table><tr><th>Selector</th><th>Means</th></tr><tr><td><code>button</code></td><td>all buttons</td></tr><tr><td><code>.facts</code></td><td>everything with <code>class="facts"</code></td></tr><tr><td><code>.card h2</code></td><td>every <code>h2</code> <b>inside</b> a card</td></tr><tr><td><code>button:hover</code></td><td>the button, while the mouse is over it</td></tr><tr><td><code>#menu</code></td><td>the one thing with <code>id="menu"</code> (rather avoid it)</td></tr></table></div>
<p><b>Classes</b> are the most important ones for you. They're like the names of components in Figma, and it's best if they're even called the same.</p>
`
    },
    {
      heading: 'Who wins?',
      html: `
<p>If two rules want different things, there are two questions: which is <b>more exact</b> (<code>.facts</code> beats <code>p</code>)? If they're equally exact: which one comes <b>later</b>? And some things are <b>passed on:</b> if you set the font on <code>body</code>, all the text inside has it. Distances and borders aren't passed on.</p>
<p>In the browser's inspector, you see all the rules for an element, and the losers are crossed out. That saves you guessing.</p>
`
    },
    {
      heading: 'The type',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Type that can be read', noRun: true, lang: 'css', code: `body {
  font-family: system-ui, sans-serif;
  font-size: 1.0625rem;   /* 17 px, but grows with the user's setting */
  line-height: 1.5;       /* without a unit: 1.5 times the size */
}
p { max-width: 65ch; }    /* at most about 65 characters per line */` }
      ]
    },
    {
      heading: 'Units for designers',
      html: `
<p><b><code>px</code>:</b> a fixed size, good for borders. <b><code>rem</code>:</b> 1 rem is the size that the user has set in the browser, usually 16 px. Good for text, because it then grows along. <b><code>ch</code>:</b> the width of a zero, good for line lengths. <b><code>%</code></b> and <b><code>fr</code>:</b> shares of the space.</p>
`,
      tip: 'Write text sizes in <code>rem</code>. Whoever has set larger letters in the browser gets them. With <code>px</code>, that setting is ignored.'
    }
  ],
  exercises: [
    {
      id: 'css-looks-1',
      title: 'Who wins?',
      instructions: `<p>All three sailings should be ink-coloured, only the cancelled one red and crossed out. Something's in the way. Change only the CSS.</p>`,
      kind: 'live',
      files: {
      'index.html': `<ul class="sailings">
  <li>09:40 Alder</li>
  <li class="cancelled">10:15 Tern, cancelled</li>
  <li>11:30 Rowan</li>
</ul>`,
      'style.css': `.cancelled {
  color: #a5321f
  text-decoration: line-through;
}
.sailings li {
  color: #b9a88a;
}`
    },
      show: ['style.css'], lock: ['index.html'], w: 340, h: 180,
      goals: [
      { t: 'The normal sailings can be read: contrast at least 7', js: `return con(all('li')[0]) >= 7;` },
      { t: 'The cancelled one is red', js: `return css('.cancelled', 'color') === 'rgb(165, 50, 31)';` },
      { t: 'The cancelled one is crossed out', js: `return /line-through/.test(css('.cancelled', 'text-decoration-line'));` },
      { t: 'No <code>!important</code>', js: `return !has(/!important/) && css('.cancelled', 'color') === 'rgb(165, 50, 31)';` }
    ],
      hint: 'Two problems. A semicolon\'s missing after <code>#a5321f</code>. And <code>.sailings li</code> is more exact than <code>.cancelled</code>: write <code>.sailings .cancelled</code>.',
      solution: `=== style.css
.sailings li {
  color: #2e241b;
}
.sailings .cancelled {
  color: #a5321f;
  text-decoration: line-through;
}`
    },
    {
      id: 'css-looks-2',
      title: 'Which unit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['rem', 'px', 'ch'],
      items: [
      { text: 'The size of running text', bucket: 'rem', why: 'Grows with the setting.' },
      { text: 'A thin line around a card', bucket: 'px', why: 'Should stay thin.' },
      { text: 'The longest line of a text', bucket: 'ch', why: 'Counted in characters.' },
      { text: 'The size of the heading', bucket: 'rem', why: 'Also text.' },
      { text: '"At most 65 characters"', bucket: 'ch', why: 'Exactly for that.' },
      { text: 'The border of the focus frame, 3 thick', bucket: 'px', why: 'A fixed line.' }
    ]
    },
    {
      id: 'css-looks-3',
      title: 'The colour doesn\'t change',
      instructions: `<p>You've written <code>.price { color: red; }</code>, and the price stays black. What first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write !important behind it', why: 'Wins today, and causes a war tomorrow.' },
      { text: 'Look in the inspector to see which rule wins, and why', why: 'Then you know instead of guessing.' },
      { text: 'Reload the page twenty times', why: 'Sometimes helps, usually doesn\'t.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does the selector <code>.facts</code> mean?', options: ['Everything with <code>class="facts"</code>', 'Every element called <code>&lt;facts&gt;</code>', 'All paragraphs that contain numbers, prices, or other facts about the ferry'], answer: 0, explain: 'The dot stands for a class.' },
    { q: 'Why write text sizes in <code>rem</code>?', options: ['The page then loads faster on slow phones, since <code>rem</code> is shorter than a number of pixels', 'Because <code>px</code> is forbidden', 'Because they then grow with the user\'s setting'], answer: 2, explain: '1 rem is the size set in the browser.' },
    { q: 'A line is ignored. What do you check first?', options: ['Whether the computer is new enough', 'Whether the semicolon\'s missing in the line before', 'Whether the colour suits the brand'], answer: 1, explain: 'Mistake number one, for everybody.' }
  ],
  project:
  {
    id: 'css-looks-p',
    title: 'Dress your page',
    instructions: `<p>Give this page a look, in your colours.</p>`,
    kind: 'live',
    files: {
    'index.html': `<h1>Lime Street 4</h1>
<p class="lead">Who takes the bins out?</p>
<h2>Today</h2>
<p>Alex, paper. The lorry comes at 7 in the morning, so please put the bin out in the evening.</p>
<button>I've done it</button>`,
    'style.css': `body {
}`
  },
    show: ['style.css'], w: 340, h: 380,
    goals: [
    { t: 'A background of your own, and all the text can be read (4.5)', js: `return has(/body\\s*\\{[^}]*background/) && ['h1', '.lead', 'h2', 'button'].every(function (s) { return con(s) >= 4.5; });` },
    { t: 'Three clear sizes: <code>h1</code> larger than <code>h2</code>, <code>h2</code> larger than the text', js: `return num('h1', 'font-size') >= num('h2', 'font-size') * 1.2 && num('h2', 'font-size') > num('p', 'font-size') && /h1\\s*\\{[^}]*font-size/.test(src('style.css'));` },
    { t: 'Text sizes in <code>rem</code>', js: `return has(/font-size:\\s*[\\d.]+rem/);` },
    { t: 'The button is at least 44 high and has its own colour', js: `return box('button').h >= 44 && !/240, 240, 240|239, 239, 239/.test(css('button', 'background-color'));` }
  ],
    solution: `=== style.css
body {
  background: #f1ecd9;
  color: #2b2320;
  font-size: 1.0625rem;
  line-height: 1.5;
}
h1 { font-size: 2rem; line-height: 1.2; margin: 0; }
h2 { font-size: 1.25rem; }
.lead { color: #48691f; font-weight: 600; }
button {
  font: inherit;
  font-weight: 600;
  background: #48691f;
  color: white;
  border: 0;
  border-radius: 12px;
  padding: 12px 20px;
}`
  }
});
