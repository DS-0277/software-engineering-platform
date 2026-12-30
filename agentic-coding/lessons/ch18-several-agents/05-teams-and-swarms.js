window.LESSONS.push({
  id: 'teams-and-swarms',
  title: 'Teams and swarms',
  summary: 'What exists, what it costs, when one agent is better.',
  sections: [
    {
      heading: 'Four set-ups',
      html: `
<ol><li><b>One agent.</b> Everything in one head. The calmest one, and enough most of the time</li><li><b>One agent with helpers</b> (Chapter 17). One leads, the helpers read and check</li><li><b>Several of your own sessions,</b> each in its own worktree. You are the leader</li><li><b>A team:</b> agents with a shared list of tasks that write to each other. One leads, the others take work by themselves</li></ol>
<p>There are also larger "swarms", with ten, twenty, a hundred agents. Demonstrations of them are impressive. In daily work, they're mostly expensive.</p>
`
    },
    {
      heading: 'What\'s known about it',
      html: `
<ul><li>In Claude Code, <b>agent teams are still an experiment</b> (December 2026), switched off by default. The documentation recommends 3 to 5 members, and says plainly: for work in one file, or with many dependencies, one session is better</li><li>A team uses <b>many times the tokens</b> of a single session: each member has a desk of its own</li><li>Good for: reviewing from several angles, three theories for one bug, parts that are really separate</li><li>Agents that write to each other can also <b>strengthen each other's mistakes.</b> A shared mistake sounds like agreement</li></ul>
`,
      tip: 'Start with 1. If it\'s too slow, look at the work, not at the number of agents: usually it\'s not cut up well. Then 3, with two. Only then the rest.'
    }
  ],
  exercises: [
    {
      id: 'teams-and-swarms-1',
      title: 'Which set-up?',
      instructions: `<p>A price is wrong now and then. You've got three theories. Nothing else is waiting.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Three sessions, each of them repairs it', why: 'Three changes to the same line.' },
      { text: 'One agent that tries out all three repairs, one after the other, in the same session', why: 'Then you\'ll have three repairs and no cause.' },
      { text: 'One agent that sends three helpers, one theory each, reading only', why: 'Searching side by side, deciding alone.' },
      { text: 'A swarm of twelve', why: 'Twelve reports. Who reads them?' }
    ],
      answer: 2
    },
    {
      id: 'teams-and-swarms-2',
      title: 'Which set-up is enough?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One agent', 'With helpers', 'Own sessions'],
      items: [
      { text: 'Add a column to the list for Abel', bucket: 'One agent', why: 'One idea, two files' },
      { text: 'Check a large change from three angles', bucket: 'With helpers', why: 'Rights, money, tests' },
      { text: 'Fish page, archive and phone number, three separate things', bucket: 'Own sessions', why: 'Three worktrees, you lead' },
      { text: 'Rebuild one closely woven function', bucket: 'One agent', why: 'One head' },
      { text: 'Find out how the export for the scales works', bucket: 'With helpers', why: 'A lot in, a little out' }
    ]
    }
  ],
  quiz: [
    { q: 'With which set-up do you start?', options: ['With a team of five', 'With one agent', 'With a swarm'], answer: 1, explain: 'It\'s enough most of the time.' },
    { q: 'What distinguishes a team from helpers?', options: ['The members write to each other and take tasks from a shared list', 'They\'re cheaper, because the members share one conversation and one bill', 'They have uniforms'], answer: 0, explain: 'Helpers report only to the one who sent them.' },
    { q: 'Three agents agree. Is it right, then?', options: ['Yes, that\'s a majority: three independent opinions are as good as a test that has passed', 'Only if they\'re expensive', 'Not necessarily. They can share the same mistake. Evidence counts, not votes'], answer: 2, explain: 'The same model, the same blind spot.' }
  ],
  project:
  {
    id: 'teams-and-swarms-p',
    title: 'Your set-up',
    instructions: `<p>Decide what you'll use when.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your normal case', placeholder: '...', rows: 4 }, { label: '2. When do you send helpers?', placeholder: '...', rows: 4 }, { label: '3. When do you start a second session?', placeholder: '...', rows: 4 }, { label: '4. What do you try out once, just to have seen it?', placeholder: '...', rows: 4 }, { label: '5. Where\'s your limit in tokens or dollars per day?', placeholder: '...', rows: 4 }],
    checklist: ['For most work, it\'s one agent'],
    model: `<p><b>Normal:</b> one.</p>
<p><b>Helpers:</b> for reviewing dates, and for searching.</p>
<p><b>Second session:</b> when one task runs in the cloud and I'm working on something else here.</p>
<p><b>Try out:</b> a team that reviews the big change to the archive.</p>
<p><b>Limit:</b> what my plan gives me. If it's used up, I go for a walk.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
