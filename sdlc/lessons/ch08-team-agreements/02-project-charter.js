window.LESSONS.push({
  id: 'project-charter',
  title: 'Project charter and scope statement',
  summary: 'Goal, limits and authority on one page, agreed before the work begins.',
  sections: [
    {
      heading: 'The birth certificate of a project',
      html: `
<p>You've won the job. Who says inside the studio: "Now it begins, and Noor leads it"? That's what the <b>project charter</b> does. It's one page, and it's signed by the <b>sponsor</b>: the person who gives the money and stands behind it.</p>
<p>It answers:</p>
<ul><li><b>Why</b> are we doing this? Which goal, with a number?</li><li><b>What's in it, what isn't?</b> (the scope, in five lines)</li><li><b>Who leads it, and what may they decide alone?</b></li><li><b>Limits:</b> money, date, quality</li><li><b>The three greatest risks</b></li><li><b>How do we know that it's over?</b></li></ul>
<p>A <b>scope statement</b> goes deeper: what is delivered, what isn't, what's assumed. In a small studio both fit on one page.</p>
`
    },
    {
      heading: 'The sentence that everybody forgets',
      html: `
<p>"Noor leads the project." And what if Noor wants to spend $900 on a tool? Or move the date by three days?</p>
<p>Without a rule, there are two results. Noor asks every time, and everybody waits. Or Noor decides, and hears afterwards: "You weren't allowed to." So write it down: "Noor decides alone up to $1,000, and on changes of up to three days."</p>
`,
      tip: 'Read the charter aloud in the first meeting. If somebody frowns at "not in it", you\'ve just saved a month.'
    }
  ],
  exercises: [
    {
      id: 'project-charter-1',
      title: 'Who may decide?',
      instructions: `<p>Noor decides alone up to $1,000 and three days. Beyond that, Mira.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Noor', 'Mira'],
      items: [
      { text: 'A tool for tests for $240 a year', bucket: 'Noor', why: 'Below the limit.' },
      { text: 'The first version comes two weeks later', bucket: 'Mira', why: 'More than three days.' },
      { text: 'A review moves from Tuesday to Thursday', bucket: 'Noor', why: 'Two days.' },
      { text: 'A second front desk for $4,000 more', bucket: 'Mira', why: 'Changes the scope and the money.' },
      { text: 'Which lesson of the workshop comes first', bucket: 'Noor', why: 'Daily work.' },
      { text: 'Stopping the project', bucket: 'Mira', why: 'The one who gives the money ends it, too.' }
    ]
    },
    {
      id: 'project-charter-2',
      title: 'The charter that nobody signed',
      instructions: `<p>You've written the charter. Mira says: "Looks good, just start." No signature, no clear yes. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Thank you. May I write in the channel: \'Mira agreed on 8 January: goal, limits, Noor decides up to $1,000\'? Please put a tick under it."', why: 'Small, friendly, and it counts.' },
      { text: 'Wait until she signs on paper', why: 'Perhaps until March.' },
      { text: 'Write a longer version', why: 'The length wasn\'t the problem.' },
      { text: 'Start. She said it looks good.', why: '"Looks good" isn\'t "I agree to $48,000 and to Noor deciding".' }
    ],
      answer: 0,
      explain: 'It doesn\'t have to be ink. It has to be a clear yes that everybody can find.'
    }
  ],
  quiz: [
    { q: 'What is a project charter mainly?', options: ['A detailed schedule', 'One page that says why, with which limits, and who may decide', 'A contract with the client'], answer: 1, explain: 'The sponsor signs it, and the project exists.' },
    { q: 'Why write down what the leader may decide alone?', options: ['Otherwise either everybody waits, or there\'s trouble afterwards', 'To control them', 'Because the law demands it'], answer: 0, explain: 'A limit makes people free below it.' },
    { q: 'Who signs the charter?', options: ['The client', 'All developers', 'The sponsor, who gives the money and stands behind it'], answer: 2, explain: 'Usually together with the person who leads the project.' }
  ],
  project:
  {
    id: 'project-charter-p',
    title: 'A charter of your own',
    instructions: `<p>Write a charter for a project from your life: moving house, a party, an exam.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Why, with a number or a date?', placeholder: '...', rows: 4 }, { label: '2. What isn\'t part of it?', placeholder: '...', rows: 4 }, { label: '3. Who leads, and what may they decide alone?', placeholder: '...', rows: 4 }, { label: '4. The two greatest risks', placeholder: '...', rows: 4 }, { label: '5. Over when?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'There\'s a limit up to which one person decides alone', 'It has an end that you can see'],
    model: `<p><b>Why:</b> By 30 June we live in the new flat, for at most $2,400 in moving costs.</p>
<p><b>Not in it:</b> new furniture, painting the hallway.</p>
<p><b>Leads:</b> Sam. Alone up to $150. Beyond that, both of us.</p>
<p><b>Risks:</b> the lift is broken. The internet comes only in July.</p>
<p><b>Over:</b> when the old keys are handed in and the last box is unpacked. All right: the last box but three.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
