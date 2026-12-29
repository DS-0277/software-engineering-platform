window.LESSONS.push({
  id: 'when-a-server',
  title: 'When a server is worth it',
  summary: 'One agent, many agents, or other people\'s agents.',
  sections: [
    {
      heading: 'A plug for tools',
      html: `
<p>So far, Pip's tools are functions in Pip's own program. That's fine, until Rosa wants to ask the calendar from an assistant on the phone. Then you'd have to build everything a second time.</p>
<p><b>MCP</b> (Model Context Protocol) is the plug for this. A <b>server</b> offers tools. Any <b>client</b>, meaning any program with a model inside, can plug in: Claude, ChatGPT, an editor, your own harness. Both sides only have to speak the same protocol.</p>
`
    },
    {
      heading: 'What it costs',
      html: `
<p>A server is a program of its own, with everything that goes with it: it has to run somewhere, be updated, check who's asking, and still work when a client is older than you'd like. For a single agent in a single program, a plain function is better, faster and easier to test.</p>
<div class="tbl"><table><tr><th>Situation</th><th>Better</th></tr><tr><td>One agent, one program</td><td>A function</td></tr><tr><td>Two agents of your own in the same company</td><td>A server, or a shared package</td></tr><tr><td>Customers or partners plug in their agents</td><td>A server</td></tr><tr><td>You want to use someone else's service</td><td>Their server, if it's trustworthy</td></tr></table></div>
`,
      tip: 'Write the tools as ordinary functions first and test them. The server is then a thin layer of twenty lines on top. If you need it one day, it\'s there in an afternoon.'
    }
  ],
  exercises: [
    {
      id: 'when-a-server-1',
      title: 'Function or server?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A function', 'A server'],
      items: [
      { text: 'Pip needs the price list, and nobody else does', bucket: 'A function', why: 'One user, one program' },
      { text: 'Rosa\'s assistant, Pip and the bookkeeper\'s agent all need the calendar', bucket: 'A server', why: 'Three clients, one place for the rules' },
      { text: 'You\'re trying out an idea this afternoon', bucket: 'A function', why: 'Get it working first' },
      { text: 'Bicycle shops all over the country should be able to query your stock', bucket: 'A server', why: 'You don\'t even know their programs' },
      { text: 'A helper that turns "Friday" into a date', bucket: 'A function', why: 'That\'s code, not a service' }
    ]
    },
    {
      id: 'when-a-server-2',
      title: 'Who can plug in?',
      instructions: `<p>Before a client uses a server, it asks what the server can do. Write <code>can_use(client, server)</code>. Both have a list <code>versions</code> (dates as text). Give back the newest version that both know, or <code>None</code>.</p>`,
      starter: `def can_use(client, server):
    return server["versions"][0]

print(can_use({"versions": ["2025-11-25", "2026-07-28"]}, {"versions": ["2026-07-28"]}))
`,
      hint: 'Sets have <code>&amp;</code>. Dates in the form 2026-07-28 can be compared as text, so <code>max</code> works.',
      solution: `def can_use(client, server):
    return max(set(client["versions"]) & set(server["versions"]), default=None)

print(can_use({"versions": ["2025-11-25", "2026-07-28"]}, {"versions": ["2026-07-28"]}))
`,
      tests: `V = lambda *v: {"versions": list(v)}
test("One in common", lambda: assert_equal(can_use(V("2025-11-25", "2026-07-28"), V("2026-07-28")), "2026-07-28"))
test("The newest of several", lambda: assert_equal(can_use(V("2025-11-25", "2025-06-18"), V("2025-06-18", "2025-11-25", "2026-07-28")), "2025-11-25"))
test("Nothing in common", lambda: assert_equal(can_use(V("2024-11-05"), V("2026-07-28")), None))
`
    }
  ],
  quiz: [
    { q: 'What is an MCP server?', options: ['A computer with a model on it that answers the questions of several programs', 'A program that offers tools in a form that any MCP client understands', 'A database'], answer: 1, explain: 'The model is on the other side, in the client.' },
    { q: 'When is a plain function better?', options: ['When exactly one agent uses it, in the same program', 'When it has more than one input, because MCP only knows tools with a single one', 'Never'], answer: 0, explain: 'Every server has to run, be updated and be protected.' },
    { q: 'Why should the tools be ordinary functions first?', options: ['MCP can\'t do classes', 'That\'s faster', 'You can test them without a server, and put the thin layer on top later'], answer: 2, explain: 'Then the server contains almost nothing that can break.' }
  ],
  project:
  {
    id: 'when-a-server-p',
    title: 'A server for whom?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which of your tools would others like to use?', placeholder: '...', rows: 4 }, { label: '2. Who exactly? Name them', placeholder: '...', rows: 4 }, { label: '3. What would they be allowed to do, and what not?', placeholder: '...', rows: 4 }, { label: '4. Who looks after it when it\'s broken on a Sunday?', placeholder: '...', rows: 4 }],
    checklist: ['I named real people or programs, not "everybody"', 'If the answer is "only me", I\'ll stay with functions'],
    model: `<p><b>1:</b> the water plan and the club rules.</p>
<p><b>2:</b> the committee's assistant, and Mina, who builds the display at the gate.</p>
<p><b>3:</b> read everything, change nothing.</p>
<p><b>4:</b> nobody. So it has to say honestly "not available", and nothing important may depend on it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
