window.LESSONS.push({
  id: 'type-on-screens',
  title: 'Type on real screens',
  summary: 'Loading, variable fonts, users\' own size.',
  sections: [
    {
      heading: 'The text that jumps',
      html: `
<p>You open a page on the pier. First there's nothing. Then the text appears in one typeface. You begin to read. Then everything jumps, because the "right" typeface has arrived. Your thumb was just on its way to a button and hits another one.</p>
<p>In the design tool, the typeface is simply there. On the web, it first has to <b>come through the air</b>.</p>
`
    },
    {
      heading: 'What you ought to know as a designer',
      html: `
<ul><li><b>Every font is a file</b> of about 20 to 100 kilobytes. Four weights are four files.</li><li><b>Variable fonts</b> put all the weights (and sometimes widths) into <b>one</b> file. More freedom, less to load.</li><li><b>The fallback:</b> <code>font-family: "Lantern Sans", system-ui, sans-serif</code>. If the first isn't there, the next is taken. Choose one that's similarly wide, then it jumps less.</li><li><b><code>font-display: swap</code></b> shows the text in the fallback at once. Text that's visible is better than text that's beautiful.</li><li><b><code>woff2</code></b> is the format for the web today.</li></ul>
`
    },
    {
      heading: 'The most important size isn\'t yours',
      html: `
<p>Many people set the letters larger on their device. Henrik has 200%. If the design is made of fixed boxes, the text then runs out of them or gets cut off.</p>
<p>In CSS, that's why sizes are written in <b><code>rem</code></b> and not in <code>px</code>. <code>1rem</code> is "as large as the person's standard size", 16 pixels for most, 32 for Henrik. The guidelines for accessibility (WCAG) demand that text can be enlarged to 200% without anything getting lost.</p>
`
    },
    {
      heading: 'The live screen',
      html: `
<p>That was your first <b>live screen</b>: real HTML and CSS, not a drawing. You don't have to be able to program in order to design. But you should have seen how the material behaves. A carpenter who has never touched wood draws strange tables.</p>
<p>It's enough to read this much: <code>.card { ... }</code> describes everything that's called "card". Inside stand properties and values: <code>padding: 16px</code>. Change a value, and see what happens.</p>
`,
      tip: 'Set the letters on your own phone to the largest step for a day. You\'ll see your own app with different eyes.'
    }
  ],
  exercises: [
    {
      id: 'type-on-screens-1',
      title: 'Make it grow with Henrik',
      instructions: `<p>The card is built with fixed pixels. Change the CSS so that it grows along when someone enlarges the letters.</p>`,
      kind: 'live',
      files: {
      'index.html': `<section class="card">
  <h2>10:15 to Tern</h2>
  <p>Pier 1, arrives 11:30. Please be at the left ramp ten minutes before departure with your bicycles.</p>
</section>`,
      'style.css': `.card { background: #e8d9ba; border-radius: 10px; padding: 16px; height: 130px; overflow: hidden; }
h2 { font-size: 22px; margin: 0 0 6px; }
p { font-size: 13px; line-height: 16px; margin: 0; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 320,
      goals: [
      { t: 'The text is at least 16 pixels high at the normal setting', js: `return num('p', 'font-size') >= 16;` },
      { t: 'The heading and the text use rem (or em), no px', js: `return !/font-size:\\s*[\\d.]+px/.test(src('style.css')) && /font-size:\\s*[\\d.]+r?em/.test(src('style.css'));` },
      { t: 'The line height is comfortable (1.4 to 1.7) and has no unit', js: `var k = num('p', 'line-height') / num('p', 'font-size'); return k >= 1.39 && k <= 1.71 && !/line-height:\\s*[\\d.]+px/.test(src('style.css'));` },
      { t: 'At 200%, the text grows and nothing gets cut off', js: `var d = q('.card').ownerDocument.documentElement; var was = num('p', 'font-size'); d.style.fontSize = '200%'; var c = q('.card'), ok = num('p', 'font-size') > was * 1.8 && c.scrollHeight <= c.clientHeight + 1; d.style.fontSize = ''; return ok;` }
    ],
      hint: '22px are 1.375rem, 16px are 1rem. Remove <code>height</code>, then the card grows with its content.',
      solution: `=== style.css
.card { background: #e8d9ba; border-radius: 10px; padding: 1rem; }
h2 { font-size: 1.375rem; margin: 0 0 6px; }
p { font-size: 1rem; line-height: 1.5; margin: 0; }`
    },
    {
      id: 'type-on-screens-2',
      title: 'The typeface isn\'t there yet',
      instructions: `<p>Which behaviour is better at the pier?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Show nothing until the right typeface has arrived', why: 'Three seconds of an empty page.' },
      { text: 'Show the text at once in the system typeface and swap later', why: 'Readable straight away. With a similar fallback, it hardly jumps.' },
      { text: 'Load all nine weights beforehand', why: 'Then it takes even longer.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does 1rem mean?', options: ['One millimetre on the screen', 'The standard size that the person has set', 'The height of a capital letter in the typeface that\'s being used'], answer: 1, explain: '16 pixels for most people, more for Henrik.' },
    { q: 'What\'s the advantage of a variable font?', options: ['It changes its look by itself', 'It\'s supported by devices that don\'t have any other typefaces installed', 'All the weights in one file'], answer: 2, explain: 'Less to load, more freedom.' },
    { q: 'A card with text has a fixed height. What happens at 200%?', options: ['Text gets cut off or runs out', 'The letters stay small', 'Nothing, since the browser always adjusts the height of every box'], answer: 0, explain: 'Let boxes grow with their content.' }
  ],
  project:
  {
    id: 'type-on-screens-p',
    title: 'Set your device to large',
    instructions: `<p>Set the letters on your phone to the largest step and use three apps.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which three apps?', placeholder: '...', rows: 4 }, { label: 'What grew along, what didn\'t?', placeholder: '...', rows: 4 }, { label: 'What was cut off or overlapped?', placeholder: '...', rows: 4 }, { label: 'What was still well usable? What did they do differently?', placeholder: '...', rows: 4 }, { label: 'What do you take from it for your own design?', placeholder: '...', rows: 4 }],
    checklist: ['I set it back, or I liked it and left it'],
    model: `<p><b>Messages, weather, my bank.</b></p>
<p><b>Grew:</b> messages completely. Weather only in part: the figures stayed small. The bank: nothing at all.</p>
<p><b>Cut off:</b> in the weather app, "Precipitati...".</p>
<p><b>Well usable:</b> messages. The speech bubbles simply get higher. No box has a fixed height.</p>
<p><b>For me:</b> never give a box with text a fixed height. And I left it one step larger. It's nice!</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
