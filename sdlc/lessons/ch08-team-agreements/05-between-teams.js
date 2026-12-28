window.LESSONS.push({
  id: 'between-teams',
  title: 'Agreements between teams',
  summary: 'Internal service levels, API contracts and handovers.',
  sections: [
    {
      heading: 'Two teams, one fence',
      html: `
<p>As soon as there are two teams, there's a fence between them. "We've thrown it over to you." "It never arrived like that."</p>
<p>Three small agreements make a gate in the fence:</p>
<ul><li>An <b>internal service level</b> (often called an OLA, operational level agreement): "Requests for test accounts are done within one working day."</li><li>An <b>API contract:</b> what the one side sends and the other side gets, written so that a machine can check it (Lesson 10.4).</li><li>A <b>handover agreement:</b> what has to be there before the other team takes over.</li></ul>
<p>They aren't contracts for a court. They're promises between people who eat in the same kitchen.</p>
`
    },
    {
      heading: 'An API contract in plain words',
      html: `
<p>Before both begin to build, they agree on something like this:</p>
<p>Now both can work at the same time. The app team uses an invented answer until the real one is there. And if the booking team wants to change something, it's <b>announced</b>: new fields at any time, but nothing is taken away without a date.</p>
`,
      examples: [
        { caption: 'The agreement between app and booking, shortened', noRun: true, lang: 'yaml', code: `GET /free-times?day=2027-05-04
answer:
  - start: "09:20"      # always the time at the clinic
    doctor: "Lena"
no free time left: an empty list, not an error
day is in the past: error 400 with a reason` }
      ]
    },
    {
      heading: 'A handover that works',
      html: `
<p>Before Kofi takes over a new service, he wants:</p>
<ol><li>A page: what does it do, and who built it?</li><li>How do I start it, stop it, go back to yesterday?</li><li>How do I see that it's ill?</li><li>Who do I call, and until when are they there for me?</li></ol>
<p>If one of the four is missing, it isn't a handover. It's a parcel left at the door.</p>
`,
      tip: 'When you wait for another team, never ask "When is it ready?" Ask "What could you give us by Friday with which we can go on?" Often an example is enough.'
    }
  ],
  exercises: [
    {
      id: 'between-teams-1',
      title: 'A handover to operations',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The builders write down what it does and how it\'s started', 'Kofi starts it alone, from the instructions only', 'Together they add what was missing', 'For two weeks, both look after it', 'Kofi takes over']
    },
    {
      id: 'between-teams-2',
      title: 'Which agreement helps?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['API contract', 'Internal service level', 'Handover'],
      items: [
      { text: 'The app shows times that are off by two hours', bucket: 'API contract', why: '"Always the time at the clinic" would have been one line.' },
      { text: 'Nobody knows how long a new test account takes', bucket: 'Internal service level', why: 'One day, or a week?' },
      { text: 'Kofi doesn\'t know how to go back to the old version', bucket: 'Handover', why: 'Belongs on the page.' },
      { text: 'A field was called "doctor" yesterday and is "vet" today', bucket: 'API contract', why: 'Nothing is renamed without notice.' },
      { text: 'The only person who knows the service is on holiday', bucket: 'Handover', why: 'That\'s why two know it.' },
      { text: 'Texts for a new page are sometimes checked in an hour, sometimes in ten days', bucket: 'Internal service level', why: 'Agree on a time.' }
    ]
    },
    {
      id: 'between-teams-3',
      title: 'The surprising change',
      instructions: `<p>On Tuesday the booking team changes the answer: <code>start</code> is now a number instead of a text. All old phone apps crash. What do you agree on for next time?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'New next to old: a new field, both for three months, and a check that raises the alarm if something disappears.', why: 'The old apps go on working, and the new ones can move.' },
      { text: 'All apps have to be updated on the same day.', why: 'Nobody can make people do that.' },
      { text: '"Please be more careful."', why: 'They were careful. They didn\'t know who uses it.' },
      { text: 'The booking team may never change anything again.', why: 'Then it\'s outdated in a year.' }
    ],
      answer: 0,
      explain: 'Add instead of replacing, announce it, and take the old one away later.'
    }
  ],
  quiz: [
    { q: 'What is an API contract?', options: ['An agreement on what one program sends and the other gets', 'A paper with a signature', 'A bill for using a service'], answer: 0, explain: 'Ideally written so that a machine can check it.' },
    { q: 'What is an OLA?', options: ['A promise to the client', 'A promise between teams of the same company', 'A kind of database'], answer: 1, explain: 'The SLA for the client can only be kept if the teams inside keep theirs.' },
    { q: 'How do you change a field that others use?', options: ['Rename it, and wait and see', 'Never', 'Put the new one beside the old one, announce it, remove the old one later'], answer: 2, explain: 'So that everybody can move in their own time.' }
  ],
  project:
  {
    id: 'between-teams-p',
    title: 'A gate in the fence',
    instructions: `<p>Choose two teams, departments or people who often wait for each other.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do they wait for?', placeholder: '...', rows: 4 }, { label: '2. A promise from each side, with a time', placeholder: '...', rows: 4 }, { label: '3. What does the thing that\'s handed over look like?', placeholder: '...', rows: 4 }, { label: '4. What happens when it\'s late?', placeholder: '...', rows: 4 }],
    checklist: ['Both sides promise something', 'It fits into ten lines', 'There\'s a rule for changes'],
    model: `<p><b>Kitchen and service in the canteen.</b> Service waits for the food, the kitchen waits for the numbers.</p>
<p><b>Service:</b> says how many come by 10:00, give or take five. <b>Kitchen:</b> everything stands ready at 11:45.</p>
<p><b>What it looks like:</b> number of people, how many without meat, allergies by name.</p>
<p><b>Late?</b> After 10:00, the kitchen cooks the number of last week.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
