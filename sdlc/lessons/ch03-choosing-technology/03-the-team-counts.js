window.LESSONS.push({
  id: 'the-team-counts',
  title: 'The team counts',
  summary: 'Skills, hiring and learning time.',
  sections: [
    {
      heading: 'The best tool that nobody knows',
      html: `
<p>On paper, tool A is 20% better than tool B. Your team has worked with B for four years. Which one is faster?</p>
<p>Almost always B, at least in the first months. With what they know, people don't only write faster. They know the traps, they recognise an error message, and they know what a good solution looks like.</p>
<p>Learning costs more than the course. It costs <b>the first version that you'd build differently later</b>.</p>
`
    },
    {
      heading: 'Three questions about people',
      html: `
<ol><li><b>Who knows it today?</b> Really knows, not "has seen a video". One person isn't enough: what happens when that person is on holiday?</li><li><b>Who could learn it, and how long does it take?</b> A new framework in a language you know: weeks. A new language with a new way of thinking: months.</li><li><b>Whom can we hire?</b> Look at how many people in your city or your time zone offer it. Rare knowledge is expensive and slow to find.</li></ol>
`
    },
    {
      heading: 'When learning is right',
      html: `
<p>"We only do what we know" is no plan for ten years either. Learning something new pays off when:</p>
<ul><li>the old way <b>can't do</b> something you need,</li><li>the new thing will be used for <b>years</b>, not for one project,</li><li>there's <b>time</b> for it, and a place where a mistake doesn't hurt,</li><li><b>at least two people</b> learn it together.</li></ul>
`,
      tip: 'Ask in the team: "Who would you call at 3 in the morning when this part breaks?" If the same name comes up for everything, you\'ve found a risk that has nothing to do with technology.'
    }
  ],
  exercises: [
    {
      id: 'the-team-counts-1',
      title: 'The enthusiast',
      instructions: `<p>Jonas has read a lot about Rust and suggests it for the backend. Nobody else knows it. The first version is due in 16 weeks. He says: "It's the fastest of all." What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No. We never try anything new here."', why: 'Then Jonas soon tries it somewhere else.' },
      { text: '"For this product it\'s too large a step: one person, 16 weeks. Let\'s find a small tool that isn\'t urgent and try it there, two of you."', why: 'The reason is about the situation, and there\'s a way forward.' },
      { text: '"Let\'s vote."', why: 'A vote doesn\'t make 16 weeks longer.' },
      { text: '"Good idea, speed is always good."', why: '300 photos a week don\'t need this speed.' }
    ],
      answer: 1,
      explain: 'Say no to the moment, not to the learning.'
    },
    {
      id: 'the-team-counts-2',
      title: 'Learn it now?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Learn it', 'Not now'],
      items: [
      { text: 'The old framework gets no security updates after next summer', bucket: 'Learn it', why: 'You have to go anyway.' },
      { text: 'Three products in the next years need phone apps, and nobody can build one', bucket: 'Learn it', why: 'Used for years.' },
      { text: 'It\'s in every blog this month', bucket: 'Not now', why: 'Wait a year. If it\'s good, it\'ll still be there.' },
      { text: 'One person wants it, the launch is in five weeks', bucket: 'Not now', why: 'The wrong moment.' },
      { text: 'Two people have a quiet month and a small internal tool to build', bucket: 'Learn it', why: 'The best place to learn.' },
      { text: 'A competitor uses it', bucket: 'Not now', why: 'They have other people and other problems.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is a well-known tool often faster than a better one?', options: ['The team knows its traps, its errors and what a good solution looks like', 'Old tools always run faster', 'Because there are no updates'], answer: 0, explain: 'And the first version with something new is one you\'d build differently later.' },
    { q: 'One person knows a tool very well. Is that enough?', options: ['Yes, one is always enough', 'Hardly. What happens on holiday, when they\'re ill, or when they leave?', 'Yes, if they are paid well'], answer: 1, explain: 'Two is the smallest safe number.' },
    { q: 'When is learning something new a good idea?', options: ['Two weeks before the launch', 'When it\'s used for years, there\'s time, and at least two people learn it', 'When everybody writes about it'], answer: 1, explain: 'The place matters: somewhere a mistake doesn\'t hurt.' }
  ],
  project:
  {
    id: 'the-team-counts-p',
    title: 'The skills map',
    instructions: `<p>Draw up a table of people and skills for Little Oak, or for a team that you know.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which skills will Plant Clinic need? About eight', placeholder: '...', rows: 4 }, { label: '2. For each: who really knows it, who a little?', placeholder: '...', rows: 4 }, { label: '3. Where is there only one person, or nobody?', placeholder: '...', rows: 4 }, { label: '4. For each gap: learn, hire, buy, or avoid?', placeholder: '...', rows: 4 }],
    checklist: ['"Knows it" means: could repair it at night', 'Every gap has an answer', 'Hana and Kofi are on the map too'],
    model: `<p><b>Known by two or more:</b> TypeScript, React, PostgreSQL.</p>
<p><b>Known by one:</b> containers and servers (Kofi), interface design (Theo), testing in the browser (Elif).</p>
<p><b>By nobody:</b> phone apps, label printers, payment rules.</p>
<p><b>Answers:</b> phone apps: learn, close to what we know, with the web developers' language. Printers: a trial in week 2. Payments: buy. Servers: use a ready platform, so that Kofi can go on holiday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
