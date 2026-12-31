window.LESSONS.push({
  id: 'ask-less',
  title: 'Ask less',
  summary: 'Every question needs a reason.',
  sections: [
    {
      heading: 'Title, first name, middle name',
      html: `
<p>To buy a ticket for $12, the old form wants: title, first name, middle name, surname, date of birth, street, number, postcode, town, country, telephone, fax, email, email again, "How did you hear about us?". 15 fields. For a trip of 35 minutes.</p>
<p><b>Every field costs:</b> time, patience, mistakes, trust. And afterwards the company has to protect the data.</p>
`
    },
    {
      heading: 'The question behind the question',
      html: `
<p>Go through every field with whoever wants it, and ask three things:</p>
<ol><li><b>What do you do with it?</b> Not "What could we do with it?".</li><li><b>What happens if it's missing?</b> If the answer is "Nothing", it goes.</li><li><b>Can we find it out in another way?</b> Later, by ourselves, from the ticket?</li></ol>
`
    },
    {
      heading: 'What to do with "but we need it"',
      html: `
<ul><li><b>Later:</b> ask for the phone number after the purchase: "Shall we send you a text if it's cancelled?"</li><li><b>Optional, with a reason:</b> "Phone (optional), only for cancellations."</li><li><b>Find it out yourself:</b> the postcode gives you the town. The card number gives you the kind of card.</li><li><b>Law:</b> in the EU, the GDPR demands "data minimisation" anyway: collect only what you need for the purpose.</li></ul>
`
    },
    {
      heading: 'Mark optional or required?',
      html: `
<p>If nearly everything is required (as it should be), mark the few <b>optional</b> ones with the word "(optional)". A forest of little red stars frightens people. If you do use stars, explain them at the top.</p>
`,
      tip: 'Calculate it for the person who wants the field: "This question costs 1,100 passengers 8 seconds every day. That\'s two and a half hours. Is it worth that much to you?"'
    }
  ],
  exercises: [
    {
      id: 'ask-less-1',
      title: 'What does a field cost?',
      instructions: `<p>Six fields, with the seconds each one takes. On 400 bookings a day, how many hours does each cost per day? Work it out in column D, and mark in column E whether it stays.</p>`,
      kind: 'sheet',
      sheet: `# Fields
Field | Seconds | Bookings per day | Hours per day | Stays?
Email | 8 | 400 | |
Email again | 8 | 400 | |
Address | 22 | 400 | |
Date of birth | 9 | 400 | |
Number of people | 4 | 400 | |
Fax | 6 | 400 | |
!format D 0.00`,
      goals: [
      { t: 'Hours per day for "Email": seconds × bookings ÷ 3,600', f: function (s, h) { return (Math.abs(h.v('D2') - 8 * 400 / 3600) < 0.01); } },
      { t: 'The formula is filled down to row 7', f: function (s, h) { return (Math.abs(h.v('D7') - 6 * 400 / 3600) < 0.01 && Math.abs(h.v('D4') - 22 * 400 / 3600) < 0.01); } },
      { t: '"yes" for the two that are needed', f: function (s, h) { return (/yes/i.test(h.v('E2')) && /yes/i.test(h.v('E6'))); } },
      { t: '"no" for the four others', f: function (s, h) { return (['E3', 'E4', 'E5', 'E7'].every(function (k) { return /no/i.test(h.v(k)); })); } }
    ],
      hint: 'In D2: =B2*C2/3600. Then fill down.',
      solution: `D2: =B2*C2/3600
fill D2 to D3:D7
E2: yes
E3: no
E4: no
E5: no
E6: yes
E7: no`
    },
    {
      id: 'ask-less-2',
      title: 'Marketing wants the date of birth "for a birthday greeting"',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All right, one more field', why: '400 people a day pay for a greeting.' },
      { text: 'Not in the booking. In the profile, optional, with the reason beside it', why: 'Whoever wants a greeting enters it.' },
      { text: 'Add it, but make it look nice', why: 'Beautiful effort\'s still effort.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s the best question to ask about a form field?', options: ['What do you do with the answer?', 'Could it be useful one day?', 'Is there still enough space for it on the page and does it fit the design?'], answer: 0, explain: '"Nothing" means: out.' },
    { q: 'Nearly all fields are required. What do you mark?', options: ['All required ones, with a red star', 'The few optional ones, with the word "(optional)"', 'Nothing, people will notice when something is missing after they have sent it'], answer: 1, explain: 'That\'s calmer and clearer.' },
    { q: 'Why doesn\'t "Email again" help much?', options: ['It\'s forbidden', 'It takes up too much space', 'People copy the mistake, and it costs everybody time'], answer: 2, explain: 'Better: show the address in large letters.' }
  ],
  project:
  {
    id: 'ask-less-p',
    title: 'Cut a form',
    instructions: `<p>Take a real form and shorten it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which form? How many fields?', placeholder: '...', rows: 4 }, { label: 'For each field: what\'s it needed for, in your opinion?', placeholder: '...', rows: 4 }, { label: 'Which ones go, which are asked later, which become optional?', placeholder: '...', rows: 4 }, { label: 'How many are left, and how much time does that save?', placeholder: '...', rows: 4 }, { label: 'What would be the loss for the company?', placeholder: '...', rows: 4 }],
    checklist: ['For at least two fields I found a way to find out the answer without asking'],
    model: `<p><b>Registration for a sports course:</b> 17 fields.</p>
<p><b>Go:</b> title, place of birth, telephone 2, "How did you find us?", IBAN again. <b>Later:</b> size of T-shirt. <b>Optional:</b> illnesses (with reason).</p>
<p><b>Left:</b> name, email, date of birth (insurance), course, IBAN, emergency contact. 6 fields.</p>
<p><b>Time:</b> 4 minutes down to 70 seconds.</p>
<p><b>Without asking:</b> the town from the postcode, the bank from the IBAN.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
