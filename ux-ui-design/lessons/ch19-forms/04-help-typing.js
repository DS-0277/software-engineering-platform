window.LESSONS.push({
  id: 'help-typing',
  title: 'Help while typing',
  summary: 'Formats, keyboards, automatic filling.',
  sections: [
    {
      heading: 'Type "555 0142" with letters',
      html: `
<p>Leila wants to enter the phone number. The keyboard with letters appears. Switch over, search, type, correct. Then the email address: the phone writes a capital letter at the beginning and changes "haddad" into "had dad".</p>
<p>A phone has several keyboards. You only have to <b>say what's coming</b>.</p>
`
    },
    {
      heading: 'Filling in by itself',
      html: `
<p>Browser and phone know the name, address, email and card of their owner. They fill them in if the field says what it is: with <code>autocomplete</code>. That's a small word in the code and the <b>greatest help of all</b>, especially for people who find typing hard. WCAG (1.3.5, level AA) even demands it for personal details.</p>
`
    },
    {
      heading: 'More help',
      html: `
<ul><li><b>Suggest:</b> after "Ta" comes "Tern".</li><li><b>Format along the way:</b> 4242 4242 4242 4242 gets its spaces by itself.</li><li><b>Count down, if there's a limit:</b> "42 characters left", not just "too long" at the end.</li><li><b>Show the password</b> with an eye. And <b>allow pasting</b>, otherwise password managers won't work.</li><li><b>Don't jump automatically</b> to the next field. It confuses people who are correcting, and screen readers too.</li></ul>
`,
      tip: 'Fill in your form on a real phone, standing up, with one hand. You\'ll notice missing keyboards at once.'
    }
  ],
  exercises: [
    {
      id: 'help-typing-1',
      title: 'The right keyboards',
      instructions: `<p>Tell the phone what's coming: email, telephone and the code from the text message. All three should be able to fill themselves in.</p>`,
      kind: 'live',
      files: {
      'index.html': `<form>
  <label for="mail">Email</label>
  <input type="text" id="mail">
  <label for="tel">Telephone (optional), only for cancellations</label>
  <input type="number" id="tel">
  <label for="code">Code from the text message</label>
  <input type="text" id="code">
</form>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
label { display: block; font-weight: 700; margin-top: 14px; }
input { font: inherit; display: block; width: 100%; box-sizing: border-box; min-height: 48px; margin-top: 6px; border: 2px solid #7a5637; border-radius: 8px; padding: 0 12px; background: #fdf6e6; }`
    },
      show: ['index.html'], w: 340, h: 310,
      goals: [
      { t: 'Email: the keyboard with @, and automatic filling', js: `return q('#mail').type === 'email' && q('#mail').getAttribute('autocomplete') === 'email';` },
      { t: 'Telephone: the keyboard for phone numbers, and automatic filling', js: `return q('#tel').type === 'tel' && /^tel/.test(q('#tel').getAttribute('autocomplete') || '');` },
      { t: 'Code: digits, and the phone suggests it from the message', js: `return q('#code').getAttribute('inputmode') === 'numeric' && q('#code').getAttribute('autocomplete') === 'one-time-code';` },
      { t: 'All labels are still connected', js: `return all('input').every(function (i) { return i.labels.length === 1; });`, keep: true }
    ],
      hint: '<code>type="email" autocomplete="email"</code>, <code>type="tel" autocomplete="tel"</code>, <code>inputmode="numeric" autocomplete="one-time-code"</code>.',
      solution: `=== index.html
<form>
  <label for="mail">Email</label>
  <input type="email" id="mail" autocomplete="email">
  <label for="tel">Telephone (optional), only for cancellations</label>
  <input type="tel" id="tel" autocomplete="tel">
  <label for="code">Code from the text message</label>
  <input type="text" id="code" inputmode="numeric" autocomplete="one-time-code">
</form>`
    },
    {
      id: 'help-typing-2',
      title: 'Help or hindrance?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Help', 'Hindrance'],
      items: [
      { text: 'Spaces appear in the card number by themselves', bucket: 'Help', why: 'Easier to check.' },
      { text: 'The cursor jumps to the next field by itself', bucket: 'Hindrance', why: 'Correcting becomes a chase.' },
      { text: '"Tern" is suggested after two letters', bucket: 'Help', why: 'Less typing.' },
      { text: '"Pasting not allowed" in the password field', bucket: 'Hindrance', why: 'Blocks password managers, makes things less safe.' },
      { text: 'An eye that shows the password', bucket: 'Help', why: 'Fewer mistakes on small keys.' },
      { text: 'The phone "corrects" the surname', bucket: 'Hindrance', why: 'Switch correction off for names.' }
    ]
    },
    {
      id: 'help-typing-3',
      title: 'The card number as `type="number"`?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, it\'s a number', why: 'You don\'t calculate with it. Arrows appear, and zeros at the front get lost.' },
      { text: 'No, a text field with inputmode="numeric"', why: 'Number keyboard without the side effects.' },
      { text: 'Yes, but only on the phone', why: 'The same errors there.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does <code>autocomplete="email"</code> do?', options: ['It checks whether the address exists', 'It lets the device fill in the owner\'s address', 'It makes sure that the address is completed with the most common ending'], answer: 1, explain: 'A small word, a great help.' },
    { q: 'Which keyboard suits the code from a text message?', options: ['Digits, with a suggestion from the message', 'Letters, since codes may contain them', 'A keyboard that you\'ve drawn yourself, for safety reasons'], answer: 0, explain: '<code>inputmode="numeric"</code> and <code>one-time-code</code>.' },
    { q: 'Why should pasting be allowed in the password field?', options: ['It looks more modern', 'Because otherwise it can\'t be tested by the development team', 'Because password managers need it, and it makes things safer'], answer: 2, explain: 'Blocking it leads to short, simple passwords.' }
  ],
  project:
  {
    id: 'help-typing-p',
    title: 'Test the keyboards',
    instructions: `<p>Fill in three forms on your phone and look at the keyboards.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which forms?', placeholder: '...', rows: 4 }, { label: 'Which fields had the wrong keyboard?', placeholder: '...', rows: 4 }, { label: 'What filled itself in, what didn\'t?', placeholder: '...', rows: 4 }, { label: 'Was pasting blocked somewhere?', placeholder: '...', rows: 4 }, { label: 'For your project: type and automatic filling for every field', placeholder: '...', rows: 4 }],
    checklist: ['I typed with one hand, standing up'],
    model: `<p><b>Pizza, library, doctor's appointment.</b></p>
<p><b>Wrong:</b> library card number with letters. Phone number at the doctor's with <code>type=number</code>: the + was missing.</p>
<p><b>By itself:</b> name and address at the pizza place, nothing at the doctor's.</p>
<p><b>Pasting:</b> blocked at the library, for the password!</p>
<p><b>Mine:</b> name: text, <code>autocomplete="given-name"</code>, no correction. House: text. Time: the phone's time field.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
