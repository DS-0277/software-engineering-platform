window.LESSONS.push({
  id: 'lightest-connection',
  title: 'Script, command line or server?',
  summary: 'Choosing the lightest connection.',
  sections: [
    {
      heading: 'From light to heavy',
      html: `
<div class="tbl"><table><tr><th></th><th>Good when</th><th>Effort</th></tr><tr><td><b>One line in the instructions</b></td><td>a command for it already exists</td><td>a minute</td></tr><tr><td><b>A script in the project</b></td><td>the same question always, with your data</td><td>an hour</td></tr><tr><td><b>A finished command line tool</b></td><td>a known service has one (<code>gh</code>, <code>stripe</code>, <code>aws</code>)</td><td>installing, signing in</td></tr><tr><td><b>A finished MCP server</b></td><td>no command line, sign-in through the browser, several people</td><td>choosing, checking, looking after</td></tr><tr><td><b>Your own MCP server</b></td><td>several tools or teams need the same thing</td><td>writing and running a program</td></tr></table></div>
<p>Take the first one from the top that's enough. The step to the next one should have a reason that you can say in one sentence.</p>
`
    },
    {
      heading: 'A look at the edges',
      html: `
<p>A script is enough for longer than you'd think. The usual reasons for moving on to a server: people without a terminal should use it. The sign-in must run through the browser, with each person's own rights. Or several agent tools should have exactly the same thing.</p>
`,
      tip: 'And sometimes the right answer is: <b>no connection.</b> Whoever needs the number from the wiki once a week copies it.'
    }
  ],
  exercises: [
    {
      id: 'lightest-connection-1',
      title: 'What\'s enough here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One line', 'Script', 'Finished server', 'Own server', 'Nothing'],
      items: [
      { text: '"How do I look at the last pull requests?"', bucket: 'One line', why: 'gh can do that. The agent only has to know that it may' },
      { text: '"Which stalls haven\'t confirmed yet?", every Thursday', bucket: 'Script', why: 'Your data, your question, always the same' },
      { text: 'Eight designers and developers want to work with the same design file', bucket: 'Finished server', why: 'Sign-in per person, no command line' },
      { text: 'Three teams with three different agent tools need the stock levels', bucket: 'Own server', why: 'Built once, the same everywhere' },
      { text: 'The market\'s address for the footer, once', bucket: 'Nothing', why: 'Copy it' }
    ]
    }
  ],
  quiz: [
    { q: 'In which order do you check the possibilities?', options: ['From the most powerful to the lightest', 'From the lightest to the heaviest', 'At random'], answer: 1, explain: 'Every step up needs a reason.' },
    { q: 'When does an MCP server of your own pay off?', options: ['As soon as you\'ve asked the same question for the second time', 'Never', 'When several tools or teams need the same thing'], answer: 2, explain: 'For one person, a script is enough.' },
    { q: 'The agent needs a number from the wiki once. What do you do?', options: ['Copy it', 'Connect the wiki', 'Write a script'], answer: 0, explain: 'The lightest connection is none.' }
  ],
  project:
  {
    id: 'lightest-connection-p',
    title: 'Choose the lightest',
    instructions: `<p>Take three things that your agent can't get at today.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Thing 1: which kind of connection, and why not a lighter one?', placeholder: '...', rows: 4 }, { label: '2. Thing 2', placeholder: '...', rows: 4 }, { label: '3. Thing 3', placeholder: '...', rows: 4 }, { label: '4. Which one do you build today?', placeholder: '...', rows: 4 }],
    checklist: ['For each one, I looked at the lightest first', 'One of them turned out to need nothing'],
    model: `<p><b>1:</b> sheet music in the cloud folder. Script that lists the names. A server could do more, but I only need the names.</p>
<p><b>2:</b> member list. Nothing! It has no business in the agent.</p>
<p><b>3:</b> concert dates. One line: "They're in concerts.json".</p>
<p><b>Today:</b> number 3. Done.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
