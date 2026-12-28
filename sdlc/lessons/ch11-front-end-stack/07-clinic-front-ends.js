window.LESSONS.push({
  id: 'clinic-front-ends',
  title: 'Plant Clinic\'s front ends',
  summary: 'A web page for customers, a phone app, and a desktop app for the front desk.',
  sections: [
    {
      heading: 'Three surfaces, one way of thinking',
      html: `
<p>Now you have everything together. The decision for Plant Clinic:</p>
<ul><li><b>Web page:</b> Next.js (React, TypeScript). First version, for everybody.</li><li><b>Front desk:</b> Tauri, with the same React parts and a small SQLite database of its own. First version, for Paul.</li><li><b>Phone app:</b> React Native with Expo. The last part of the first version, for people who come often.</li></ul>
<p>Shared: the <b>types</b> from the API contract, the <b>rules</b> (when is cancelling free?), the <b>tokens</b> for colours and distances, and the words. <b>Not</b> shared: the screens. A thumb and a mouse aren't the same.</p>
`,
      examples: [
        { caption: 'One project, three surfaces', noRun: true, lang: 'text', code: `plant-clinic/
  apps/
    web/          Next.js
    desk/         Tauri + React
    phone/        Expo
    api/          the backend (Chapter 12)
  packages/
    contract/     types from the OpenAPI file
    rules/        cancelling, prices, free times
    tokens/       colours, distances, sizes of text` }
      ],
      tip: 'Give your decisions numbers and never delete one. If it\'s overturned, write a new one: "Decision 19 replaces decision 7." That\'s how you keep the story.'
    }
  ],
  exercises: [
    {
      id: 'clinic-front-ends-1',
      title: 'A look at the bill',
      instructions: `<p>Noor asks: "Three surfaces, isn't that too much for the first version?" What's the most honest answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we need more people."', why: 'The budget is fixed.' },
      { text: '"No, that\'s normal."', why: 'With one and a half people?' },
      { text: '"Yes, let\'s leave out the front desk."', why: 'Then Paul writes on paper again, and the bookings are wrong again.' },
      { text: '"Yes, if they come at the same time. First the web page and the desk, they take the load off the phone. The app follows at the end, and if it gets tight, it\'s the first thing that moves."', why: 'An order, and a plan for when it gets tight.' }
    ],
      answer: 3,
      explain: 'The best stack doesn\'t help against too much at once. The order does.'
    },
    {
      id: 'clinic-front-ends-2',
      title: 'Shared or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Shared', 'Not shared'],
      items: [
      { text: 'When cancelling is free', bucket: 'Shared', why: 'One rule, three programs.' },
      { text: 'The page for choosing a time', bucket: 'Not shared', why: 'Thumb and mouse aren\'t the same.' },
      { text: 'The types from the API contract', bucket: 'Shared', why: 'Everybody talks to the same server.' },
      { text: 'Printing labels', bucket: 'Not shared', why: 'Only at the front desk.' },
      { text: 'The colours', bucket: 'Shared', why: 'The same tokens.' },
      { text: 'Sending photos with a weak signal', bucket: 'Not shared', why: 'Is the phone app\'s job.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do Plant Clinic\'s three surfaces share?', options: ['The screens', 'Types, rules, tokens and words', 'Nothing'], answer: 1, explain: 'Rules must be the same everywhere. Screens have to fit the device.' },
    { q: 'What belongs in a decision record?', options: ['Only the decision', 'All chat messages', 'Situation, decision, what else was looked at, consequences, and when you\'ll look at it again'], answer: 2, explain: 'And the date and the names.' },
    { q: 'Which surface comes last at Plant Clinic, and why?', options: ['The phone app, because the web page already works on phones', 'The web page', 'The front desk'], answer: 0, explain: 'If time gets short, it\'s the first thing that moves.' }
  ],
  project:
  {
    id: 'clinic-front-ends-p',
    title: 'Your decision one',
    instructions: `<p>Write a decision record for the front end of a project of your own.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Situation', placeholder: '...', rows: 4 }, { label: '2. Decision', placeholder: '...', rows: 4 }, { label: '3. Also looked at, and why not?', placeholder: '...', rows: 4 }, { label: '4. Consequences, good and bad', placeholder: '...', rows: 4 }, { label: '5. We\'ll look at it again when ...', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'The weak side is there', 'It has a date and names'],
    model: `<p><b>Decision 1: the page for the tool library</b> (3 March, Ana and Tom)</p>
<p><b>Situation:</b> 200 members, two volunteers who know a little Python. It has to run for ten years.</p>
<p><b>Decision:</b> pages from the server with Django. No app.</p>
<p><b>Also looked at:</b> React: nicer, but nobody would be left who can repair it. A finished service for $60 a month: more than our income.</p>
<p><b>Consequences:</b> a few seconds slower to click through. In return, both of us can repair it.</p>
<p><b>Again when</b> more than half of the members ask for an app.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
