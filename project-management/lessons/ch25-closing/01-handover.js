window.LESSONS.push({
  id: 'handover',
  title: 'Acceptance and handover',
  summary: 'Sign-off, documents, training and support.',
  sections: [
    {
      heading: 'The most dangerous week',
      html: `
<p>Everything's built. Tom's already thinking about the next site. Ida's supposed to run a café from tomorrow on, and nobody's shown her where the water's turned off. The step <b>from the project to everyday life</b> is where good results get lost.</p>
<p>Two things that are often mixed up:</p>
<ul><li><b>Acceptance:</b> the client says in writing: "This is what we agreed." With a list of what's still missing.</li><li><b>Handover:</b> other people can and want to run it. That takes longer than a signature.</li></ul>
`
    },
    {
      heading: 'What belongs to it',
      html: `
<div class="tbl"><table><tr><th>What</th><th>Question to test it</th></tr><tr><td><b>Acceptance</b> with date, signature and list of remaining work</td><td>Are the criteria from the scope met? (Chapter 5)</td></tr><tr><td><b>Documents:</b> plans, guarantees, instructions, passwords</td><td>Does Ida find the oven's guarantee in two minutes?</td></tr><tr><td><b>Training</b></td><td>Has she done it herself, with you standing beside her saying nothing?</td></tr><tr><td><b>Support:</b> who helps, until when, how quickly</td><td>Whom does she ring on Saturday at eight?</td></tr><tr><td><b>Owner:</b> a name, from a date on</td><td>Does this person know, and did they say yes?</td></tr></table></div>
<p>The new owner doesn't come at the end. Ida was there when the counter was chosen (Chapter 4), at the first test, and at the trial opening.</p>
`
    },
    {
      heading: 'Hypercare',
      html: `
<p>For the first two to four weeks after the start, the project team stays close by. In IT this is called <b>hypercare</b>: short paths, quick help, a look at the numbers every morning. Say on the first day when it'll end, and what has to be true for that: "Until 11 June, if there were no more than two calls in the last week."</p>
`,
      tip: 'The best test of a handover: you take a day off, and hand in your phone. Before the end of the project, not after it.'
    }
  ],
  exercises: [
    {
      id: 'handover-1',
      title: 'The signature',
      instructions: `<p>Rosa: "It looks wonderful, I'll sign!" You know that the hood over the oven is still missing. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take a photo.', why: 'Lovely. But no substitute.' },
      { text: 'Let her sign. She\'ll notice the hood.', why: 'She\'ll also notice that you knew.' },
      { text: '"Wonderful. Before that, three things are open: the hood by the 20th, the lamp in the toilet, the plans. I\'ll write them on it."', why: 'Accepted, with a list. Everybody knows what\'s still to come.' },
      { text: 'Don\'t have it signed until everything\'s perfect.', why: 'Then the café opens in autumn.' }
    ],
      answer: 2
    },
    {
      id: 'handover-2',
      title: 'Finished, or only built?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Handed over', 'Only built'],
      items: [
      { text: 'Ida switched the oven on and off, cleaned it and changed the filter', bucket: 'Handed over', why: '' },
      { text: 'The number for emergencies hangs beside the fuse box', bucket: 'Handed over', why: '' },
      { text: 'Milo has turned the water off once', bucket: 'Handed over', why: '' },
      { text: 'The manual\'s in a box with Tom', bucket: 'Only built', why: '' },
      { text: '"Lee knows how that works"', bucket: 'Only built', why: '' },
      { text: 'The guarantee\'s in somebody\'s mailbox', bucket: 'Only built', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between acceptance and handover?', options: ['None', 'Acceptance: it\'s what was agreed. Handover: others can run it', 'Handover comes first', 'Acceptance is spoken'], answer: 1, explain: 'The signature takes a minute, the handover takes weeks.' },
    { q: 'When does the later owner join the project?', options: ['On the last day', 'As early as possible, and at the important tests', 'After the acceptance', 'Never'], answer: 1, explain: 'Then it\'s already theirs on the first day.' },
    { q: 'What\'s hypercare?', options: ['Intensive care', 'A short time after the start in which the project team helps quickly and stays close', 'Particularly careful planning', 'A guarantee for five years'], answer: 1, explain: 'With an end that\'s been agreed.' }
  ],
  project:
  {
    id: 'handover-p',
    title: 'Hand something over',
    instructions: `<p>A task, a flat, a club job: something that somebody else is going to take on.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who\'s going to be the owner, from when on? Do they know?', placeholder: '...', rows: 4 }, { label: '2. The five things without which it won\'t work', placeholder: '...', rows: 4 }, { label: '3. What do they do themselves while you\'re watching?', placeholder: '...', rows: 4 }, { label: '4. Whom do they ring, and until when?', placeholder: '...', rows: 4 }],
    checklist: ['The other person has done it once themselves', 'Everything\'s in one place', 'There\'s a date on which my help ends'],
    model: `<p><b>Treasurer of the club, from me to Noor, from 1 March.</b> She knows, and said yes ("if you stay for one more quarter").</p>
<p><b>Five things:</b> access to the account, the table, the folder with receipts, the list of who still has to pay, the tax adviser's number.</p>
<p><b>Herself:</b> the February bookings. I sat beside her and drank tea. Twice I had to hold my own hand.</p>
<p><b>Until 31 May</b> she can always ring. After that, only for coffee.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
