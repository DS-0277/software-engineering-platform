window.LESSONS.push({
  id: 'right-field',
  title: 'The right field',
  summary: 'Dates, numbers, addresses, passengers.',
  sections: [
    {
      heading: '03/04/2027',
      html: `
<p>Is that the 3rd of April or the 4th of March? In the USA the month comes first, in most countries the day. Marek writes 3.4., Leila writes 3/4, and the system wants 2027-04-03. Three people, three truths, one ferry.</p>
<p><b>The machine should understand people, not the other way round.</b></p>
`
    },
    {
      heading: 'What fits what?',
      html: `
<div class="tbl"><table><tr><th>Question</th><th>Good field</th><th>Avoid</th></tr><tr><td>Day in the near future</td><td>shortcuts plus calendar</td><td>three lists</td></tr><tr><td>Date of birth</td><td>three number fields: day, month, year</td><td>calendar (400 clicks back)</td></tr><tr><td>Number of people</td><td>stepper</td><td>free text</td></tr><tr><td>Card number</td><td>one field that forgives spaces</td><td>four boxes</td></tr><tr><td>Phone number</td><td>one text field, + and spaces allowed</td><td>"digits only!"</td></tr><tr><td>Address</td><td>search that suggests addresses, with "enter by hand"</td><td>seven required fields</td></tr><tr><td>Name</td><td><b>one</b> field, "Name"</td><td>first name and surname separately (Chapter 24)</td></tr><tr><td>Country</td><td>field with suggestions</td><td>a list of 195</td></tr></table></div>
`
    },
    {
      heading: 'Forgive',
      html: `
<p>A field should accept <b>every understandable spelling</b>: <code>0555 0142</code>, <code>+1 555 0142</code>, <code>555-0142</code>. Tidying up is a line of code for the computer and an annoyance for people. The same goes for spaces before and after, and for capitals.</p>
`,
      tip: 'Ask three people for their phone number, and watch how they write it down. That\'s your list of what the field has to understand.'
    }
  ],
  exercises: [
    {
      id: 'right-field-1',
      title: 'Which field?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Stepper', 'Three number fields', 'Shortcuts and calendar', 'One tolerant text field'],
      items: [
      { text: 'How many bicycles?', bucket: 'Stepper', why: '0 to 4.' },
      { text: 'Date of birth', bucket: 'Three number fields', why: 'Known by heart, nobody wants to scroll.' },
      { text: 'Day of travel', bucket: 'Shortcuts and calendar', why: 'Mostly today or soon.' },
      { text: 'Telephone', bucket: 'One tolerant text field', why: 'Spaces and + allowed.' },
      { text: 'Card number, 16 digits', bucket: 'One tolerant text field', why: 'Set the spaces automatically.' },
      { text: 'How many children from 4 to 15?', bucket: 'Stepper', why: 'Small number.' }
    ]
    },
    {
      id: 'right-field-2',
      title: 'Who\'s coming along?',
      instructions: `<p>The number of people is asked as free text. Build a row with a stepper (minus, number, plus) for "Adults". The buttons have to be large enough.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=16 title="Passengers"
  t text "Who's travelling?" size=24 weight=700
  f field "Number and kind of persons"
  row frame dir=row justify=between align=center
    n text "Adults" size=18
    st frame dir=row gap=12 align=center
      m button "−" kind=second w=32 h=32
      z text "1" size=20 weight=700
      p button "+" kind=second w=32 h=32`,
      can: { m: ['w', 'h'], p: ['w', 'h'], n: ['text'] }, remove: ['f'], add: [['A hint about age', 'type "Text" size=14 color=soft', 's']], check: ['target', 'small', 'contrast'],
      goals: [
      { t: 'The free text field is gone', f: function (s, h) { return (!h.has('f')); } },
      { t: 'Minus and plus are at least 44 by 44', f: function (s, h) { return (['m', 'p'].every(function (k) { return h.n(k).w >= 44 && h.n(k).h >= 44; })); } },
      { t: 'The two buttons are the same size', f: function (s, h) { return (h.n('m').w === h.n('p').w && h.n('m').h === h.n('p').h && h.n('m').w >= 44); } },
      { t: 'A line explains who counts as an adult', f: function (s, h) { return (h.all('text').some(function (x) { return /1[56]|age|older/i.test(x.text || ''); })); } }
    ],
      hint: 'Remove the field, set w and h to 48, and add the hint "From 16 years".',
      solution: `remove f
m w=48 h=48
p w=48 h=48
add a1 text "From 16 years. Children under 4 travel free." size=14 color=soft in s`
    },
    {
      id: 'right-field-3',
      title: 'The card number is typed with spaces',
      instructions: `<p>"Error: digits only." What's the right solution?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Accept the spaces and remove them in the background', why: 'One line of code.' },
      { text: 'Block the space bar', why: '"Is my keyboard broken?"' },
      { text: 'Write "without spaces" beside it', why: 'People copy from the card, and there are spaces on it.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What suits a date of birth?', options: ['A calendar that starts with the present month', 'Three number fields: day, month, year', 'A slider from 1920 up to today, on which the year can be set quickly'], answer: 1, explain: 'Everybody knows it by heart and types it quickly.' },
    { q: 'What should a phone number field do with spaces?', options: ['Report an error', 'Show a hint that they aren\'t allowed', 'Accept them and tidy up by itself'], answer: 2, explain: 'The machine adapts to people.' },
    { q: 'Most passengers travel today or tomorrow. How do you ask for the day?', options: ['Buttons "Today" and "Tomorrow", the calendar behind them', 'A field with the format YYYY-MM-DD', 'A calendar for the whole year, so that everyone has the same options at hand'], answer: 0, explain: 'The frequent case takes one touch.' }
  ],
  project:
  {
    id: 'right-field-p',
    title: 'Fields that forgive',
    instructions: `<p>Write down for five questions which field you use and what it understands.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Question, field, reason (five times)', placeholder: '...', rows: 4 }, { label: 'Three spellings each that must be accepted', placeholder: '...', rows: 4 }, { label: 'What do you offer as a shortcut?', placeholder: '...', rows: 4 }, { label: 'Which one do you leave to the browser or the phone?', placeholder: '...', rows: 4 }],
    checklist: ['I watched at least two people writing down a date'],
    model: `<p><b>Collection day:</b> seven buttons. <b>First collection:</b> shortcut "this week / next week". <b>Time:</b> the phone's time field. <b>People:</b> one field, several names with a comma, a space or a new line. <b>Phone for invitations:</b> from the contacts, or typed.</p>
<p><b>Spellings:</b> "Jo, Sam, Alex", "Jo Sam Alex", one below the other. 0170 123, +49 170 123, 0170/123.</p>
<p><b>Watched:</b> 3.4., 3rd April, 03-04. Three people, three ways.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
