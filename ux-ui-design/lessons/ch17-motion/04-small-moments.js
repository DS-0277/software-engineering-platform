window.LESSONS.push({
  id: 'small-moments',
  title: 'Small moments',
  summary: 'Saved, sent, loading, done.',
  sections: [
    {
      heading: 'The tick',
      html: `
<p>You've paid. For a moment nothing happens. Then a circle draws itself, a tick inside, and you breathe out. That's a <b>micro-interaction</b>: a tiny moment with a beginning, a rule, a sign, and an end.</p>
<p>Its four parts:</p>
<ol><li><b>Trigger:</b> a tap, or an event ("ferry cancelled").</li><li><b>Rule:</b> what happens now?</li><li><b>Feedback:</b> what do you see, hear, feel?</li><li><b>Repetition:</b> what's different the tenth time?</li></ol>
`
    },
    {
      heading: 'Feel and hear',
      html: `
<p>Phones can <b>vibrate</b> (haptics). One short tick when the gate has accepted the ticket: Leila doesn't even have to look. But: never as the only sign, sparingly, and it must be possible to switch it off. Sound even more sparingly: seven people are standing in the queue.</p>
`
    },
    {
      heading: 'Celebrate rarely',
      html: `
<p>Confetti for the first booking: charming. Confetti for Leila's 230th: embarrassing. And <b>never</b> celebrate where somebody's losing money or time. "Hooray, your ticket has been cancelled!"</p>
`,
      tip: 'Design the moment <b>after</b> the click just as carefully as the button itself. That\'s where trust is made.'
    }
  ],
  exercises: [
    {
      id: 'small-moments-1',
      title: 'A button that answers',
      instructions: `<p>The button "Pay" gives no answer when pressed. Give it a visible <code>:active</code> (goes down or becomes darker), a visible <code>:hover</code>, and a smooth, short transition.</p>`,
      kind: 'live',
      files: {
      'index.html': `<button class="pay">Pay $12</button>`,
      'style.css': `body { background: #f6ecd8; padding: 24px; }
.pay { font: 700 18px system-ui, sans-serif; min-height: 52px; padding: 0 32px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 130,
      goals: [
      { t: 'Under the mouse, it changes its colour', js: `return hover('.pay', 'background-color') !== css('.pay', 'background-color');` },
      { t: 'When pressed, something changes (a rule with :active)', js: `return /\\.pay:active\\s*\\{[^}]*(transform|background|box-shadow|filter)/.test(src('style.css'));` },
      { t: 'The transition takes between 80 and 200 milliseconds', js: `var t = css('.pay', 'transition-duration').split(',').map(function (x) { return parseFloat(x) * (/ms/.test(x) ? 1 : 1000); }); return Math.max.apply(0, t) >= 80 && Math.max.apply(0, t) <= 200;` },
      { t: 'The text stays readable, also under the mouse', js: `return con('.pay') >= 4.5;`, keep: true }
    ],
      hint: '<code>.pay { transition: background .12s, transform .12s; }</code> <code>.pay:hover { background: #12534b; }</code> <code>.pay:active { transform: translateY(2px); }</code>',
      solution: `=== style.css
body { background: #f6ecd8; padding: 24px; }
.pay { font: 700 18px system-ui, sans-serif; min-height: 52px; padding: 0 32px; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; transition: background .12s, transform .12s; }
.pay:hover { background: #12534b; }
.pay:active { transform: translateY(2px); background: #0d3f39; }`
    },
    {
      id: 'small-moments-2',
      title: 'The parts of a small moment',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Trigger: Leila holds the phone to the gate', 'Rule: the ticket is valid for this ferry', 'Feedback: tick, green area, a short vibration', 'End: after two seconds, the ticket is back, marked "used"']
    },
    {
      id: 'small-moments-3',
      title: 'Leila\'s ticket has been accepted at the gate',
      instructions: `<p>Which feedback is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The page stays as it was', why: 'Then Leila stands there and holds the phone up again.' },
      { text: 'Confetti and a fanfare', why: 'At 6:05, with twenty people behind Leila.' },
      { text: 'A large tick with "Have a good trip" and one short vibration', why: 'Seen, felt, on you go.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What belongs to a micro-interaction?', options: ['Music and an animation', 'Trigger, rule, feedback, end', 'A logo that moves, a sound, and a text that thanks the person'], answer: 1, explain: 'And a thought about the tenth time.' },
    { q: 'What should "Pay" do while the payment is running?', options: ['Show that it\'s working, and not accept a second press', 'Nothing, it\'s quicker', 'Show a dialog asking people to be patient and not to close the window'], answer: 0, explain: 'Otherwise people pay twice.' },
    { q: 'When may an app celebrate?', options: ['Always, it makes people happy', 'Whenever the company has earned money through the action', 'Rarely, and only when the person has a reason to be glad'], answer: 2, explain: 'Not at every ticket and never at a loss.' }
  ],
  project:
  {
    id: 'small-moments-p',
    title: 'Three small moments',
    instructions: `<p>Design three small moments for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Moment 1: trigger, rule, feedback, end', placeholder: '...', rows: 4 }, { label: 'Moment 2', placeholder: '...', rows: 4 }, { label: 'Moment 3', placeholder: '...', rows: 4 }, { label: 'What\'s different the tenth time?', placeholder: '...', rows: 4 }, { label: 'Where must there be no celebrating?', placeholder: '...', rows: 4 }],
    checklist: ['Each one works without motion and without sound, too', 'I acted one of them out for somebody'],
    model: `<p><b>1. "Done":</b> tap on the circle, the task counts as finished, the circle fills and a tick draws itself (250 ms), then the row moves down.</p>
<p><b>2. Swap accepted:</b> message from Jo, both names change places, "Jo does Tuesday".</p>
<p><b>3. Overdue:</b> the row gets an exclamation mark, no shaking.</p>
<p><b>The tenth time:</b> the same, no more. Only after a whole month in which everybody did their turn: a small broom that bows.</p>
<p><b>No celebrating:</b> when someone hands over their turn. It would sound like mockery.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
