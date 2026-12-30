window.LESSONS.push({
  id: 'what-connections-cost',
  title: 'What connections cost',
  summary: 'Context, trust, and upkeep.',
  sections: [
    {
      heading: 'Three prices',
      html: `
<ol><li><b>Space.</b> Each tool comes with a name, a description, a list of parameters. 60 tools can easily take 20,000 tokens, in every session, before you've said anything. Good tools now load descriptions only when needed. That helps, but the agent still has to choose from a long list</li><li><b>Accuracy.</b> Ten similar search tools, and it takes the wrong one</li><li><b>Trust and upkeep.</b> Each server is a maker, a sign-in that expires, an update</li></ol>
<p>That doesn't speak against connections. It speaks against <b>ten of them on suspicion</b>.</p>
`
    },
    {
      heading: 'Tidying up',
      html: `
<p>Once a month: <code>/mcp</code> and <code>/context</code>. What haven't you used? Off with it. What do you use for only one thing? Perhaps there's a command for it. The rule of thumb: <b>two or three permanent connections, the rest when needed.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'what-connections-cost-1',
      title: 'Make room for the work',
      instructions: `<p>Five servers are connected. Today's task: repair the error from report 118 and compare with the design. Keep what you need for that.</p>`,
      kind: 'shelf',
      room: 100,
task: '<p>For the task, the agent needs the <b>error report</b> and the <b>design</b>. The code itself will need about 45k. Look at how much each connection brings along, and how often it was used last month.</p>',
items: [
  { id: 'tools', t: 'Tool instructions', n: 14, c: 'dark', note: 'Always there.', fixed: true },
  { id: 'err', t: 'Server: error reports', n: 6, c: 'persimmon', note: '5 tools. Used 22 times.', on: true },
  { id: 'des', t: 'Server: designs', n: 9, c: 'plum', note: '8 tools. Used 9 times.', on: true },
  { id: 'gh', t: 'Server: code host', n: 18, c: 'lake', note: '41 tools. gh can do the same.', on: true },
  { id: 'cal', t: 'Server: calendar', n: 7, c: 'mustard', note: '9 tools. Used once.', on: true },
  { id: 'web', t: 'Server: "Super Tools"', n: 26, c: 'rose', note: '90 tools. Nobody remembers why.', on: true },
  { id: 'gcli', t: 'gh on the command line', n: 0.1, c: 'lake', note: 'One line in AGENTS.md.' }],
result: function (h) { if (!h.on('err') || !h.on('des')) return { t: 'Something is missing', p: h.on('err') ? 'It can\'t see the design and guesses the distances.' : 'It can\'t see report 118 and asks what it\'s about.', tone: 'bad' }; if (h.free < 45) return { t: 'Too little room', p: 'Free: ' + h.free + 'k. The work will be interrupted in the middle by compacting.', tone: 'bad' }; if (!h.on('gh') && !h.on('gcli')) return { t: 'Repaired, but', p: 'it can\'t open a pull request. It doesn\'t know about <code>gh</code>.', tone: 'mid' }; if (h.used > 32) return { t: 'It works', p: 'But it looked for the report with the wrong search tool first. There are still too many of them.', tone: 'mid' }; return { t: 'Repaired and delivered', p: 'Report read, design compared, pull request opened with <code>gh</code>. ' + h.free + 'k are still free.', tone: 'good' }; },
      goals: [
      { t: 'The error report and the design are connected, and there\'s room for the work', f: function (s, h) { return (h.on('err') && h.on('des') && h.free >= 45); } },
      { t: 'The task is finished, including the pull request', f: function (s, h) { return (h.tone === 'good'); } }
    ],
      hint: '<code>gh</code> can do almost everything that the server for the code host can.',
      solution: `- web
- cal
- gh
+ gcli`
    }
  ],
  quiz: [
    { q: 'What does a connection cost even if you don\'t use it?', options: ['Space on the shelf, and attention when choosing', 'Nothing', 'Only money, namely a small amount for each day that it runs'], answer: 0, explain: 'The descriptions are there before you say anything.' },
    { q: 'How many permanent connections are a good measure?', options: ['As many as possible', 'Two or three, the rest when needed', 'Exactly ten'], answer: 1, explain: 'Everything on suspicion costs something every day.' },
    { q: 'There\'s a command and a server for the same thing. What speaks for the command?', options: ['It\'s older, and older tools have had more time to get rid of their mistakes', 'Nothing', 'It takes up no space until it\'s used, and you can check it yourself'], answer: 2, explain: 'One line in the instructions is enough.' }
  ],
  project:
  {
    id: 'what-connections-cost-p',
    title: 'Your bill',
    instructions: `<p>Work out what your connections cost.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. All of them, with the number of tools and tokens', placeholder: '...', rows: 4 }, { label: '2. How often did you use each one last month?', placeholder: '...', rows: 4 }, { label: '3. Which one can be replaced by a command?', placeholder: '...', rows: 4 }, { label: '4. What did you switch off, and what\'s the gain?', placeholder: '...', rows: 4 }],
    checklist: ['The numbers come from the tool, not from my feeling', 'At most three are always on'],
    model: `<p><b>All:</b> calendar (6 tools, 3k), code host (41, 17k), notes (12, 5k).</p>
<p><b>Used:</b> 4, 31, 0.</p>
<p><b>Replaced:</b> the code host by gh.</p>
<p><b>Off:</b> code host and notes. 22k less in every session, that's a fifth.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
