window.LESSONS.push({
  id: 'not-a-final-step',
  title: 'Not a final step',
  summary: 'One lock per room is cheaper than a wall around the house.',
  sections: [
    {
      heading: '"Security will have a look at it at the end"',
      html: `
<p>Three days before the start, somebody checks Plant Clinic and finds: every photo can be opened by anybody who guesses the address. The repair needs a different way of storing, new rights, and a change in all three programs. That's two weeks. In February, it would have been one sentence in the design: "Photos only for the owner and the clinic."</p>
<p>People say "<b>shift left</b>": move the checks to where the mistake is made, further left on the timeline. It doesn't mean that developers have to do everything alone now. It means that the question comes early.</p>
`
    },
    {
      heading: 'Six rooms, six small habits',
      html: `
<p>Phase | The question | What comes out <b>Analysis</b> | What's worth stealing here? Which data do we need at all? | A list of the data, requirements such as "Staff see only their own branch" <b>Design</b> | What could somebody do with this? | A threat model on one page (Lesson 26.2) <b>Implementation</b> | Do we trust something that comes from outside? | Checked input, reviewed changes, no keys in the code <b>Testing</b> | What happens with a "no"? | A table of rights, penetration test (Lessons 21.4, 21.5) <b>Deployment</b> | Who may bring something live? | Signed packages, few keys, short-lived ones <b>Maintenance</b> | Would we notice it? Who do we tell? | Logs, updates within days, a plan for the bad day</p>
`,
      tip: 'Put one single line in your template for tickets: "Who could misuse this, and how?" In nine of ten tickets, the answer\'s "nobody". The tenth pays for all of them.'
    }
  ],
  exercises: [
    {
      id: 'not-a-final-step-1',
      title: 'In which phase would it have been cheapest?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Analysis', 'Design', 'Implementation', 'Deployment', 'Maintenance'],
      items: [
      { text: 'We store birthdays, and nobody knows what for', bucket: 'Analysis', why: 'Don\'t ask for it at all, then nobody can lose it' },
      { text: 'The storage for photos is open to everybody', bucket: 'Design', why: 'A sentence in the plan' },
      { text: 'A search text ends up directly in the database query', bucket: 'Implementation', why: 'Seen in the review, or by a tool' },
      { text: 'Everybody in the team can publish, even the intern\'s old account', bucket: 'Deployment', why: 'Rights for the pipeline' },
      { text: 'A known hole in a library was left open for five months', bucket: 'Maintenance', why: 'Updates' },
      { text: 'Nobody had agreed on how long photos are kept', bucket: 'Analysis', why: 'A requirement' }
    ]
    }
  ],
  quiz: [
    { q: 'What does "shift left" mean?', options: ['Asking security questions early, where mistakes are made', 'Moving the button to the left', 'Giving security to another department'], answer: 0, explain: 'The earlier, the cheaper.' },
    { q: 'In which phase does the best data protection begin?', options: ['In maintenance', 'In testing', 'In analysis: what you don\'t collect can\'t be lost'], answer: 2, explain: 'And it costs nothing at all.' },
    { q: 'Why isn\'t one big check at the end enough?', options: ['It\'s too short', 'By then, the big decisions have been made, and changing them is expensive', 'Because testers are strict'], answer: 1, explain: 'It\'s still a good idea, just not as the only one.' }
  ],
  project:
  {
    id: 'not-a-final-step-p',
    title: 'A lock for every room',
    instructions: `<p>For your product: one habit per phase, small enough to be really done.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Analysis and design', placeholder: '...', rows: 4 }, { label: '2. Implementation and testing', placeholder: '...', rows: 4 }, { label: '3. Deployment and maintenance', placeholder: '...', rows: 4 }, { label: '4. Which one\'s missing completely today?', placeholder: '...', rows: 4 }, { label: '5. Who reminds the others, without being annoying?', placeholder: '...', rows: 4 }],
    checklist: ['Each habit takes less than 15 minutes', 'At least one of them is new', 'It says who does it'],
    model: `<p><b>Analysis:</b> ask "Do we need that?" for every new field. <b>Design:</b> five minutes of "Who could misuse this?"</p>
<p><b>Implementation:</b> no text straight into the database. <b>Testing:</b> one test for each "may not".</p>
<p><b>Deployment:</b> only my key, on a stick. <b>Maintenance:</b> first Monday, updates.</p>
<p><b>Missing:</b> I'd never notice if somebody had been in there.</p>
<p><b>Reminds:</b> a sheet of paper next to the screen.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
