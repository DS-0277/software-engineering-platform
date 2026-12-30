window.LESSONS.push({
  id: 'stack-and-skeleton',
  title: 'Stack and skeleton',
  summary: 'Small choices, and a project that runs from the first hour.',
  sections: [
    {
      heading: 'As boring as possible',
      html: `
<p>With what do we build it? For an agent, there's an extra criterion: <b>what's widespread, it knows well.</b> A framework from last month it doesn't. Apart from that, the same applies as always: small, cheap, something that you understand yourself.</p>
<p>The <a href="../sdlc/index.html">SDLC course</a> covers the choice in detail. For Market Day, a card is enough:</p>
<div class="tbl"><table><tr><th>Question</th><th>Decision</th><th>Because</th></tr><tr><td>Where does it run?</td><td>in the browser</td><td>Bea doesn't like apps</td></tr><tr><td>Language</td><td>JavaScript with Node</td><td>you know it, the agent knows it</td></tr><tr><td>Pages</td><td>HTML from the server, hardly any script</td><td>old phones, bad network</td></tr><tr><td>Data</td><td>SQLite, one file</td><td>200 orders a week, one server</td></tr><tr><td>Tests</td><td>the built-in ones of Node</td><td>one package fewer</td></tr><tr><td>Costs</td><td>one small server</td><td>$6 a month</td></tr></table></div>
`
    },
    {
      heading: 'The skeleton first',
      html: `
<p>Then not the first feature but a <b>skeleton that runs</b>: one page that says "Market Day", a test, <code>npm run check</code>, the pipeline, and it's <b>already online</b>. That sounds excessive for a page with two words. But everything that comes later has a floor from then on: every change can be checked, and publishing is something ordinary, not the great leap at the end.</p>
<p>> Set up the project according to docs/stack.md. One page "Market Day", one test, <code>npm run check</code> with formatting, tests and types. One command to start it. README with the three commands. Nothing else.</p>
`
    }
  ],
  exercises: [
    {
      id: 'stack-and-skeleton-1',
      title: 'The agent suggests something else',
      instructions: `<p>"For a modern application, I recommend microservices with Kubernetes, a message queue and three databases."</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Discuss each part individually', why: 'You\'d be sitting there until Saturday after next.' },
      { text: 'Go along with it. It\'ll know what it\'s doing, because it has seen more projects than you have', why: 'It knows what\'s in many articles. It doesn\'t know your twelve stalls.' },
      { text: 'Show it docs/idea.md and ask: "What\'s the smallest thing that does this for a year?"', why: '200 orders a week. One server, one file.' }
    ],
      answer: 2
    },
    {
      id: 'stack-and-skeleton-2',
      title: 'Skeleton or later?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Skeleton', 'Later'],
      items: [
      { text: 'A page that says "Market Day", and it\'s online', bucket: 'Skeleton', why: 'From the first hour' },
      { text: 'npm run check with one test', bucket: 'Skeleton', why: 'The floor for everything' },
      { text: 'The dark colours for the evening', bucket: 'Later', why: 'Nobody\'s asked for that' },
      { text: 'README with three commands', bucket: 'Skeleton', why: 'For people and agents' },
      { text: 'Signing in for stallholders', bucket: 'Later', why: 'Lesson 23.6' },
      { text: 'A cache for the start page', bucket: 'Later', why: 'With 200 visitors?' }
    ]
    }
  ],
  quiz: [
    { q: 'Which additional criterion for the stack comes from working with agents?', options: ['What\'s widespread and well documented, they know well', 'It has to be new, because the newest things are the fastest', 'It has to begin with A'], answer: 0, explain: 'They have to guess with exotic things.' },
    { q: 'What\'s a running skeleton?', options: ['A drawing of the architecture that everybody in the team has agreed to', 'The smallest version that runs, is checked, and is already online', 'The complete database'], answer: 1, explain: 'The floor on which everything else stands.' },
    { q: 'Why publish on the first day already?', options: ['For the advertising', 'The agent can only work with a project that has a public address and that it can open itself', 'So that publishing becomes something ordinary and not a great leap at the end'], answer: 2, explain: 'Every later change goes the same way.' }
  ],
  project:
  {
    id: 'stack-and-skeleton-p',
    title: 'Your card and your skeleton',
    instructions: `<p>Set up the skeleton for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The card: five decisions, each with a because', placeholder: '...', rows: 4 }, { label: '2. What did the agent suggest that you left out?', placeholder: '...', rows: 4 }, { label: '3. The commands: start, check, publish', placeholder: '...', rows: 4 }, { label: '4. The address at which it\'s online', placeholder: '...', rows: 4 }, { label: '5. How long did it take?', placeholder: '...', rows: 4 }],
    checklist: ['A stranger could start it with the README', 'The check runs with every change'],
    model: `<p><b>Card:</b> page from the server, Node, SQLite, one server for $5, because I know it all.</p>
<p><b>Left out:</b> React ("for a table with nine lines?").</p>
<p><b>Commands:</b> npm start, npm run check, git push.</p>
<p><b>Address:</b> only for me for now, with a password.</p>
<p><b>Took:</b> 50 minutes, 30 of them with the server.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
