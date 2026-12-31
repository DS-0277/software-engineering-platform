window.LESSONS.push({
  id: 'names-dates-money',
  title: 'Names, dates, money',
  summary: 'Assumptions that fail abroad.',
  sections: [
    {
      heading: '"Please enter a valid surname"',
      html: `
<p>Sophea's brother can't register: the form demands at least three letters for the surname. The surname is "Ly". Somebody at some point had the idea that names are longer. Every form contains such <b>assumptions</b>, and they're invisible as long as you live like the people who built it.</p>
`
    },
    {
      heading: 'Dates and times',
      html: `
<ul><li><b>Write the month as a word:</b> "3 April 2027". That's clear everywhere.</li><li>Computers use <b>2027-04-03</b> (ISO 8601), so that sorting works.</li><li>The <b>week</b> starts on Monday, Sunday or Saturday, depending on the country.</li><li><b>09:40 or 9:40 am?</b> Take it from the settings of the device.</li><li><b>Time zones:</b> for a ferry, only the time at the pier counts. For a video call, it's the time where I am. Say which one: "18:00 (your time)".</li><li><b>Not everybody uses our calendar.</b> In Thailand, 2027 is the year 2570.</li></ul>
`
    },
    {
      heading: 'Numbers, units, money',
      html: `
<div class="tbl"><table><tr><th></th><th>US</th><th>Germany</th><th>India</th></tr><tr><td><b>Large number</b></td><td>1,234,567.89</td><td>1.234.567,89</td><td>12,34,567.89</td></tr><tr><td><b>Distance</b></td><td>miles</td><td>kilometres</td><td>kilometres</td></tr><tr><td><b>Temperature</b></td><td>°F</td><td>°C</td><td>°C</td></tr><tr><td><b>Paper</b></td><td>Letter</td><td>A4</td><td>A4</td></tr></table></div>
<p>Nobody has to know that by heart. Browsers and phones can do it by themselves (<code>Intl</code> in JavaScript). You only have to leave the <b>room</b>, and tell Theo: "Number and date in the format of the device."</p>
`
    },
    {
      heading: 'Colours, signs, pictures',
      html: `
<p>In the West, white is for weddings, in parts of Asia for mourning. On the stock market, red means "falling" in Europe and "rising" in China. A thumb up is an insult in some places. A letterbox looks different everywhere. <b>There's no list that you could learn.</b> What helps: simple icons with a word, and one person from the country who looks at it before launch.</p>
`,
      tip: 'Whenever a form says "invalid", ask: invalid for whom? A name that somebody really has can\'t be wrong.'
    }
  ],
  exercises: [
    {
      id: 'names-dates-money-1',
      title: 'Repair the registration form',
      instructions: `<p>Lantern Ferries wants passengers from all over the world. Decide on four fields.</p>`,
      kind: 'doc',
      title: 'New fields for the registration', facts: '<b>Today:</b> "First name (at least 3 letters)", "Last name (A to Z)", "Date of birth 03/04/1990", "Postcode (5 digits)", "Phone (___) ___-____". <b>Needed:</b> a name for the ten-trip card; whether somebody is a child between 4 and 15; a phone number for cancellations, voluntary. Nobody needs the postcode.',
parts: [
  { id: 'name', label: 'The name: which fields, which rules?', hint: 'One field or two? Which characters?', rows: 3, need: [[['one field', 'full name', 'single field'], 'one field for the whole name'], [['any', 'all characters', 'every script', 'all letters', 'all scripts'], 'which characters are allowed']] },
  { id: 'age', label: 'The age: what do you ask?', hint: 'Do we need the date of birth at all?', rows: 3, need: [[['child', 'children', '4 to 15', 'how many'], 'the question about children'], [['no date', 'not the date', 'instead of', 'date of birth isn\'t', 'without'], 'without a date of birth']] },
  { id: 'phone', label: 'The phone number', hint: 'Format, required or not, reason.', rows: 3, need: [[['+', 'country code'], 'the plus sign'], [['optional', 'voluntary'], 'optional'], [['cancel'], 'the reason']] },
  { id: 'post', label: 'The postcode', hint: 'One sentence.', rows: 2, need: [[['remove', 'goes', 'gone', 'delete', 'leave out', 'left out', 'drop'], 'what happens to it']] }
],
check: ['Somebody called "Ly" can register.', 'Every question has a reason.'],
      solution: `name: One field "Full name, the way you write it". Any length from one character on, all characters in every script.
age: "How many children from 4 to 15?" instead of the date of birth.
phone: "Phone (optional), only if a sailing is cancelled." Free text, + and spaces allowed.
post: It goes. Nobody needs it.`
    },
    {
      id: 'names-dates-money-2',
      title: 'Safe everywhere, or an assumption?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Safe', 'Assumption'],
      items: [
      { text: '"3 April 2027"', bucket: 'Safe', why: 'The month as a word.' },
      { text: '"04/03/27"', bucket: 'Assumption', why: 'April, March, or the year 2004?' },
      { text: 'One field for the full name', bucket: 'Safe', why: 'No order demanded.' },
      { text: '"The postcode has 5 digits"', bucket: 'Assumption', why: 'Not in London.' },
      { text: '"Next ferry at 09:40 (local time)"', bucket: 'Safe', why: 'Says which time.' },
      { text: 'A piggy bank as the icon for saving', bucket: 'Assumption', why: 'Not known or liked everywhere.' }
    ]
    },
    {
      id: 'names-dates-money-3',
      title: '"José" is rejected',
      instructions: `<p>The form says: "Invalid characters". What do you change?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The rule: allow all characters', why: 'The name\'s right, the rule is wrong.' },
      { text: 'An additional field "Special characters"', why: 'How is that supposed to work?' },
      { text: '"Please write without accents" as a hint', why: 'Then José no longer has their own name.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How do you write a date that everybody understands?', options: ['03/04/27', '3 April 2027', 'In whatever way the head office writes it, with a note about it in the help section'], answer: 1, explain: 'The month as a word.' },
    { q: 'A form only accepts names with letters from A to Z. What\'s wrong with that?', options: ['Nothing, that\'s the standard', 'It takes too long to type', 'Many real names contain other letters or other scripts'], answer: 2, explain: 'A name that somebody has can\'t be invalid.' },
    { q: 'Who decides whether "1.250,00" or "1,250.00" appears?', options: ['The settings of the person\'s device', 'The designer, once for everybody in the world', 'The country in which the server stands'], answer: 0, explain: 'Leave the room, and use the built-in functions.' }
  ],
  project:
  {
    id: 'names-dates-money-p',
    title: 'Your invisible assumptions',
    instructions: `<p>Look through your project for assumptions about names, dates, money and habits.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Names: how many fields, which rules?', placeholder: '...', rows: 4 }, { label: 'Dates and times: how are they written?', placeholder: '...', rows: 4 }, { label: 'Numbers, units, money', placeholder: '...', rows: 4 }, { label: 'Pictures, icons, colours that could mean something else', placeholder: '...', rows: 4 }, { label: 'The two most important repairs', placeholder: '...', rows: 4 }],
    checklist: ['I looked for at least one person or place for which each assumption is wrong'],
    model: `<p><b>Bins app.</b></p>
<p><b>Names:</b> "First name", shown as an initial. Two people start with J! New: the whole name as they write it.</p>
<p><b>Dates:</b> "Tue 5" becomes "Tuesday, 5 January".</p>
<p><b>Units:</b> none. <b>Colours:</b> blue is paper here, but glass in other towns. New: always with a word.</p>
<p><b>Repairs:</b> 1. Names free. 2. A word on every bin.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
