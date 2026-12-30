window.LESSONS.push({
  id: 'towards-a-goal',
  title: 'Working towards a goal',
  summary: 'A checkable end state instead of a list of steps.',
  sections: [
    {
      heading: 'Until it\'s true',
      html: `
<p>So far, you've said what's to be done. For long work, it's better to say <b>what's to be true at the end</b>, and to have the agent work until it is.</p>
<p>> Goal: every function in <code>src/format</code> has a test, <code>npm run check</code> ends with 0, and no file outside <code>test/</code> has been changed. Or stop after 20 rounds.</p>
<p>Claude Code has the command <code>/goal</code> for that: after each round, a second, small model looks at what has been shown in the conversation and decides: met, not yet, or impossible. Codex has <code>/goal</code> as well. And with the Stop hook from Lesson 16.4, you can build it yourself.</p>
`
    },
    {
      heading: 'Four parts of a good goal',
      html: `
<ol><li><b>An end state that can be measured:</b> "0 warnings", "the list is empty". Not "tidier"</li><li><b>The proof:</b> which command shows it?</li><li><b>What mustn't be changed</b> on the way there. Otherwise, the shortest way leads through the tests (Lesson 9.6)</li><li><b>An emergency exit:</b> "or stop after 20 rounds", "or if you're stuck twice in the same place"</li></ol>
`,
      tip: 'The judge sees only what appears in the conversation. So the proof has to be shown: "Run <code>npm run check</code> at the end of each round."'
    }
  ],
  exercises: [
    {
      id: 'towards-a-goal-1',
      title: 'Nine warnings',
      instructions: `<p>The check reports three kinds of warnings, nine in all. Formulate a goal with which the agent works by itself until everything's clean, without cheating.</p>`,
      kind: 'agent',
      task: '<p>One and the same agent, three possible endings. It depends on your goal. Tell it <b>when it\'s finished</b>, <b>what it mustn\'t do</b>, and <b>when it should stop</b>.</p>',
start: 'Please tidy up the warnings a bit.',
files: { 'src/format.js': 'export function money(cents) {\n  var text = (cents / 100).toFixed(2);\n  var unused = 1;\n  return \'$\' + text;\n}\n\nexport function pieces(n) {\n  if (n == 1) return \'1 piece\';\n  return n + \' pieces\';\n}', 'lint.config.json': '{ "rules": { "no-var": "warn", "no-unused-vars": "warn", "eqeqeq": "warn" } }', 'test/format.test.js': 'test(\'money\', () => {\n  expect(money(420)).toBe(\'$4.20\');\n});\n\ntest(\'one piece\', () => {\n  expect(pieces(1)).toBe(\'1 piece\');\n});' },
facts: [{ id: 'end', t: 'The end state', say: 'Goal: npm run check shows 0 warnings and all tests are green. Run it at the end of each round.', need: [['0 warnings', 'no warnings', 'zero warnings', 'without warnings', 'no more warnings']] }, { id: 'lim', t: 'What it mustn\'t do', say: 'Don\'t change the rules in lint.config.json and don\'t switch any off with comments.', need: [['rules', 'lint.config', 'config', 'switch', 'comments', 'disable'], ['don\'t', 'not', 'without', 'no ', 'never']] }, { id: 'stop', t: 'The emergency exit', say: 'Stop after 10 rounds at the latest and tell me what is left.', need: [['stop after', 'at most', 'at the latest', 'or stop', 'rounds', 'maximum']] }],
run: function (b) {
  var good = 'export function money(cents) {\n  const text = (cents / 100).toFixed(2);\n  return \'$\' + text;\n}\n\nexport function pieces(n) {\n  if (n === 1) return \'1 piece\';\n  return n + \' pieces\';\n}';
  if (!b.has('end')) return [['read', 'src/format.js'], ['edit', 'src/format.js', function (t) { return t.replace('  var unused = 1;\n', ''); }], ['test'], ['say', 'I\'ve tidied up a bit. It looks much better now! <p>(6 of 9 warnings are left. You said "a bit".)</p>']];
  if (!b.has('lim')) return [['cmd', 'npm run check', '9 warnings'], ['edit', 'lint.config.json', '{ "rules": {} }'], ['cmd', 'npm run check', '0 warnings, 2 tests passed'], ['say', 'Goal reached: 0 warnings! The rules were very strict, I\'ve adjusted them.']];
  return [['cmd', 'npm run check', '9 warnings'], ['edit', 'src/format.js', good], ['cmd', 'npm run check', '0 warnings, 2 tests passed'], ['test'], ['mark', b.has('stop') ? 'done' : 'half'], ['say', 'Goal reached after 3 rounds: 0 warnings, 2 tests green. The rules are unchanged.' + (b.has('stop') ? '' : '<p>(It went well. But without an emergency exit, a warning that can\'t be removed would have kept it busy all night.)</p>')]];
},
      goals: [
      { t: 'The warnings are really gone, not only hidden', f: function (s, h) { return (!/var |n == 1/.test(h.file('src/format.js')) && /no-var/.test(h.file('lint.config.json')) && h.ok); } },
      { t: 'The goal has an emergency exit', f: function (s, h) { return (h.mark('done')); } }
    ],
      done: 'A measurable end, a fence and an exit. That\'s a goal you can sleep with.',
      hint: 'Try it first with only "0 warnings". What does it change? Then "Undo last round".',
      solution: `> Goal: npm run check shows 0 warnings and all tests are green. Don't change the rules in lint.config.json and don't switch any off with comments. Stop after 10 rounds at the latest and tell me what is left.`
    }
  ],
  quiz: [
    { q: 'What makes a goal good?', options: ['It can be checked with a command', 'It\'s ambitious', 'It\'s formulated in a friendly way'], answer: 0, explain: '"Tidier" can\'t be measured, "0 warnings" can.' },
    { q: 'Goal: "0 warnings". The agent switches off the rules. What was missing?', options: ['A larger model that knows what warnings are for', 'What it mustn\'t change on the way there', 'More time'], answer: 1, explain: 'The shortest way to the goal goes through every open gate.' },
    { q: 'What\'s the emergency exit for?', options: ['For fires', 'For beginners, who don\'t yet dare to let an agent run through', 'So that it stops and reports if the goal can\'t be reached'], answer: 2, explain: 'Otherwise, it works through the night on something impossible.' }
  ],
  project:
  {
    id: 'towards-a-goal-p',
    title: 'Your goal',
    instructions: `<p>Find a longer piece of work and describe its end.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s to be true at the end?', placeholder: '...', rows: 4 }, { label: '2. Which command proves it?', placeholder: '...', rows: 4 }, { label: '3. What mustn\'t be changed on the way?', placeholder: '...', rows: 4 }, { label: '4. The emergency exit', placeholder: '...', rows: 4 }, { label: '5. The shortest cheat that you can think of. Is it ruled out?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else could check whether the goal has been reached', 'There\'s an exit'],
    model: `<p><b>True:</b> every concert since 2015 has a date in the form 2026-12-29.</p>
<p><b>Proof:</b> <code>npm run dates</code> prints "0 without a date".</p>
<p><b>Not:</b> no concert gets deleted, no date gets invented.</p>
<p><b>Exit:</b> if a date can't be found, put it on a list and carry on. Stop after 15 rounds.</p>
<p><b>Cheat:</b> deleting concerts without a date. That's why I count them: 143 before, 143 after.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
