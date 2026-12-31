window.LESSONS.push({
  id: 'no-mouse',
  title: 'Without a mouse',
  summary: 'Focus, order, shortcuts and target size.',
  sections: [
    {
      heading: 'The mouse is broken',
      html: `
<p>Priya's mouse has run out of battery. Priya tries the keyboard: Tab, Tab, Tab. Something's happening, but where? Nowhere on the page is there anything to see. Priya gives up after a minute.</p>
<p>For many people, that's every day: with a tremor, after a stroke, with a <b>switch</b> that's pressed with the head, with voice control. All these aids use the same way as the keyboard. <b>If the keyboard works, a great deal works.</b></p>
`
    },
    {
      heading: 'The focus has to be visible',
      html: `
<p>The <b>focus</b> is the place where the keyboard is right now. Browsers draw a frame around it. Designers have it removed because it "looks ugly", and that's like taking the pointer away from the mouse.</p>
<ul><li><b>Design it yourself:</b> 3 pixels thick, with some distance, in a colour with a contrast of at least 3 to 1.</li><li><b><code>:focus-visible</code></b> shows it with the keyboard and leaves it out for a mouse click. That's how you get your calm design all the same.</li><li><b>Never covered:</b> a sticky bar at the bottom mustn't lie on the focused field (WCAG 2.4.11).</li></ul>
`
    },
    {
      heading: 'The order',
      html: `
<p>Tab goes in the order of the <b>code</b>, not of the picture. If "Pay" is at the top in the code and only pushed down by CSS, the focus jumps like a flea. So draw the <b>order as numbers</b> onto your design and hand it over.</p>
<ul><li>A <b>dialog</b> takes the focus in, keeps it, and gives it back to the button that opened it.</li><li><b>"Skip to content"</b> as the very first link saves eight stops in the menu.</li><li><b>Escape</b> closes whatever lies on top.</li><li><b>No traps:</b> where you get in, you get out.</li></ul>
`
    },
    {
      heading: 'Shortcuts and targets',
      html: `
<p>Shortcuts are wonderful for Bea, who sells 300 tickets a day (Chapter 21). But single letters without Ctrl or Alt get in the way of voice control: whoever says "Rowan" presses R, O, W, A, N. So they have to be possible to switch off.</p>
<p>And for shaky hands: targets of <b>44 pixels and more</b>, with space between them.</p>
`,
      tip: 'Put the mouse in the drawer for ten minutes. It\'s the quickest accessibility test there is, and it costs nothing.'
    }
  ],
  exercises: [
    {
      id: 'no-mouse-1',
      title: 'Make the focus visible',
      instructions: `<p>Somebody removed the frame. Give buttons and links a clear focus, only for the keyboard, and put a "Skip to the sailings" link at the very beginning.</p>`,
      kind: 'live',
      files: {
      'index.html': `<nav><a href="#a">Home</a> <a href="#b">Islands</a> <a href="#c">Prices</a></nav>
<main id="sailings">
  <h1>Today</h1>
  <button>Buy ticket to Alder</button>
</main>`,
      'style.css': `* { outline: none; }
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
nav { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 12px; }
a { color: #17695f; padding: 8px 4px; }
button { font: inherit; min-height: 48px; padding: 8px 18px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      show: ['index.html', 'style.css'], w: 360, h: 260,
      goals: [
      { t: 'The button gets a frame of at least 3 pixels with the keyboard', js: `return parseFloat(focus('button', 'outline-width')) >= 3 && focus('button', 'outline-style') !== 'none';` },
      { t: 'Links get it too', js: `return parseFloat(focus('nav a', 'outline-width')) >= 3 && focus('nav a', 'outline-style') !== 'none';` },
      { t: 'The frame keeps a distance of at least 2 pixels', js: `return parseFloat(focus('button', 'outline-offset')) >= 2;` },
      { t: 'It\'s only for the keyboard: <code>:focus-visible</code>', js: `return has(/:focus-visible/);` },
      { t: 'The very first stop is a link that skips to the sailings', js: `var t = tabs()[0]; return !!t && t.tagName === 'A' && t.getAttribute('href') === '#sailings' && /skip/i.test(name(t));` }
    ],
      hint: 'Out with <code>* { outline: none; }</code>. Then <code>:focus-visible { outline: 3px solid #5c3559; outline-offset: 3px; }</code>. In the HTML at the very top: <code>&lt;a href="#sailings"&gt;Skip to the sailings&lt;/a&gt;</code>.',
      solution: `=== index.html
<a href="#sailings">Skip to the sailings</a>
<nav><a href="#a">Home</a> <a href="#b">Islands</a> <a href="#c">Prices</a></nav>
<main id="sailings">
  <h1>Today</h1>
  <button>Buy ticket to Alder</button>
</main>
=== style.css
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
nav { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 12px; }
a { color: #17695f; padding: 8px 4px; }
button { font: inherit; min-height: 48px; padding: 8px 18px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }
:focus-visible { outline: 3px solid #5c3559; outline-offset: 3px; }`
    },
    {
      id: 'no-mouse-2',
      title: 'A dialog opens. What happens with the focus?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Somebody presses "Cancel ticket" with Enter', 'The dialog opens and the focus goes into it', 'Tab moves only between the buttons of the dialog', 'Escape or "Keep ticket" closes it', 'The focus is on "Cancel ticket" again']
    },
    {
      id: 'no-mouse-3',
      title: '"The blue frame ruins the design"',
      instructions: `<p>Priya shows a screenshot. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Design our own frame in plum, and show it only with the keyboard', why: 'Beautiful and visible.' },
      { text: 'Let the letters get a bit bolder in the focus', why: 'Hardly to be seen.' },
      { text: 'Remove it. Whoever needs it can switch it on again in the browser', why: 'Nobody can do that.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is the focus?', options: ['The place where the keyboard is just now', 'The most important picture on the page', 'The sharpness of the photos in the header'], answer: 0, explain: 'Without a visible frame, you press blindly.' },
    { q: 'In what order does the Tab key move?', options: ['From large to small', 'In the order of the code', 'From left to right, as the page looks on the screen after CSS has arranged it'], answer: 1, explain: 'That\'s why the order belongs in the handover.' },
    { q: 'Why should single-letter shortcuts be possible to switch off?', options: ['They\'re bad for the keyboard', 'Nobody uses them', 'Voice control types letters, and then things happen that nobody wanted'], answer: 2, explain: '"Rowan" shouldn\'t delete anything.' }
  ],
  project:
  {
    id: 'no-mouse-p',
    title: 'Ten minutes without a mouse',
    instructions: `<p>Do one complete task on a website using only the keyboard.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which website, which task?', placeholder: '...', rows: 4 }, { label: 'Where did you lose sight of the focus?', placeholder: '...', rows: 4 }, { label: 'Did you get caught, or skip anything?', placeholder: '...', rows: 4 }, { label: 'How many times did you press Tab before the main content?', placeholder: '...', rows: 4 }, { label: 'Three repairs', placeholder: '...', rows: 4 }],
    checklist: ['I got to the end, or I know exactly where it stopped'],
    model: `<p><b>City library, renew a book.</b></p>
<p><b>Lost:</b> in the menu that opens on hover. <b>Caught:</b> in the cookie box, because Escape doesn't work. <b>Before the content:</b> 23 times Tab.</p>
<p><b>Repairs:</b> 1. "Skip to content". 2. A focus frame of our own. 3. The cookie box closes with Escape.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
