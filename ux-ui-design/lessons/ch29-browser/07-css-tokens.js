window.LESSONS.push({
  id: 'css-tokens',
  title: 'Tokens in CSS',
  summary: 'Variables, themes and dark mode.',
  sections: [
    {
      heading: 'The night plan',
      html: `
<p>The machine at pier 1 is too bright at 5 in the morning. In Chapter 27, you gave the colours a second value for the night. In the browser, it works exactly the same way: with <b>CSS variables</b> (custom properties).</p>
`
    },
    {
      heading: 'How it\'s written',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Day, night, and by hand', noRun: true, lang: 'css', code: `:root {
  color-scheme: light dark;
  --ground: #f6ecd8;
  --text: #2e241b;
}

@media (prefers-color-scheme: dark) {
  :root { --ground: #1d1914; --text: #f1e4cb; }
}

body { background: var(--ground); color: var(--text); }` }
      ]
    },
    {
      heading: 'Line by line',
      html: `
<ul><li><b>Two hyphens</b> in front of the name: that makes it a variable of your own.</li><li><b><code>var(--ground)</code></b> fetches the value.</li><li><b><code>:root</code></b> is the whole page. But you can also set variables for a <b>single area:</b> <code>.campaign { --accent: #a5321f; }</code> and everything in it follows.</li><li><b><code>color-scheme: light dark</code></b> tells the browser to darken scroll bars and form fields as well.</li></ul>
<p>A newer short form is <code>light-dark(#f6ecd8, #1d1914)</code>: both values in one line. All major browsers have understood it since 2024.</p>
`
    },
    {
      heading: 'A switch in the app',
      html: `
<p>Many want to choose themselves: <i>light, dark, like the device</i>. For that, a setting writes an attribute on the page, and the CSS listens: <code>[data-theme="dark"] { --ground: #1d1914; }</code>. <b>"Like the device" should be the default.</b></p>
`
    },
    {
      heading: 'Also for distances',
      html: `
<p><code>--space-m: 16px; --corner: 12px;</code> The same names as in Figma. If the staff app is to be tighter: <code>.dense { --space-m: 10px; }</code>. One line, all distances.</p>
`,
      tip: 'Look for the last hard-coded colours before you switch to night: search for <code>#</code> in the CSS. Whatever isn\'t in <code>:root</code> will shine white tonight.'
    }
  ],
  exercises: [
    {
      id: 'css-tokens-1',
      title: 'The page at night',
      instructions: `<p>By day, the page works. Give it a night. Use variables, and only change their values in the dark.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="card">
  <b>Tern, 10:15</b>
  <p>Pier 1, 9 places free</p>
  <button>Buy ticket</button>
</div>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; }
.card { background: #e8d9ba; padding: 16px; border-radius: 12px; }
button { font: inherit; border: 0; border-radius: 10px; padding: 12px 20px; background: #17695f; color: #fff6e6; }`
    },
      show: ['style.css'], lock: ['index.html'], w: 340, h: 220,
      goals: [
      { t: 'By day, everything looks as before', js: `return css('body', 'background-color') === 'rgb(246, 236, 216)' && css('button', 'background-color') === 'rgb(23, 105, 95)';`, keep: true },
      { t: 'At night, the ground is dark and the card a little lighter than it', js: `return dark(function () { var L = function (s) { var c = css(s, 'background-color').match(/\\d+/g).map(Number); return c[0] + c[1] + c[2]; }; return L('body') < 180 && L('.card') > L('body') + 10 && L('.card') < 330; });` },
      { t: 'At night, text and button can be read (4.5)', js: `return dark(function () { return con('p') >= 4.5 && con('button') >= 4.5 && css('body', 'background-color') !== 'rgb(246, 236, 216)'; });` },
      { t: 'The parts use only variables: hex values exist only in the variables', js: `return !/(background|[^-]color)\\s*:\\s*#/.test(src('style.css')) && has(/var\\(--/);` }
    ],
      hint: 'Variables <code>--ground, --card, --text, --accent, --on-accent</code> in <code>:root</code>, then <code>@media (prefers-color-scheme: dark) { :root { ... } }</code> with the night values, for example #1d1914, #322a21, #f1e4cb, #7cc7b8, #1d1914.',
      solution: `=== style.css
:root {
  --ground: #f6ecd8;
  --card: #e8d9ba;
  --text: #2e241b;
  --accent: #17695f;
  --on-accent: #fff6e6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --ground: #1d1914;
    --card: #322a21;
    --text: #f1e4cb;
    --accent: #7cc7b8;
    --on-accent: #1d1914;
  }
}
body { background: var(--ground); color: var(--text); }
.card { background: var(--card); padding: 16px; border-radius: 12px; }
button { font: inherit; border: 0; border-radius: 10px; padding: 12px 20px; background: var(--accent); color: var(--on-accent); }`
    },
    {
      id: 'css-tokens-2',
      title: 'Marketing wants the summer page in orange',
      instructions: `<p>Only this one page, for six weeks. What's the smallest solution?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Change --accent in :root', why: 'Then the ticket machine\'s orange too.' },
      { text: 'Copy the stylesheet and replace all the greens', why: 'From then on, there are two of everything.' },
      { text: '.summer { --accent: #a5321f; } on this page', why: 'One line, and it\'s easy to remove again.' }
    ],
      answer: 2
    },
    {
      id: 'css-tokens-3',
      title: 'What belongs in a variable?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Variable', 'Value at the spot'],
      items: [
      { text: 'The colour of the accent', bucket: 'Variable', why: 'Used everywhere, changes at night.' },
      { text: 'The medium distance', bucket: 'Variable', why: 'A shared decision.' },
      { text: 'max-width: 65ch for running text', bucket: 'Value at the spot', why: 'Only here.' },
      { text: 'The corner of cards', bucket: 'Variable', why: 'Every theme may have its own.' },
      { text: 'aspect-ratio: 16 / 9 for one picture', bucket: 'Value at the spot', why: 'Belongs to the picture.' }
    ]
    }
  ],
  quiz: [
    { q: 'How do you fetch the value of a CSS variable?', options: ['<code>$accent</code>', '<code>var(--accent)</code>', '<code>get("accent")</code>, provided that the variable was set in the same file further up'], answer: 1, explain: 'Set with <code>--accent: ...</code>, fetch with <code>var()</code>.' },
    { q: 'What asks whether the device is set to dark?', options: ['<code>@media (prefers-color-scheme: dark)</code>', '<code>@media (time: night)</code>', '<code>@container (light: off)</code>, in combination with the brightness of the room around it'], answer: 0, explain: 'Then change only the values of the variables.' },
    { q: 'An area should have another accent colour. What\'s the simplest?', options: ['A new stylesheet for this area alone, with all of the rules from the first one in it', 'Change every button in it by hand', 'Set the variable <code>--accent</code> anew on this area'], answer: 2, explain: 'Everything inside follows.' }
  ],
  project:
  {
    id: 'css-tokens-p',
    title: 'Two themes for your page',
    instructions: `<p>Give this page day, night, and an area of its own with another accent colour.</p>`,
    kind: 'live',
    files: {
    'index.html': `<h1>Lime Street 4</h1>
<p>Alex takes the paper out.</p>
<button>I've done it</button>
<section class="party">
  <h2>Summer party</h2>
  <button>I'm coming</button>
</section>`,
    'style.css': `button { font: inherit; padding: 12px 20px; }`
  },
    show: ['style.css'], lock: ['index.html'], w: 340, h: 340,
    goals: [
    { t: 'At least four variables in <code>:root</code>', js: `return (src('style.css').match(/:root\\s*\\{([^}]*)\\}/) || ['', ''])[1].split('--').length > 4;` },
    { t: 'The party has another accent colour, through the variable', js: `return css('.party button', 'background-color') !== css('body > button', 'background-color') && /\\.party\\s*\\{[^}]*--/.test(src('style.css'));` },
    { t: 'At night, the ground is dark, and everything can be read', js: `return dark(function () { var c = css('body', 'background-color').match(/\\d+/g).map(Number); return c[0] + c[1] + c[2] < 200 && ['h1', 'p', 'body > button', '.party h2', '.party button'].every(function (s) { return con(s) >= 4.5; }); });` },
    { t: 'By day, everything can be read as well', js: `return ['h1', 'p', 'body > button', '.party h2', '.party button'].every(function (s) { return con(s) >= 4.5; }) && has(/prefers-color-scheme/);` }
  ],
    solution: `=== style.css
:root {
  --ground: #f1ecd9;
  --text: #2b2320;
  --accent: #48691f;
  --on-accent: #fffaf0;
}
.party { --accent: #8a3a5a; }
@media (prefers-color-scheme: dark) {
  :root { --ground: #1c1a14; --text: #efe6cf; --accent: #b7d08b; --on-accent: #1c1a14; }
  .party { --accent: #eab3c8; }
}
body { background: var(--ground); color: var(--text); }
button { font: inherit; padding: 12px 20px; border: 0; border-radius: 12px; background: var(--accent); color: var(--on-accent); }`
  }
});
