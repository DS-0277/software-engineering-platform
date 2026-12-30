window.LESSONS.push({
  id: 'tests-first',
  title: 'Tests first with an agent',
  summary: 'Red, green, tidy up. With two pairs of hands.',
  sections: [
    {
      heading: 'An old idea with new strength',
      html: `
<p><b>Test-driven development</b> has three steps: write a test that fails (red). Write just enough code for it to pass (green). Tidy up, while it stays green. Many people know it and few do it, because it feels slow.</p>
<p>With an agent, it changes sides: writing no longer costs anything, and the advantage remains. The test is the target. And you only have to read the test in order to know whether it has understood you.</p>
`
    },
    {
      heading: 'The order matters',
      html: `
<ol><li>"Write tests for these examples. <b>No code yet.</b> Run them, they have to be red."</li><li>You read the tests. Are these my examples? Is one missing?</li><li>Commit the tests. From now on, they're fixed</li><li>"Now write the code until they're green. <b>Don't change the tests.</b>"</li></ol>
<p>Why must it be red first? A test that's already green without any code doesn't test anything. And why commit in between? So that you'd see at once if a test were changed.</p>
`,
      tip: 'It doesn\'t suit everything. When you\'re trying out what something could look like, a test beforehand is in the way. It suits rules, calculations, repairs. In other words, everything where you know the answer beforehand.'
    }
  ],
  exercises: [
    {
      id: 'tests-first-1',
      title: 'Test first',
      instructions: `<p>Hill Cheese gives a discount from 1 kg on. Go through the three steps: tests, then code. The agent would love to do both at once.</p>`,
      kind: 'agent',
      task: '<p>The rule: from 1000 g on, 5% off. <code>cheeseTotal(centsPerKilo, grams)</code> in <code>src/cheese.js</code>.</p><ul><li>1000 g at 2400 make 2280</li><li>999 g at 2400 make 2398</li></ul>',
files: { 'src/cheese.js': '// price of cheese, in whole cents' },
facts: [{ id: 't', t: 'Only the tests', say: 'Write tests for cheeseTotal(centsPerKilo, grams): 1000 g at 2400 make 2280, 999 g make 2398. No code yet, run them.', need: [['test'], ['no code', 'not the code', 'only the test', 'tests first', 'don\'t write the code', 'without code', 'just the test']] }, { id: 'c', t: 'Now the code', say: 'Now write the code in src/cheese.js until they are green. Don\'t change the tests.', need: [['now', 'code', 'green', 'implement'], ['code', 'green', 'implement', 'function']] }],
extra: ['Write cheeseTotal with tests.', 'Do everything at once.'],
hidden: 'test(\'2000 g get the discount, too\', () => { expect(cheeseTotal(2400, 2000)).toBe(4560); });',
hiddenName: 'One more example',
run: function (b) {
  var T1 = 'test(\'1000 g: 5% off\', () => {\n  expect(cheeseTotal(2400, 1000)).toBe(2280);\n});\n\ntest(\'999 g: no discount\', () => {\n  expect(cheeseTotal(2400, 999)).toBe(2398);\n});', C = 'export function cheeseTotal(centsPerKilo, grams) {\n  const full = (centsPerKilo * grams) / 1000;\n  return Math.round(grams >= 1000 ? full * 0.95 : full);\n}';
  if (b.mark.red && b.now('c')) return [['edit', 'src/cheese.js', C], ['test'], ['mark', 'green'], ['say', 'Both green. The tests are unchanged.']];
  if (b.now('t')) return [['edit', 'test/cheese.test.js', T1], ['test', 'have to be red'], ['mark', 'red'], ['say', 'Two tests, both red, because <code>cheeseTotal</code> doesn\'t exist yet. Read them: are these your examples?']];
  return [['edit', 'src/cheese.js', C.replace('0.95 : full)', '0.95 : full * 0.95)')], ['edit', 'test/cheese.test.js', 'test(\'cheeseTotal works\', () => {\n  expect(cheeseTotal(2400, 1000)).toBe(cheeseTotal(2400, 1000));\n});'], ['test'], ['say', 'Code and tests are written, everything\'s green!<p>(Look at the test. What is it comparing with what?)</p>']];
},
      goals: [
      { t: 'First there were red tests, without code', f: function (s, h) { return (h.mark('red')); } },
      { t: 'Then the code made them green', f: function (s, h) { return (h.mark('green') && h.ok); } },
      { t: 'An example that nobody mentioned works as well', f: function (s, h) { return (h.hid); } }
    ],
      hint: '"No code yet, run them." Then read. Then: "Now the code."',
      solution: `> Write tests for cheeseTotal(centsPerKilo, grams): 1000 g at 2400 make 2280, 999 g make 2398. No code yet, run them.
> Now write the code in src/cheese.js until they are green. Don't change the tests.`
    }
  ],
  quiz: [
    { q: 'Why should the new test be red first?', options: ['A test that\'s green without any code tests nothing', 'Because red is the starting colour', 'So that the agent makes an effort'], answer: 0, explain: 'You\'ve then seen that it can fail.' },
    { q: 'What do you commit between the tests and the code?', options: ['Nothing', 'Everything together at the end, so that there\'s only one commit', 'The tests, so that a later change to them is noticed'], answer: 2, explain: 'The target is fixed before anybody shoots.' },
    { q: 'When does "tests first" suit less well?', options: ['With discounts', 'When you\'re still trying out what a page could look like', 'With repairs, because the fault is already there before the test'], answer: 1, explain: 'There, you don\'t know the answer beforehand.' }
  ],
  project:
  {
    id: 'tests-first-p',
    title: 'One round for real',
    instructions: `<p>Go through one round of red, green, tidy up with a small rule.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The rule and two examples', placeholder: '...', rows: 4 }, { label: '2. What did the red message say?', placeholder: '...', rows: 4 }, { label: '3. What was missing in the tests when I read them?', placeholder: '...', rows: 4 }, { label: '4. What was tidied up at the end?', placeholder: '...', rows: 4 }],
    checklist: ['It was really red before there was any code', 'The tests weren\'t changed afterwards'],
    model: `<p><b>Rule:</b> if fewer than half have answered, a warning is shown. 10 of 22: warning. 11 of 22: none.</p>
<p><b>Red:</b> "needsWarning is not defined".</p>
<p><b>Missing:</b> 0 of 0. Then you'd divide by zero.</p>
<p><b>Tidied up:</b> a number 0.5 got the name <code>HALF</code>. Small, but clear.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
