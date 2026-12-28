window.LESSONS.push({
  id: 'known-combinations',
  title: 'Well-known combinations',
  summary: 'LAMP, MERN, Next.js with PostgreSQL, Spring, .NET, Django, Rails and Laravel.',
  sections: [
    {
      heading: 'Dishes with a name',
      html: `
<p>Some combinations have been cooked so often that they have names. That has a real advantage: instructions, answers and people who know <b>exactly this combination</b>.</p>
<div class="tbl"><table><tr><th>Name</th><th>What's in it</th><th>At home in</th></tr><tr><td><b>LAMP</b></td><td>Linux, Apache, MySQL, PHP</td><td>Web pages since 1998. Half of the web still stands on it</td></tr><tr><td><b>Laravel</b></td><td>PHP, MySQL or PostgreSQL</td><td>Agencies, shops, products of small teams</td></tr><tr><td><b>MERN</b></td><td>MongoDB, Express, React, Node.js</td><td>Courses and first projects</td></tr><tr><td><b>Next.js + PostgreSQL</b></td><td>React, TypeScript, a managed database</td><td>Start-ups and new products</td></tr><tr><td><b>Django</b></td><td>Python, PostgreSQL</td><td>Products with data, science, authorities</td></tr><tr><td><b>Rails</b></td><td>Ruby, PostgreSQL</td><td>Quick first versions (GitHub and Shopify began like this)</td></tr><tr><td><b>Spring</b></td><td>Java or Kotlin, often with Angular</td><td>Banks, insurance companies, authorities</td></tr><tr><td><b>.NET</b></td><td>C#, SQL Server, often Azure</td><td>Companies with Microsoft</td></tr></table></div>
`
    },
    {
      heading: 'Why a named stack is a good starting point',
      html: `
<p>The pieces <b>fit together</b>. Others have already stumbled over the stones. If you use one that's known, change at most <b>one</b> layer and only with a reason. "Next.js with PostgreSQL, but the front desk in Tauri because of the printer": you can explain that in one sentence.</p>
<p>A word about MERN: it's in many courses, and that's why many beginners choose it. The M in it is the weak point. For most products with customers, orders and bookings, a relational database is the better choice (Lesson 13.2).</p>
`,
      tip: 'When you read a job advertisement, draw the stack: four layers, four names. After ten advertisements you know what\'s used in your town.'
    }
  ],
  exercises: [
    {
      id: 'known-combinations-1',
      title: 'Which stack is this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Spring', 'Django', 'LAMP', 'Next.js + PostgreSQL', '.NET'],
      items: [
      { text: 'Java, Angular and Oracle in an insurance company', bucket: 'Spring', why: 'Very common there.' },
      { text: 'Python, admin pages for free, PostgreSQL', bucket: 'Django', why: 'Data and forms.' },
      { text: 'A WordPress page on web space for $4 a month', bucket: 'LAMP', why: 'Linux, Apache, MySQL, PHP.' },
      { text: 'TypeScript from the button to the database', bucket: 'Next.js + PostgreSQL', why: 'One language.' },
      { text: 'C#, SQL Server, everything in Azure', bucket: '.NET', why: 'Microsoft from top to bottom.' },
      { text: 'A university collects measurements and does calculations with them', bucket: 'Django', why: 'Python is already there.' }
    ]
    },
    {
      id: 'known-combinations-2',
      title: 'A course teaches MERN',
      instructions: `<p>A friend has done a course with MERN and now wants to build a booking system with it. What do you advise?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Good, off you go."', why: 'And then two people stand there at the same time.' },
      { text: '"Keep React and Node. But take PostgreSQL instead of MongoDB. Bookings need rules that the database watches over itself."', why: 'One layer changed, with a reason.' },
      { text: '"Take Spring, like the banks."', why: 'That would be a new start from zero.' },
      { text: '"MERN is bad, learn something else."', why: 'They can already do three quarters of it.' }
    ],
      answer: 1,
      explain: 'Keep what somebody knows, and exchange the one layer that doesn\'t fit.'
    }
  ],
  quiz: [
    { q: 'What\'s the advantage of a well-known combination?', options: ['The parts fit together, and there are people and answers for exactly this', 'It\'s always the fastest', 'It never gets old'], answer: 0, explain: 'Others have already stumbled over the stones.' },
    { q: 'Which part of MERN should you question for a booking system?', options: ['React', 'MongoDB', 'Node.js'], answer: 1, explain: 'Bookings live from links and rules.' },
    { q: 'How many layers of a known stack should you change?', options: ['All of them, otherwise it\'s boring', 'None, ever', 'As few as possible, each with a reason that fits into one sentence'], answer: 2, explain: 'Every change leaves the beaten track.' }
  ],
  project:
  {
    id: 'known-combinations-p',
    title: 'Three stacks from your surroundings',
    instructions: `<p>Find out what three real products are built with. (Job advertisements, "Our tech stack" blogs, a tool such as Wappalyzer, or ask somebody.)</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Product one: four layers', placeholder: '...', rows: 4 }, { label: '2. Product two', placeholder: '...', rows: 4 }, { label: '3. Product three', placeholder: '...', rows: 4 }, { label: '4. Which one is a known combination? What\'s different in one of them, and what could be the reason?', placeholder: '...', rows: 4 }],
    checklist: ['The three are from different fields', 'I\'ve marked what I\'m guessing', 'I\'ve found a reason, not only names'],
    model: `<p><b>Local newspaper:</b> WordPress, PHP, MySQL, somewhere at a host. (Known: LAMP.)</p>
<p><b>Bank, from a job advertisement:</b> Angular, Java with Spring, Oracle, own data centre. (Known.)</p>
<p><b>A start-up for bicycle repairs:</b> React, Node, PostgreSQL, Vercel. The app is Flutter. That's different: I guess the first app developer already knew it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
