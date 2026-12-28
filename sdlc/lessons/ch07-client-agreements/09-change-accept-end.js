window.LESSONS.push({
  id: 'change-accept-end',
  title: 'Changing, accepting and ending',
  summary: 'Change orders, acceptance, warranty, late payment, termination and handover.',
  sections: [
    {
      heading: '"That was included, wasn\'t it?"',
      html: `
<p>In every project comes the sentence. Usually nobody means any harm: both really do remember it differently. Then a clear, friendly way helps:</p>
<ol><li><b>Listen:</b> what is needed, and what for?</li><li><b>Look it up:</b> is it in the statement of work? In the list "not included"?</li><li><b>Three possible answers:</b> "Yes, it's included." "No, but we can do it for ..." "It isn't clear. Let's find a fair way."</li><li><b>Write it down:</b> a <b>change order</b> with what, price, new date, two signatures.</li></ol>
`
    },
    {
      heading: 'Accepting it',
      html: `
<p><b>Acceptance</b> is the moment at which the client says: "That's what was agreed." It's important because much depends on it: the last payment, the beginning of the warranty, often also the handover of the rights.</p>
<p>Agree on <b>how it's checked</b> (test cases), <b>how long</b> there's time, and what happens with <b>small faults</b>: "Accepted, with this list of seven small things until 15 May."</p>
<p>The <b>warranty</b> means: for a certain time, faults are repaired for free. A fault is something that's <b>different from what was agreed</b>. A new wish isn't a fault.</p>
`
    },
    {
      heading: 'A clean end',
      html: `
<p>Every contract ends. Good if it says how: how long before, what's paid, what's handed over. A handover has a list:</p>
<ul><li>code and history, designs, instructions</li><li>all accounts and keys, and a change of the passwords afterwards</li><li>a list of what's coming up: certificates, updates, notice periods</li><li>the data, and proof that copies are deleted</li></ul>
`,
      tip: 'Practise the handover while everybody still likes each other: once a year, somebody else puts the system up from the instructions alone.'
    }
  ],
  exercises: [
    {
      id: 'change-accept-end-1',
      title: 'Fault or change?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fault, free', 'Change, costs'],
      items: [
      { text: 'The reminder comes two days before instead of one', bucket: 'Fault, free', why: 'Different from what was agreed.' },
      { text: 'The reminder should also come by text message', bucket: 'Change, costs', why: 'New.' },
      { text: 'On an older iPhone from the agreed list, the button can\'t be seen', bucket: 'Fault, free', why: 'The list was agreed.' },
      { text: 'The text on the start page should sound friendlier', bucket: 'Change, costs', why: 'The old one was accepted.' },
      { text: 'Test case 7 worked, and since the last update it doesn\'t any more', bucket: 'Fault, free', why: 'You broke it.' },
      { text: 'A fourth shop is to be added', bucket: 'Change, costs', why: 'Not part of it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a change order?', options: ['A short written agreement on what changes, what it costs and what the new date is', 'An apology', 'A new contract from the start'], answer: 0, explain: 'Signed before the work on it begins.' },
    { q: 'What is covered by the warranty?', options: ['New wishes', 'Things that are different from what was agreed', 'Everything, for ever'], answer: 1, explain: 'That\'s why it matters what was agreed.' },
    { q: 'A client pays late. What\'s the first step?', options: ['Switch off the system', 'A lawyer', 'A friendly question, then a written reminder with a date'], answer: 2, explain: 'Mostly the bill is in the wrong folder.' }
  ],
  project:
  {
    id: 'change-accept-end-p',
    title: 'A change order',
    instructions: `<p>Write a change order for: "Customers should also be reminded by text message."</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What is changed, and what for?', placeholder: '...', rows: 4 }, { label: '2. What does it touch?', placeholder: '...', rows: 4 }, { label: '3. Price once and every month, new date', placeholder: '...', rows: 4 }, { label: '4. What if we don\'t do it?', placeholder: '...', rows: 4 }, { label: '5. Who agrees?', placeholder: '...', rows: 4 }],
    checklist: ['Running costs are mentioned', 'The date has been checked, not guessed', 'It\'s signed before anybody begins'],
    model: `<p><b>Change 3, 20 April 2027.</b> Reminders also by text message, because one in six customers doesn't read emails in time.</p>
<p><b>Touches:</b> the booking form (phone number, consent), the reminders, two test cases, the data agreement (one more company).</p>
<p><b>Price:</b> $1,900 once, about $0.06 per message, that's around $15 a month. <b>Date:</b> 17 May instead of 3 May for this part. The first version isn't affected.</p>
<p><b>Without it:</b> everything works, with emails only.</p>
<p><b>Agreed:</b> Rosa, Noor.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
