window.LESSONS.push({
  id: 'errors-for-agents',
  title: 'Error messages for agents',
  summary: 'Checks that say how it\'s repaired.',
  sections: [
    {
      heading: 'Who reads the message?',
      html: `
<p>"Error: invalid state." You read that, sigh, and ask a colleague. An agent reads it and guesses. But if it says <b>what's wrong, where, and what to do</b>, then it's repaired in one step.</p>
<p>You write checks once, and they get read a thousand times by agents. So good messages are one of the cheapest investments there is.</p>
`
    },
    {
      heading: 'Three parts',
      html: `
<ol><li><b>What</b> was found: <code>Price 4.5 isn't a whole number</code></li><li><b>Where</b>: <code>src/pages/honey.js, line 12</code></li><li><b>What to do</b>: <code>Prices are whole cents. Use money() from src/html.js to show them</code></li></ol>
<p>The third part is the one that's missing almost everywhere. It's the place where a rule of your house gets explained <b>at the moment when it's needed</b>, instead of standing in the project instructions in every session.</p>
`
    },
    {
      heading: 'And short, please',
      html: `
<p>A check that passes should say <b>one line</b>. One that fails should show the failed parts, not all 400. An agent has to read everything that's printed (Lesson 6.1).</p>
`
    }
  ],
  exercises: [
    {
      id: 'errors-for-agents-1',
      title: 'A check that explains itself',
      instructions: `<p>Write a check that finds prices with a decimal point, and says what to do.</p>`,
      kind: 'code',
      files: {
      'check-prices.js': `// lines: the lines of a file. Returns a list of messages.
function checkPrices(file, lines) {
  const messages = [];
  for (const line of lines) {
    if (/cents: \\d+\\.\\d/.test(line)) messages.push('Error: invalid price');
  }
  return messages;
}

console.log(checkPrices('src/honey.js', [
  'export const jam = {',
  '  cents: 4.5',
  '};'
]));`
    },
      goals: [
      { t: 'A message names the file and the number of the line, like <code>src/honey.js:2</code>', js: `return (checkPrices('src/a.js', ['x', 'cents: 6.5'])[0] || '').includes('src/a.js:2');` },
      { t: 'It says what was found', js: `return (checkPrices('src/a.js', ['cents: 6.5'])[0] || '').includes('6.5');` },
      { t: 'It says what to do: whole cents', js: `return /whole/i.test(checkPrices('src/a.js', ['cents: 6.5'])[0] || '');` },
      { t: 'One wrong price among correct ones gives exactly one message, with a sentence of its own', js: `const m = checkPrices('src/a.js', ['cents: 650', 'cents: 6.5', 'cents: 0']); return m.length === 1 && m[0].length > 40 && checkPrices('src/a.js', ['cents: 650', 'cents: 0']).length === 0;` }
    ],
      hint: '<code>lines.forEach((line, i) =&gt; { const m = line.match(/cents: (\\d+\\.\\d+)/); ... })</code>. The number of the line is <code>i + 1</code>.',
      solution: `=== check-prices.js
// lines: the lines of a file. Returns a list of messages.
function checkPrices(file, lines) {
  const messages = [];
  lines.forEach((line, i) => {
    const m = line.match(/cents: (\\d+\\.\\d+)/);
    if (m) messages.push(\`\${file}:\${i + 1} price \${m[1]} has a decimal point. Prices are whole cents: write \${Math.round(m[1] * 100)}, and show it with money().\`);
  });
  return messages;
}

console.log(checkPrices('src/honey.js', [
  'export const jam = {',
  '  cents: 4.5',
  '};'
]));`
    }
  ],
  quiz: [
    { q: 'What\'s missing from most error messages?', options: ['The word "Error"', 'What to do about it', 'The time'], answer: 1, explain: 'It saves the agent the guessing.' },
    { q: 'Why does a rule sometimes fit better into a message than into the instructions?', options: ['It appears exactly when it\'s needed, and otherwise takes up no space', 'It looks better there', 'Messages can\'t be wrong, while instructions go out of date after a few weeks'], answer: 0, explain: 'Instructions are read in every session, whether they fit or not.' },
    { q: 'How much should a check print when everything\'s fine?', options: ['Everything it has checked', 'Nothing is allowed', 'One line'], answer: 2, explain: 'The agent has to read everything that\'s printed.' }
  ],
  project:
  {
    id: 'errors-for-agents-p',
    title: 'Improve three messages',
    instructions: `<p>Find three messages in your project (or in one that you use) that don't help anybody.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Before and after', placeholder: '...', rows: 4 }, { label: '2. Before and after', placeholder: '...', rows: 4 }, { label: '3. Before and after', placeholder: '...', rows: 4 }, { label: '4. Which rule from the project instructions could move into a message?', placeholder: '...', rows: 4 }],
    checklist: ['Each one says what, where, and what to do', 'A check that passes prints at most one line'],
    model: `<p><b>1:</b> "Import failed" became "import.csv line 14: no date. Expected: 2026-12-29".</p>
<p><b>2:</b> "404" became "Photo robin.jpg is missing in public/photos. Run npm run photos".</p>
<p><b>3:</b> "Invalid" became "Name is empty. Every bird needs one".</p>
<p><b>Moves:</b> the rule about the date format. It's now in the message for number 1.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
