window.LESSONS.push({
  id: 'form-errors',
  title: 'Errors in forms',
  summary: 'When to check, where to show it.',
  sections: [
    {
      heading: 'Scolded after one letter',
      html: `
<p>Marek types the first letter of the email address: "m". At once it says in red: "Invalid email address!" Marek hasn't finished yet. That's like a teacher who corrects you while you're speaking.</p>
<p>The other extreme: everything's only checked at the end, and then one line appears at the very top: "3 errors". Where?</p>
`
    },
    {
      heading: 'When?',
      html: `
<ol><li><b>First, help so that no error arises:</b> right field, hint, suggestions.</li><li><b>When leaving a field,</b> if something's clearly wrong. Not for empty fields: people jump around.</li><li><b>After "Continue":</b> everything.</li><li><b>While correcting,</b> check with every letter, so that the error disappears as soon as it's fixed.</li></ol>
`
    },
    {
      heading: 'Where?',
      html: `
<ul><li><b>Right at the field,</b> between label and field or below it. Close to the error.</li><li>With an <b>icon, a word and a border.</b> Never colour alone (Chapter 15).</li><li><b>For longer forms, a list at the top in addition:</b> "Two things are missing", with links that jump to the fields. And the focus goes there, so that a screen reader reads it out.</li><li><b>Everything already typed stays.</b> Deleting is unforgivable.</li></ul>
`
    },
    {
      heading: 'What does it say?',
      html: `
<p>You know this from Chapter 11: <b>what's wrong, and how to put it right.</b> "The day is in the past. Choose from today, 12 June, on." Not "Invalid input".</p>
`,
      tip: 'In your test, make mistakes deliberately: too short, too long, empty, with a space, with emoji, in Khmer script. Every message you see is one that somebody will see at the worst moment.'
    }
  ],
  exercises: [
    {
      id: 'form-errors-1',
      title: 'Put the errors in their places',
      instructions: `<p>Two errors stand somewhere at the top, unclear. Take them out, and write one message into each of the two fields.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="Payment"
  t text "Payment" size=24 weight=700
  e text "Error in 2 fields. Codes E12, E40." color=red
  a field "Card number" value="4242 4242 4242"
  b field "Valid until" value="04/25"
  c button "Pay $12" kind=main w=fill`,
      can: { a: ['error', 'hint'], b: ['error', 'hint'] }, remove: ['e'], check: ['long', 'contrast'],
      goals: [
      { t: 'The line with the codes is gone', f: function (s, h) { return (!h.has('e')); } },
      { t: 'Message at the card number: how many digits are missing, or should there be?', f: function (s, h) { return (/\d|four/i.test(h.p('a', 'error') || '') && /digit/i.test(h.p('a', 'error') || '')); } },
      { t: 'Message at "Valid until": the card has expired', f: function (s, h) { return (/expired|run out|past|no longer|2025/i.test(h.p('b', 'error') || '')); } },
      { t: 'Neither of them blames anybody ("invalid", "wrong", "failed")', f: function (s, h) { return (['a', 'b'].every(function (k) { return (h.p(k, 'error') || '').length > 8 && !/invalid|wrong|fail|illegal/i.test(h.p(k, 'error')); })); } },
      { t: 'What\'s been typed is still there', f: function (s, h) { return (h.p('a', 'value') === '4242 4242 4242' && h.p('b', 'value') === '04/25'); }, keep: true }
    ],
      hint: '"4 digits are missing: there are 16 on the card." and "This card expired in April 2025. Please use another one."',
      solution: `remove e
a error="4 digits are missing. There are 16 on the card."
b error="This card expired in April 2025. Please use another one."`
    },
    {
      id: 'form-errors-2',
      title: 'From "Continue" to "corrected"',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['All fields are checked', 'At the top it says how many things are missing, with links', 'The link jumps to the first field with an error', 'The message at the field disappears as soon as it\'s right']
    },
    {
      id: 'form-errors-3',
      title: 'When is an empty required field reported?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'As soon as somebody has jumped over it with Tab', why: 'They may only be having a look around.' },
      { text: 'After "Continue"', why: 'Then it\'s certain that it was forgotten.' },
      { text: 'When the page opens', why: 'Welcome, you\'ve made 5 mistakes!' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When do you report an incomplete email address?', options: ['With the first letter', 'When people leave the field', 'Not at all, it simply isn\'t sent and people will ask when nothing arrives'], answer: 1, explain: 'And then check along while they\'re correcting.' },
    { q: 'Where does an error message stand?', options: ['In a dialog', 'At the bottom of the page in red', 'Right at the field, and in long forms also in a list at the top'], answer: 2, explain: 'Close to the error, with a link to it.' },
    { q: 'What must never happen after an error?', options: ['That what\'s been typed is deleted', 'That the message is shown in two places', 'That the cursor jumps to the first field in which something is missing'], answer: 0, explain: 'That\'s the last straw.' }
  ],
  project:
  {
    id: 'form-errors-p',
    title: 'Provoke errors',
    instructions: `<p>Make ten deliberate mistakes in a form.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which form? Which ten mistakes?', placeholder: '...', rows: 4 }, { label: 'When did each message come? Where did it stand?', placeholder: '...', rows: 4 }, { label: 'Was anything deleted?', placeholder: '...', rows: 4 }, { label: 'The best and the worst message', placeholder: '...', rows: 4 }, { label: 'Two better ones, by you', placeholder: '...', rows: 4 }],
    checklist: ['Emoji, an empty field and something far too long were among them'],
    model: `<p><b>Registration at a gym.</b> Empty, "m", without @, with a space, birthday tomorrow, 31 February, emoji in the name, 300 letters, minus sign, copied text with a line break.</p>
<p><b>When:</b> everything only after "Send", at the top. <b>Deleted:</b> the password, both times.</p>
<p><b>Best:</b> "31 February doesn't exist." <b>Worst:</b> "Field validation error".</p>
<p><b>Better:</b> "Your name is longer than 100 characters. Please shorten it, we'll put the full one in later." "There's a space in the address."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
