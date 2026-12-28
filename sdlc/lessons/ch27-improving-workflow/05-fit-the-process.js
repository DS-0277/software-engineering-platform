window.LESSONS.push({
  id: 'fit-the-process',
  title: 'Fitting the process to the team',
  summary: 'Adding what\'s missing, and removing what no longer helps.',
  sections: [
    {
      heading: 'Every rule was once a good idea',
      html: `
<p>In spring, Little Oak had a daily meeting, a weekly planning meeting, a change form, two reviews for each change, and a signature from Mira. Each of them had a reason. In August, there are nine people and 14 hours of meetings a week.</p>
<p>Processes grow like cellars: something's always added, and nobody ever takes anything out. So every rule needs a question now and then: <b>"What would happen if we left it out for four weeks?"</b></p>
`
    },
    {
      heading: 'What the right amount depends on',
      html: `
<ul><li><b>How bad is a mistake?</b> Recipes or insulin</li><li><b>How many people have to agree?</b> Two can shout across the table. Forty can't</li><li><b>How often does something change?</b> The more often, the lighter and more automatic</li><li><b>How far apart are they?</b> Three time zones need more in writing</li><li><b>How well do they know each other?</b> New teams need more rules, experienced ones fewer</li></ul>
<p>And a rule of thumb: <b>replace rules by machines</b>, wherever it's possible. Nobody argues with a formatter. And nobody forgets it.</p>
`
    },
    {
      heading: 'Changing it, like a small experiment',
      html: `
<p>The <b>retrospective</b>: every two weeks, three questions. <i>What helped? What got in the way? What are we trying next?</i> And then <b>one</b> thing, for four weeks, with an end date: "From Monday, no more change form for changes under 50 lines. On 1 October, we'll look: how many came back?"</p>
<p>You'll find the retrospective, Scrum and Kanban in all depth in the course Project Management. Here, one sentence is enough: the process belongs to those who work with it.</p>
`,
      tip: 'Once a year, delete all repeating meetings from the calendar. Whoever misses one puts it back in. About half of them come back.'
    }
  ],
  exercises: [
    {
      id: 'fit-the-process-1',
      title: 'A machine, a person, or away with it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Machine', 'Person', 'Away'],
      items: [
      { text: 'Check whether the code is formatted', bucket: 'Machine', why: 'Nobody should talk about it' },
      { text: 'Is this the right solution to the problem?', bucket: 'Person', why: 'No machine knows Rosa' },
      { text: 'A form with eleven fields that nobody\'s read since March', bucket: 'Away', why: 'Leave it out for four weeks and see' },
      { text: 'Write the list of changes for the release', bucket: 'Machine', why: 'The tickets know it already' },
      { text: 'How\'s Jonas doing?', bucket: 'Person', why: 'Not a field in a form' },
      { text: 'A daily report on what the daily meeting already said', bucket: 'Away', why: 'Twice the same' }
    ]
    },
    {
      id: 'fit-the-process-2',
      title: 'A mistake has happened. Mira: "From now on, I\'ll sign everything."',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What would you see there that nobody else sees? Perhaps a machine can check it."', why: 'It turns out: she\'s worried about prices. A test for prices reassures her more than any signature.' },
      { text: 'Simply agree, and go on without it', why: 'That comes out, and then things get worse.' },
      { text: 'Threaten to hand in your notice', why: 'Too early.' },
      { text: 'Good idea, four eyes see more', why: 'She\'d see 40 changes a week, and after three days sign without looking.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'When does a team need more process?', options: ['When the boss is bored', 'When mistakes are expensive, many people have to agree, or they\'re far apart', 'When everything\'s going well'], answer: 1, explain: 'Insulin needs more than recipes.' },
    { q: 'What do you do with a rule that nobody can explain any more?', options: ['Leave it out as a trial, with an end date', 'Keep it, somebody will have thought of something', 'Print it larger'], answer: 0, explain: 'Four weeks usually tell you.' },
    { q: 'How many changes do you take from a retrospective?', options: ['All of them', 'None, talking is enough', 'One, with an end date'], answer: 2, explain: 'Then you\'ll also find out whether it helped.' }
  ],
  project:
  {
    id: 'fit-the-process-p',
    title: 'Spring cleaning for your process',
    instructions: `<p>Go through all the rules and meetings that you live with.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The list: what, how often, how long?', placeholder: '...', rows: 4 }, { label: '2. For each: what\'s it there for? What would happen without it?', placeholder: '...', rows: 4 }, { label: '3. What could a machine do?', placeholder: '...', rows: 4 }, { label: '4. What\'s missing, that has gone wrong twice?', placeholder: '...', rows: 4 }, { label: '5. One experiment for four weeks: what, until when, and what tells you whether it worked?', placeholder: '...', rows: 4 }],
    checklist: ['Something is dropped', 'Something isn\'t checked by a person any more, but by a machine', 'There\'s a date for deciding'],
    model: `<p><b>List:</b> meeting on Mondays (1 h, 4 people), blue notebook, count the tools every month, sign for each loan.</p>
<p><b>What for:</b> the monthly count was because of a theft in 2019.</p>
<p><b>Machine:</b> counting. The page knows what's out.</p>
<p><b>Missing:</b> nobody tells the others when something's broken. Twice, a broken ladder was lent out.</p>
<p><b>Experiment:</b> no counting for four weeks, a red tag for broken things instead. On 1 June, we'll count once: is anything missing?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
