window.LESSONS.push({
  id: 'styling-state-build',
  title: 'Styling, state and build tools',
  summary: 'The smaller choices that come along.',
  sections: [
    {
      heading: 'A framework doesn\'t come alone',
      html: `
<p>You've chosen React. Good. And now: how do you write colours? Where do you keep what's loaded? What turns it into files for the browser? These <b>following decisions</b> are smaller, but there are many of them, and each one stays for years.</p>
<div class="tbl"><table><tr><th>Question</th><th>Boring, good answers</th></tr><tr><td><b>Styling</b></td><td>Tailwind CSS, or plain CSS with modules</td></tr><tr><td><b>Finished parts</b></td><td>shadcn/ui, Radix, the design system of your platform</td></tr><tr><td><b>Data from the server</b></td><td>What the framework brings along, or TanStack Query</td></tr><tr><td><b>State in the browser</b></td><td>First what React can do itself. Zustand, if it gets more</td></tr><tr><td><b>Forms</b></td><td>React Hook Form with Zod for checking</td></tr><tr><td><b>Building</b></td><td>What the framework brings along. Otherwise Vite</td></tr><tr><td><b>Tests</b></td><td>Vitest and Playwright (Chapter 20)</td></tr></table></div>
<p>You don't have to know all the names. What matters is the way of looking at them.</p>
`
    },
    {
      heading: 'The most common mistake: a cupboard for everything',
      html: `
<p>Many teams put <b>everything</b> into one large store ("state management"), because a tutorial did it that way. Ask first <b>whose</b> state it is:</p>
<ul><li>It belongs to the <b>server</b> (free times, bookings): fetch it, show it, fetch it again. It isn't yours.</li><li>It belongs to the <b>address</b> (which week am I looking at?): then it belongs in the URL. So you can share it, and "back" works.</li><li>It belongs to <b>one part</b> (is the menu open?): leave it there.</li><li>What's left is often almost nothing.</li></ul>
`,
      tip: 'Take over the standard answers of your framework, and write down only where you do something else. The list should be short.'
    }
  ],
  exercises: [
    {
      id: 'styling-state-build-1',
      title: 'Whose state is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The server\'s', 'The address', 'One part\'s'],
      items: [
      { text: 'Which times are free', bucket: 'The server\'s', why: 'Can change at any time without you.' },
      { text: 'The chosen week, 3 to 8 May', bucket: 'The address', why: 'Then you can send the link to somebody.' },
      { text: 'Whether the menu is open', bucket: 'One part\'s', why: 'Nobody else cares.' },
      { text: 'The customer\'s name', bucket: 'The server\'s', why: 'It\'s in the database.' },
      { text: 'The search for "fern" in the care tips', bucket: 'The address', why: '"Back" should bring you back to it.' },
      { text: 'What somebody has typed into the field but not sent yet', bucket: 'One part\'s', why: 'Until it\'s sent.' }
    ]
    },
    {
      id: 'styling-state-build-2',
      title: 'Another package?',
      instructions: `<p>For a button that copies a text, there's a package: 40 KB, last changed four years ago. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Leave out the function', why: 'Paul would like to have it.' },
      { text: 'Install it, that\'s what packages are for', why: 'Four years without care, for one line.' },
      { text: 'Write three lines yourself', why: '<code>navigator.clipboard.writeText(text)</code> can already do it.' },
      { text: 'Look for a newer package', why: 'For three lines?' }
    ],
      answer: 2,
      explain: 'Each package is a guest who stays for years. Invite few of them, and choose them well (Lesson 3.4).'
    }
  ],
  quiz: [
    { q: 'Where does the chosen week of a calendar belong?', options: ['Into a large store', 'Into the address of the page', 'Into a cookie'], answer: 1, explain: 'Then it can be shared, and "back" works.' },
    { q: 'Which answer is usually right for the smaller choices?', options: ['What the framework suggests', 'The newest', 'One package for each question'], answer: 0, explain: 'Save your curiosity for what customers notice.' },
    { q: 'Why is every package a decision?', options: ['Because it costs money', 'Because it makes the page colourful', 'Because it stays for years and somebody has to look after it'], answer: 2, explain: 'Three lines of your own are sometimes the better deal.' }
  ],
  project:
  {
    id: 'styling-state-build-p',
    title: 'Your box',
    instructions: `<p>Write the list of following decisions for a web project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does the framework bring along?', placeholder: '...', rows: 4 }, { label: '2. What do you choose yourself, and why the boring answer?', placeholder: '...', rows: 4 }, { label: '3. Where do you do something different on purpose?', placeholder: '...', rows: 4 }, { label: '4. Whose is the most important state?', placeholder: '...', rows: 4 }],
    checklist: ['At most eight decisions', 'Each has one reason', 'I\'ve left out at least one package'],
    model: `<p><b>Comes along with Next.js:</b> building, pages, fetching data, pictures.</p>
<p><b>Chosen:</b> Tailwind (Theo's tokens fit in directly), shadcn/ui (accessible, and the code is ours), Zod (the same checks for form and server), Vitest and Playwright.</p>
<p><b>Different on purpose:</b> no store for state. The server and the address have everything.</p>
<p><b>Most important state:</b> the free times. They belong to the server and are fetched again as soon as somebody comes back to the page.</p>
<p><b>Left out:</b> a package for dates. The browser can do what we need.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
