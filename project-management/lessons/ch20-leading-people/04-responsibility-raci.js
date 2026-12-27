window.LESSONS.push({
  id: 'responsibility-raci',
  title: 'Responsibility',
  summary: 'RACI, delegation and clear handovers.',
  sections: [
    {
      heading: '"I thought you were doing that"',
      html: `
<p>Most things don't get forgotten because somebody's lazy, but because two people each thought it was the other. A <b>RACI chart</b> clears that up, for each task:</p>
<ul><li><b>R</b> <i>Responsible:</i> does it. May be several.</li><li><b>A</b> <i>Accountable:</i> answers for it and signs. <b>Exactly one.</b></li><li><b>C</b> <i>Consulted:</i> is asked <b>beforehand</b>. Has a say, no veto.</li><li><b>I</b> <i>Informed:</i> hears about it <b>afterwards</b>.</li></ul>
<p>The most important rule is the A: if two answer for it, nobody does.</p>
`
    },
    {
      heading: 'Reading a chart',
      html: `
<ul><li><b>A row without an A:</b> nobody decides. It'll get stuck.</li><li><b>Two As:</b> there'll be a quarrel, or silence.</li><li><b>A row full of Cs:</b> you'll be asking eight people whether the wall may be yellow.</li><li><b>A column full of Rs:</b> this person will be ill in March.</li></ul>
`
    },
    {
      heading: 'Delegating means giving something away',
      html: `
<p>Between "Do exactly this" and "Do as you like" there are steps. Say which one you mean:</p>
<ol><li>Look into it and tell me. <b>I decide.</b></li><li>Look into it, make a suggestion. <b>I decide.</b></li><li>Decide, but <b>ask me</b> before you do it.</li><li>Decide, do it, <b>tell me</b> afterwards.</li><li>Decide and do it. I don't need to know anything.</li></ol>
<p>Most disappointments come from one person meaning 2 and the other hearing 4.</p>
<p>And a <b>handover</b> needs four things: <i>what, for what, by when, and what does finished look like?</i> Then let the other person say it in their own words.</p>
`,
      tip: 'Don\'t make a RACI for everything. Only for what has already gone wrong or where three departments meet. Ten rows are enough.'
    }
  ],
  exercises: [
    {
      id: 'responsibility-raci-1',
      title: 'Three signatures',
      instructions: `<p>Every order of material needs the A of Tom, Tess and Rosa. It takes a week. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Only Rosa signs.', why: 'She\'s out on site, and everything waits for her.' },
      { text: 'Send reminders.', why: 'Now it takes six days.' },
      { text: 'One A: Tom, up to $500. Above that Rosa. Tess gets an I on every order.', why: 'One answers for it, and the money remains visible.' },
      { text: 'Leave out all signatures.', why: 'Then Tess will find out in June.' }
    ],
      answer: 2
    },
    {
      id: 'responsibility-raci-2',
      title: 'Which letter?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['R', 'A', 'C', 'I'],
      items: [
      { text: 'Lee lays the cable', bucket: 'R', why: '' },
      { text: 'Noor writes the text', bucket: 'R', why: '' },
      { text: 'Rosa signs off the menu, and answers for it', bucket: 'A', why: '' },
      { text: 'The authority is asked before the wall comes down', bucket: 'C', why: '' },
      { text: 'Ida\'s opinion is wanted before the list is final', bucket: 'C', why: '' },
      { text: 'The neighbours get a letter with the date', bucket: 'I', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How many people should have the A for a task?', options: ['None, the team\'s responsible', 'Exactly one', 'Two, for safety', 'All of them'], answer: 1, explain: 'If two answer for it, nobody does.' },
    { q: 'What\'s the difference between C and I?', options: ['There is none', 'C is asked beforehand, I hears about it afterwards', 'C decides, I helps', 'C is more important'], answer: 1, explain: 'Before and after.' },
    { q: '"Look into it and make a suggestion." Who decides?', options: ['You', 'The other person', 'Both', 'The team'], answer: 0, explain: 'That\'s step 2. Say it openly.' }
  ],
  project:
  {
    id: 'responsibility-raci-p',
    title: 'A small RACI',
    instructions: `<p>Take something with at least three people that has gone wrong before.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four to six tasks, one per line', placeholder: '...', rows: 4 }, { label: '2. For each: R, A, C, I with names', placeholder: '...', rows: 4 }, { label: '3. Where was there no A or two of them until now?', placeholder: '...', rows: 4 }, { label: '4. Something you\'re handing over: which of the five steps do you mean?', placeholder: '...', rows: 4 }],
    checklist: ['Every line has exactly one A', 'At most two Cs per line', 'I\'ve said the delegation step out loud'],
    model: `<p><b>Holiday, four people. Booking the flat:</b> R me, A me, C my wife, I children. <b>Packing the medicine:</b> R my wife, A my wife. <b>Dog:</b> R daughter, A daughter, C neighbour. <b>Car:</b> R me, A my wife (she always notices whether the tyres are flat). <b>Food for the journey:</b> R son, A son!, I everybody.</p>
<p><b>Until now:</b> Medicine had no A. In 2024, we looked for a pharmacy in a village with eleven houses.</p>
<p><b>Handing over:</b> the food. Step 5. Even if it's only biscuits.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
