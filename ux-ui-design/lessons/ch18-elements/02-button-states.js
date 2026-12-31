window.LESSONS.push({
  id: 'button-states',
  title: 'All states of a button',
  summary: 'Rest, hover, focus, pressed, busy, off.',
  sections: [
    {
      heading: 'Paid twice',
      html: `
<p>Jan's finger taps "Pay". Nothing happens. Taps again. Two tickets. The designer had drawn <b>one</b> button: the one at rest. A button has at least six faces.</p>
`
    },
    {
      heading: 'The problem with grey buttons',
      html: `
<p>A button that's <b>switched off</b> (disabled) says "no" without saying why. Marek has filled in everything, "Continue" stays grey, and there's no hint. What's missing? Often it's the wrong solution:</p>
<ul><li><b>Better:</b> leave the button active. After the press, say exactly what's missing: "Please choose a date."</li><li><b>If off, then with a reason beside it:</b> "Sold out. The next ferry with places: 11:30."</li><li><b>If it never applies here:</b> leave it out.</li></ul>
`
    },
    {
      heading: 'Focus isn\'t ugly',
      html: `
<p>People who use a keyboard see where they are only by the <b>focus ring</b>. If the developer removes it because "it disturbs the design", it's as though you hid the mouse pointer. Design a ring that fits your brand: thick enough, with a gap, clear contrast. In CSS there's <code>:focus-visible</code>: the ring appears with the keyboard, but normally not with a mouse click.</p>
`,
      tip: 'Draw the state table for every new element <b>once</b>, for the whole system. Then nobody has to think about it again.'
    }
  ],
  exercises: [
    {
      id: 'button-states-1',
      title: 'Three missing faces',
      instructions: `<p>The button only knows rest. Add hover, a visible focus ring, and the look when it's switched off (<code>:disabled</code>).</p>`,
      kind: 'live',
      files: {
      'index.html': `<button class="btn">Pay $12</button>
<button class="btn off" disabled>Sold out</button>
<p>The next ferry with places: 11:30</p>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 24px; }
.btn { font: inherit; font-weight: 700; min-height: 48px; padding: 0 24px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }
.btn:focus { outline: none; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 360, h: 170,
      goals: [
      { t: 'Hover changes the colour of the area', js: `return hover('.btn', 'background-color') !== css('.btn', 'background-color');` },
      { t: 'With the keyboard focus, there\'s a ring at least 2 pixels thick', js: `return focus('.btn', 'outline-style') !== 'none' && parseFloat(focus('.btn', 'outline-width')) >= 2;` },
      { t: 'The ring stands out from the page (at least 3 : 1)', js: `return focus('.btn', 'outline-style') !== 'none' && SCREEN.contrast(focus('.btn', 'outline-color'), css('body', 'background-color')) >= 3;` },
      { t: 'The switched-off button looks different from the other', js: `return css('.off', 'background-color') !== css('.btn', 'background-color');` },
      { t: 'Its text can still be read (at least 4.5)', js: `return css('.off', 'background-color') !== css('.btn', 'background-color') && con('.off') >= 4.5;` }
    ],
      hint: '<code>.btn:hover { background: #12534b; }</code> <code>.btn:focus-visible { outline: 3px solid #b04a1c; outline-offset: 3px; }</code> <code>.btn:disabled { background: #d8c9a8; color: #5a4d3c; }</code> and take out the rule with <code>outline: none</code>.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 24px; }
.btn { font: inherit; font-weight: 700; min-height: 48px; padding: 0 24px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }
.btn:hover { background: #12534b; }
.btn:focus-visible { outline: 3px solid #b04a1c; outline-offset: 3px; }
.btn:disabled { background: #d8c9a8; color: #5a4d3c; }`
    },
    {
      id: 'button-states-2',
      title: 'The form isn\'t complete yet',
      instructions: `<p>What do you do with "Continue"?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Grey and silent until everything\'s right', why: 'Marek looks for the mistake in the wrong place.' },
      { text: 'Active. After the press, show what\'s missing, at the right place', why: 'Then the button helps.' },
      { text: 'Hide it until everything\'s right', why: '"Where\'s the button?"' }
    ],
      answer: 1
    },
    {
      id: 'button-states-3',
      title: 'What\'s missing in this button?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Focus', 'Busy', 'Reason'],
      items: [
      { text: 'With the Tab key, you can\'t see where you are', bucket: 'Focus', why: 'The ring was removed.' },
      { text: 'After a press, two seconds of nothing, and people press again', bucket: 'Busy', why: 'It has to say "Paying ...".' },
      { text: '"Buy" is grey, and nobody knows why', bucket: 'Reason', why: '"Sold out" beside it.' },
      { text: 'Two tickets instead of one', bucket: 'Busy', why: 'The second press must be ignored.' },
      { text: '"Send" stays pale though everything\'s filled in', bucket: 'Reason', why: 'Say what\'s missing.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which state protects against double payments?', options: ['Hover', 'Focus', 'Busy, with extra presses ignored'], answer: 2, explain: 'It says "I\'m working on it".' },
    { q: 'Somebody wants to remove the focus ring because it\'s ugly. What do you say?', options: ['Design a nicer one, but never without', 'Fine, hardly anybody uses the keyboard', 'Fine, as long as the text of the button is large enough to be recognised'], answer: 0, explain: 'Without a ring, keyboard users are lost.' },
    { q: 'What does a switched-off button need above all?', options: ['A paler colour', 'The reason why it\'s off', 'An explanation that appears when the mouse pointer is placed over it'], answer: 1, explain: 'Or leave it active and explain after the press.' }
  ],
  project:
  {
    id: 'button-states-p',
    title: 'State table',
    instructions: `<p>Make the state table for one of your buttons.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which button?', placeholder: '...', rows: 4 }, { label: 'Rest, hover, focus, pressed: how do they look?', placeholder: '...', rows: 4 }, { label: 'Busy: which words, and what does it look like?', placeholder: '...', rows: 4 }, { label: 'Off: when, and which reason is beside it? Or do you leave it active?', placeholder: '...', rows: 4 }],
    checklist: ['All texts have a contrast of at least 4.5', 'The focus ring can be seen clearly'],
    model: `<p><b>"Done".</b> Rest: moss, white text. Hover: a little darker. Focus: ring in dark brown, 3 px, 3 px away. Pressed: goes in by 2 px.</p>
<p><b>Busy:</b> "Saving ...", normally shorter than a second, so I only show it after 300 ms.</p>
<p><b>Off:</b> never. If it isn't your turn: a sentence instead of the button, "Jo does this today".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
