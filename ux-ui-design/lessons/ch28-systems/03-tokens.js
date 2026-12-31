window.LESSONS.push({
  id: 'tokens',
  title: 'Design tokens',
  summary: 'Names in three levels, and the shared file format.',
  sections: [
    {
      heading: 'A value on its journey',
      html: `
<p>The teal is in Figma. It's on the website, in the iPhone app, in the Android app and on the ticket machine. Five places, five kinds of code. If somebody changes it, five people have to know.</p>
<p><b>Design tokens</b> are decisions stored as data: name and value, once, in a file. From this file, a tool makes the right code for each place.</p>
`
    },
    {
      heading: 'Three levels',
      html: `
<div class="tbl"><table><tr><th>Level</th><th>Other names</th><th>Example</th><th>Who uses it</th></tr><tr><td><b>1. Paint pots</b></td><td>primitive, global</td><td><code>teal-700 = #17695f</code></td><td>only level 2</td></tr><tr><td><b>2. Tasks</b></td><td>semantic, alias</td><td><code>accent = teal-700</code></td><td>designers and developers, every day</td></tr><tr><td><b>3. Parts</b></td><td>component tokens</td><td><code>button-main-fill = accent</code></td><td>only the component itself</td></tr></table></div>
<p>Start with <b>two</b>. The third only pays off if single parts need their own values, for example for several brands.</p>
`
    },
    {
      heading: 'The shared file format',
      html: `
<p>For a long time, every tool had its own way of writing it. Since October 2025, there's been a first stable version of a <b>common format</b> for design tokens. It comes from a <b>community group</b> at the W3C, so it isn't an official W3C standard like CSS, but many tools support it. (Checked in December 2026.) It looks like this:</p>
`,
      examples: [
        { caption: 'tokens.json', noRun: true, lang: 'json', code: `{
  "color": {
    "$type": "color",
    "teal-700": { "$value": { "colorSpace": "srgb", "components": [0.09, 0.41, 0.37], "hex": "#17695f" } },
    "accent": { "$value": "{color.teal-700}", "$description": "Buttons, links, focus" }
  },
  "space": {
    "$type": "dimension",
    "m": { "$value": { "value": 16, "unit": "px" } }
  }
}` }
      ]
    },
    {
      heading: 'Reading the file',
      html: `
<p>You don't have to write it, but you should be able to read it: <b><code>$value</code></b> is the value, <b><code>$type</code></b> the kind, <b><code>$description</code></b> the explanation. Curly brackets mean "take it from there". A tool such as <b>Style Dictionary</b> then turns it into CSS, Swift and Kotlin.</p>
`
    },
    {
      heading: 'What becomes a token?',
      html: `
<p>Colours, distances, corners, sizes of letters, shadows, durations. <b>Not:</b> every single number. The position of the lighthouse in the picture is no decision that others share.</p>
`,
      tip: 'If you feel like saying "that\'s 16 as usual", then "as usual" is a token.'
    }
  ],
  exercises: [
    {
      id: 'tokens-1',
      title: 'Three levels in CSS',
      instructions: `<p>Tokens in the browser are CSS variables. Build the chain: a paint pot <code>--teal-700</code>, a task <code>--accent</code> that points to it, and the button and link that use only the task. No more hex values outside <code>:root</code>.</p>`,
      kind: 'live',
      files: {
      'index.html': `<p>Tern, 10:15. <a href="#x">Other sailings</a></p>
<button>Buy ticket</button>`,
      'style.css': `:root {
  --teal-700: #17695f;
}
body { font: 17px system-ui, sans-serif; padding: 16px; }
a { color: #17695f; }
button { font: inherit; border: 0; border-radius: 10px; padding: 12px 20px; color: white; background: #17695f; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 180,
      goals: [
      { t: 'There\'s a task <code>--accent</code> that points to the paint pot', js: `return has(/--accent\\s*:\\s*var\\(\\s*--teal-700\\s*\\)/);` },
      { t: 'The button uses the task', js: `return /button\\s*\\{[^}]*background[^;}]*var\\(\\s*--accent\\s*\\)/.test(src('style.css')) && css('button', 'background-color') === 'rgb(23, 105, 95)';` },
      { t: 'The link uses the task', js: `return /(^|\\})\\s*a\\s*\\{[^}]*color\\s*:\\s*var\\(\\s*--accent\\s*\\)/.test(src('style.css')) && css('a', 'color') === 'rgb(23, 105, 95)';` },
      { t: 'The value <code>#17695f</code> exists only once', js: `return (src('style.css').match(/#17695f/gi) || []).length === 1 && has(/--accent/);` }
    ],
      hint: 'In <code>:root</code> add <code>--accent: var(--teal-700);</code>. Then <code>color: var(--accent)</code> and <code>background: var(--accent)</code>.',
      solution: `=== style.css
:root {
  --teal-700: #17695f;
  --accent: var(--teal-700);
}
body { font: 17px system-ui, sans-serif; padding: 16px; }
a { color: var(--accent); }
button { font: inherit; border: 0; border-radius: 10px; padding: 12px 20px; color: white; background: var(--accent); }`
    },
    {
      id: 'tokens-2',
      title: 'Which level?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paint pot', 'Task', 'Part'],
      items: [
      { text: 'red-700', bucket: 'Paint pot', why: 'The colour itself.' },
      { text: 'danger', bucket: 'Task', why: 'What for.' },
      { text: 'button-danger-fill', bucket: 'Part', why: 'Only for this component.' },
      { text: 'surface', bucket: 'Task', why: 'Ground of cards.' },
      { text: 'size-300 = 18', bucket: 'Paint pot', why: 'Only a step on the scale.' },
      { text: 'card-radius', bucket: 'Part', why: 'Only for the card.' }
    ]
    },
    {
      id: 'tokens-3',
      title: '"Do we need the third level?"',
      instructions: `<p>Theo's setting up the tokens for Lantern Ferries: one brand, four products.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Not yet. Two levels are enough, until a part needs its own values', why: 'Start small.' },
      { text: 'One level\'s enough', why: 'Then no dark mode is possible.' },
      { text: 'Yes, all three, it\'s more complete', why: '400 names that nobody knows by heart.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is a design token?', options: ['A design decision with a name, stored as data', 'A coin with which you pay for design tools', 'A small picture that is shown in the app\'s shop next to the name of the company'], answer: 0, explain: 'Name, value, and what it\'s for.' },
    { q: 'What does <code>accent = {teal-700}</code> mean?', options: ['<code>accent</code> is an exact copy that will never change again', '<code>accent</code> takes its value from the paint pot <code>teal-700</code>', 'Both are mixed'], answer: 1, explain: 'If the pot changes, the task follows.' },
    { q: 'What\'s the status of the common format for tokens?', options: ['An official ISO standard that has to be followed by law in Europe since 2025', 'There\'s none, each tool still does it in its own way', 'A stable version by a W3C community group, not an official W3C standard'], answer: 2, explain: 'Since October 2025.' }
  ],
  project:
  {
    id: 'tokens-p',
    title: 'Your token file',
    instructions: `<p>Write your tokens in two levels.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Paint pots: at least 5', placeholder: '...', rows: 4 }, { label: 'Tasks: at least 6, each pointing to a paint pot', placeholder: '...', rows: 4 }, { label: 'Distances and corners', placeholder: '...', rows: 4 }, { label: 'Descriptions of the three most important ones', placeholder: '...', rows: 4 }, { label: 'What did you deliberately not make a token?', placeholder: '...', rows: 4 }],
    checklist: ['Every task points to a paint pot, and no screen uses a paint pot'],
    model: `<p><b>Pots:</b> moss-700 #48691f, sand-100 #f4ecdc, brown-900 #2b2320, red-700 #a5321f, blue-600 #2f6791.</p>
<p><b>Tasks:</b> <code>accent</code> = moss-700, <code>surface</code> = sand-100, <code>text</code> = brown-900, <code>missed</code> = red-700, <code>paper-bin</code> = blue-600, <code>focus</code> = brown-900.</p>
<p><b>Distances:</b> s 8, m 16, l 24. <b>Corner:</b> card 12.</p>
<p><b><code>missed</code>:</b> only for a bin that's still outside in the evening.</p>
<p><b>No token:</b> size of the drawing in the welcome.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
