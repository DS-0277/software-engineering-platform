window.LESSONS.push({
  id: 'adapting',
  title: 'Screens that adapt',
  summary: 'Media queries, container queries and fluid sizes.',
  sections: [
    {
      heading: 'Three questions to the browser',
      html: `
<p>In Chapter 14, you decided <b>where</b> a layout breaks. Now you tell the browser. There are three tools:</p>
<ol><li><b>Fluid:</b> it stretches by itself (<code>fr</code>, <code>%</code>, <code>clamp</code>). Always the first choice.</li><li><b>Container query:</b> "How much space does <b>this card</b> have?"</li><li><b>Media query:</b> "How wide is the <b>screen</b>? Is it dark? Does the person want little motion?"</li></ol>
`
    },
    {
      heading: 'Small first',
      html: `
<p>Write the simple version for the narrow screen without any query. Then add with <code>min-width</code> what's possible <b>in addition</b> when there's more space. This is called <b>mobile first</b>. It results in less code, and the weakest phone gets the simplest version.</p>
`
    },
    {
      heading: 'Sizes that grow along: `clamp`',
      html: `
<p><code>clamp(minimum, wish, maximum)</code>. The wish contains <code>vw</code>: 1 vw is one hundredth of the width of the screen. <b>Always mix in some <code>rem</code></b> (<code>1rem + 2.5vw</code>): text made only from <code>vw</code> can't be enlarged by zooming properly, and then people with weak sight have a problem.</p>
`
    },
    {
      heading: 'Container queries: the card decides itself',
      html: `
<p>The sailing card is in the wide main part and in the narrow side column, on the <b>same</b> screen. A media query sees only the screen. A container query sees the place where the card is:</p>
`,
      examples: [
        { caption: 'The card asks for its own space', noRun: true, lang: 'css', code: `.place { container-type: inline-size; }

@container (min-width: 420px) {
  .card { display: flex; }
}` }
      ]
    },
    {
      heading: 'Since when can it be used?',
      html: `
<p>All major browsers have been able to do this since 2023. It suits components perfectly: the card brings its own rules with it, wherever it's placed.</p>
`
    },
    {
      heading: 'What a media query can also ask',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>What for</th></tr><tr><td><code>(prefers-color-scheme: dark)</code></td><td>dark appearance</td></tr><tr><td><code>(prefers-reduced-motion: reduce)</code></td><td>little motion wanted</td></tr><tr><td><code>(prefers-contrast: more)</code></td><td>stronger contrast wanted</td></tr><tr><td><code>(hover: hover)</code></td><td>is there a mouse?</td></tr><tr><td><code>print</code></td><td>for printing: tickets!</td></tr></table></div>
`,
      tip: 'Never test only 390, 768 and 1440. Pull slowly from 320 to 1600. The mistakes sit in between, where nobody has drawn.'
    }
  ],
  exercises: [
    {
      id: 'adapting-1',
      title: 'The card that knows its place',
      instructions: `<p>The same card twice: in the wide main part and in the narrow column. In the wide place, the price should stand on the right, next to the text. In the narrow one, below. Use a container query.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="wide"><div class="card"><div>Tern, 10:15<br>9 places free</div><b>$18</b></div></div>
<div class="narrow"><div class="card"><div>Alder, 09:40<br>30 places free</div><b>$12</b></div></div>`,
      'style.css': `.wide { width: 460px; }
.narrow { width: 200px; margin-top: 16px; }
.card { background: #e8d9ba; padding: 16px; border-radius: 12px; }`
    },
      show: ['style.css'], lock: ['index.html'], w: 520, h: 300,
      goals: [
      { t: 'In the wide place, the price stands on the right next to the text', js: `return box('.wide b').x > box('.wide .card div').r - 1 && box('.wide b').y < box('.wide .card div').b;` },
      { t: 'In the narrow place, the price stays below the text', js: `return box('.narrow b').y >= box('.narrow .card div').b - 1 && box('.wide b').y < box('.wide .card div').b;` },
      { t: 'A container query decides, not the screen', js: `return has(/container-type\\s*:\\s*inline-size|container\\s*:/) && has(/@container/) && !has(/@media/);` }
    ],
      hint: '<code>.wide, .narrow { container-type: inline-size; }</code> and <code>@container (min-width: 360px) { .card { display: flex; justify-content: space-between; } }</code>',
      solution: `=== style.css
.wide { width: 460px; }
.narrow { width: 200px; margin-top: 16px; }
.wide, .narrow { container-type: inline-size; }
.card { background: #e8d9ba; padding: 16px; border-radius: 12px; }
@container (min-width: 360px) {
  .card { display: flex; justify-content: space-between; align-items: center; }
}`
    },
    {
      id: 'adapting-2',
      title: 'Which tool?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fluid', 'Container query', 'Media query'],
      items: [
      { text: 'Columns that share the space', bucket: 'Fluid', why: '<code>fr</code> is enough.' },
      { text: 'The card is sometimes in the side column, sometimes in the main part', bucket: 'Container query', why: 'It asks for its place.' },
      { text: 'The person prefers dark', bucket: 'Media query', why: 'A question about the device.' },
      { text: 'On paper, without a menu', bucket: 'Media query', why: '<code>print</code>.' },
      { text: 'A heading that grows smoothly', bucket: 'Fluid', why: '<code>clamp</code>.' },
      { text: 'The same component on the website and in a narrow box on partners\' pages', bucket: 'Container query', why: 'The place decides.' }
    ]
    },
    {
      id: 'adapting-3',
      title: 'A designer delivers 390, 768 and 1440',
      instructions: `<p>At 1000, the menu overlaps the logo. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nobody has 1000', why: 'Half-width windows, tablets, zoom at 150%.' },
      { text: 'Draw another screen for 1000', why: 'And tomorrow for 1100?' },
      { text: 'Find the width where it starts, and set the break there', why: 'The content decides, not the device.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A card is once in a wide place and once in a narrow one, on the same screen. What helps?', options: ['A media query', 'A container query', 'Two different cards, one of them with the word "narrow" at the end of its name'], answer: 1, explain: 'It asks for the space in its place.' },
    { q: 'What does <code>clamp(1.5rem, 1rem + 2.5vw, 3rem)</code> do?', options: ['The size grows with the screen, but never below 1.5rem or above 3rem', 'It chooses one of three sizes at random', 'It shows three different headings, one of them for each kind of device that there is'], answer: 0, explain: 'Minimum, wish, maximum.' },
    { q: 'What does "mobile first" mean?', options: ['The phone version is published a few months before the version for computers', 'Only phones count', 'First the simple version for narrow screens, then additions for more space'], answer: 2, explain: 'With <code>min-width</code>.' }
  ],
  project:
  {
    id: 'adapting-p',
    title: 'A page from 280 to 1200',
    instructions: `<p>Make this page adapt: fluid heading, cards in as many columns as fit, and nothing sticks out.</p>`,
    kind: 'live',
    files: {
    'index.html': `<h1>Whose turn is it?</h1>
<div class="days">
  <article>Tuesday<br><b>Alex, paper</b></article>
  <article>Thursday<br><b>Jo, glass</b></article>
  <article>Friday<br><b>Sam, rest</b></article>
</div>
<p class="note">The lorry for paper comes at seven in the morning. Please put the bin out the evening before, with the handle towards the road.</p>`,
    'style.css': `* { box-sizing: border-box; }
.days { width: 600px; }
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }`
  },
    show: ['style.css'], lock: ['index.html'], widths: [280, 1200], w: 480, h: 360,
    goals: [
    { t: 'Nothing sticks out, from 280 to 1200', js: `return [280, 390, 700, 1200].every(function (w) { return at(w, function () { return !wide(); }); });` },
    { t: 'One column at 300, three at 900, with a gap', js: `return at(300, function () { var L = all('article').map(function (e) { return box(e); }); return L[1].y >= L[0].b + 8; }) && at(900, function () { var L = all('article').map(function (e) { return box(e); }); return Math.abs(L[0].y - L[2].y) < 1 && L[1].x >= L[0].r + 8; });` },
    { t: 'The heading grows with <code>clamp</code>', js: `return has(/clamp/) && at(1200, function () { return num('h1', 'font-size'); }) > at(300, function () { return num('h1', 'font-size'); }) + 4;` },
    { t: 'The lines of the note don\'t get longer than about 70 characters', js: `return at(1200, function () { return box('.note').w <= 700; });` }
  ],
    solution: `=== style.css
* { box-sizing: border-box; }
h1 { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 3rem); line-height: 1.15; }
.days { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }
.note { max-width: 65ch; }`
  }
});
