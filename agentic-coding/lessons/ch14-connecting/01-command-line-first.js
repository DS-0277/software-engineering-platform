window.LESSONS.push({
  id: 'command-line-first',
  title: 'Command line first',
  summary: 'Tools that the agent can already use.',
  sections: [
    {
      heading: 'You\'ve already got more than you think',
      html: `
<p>Before you connect anything: an agent with a terminal can use <b>every program with a command line</b> that's installed on your computer. It knows most of them from its training, and it learns the rest with <code>--help</code>.</p>
<div class="tbl"><table><tr><th>You want</th><th>Command</th></tr><tr><td>Issues and pull requests</td><td><code>gh issue list</code>, <code>gh pr view 41</code></td></tr><tr><td>A look into the database</td><td><code>sqlite3 test/data.db "SELECT ..."</code></td></tr><tr><td>Search quickly</td><td><code>rg closed src</code></td></tr><tr><td>Take JSON apart</td><td><code>jq '.stalls[].name'</code></td></tr><tr><td>Ask a web service</td><td><code>curl -s https://...</code></td></tr><tr><td>Look at a page</td><td><code>npx playwright screenshot ...</code></td></tr></table></div>
<p>The advantages: nothing takes up space on the shelf as long as it isn't used. You can type in the same command yourself and check. And your permission rules apply (Lesson 12.3).</p>
`
    },
    {
      heading: 'Small answers, please',
      html: `
<p>What a command prints lands on the shelf. <code>gh issue list</code> with 200 issues is expensive, <code>gh issue list --limit 5 --label bug</code> isn't. Agents often manage that by themselves, if you say so: "<b>Show only what you need.</b>"</p>
<p>And if a program is missing: <b>write a small one.</b> <code>npm run orders -- friday</code> that prints ten tidy lines is worth more than a connection with 40 abilities. It belongs to you, it's tested, and people can use it as well.</p>
`,
      tip: 'For your own commands, <code>--help</code> is the manual for the agent. Two sentences and an example are enough. Then a single line in the instructions will do: "Orders: <code>npm run orders -- --help</code>".'
    }
  ],
  exercises: [
    {
      id: 'command-line-first-1',
      title: 'A small tool for the agent',
      instructions: `<p>Ines's question "Which orders are open for Green Acre?" comes up every day. Write a function that prints a short, tidy answer.</p>`,
      kind: 'code',
      files: {
      'orders-tool.js': `const orders = [
  { id: 7, stall: 'green', item: 'apples', qty: 3, status: 'open' },
  { id: 8, stall: 'bread', item: 'rye', qty: 2, status: 'open' },
  { id: 9, stall: 'green', item: 'leeks', qty: 1, status: 'cancelled' },
  { id: 12, stall: 'green', item: 'apples', qty: 2, status: 'open' }
];

// args: like on the command line, for example ['green'] or ['--help']
function run(args) {
  return JSON.stringify(orders, null, 2);
}

console.log(run(['green']));`
    },
      goals: [
      { t: '<code>run([\'green\'])</code> prints one line for each open order of this stall: <code>7 apples 3</code>', js: `return run(['green']) === '7 apples 3\\n12 apples 2';` },
      { t: 'An empty result says so, instead of printing nothing', js: `return /no open orders/i.test(run(['cheese']));` },
      { t: '<code>--help</code> explains it in at most four lines, with an example', js: `const h = run(['--help']); return h.split('\\n').length <= 4 && /example/i.test(h);` }
    ],
      done: '25 characters instead of 420. And anyone can read it.',
      hint: '<code>filter</code> for stall and status, <code>map</code> for a line, <code>join(\'\\n\')</code>.',
      solution: `=== orders-tool.js
const orders = [
  { id: 7, stall: 'green', item: 'apples', qty: 3, status: 'open' },
  { id: 8, stall: 'bread', item: 'rye', qty: 2, status: 'open' },
  { id: 9, stall: 'green', item: 'leeks', qty: 1, status: 'cancelled' },
  { id: 12, stall: 'green', item: 'apples', qty: 2, status: 'open' }
];

// args: like on the command line, for example ['green'] or ['--help']
function run(args) {
  if (args.includes('--help')) return 'Prints the open orders of a stall: id, item, quantity.\\nExample: npm run orders -- green';
  const found = orders.filter((o) => o.stall === args[0] && o.status === 'open');
  if (!found.length) return \`No open orders for "\${args[0]}".\`;
  return found.map((o) => \`\${o.id} \${o.item} \${o.qty}\`).join('\\n');
}

console.log(run(['green']));`
    }
  ],
  quiz: [
    { q: 'What\'s an advantage of commands over connections?', options: ['They only take up space when they\'re used, and you can run them yourself', 'They look more modern', 'They\'re always faster, because they\'re written in a language close to the machine'], answer: 0, explain: 'And the permission rules apply to them.' },
    { q: 'An answer has 4,000 lines. What do you do?', options: ['Paste it all in, so that the agent can decide for itself what counts', 'Ask for less: a filter, a limit, a small program of your own', 'Take a larger model'], answer: 1, explain: 'What gets printed lands on the shelf.' },
    { q: 'How does an agent learn an unknown program?', options: ['Not at all', 'Only through training', 'It reads <code>--help</code>'], answer: 2, explain: 'So write a good one for your own.' }
  ],
  project:
  {
    id: 'command-line-first-p',
    title: 'Your toolbox',
    instructions: `<p>See which command line tools your agent can already use.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five programs that are installed and that help', placeholder: '...', rows: 4 }, { label: '2. A question that comes up every week. Which command answers it?', placeholder: '...', rows: 4 }, { label: '3. A small command that you could write yourself', placeholder: '...', rows: 4 }, { label: '4. What would its --help say?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried each command by hand', 'The answers are short'],
    model: `<p><b>Installed:</b> git, gh, rg, sqlite3, ffmpeg.</p>
<p><b>Every week:</b> "Which birds don't have a photo yet?" So far, clicking for ten minutes.</p>
<p><b>Own one:</b> <code>npm run missing</code>. Prints the names, one per line.</p>
<p><b>--help:</b> "Birds without a photo. Example: npm run missing -- --since 2026-10".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
