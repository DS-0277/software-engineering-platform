window.LESSONS.push({
  id: 'back-end-frameworks',
  title: 'Frameworks compared',
  summary: 'Large and complete, or small and flexible.',
  sections: [
    {
      heading: 'Furnished flat or empty room?',
      html: `
<p><b>Large and complete:</b> Django (Python), Rails (Ruby), Laravel (PHP), Spring Boot (Java, Kotlin), ASP.NET Core (C#). Sign-in, database, forms, jobs, emails: it's all there, in one style. You move in and begin to cook.</p>
<p><b>Small and flexible:</b> Express, Hono or Fastify (JavaScript), FastAPI (Python), Go's own library. An empty room with good light. You buy what you need, and you have to choose it all yourself.</p>
<p><b>In between:</b> NestJS (TypeScript). It gives you a clear order (modules, controllers, services) and lets you choose the parts.</p>
<p>What's the danger? With the large one: you have to do it <b>its way</b>. With the small one: after two years you've built your own large one. Without instructions.</p>
`
    },
    {
      heading: 'Look at the second year',
      html: `
<p>On the first day, all frameworks look good: a page in ten minutes. Ask about the second year:</p>
<ul><li>How do the big updates go? Is there a long-supported version?</li><li>How do I test a rule <b>without</b> the database?</li><li>What do I do when I want something that it doesn't have in mind?</li><li>How large is it with 80 pages? Look at a real open project.</li></ul>
`,
      tip: 'Build the most boring page of your product with it: a list with search, sorting and a form with error messages. You\'ll build that one forty times.'
    }
  ],
  exercises: [
    {
      id: 'back-end-frameworks-1',
      title: 'Furnished or empty?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Large and complete', 'Small and flexible'],
      items: [
      { text: 'A product with sign-in, admin pages and forms, in six weeks', bucket: 'Large and complete', why: 'Move in and begin.' },
      { text: 'A service that does exactly one thing: make photos smaller', bucket: 'Small and flexible', why: 'Everything else would be ballast.' },
      { text: 'Five teams who should all work in the same way', bucket: 'Large and complete', why: 'One style for all.' },
      { text: 'An API in front of an AI model', bucket: 'Small and flexible', why: 'Three addresses, not more.' },
      { text: 'A team without experience in web security', bucket: 'Large and complete', why: 'Much is safe there from the start.' },
      { text: 'Learning what a framework really does', bucket: 'Small and flexible', why: 'Once in your life, build it yourself.' }
    ]
    },
    {
      id: 'back-end-frameworks-2',
      title: 'The magic',
      instructions: `<p>In a large framework, something works, and nobody knows why. Priya: "Magic. Don't touch it." What's the right thing to do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Don\'t touch it.', why: 'Until it breaks.' },
      { text: 'Change the framework.', why: 'To another kind of magic.' },
      { text: 'Take an hour and look it up: where does it come from? Write three lines about it.', why: 'Afterwards it isn\'t magic any more but a tool.' },
      { text: 'Build everything yourself.', why: 'Then it\'s your own magic.' }
    ],
      answer: 2,
      explain: 'Convenience is fine as long as somebody can look behind it.'
    }
  ],
  quiz: [
    { q: 'What\'s the danger of a very small framework?', options: ['It\'s too slow', 'After two years you\'ve built your own large one, without instructions', 'It can\'t have a database'], answer: 1, explain: 'Empty rooms don\'t stay empty.' },
    { q: 'What speaks for a large framework in a small team?', options: ['Much is there already, and in one style', 'It\'s always faster', 'You never have to do updates'], answer: 0, explain: 'Sign-in, forms, admin: move in and begin.' },
    { q: 'What do you look at apart from the first day?', options: ['The start page of the framework', 'The number of stars', 'The second year: updates, tests, special wishes'], answer: 2, explain: 'On the first day, all of them look good.' }
  ],
  project:
  {
    id: 'back-end-frameworks-p',
    title: 'Furnished or empty?',
    instructions: `<p>For a project of your choice: large or small framework?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you need for sure? (sign-in, admin, jobs, emails ...)', placeholder: '...', rows: 4 }, { label: '2. Which of them does the framework bring along?', placeholder: '...', rows: 4 }, { label: '3. What would you have to choose and look after yourself?', placeholder: '...', rows: 4 }, { label: '4. Your choice, with a look at the second year', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve counted what I\'d have to build myself', 'The second year is in it', 'I know one real product that uses it'],
    model: `<p><b>Tool library:</b> sign-in, list of tools, reservations, a page for the volunteers, reminders by email.</p>
<p><b>Django brings:</b> sign-in, forms, database, admin page. The admin page alone saves two weeks.</p>
<p><b>Myself:</b> the reminders (one small extra package).</p>
<p><b>Choice:</b> Django. <b>Second year:</b> there's a version that's supported for three years. We update once a year, in January, when nobody borrows anything.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
