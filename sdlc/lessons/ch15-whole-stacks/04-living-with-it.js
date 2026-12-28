window.LESSONS.push({
  id: 'living-with-it',
  title: 'Living with a stack',
  summary: 'What happens after the choice.',
  sections: [
    {
      heading: 'Three years at once',
      html: `
<p>On the day of the choice, every stack looks good. What it's really like, you only find out later: when the first person leaves, when the first large update comes, when the bill arrives.</p>
<p>You can't look into the future. But you can <b>play it through</b>. Which things happen to every product? People come and go. Something gets more expensive. Somebody wants to do harm. More customers come. An old version isn't supported any more.</p>
`
    },
    {
      heading: 'A calendar for the stack',
      html: `
<p>A stack wants care, like a garden. What Little Oak has in its calendar:</p>
<ul><li><b>Every week:</b> small updates of the packages, by themselves, with tests</li><li><b>Every quarter:</b> a look at the bill and at everything that takes a long time. Try out the restore.</li><li><b>Every year:</b> which versions run out of support? (The page endoflife.date shows it for hundreds of products.)</li><li><b>Always:</b> the stack sheet is up to date. What do we have, in which version, who knows it?</li></ul>
`,
      tip: 'Write beside each layer until when its version is supported. The nearest date is your next larger task.'
    }
  ],
  exercises: [
    {
      id: 'living-with-it-1',
      title: 'Which event, which defence?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Two people know everything', 'Containers and ordinary databases', 'Small updates every week'],
      items: [
      { text: 'Somebody leaves', bucket: 'Two people know everything', why: 'Pair work, reviews, a common language.' },
      { text: 'The host gets more expensive', bucket: 'Containers and ordinary databases', why: 'You can go.' },
      { text: 'A security hole in a package', bucket: 'Small updates every week', why: 'The step to the repaired version is small.' },
      { text: 'Somebody is ill for three months', bucket: 'Two people know everything', why: 'The same defence.' },
      { text: 'A version runs out of support', bucket: 'Small updates every week', why: 'Then it isn\'t three jumps at once.' },
      { text: 'A client wants everything in their own building', bucket: 'Containers and ordinary databases', why: 'The same box runs there too.' }
    ]
    },
    {
      id: 'living-with-it-2',
      title: '"Never touch a running system"',
      instructions: `<p>Kofi's predecessor hasn't updated anything for three years. "It's running, isn't it?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Update everything tonight!"', why: 'Three years in one night?' },
      { text: '"Then let\'s write it all again."', why: 'Lesson 15.6.' },
      { text: '"Right. Never change anything."', why: 'Until the hole is found, and then it\'s five versions at once.' },
      { text: '"It\'s running, and it\'s getting harder to repair every month. Let\'s update one small thing each week, with tests, starting with the one that\'s no longer supported."', why: 'Small steps out of a deep hole.' }
    ],
      answer: 3,
      explain: 'Not updating is a decision, too. Its price just comes later, and all at once.'
    }
  ],
  quiz: [
    { q: 'What happens to every product within three years?', options: ['It gets a new logo', 'People leave, prices change, versions run out, more customers come', 'Nothing, if it\'s well built'], answer: 1, explain: 'Play it through before you choose.' },
    { q: 'What does "Never touch a running system" cost?', options: ['Later, a large jump at a bad time', 'Nothing', 'Money for licences'], answer: 0, explain: 'Small steps every week are cheaper than five versions at once.' },
    { q: 'Where can you see how long a version is supported?', options: ['You have to ask around', 'It doesn\'t say anywhere', 'On the maker\'s page, or collected on endoflife.date'], answer: 2, explain: 'Put the nearest date in the calendar.' }
  ],
  project:
  {
    id: 'living-with-it-p',
    title: 'Your stack sheet with dates',
    instructions: `<p>Look up for your stack, or for Plant Clinic, until when each version is supported.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The layers with their versions', placeholder: '...', rows: 4 }, { label: '2. Until when is each one supported? (with the source)', placeholder: '...', rows: 4 }, { label: '3. The nearest date, and what has to be done by then', placeholder: '...', rows: 4 }, { label: '4. Which event would hit you hardest? Your defence', placeholder: '...', rows: 4 }, { label: '5. Three entries for your calendar', placeholder: '...', rows: 4 }],
    checklist: ['The dates are looked up, not guessed', 'One defence can be begun this week', 'Every layer has two people who know it, or a plan'],
    model: `<p>(Look up your own dates. They change.)</p>
<p><b>Layers:</b> language runtime, framework, database, operating system in the container.</p>
<p><b>Nearest date:</b> the language runtime, in 16 months. By then: two weeks in spring, reserved.</p>
<p><b>Hardest:</b> Ana stops. <b>Defence:</b> Tom sits beside her at the next update and does the one after that himself.</p>
<p><b>Calendar:</b> first Sunday of the quarter: restore. January: check dates. Mondays: small updates.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
