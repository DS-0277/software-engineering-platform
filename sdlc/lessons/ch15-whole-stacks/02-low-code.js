window.LESSONS.push({
  id: 'low-code',
  title: 'Low-code and ready-made backends',
  summary: 'Fast starts and their limits.',
  sections: [
    {
      heading: 'From finished parts',
      html: `
<p>Not everything has to be programmed.</p>
<ul><li><b>Low-code and no-code:</b> Power Apps, Retool, Airtable, Glide, Bubble. You click together tables, forms and rules.</li><li><b>Ready-made backends</b> (BaaS): Supabase, Firebase, Appwrite. Database, sign-in, files and an API are there in ten minutes. You only build the surface.</li><li><b>Shop and page builders:</b> Shopify, Wix, Squarespace, WordPress.</li><li><b>AI app builders:</b> you describe the app, and out comes code. It's fast, and it has to be read by somebody before it goes to customers (Chapter 28).</li></ul>
<p>For many tasks that's <b>exactly right</b>. A list for the holidays of 14 people doesn't need a development team.</p>
`
    },
    {
      heading: 'The point at which it tips',
      html: `
<p>The first 80% are done in days. The last 20% can take longer than building everything yourself would have. Signs:</p>
<ul><li>You're building <b>detours</b>: "If you leave the second field empty, it means ..."</li><li>The price rises <b>per user</b>, and you have 400 of them</li><li>Three people can change it, but not at the same time, and nobody sees what was changed</li><li>A wish is <b>simply impossible</b></li></ul>
<p>So ask before you begin: <b>what's the one special wish</b> that will certainly come? Can the tool do it? And: <b>how do I get my data out?</b></p>
`
    },
    {
      heading: 'How we do it',
      html: `
<p>For the first test in January, Little Oak clicked together a form with a table behind it. Three weeks, 34 photos, $0. That's how we knew that people want it. <b>After that it was thrown away</b>, as planned.</p>
`,
      tip: 'A clicked-together first version is one of the best ways to find out what\'s needed. Say so from the first day: "This is a trial. After six weeks we\'ll decide."'
    }
  ],
  exercises: [
    {
      id: 'low-code-1',
      title: 'Click it together or build it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Click it together', 'Build it'],
      items: [
      { text: 'A holiday list for 14 people', bucket: 'Click it together', why: 'Done this afternoon.' },
      { text: 'Paul\'s front desk without internet and with a label printer', bucket: 'Build it', why: 'Exactly the special wish that breaks these tools.' },
      { text: 'Find out whether anybody wants photo advice at all', bucket: 'Click it together', why: 'Three weeks, then away with it.' },
      { text: 'The product that the company lives from', bucket: 'Build it', why: 'The heart shouldn\'t be rented.' },
      { text: 'A shop with 60 normal products', bucket: 'Click it together', why: 'Shopify has already solved that.' },
      { text: 'An overview for the team, from a database that\'s there', bucket: 'Click it together', why: 'An hour with Retool or similar.' }
    ]
    },
    {
      id: 'low-code-2',
      title: '"The AI has built it in a day"',
      instructions: `<p>Rosa's nephew has had an app for the clinic built by an AI in one day. It looks good. "Why do you need until May?" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That can\'t be any good."', why: 'Have you looked at it?' },
      { text: '"Great, let\'s look at it together: what happens with two bookings at the same time? Who may see which photo? Where are the data? The surface is a good suggestion, perhaps we\'ll take ideas from it."', why: 'Interested, honest, and with the questions that count.' },
      { text: '"Then we\'ll be ready tomorrow too."', why: 'You won\'t.' },
      { text: '"Then let him do it."', why: 'And in June you\'ll hear about it.' }
    ],
      answer: 1,
      explain: 'A picture of an app isn\'t yet a system. Show the difference with concrete cases.'
    }
  ],
  quiz: [
    { q: 'What is a ready-made backend such as Supabase or Firebase?', options: ['A finished app', 'Database, sign-in, files and an API that you can use at once', 'A server that you have to install yourself'], answer: 1, explain: 'You only build the surface and your own rules.' },
    { q: 'When does low-code begin to hurt?', options: ['When your most important special wishes only work with detours', 'After exactly one year', 'Never'], answer: 0, explain: 'That\'s why you ask for the special wish before you begin.' },
    { q: 'What was the clicked-together first test at Plant Clinic for?', options: ['It became the finished product', 'To save money', 'To find out whether people want it, and then throw it away'], answer: 2, explain: 'Three weeks, 34 photos, one certainty.' }
  ],
  project:
  {
    id: 'low-code-p',
    title: 'Click it together',
    instructions: `<p>Find a task in your surroundings that you'd click together instead of programming.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The task, and for how many people?', placeholder: '...', rows: 4 }, { label: '2. Which tool, and what does it cost with your number?', placeholder: '...', rows: 4 }, { label: '3. Which special wish will come? Can it do it?', placeholder: '...', rows: 4 }, { label: '4. How do the data get out again?', placeholder: '...', rows: 4 }, { label: '5. At which sign would you build it properly?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve really looked at the price', 'The way out has been tried', 'There\'s a sign with a number'],
    model: `<p><b>Task:</b> who brings what to the neighbourhood party? 60 people.</p>
<p><b>Tool:</b> a shared table with a form. $0.</p>
<p><b>Special wish:</b> "Nobody should see the telephone numbers of the others." Works, if the form writes into a table that only two people can see.</p>
<p><b>Out:</b> export as CSV, tried it, works.</p>
<p><b>Properly:</b> if other streets want to use it as well. More than three parties a year.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
