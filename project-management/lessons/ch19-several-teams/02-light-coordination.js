window.LESSONS.push({
  id: 'light-coordination',
  title: 'Light ways to coordinate',
  summary: 'Scrum of Scrums, Nexus and LeSS.',
  sections: [
    {
      heading: 'First ask: do we need several teams at all?',
      html: `
<p>The cheapest coordination is the one you don't need. Before you scale, try: one good team, fewer things at once, a smaller first release. Many "large" projects are three small ones that were given one name.</p>
<p>If you really do need several teams for <i>one</i> product, these are the light ways:</p>
`
    },
    {
      heading: 'What all of them share',
      html: `
<ul><li><b>One product, one Product Owner, one backlog.</b> Three backlogs mean three directions.</li><li><b>One result at the end of the sprint,</b> put together. Not three pieces that will be joined "later".</li><li><b>The people who do the work talk to each other,</b> not only their bosses.</li><li><b>Learning together:</b> a shared retrospective about what lies <i>between</i> the teams.</li></ul>
`,
      tip: 'In a Scrum of Scrums, ask only: "What are you doing that affects another team? What do you need from somebody here?" Everything else belongs in the teams.'
    }
  ],
  exercises: [
    {
      id: 'light-coordination-1',
      title: 'Three teams, three Product Owners',
      instructions: `<p>Three teams are building one app. Each has its own Product Owner and backlog. The menu now contains three different styles of button. What helps most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'One backlog with one person who decides on the order, and one shared result per sprint that everybody looks at.', why: 'Then the difference is noticed after two weeks, not after six months.' },
      { text: 'A weekly meeting for all 24 people.', why: 'Expensive, and nobody can decide anything.' },
      { text: 'Let the teams vote.', why: 'On what, when each has its own direction?' },
      { text: 'A style guide with 60 pages.', why: 'It\'d be read by nobody, three times.' }
    ],
      answer: 0
    },
    {
      id: 'light-coordination-2',
      title: 'What does it belong to?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Scrum of Scrums', 'Nexus', 'LeSS'],
      items: [
      { text: 'One person from each team, short, several times a week', bucket: 'Scrum of Scrums', why: '' },
      { text: 'An integration team that looks after the shared result', bucket: 'Nexus', why: '' },
      { text: 'Three to nine Scrum teams', bucket: 'Nexus', why: '' },
      { text: 'As few additional roles as possible', bucket: 'LeSS', why: '' },
      { text: 'Planning in two parts, first all together, then each team', bucket: 'LeSS', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What do Nexus and LeSS have in common?', options: ['Three Product Owners', 'One product, one Product Backlog, one integrated result per sprint', 'No sprints', 'A steering committee'], answer: 1, explain: 'That\'s what holds the teams together.' },
    { q: 'What\'s talked about in a Scrum of Scrums?', options: ['What everybody did yesterday', 'What affects other teams, and what\'s needed from them', 'Holidays', 'The code in detail'], answer: 1, explain: 'Only what lies between the teams.' },
    { q: 'What should you consider before scaling?', options: ['Which framework is the most modern', 'Whether you need several teams at all', 'How many rooms there are', 'Who\'ll be in charge'], answer: 1, explain: 'The cheapest coordination is the one you don\'t need.' }
  ],
  project:
  {
    id: 'light-coordination-p',
    title: 'Coordinating as lightly as possible',
    instructions: `<p>Think of three groups that work on the same thing.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Do you really need three groups? What would happen with one?', placeholder: '...', rows: 4 }, { label: '2. The shared list: who decides on the order?', placeholder: '...', rows: 4 }, { label: '3. When do you see the shared result?', placeholder: '...', rows: 4 }, { label: '4. The shortest meeting that\'s enough: who, how often, which two questions?', placeholder: '...', rows: 4 }],
    checklist: ['I seriously considered using fewer groups', 'There\'s one order, not three', 'The meeting has at most two questions'],
    model: `<p><b>Neighbourhood party in three streets.</b> One group? For the music and the permission, yes! That leaves two: food and children.</p>
<p><b>Order:</b> Mrs Dahl. She lives in the middle and everybody likes her.</p>
<p><b>Shared result:</b> The Sunday before, everybody puts up their tables once. We'll see then whether the bench fits through the gate.</p>
<p><b>Meeting:</b> Wednesdays, ten minutes, by phone, one from each group. "What are you doing that affects us? What do you need?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
