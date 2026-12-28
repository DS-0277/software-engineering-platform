window.LESSONS.push({
  id: 'web-frameworks',
  title: 'Web frameworks',
  summary: 'Plain HTML, React, Vue, Angular, Svelte and htmx.',
  sections: [
    {
      heading: 'Seven honest portraits',
      html: `
<ul><li><b>Plain pages from the server:</b> forms, links, a little script. Works for 80% of all pages, and in ten years too.</li><li><b>htmx:</b> like that, but parts of the page can be replaced without loading everything. For teams that like their server.</li><li><b>React:</b> the most widely used. For everything there's a finished part and somebody who knows it. You have to choose a lot yourself, and it changes often. Usually together with <b>Next.js</b>.</li><li><b>Vue:</b> gentle to learn, with official answers for the usual questions. With <b>Nuxt</b> for whole products.</li><li><b>Angular:</b> everything included, strict rules. In large companies with many teams, the strictness is a present.</li><li><b>Svelte:</b> little code, small pages, pleasant to write. Fewer people know it.</li><li><b>Astro:</b> for pages that are mostly text. Sends almost no program to the browser.</li></ul>
<p>None of them is bad. The Frameworks course shows them in detail. Here it's about <b>choosing</b>.</p>
`
    },
    {
      heading: 'Five questions that count more than speed',
      html: `
<ol><li>Who in the team <b>knows it already</b>?</li><li>Is there a finished, accessible date field for it?</li><li>What did the last big update cost others?</li><li>Do the AI tools that you use write good code with it? They know what's widely used better than what's rare.</li><li>What's left if the company behind it loses interest?</li></ol>
`,
      tip: 'Build one screen of your product with each of the two finalists, for a day each. After that, nobody talks about benchmarks any more.'
    }
  ],
  exercises: [
    {
      id: 'web-frameworks-1',
      title: '"React is dead"',
      instructions: `<p>In a video somebody says that React is outdated and that everybody is changing. Jonas is worried. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"We\'ll never change."', why: 'Lesson 15.6 is about when it\'s right.' },
      { text: '"Then we\'ll change too."', why: 'For the third time?' },
      { text: '"What exactly would be better for Plant Clinic, and what would the change cost us?"', why: 'Two questions, and usually silence.' },
      { text: '"Videos are nonsense."', why: 'Some are good. Only not as a reason.' }
    ],
      answer: 2,
      explain: '"Dead" technology runs half the world. Ask about your own problem.'
    },
    {
      id: 'web-frameworks-2',
      title: 'Which one fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Pages from the server', 'Angular', 'React', 'Astro'],
      items: [
      { text: 'A town hall with 300 forms, a small team, to be looked after for 15 years', bucket: 'Pages from the server', why: 'Calm counts more than anything.' },
      { text: 'An insurance company with 30 teams who should all work the same way', bucket: 'Angular', why: 'Strict rules are a help here.' },
      { text: 'A start-up that has to find five developers quickly', bucket: 'React', why: 'The largest choice of people.' },
      { text: 'A magazine with 4,000 articles', bucket: 'Astro', why: 'Text, quick, found by search engines.' },
      { text: 'An internal tool for reserving meeting rooms', bucket: 'Pages from the server', why: 'A form and a list.' },
      { text: 'A large program for air freight with hundreds of screens and fixed ways of working', bucket: 'Angular', why: 'Everything included, one way for everybody.' }
    ]
    }
  ],
  quiz: [
    { q: 'What speaks for React?', options: ['Many people know it, and there are finished parts for almost everything', 'It\'s the fastest', 'It never changes'], answer: 0, explain: 'It changes rather often. That\'s its price.' },
    { q: 'When is Angular a good choice?', options: ['For a small page with text', 'For many teams who should all work in the same way', 'Never'], answer: 1, explain: 'Strict rules help where many people work on one thing.' },
    { q: 'What do you need for most pages in the world?', options: ['At least React', 'A framework with its own language', 'Finished pages from the server and a little script'], answer: 2, explain: 'Begin simply. You can add more at any time.' }
  ],
  project:
  {
    id: 'web-frameworks-p',
    title: 'Two finalists',
    instructions: `<p>Choose a web project. Bring it down to two candidates and decide.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two or three needs that rule something out', placeholder: '...', rows: 4 }, { label: '2. The two finalists', placeholder: '...', rows: 4 }, { label: '3. What does it depend on?', placeholder: '...', rows: 4 }, { label: '4. Your choice and its weak side', placeholder: '...', rows: 4 }, { label: '5. What would you try out in one day?', placeholder: '...', rows: 4 }],
    checklist: ['The people are among the reasons', 'The weak side is named honestly', 'No reason is "modern"'],
    model: `<p><b>Project:</b> page for a choir: dates, notes, sign-up for concerts.</p>
<p><b>Needs:</b> has to run for years with hardly any care. One person looks after it, on Sundays.</p>
<p><b>Finalists:</b> plain pages from the server, and Astro.</p>
<p><b>It depends on:</b> whether the choir wants to sign up. They do. So a server is needed.</p>
<p><b>Choice:</b> plain pages from the server, with Django. <b>Weak side:</b> it looks a little old-fashioned.</p>
<p><b>Try out:</b> the sign-up form with an email as confirmation.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
