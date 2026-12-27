window.LESSONS.push({
  id: 'safe',
  title: 'SAFe',
  summary: 'Its parts, its cost and its critics.',
  sections: [
    {
      heading: 'What it\'s for',
      html: `
<p>The <b>Scaled Agile Framework (SAFe)</b> is widespread in large companies. It answers the question of how hundreds of people can work on one thing in a shared rhythm, <i>and</i> how the money is distributed. You'll come across its words in many job advertisements, so you should know them, even if you never use it.</p>
`
    },
    {
      heading: 'The heart: a train',
      html: `
<p>About <b>50 to 125 people</b> in several teams form an <b>Agile Release Train (ART)</b>. The train runs to a timetable: every <b>8 to 12 weeks</b> is one <b>PI</b> (<i>Planning Interval</i>). At the beginning, everybody comes together for <b>PI Planning</b>, usually for two days: the teams plan their next weeks, hang up the dependencies on a board, and at the end vote with their fingers on how much they believe in it.</p>
`
    },
    {
      heading: 'For and against',
      html: `
<p><b>For:</b> Everybody has seen the dependencies at the same time. Management and teams use the same words. The rhythm makes large things predictable. Whoever comes from a rigid organisation finds something familiar here.</p>
<p><b>Against:</b> A lot of roles and meetings. A plan for ten weeks is agile only to a limited extent. It's often introduced because a company would like to be agile without changing anything about its power. Ken Schwaber, one of the fathers of Scrum, criticised it sharply as early as 2013.</p>
<p>Both are right. The question is always the same: <i>Does something useful reach customers sooner because of it?</i></p>
<p>Scaled Agile keeps rebuilding the framework: there are now <i>Core SAFe</i> and a version for working with AI. Look at <a href="https://framework.scaledagile.com" target="_blank" rel="noopener">framework.scaledagile.com</a> for the current names before an interview.</p>
`,
      tip: 'You can take the best part on its own: once a quarter, all teams in one room for a day, dependencies on the wall, a vote of confidence at the end. For that, you don\'t need a licence.'
    }
  ],
  exercises: [
    {
      id: 'safe-1',
      title: '"We\'re introducing SAFe"',
      instructions: `<p>A company with 30 people and three teams wants to introduce SAFe "in order to become agile". What do you advise?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Agile doesn\'t work with 30 people.', why: 'It works very well with 30.' },
      { text: 'Only introduce the roles.', why: 'The most expensive part, without the most useful.' },
      { text: 'Go ahead, it\'s proven.', why: 'For trains of 50 and more. You\'d have more roles than people.' },
      { text: 'Too large for three teams. Begin with one backlog, one shared result per sprint, and one day of planning per quarter.', why: 'Light first. You can always add.' }
    ],
      answer: 3
    },
    {
      id: 'safe-2',
      title: 'Which word means what?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The train (ART)', 'The interval (PI)', 'The event (PI Planning)'],
      items: [
      { text: '50 to 125 people who deliver together', bucket: 'The train (ART)', why: '' },
      { text: '8 to 12 weeks with shared goals', bucket: 'The interval (PI)', why: '' },
      { text: 'All teams plan together, usually for two days', bucket: 'The event (PI Planning)', why: '' },
      { text: 'Has a Release Train Engineer, a kind of Scrum Master for everybody', bucket: 'The train (ART)', why: '' },
      { text: 'Ends with a vote of confidence', bucket: 'The event (PI Planning)', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'How many people does an Agile Release Train usually contain?', options: ['5 to 9', '50 to 125', '500 to 1,000', 'Exactly 100'], answer: 1, explain: 'Several teams that deliver together.' },
    { q: 'What happens at PI Planning?', options: ['Management announces the plan', 'All teams of the train plan the next 8 to 12 weeks together and make dependencies visible', 'The budget is approved', 'The code is checked'], answer: 1, explain: 'With a vote of confidence at the end.' },
    { q: 'What\'s a common criticism of SAFe?', options: ['It has too few roles', 'Many roles and meetings, and planning a long way ahead', 'It forbids sprints', 'It\'s only for small teams'], answer: 1, explain: 'Which is why it\'s worth asking first whether something lighter would do.' }
  ],
  project:
  {
    id: 'safe-p',
    title: 'A day of planning together',
    instructions: `<p>Plan one day on which several groups plan the next three months together (in a company, a club, a family).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who has to be there, and who decides?', placeholder: '...', rows: 4 }, { label: '2. What do you begin with, so that everybody knows why?', placeholder: '...', rows: 4 }, { label: '3. How do you make the dependencies visible?', placeholder: '...', rows: 4 }, { label: '4. How do you ask at the end whether people believe in it, and what do you do with the "no"?', placeholder: '...', rows: 4 }],
    checklist: ['Those who do the work are there', 'Dependencies hang where everybody can see them', 'A "no" at the end changes something'],
    model: `<p><b>Who:</b> all 14 from the choir committee, the caretaker, the pianist. The choirmaster decides.</p>
<p><b>Why:</b> Three minutes of the recording from last Christmas. Then: "In December, we want everybody to hear the third verse."</p>
<p><b>Dependencies:</b> a line of paper on the floor, September to December. Strings from the hall to the rehearsals.</p>
<p><b>Belief:</b> One to five fingers. Noor showed two: "Two concerts in one week." So we've cancelled one, and then there were only fours.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
