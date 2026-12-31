window.LESSONS.push({
  id: 'small-system',
  title: 'A small design system',
  summary: 'Tokens, six components and guidance.',
  sections: [
    {
      heading: 'The job',
      html: `
<p>Grace has seen the wall of 23 buttons. "How much do you need so that this doesn't happen again?" "Two weeks," you say, and hope that it's right. <b>You're building the smallest system that works:</b> tokens, six components, one page of guidance each. Part 1 is here, the button and its page are under <b>Practice</b>.</p>
`
    },
    {
      heading: 'Part 2: the list',
      html: `
<p>Which six? Choose what occurs most often and hurts most. For Lantern Ferries, that's: <b>button, field, card, message, tag, dialog</b>. The seat map and the date picker aren't among them, although they're more exciting.</p>
<p>Write a component card for each: job, parts, states, limits, behaviour (Chapter 28.5).</p>
`
    },
    {
      heading: 'Part 3: in the code',
      html: `
<p>A component exists only when it exists twice, with the same names. Build the button with its variants from tokens.</p>
`
    },
    {
      heading: 'Part 4: the guidance',
      html: `
<p>A component that nobody knows how to use gets built again. Write the page for the button, short enough for 16:55.</p>
`
    },
    {
      heading: 'Part 5: launch and look after',
      html: `
<p>Six components, two weeks. Then the real work begins: version 1.0.0, a changelog, a channel for questions, Tuesday at 14:00. And a number: <b>what share of the buttons in the products comes from the system?</b> In June: 9%. In September: 64%. In December, there are 5 kinds of button left. And one of them is orange. Priya's working on it.</p>
`
    }
  ],
  exercises: [
    {
      id: 'small-system-1',
      title: 'The button, in code',
      instructions: `<p>Three kinds and all the states. Names as in the design: <code>button</code>, <code>button-second</code>, <code>button-danger</code>.</p>`,
      kind: 'live',
      files: {
      'index.html': `<button class="button">Buy ticket</button>
<button class="button button-second">Change sailing</button>
<button class="button button-danger">Cancel ticket</button>
<button class="button" disabled>Sold out</button>`,
      'style.css': `:root {
  --text: #2e241b;
  --surface: #e8d9ba;
  --accent: #17695f;
  --accent-dark: #0f4f47;
  --on-accent: #fff6e6;
  --danger: #a5321f;
  --space-m: 16px;
  --corner: 10px;
}
body { display: flex; flex-wrap: wrap; gap: 12px; }
.button {
}`
    },
      show: ['style.css'], lock: ['index.html'], w: 340, h: 300,
      goals: [
      { t: 'The base: accent colour, own font size of the page, at least 44 high, corner from the token', js: `return css('.button', 'background-color') === 'rgb(23, 105, 95)' && num('.button', 'font-size') >= 16 && box('.button').h >= 44 && num('.button', 'border-top-left-radius') === 10;` },
      { t: '"Second" steps back: no filled accent colour, but readable', js: `return css('.button-second', 'background-color') !== css('.button', 'background-color') && con('.button-second') >= 4.5;` },
      { t: '"Danger" uses the token <code>--danger</code>', js: `return css('.button-danger', 'background-color') === 'rgb(165, 50, 31)' && con('.button-danger') >= 4.5;` },
      { t: 'Disabled looks different, and still can be read (at least 3)', js: `return has(/disabled/) && con('button[disabled]') >= 3 && (css('button[disabled]', 'background-color') !== css('.button', 'background-color') || num('button[disabled]', 'opacity') < 1);` },
      { t: 'Hover and focus exist', js: `return hover('.button', 'background-color') !== css('.button', 'background-color') && parseFloat(focus('.button', 'outline-width')) >= 2 && focus('.button', 'outline-style') === 'solid';` },
      { t: 'Outside <code>:root</code>, there\'s not a single hex value', js: `return !/#[0-9a-f]{3,8}\\b/i.test(src('style.css').replace(/:root\\s*\\{[^}]*\\}/g, '')) && /var\\(--accent\\)/.test(src('style.css'));` }
    ],
      hint: 'Start with <code>.button { font: inherit; background: var(--accent); color: var(--on-accent); border: 2px solid transparent; border-radius: var(--corner); padding: 12px var(--space-m); }</code>. Then only write the differences for the variants.',
      solution: `=== style.css
:root {
  --text: #2e241b;
  --surface: #e8d9ba;
  --accent: #17695f;
  --accent-dark: #0f4f47;
  --on-accent: #fff6e6;
  --danger: #a5321f;
  --space-m: 16px;
  --corner: 10px;
}
body { display: flex; flex-wrap: wrap; gap: 12px; }
.button {
  font: inherit;
  font-weight: 700;
  background: var(--accent);
  color: var(--on-accent);
  border: 2px solid transparent;
  border-radius: var(--corner);
  padding: 12px var(--space-m);
}
.button:hover { background: var(--accent-dark); }
.button:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }
.button-second { background: transparent; color: var(--accent); border-color: var(--accent); }
.button-second:hover { background: var(--surface); }
.button-danger { background: var(--danger); }
.button-danger:hover { background: var(--text); }
.button[disabled] { background: var(--surface); color: var(--text); cursor: not-allowed; }`
    },
    {
      id: 'small-system-2',
      title: 'The page for the button',
      instructions: `<p>So that Mai decides correctly at 16:55.</p>`,
      kind: 'doc',
      title: 'Guidance: button', facts: '<b>Kinds:</b> main (one per page), second, danger. <b>Often asked:</b> button or link? How many main buttons? What\'s written on it? Disabled: when? <b>From tests:</b> with two main buttons, people hesitated for 6 seconds. "Submit" was understood by 2 of 5.',
parts: [
  { id: 'one', label: 'What\'s it for? One sentence', hint: 'At most 15 words.', rows: 2, need: [[{ max: 15 }, 'at most 15 words'], [{ min: 4 }, 'at least 4 words']] },
  { id: 'link', label: 'Button or link?', hint: 'The simple rule.', rows: 2, need: [[['link'], 'the link'], [['page', 'place', 'somewhere'], 'when it\'s a link']] },
  { id: 'main', label: 'How many main buttons, and why?', hint: 'With the reason from the test.', rows: 2, need: [[['one'], 'one'], [['because', 'otherwise', 'hesitat'], 'the reason']] },
  { id: 'word', label: 'What\'s written on it? Right and wrong', hint: 'Examples.', rows: 2, need: [[['Buy', 'Change', 'Cancel ticket', 'Save'], 'a good example'], [['Submit', 'OK'], 'a bad example']] },
  { id: 'dis', label: 'When is it disabled?', hint: 'And what has to stand beside it?', rows: 2, need: [[['why', 'reason', 'says', 'explain'], 'the explanation beside it']] }
],
check: ['Every rule has a reason.', 'It fits on one screen.'],
      solution: `one: Starts something here on this page: buy, save, delete.
link: If it only takes people to another page, take a link.
main: One per page, because people hesitated for 6 seconds when there were two.
word: Right: "Buy ticket". Wrong: "Submit" or "OK".
dis: Rarely. If at all, a line beside it says why, for example "Choose a sailing first".`
    },
    {
      id: 'small-system-3',
      title: 'Introducing a small system',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Make an inventory and show it to everybody', 'Fix the tokens, by day and at night', 'Build the six most common components in design and code', 'Write one page of guidance for each', 'Rebuild one real page with it, and repair what\'s missing', 'Publish version 1.0.0, with a contact person and a fixed time']
    },
    {
      id: 'small-system-4',
      title: 'Three teams want three different things for version 1.1',
      instructions: `<p>And you have one half-day a week.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everything, at the weekend', why: 'For three weeks. Then never again.' },
      { text: 'What two teams need. The third gets help to build it with our tokens', why: 'And the reason in writing.' },
      { text: 'Whoever asked first', why: 'Then speed decides, not benefit.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which components does a small system begin with?', options: ['With the most exciting ones, such as the seat map', 'With those that occur most often', 'With all of those that a large company such as Google also has in its own system'], answer: 1, explain: 'Button, field, card, message, tag, dialog.' },
    { q: 'What makes night colours simple in the system?', options: ['Components use only tasks such as <code>surface</code>, and only the values change', 'A second version of each component', 'A filter that simply turns all of the colours on the page into their exact opposites'], answer: 0, explain: 'Five values, the whole sheet.' },
    { q: 'How do you measure whether the system\'s being used?', options: ['By the number of components', 'By how often its page has been opened by people within the company in the last month', 'By the share of parts in the products that come from it'], answer: 2, explain: '9% in June, 64% in September.' }
  ],
  project:
  {
    id: 'small-system-p',
    title: 'Your system, version 1.0.0',
    instructions: `<p>Put together the small system for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Principles (3)', placeholder: '...', rows: 4 }, { label: 'Tokens in two levels, with night', placeholder: '...', rows: 4 }, { label: 'The components (4 to 6), and why these', placeholder: '...', rows: 4 }, { label: 'A page of guidance for one of them', placeholder: '...', rows: 4 }, { label: 'Changelog 1.0.0, contact person, fixed time', placeholder: '...', rows: 4 }, { label: 'What\'s deliberately not included?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve rebuilt a real screen with it and found at least one gap'],
    model: `<p><b>Principles:</b> half asleep is enough; never blame; less than a minute.</p>
<p><b>Tokens:</b> moss, chalk, brown, red; <code>accent</code>, <code>ground</code>, <code>surface</code>, <code>text</code>, <code>missed</code>; night values.</p>
<p><b>Components:</b> button, day row, bin tag, message. Because they appear on every screen.</p>
<p><b>1.0.0:</b> "First version: four parts, day and night. Known gap: no dialog." Jo, first Sunday.</p>
<p><b>Not included:</b> statistics, avatars.</p>
<p><b>Gap:</b> the message had no variant for "no connection".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
