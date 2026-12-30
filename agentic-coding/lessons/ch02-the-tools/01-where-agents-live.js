window.LESSONS.push({
  id: 'where-agents-live',
  title: 'Where agents live',
  summary: 'Terminal, editor, desktop, cloud, phone, code host: the same worker in six places.',
  sections: [
    {
      heading: 'Six places, one worker',
      html: `
<p>Most of the big tools now exist in several places at once. What differs is what's near at hand.</p>
<ul><li><b>Terminal:</b> a text window. Plain, fast, works on any server and in scripts</li><li><b>Editor:</b> the agent sits next to your files, and you see changes where you'd make them yourself</li><li><b>Desktop app:</b> several sessions side by side, with changes and previews</li><li><b>Cloud:</b> the agent works on a rented computer. You can close your laptop</li><li><b>Phone:</b> mostly for looking in, answering a question, or handing something off</li><li><b>Code host:</b> you give a ticket to an agent on GitHub, and a pull request comes back</li></ul>
`
    },
    {
      heading: 'The question behind it: where does the work run?',
      html: `
<p>That's more important than how the window looks.</p>
<p><b>On your computer</b>, the agent can reach what you can reach: your files, your keys, your local database. That's handy, and it's a risk (Chapter 12).</p>
<p><b>In the cloud</b>, it gets a fresh copy of the project on a machine that's thrown away afterwards. It can't break your laptop. But it also doesn't know your unsaved changes, your local settings, or the test database on your desk.</p>
`,
      tip: 'Start on your own computer with one tool in one place. You learn most when you can see every step. The cloud is worth it later, when you hand over tasks you already know how to describe.'
    }
  ],
  exercises: [
    {
      id: 'where-agents-live-1',
      title: 'Which place fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Terminal', 'Editor', 'Cloud'],
      items: [
      { text: 'Ask questions about the logs on a server that has no screen', bucket: 'Terminal', why: 'There\'s nothing there but text' },
      { text: 'Change a page and see every line in its place while you do it', bucket: 'Editor', why: 'You\'re reading and touching the code yourself' },
      { text: 'Bring forty test files up to date while you\'re at lunch', bucket: 'Cloud', why: 'Long, clear, checkable, and nobody needs to sit beside it' },
      { text: 'Try something bold that might ruin the machine', bucket: 'Cloud', why: 'The machine is thrown away anyway' },
      { text: 'Every night, a script summarises the new error reports', bucket: 'Terminal', why: 'Scripts start commands, not windows' },
      { text: 'You want to finish the last ten lines by hand', bucket: 'Editor', why: 'Your hands are already there' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the most important difference between the places?', options: ['The colour of the window', 'Where the work runs, and what the agent can reach there', 'How many programming languages the agent knows in each of them'], answer: 1, explain: 'On your computer, it can reach what you can reach.' },
    { q: 'What does a cloud agent usually not know?', options: ['Your unsaved changes and local settings', 'The programming language', 'The code in the repository'], answer: 0, explain: 'It starts from a fresh copy.' },
    { q: 'When is the terminal the natural place?', options: ['For drawing pages', 'For comparing pictures', 'On servers and in scripts'], answer: 2, explain: 'There, a command is all you need.' }
  ],
  project:
  {
    id: 'where-agents-live-p',
    title: 'Your places',
    instructions: `<p>Look at your own working day.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where do I write code or text today, and on which computer?', placeholder: '...', rows: 4 }, { label: '2. What can a program on this computer reach that it had better not?', placeholder: '...', rows: 4 }, { label: '3. A task that could run while I\'m away', placeholder: '...', rows: 4 }, { label: '4. A task where I want to see every step', placeholder: '...', rows: 4 }, { label: '5. The place I\'ll start with, and why', placeholder: '...', rows: 4 }],
    checklist: ['Question 2 has at least two honest answers', 'The task for "away" has a check that a machine can run'],
    model: `<p><b>Where:</b> an editor on my laptop. The laptop is also where the family photos are.</p>
<p><b>Better not:</b> the photos, my mail program, a file with passwords that I should have deleted in 2023.</p>
<p><b>Away:</b> replace an old date function in 30 files. The tests tell whether it worked.</p>
<p><b>Every step:</b> anything with prices.</p>
<p><b>Start:</b> the terminal inside my editor. I see the files and the steps at the same time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
