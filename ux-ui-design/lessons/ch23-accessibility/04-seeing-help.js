window.LESSONS.push({
  id: 'seeing-help',
  title: 'Seeing',
  summary: 'Zoom, contrast, large text.',
  sections: [
    {
      heading: 'Henrik\'s phone',
      html: `
<p>Henrik has set the letters on the phone to 200%. In the messages: wonderful. In the Lantern app: "Contin", "Pay n", and the price has disappeared completely. Between "sees everything" and "sees nothing" there's a very wide country, and most people with impaired sight live there.</p>
`
    },
    {
      heading: 'Four kinds of help people use',
      html: `
<ol><li><b>Larger letters</b> in the settings of the phone or browser. By far the most common. Your design must grow along.</li><li><b>Zoom:</b> the browser at 200% or 400%, or a magnifier that shows only a piece of the screen.</li><li><b>More contrast, inverted colours, dark mode.</b></li><li><b>A screen reader,</b> also for people who see a little and get tired quickly.</li></ol>
`
    },
    {
      heading: 'Four rules from WCAG, level AA',
      html: `
<div class="tbl"><table><tr><th>Rule</th><th>What it demands</th><th>How to check it</th></tr><tr><td>1.4.3 Contrast</td><td>text 4.5 to 1, large text 3 to 1</td><td>contrast checker</td></tr><tr><td>1.4.11 Non-text contrast</td><td>icons and edges of fields 3 to 1</td><td>the same</td></tr><tr><td>1.4.4 Resize text</td><td>200% without losing anything</td><td>browser settings, letter size 32 px</td></tr><tr><td>1.4.10 Reflow</td><td>at 400% zoom (that's 320 pixels wide) no scrolling to the side</td><td>make the window 1280 wide, zoom to 400%</td></tr></table></div>
<p><b>Reflow</b> is the clever one: a page at 400% on a laptop is the same as a page on a small phone. Whoever designs well for 320 pixels has already done it.</p>
`
    },
    {
      heading: 'A magnifier sees only a part',
      html: `
<p>With a magnifier, you look through a keyhole. The button "Pay" is on the far right, the error message on the far left? They never meet. So: <b>what belongs together, close together</b> (Chapter 2 again), and feedback right beside the finger.</p>
`,
      tip: 'Set your own phone to the largest letters for a day. You\'ll never write "The user can just zoom in" again.'
    }
  ],
  exercises: [
    {
      id: 'seeing-help-1',
      title: 'Let it grow',
      instructions: `<p>Henrik's letters are twice as large (32 pixels instead of 16). The card has fixed heights and sizes in <code>px</code>. Repair it: sizes in <code>rem</code>, no fixed height, and enough contrast for the small text.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="card">
  <h2>Alder, 09:40</h2>
  <p>Pier 2, arrival 10:15</p>
  <p class="small">9 places left</p>
</div>
<button>Continue to payment</button>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; margin: 0; }
.card { background: #e8d9ba; border-radius: 12px; padding: 16px; height: 110px; overflow: hidden; }
h2 { font-size: 20px; margin: 0; }
p { font-size: 16px; margin: 6px 0 0; }
.small { font-size: 13px; color: #b89a6a; }
button { font-size: 16px; height: 44px; white-space: nowrap; margin-top: 16px; width: 100%; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 330, eyes: true,
      goals: [
      { t: 'If the standard size doubles, the text in the card and on the button doubles too', js: `var r = q('body').ownerDocument.documentElement, was = r.style.fontSize, a = num('.card p', 'font-size'), b = num('button', 'font-size'), c = num('h2', 'font-size'); r.style.fontSize = '32px'; try { return num('.card p', 'font-size') >= a * 1.9 && num('button', 'font-size') >= b * 1.9 && num('h2', 'font-size') >= c * 1.9; } finally { r.style.fontSize = was; }` },
      { t: 'Nothing is cut off in the card, even at double size', js: `var r = q('body').ownerDocument.documentElement, was = r.style.fontSize, c = q('.card'), p = q('.small'); r.style.fontSize = '32px'; try { return c.scrollHeight <= c.clientHeight + 1 && p.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom && num('.card p', 'font-size') > 25; } finally { r.style.fontSize = was; }` },
      { t: 'The text of the button stays inside the button at double size', js: `var r = q('body').ownerDocument.documentElement, was = r.style.fontSize, b = q('button'); r.style.fontSize = '32px'; try { return num('button', 'font-size') > 25 && b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1; } finally { r.style.fontSize = was; }` },
      { t: 'The small text has a contrast of at least 4.5 to 1', js: `return con('.small') >= 4.5;` },
      { t: 'The button is at least 44 pixels high at normal size', js: `return box('button').h >= 44;`, keep: true }
    ],
      hint: '16px is <code>1rem</code>, 20px is <code>1.25rem</code>, 13px is about <code>.875rem</code>. Out with <code>height: 110px</code> and <code>overflow: hidden</code>. For the button <code>min-height: 44px</code> with some padding, and out with <code>white-space: nowrap</code>.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; margin: 0; }
.card { background: #e8d9ba; border-radius: 12px; padding: 16px; }
h2 { font-size: 1.25rem; margin: 0; }
p { font-size: 1rem; margin: 6px 0 0; }
.small { font-size: .875rem; color: #5a4a38; }
button { font-size: 1rem; min-height: 44px; padding: 10px 16px; margin-top: 16px; width: 100%; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
    {
      id: 'seeing-help-2',
      title: 'At 200%, the text no longer fits into the row',
      instructions: `<p>Time, island and price stand side by side. What happens with large letters?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The page can be pushed to the side', why: 'WCAG 1.4.10 speaks against it, and with a magnifier it\'s a maze.' },
      { text: 'They break and stand one below the other', why: 'Longer, but complete.' },
      { text: 'They\'re cut off with "..."', why: 'Then the price is missing, for exactly those who need it.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does "reflow" mean?', options: ['The page reloads itself', 'At 400% zoom, everything\'s below each other, without pushing sideways', 'Text flows around the pictures'], answer: 1, explain: 'That corresponds to a width of 320 pixels.' },
    { q: 'Why are letter sizes better in <code>rem</code> than in <code>px</code>?', options: ['<code>rem</code> loads faster', 'They grow with the size that a person has set', '<code>px</code> has been removed from CSS and is no longer supported by the newer browsers'], answer: 1, explain: '1rem is "as large as this person needs it".' },
    { q: 'Through a magnifier, people see only a small piece. What follows for your design?', options: ['Error message and field, price and button have to be close together', 'Everything has to fit into the middle', 'Magnifiers should be blocked, because they destroy the order in which the page was designed'], answer: 0, explain: 'What\'s far away isn\'t found.' }
  ],
  project:
  {
    id: 'seeing-help-p',
    title: 'The 200% test',
    instructions: `<p>Test an app or website that you use every day.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which one, and how did you enlarge the text?', placeholder: '...', rows: 4 }, { label: 'What was cut off, covered or gone?', placeholder: '...', rows: 4 }, { label: 'What grew along nicely?', placeholder: '...', rows: 4 }, { label: 'Three repairs, the most important first', placeholder: '...', rows: 4 }, { label: 'What does that mean for your own project?', placeholder: '...', rows: 4 }],
    checklist: ['I really set it, and didn\'t just imagine it'],
    model: `<p><b>A weather app, iPhone, text size at the largest step.</b></p>
<p><b>Gone:</b> the wind, cut off after "12 k". <b>Covered:</b> the tabs at the bottom lie on the last row.</p>
<p><b>Good:</b> the hours are now one below the other.</p>
<p><b>Repairs:</b> 1. Let the wind break into a second line. 2. Space below the list. 3. Tabs only with an icon and a long-press label.</p>
<p><b>For me:</b> no fixed height for the row "Tonight".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
