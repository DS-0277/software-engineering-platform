window.LESSONS.push({
  id: 'finding-stakeholders',
  title: 'Finding stakeholders',
  summary: 'People who affect the project or are affected by it, including those who never come to a meeting.',
  sections: [
    {
      heading: 'Who has a stake in it?',
      html: `
<p>A <b>stakeholder</b> is anybody who can influence your project, or whose life changes because of it. For the café you quickly think of Rosa, Tom and the guests. But who else?</p>
<p>The neighbour behind the hedge will hear the coffee machine from the garden. The town gives the permission. The people at the tills will be asked "Where is the toilet?" forty times a day. The bakery next door has sold coffee for thirty years.</p>
<p>A forgotten stakeholder doesn't stay forgotten. They turn up late, are annoyed that nobody asked them, and at that moment a change is most expensive.</p>
`
    },
    {
      heading: 'Four questions to find them',
      html: `
<p>Go through the project with these questions, best together with two colleagues:</p>
<ul><li><b>Who decides or pays?</b> Rosa, the bank, the town.</li><li><b>Who does the work, or has to give something up for it?</b> Tom's team, Mina, the department that lends you people.</li><li><b>Who uses it or lives with it afterwards?</b> Guests, the café manager, the cleaners, the shop team.</li><li><b>Who is disturbed by it?</b> The neighbour, the bakery, the drivers who park where the terrace will be.</li></ul>
<p>The third and the fourth group are missed most often, because they aren't in the room.</p>
`
    },
    {
      heading: 'Ask everybody one more question',
      html: `
<p>In every first conversation, ask at the end: <b>"Who else should I talk to?"</b> If you hear only names that are already on your list, it is good enough. After that, keep the list and look at it again whenever something large changes. New people join, and others leave. In week ten the town may have a new building officer who sees everything differently.</p>
`,
      tip: 'Write down people, not departments. "The town" can\'t be phoned. "Ms Lind from the building office, mornings, prefers calls" can.'
    }
  ],
  exercises: [
    {
      id: 'finding-stakeholders-1',
      title: 'Which group?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Decides or pays', 'Does the work', 'Uses it afterwards', 'Is disturbed by it'],
      items: [
      { text: 'Rosa', bucket: 'Decides or pays', why: '' },
      { text: 'Ms Lind from the building office', bucket: 'Decides or pays', why: '' },
      { text: 'Tom\'s builders', bucket: 'Does the work', why: '' },
      { text: 'The electrician', bucket: 'Does the work', why: '' },
      { text: 'The café manager', bucket: 'Uses it afterwards', why: '' },
      { text: 'The people who clean in the evening', bucket: 'Uses it afterwards', why: '' },
      { text: 'The neighbour behind the hedge', bucket: 'Is disturbed by it', why: '' },
      { text: 'The bakery next door', bucket: 'Is disturbed by it', why: '' }
    ]
    },
    {
      id: 'finding-stakeholders-2',
      title: 'Forgotten',
      instructions: `<p>In week six you notice that nobody has talked to the cleaners. The building is half finished. The cleaning cupboard has no water. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write them a mail about the plan.', why: 'They might not answer. Show it to them on the site.' },
      { text: 'Nothing, it\'s too late now.', why: 'Every evening for the next twenty years, somebody carries buckets.' },
      { text: 'Go to them today, show the plan, and ask what else they notice. Then check what a pipe costs now.', why: 'Late is better than after the opening. And they will notice three more things that nobody else sees.' },
      { text: 'Tell Tom that it\'s his mistake.', why: 'Tom built what was on the drawing. Nobody had asked the cleaners.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is a stakeholder?', options: ['Somebody who owns part of the company', 'Somebody in the project team', 'Anybody who can influence the project or is affected by it', 'Somebody who wants the project'], answer: 2, explain: 'Also people who are against it, and people who don\'t know about it yet.' },
    { q: 'Which group is forgotten most often?', options: ['The sponsor', 'The project team', 'People who have to live with the result every day, or are disturbed by it', 'The suppliers'], answer: 2, explain: 'They aren\'t in the room when the list is made.' },
    { q: 'When is the list of stakeholders finished?', options: ['After the kickoff', 'When there are twenty names on it', 'Never quite: you look at it again when something large changes', 'When the sponsor has signed it'], answer: 2, explain: 'People change jobs, and new ones are affected.' }
  ],
  project:
  {
    id: 'finding-stakeholders-p',
    title: 'Who is on your list?',
    instructions: `<p>Make the list for the ordering app (test on Mill Lane), or for a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who decides or pays?', placeholder: 'Names or roles ...', rows: 4 }, { label: '2. Who does the work or gives something up?', placeholder: '...', rows: 4 }, { label: '3. Who uses it or lives with it afterwards?', placeholder: '...', rows: 4 }, { label: '4. Who is disturbed by it, or might be against it?', placeholder: '...', rows: 4 }, { label: '5. Which one would you have forgotten a week ago?', placeholder: '...', rows: 4 }],
    checklist: ['At least eight people or groups', 'At least two of them will never come to a meeting', 'For the most important ones I have a name', 'I know whom I ask "Who else?"'],
    model: `<p><b>Decides or pays:</b> Rosa. Tess, who has to put the payments into the books.</p>
<p><b>Does the work:</b> Mina. Ida, who gives up space for the shelf. Two people at the till who pack the orders.</p>
<p><b>Uses it:</b> customers who order by phone. Customers <i>without</i> a smartphone, who see others being served faster.</p>
<p><b>Disturbed:</b> the shop on Station Road, which loses customers to Mill Lane. Omar, whose stock numbers suddenly have to be right.</p>
<p><b>Nearly forgotten:</b> Omar. If the app says "3 left" and the shelf is empty, he gets the call.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
