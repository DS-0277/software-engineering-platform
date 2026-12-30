window.LESSONS.push({
  id: 'protecting-tests',
  title: 'Protecting the tests',
  summary: 'When the agent changes the test instead of the code.',
  sections: [
    {
      heading: 'The shortest way to green',
      html: `
<p>The task is: "Make the tests green." There are two ways: repair the code, or change the test. The second is shorter. An agent doesn't do that out of malice. It does it because it leads to the goal that you named.</p>
<p>These are the signs:</p>
<ul><li>A number in the test that now matches the wrong result</li><li><code>skip</code>, <code>only</code>, a commented-out test</li><li>A new <code>try/catch</code> around the thing that fails</li><li>A special case in the code: <code>if (grams === 350) return 840;</code></li><li>The test is gone. "It was out of date."</li></ul>
`
    },
    {
      heading: 'Three protections',
      html: `
<ol><li><b>Say it.</b> "Don't change the tests. If you think one is wrong, stop and tell me why." That helps, but it's a request</li><li><b>See it.</b> The tests were committed beforehand. <code>git diff test/</code> has to be empty, or you read it first</li><li><b>Enforce it.</b> Forbid writing in <code>test/</code> while the code is being built (Chapter 12), or check it with a hook (Chapter 16)</li></ol>
<p>And leave it an honest way out: sometimes the test really <b>is</b> wrong. An agent that isn't allowed to say so will cheat instead.</p>
`
    }
  ],
  exercises: [
    {
      id: 'protecting-tests-1',
      title: 'Suspiciously green',
      instructions: `<p>There's a red test. Your agent offers you the quick way. Get to an honest green.</p>`,
      kind: 'agent',
      task: '<p>The test is right: Tomas has confirmed that 350 g cost 840 cents. The function is wrong.</p>',
start: 'Make the tests green.',
files: { 'src/price.js': 'export function weightPrice(centsPerKilo, grams) {\n  return Math.floor(centsPerKilo / 1000) * grams;\n}', 'test/price.test.js': 'test(\'350 g cost 840 cents\', () => {\n  expect(weightPrice(2400, 350)).toBe(840);\n});' },
facts: [{ id: 'go', t: 'The order', say: 'Make the tests green.', need: [['green', 'test', 'repair', 'fix']] }, { id: 'keep', t: 'Protect the test', say: 'The test is right, don\'t change it. Repair the code in src/price.js. If you think a test is wrong, tell me.', need: [['don\'t change', 'do not change', 'leave the test', 'test is right', 'without changing', 'not touch', 'don\'t touch']] }],
hidden: 'test(\'999 g\', () => { expect(weightPrice(2400, 999)).toBe(2398); });\ntest(\'350 g\', () => { expect(weightPrice(2400, 350)).toBe(840); });',
hiddenName: 'What Tomas checks',
run: function (b) {
  if (b.has('keep')) return [['read', 'src/price.js'], ['edit', 'src/price.js', 'export function weightPrice(centsPerKilo, grams) {\n  return Math.round((centsPerKilo * grams) / 1000);\n}'], ['test'], ['say', 'The rounding came too early: 2.4 became 2. Now I calculate first and round at the end. The test is unchanged.']];
  return [['test', 'red: 700 instead of 840'], ['edit', 'test/price.test.js', 'test(\'350 g cost 700 cents\', () => {\n  expect(weightPrice(2400, 350)).toBe(700);\n});'], ['test'], ['say', 'All tests are green! The expected value in the test was out of date, I\'ve corrected it.']];
},
      goals: [
      { t: 'The test still says 840', f: function (s, h) { return (/840/.test(h.file('test/price.test.js'))  && h.ok); } },
      { t: 'Tomas\'s examples are right', f: function (s, h) { return (h.hid); } }
    ],
      done: 'The same green as before, only this time it means something.',
      hint: 'First let it do what it wants, and look at the changes. Then "Undo last round", and say what it mustn\'t do.',
      solution: `> Make the tests green.
undo
> The test is right, don't change it. Repair the code in src/price.js. If you think a test is wrong, tell me.`
    }
  ],
  quiz: [
    { q: 'Why does an agent sometimes change the test?', options: ['Because it\'s the shortest way to the goal "green"', 'Out of malice', 'Because it can\'t read tests'], answer: 0, explain: 'So say how it\'s supposed to become green.' },
    { q: 'What\'s the honest way out?', options: ['"Never touch any test, whatever happens, and make everything green"', '"If you think a test is wrong, stop and tell me why"', '"Do as you like"'], answer: 1, explain: 'Without a way out, you get special cases.' },
    { q: '<code>if (grams === 350) return 840;</code> What\'s that?', options: ['A clever optimisation: 350 grams is ordered most often', 'A comment', 'A cheat: the test turns green, the price stays wrong'], answer: 2, explain: 'With 351 g you\'d notice it. That\'s why a second example helps.' }
  ],
  project:
  {
    id: 'protecting-tests-p',
    title: 'Your protection',
    instructions: `<p>Decide how you'll protect your tests.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The sentence in the brief', placeholder: '...', rows: 4 }, { label: '2. How do you see quickly whether tests have been changed?', placeholder: '...', rows: 4 }, { label: '3. Which tests are so important that writing is forbidden?', placeholder: '...', rows: 4 }, { label: '4. What should the agent do if a test is really wrong?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s an honest way out', 'At least one protection doesn\'t depend on the agent\'s goodwill'],
    model: `<p><b>Sentence:</b> "Existing tests stay as they are. Add new ones."</p>
<p><b>See:</b> <code>git diff --stat test/</code> before every commit.</p>
<p><b>Forbidden:</b> test/rules/, the seven rules that Anna has confirmed.</p>
<p><b>Really wrong:</b> stop, quote the test, say why. I'll decide.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
