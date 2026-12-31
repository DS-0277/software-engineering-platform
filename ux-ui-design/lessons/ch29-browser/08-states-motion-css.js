window.LESSONS.push({
  id: 'states-motion-css',
  title: 'States and motion',
  summary: 'Focus, transitions and reduced motion. You build the ticket card.',
  sections: [
    {
      heading: 'The finishing touches',
      html: `
<p>Noor's drawing has five states for the button. The website has one. "What happens when I go over it with the mouse?" "Nothing." "And with the keyboard?" "Then you don't see where you are." Ten lines of CSS separate a drawing from something that feels alive.</p>
`
    },
    {
      heading: 'Motion in one line',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Soft instead of sudden', noRun: true, lang: 'css', code: `button {
  transition: background .15s ease-out, transform .15s ease-out;
}` }
      ]
    },
    {
      heading: 'What moves smoothly',
      html: `
<p>Say <b>what</b> moves (<code>background</code>), <b>how long</b> (<code>.15s</code>) and <b>how</b> (<code>ease-out</code>). Don't write <code>transition: all</code>: then things move that you never thought of. <b><code>transform</code></b> (move, scale, turn) and <b><code>opacity</code></b> run smoothly even on cheap phones. If you move <code>width</code>, <code>height</code> or <code>top</code>, the browser has to recalculate the page for every frame.</p>
`
    },
    {
      heading: 'Respect for people who get dizzy',
      html: `
<p></p>
`,
      examples: [
        { caption: 'Little motion wanted', noRun: true, lang: 'css', code: `@media (prefers-reduced-motion: reduce) {
  * { transition-duration: .01ms !important; animation-duration: .01ms !important; }
}` }
      ]
    },
    {
      heading: 'What that means',
      html: `
<p>In this one case, <code>!important</code> is allowed: the wish of the person weighs more than ours. Fading instead of flying is usually fine too.</p>
`
    },
    {
      heading: 'Two rules about focus',
      html: `
<ol><li><b>Never write <code>outline: none</code></b> without something better in its place.</li><li><b><code>:focus-visible</code></b> instead of <code>:focus</code>: the browser then decides when it's useful.</li></ol>
`,
      tip: 'Put the mouse away for one minute and use your page only with Tab, Enter and Space. You\'ll find more in that minute than in an hour of looking.'
    }
  ],
  exercises: [
    {
      id: 'states-motion-css-1',
      title: 'The ticket card, complete',
      instructions: `<p>The great finale: build Noor's card. Everything from this chapter comes together. Take your time.</p>`,
      kind: 'live',
      files: {
      'index.html': `<article class="ticket">
  <div class="info">
    <h2>Tern</h2>
    <p>Friday, 10:15, pier 1</p>
  </div>
  <b class="price">$18</b>
  <button>Buy ticket</button>
</article>`,
      'style.css': `:root {
  --card: #e8d9ba;
  --text: #2e241b;
  --accent: #17695f;
  --accent-dark: #0f4f47;
  --on-accent: #fff6e6;
}
* { box-sizing: border-box; }
h2, p { margin: 0; }
button { font: inherit; }`
    },
      show: ['style.css'], lock: ['index.html'], widths: [280, 700], w: 380, h: 260, tree: true,
      goals: [
      { t: 'The card: ground from the variable, at least 16 of padding, round corners', js: `return css('.ticket', 'background-color') === 'rgb(232, 217, 186)' && num('.ticket', 'padding-left') >= 16 && num('.ticket', 'border-top-left-radius') >= 8;` },
      { t: 'The price is on the right, next to the words, at 320 and at 640', js: `return [320, 640].every(function (w) { return at(w, function () { return box('.price').x >= box('.info').r - 1 && box('.price').y < box('.info').b && box('.ticket').r - box('.price').r < 40 || at(w, function () { return box('.price').x > box('h2').r && box('.price').y < box('.info').b; }); }); });` },
      { t: 'The button is at least 44 high, accent colour, readable', js: `return box('button').h >= 44 && css('button', 'background-color') === 'rgb(23, 105, 95)' && con('button') >= 4.5;` },
      { t: 'On the phone (320), the button goes across the whole card', js: `return at(320, function () { return box('button').w >= box('.ticket').w - 48; });` },
      { t: 'Hover: a darker colour', js: `return /rgb\\(15, 79, 71\\)/.test(hover('button', 'background-color'));` },
      { t: 'Focus: an outline of at least 2 with some distance', js: `return parseFloat(focus('button', 'outline-width')) >= 2 && focus('button', 'outline-style') === 'solid' && has(/:focus-visible/);` },
      { t: 'A soft change of the colour, and none when little motion is wanted', js: `return num('button', 'transition-duration') >= .1 && num('button', 'transition-duration') <= .4 && calm(function () { return num('button', 'transition-duration') < .02; });` }
    ],
      hint: '<code>.ticket { display: grid; grid-template-columns: 1fr auto; gap: 12px; }</code> and <code>button { grid-column: 1 / -1; }</code> make the layout. The rest is in this lesson, block by block.',
      solution: `=== style.css
:root {
  --card: #e8d9ba;
  --text: #2e241b;
  --accent: #17695f;
  --accent-dark: #0f4f47;
  --on-accent: #fff6e6;
}
* { box-sizing: border-box; }
h2, p { margin: 0; }
.ticket {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px 12px;
  background: var(--card);
  color: var(--text);
  padding: 20px;
  border-radius: 14px;
}
.price { font-size: 1.4rem; text-align: right; }
button {
  grid-column: 1 / -1;
  font: inherit;
  font-weight: 700;
  color: var(--on-accent);
  background: var(--accent);
  border: 0;
  border-radius: 10px;
  padding: 13px 20px;
  transition: background .15s ease-out;
}
button:hover { background: var(--accent-dark); }
button:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  button { transition-duration: .01ms; }
}`
    },
    {
      id: 'states-motion-css-2',
      title: 'Good or bad for smooth motion?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Runs smoothly', 'Can jerk'],
      items: [
      { text: 'transform: translateY(-4px)', bucket: 'Runs smoothly', why: 'Only moved, nothing is recalculated.' },
      { text: 'Making height grow', bucket: 'Can jerk', why: 'Everything below has to move along.' },
      { text: 'opacity from 0 to 1', bucket: 'Runs smoothly', why: 'Fading is light work.' },
      { text: 'Moving top and left', bucket: 'Can jerk', why: 'Take transform.' },
      { text: 'transform: scale(.98) when pressed', bucket: 'Runs smoothly', why: 'Small and quick.' }
    ]
    },
    {
      id: 'states-motion-css-3',
      title: '"The black frame when clicking is ugly, take it out"',
      instructions: `<p>That's what Priya says about the button. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Explain that it has to be like that', why: 'It doesn\'t. Not for mouse clicks.' },
      { text: 'outline: none', why: 'Then keyboard users see nothing at all.' },
      { text: ':focus-visible with a frame that suits us: visible with the keyboard, not with a click', why: 'Both are happy.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Which selector shows the focus frame only when it\'s useful?', options: ['<code>:hover</code>', '<code>:focus-visible</code>', '<code>:focus-only-for-people-who-need-it</code>, together with a setting in the operating system'], answer: 1, explain: 'For keyboard users, not for a click.' },
    { q: 'Which property moves smoothly, even on cheap phones?', options: ['<code>transform</code>', '<code>width</code>', '<code>margin-top</code>, provided that you set a long enough duration of at least two seconds'], answer: 0, explain: '<code>opacity</code> as well.' },
    { q: 'What does <code>prefers-reduced-motion</code> do?', options: ['It saves the battery by lowering the brightness of the screen', 'It makes all of the motion on a page twice as fast', 'It tells you that this person wants little motion'], answer: 2, explain: 'Then switch the durations to almost zero, or fade.' }
  ],
  project:
  {
    id: 'states-motion-css-p',
    title: 'Your part, alive',
    instructions: `<p>Take the page from the last lessons, or the bench above, and note what your part needs.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which part? Its five states in words', placeholder: '...', rows: 4 }, { label: 'The CSS for hover, pressed and focus', placeholder: '...', rows: 4 }, { label: 'What moves, how long, how?', placeholder: '...', rows: 4 }, { label: 'What happens when little motion is wanted?', placeholder: '...', rows: 4 }, { label: 'One minute with the keyboard only: what did you notice?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing important appears only on hover'],
    model: `<p><b>Button "I've done it".</b> Normal moss, hover darker, pressed 98%, focus dark frame with distance, disabled: doesn't exist, instead "Done by Alex".</p>
<p><code>button:hover { background: #385317; }</code> <code>button:active { transform: scale(.98); }</code> <code>button:focus-visible { outline: 3px solid #2b2320; outline-offset: 3px; }</code></p>
<p><b>Moves:</b> colour and size, 0.15 s, ease-out. <b>Little motion:</b> only the colour, at once.</p>
<p><b>Keyboard:</b> the tag "paper" was reachable with Tab, although it does nothing. Took it out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
