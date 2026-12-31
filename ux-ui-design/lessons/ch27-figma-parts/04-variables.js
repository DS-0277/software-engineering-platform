window.LESSONS.push({
  id: 'variables',
  title: 'Variables',
  summary: 'Colour, size and text with names.',
  sections: [
    {
      heading: '"Which teal is that?"',
      html: `
<p>Theo reads the hex value from the design: <code>#17695f</code>. In the code, it says <code>#176a5f</code>. Next door, there's <code>#18695f</code>. Nobody did anything wrong, everybody just typed. <b>Variables</b> give a value a name that everybody uses: <code>accent</code>. Then nobody has to ask any more.</p>
`
    },
    {
      heading: 'Four kinds',
      html: `
<ul><li><b>Colour:</b> <code>text</code>, <code>surface</code>, <code>accent</code>, <code>danger</code>.</li><li><b>Number:</b> distances, corners, sizes: <code>space-m = 16</code>, <code>radius-card = 12</code>.</li><li><b>Text:</b> words that appear in several places, or in several languages.</li><li><b>True or false:</b> show or hide something, important for prototypes.</li></ul>
`
    },
    {
      heading: 'Variable or style?',
      html: `
<div class="tbl"><table><tr><th></th><th>Variable</th><th>Style</th></tr><tr><td><b>Contains</b></td><td>one value</td><td>several values together</td></tr><tr><td><b>Good for</b></td><td>colours, distances, corners, words</td><td>text (font + size + line height), shadows, gradients</td></tr><tr><td><b>Can have modes</b> (light, dark)</td><td>yes</td><td>through the variables inside it</td></tr></table></div>
<p>You use both: a text style "Body" that takes its size from a variable.</p>
`
    },
    {
      heading: 'Names in two levels',
      html: `
<p>Beginners name a variable <code>teal-700</code>. That's a <b>paint pot</b>. Then comes a second name: <code>accent = teal-700</code>. That's a <b>task</b>. Screens only use tasks, never paint pots. Why? If the accent becomes plum one day, <code>accent</code> is still right. <code>teal-700</code> with a plum value in it would be a lie.</p>
<p>Chapter 28 goes deeper into this. There, the variables get their proper name: <b>design tokens</b>.</p>
<div class="home-box"><b>In Figma</b><p>Click on the empty canvas, then <b>"Variables"</b> on the right, and "Create variable". To use one: at a colour or a number, click on the small hexagon and choose the name.</p></div>
`,
      tip: 'Give every variable a description: "Accent: buttons, links, focus. Not for warnings." Figma shows it when you choose the colour, exactly when somebody needs it.'
    }
  ],
  exercises: [
    {
      id: 'variables-1',
      title: 'Put the ticket on variables',
      instructions: `<p>Everything here is typed in by hand. Connect it to the three variables: <code>accent</code>, <code>surface</code> and <code>quiet</code>. Then the values for once may be anything you like.</p>`,
      kind: 'frame',
      design: `var accent #17695f
var surface #e8d9ba
var quiet #5a4a38
s frame w=340 pad=16 gap=12 title="Sailing"
  t text "Tern, 10:15" size=22 weight=700
  p text "Pier 1, the Puffin" color=#5b4b39
  a frame fill=#e7d8b9 pad=14 radius=10 w=fill gap=4
    a1 text "9 of 60 places free" weight=700
    a2 text "Updated at 10:02" color=#594937 size=15
  b button "Buy ticket" fill=#186a60 w=fill
  k text "Other sailings" color=#16685e`,
      can: { p: ['color'], a: ['fill'], a2: ['color'], b: ['fill'], k: ['color'] }, vars: ['accent', 'surface', 'quiet'], check: ['contrast'],
      goals: [
      { t: 'Button and link use <code>accent</code>', f: function (s, h) { return (String(h.p('b', 'fill')) === String(h.v('accent')) && String(h.p('k', 'color')) === String(h.v('accent'))); } },
      { t: 'The card uses <code>surface</code>', f: function (s, h) { return (String(h.p('a', 'fill')) === String(h.v('surface'))); } },
      { t: 'Both quiet texts use <code>quiet</code>', f: function (s, h) { return (String(h.p('p', 'color')) === String(h.v('quiet')) && String(h.p('a2', 'color')) === String(h.v('quiet'))); } }
    ],
      hint: 'Choose the part, then the first colours in the list: they\'re the variables. Or type <code>$accent</code>.',
      solution: `b fill=$accent
k color=$accent
a fill=$surface
p color=$quiet
a2 color=$quiet`
    },
    {
      id: 'variables-2',
      title: 'Paint pot or task?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Paint pot', 'Task'],
      items: [
      { text: 'teal-700', bucket: 'Paint pot', why: 'Says what it looks like.' },
      { text: 'accent', bucket: 'Task', why: 'Says what for.' },
      { text: 'text-quiet', bucket: 'Task', why: 'What for.' },
      { text: 'sand-200', bucket: 'Paint pot', why: 'What it looks like.' },
      { text: 'space-card', bucket: 'Task', why: 'Where it\'s used.' },
      { text: 'gray-900', bucket: 'Paint pot', why: 'The colour itself.' }
    ]
    },
    {
      id: 'variables-3',
      title: 'Which variable does the screen use?',
      instructions: `<p>There's <code>teal-700</code> and <code>accent = teal-700</code>.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'accent', why: 'Then only one line changes.' },
      { text: 'The hex value, that\'s the most exact', why: 'And nobody knows any more what it\'s for.' },
      { text: 'teal-700, that\'s more exact', why: 'Then the change from teal to plum is work by hand.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s the advantage of a variable over a typed-in value?', options: ['One change works everywhere, and everybody speaks of the same name', 'It\'s displayed faster', 'It can\'t be changed any more once it has been created, so that nothing can go wrong'], answer: 0, explain: '<code>accent</code> instead of <code>#17695f</code>.' },
    { q: 'What\'s a better name for the colour of the warning text?', options: ['<code>red-700</code>', '<code>danger</code>', '<code>the-colour-for-errors-in-the-form-on-page-two-below-the-email-field</code>'], answer: 1, explain: 'The task, short.' },
    { q: 'When do you take a text style rather than a variable?', options: ['Never, since variables can do everything these days', 'For a single colour', 'When several values belong together: font, size, line height'], answer: 2, explain: 'And the values in it may come from variables.' }
  ],
  project:
  {
    id: 'variables-p',
    title: 'Your first ten variables',
    instructions: `<p>Write the table for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Colours: paint pots and tasks (at least 4 tasks)', placeholder: '...', rows: 4 }, { label: 'Distances: three or four steps with names', placeholder: '...', rows: 4 }, { label: 'Corners', placeholder: '...', rows: 4 }, { label: 'The description of the most important one: what for, what not for?', placeholder: '...', rows: 4 }, { label: 'Which words appear in more than one place?', placeholder: '...', rows: 4 }],
    checklist: ['No screen uses a paint pot directly'],
    model: `<div class="tbl"><table><tr><th>Task</th><th>Paint pot</th><th>What for</th></tr><tr><td><code>surface</code></td><td>sand-100</td><td>background</td></tr><tr><td><code>text</code></td><td>brown-900</td><td>everything you read</td></tr><tr><td><code>accent</code></td><td>moss-700</td><td>button, link</td></tr><tr><td><code>alarm</code></td><td>red-700</td><td>missed</td></tr></table></div>
<p><b>Distances:</b> s 8, m 16, l 24. <b>Corners:</b> 12.</p>
<p><b><code>alarm</code>:</b> only if somebody has to act. Not for "Delete".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
