window.LESSONS.push({
  id: 'one-turn',
  title: 'One turn of the agent',
  summary: 'Look, plan, do, check, and round again.',
  sections: [
    {
      heading: 'The loop',
      html: `
<p>Whatever tool you use, the same thing happens inside, over and over:</p>
<ol><li><b>Look:</b> the agent reads files, searches, or runs a command to see how things are</li><li><b>Plan:</b> it decides on the next small step</li><li><b>Do:</b> it changes a file or runs something</li><li><b>Check:</b> it reads what came back: an error, a green test, a page</li></ol>
<p>Then it starts again, until it believes the job is done. One task may take three rounds or three hundred.</p>
`
    },
    {
      heading: 'Where you come in',
      html: `
<p>You can step in at every point of the loop, and each point has its own chapter later on:</p>
<div class="tbl"><table><tr><th>Point</th><th>What you give</th><th>Without it</th></tr><tr><td>Look</td><td>The right files and rules to look at</td><td>It guesses how your project works</td></tr><tr><td>Plan</td><td>A clear result and its limits</td><td>It solves a slightly different problem</td></tr><tr><td>Do</td><td>What it may do alone, and what it must ask for</td><td>It does things you can't take back</td></tr><tr><td>Check</td><td>A way to find out if it worked</td><td>It stops when it <i>looks</i> finished</td></tr></table></div>
<p>The last line matters most. An agent without a check has only one signal: "this looks right to me". Give it a test, and it has a second one that doesn't care about looks.</p>
`,
      tip: 'When an agent\'s work disappoints you, don\'t ask "Is the model bad?" first. Ask which of the four stations had nothing to work with.'
    }
  ],
  exercises: [
    {
      id: 'one-turn-1',
      title: 'Send your first brief',
      instructions: `<p>Your practice agent is waiting. This one is a script and not a real AI, but the code it writes and the tests are real. Send it a task and watch the four stations go by.</p>`,
      kind: 'agent',
      task: '<p>The basket on Market Day shows the wrong total: three jars of honey at $6.50 are shown as $6.50. The function is <code>lineTotal</code>, in <code>src/price.js</code>.</p>',
files: { 'src/price.js': '// what one line in the basket costs, in cents\nexport function lineTotal(cents, qty) {\n  return cents;\n}', 'test/price.test.js': 'test(\'one jar\', () => {\n  expect(lineTotal(650, 1)).toBe(650);\n});' },
facts: [{ id: 'what', t: 'What is wrong', say: 'The total ignores how many pieces somebody buys.', need: [['total', 'linetotal', 'price', 'sum'], ['qty', 'quantit', 'how many', 'pieces', 'three', '3', 'jars', 'number', 'multipl']] }, { id: 'check', t: 'A check', say: 'Add a test with three jars at 650 cents, and run the tests.', need: [['test', 'check', '1950', '19.50']] }],
extra: ['Please be careful and do your best.', 'Make the code clean.'],
run: function (b) {
  if (!b.has('what')) return [['read', 'src/price.js', 'It <b>looks</b>'], ['say', 'This file has one function. I don\'t see what you\'d like me to change. What does it do wrong?']];
  var fix = ['edit', 'src/price.js', '// what one line in the basket costs, in cents\nexport function lineTotal(cents, qty) {\n  return cents * qty;\n}', 'It <b>does</b> something'], S = [['read', 'src/price.js', 'It <b>looks</b>'], ['plan', '<p>The quantity comes in but is never used. Multiply by it.</p>'], fix];
  if (b.has('check')) return S.concat([['edit', 'test/price.test.js', 'test(\'one jar\', () => {\n  expect(lineTotal(650, 1)).toBe(650);\n});\n\ntest(\'three jars\', () => {\n  expect(lineTotal(650, 3)).toBe(1950);\n});', 'A test for exactly this case'], ['test', 'It <b>checks</b>'], ['mark', 'checked'], ['say', 'Three jars now cost 1950 cents. There is a new test for it, and both tests pass.']]);
  return S.concat([['say', 'Done! The total now uses the quantity.<p>(It never ran anything. It may be right, but "done" is only its opinion. Send another message and ask for a test.)</p>']]);
},
      goals: [
      { t: 'The agent has fixed <code>lineTotal</code>', f: function (s, h) { return (/cents \* qty/.test(h.file('src/price.js'))); } },
      { t: 'It has checked its work with a test for three jars', f: function (s, h) { return (h.mark('checked') && h.ok); } }
    ],
      done: 'Look, plan, do, check. You\'ll see these four again on every page.',
      hint: 'Say what is wrong, and ask for a test that shows it\'s right. If you\'re short of words, open "Sentences you could use".',
      solution: `> The total ignores how many pieces somebody buys: lineTotal(650, 3) gives 650. Fix it, add a test with three jars that expects 1950, and run the tests.`
    },
    {
      id: 'one-turn-2',
      title: 'One round, in order',
      instructions: `<p>Put the steps of the agent's work in the order in which they usually happen.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['It reads the file with the total and the test next to it', 'It decides: the quantity is never used, so multiply by it', 'It changes one line and adds a test', 'It runs the tests and reads what comes back', 'It reports what changed and what it checked']
    }
  ],
  quiz: [
    { q: 'What are the four stations of the loop?', options: ['Ask, answer, copy, paste', 'Look, plan, do, check', 'Write, compile, sell, repair'], answer: 1, explain: 'Then round again until the agent believes it\'s done.' },
    { q: 'What does an agent rely on when it has no check?', options: ['On its own feeling that it looks right', 'On the customer', 'On the operating system'], answer: 0, explain: 'That\'s why "done" without a check is only an opinion.' },
    { q: 'The agent solved a slightly different problem from yours. Which station probably lacked something?', options: ['Check: the tests were run, but not often enough', 'Do', 'Plan: the result or its limits weren\'t clear'], answer: 2, explain: 'Better words at the start are cheaper than repairs at the end.' }
  ],
  project:
  {
    id: 'one-turn-p',
    title: 'The loop in your own work',
    instructions: `<p>Take a job you did yourself recently and describe it as a loop.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The job in one sentence', placeholder: '...', rows: 4 }, { label: '2. Look: what did you have to read or find out first?', placeholder: '...', rows: 4 }, { label: '3. Do: what did you change?', placeholder: '...', rows: 4 }, { label: '4. Check: how did you find out that it worked?', placeholder: '...', rows: 4 }, { label: '5. Which station would a stranger have got wrong, and what would you have had to tell them?', placeholder: '...', rows: 4 }],
    checklist: ['The check is something another person could repeat', 'I named one thing that isn\'t written down anywhere'],
    model: `<p><b>Job:</b> opening hours on the club's page.</p>
<p><b>Look:</b> the page, and the last email from the trainer, because the page said 18:00 and the email 18:30.</p>
<p><b>Do:</b> one line.</p>
<p><b>Check:</b> opened the page on my phone.</p>
<p><b>A stranger</b> would have trusted the page. That the email wins isn't written anywhere. I'd have had to say so.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
