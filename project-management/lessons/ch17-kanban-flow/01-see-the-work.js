window.LESSONS.push({
  id: 'see-the-work',
  title: 'See the work',
  summary: 'Columns, cards and clear rules.',
  sections: [
    {
      heading: 'Begin with what you do now',
      html: `
<p><b>Kanban</b> is Japanese for a sign or card. At Toyota, cards showed from the 1950s on when new parts were needed: only what was used up was made again. David Anderson carried the idea over to knowledge work around 2007.</p>
<p>Kanban doesn't demand any new roles or meetings. It says: <b>begin with what you do now</b>, make it visible, and improve it in small steps. That's why it often works where a great change would be refused.</p>
<p>Its practices:</p>
<ol><li><b>Make the work visible.</b></li><li><b>Limit</b> what is in progress.</li><li><b>Manage the flow,</b> not the people.</li><li>Make <b>rules</b> explicit.</li><li>Build in <b>feedback</b>.</li><li><b>Improve</b> together, with small experiments.</li></ol>
`
    },
    {
      heading: 'A board that tells the truth',
      html: `
<p>"To do, Doing, Done" is a beginning, but it hides the most interesting thing: <b>where the work is waiting</b>. Follow one piece of work and write down every station, including the waiting. In many offices, it turns out: two hours of work, nine days of lying around.</p>
<p>> New | Text | <b>Waits for photo</b> | Photo | <b>Waits for Ida</b> | Online</p>
<p>Two kinds of columns: where somebody works, and where something waits. You can only reduce what you can see.</p>
`
    },
    {
      heading: 'Rules on the board',
      html: `
<p>Write under every column when a card may <b>leave</b> it: "Text: spelling checked, at most 60 words". Then nobody has to ask, and nobody has to guess. If a rule doesn't work, you change it together. Everybody can see it.</p>
`,
      tip: 'Walk along the board from right to left. What\'s furthest along comes first: a card that\'s nearly finished is worth more than three that have just been begun.'
    }
  ],
  exercises: [
    {
      id: 'see-the-work-1',
      title: 'Work or waiting?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Somebody\'s working', 'Waiting'],
      items: [
      { text: 'Noor writes the text', bucket: 'Somebody\'s working', why: '' },
      { text: 'Ida checks the price', bucket: 'Somebody\'s working', why: '' },
      { text: 'The text is finished, a photo is missing', bucket: 'Waiting', why: '' },
      { text: 'The mail to the grower has been sent, no answer yet', bucket: 'Waiting', why: '' },
      { text: 'Approved, but it only goes online on Fridays', bucket: 'Waiting', why: '' }
    ]
    },
    {
      id: 'see-the-work-2',
      title: 'Where to begin?',
      instructions: `<p>A department that has worked in the same way for 15 years wants to "become agile". What do you suggest for the first month?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Hang up a board that shows the work exactly as it is now. Change nothing yet.', why: 'Seeing alone raises good questions, and it doesn\'t threaten anybody.' },
      { text: 'Buy a tool.', why: 'Then you\'ve got the old process, with a login.' },
      { text: 'Limit everything to one card.', why: 'Good intention, too early.' },
      { text: 'New roles, new meetings, a training week.', why: 'A great deal at once. Many will wait until it\'s over.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does Kanban demand first?', options: ['New roles', 'Sprints of two weeks', 'Beginning with what you do now, and making it visible', 'A tool'], answer: 2, explain: 'Evolution instead of revolution.' },
    { q: 'Why waiting columns?', options: ['So that the board looks fuller', 'Because that\'s where work spends most of its time, and otherwise nobody sees it', 'Because it\'s prescribed', 'So that somebody can be blamed'], answer: 1, explain: 'What you can see, you can reduce.' },
    { q: 'In which direction do you walk along the board?', options: ['From left to right', 'From right to left', 'By person', 'By colour'], answer: 1, explain: 'Finish first, then begin.' }
  ],
  project:
  {
    id: 'see-the-work-p',
    title: 'Follow one piece of work',
    instructions: `<p>Take one thing that's finished (a letter, a repair, a post) and trace its way.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All the stations, with the waiting', placeholder: '...', rows: 4 }, { label: '2. How long was it worked on, and how long did it lie there?', placeholder: '...', rows: 4 }, { label: '3. Your columns', placeholder: '...', rows: 4 }, { label: '4. The rule for leaving one of the columns', placeholder: '...', rows: 4 }],
    checklist: ['At least one column is a waiting column', 'I\'ve written down real times, not wishes', 'I know where it lay longest'],
    model: `<p><b>School trip form:</b> in the bag (2 days) | on the kitchen table (3 days) | <b>signed (1 minute)</b> | in the bag (1 day) | handed in.</p>
<p><b>Work:</b> 1 minute. <b>Lying around:</b> 6 days.</p>
<p><b>Columns:</b> New | Waits for signature | Goes back tomorrow | Gone.</p>
<p><b>Rule</b> for "Waits for signature": it leaves on the same evening, at dinner, with the pen that hangs there on a string.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
