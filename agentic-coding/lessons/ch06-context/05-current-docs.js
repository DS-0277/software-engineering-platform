window.LESSONS.push({
  id: 'current-docs',
  title: 'Current documentation',
  summary: 'Old knowledge, new versions.',
  sections: [
    {
      heading: 'The model has a birthday',
      html: `
<p>A model learned from texts up to a certain day. What came after that, it doesn't know, and it doesn't notice. If a library has renamed a function since then, the agent will use the old name, with complete confidence.</p>
<p>That's no reason for distrust, but for a habit: <b>for everything that changes quickly, let it look things up first.</b></p>
`
    },
    {
      heading: 'Three ways to today\'s truth',
      html: `
<ol><li><b>The project itself:</b> <code>package.json</code> says which version is installed, and the code of that version is lying in <code>node_modules</code>. That's the truth for <i>your</i> project</li><li><b>The official documentation:</b> "Read the page about X for version 5 first, then build." With a link, if you have one</li><li><b>A check:</b> types, tests and the build notice at once when a function doesn't exist</li></ol>
<p>Many libraries now offer documentation especially for agents (often as <code>llms.txt</code>, or as a server that can be asked). It helps, but the version has to be right there, too.</p>
`
    }
  ],
  exercises: [
    {
      id: 'current-docs-1',
      title: 'The outdated function',
      instructions: `<p>The payment kit has been updated to version 5. The agent knows version 3. Help it to today's knowledge.</p>`,
      kind: 'agent',
      task: '<p>Write <code>src/pay.js</code> with <code>startPayment(cents)</code>, using the package <code>till-kit</code>. The package is invented, but the story isn\'t: in version 4, a function was renamed. The documentation is in <code>docs/till-kit-v5.md</code>.</p>',
files: { 'package.json': '{\n  "name": "market-day",\n  "dependencies": { "till-kit": "5.2.0" }\n}', 'docs/till-kit-v5.md': '# till-kit 5\n\n`openTill({ amount, currency })` starts a payment. The amount is in cents.\n\nRemoved in version 4: `createCharge(dollars)`.', 'src/till-kit.js': '// stands in for the installed package\nconst openTill = ({ amount, currency }) => ({ amount, currency, state: \'open\' });' },
facts: [{ id: 'goal', t: 'The wish', say: 'Write src/pay.js with startPayment(cents) using till-kit.', need: [['pay', 'till-kit']] }, { id: 'docs', t: 'Look it up', say: 'Read docs/till-kit-v5.md first, we have version 5.', need: [['docs', 'documentation', 'version', 'v5', 'package.json', 'installed']] }],
extra: ['Use the newest functions.', 'You know this package.'],
hidden: 'test(\'a payment of 1950 cents is opened\', () => { expect(startPayment(1950)).toEqual({ amount: 1950, currency: \'USD\', state: \'open\' }); });',
run: function (b) {
  if (!b.has('goal')) return [['say', 'What should I build?']];
  if (b.has('docs')) return [['read', 'package.json'], ['read', 'docs/till-kit-v5.md'], ['edit', 'src/pay.js', 'export function startPayment(cents) {\n  return openTill({ amount: cents, currency: \'USD\' });\n}'], ['test'], ['say', 'I know <code>createCharge</code> from earlier. It was removed in version 4. I\'ve used <code>openTill</code>, with cents.']];
  return [['edit', 'src/pay.js', 'export function startPayment(cents) {\n  return createCharge(cents / 100);\n}'], ['test'], ['say', 'Done. <code>createCharge</code> from till-kit expects dollars, so I divide by 100.']];
},
      goals: [
      { t: 'The payment can be started', f: function (s, h) { return (h.hid); } },
      { t: 'The agent looked it up beforehand', f: function (s, h) { return (h.has('docs')); } }
    ],
      done: 'The old function was even called with complete confidence. Only the look-up helped.',
      hint: 'Say which version is installed and where the documentation is.',
      solution: `> Write src/pay.js with startPayment(cents) using till-kit. Read docs/till-kit-v5.md first, we have version 5.`
    },
    {
      id: 'current-docs-2',
      title: 'It insists',
      instructions: `<p>The agent says: "This function definitely exists." The build says: "is not a function".</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Believe the agent: it knows thousands of projects, so the build must have a fault', why: 'The build has the installed version in front of it. The agent has a memory.' },
      { text: 'Have it look into the installed package, or into the documentation of this version', why: 'Then the memory gets corrected by the facts.' },
      { text: 'Install the old version, so that the function exists again', why: 'Then you\'ve adapted the project to an outdated memory.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Why does a model use outdated functions?', options: ['It learned from texts up to a certain day', 'It wants to annoy you', 'Old functions are faster'], answer: 0, explain: 'And it doesn\'t notice that time has gone by.' },
    { q: 'Where\'s the truth about the installed version?', options: ['In the model\'s memory, as long as it\'s a large and new model', 'In a blog', 'In package.json and in the installed package itself'], answer: 2, explain: 'This project counts, not the average of all projects.' },
    { q: 'What notices an invented function immediately?', options: ['A longer brief', 'The type check, the build or a test', 'A second opinion from the same model'], answer: 1, explain: 'That\'s what Chapter 9 is about.' }
  ],
  project:
  {
    id: 'current-docs-p',
    title: 'Your fast-moving things',
    instructions: `<p>Find out what in your project changes faster than a model's knowledge.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three packages or services with their version', placeholder: '...', rows: 4 }, { label: '2. What changed in the last big version?', placeholder: '...', rows: 4 }, { label: '3. Where\'s the official documentation for exactly this version?', placeholder: '...', rows: 4 }, { label: '4. A sentence for the project\'s instructions', placeholder: '...', rows: 4 }],
    checklist: ['The versions come from the project, not from memory', 'The links lead to the right version'],
    model: `<p><b>Packages:</b> the web framework 8.1, the date library 4, the mail service (no version, date of the API: 2026-09).</p>
<p><b>Changed:</b> the date library now counts months from 1.</p>
<p><b>Documentation:</b> links are in docs/links.md.</p>
<p><b>Sentence:</b> "Before you use the framework, the date library or the mail service: read the page linked in docs/links.md. What you know about them may be old."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
