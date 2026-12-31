window.LESSONS.push({
  id: 'labels-order',
  title: 'Labels and order',
  summary: 'Above the field, in a natural order.',
  sections: [
    {
      heading: '"What belongs in here?"',
      html: `
<p>Henrik taps into the field "Date". The word disappears, because it was only standing <b>inside</b> the field in grey. The phone rings. Afterwards: an empty field with a cursor. What was supposed to go in there?</p>
<p><b>A placeholder is no label.</b> It disappears, it's pale, and many people take it for something already filled in.</p>
`
    },
    {
      heading: 'Rules for labels',
      html: `
<ul><li><b>Always visible, above the field,</b> closer to its own field than to the one before (Chapter 2: closeness).</li><li><b>Short and in plain words:</b> "Email", not "Please enter your email address here".</li><li><b>The hint between label and field:</b> "The ticket goes there."</li><li><b>Connected in the code</b> (<code>&lt;label for&gt;</code>). Then a tap on the word also goes into the field, and the screen reader reads it out.</li></ul>
`
    },
    {
      heading: 'The order',
      html: `
<p>Ask <b>as a person would ask at the counter:</b> first where to, then when, then how many, then how to pay. Not in the order of the database.</p>
<ul><li><b>Easy things first,</b> the serious ones (card) at the end.</li><li><b>What belongs together is together,</b> with a heading above it.</li><li><b>One column.</b> With two, people miss the right-hand one or fill it in in the wrong order. Exception: small things that belong together, such as "Valid until" and "Security code".</li><li><b>The width shows what's expected:</b> a postcode is short, an email is long.</li></ul>
`
    },
    {
      heading: 'One question per page?',
      html: `
<p>For long or difficult forms, <b>one question per page</b> works well (used by the British government service GOV.UK, for example): large letters, one thought, one button. For three fields, it would be too much. In between: a few groups, each with a heading.</p>
`,
      tip: 'Read your form aloud as a conversation: "Hello! Title?" Nobody at a counter would begin like that.'
    }
  ],
  exercises: [
    {
      id: 'labels-order-1',
      title: 'Give the fields their names back',
      instructions: `<p>The form only has placeholders. Give both fields real labels above them and connect them. The email needs the hint "The ticket goes there".</p>`,
      kind: 'live',
      files: {
      'index.html': `<form>
  <input type="email" id="email" placeholder="Email">
  <input type="number" id="people" placeholder="People">
  <button>Continue</button>
</form>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
label { display: block; font-weight: 700; margin-top: 16px; }
.hint { font-weight: 400; font-size: 15px; margin: 2px 0 0; }
input { font: inherit; display: block; width: 100%; box-sizing: border-box; min-height: 48px; margin-top: 6px; border: 2px solid #7a5637; border-radius: 8px; padding: 0 12px; background: #fdf6e6; }
button { font: inherit; font-weight: 700; margin-top: 20px; min-height: 48px; width: 100%; border: 0; border-radius: 10px; background: #17695f; color: #fff8ea; }`
    },
      show: ['index.html', 'style.css'], w: 340, h: 320,
      goals: [
      { t: 'Both fields have a connected label with text', js: `return all('input').length === 2 && all('input').every(function (i) { return i.labels && i.labels.length && i.labels[0].textContent.trim().length > 2; });` },
      { t: 'The labels stand above the fields', js: `return all('input').every(function (i) { return i.labels && i.labels.length && i.labels[0].getBoundingClientRect().top < i.getBoundingClientRect().top; });` },
      { t: 'The hint "The ticket goes there" is on the page, above the email field', js: `var e = q('#email'), h = all('p, span, small, div').filter(function (x) { return /ticket goes there/i.test(x.textContent) && !x.children.length; })[0]; return !!h && h.getBoundingClientRect().top < e.getBoundingClientRect().top;` },
      { t: 'The placeholders no longer do the job of the label', js: `return all('input').every(function (i) { return !/^(email|people)$/i.test(i.placeholder || ''); });` }
    ],
      hint: '<code>&lt;label for="email"&gt;Email&lt;/label&gt;</code>, then <code>&lt;p class="hint" id="h1"&gt;The ticket goes there&lt;/p&gt;</code>, then the input. For screen readers: <code>aria-describedby="h1"</code>.',
      solution: `=== index.html
<form>
  <label for="email">Email</label>
  <p class="hint" id="h1">The ticket goes there</p>
  <input type="email" id="email" aria-describedby="h1">
  <label for="people">People</label>
  <input type="number" id="people">
  <button>Continue</button>
</form>`
    },
    {
      id: 'labels-order-2',
      title: 'Order the booking like a conversation',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Where are you going?', 'When?', 'How many of you are there, and any bicycles?', 'Where should the ticket go?', 'How would you like to pay?']
    },
    {
      id: 'labels-order-3',
      title: 'Label right inside the field as grey text',
      instructions: `<p>"It saves so much space!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The space costs memory. The label goes above it', why: 'Especially if the phone rings in between.' },
      { text: 'Only for the first field', why: 'Then the others confuse even more.' },
      { text: 'Good, as long as the grey is dark enough', why: 'It still disappears when typing.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Where does the label belong?', options: ['Above the field, always visible', 'Inside the field, as grey text', 'On the right of the field, so that the eye first finds the place for writing'], answer: 0, explain: 'It works everywhere and never disappears.' },
    { q: 'In which order do you ask?', options: ['In the order of the database', 'In alphabetical order', 'As one would at the counter: easy and natural first'], answer: 2, explain: 'Serious things, such as the card, at the end.' },
    { q: 'Why one column instead of two?', options: ['Two columns load more slowly', 'People overlook the second one or lose the order', 'Two columns can\'t be built in such a way that they work on a computer and on a phone'], answer: 1, explain: 'One straight line downwards.' }
  ],
  project:
  {
    id: 'labels-order-p',
    title: 'A form as a conversation',
    instructions: `<p>Write down the questions of a form in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The questions as you\'d ask them aloud', placeholder: '...', rows: 4 }, { label: 'Their order, and why', placeholder: '...', rows: 4 }, { label: 'Label and hint for each', placeholder: '...', rows: 4 }, { label: 'Groups with headings, or one question per page?', placeholder: '...', rows: 4 }, { label: 'The width of each field', placeholder: '...', rows: 4 }],
    checklist: ['Somebody acted it out with me'],
    model: `<p><b>Setting up a house.</b> "What's the house called?" "Who lives there?" "When are the bins collected?" "Shall I remind you?"</p>
<p><b>Order:</b> easy first. People's names before the day, since then they already see something of theirs.</p>
<p><b>Labels:</b> "Name of the house" (hint: "for example Lime Street 4"), "First names", "Day of collection", "Remind us at".</p>
<p><b>One per page:</b> yes, it's only done once and there are four.</p>
<p><b>Width:</b> time short, name long.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
